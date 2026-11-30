import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { INITIAL_AFFILIATE_PRODUCTS } from './src/data/products';
import {
  ALL_DEPARTMENT_IDS,
  AMAZON_ASSOCIATES_TAG,
  buildAmazonAffiliateUrl,
} from './src/data/storeConfig';
import { AffiliateProduct, Department } from './src/types/shop';
import {
  deduplicateAndRepairProductImages,
  doesCategoryMatchImage,
  isValidProductImageUrl,
  validateProductCatalogImages,
} from './src/utils/imageValidator';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const PRODUCTS_FILE = path.resolve(DATA_DIR, 'affiliate-products.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readProductsFromDisk(): AffiliateProduct[] {
  try {
    if (!fs.existsSync(PRODUCTS_FILE)) {
      const cleanSeed = deduplicateAndRepairProductImages(INITIAL_AFFILIATE_PRODUCTS);
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(cleanSeed, null, 2), 'utf8');
      return cleanSeed;
    }
    const raw = fs.readFileSync(PRODUCTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const existing = parsed as AffiliateProduct[];
      const seedIds = new Set(INITIAL_AFFILIATE_PRODUCTS.map((item) => item.id));
      const existingById = new Map(existing.map((item) => [item.id, item]));

      // Keep admin-added products (`prod-*`) and any custom verified entries not in legacy seed
      const customOrVerified = existing.filter(
        (item) =>
          item.id.startsWith('prod-') ||
          (!seedIds.has(item.id) && Boolean(item.asin))
      );

      // Ensure all current catalog items exist (preserving any admin-edited seed entries)
      const syncedSeed = INITIAL_AFFILIATE_PRODUCTS.map((seedItem) => {
        const saved = existingById.get(seedItem.id);
        if (saved && saved.updatedAt > seedItem.updatedAt) {
          return saved;
        }
        return seedItem;
      });

      const rawMerged = [...customOrVerified, ...syncedSeed];
      const merged = deduplicateAndRepairProductImages(rawMerged);
      const reportBefore = validateProductCatalogImages(rawMerged);
      const hasSeedUpdate = INITIAL_AFFILIATE_PRODUCTS.some((seedItem) => {
        const saved = existingById.get(seedItem.id);
        return !saved || seedItem.updatedAt > saved.updatedAt;
      });
      if (merged.length !== existing.length || hasSeedUpdate || !reportBefore.valid) {
        fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(merged, null, 2), 'utf8');
      }
      return merged;
    }
  } catch (err) {
    console.error('Failed to read products store:', err);
  }
  return deduplicateAndRepairProductImages(INITIAL_AFFILIATE_PRODUCTS);
}

function writeProductsToDisk(products: AffiliateProduct[]): void {
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf8');
}

interface StoredAdminHash {
  salt: string;
  hash: string;
  claimedAt: string;
}

function readStoredAdminHash(): StoredAdminHash | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(ADMIN_AUTH_FILE, 'utf8'));
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed as StoredAdminHash;
    }
  } catch {
    return null;
  }
  return null;
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function safeTimingEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createSignedAdminToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!safeTimingEqualStrings(sig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    return decoded?.role === 'admin' && typeof decoded?.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.header('authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match || !verifySignedAdminToken(match[1])) {
    res.status(401).json({ error: 'Admin authentication required' });
    return;
  }
  next();
}

function validateAndNormalizeAmazonUrl(rawUrl: string | undefined, asin: string | null, query: string): string {
  const partnerTag = process.env.AMAZON_PARTNER_TAG?.trim() || AMAZON_ASSOCIATES_TAG;
  if (!rawUrl || !rawUrl.trim()) {
    const base = buildAmazonAffiliateUrl(asin, query);
    return base.replace(AMAZON_ASSOCIATES_TAG, partnerTag);
  }
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Invalid affiliate URL format.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Affiliate URL must use HTTPS.');
  }
  const host = parsed.hostname.toLowerCase();
  const allowedHosts = ['amazon.in', 'www.amazon.in', 'amzn.in', 'amzn.to'];
  if (!allowedHosts.includes(host)) {
    throw new Error('Affiliate URL must point to an official Amazon India domain (amazon.in or amzn.to).');
  }
  if (host.endsWith('amazon.in')) {
    parsed.searchParams.set('tag', partnerTag);
  }
  return parsed.toString();
}

function validateImageUrl(rawImage: string | undefined): string {
  if (!rawImage || !rawImage.trim()) {
    throw new Error('A unique, valid HTTPS image URL or bundled studio image path is required.');
  }
  const trimmed = rawImage.trim();
  if (!isValidProductImageUrl(trimmed)) {
    throw new Error('Image URL must be a valid HTTPS URL or bundled studio image path.');
  }
  if (trimmed.startsWith('/src/assets/images/')) {
    const localFile = path.resolve(process.cwd(), trimmed.replace(/^\/+/, ''));
    if (!localFile.startsWith(path.resolve(process.cwd(), 'src/assets/images')) || !fs.existsSync(localFile)) {
      throw new Error('Selected local studio image file does not exist on disk.');
    }
    return trimmed;
  }
  return trimmed;
}

function assertUniqueProductImage(
  products: AffiliateProduct[],
  imageSrc: string,
  excludeProductId?: string
): void {
  const conflict = products.find(
    (p) =>
      p.id !== excludeProductId &&
      p.visual.kind === 'photo' &&
      p.visual.src.trim() === imageSrc.trim()
  );
  if (conflict) {
    throw new Error(
      `Duplicate image URL rejected: this image is already assigned to "${conflict.name}". Each product must use a unique image.`
    );
  }
}

function signAwsV4Request(params: {
  host: string;
  path: string;
  region: string;
  service: string;
  accessKey: string;
  secretKey: string;
  target: string;
  payload: string;
}): Record<string, string> {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const contentType = 'application/json; charset=utf-8';
  const payloadHash = crypto.createHash('sha256').update(params.payload, 'utf8').digest('hex');

  const canonicalHeaders =
    `content-encoding:amz-1.0\n` +
    `content-type:${contentType}\n` +
    `host:${params.host}\n` +
    `x-amz-date:${amzDate}\n` +
    `x-amz-target:${params.target}\n`;
  const signedHeaders = 'content-encoding;content-type;host;x-amz-date;x-amz-target';

  const canonicalRequest = [
    'POST',
    params.path,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${params.region}/${params.service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    crypto.createHash('sha256').update(canonicalRequest, 'utf8').digest('hex'),
  ].join('\n');

  const kDate = crypto.createHmac('sha256', `AWS4${params.secretKey}`).update(dateStamp).digest();
  const kRegion = crypto.createHmac('sha256', kDate).update(params.region).digest();
  const kService = crypto.createHmac('sha256', kRegion).update(params.service).digest();
  const kSigning = crypto.createHmac('sha256', kService).update('aws4_request').digest();
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  return {
    'Content-Encoding': 'amz-1.0',
    'Content-Type': contentType,
    Host: params.host,
    'X-Amz-Date': amzDate,
    'X-Amz-Target': params.target,
    Authorization: `AWS4-HMAC-SHA256 Credential=${params.accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
}

// Non-PII affiliate click counters kept in memory for Admin insights
const clickAnalytics: Record<string, { clicks: number; lastClickedAt: string }> = {};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = (req.header('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const host = req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`.replace(/\/+$/, '');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Cache headers for bundled studio photography & WebP images
  app.use('/src/assets/images', (_req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    next();
  });

  // SEO robots.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(
      `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  // Dynamic XML Sitemap for MINAKSHI FASHION catalog & collections
  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const products = readProductsFromDisk();
    const today = new Date().toISOString().split('T')[0];

    const staticUrls = [
      { loc: `${baseUrl}/`, changefreq: 'daily', priority: '1.0', lastmod: today },
      { loc: `${baseUrl}/collections`, changefreq: 'daily', priority: '0.9', lastmod: today },
      ...ALL_DEPARTMENT_IDS.map((dept) => ({
        loc: `${baseUrl}/collections?department=${encodeURIComponent(dept)}`,
        changefreq: 'daily',
        priority: '0.9',
        lastmod: today,
      })),
    ];

    const productUrls = products.map((p) => ({
      loc: `${baseUrl}/style/${encodeURIComponent(p.slug)}`,
      changefreq: 'weekly',
      priority: '0.8',
      lastmod: (p.updatedAt || today).split('T')[0],
    }));

    const xmlEntries = [...staticUrls, ...productUrls]
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(
            u.lastmod
          )}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${
            u.priority
          }</priority>\n  </url>`
      )
      .join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlEntries}\n</urlset>\n`
    );
  });

  // Public affiliate catalog read
  app.get('/api/products', (_req, res) => {
    const products = readProductsFromDisk();
    res.json({
      partnerTag: process.env.AMAZON_PARTNER_TAG?.trim() || AMAZON_ASSOCIATES_TAG,
      products,
    });
  });

  // Track non-PII affiliate click redirects
  app.post('/api/track-click', (req, res) => {
    const productId = typeof req.body?.productId === 'string' ? req.body.productId.slice(0, 80) : '';
    if (productId) {
      const prev = clickAnalytics[productId]?.clicks ?? 0;
      clickAnalytics[productId] = {
        clicks: prev + 1,
        lastClickedAt: new Date().toISOString(),
      };
    }
    res.json({ ok: true });
  });

  // Admin status
  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const storedHash = readStoredAdminHash();
    const paapiConfigured = Boolean(
      process.env.AMAZON_PAAPI_ACCESS_KEY?.trim() &&
        process.env.AMAZON_PAAPI_SECRET_KEY?.trim()
    );
    res.json({
      envConfigured: envPasscode.length > 0,
      claimed: envPasscode.length > 0 || storedHash !== null,
      paapiConfigured,
      partnerTag: process.env.AMAZON_PARTNER_TAG?.trim() || AMAZON_ASSOCIATES_TAG,
    });
  });

  // First-run admin setup (only when ADMIN_PASSCODE env is unset and no hash exists yet)
  app.post('/api/admin/setup', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(409).json({ error: 'Admin passcode is already managed via server environment.' });
      return;
    }
    if (readStoredAdminHash() !== null) {
      res.status(409).json({ error: 'Admin password has already been claimed.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Choose an admin passcode of at least 8 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(passcode);
    fs.writeFileSync(
      ADMIN_AUTH_FILE,
      JSON.stringify({ salt, hash, claimedAt: new Date().toISOString() }, null, 2),
      { encoding: 'utf8', flag: 'wx' }
    );
    res.json({ token: createSignedAdminToken() });
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (envPasscode.length > 0) {
      if (!safeTimingEqualStrings(passcode, envPasscode)) {
        res.status(401).json({ error: 'Invalid admin passcode.' });
        return;
      }
      res.json({ token: createSignedAdminToken() });
      return;
    }

    const stored = readStoredAdminHash();
    if (!stored) {
      res.status(400).json({ error: 'Admin passcode not set up yet.' });
      return;
    }
    const candidate = hashPassword(passcode, stored.salt);
    if (!safeTimingEqualStrings(candidate.hash, stored.hash)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }
    res.json({ token: createSignedAdminToken() });
  });

  // Admin analytics
  app.get('/api/admin/analytics', requireAdmin, (_req, res) => {
    res.json({ clicks: clickAnalytics });
  });

  // Official Amazon Product Advertising API v5 lookup (server-side only)
  app.post('/api/admin/amazon-lookup', requireAdmin, async (req, res) => {
    const asin = typeof req.body?.asin === 'string' ? req.body.asin.trim().toUpperCase() : '';
    if (!/^[A-Z0-9]{10}$/.test(asin)) {
      res.status(400).json({ error: 'Enter a valid 10-character Amazon ASIN (e.g., B0XXXXXXXX).' });
      return;
    }

    const accessKey = process.env.AMAZON_PAAPI_ACCESS_KEY?.trim();
    const secretKey = process.env.AMAZON_PAAPI_SECRET_KEY?.trim();
    const partnerTag = process.env.AMAZON_PARTNER_TAG?.trim() || AMAZON_ASSOCIATES_TAG;

    if (!accessKey || !secretKey) {
      res.status(503).json({
        configured: false,
        partnerTag,
        suggestedUrl: `https://www.amazon.in/dp/${asin}/?tag=${partnerTag}`,
        message:
          'Amazon PA-API credentials are not set on the server. Add AMAZON_PAAPI_ACCESS_KEY and AMAZON_PAAPI_SECRET_KEY in server secrets, or enter verified product details manually below.',
      });
      return;
    }

    try {
      const payload = JSON.stringify({
        ItemIds: [asin],
        Resources: [
          'ItemInfo.Title',
          'ItemInfo.Features',
          'Images.Primary.Large',
          'Offers.Listings.Price',
          'Offers.Listings.SavingBasis',
        ],
        PartnerTag: partnerTag,
        PartnerType: 'Associates',
        Marketplace: 'www.amazon.in',
      });

      const headers = signAwsV4Request({
        host: 'webservices.amazon.in',
        path: '/paapi5/getitems',
        region: 'eu-west-1',
        service: 'ProductAdvertisingAPI',
        accessKey,
        secretKey,
        target: 'com.amazon.paapi5.v1.ProductAdvertisingAPIv1.GetItems',
        payload,
      });

      const response = await fetch('https://webservices.amazon.in/paapi5/getitems', {
        method: 'POST',
        headers,
        body: payload,
      });

      const json = (await response.json()) as Record<string, unknown>;
      if (!response.ok) {
        res.status(502).json({
          configured: true,
          error: 'Amazon PA-API request failed. Verify your PA-API credentials and active eligibility.',
          details: json,
        });
        return;
      }

      const itemsResult = json.ItemsResult as { Items?: Array<Record<string, unknown>> } | undefined;
      const item = itemsResult?.Items?.[0];
      if (!item) {
        res.status(404).json({ error: `ASIN ${asin} was not returned by Amazon India PA-API.` });
        return;
      }

      const itemInfo = item.ItemInfo as Record<string, unknown> | undefined;
      const titleObj = itemInfo?.Title as { DisplayValue?: string } | undefined;
      const featuresObj = itemInfo?.Features as { DisplayValues?: string[] } | undefined;
      const imagesObj = item.Images as { Primary?: { Large?: { URL?: string } } } | undefined;
      const offersObj = item.Offers as {
        Listings?: Array<{
          Price?: { Amount?: number };
          SavingBasis?: { Amount?: number };
        }>;
      } | undefined;

      const listing = offersObj?.Listings?.[0];

      res.json({
        configured: true,
        asin,
        title: titleObj?.DisplayValue ?? null,
        affiliateUrl:
          (typeof item.DetailPageURL === 'string' && item.DetailPageURL) ||
          `https://www.amazon.in/dp/${asin}/?tag=${partnerTag}`,
        imageUrl: imagesObj?.Primary?.Large?.URL ?? null,
        verifiedPrice: listing?.Price?.Amount ?? null,
        verifiedOriginalPrice: listing?.SavingBasis?.Amount ?? null,
        highlights: featuresObj?.DisplayValues?.slice(0, 4) ?? [],
      });
    } catch (err) {
      console.error('PA-API lookup error:', err);
      res.status(500).json({ error: 'Unable to contact Amazon PA-API from server.' });
    }
  });

  // Create or update affiliate product (Admin only)
  app.post('/api/admin/products', requireAdmin, (req, res) => {
    try {
      const body = req.body ?? {};
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const category = typeof body.category === 'string' ? body.category.trim() : '';
      const department: Department = ALL_DEPARTMENT_IDS.includes(body.department as Department)
        ? (body.department as Department)
        : 'women';

      if (name.length < 3 || category.length < 2) {
        res.status(400).json({ error: 'Product name and category are required.' });
        return;
      }

      const rawAsin = typeof body.asin === 'string' ? body.asin.trim().toUpperCase() : '';
      if (rawAsin && !/^[A-Z0-9]{10}$/.test(rawAsin)) {
        res.status(400).json({ error: 'ASIN must be exactly 10 uppercase letters/numbers.' });
        return;
      }
      const asin = rawAsin || null;
      const searchQuery =
        typeof body.amazonSearchQuery === 'string' && body.amazonSearchQuery.trim()
          ? body.amazonSearchQuery.trim()
          : name;

      const affiliateUrl = validateAndNormalizeAmazonUrl(body.affiliateUrl, asin, searchQuery);
      const imageSrc = validateImageUrl(body.imageUrl);

      const verifiedPrice =
        typeof body.verifiedPrice === 'number' && body.verifiedPrice > 0 ? body.verifiedPrice : null;
      const verifiedOriginalPrice =
        typeof body.verifiedOriginalPrice === 'number' && body.verifiedOriginalPrice > 0
          ? body.verifiedOriginalPrice
          : null;
      const verifiedRating =
        typeof body.verifiedRating === 'number' && body.verifiedRating >= 1 && body.verifiedRating <= 5
          ? body.verifiedRating
          : null;
      const verifiedReviewCount =
        typeof body.verifiedReviewCount === 'number' && body.verifiedReviewCount >= 0
          ? Math.round(body.verifiedReviewCount)
          : null;

      let verifiedDiscountText: string | null = null;
      if (verifiedPrice && verifiedOriginalPrice && verifiedOriginalPrice > verifiedPrice) {
        const pct = Math.round(((verifiedOriginalPrice - verifiedPrice) / verifiedOriginalPrice) * 100);
        if (pct > 0) verifiedDiscountText = `-${pct}%`;
      }

      const newProduct: AffiliateProduct = {
        id: `prod-${Date.now().toString(36)}`,
        slug: name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, ''),
        name,
        department,
        category,
        subCategory: typeof body.subCategory === 'string' && body.subCategory.trim() ? body.subCategory.trim() : category,
        collectionTags: Array.isArray(body.collectionTags) && body.collectionTags.length > 0
          ? body.collectionTags
          : [department === 'sarees' ? 'best-selling-sarees' : 'designer-kurtis', 'new-arrivals'],
        asin,
        affiliateUrl,
        amazonSearchQuery: searchQuery,
        priceTier: body.priceTier === 'budget' || body.priceTier === 'premium' ? body.priceTier : 'mid',
        verifiedPrice,
        verifiedOriginalPrice,
        verifiedDiscountText,
        verifiedRating,
        verifiedReviewCount,
        color: typeof body.color === 'string' && body.color.trim() ? body.color.trim() : 'Classic Shade',
        colorHex: typeof body.colorHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(body.colorHex) ? body.colorHex : '#FF9900',
        fabric: typeof body.fabric === 'string' && body.fabric.trim() ? body.fabric.trim() : 'Silk / Cotton Blend',
        occasion: typeof body.occasion === 'string' && body.occasion.trim() ? body.occasion.trim() : 'Festive & Special Occasions',
        shortDescription:
          typeof body.shortDescription === 'string' && body.shortDescription.trim()
            ? body.shortDescription.trim()
            : `Curated ${category} recommendation available on Amazon India.`,
        description:
          typeof body.description === 'string' && body.description.trim()
            ? body.description.trim()
            : `Verified ${category} listing linked directly to Amazon India for live pricing, sizes, and delivery.`,
        highlights: Array.isArray(body.highlights) && body.highlights.length > 0
          ? body.highlights
          : ['Available on Amazon India', 'Check live size & seller details on Amazon.in'],
        visual: { kind: 'photo', src: imageSrc },
        isFeatured: Boolean(body.isFeatured),
        updatedAt: new Date().toISOString(),
      };

      const products = readProductsFromDisk();
      assertUniqueProductImage(products, imageSrc);
      if (!doesCategoryMatchImage(newProduct)) {
        res.status(400).json({
          error: `Selected image does not match the "${category}" category. Choose a category-appropriate image.`,
        });
        return;
      }
      const updated = [newProduct, ...products];
      writeProductsToDisk(updated);
      res.status(201).json({ product: newProduct, products: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid product payload' });
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    try {
      const id = req.params.id;
      const products = readProductsFromDisk();
      const idx = products.findIndex((p) => p.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      const existing = products[idx];
      const body = req.body ?? {};
      const rawAsin =
        typeof body.asin === 'string' ? body.asin.trim().toUpperCase() : existing.asin ?? '';
      if (rawAsin && !/^[A-Z0-9]{10}$/.test(rawAsin)) {
        res.status(400).json({ error: 'ASIN must be 10 uppercase alphanumeric characters.' });
        return;
      }
      const asin = rawAsin || null;
      const searchQuery =
        typeof body.amazonSearchQuery === 'string' && body.amazonSearchQuery.trim()
          ? body.amazonSearchQuery.trim()
          : existing.amazonSearchQuery;

      const affiliateUrl = validateAndNormalizeAmazonUrl(
        typeof body.affiliateUrl === 'string' ? body.affiliateUrl : undefined,
        asin,
        searchQuery
      );

      const imageSrc =
        typeof body.imageUrl === 'string' && body.imageUrl.trim()
          ? validateImageUrl(body.imageUrl)
          : existing.visual.kind === 'photo'
          ? existing.visual.src
          : '/src/assets/images/saree_crimson_banarasi_1795959513570.jpg';

      const verifiedPrice =
        body.verifiedPrice === null
          ? null
          : typeof body.verifiedPrice === 'number' && body.verifiedPrice > 0
          ? body.verifiedPrice
          : existing.verifiedPrice;

      const verifiedOriginalPrice =
        body.verifiedOriginalPrice === null
          ? null
          : typeof body.verifiedOriginalPrice === 'number' && body.verifiedOriginalPrice > 0
          ? body.verifiedOriginalPrice
          : existing.verifiedOriginalPrice;

      let verifiedDiscountText: string | null = null;
      if (verifiedPrice && verifiedOriginalPrice && verifiedOriginalPrice > verifiedPrice) {
        const pct = Math.round(((verifiedOriginalPrice - verifiedPrice) / verifiedOriginalPrice) * 100);
        if (pct > 0) verifiedDiscountText = `-${pct}%`;
      }

      const updatedItem: AffiliateProduct = {
        ...existing,
        name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : existing.name,
        department: ALL_DEPARTMENT_IDS.includes(body.department as Department)
          ? (body.department as Department)
          : existing.department,
        category: typeof body.category === 'string' && body.category.trim() ? body.category.trim() : existing.category,
        asin,
        affiliateUrl,
        amazonSearchQuery: searchQuery,
        priceTier:
          body.priceTier === 'budget' || body.priceTier === 'mid' || body.priceTier === 'premium'
            ? body.priceTier
            : existing.priceTier,
        verifiedPrice,
        verifiedOriginalPrice,
        verifiedDiscountText,
        verifiedRating:
          body.verifiedRating === null
            ? null
            : typeof body.verifiedRating === 'number' && body.verifiedRating >= 1 && body.verifiedRating <= 5
            ? body.verifiedRating
            : existing.verifiedRating,
        verifiedReviewCount:
          body.verifiedReviewCount === null
            ? null
            : typeof body.verifiedReviewCount === 'number' && body.verifiedReviewCount >= 0
            ? Math.round(body.verifiedReviewCount)
            : existing.verifiedReviewCount,
        fabric: typeof body.fabric === 'string' && body.fabric.trim() ? body.fabric.trim() : existing.fabric,
        color: typeof body.color === 'string' && body.color.trim() ? body.color.trim() : existing.color,
        description:
          typeof body.description === 'string' && body.description.trim()
            ? body.description.trim()
            : existing.description,
        isFeatured: typeof body.isFeatured === 'boolean' ? body.isFeatured : existing.isFeatured,
        visual:
          typeof body.imageUrl === 'string' && body.imageUrl.trim()
            ? { kind: 'photo', src: imageSrc }
            : existing.visual,
        updatedAt: new Date().toISOString(),
      };

      assertUniqueProductImage(products, imageSrc, existing.id);
      if (!doesCategoryMatchImage(updatedItem)) {
        res.status(400).json({
          error: `Selected image does not match the "${updatedItem.category}" category. Choose a category-appropriate image.`,
        });
        return;
      }

      const nextProducts = [...products];
      nextProducts[idx] = updatedItem;
      writeProductsToDisk(nextProducts);
      res.json({ product: updatedItem, products: nextProducts });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to update product' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const products = readProductsFromDisk();
    const nextProducts = products.filter((p) => p.id !== id);
    if (nextProducts.length === products.length) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    writeProductsToDisk(nextProducts);
    res.json({ products: nextProducts });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MINAKSHI FASHION Amazon Affiliate Store listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
