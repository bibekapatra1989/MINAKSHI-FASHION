import { AffiliateProduct, Department } from '../types/shop';

export const AMAZON_ASSOCIATES_TAG = '12345678910b4-21';
export const AMAZON_MARKETPLACE_BASE = 'https://www.amazon.in';
export const AMAZON_INFLUENCER_ID = 'influencer-75314ba3';
export const AMAZON_INFLUENCER_STOREFRONT_URL = `https://www.amazon.in/shop/influencer-75314ba3?tag=${AMAZON_ASSOCIATES_TAG}`;
export const AMAZON_INFLUENCER_SHORT_URL = 'https://amzn.in/d/0c63Od6O';

export const AFFILIATE_DISCLOSURE_SHORT =
  'As an Amazon Associate I earn from qualifying purchases.';

export const AFFILIATE_DISCLOSURE_FULL =
  'As an Amazon Associate I earn from qualifying purchases. MINAKSHI FASHION is a curated women’s fashion & saree discovery portal linked with Amazon India. We do not directly sell, stock, price, or ship marketplace products—all orders, live pricing, discounts, shipping, and returns are completed directly on Amazon.in.';

export type SocialPlatform = 'instagram' | 'telegram' | 'whatsapp' | 'youtube' | 'facebook';

export interface SocialChannelConfig {
  id: SocialPlatform;
  name: string;
  url: string;
  cardCaption: string;
  ctaLabel: string;
  accentGradient: string;
  badgeColor: string;
}

export const SOCIAL_LINKS: Record<SocialPlatform, SocialChannelConfig> = {
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    url: 'https://www.instagram.com/minakshi_fashion_04?cnvx=MXhsMzNkOWhhdjN2dg%3D%3D&utm_source=qr',
    cardCaption: 'Daily Saree Reels, New Arrivals & Trending Women’s Styles',
    ctaLabel: 'Follow on Instagram',
    accentGradient: 'from-[#833AB4] via-[#E1306C] to-[#F77737]',
    badgeColor: '#E1306C',
  },
  telegram: {
    id: 'telegram',
    name: 'Telegram',
    url: 'https://t.me/mlpban',
    cardCaption: 'Instant Amazon India Saree & Kurti Deal Alerts',
    ctaLabel: 'Join Telegram',
    accentGradient: 'from-[#229ED9] to-[#0284C7]',
    badgeColor: '#229ED9',
  },
  whatsapp: {
    id: 'whatsapp',
    name: 'WhatsApp',
    url: 'https://whatsapp.com/channel/0029VbEEGCm0gcfCtiCkFB3J',
    cardCaption: 'Follow Our Best Deals & Handpicked Offers Channel',
    ctaLabel: 'Follow Channel',
    accentGradient: 'from-[#16A34A] to-[#15803D]',
    badgeColor: '#16A34A',
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    url: 'https://youtube.com/@minakshi_fashion_04?si=6Vv_Ytf6EkLqqxhx',
    cardCaption: 'Watch Saree Lookbooks, Fabric Guides & Deal Roundups',
    ctaLabel: 'Watch on YouTube',
    accentGradient: 'from-[#EF4444] to-[#DC2626]',
    badgeColor: '#EF4444',
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    url: 'https://www.facebook.com/share/19Vuxr67hq/?mibextid=wwXIfr',
    cardCaption: 'Connect With MINAKSHI FASHION Community',
    ctaLabel: 'Follow on Facebook',
    accentGradient: 'from-[#1877F2] to-[#2563EB]',
    badgeColor: '#1877F2',
  },
};

export const SOCIAL_CHANNEL_LIST: SocialChannelConfig[] = [
  SOCIAL_LINKS.instagram,
  SOCIAL_LINKS.telegram,
  SOCIAL_LINKS.whatsapp,
  SOCIAL_LINKS.youtube,
  SOCIAL_LINKS.facebook,
];

export const MARKETPLACE_LINKS = [
  {
    id: 'amazon',
    label: 'Amazon',
    url: AMAZON_INFLUENCER_STOREFRONT_URL,
    isAffiliate: true,
  },
];

export function buildAmazonAffiliateUrl(asin: string | null, searchQuery: string): string {
  const cleanAsin = asin?.trim().toUpperCase();
  if (cleanAsin && /^[A-Z0-9]{10}$/.test(cleanAsin)) {
    return `${AMAZON_MARKETPLACE_BASE}/dp/${cleanAsin}/?tag=${AMAZON_ASSOCIATES_TAG}`;
  }
  return `${AMAZON_MARKETPLACE_BASE}/s?k=${encodeURIComponent(
    searchQuery
  )}&tag=${AMAZON_ASSOCIATES_TAG}`;
}

export function buildAmazonCategoryUrl(keywords: string): string {
  return `${AMAZON_MARKETPLACE_BASE}/s?k=${encodeURIComponent(
    keywords
  )}&tag=${AMAZON_ASSOCIATES_TAG}`;
}

export const STORE_CONFIG = {
  brandName: 'MINAKSHI FASHION',
  shortBrandName: 'MINAKSHI FASHION',
  tagline: 'Shop Smart... Save More...',
  subtitle:
    'Sarees, Silk Sarees, Women’s Kurtis, Beauty, Footwear, Jewellery, Kids & Baby Fashion Deals on Amazon.in',
  supportHours: 'Monday – Saturday, 10:00 AM – 7:00 PM IST',
};

export const ALL_DEPARTMENT_IDS: Department[] = [
  'sarees',
  'women',
  'fashion-beauty',
  'beauty-makeup',
  'shoes-footwear',
  'lingerie-innerwear',
  'kids-fashion',
  'baby-products',
  'toys-games',
  'jewellery',
];

export const DEPARTMENT_LABELS: Record<Department, string> = {
  sarees: 'Sarees',
  women: 'Ladies Fashion',
  'fashion-beauty': 'Fashion & Beauty',
  'beauty-makeup': 'Beauty & Makeup',
  'shoes-footwear': 'Shoes & Footwear',
  'lingerie-innerwear': "Women's Lingerie & Innerwear",
  'kids-fashion': 'Kids Fashion',
  'baby-products': 'Baby Products',
  'toys-games': 'Toys & Games',
  jewellery: "Women's Jewellery",
};

export const DEPARTMENT_DEAL_BADGES: Record<Department, string> = {
  sarees: 'Saree Deal',
  women: 'Ladies Deal',
  'fashion-beauty': 'Fashion Deal',
  'beauty-makeup': 'Beauty Deal',
  'shoes-footwear': 'Footwear Deal',
  'lingerie-innerwear': 'Essentials Deal',
  'kids-fashion': 'Kids Deal',
  'baby-products': 'Baby Deal',
  'toys-games': 'Toys Deal',
  jewellery: 'Jewellery Deal',
};

export const SAREE_CATEGORIES: string[] = [
  'Banarasi Silk Sarees',
  'Kanjivaram Silk Sarees',
  'Paithani Sarees',
  'Organza Sarees',
  'Georgette Sarees',
  'Cotton Sarees',
  'Chiffon Sarees',
  'Party Wear Sarees',
  'Wedding Sarees',
  'Designer Silk Sarees',
  'Printed Sarees',
  'Floral Sarees',
  'Embroidered Sarees',
  'Handloom Sarees',
  'Soft Silk Sarees',
  'Linen Sarees',
  'Bandhani Sarees',
  'Chanderi Sarees',
  'Maheshwari Sarees',
  'Patola Sarees',
  'Net Sarees',
  'Tissue Sarees',
  'Ruffle Sarees',
  'Festive Sarees',
  'Daily Wear Sarees',
  'Traditional Sarees',
  'Kalamkari Sarees',
  'Mirror Work Sarees',
  'Satin Sarees',
  'Wedding Silk Sarees',
  'South Indian Sarees',
  'Designer Party Sarees',
  'Lightweight Sarees',
  'Sequin Sarees',
  'Premium Bridal Sarees',
];

export const LADIES_CATEGORIES: string[] = [
  'Designer Kurtis',
  'Cotton Kurtis',
  'Anarkali Kurtis',
  'Kurti Pant Sets',
  'Palazzo Suits',
  'Straight Kurta Sets',
  'Sharara Suits',
  'Salwar Suits',
  'Party Wear Gowns',
  'Designer Lehengas',
  'Western Dresses',
  'Floral Maxi Dresses',
  "Women's Co-ord Sets",
  'Ethnic Dresses',
  'Party Wear Dresses',
  "Women's Tops",
  'Long Kurtis',
  'Short Kurtis',
  "Women's Nightwear",
  'Leggings',
  'Designer Dupattas',
  'Festive Suits',
  'Wedding Dresses',
  'Embroidered Suits',
  'Casual Dresses',
  "Women's Fashion Accessories",
];

export const EXTRA_DEPARTMENT_CATEGORIES: Record<
  Exclude<Department, 'sarees' | 'women'>,
  string[]
> = {
  'fashion-beauty': ["Women's Fashion Accessories", 'Fashion Bags', 'Hair Accessories'],
  'beauty-makeup': [
    'Lipstick',
    'Makeup Kits',
    'Foundation',
    'Kajal',
    'Face Makeup',
    'Beauty Accessories',
  ],
  'shoes-footwear': ["Women's Sandals", 'Heels', 'Flats', 'Sneakers', 'Casual Shoes'],
  'lingerie-innerwear': ["Women's Innerwear", 'Everyday Essentials', 'Comfortable Nightwear'],
  'kids-fashion': ['Kids Dresses', 'Girls Clothing', 'Boys Clothing', 'Kids Ethnic Wear'],
  'baby-products': ['Baby Clothing', 'Baby Accessories', 'Baby Essentials'],
  'toys-games': ['Educational Toys', 'Soft Toys', 'Building Toys', 'Indoor Games'],
  jewellery: [
    'Earrings',
    'Necklaces',
    'Bangles',
    'Bracelets',
    'Rings',
    'Traditional Jewellery',
    'Artificial Jewellery',
  ],
};

export function getCategoriesForDepartment(dept: Department | 'all'): string[] {
  if (dept === 'sarees') return ['Designer Sarees', 'Silk Sarees', ...SAREE_CATEGORIES];
  if (dept === 'women') {
    return [
      "Women's Kurtis",
      'Ladies Dresses',
      'Ethnic Wear',
      'Party Wear',
      'Wedding Wear',
      ...LADIES_CATEGORIES,
    ];
  }
  if (dept !== 'all' && dept in EXTRA_DEPARTMENT_CATEGORIES) {
    return EXTRA_DEPARTMENT_CATEGORIES[dept as Exclude<Department, 'sarees' | 'women'>];
  }
  return Array.from(
    new Set([
      'Ladies Fashion',
      'Fashion & Beauty',
      'Beauty & Makeup',
      'Shoes & Footwear',
      "Women's Lingerie & Innerwear",
      'Kids Fashion',
      'Baby Products',
      'Toys & Games',
      "Women's Jewellery",
      'Sarees',
      'Designer Sarees',
      'Silk Sarees',
      "Women's Kurtis",
      'Ladies Dresses',
      'Ethnic Wear',
      'Party Wear',
      'Wedding Wear',
      ...SAREE_CATEGORIES,
      ...LADIES_CATEGORIES,
      ...Object.values(EXTRA_DEPARTMENT_CATEGORIES).flat(),
    ])
  );
}

export function matchesUmbrellaCategory(
  product: AffiliateProduct,
  selectedCategory: string
): boolean {
  if (selectedCategory === 'all') return true;
  if (product.category === selectedCategory || product.subCategory === selectedCategory) {
    return true;
  }

  switch (selectedCategory) {
    case 'Ladies Fashion':
      return product.department === 'women';
    case 'Fashion & Beauty':
      return (
        product.department === 'fashion-beauty' ||
        product.category === "Women's Fashion Accessories"
      );
    case 'Beauty & Makeup':
      return product.department === 'beauty-makeup';
    case 'Shoes & Footwear':
      return product.department === 'shoes-footwear';
    case "Women's Lingerie & Innerwear":
      return (
        product.department === 'lingerie-innerwear' ||
        product.category === "Women's Nightwear"
      );
    case 'Kids Fashion':
      return product.department === 'kids-fashion';
    case 'Baby Products':
      return product.department === 'baby-products';
    case 'Toys & Games':
      return product.department === 'toys-games';
    case "Women's Jewellery":
      return (
        product.department === 'jewellery' ||
        product.slug.includes('jhumka') ||
        product.category.toLowerCase().includes('jewellery')
      );
    case 'Sarees':
      return product.department === 'sarees';
    case 'Designer Sarees':
      return (
        product.department === 'sarees' &&
        /designer|organza|net|ruffle|sequin|mirror|satin/i.test(
          `${product.category} ${product.subCategory} ${product.name}`
        )
      );
    case 'Silk Sarees':
      return (
        product.department === 'sarees' &&
        /silk|banarasi|kanjivaram|paithani|patola|chanderi|maheshwari|tissue/i.test(
          `${product.category} ${product.subCategory} ${product.fabric}`
        )
      );
    case "Women's Kurtis":
      return /kurti|kurta|anarkali/i.test(`${product.category} ${product.subCategory}`);
    case 'Ladies Dresses':
      return (
        product.department === 'women' &&
        /dress|gown|maxi|co-ord/i.test(`${product.category} ${product.subCategory}`)
      );
    case 'Ethnic Wear':
      return (
        product.collectionTags.includes('womens-ethnic') ||
        /ethnic|kurti|kurta|anarkali|palazzo|sharara|salwar|lehenga|dupatta|traditional/i.test(
          `${product.category} ${product.subCategory}`
        )
      );
    case 'Party Wear':
      return (
        product.collectionTags.includes('party-wear') ||
        /party|gown|sequin|cocktail|ruffle/i.test(`${product.category} ${product.subCategory}`)
      );
    case 'Wedding Wear':
      return (
        product.collectionTags.includes('wedding-fashion') ||
        /wedding|bridal|lehenga|banarasi|kanjivaram|paithani/i.test(
          `${product.category} ${product.subCategory}`
        )
      );
    default:
      return false;
  }
}

export const POLICY_CONTENT: Record<
  'disclosure' | 'privacy' | 'terms' | 'disclaimer' | 'about' | 'blog' | 'faq',
  { title: string; sections: { heading: string; body: string }[] }
> = {
  about: {
    title: 'About MINAKSHI FASHION',
    sections: [
      {
        heading: 'Shop Smart... Save More...',
        body: 'MINAKSHI FASHION is an Indian women’s fashion discovery portal dedicated exclusively to sarees, silk sarees, designer sarees, women’s kurtis, ladies dresses, ethnic wear, party wear, wedding wear, and accessories.',
      },
      {
        heading: 'How Our Amazon Curation Works',
        body: 'Our editorial team organizes 60+ saree weaves and ladies fashion staples into easy-to-browse categories so shoppers can inspect fabrics, compare styling notes, save favorites to their wishlist, and visit our official Amazon Influencer Storefront (influencer-75314ba3) or verified Amazon India listings in one click.',
      },
    ],
  },
  blog: {
    title: 'MINAKSHI FASHION Style Guide & Blog',
    sections: [
      {
        heading: 'Choosing the Right Silk Saree: Banarasi vs. Kanjivaram vs. Paithani',
        body: 'For bridal mandaps and grand receptions, Katan Banarasi and korvai Kanjivaram silk sarees offer rich zari structure. For daytime haldi, puja, or Maharashtrian festivities, emerald or peacock Paithani drapes bring vibrant woven pallus.',
      },
      {
        heading: 'Smart Everyday Ethnic Wardrobe: Cotton Kurtis, Palazzo Sets & Co-ords',
        body: 'Build a breathable all-season rotation with pure cambric cotton kurtis paired with 4-way stretch ankle leggings or flared palazzo sets—effortless for workwear, campus, and family lunches.',
      },
      {
        heading: 'Party & Wedding Guest Styling Tips',
        body: 'Switch seamlessly from sangeet to cocktail nights with pre-draped ruffle sarees, sequined georgette drapes, rose organza florals, or belted satin party gowns paired with kundan chandbali earrings.',
      },
    ],
  },
  disclosure: {
    title: 'Amazon Associates Affiliate Disclosure',
    sections: [
      {
        heading: 'Affiliate Relationship',
        body: AFFILIATE_DISCLOSURE_FULL,
      },
      {
        heading: 'Live Pricing, Discounts & Availability',
        body: 'Prices, promotional discounts, customer ratings, and stock availability on Amazon India change continuously. We never invent or display unverified prices or discount percentages. Clicking BUY NOW takes you straight to Amazon.in to view live verified pricing and complete your purchase.',
      },
      {
        heading: 'Associates Tracking Tag',
        body: `All eligible outbound Amazon India product and search links carry our Amazon Associates tag (${AMAZON_ASSOCIATES_TAG}) at zero extra cost to shoppers.`,
      },
    ],
  },
  disclaimer: {
    title: 'Marketplace & Product Disclaimer',
    sections: [
      {
        heading: 'Third-Party Fulfillment',
        body: 'MINAKSHI FASHION does not manufacture, warehouse, ship, or accept payments for any garments listed. All orders, shipping timelines, GST invoices, payment security, and returns are handled directly by Amazon India under their official buyer protection terms.',
      },
      {
        heading: 'Trademarks & Imagery',
        body: 'Amazon and Amazon.in are trademarks of Amazon.com, Inc. or its affiliates. Studio fashion photography and textile illustrations on this portal represent style categories curated for shopping discovery.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Browser Storage Only',
        body: 'Your saved Wishlist and Recently Viewed styles are stored locally inside your own browser so you can compare outfits across visits.',
      },
      {
        heading: 'External Redirects',
        body: 'When you click BUY NOW or VIEW ON AMAZON, or visit our official Instagram, Telegram, WhatsApp, YouTube, or Facebook pages, those platforms open in a new tab under their respective privacy policies.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Discovery Portal Use',
        body: 'MINAKSHI FASHION is an informational and Amazon affiliate product discovery website exclusively for Indian sarees and ladies fashion.',
      },
      {
        heading: 'Marketplace Orders & Returns',
        body: 'Any purchase initiated through an outbound link is governed solely by Amazon India’s checkout, delivery, warranty, and return policies.',
      },
    ],
  },
  faq: {
    title: 'Customer Support & FAQ',
    sections: [
      {
        heading: 'Do I complete my purchase on MINAKSHI FASHION?',
        body: 'No. Your Wishlist lets you shortlist favorite sarees and ladies fashion items here, and every BUY NOW and VIEW ON AMAZON button redirects you to Amazon India in a new tab for secure checkout and delivery.',
      },
      {
        heading: 'Where can I get daily deal alerts?',
        body: 'Join our Telegram channel, WhatsApp Channel, Instagram, YouTube, and Facebook pages featured in the Follow MINAKSHI FASHION section.',
      },
      {
        heading: 'How can the store owner manage verified Amazon ASINs?',
        body: 'Authorized administrators can open the Admin Catalog link in the footer to enter verified Amazon India ASINs, run PA-API v5 lookups when configured on the server, and publish live price/discount badges.',
      },
    ],
  },
};
