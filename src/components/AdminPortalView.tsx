import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  KeyRound,
  Lock,
  Plus,
  Search,
  Trash2,
  Edit3,
  AlertCircle,
} from 'lucide-react';
import {
  ALL_DEPARTMENT_IDS,
  AMAZON_ASSOCIATES_TAG,
  DEPARTMENT_LABELS,
  getCategoriesForDepartment,
  SAREE_CATEGORIES,
} from '../data/storeConfig';
import { PHOTO_ASSETS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { AffiliateProduct, CollectionTag, Department, PriceTier } from '../types/shop';
import { getCategoryFallbackImages, validateProductCatalogImages } from '../utils/imageValidator';
import { ProductVisual } from './ProductVisual';

const STUDIO_IMAGES = [
  { label: 'Crimson Banarasi Saree', value: PHOTO_ASSETS.crimsonBanarasi },
  { label: 'Marigold Kanjivaram Saree', value: PHOTO_ASSETS.marigoldKanjivaram },
  { label: 'Emerald Paithani Saree', value: PHOTO_ASSETS.emeraldPaithani },
  { label: 'Pastel Organza Saree', value: PHOTO_ASSETS.roseOrganza },
  { label: 'Jewel Tone Georgette Saree', value: PHOTO_ASSETS.plumPartyGeorgette },
  { label: 'Peacock Teal Bandhani Silk Saree', value: PHOTO_ASSETS.tealBandhani },
  { label: 'Festive Designer Kurti Set', value: PHOTO_ASSETS.burgundyKurti },
  { label: 'Ivory Chanderi Anarkali', value: PHOTO_ASSETS.ivoryAnarkali },
  { label: 'Royal Sharara Suit Set', value: PHOTO_ASSETS.plumSharara },
  { label: 'Bridal Festive Lehenga', value: PHOTO_ASSETS.bridalLehenga },
  { label: 'Evening Party Wear Gown', value: PHOTO_ASSETS.rosePartyGown },
  { label: 'Floral Western Dress', value: PHOTO_ASSETS.floralWesternDress },
  { label: 'Beauty & Makeup Kit', value: PHOTO_ASSETS.beautyMakeupKit },
  { label: "Women's Footwear Collection", value: PHOTO_ASSETS.womensFootwear },
  { label: "Women's Gold Kundan Jewellery", value: PHOTO_ASSETS.womensJewellery },
  { label: 'Kids Fashion Ethnic & Frock', value: PHOTO_ASSETS.kidsFashion },
  { label: 'Baby Organic Cotton Essentials', value: PHOTO_ASSETS.babyProducts },
  { label: 'Toys, Plush & Wooden Games', value: PHOTO_ASSETS.toysGames },
  { label: 'Fashion Tote & Sling Handbag Set', value: PHOTO_ASSETS.fashionToteHandbag },
  { label: 'Pearl Hair Accessories & Silk Stole', value: PHOTO_ASSETS.hairAccessoriesStole },
  { label: 'Pure Cotton Loungewear & Camisoles', value: PHOTO_ASSETS.cottonLoungewear },
  { label: 'Matte Lipsticks, Foundation & Blush', value: PHOTO_ASSETS.lipstickFoundation },
  { label: 'Embroidered Mojari Flats & Sneakers', value: PHOTO_ASSETS.ethnicMojariSneakers },
  { label: 'Bridal Kundan Choker & Jhumka Set', value: PHOTO_ASSETS.bridalKundanChoker },
  { label: 'Indigo Jamdani Handloom Cotton Saree', value: PHOTO_ASSETS.cottonHandloomSaree },
  { label: 'Midnight Sequin Party Wear Saree', value: PHOTO_ASSETS.navySequinPartySaree },
  { label: 'Jaipur Indigo Cotton Kurti & Palazzo Set', value: PHOTO_ASSETS.indigoCottonKurtiPalazzo },
  { label: 'Ivory Schiffli Peplum Top & Trousers', value: PHOTO_ASSETS.womensPeplumTopCoord },
  { label: 'Emerald Festive Salwar Suit & Dupatta', value: PHOTO_ASSETS.emeraldFestiveSalwarDupatta },
  { label: 'Antique Gold Velvet Bridal Potli Clutch', value: PHOTO_ASSETS.bridalPotliClutch },
  { label: 'Girls Floral Smocked Party Frock', value: PHOTO_ASSETS.girlsFloralFrock },
  { label: 'Boys Cotton Casual Shirt & Shorts Set', value: PHOTO_ASSETS.boysCasualOutfit },
  { label: 'Boys Royal Blue Embroidered Kurta Pajama', value: PHOTO_ASSETS.boysEthnicKurta },
  { label: 'Plush Golden Teddy Bear Soft Toy', value: PHOTO_ASSETS.plushTeddyBear },
  { label: 'Multicolor Interlocking Building Blocks Set', value: PHOTO_ASSETS.buildingBlocksSet },
  { label: 'Family Wooden Board Game & Puzzle Set', value: PHOTO_ASSETS.woodenBoardGame },
];

const COLLECTION_OPTIONS: { id: CollectionTag; label: string }[] = [
  { id: 'best-selling-sarees', label: 'Best Selling Sarees' },
  { id: 'trending-sarees', label: 'Trending Sarees' },
  { id: 'new-arrivals', label: 'New Arrivals' },
  { id: 'designer-kurtis', label: 'Designer Kurtis' },
  { id: 'womens-ethnic', label: "Women's Ethnic Wear" },
  { id: 'party-wear', label: 'Party Wear' },
  { id: 'wedding-fashion', label: 'Wedding Fashion' },
  { id: 'best-deals', label: 'Best Amazon Deals' },
  { id: 'recommended', label: 'Recommended' },
];

export const AdminPortalView: React.FC = () => {
  const {
    products,
    setProductsFromAdmin,
    adminToken,
    setAdminToken,
    navigateToHome,
    showToast,
  } = useStore();

  const [statusLoading, setStatusLoading] = useState(true);
  const [staticHosting, setStaticHosting] = useState(false);
  const [adminStatus, setAdminStatus] = useState<{
    claimed: boolean;
    envConfigured: boolean;
    paapiConfigured: boolean;
    partnerTag: string;
  }>({
    claimed: true,
    envConfigured: false,
    paapiConfigured: false,
    partnerTag: AMAZON_ASSOCIATES_TAG,
  });

  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // PA-API Lookup
  const [lookupAsin, setLookupAsin] = useState('');
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);

  // Product Form State (Add / Edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [department, setDepartment] = useState<Department>('sarees');
  const [category, setCategory] = useState(SAREE_CATEGORIES[0]);
  const [asin, setAsin] = useState('');
  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [imageUrl, setImageUrl] = useState(PHOTO_ASSETS.crimsonBanarasi);
  const [verifiedPrice, setVerifiedPrice] = useState('');
  const [verifiedOriginalPrice, setVerifiedOriginalPrice] = useState('');
  const [verifiedRating, setVerifiedRating] = useState('');
  const [verifiedReviewCount, setVerifiedReviewCount] = useState('');
  const [fabric, setFabric] = useState('Pure Silk');
  const [color, setColor] = useState('Crimson Red');
  const [priceTier, setPriceTier] = useState<PriceTier>('mid');
  const [description, setDescription] = useState('');
  const [collectionTags, setCollectionTags] = useState<CollectionTag[]>([
    'best-selling-sarees',
    'new-arrivals',
  ]);
  const [isFeatured, setIsFeatured] = useState(true);
  const [saveBusy, setSaveBusy] = useState(false);
  const [clicksMap, setClicksMap] = useState<Record<string, { clicks: number }>>({});

  useEffect(() => {
    fetch('/api/admin/status')
      .then(async (r) => {
        const ct = r.headers.get('content-type') || '';
        if (!r.ok || !ct.includes('application/json')) {
          setStaticHosting(true);
          return;
        }
        const data = await r.json();
        setAdminStatus(data);
      })
      .catch(() => {
        setStaticHosting(true);
      })
      .finally(() => setStatusLoading(false));
  }, []);

  useEffect(() => {
    if (!adminToken) return;
    fetch('/api/admin/analytics', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then(async (r) => {
        const ct = r.headers.get('content-type') || '';
        return r.ok && ct.includes('application/json') ? r.json() : null;
      })
      .then((data) => {
        if (data?.clicks) setClicksMap(data.clicks);
      })
      .catch(() => {});
  }, [adminToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (staticHosting) {
      setAuthError('Admin login requires a Node backend server. On static hosting (Vercel / Netlify), the 98-product storefront runs directly from the build.');
      return;
    }
    setAuthError('');
    setAuthBusy(true);
    try {
      const endpoint = adminStatus.claimed ? '/api/admin/login' : '/api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        setAuthError('Backend API is unavailable on static hosting.');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setAdminToken(data.token);
      setAdminStatus((prev) => ({ ...prev, claimed: true }));
      setPasscodeInput('');
      showToast('Signed in to Admin Catalog Manager');
    } catch {
      setAuthError('Unable to reach server authentication endpoint.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePaapiLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setLookupMessage(null);
    setLookupBusy(true);
    try {
      const res = await fetch('/api/admin/amazon-lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ asin: lookupAsin }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.suggestedUrl) {
          setAsin(lookupAsin.trim().toUpperCase());
          setAffiliateUrl(data.suggestedUrl);
        }
        setLookupMessage(data.message || data.error || 'Lookup unavailable.');
        return;
      }

      if (data.asin) setAsin(data.asin);
      if (data.title) setName(data.title);
      if (data.affiliateUrl) setAffiliateUrl(data.affiliateUrl);
      if (data.imageUrl) setImageUrl(data.imageUrl);
      if (data.verifiedPrice) setVerifiedPrice(String(data.verifiedPrice));
      if (data.verifiedOriginalPrice) setVerifiedOriginalPrice(String(data.verifiedOriginalPrice));
      setLookupMessage('Verified Amazon product details populated from PA-API v5.');
    } catch {
      setLookupMessage('Unable to contact Amazon PA-API endpoint.');
    } finally {
      setLookupBusy(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDepartment('sarees');
    setCategory(SAREE_CATEGORIES[0]);
    setAsin('');
    setAffiliateUrl('');
    setImageUrl(PHOTO_ASSETS.crimsonBanarasi);
    setVerifiedPrice('');
    setVerifiedOriginalPrice('');
    setVerifiedRating('');
    setVerifiedReviewCount('');
    setFabric('Pure Silk');
    setColor('Crimson Red');
    setPriceTier('mid');
    setDescription('');
    setCollectionTags(['best-selling-sarees', 'new-arrivals']);
    setIsFeatured(true);
  };

  const startEditing = (p: AffiliateProduct) => {
    setEditingId(p.id);
    setName(p.name);
    setDepartment(p.department);
    setCategory(p.category);
    setAsin(p.asin || '');
    setAffiliateUrl(p.affiliateUrl);
    setImageUrl(p.visual.kind === 'photo' ? p.visual.src : PHOTO_ASSETS.crimsonBanarasi);
    setVerifiedPrice(p.verifiedPrice !== null ? String(p.verifiedPrice) : '');
    setVerifiedOriginalPrice(p.verifiedOriginalPrice !== null ? String(p.verifiedOriginalPrice) : '');
    setVerifiedRating(p.verifiedRating !== null ? String(p.verifiedRating) : '');
    setVerifiedReviewCount(p.verifiedReviewCount !== null ? String(p.verifiedReviewCount) : '');
    setFabric(p.fabric);
    setColor(p.color);
    setPriceTier(p.priceTier);
    setDescription(p.description);
    setCollectionTags(p.collectionTags);
    setIsFeatured(Boolean(p.isFeatured));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSaveBusy(true);
    try {
      const payload = {
        name,
        department,
        category,
        asin: asin.trim().toUpperCase(),
        affiliateUrl: affiliateUrl.trim() || undefined,
        imageUrl: imageUrl.trim(),
        verifiedPrice: verifiedPrice ? Number(verifiedPrice) : null,
        verifiedOriginalPrice: verifiedOriginalPrice ? Number(verifiedOriginalPrice) : null,
        verifiedRating: verifiedRating ? Number(verifiedRating) : null,
        verifiedReviewCount: verifiedReviewCount ? Number(verifiedReviewCount) : null,
        fabric,
        color,
        priceTier,
        description,
        collectionTags,
        isFeatured,
      };

      const url = editingId ? `/api/admin/products/${editingId}` : '/api/admin/products';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not save product.');
        return;
      }
      if (Array.isArray(data.products)) {
        setProductsFromAdmin(data.products);
      }
      showToast(editingId ? 'Product updated.' : 'Verified Amazon product added.');
      resetForm();
    } catch {
      showToast('Failed to save product to server.');
    } finally {
      setSaveBusy(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.products)) {
        setProductsFromAdmin(data.products);
        showToast('Product removed from catalog.');
      }
    } catch {
      showToast('Failed to delete product.');
    }
  };

  const toggleCollectionTag = (tag: CollectionTag) => {
    setCollectionTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="bg-[#F8F7F3] min-h-[80vh] py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={navigateToHome}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF8C00] hover:text-[#172033] mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to MINAKSHI FASHION</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#FF8C00] font-extrabold">
              Amazon Associates Partner Tag: {adminStatus.partnerTag}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172033] mt-1">
              Admin Product &amp; Affiliate Manager
            </h1>
          </div>

          {adminToken && (
            <button
              type="button"
              onClick={() => setAdminToken(null)}
              className="px-4 py-2 bg-[#FFFFFF] hover:bg-[#071A33] border border-[#E5E7EB] hover:border-[#071A33] rounded-lg text-xs font-bold text-[#172033] hover:text-[#FFFFFF] self-start sm:self-auto transition-colors"
            >
              Sign Out
            </button>
          )}
        </div>

        {/* Auth Gate */}
        {!adminToken ? (
          <div className="max-w-md mx-auto mt-12 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-7 shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-[#071A33] flex items-center justify-center text-[#FFB52E] shrink-0">
                {adminStatus.claimed ? <Lock className="w-5 h-5" /> : <KeyRound className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#172033]">
                  {statusLoading
                    ? 'Checking Admin Status...'
                    : staticHosting
                    ? 'Static Storefront Mode'
                    : adminStatus.claimed
                    ? 'Administrator Sign In'
                    : 'Claim Admin Passcode'}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {staticHosting
                    ? 'Your 98-product MINAKSHI FASHION storefront, search, wishlist, and price alerts run statically here; live admin catalog editing requires the Node server.'
                    : adminStatus.claimed
                    ? 'Sign in to add verified Amazon ASINs, run PA-API lookups, and manage listings.'
                    : 'First-run setup: choose an admin passcode (min 8 chars) to secure your catalog manager.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#172033] mb-1.5">
                  Admin Passcode
                </label>
                <input
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder={adminStatus.claimed ? 'Enter admin passcode' : 'Create passcode (min 8 chars)'}
                  className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-sm text-[#172033] focus:outline-none focus:border-[#FF9900]"
                />
              </div>

              {authError && <p className="text-xs text-red-600 font-semibold">{authError}</p>}

              <button
                type="submit"
                disabled={authBusy || statusLoading}
                className="w-full h-11 bg-[#FF9900] hover:bg-[#FF8C00] disabled:opacity-60 text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider rounded-lg transition-colors"
              >
                {adminStatus.claimed ? 'Sign In to Manager' : 'Set Admin Passcode & Continue'}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: PA-API Lookup + Add/Edit Form */}
            <div className="lg:col-span-5 space-y-6">
              {/* PA-API Lookup Box */}
              <div className="bg-[#071A33] text-[#FFFFFF] border border-[#1E3A5F] rounded-2xl p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[#FFFFFF]">
                    Amazon PA-API v5 ASIN Lookup
                  </h2>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#FF9900]/20 text-[#FFB52E]">
                    {adminStatus.paapiConfigured ? 'API Configured' : 'API Keys Pending'}
                  </span>
                </div>
                <p className="text-xs text-[#CBD5E1]">
                  Credentials stay strictly on the server. Enter a verified 10-character Amazon India
                  ASIN to fetch official details or pre-build your tagged URL.
                </p>
                <form onSubmit={handlePaapiLookup} className="flex gap-2">
                  <input
                    type="text"
                    maxLength={10}
                    value={lookupAsin}
                    onChange={(e) => setLookupAsin(e.target.value.toUpperCase())}
                    placeholder="e.g. B0XXXXXXXX"
                    className="flex-1 h-10 px-3 bg-[#FFFFFF] text-[#172033] border border-[#E5E7EB] rounded-lg text-xs uppercase tabular-nums focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={lookupBusy}
                    className="px-4 h-10 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold rounded-lg inline-flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>{lookupBusy ? 'Checking...' : 'Lookup'}</span>
                  </button>
                </form>
                {lookupMessage && (
                  <p className="text-xs text-[#FFB52E] flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{lookupMessage}</span>
                  </p>
                )}
              </div>

              {/* Add / Edit Verified Product Form */}
              <form
                onSubmit={handleSaveProduct}
                className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-[#172033]">
                    {editingId ? 'Edit Affiliate Product' : 'Add Verified Amazon Product'}
                  </h2>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs font-bold text-[#FF8C00] underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Exact Amazon product title"
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Department
                    </label>
                    <select
                      value={department}
                      onChange={(e) => {
                        const dept = e.target.value as Department;
                        setDepartment(dept);
                        const deptCats = getCategoriesForDepartment(dept);
                        setCategory(deptCats[0] ?? SAREE_CATEGORIES[0]);
                      }}
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    >
                      {ALL_DEPARTMENT_IDS.map((d) => (
                        <option key={d} value={d}>
                          {DEPARTMENT_LABELS[d]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    >
                      {getCategoriesForDepartment(department).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Verified Amazon ASIN
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      value={asin}
                      onChange={(e) => setAsin(e.target.value.toUpperCase())}
                      placeholder="Optional 10-char ASIN"
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs uppercase tabular-nums text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Price Tier
                    </label>
                    <select
                      value={priceTier}
                      onChange={(e) => setPriceTier(e.target.value as PriceTier)}
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    >
                      <option value="budget">Budget Finds</option>
                      <option value="mid">Mid-Range</option>
                      <option value="premium">Luxury Picks</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1">
                    Affiliate URL (auto-tagged with {adminStatus.partnerTag})
                  </label>
                  <input
                    type="url"
                    value={affiliateUrl}
                    onChange={(e) => setAffiliateUrl(e.target.value)}
                    placeholder="https://www.amazon.in/dp/ASIN/?tag=12345678910b4-21"
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1">
                    Product Image (Studio preset or HTTPS Amazon image URL)
                  </label>
                  <select
                    value={STUDIO_IMAGES.some((s) => s.value === imageUrl) ? imageUrl : ''}
                    onChange={(e) => {
                      if (e.target.value) setImageUrl(e.target.value);
                    }}
                    className="w-full h-9 px-3 mb-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] font-medium focus:outline-none focus:border-[#FF9900]"
                  >
                    <option value="">Select bundled studio photography...</option>
                    {STUDIO_IMAGES.map((img) => (
                      <option key={img.value} value={img.value}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://m.media-amazon.com/... or studio path"
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Verified Price (INR, optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={verifiedPrice}
                      onChange={(e) => setVerifiedPrice(e.target.value)}
                      placeholder="Leave empty if unverified"
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs tabular-nums text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Verified MRP (INR, optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={verifiedOriginalPrice}
                      onChange={(e) => setVerifiedOriginalPrice(e.target.value)}
                      placeholder="Optional"
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs tabular-nums text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Verified Rating (1–5, optional)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={5}
                      value={verifiedRating}
                      onChange={(e) => setVerifiedRating(e.target.value)}
                      placeholder="Optional"
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs tabular-nums text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Review Count (optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={verifiedReviewCount}
                      onChange={(e) => setVerifiedReviewCount(e.target.value)}
                      placeholder="Optional"
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs tabular-nums text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">Fabric</label>
                    <input
                      type="text"
                      value={fabric}
                      onChange={(e) => setFabric(e.target.value)}
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">Color</label>
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Verified details about weave, fit, and styling..."
                    className="w-full p-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
                  />
                </div>

                <div>
                  <p className="text-xs font-bold text-[#172033] mb-2">Homepage Sections</p>
                  <div className="flex flex-wrap gap-1.5">
                    {COLLECTION_OPTIONS.map((opt) => {
                      const active = collectionTags.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleCollectionTag(opt.id)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors ${
                            active
                              ? 'bg-[#FF9900] text-[#FFFFFF] border-[#FF9900]'
                              : 'bg-[#FFFFFF] text-[#172033] border-[#E5E7EB] hover:border-[#FF9900]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#172033] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-[#FF9900] w-4 h-4"
                  />
                  <span>Mark as Featured Curation</span>
                </label>

                <button
                  type="submit"
                  disabled={saveBusy}
                  className="w-full h-11 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingId ? 'Save Product Updates' : 'Add to Live Catalog'}</span>
                </button>
              </form>
            </div>

            {/* RIGHT: Existing Catalog List */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#172033]">
                  Live Catalog ({products.length} Items · {validateProductCatalogImages(products).uniqueImageCount} Unique Images)
                </h2>
                <span className="text-xs font-medium text-[#64748B]">
                  All outbound links append tag={adminStatus.partnerTag}
                </span>
              </div>

              <div className="space-y-3">
                {products.map((p) => {
                  const clickCount = clicksMap[p.id]?.clicks ?? 0;
                  return (
                    <div
                      key={p.id}
                      className="p-4 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl flex items-center gap-4 shadow-sm hover:border-[#FF9900] transition-colors"
                    >
                      <ProductVisual
                        visual={p.visual}
                        alt={p.name}
                        className="w-16 aspect-[3/4] rounded-lg shrink-0"
                        imgClassName="object-top"
                        showLabelOverlay={false}
                        fallbackSrcs={getCategoryFallbackImages(p)}
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#64748B]">
                          <span className="font-bold text-[#FF8C00] uppercase">
                            {p.category}
                          </span>
                          <span>·</span>
                          <span>{p.asin ? `ASIN ${p.asin}` : 'Curated Amazon Search'}</span>
                          <span>·</span>
                          <span className="tabular-nums font-medium">{clickCount} clicks</span>
                        </div>
                        <h3 className="text-sm font-bold text-[#172033] truncate mt-0.5">
                          {p.name}
                        </h3>
                        <div className="mt-1 flex items-center gap-3 text-xs text-[#64748B]">
                          <span className="font-semibold text-[#16A34A]">
                            {p.verifiedPrice !== null
                              ? `₹${p.verifiedPrice.toLocaleString('en-IN')}`
                              : 'Price via Amazon.in'}
                          </span>
                          <a
                            href={p.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer nofollow sponsored"
                            className="inline-flex items-center gap-1 text-[#FF8C00] font-bold hover:text-[#172033] hover:underline"
                          >
                            <span>Test Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditing(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-2 rounded-lg border border-[#E5E7EB] hover:border-[#FF9900] text-[#FF8C00] transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-2 rounded-lg border border-[#E5E7EB] hover:border-red-600 text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
