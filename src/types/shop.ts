export type Department =
  | 'sarees'
  | 'women'
  | 'fashion-beauty'
  | 'beauty-makeup'
  | 'shoes-footwear'
  | 'lingerie-innerwear'
  | 'kids-fashion'
  | 'baby-products'
  | 'toys-games'
  | 'jewellery';

export type CollectionTag =
  | 'best-selling-sarees'
  | 'trending-sarees'
  | 'new-arrivals'
  | 'designer-kurtis'
  | 'womens-ethnic'
  | 'party-wear'
  | 'wedding-fashion'
  | 'best-deals'
  | 'recommended';

export type PriceTier = 'budget' | 'mid' | 'premium';

export type TextileMotif =
  | 'banarasi'
  | 'paithani'
  | 'organza'
  | 'patola'
  | 'cotton'
  | 'kurti'
  | 'gown'
  | 'lehenga'
  | 'western'
  | 'bandhani'
  | 'tissue'
  | 'ruffle'
  | 'handbag'
  | 'nightwear'
  | 'beauty'
  | 'footwear'
  | 'jewellery'
  | 'kids'
  | 'baby'
  | 'toys';

export type VisualStyle =
  | {
      kind: 'photo';
      src: string;
      objectPosition?: string;
    }
  | {
      kind: 'textile';
      primaryColor: string;
      secondaryColor: string;
      zariColor: string;
      motif: TextileMotif;
      weaveLabel: string;
    };

export interface AffiliateProduct {
  id: string;
  slug: string;
  name: string;
  department: Department;
  category: string;
  subCategory: string;
  collectionTags: CollectionTag[];
  asin: string | null;
  affiliateUrl: string;
  amazonSearchQuery: string;
  priceTier: PriceTier;
  verifiedPrice: number | null;
  verifiedOriginalPrice: number | null;
  verifiedDiscountText: string | null;
  verifiedRating: number | null;
  verifiedReviewCount: number | null;
  color: string;
  colorHex: string;
  fabric: string;
  occasion: string;
  shortDescription: string;
  description: string;
  highlights: string[];
  visual: VisualStyle;
  isFeatured?: boolean;
  updatedAt: string;
}

export interface EditorialNote {
  id: string;
  authorName: string;
  initials: string;
  city: string;
  categoryLabel: string;
  date: string;
  note: string;
}

export interface PriceAlertSubscription {
  productId: string;
  productName: string;
  email: string;
  subscribedAt: string;
  currentPrice: number | null;
}

export interface CatalogPreset {
  department?: Department | 'all';
  category?: string;
  collectionTag?: CollectionTag;
  priceTier?: PriceTier | 'all';
  query?: string;
  verifiedOnly?: boolean;
}

export type ActivePage =
  | { view: 'home' }
  | { view: 'catalog'; preset?: CatalogPreset }
  | { view: 'product'; productId: string }
  | { view: 'admin' };

export type InfoModalType =
  | null
  | 'wishlist'
  | 'disclosure'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'about'
  | 'blog'
  | 'contact'
  | 'faq';
