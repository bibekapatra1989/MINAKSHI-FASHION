import { AffiliateProduct, Department } from '../types/shop';

export const CURATED_PRODUCT_IMAGE_IDS: readonly string[] = [
  // Sarees (35)
  'sar-01-banarasi-silk',
  'sar-02-kanjivaram-silk',
  'sar-03-paithani',
  'sar-04-organza',
  'sar-05-georgette',
  'sar-06-cotton',
  'sar-07-chiffon',
  'sar-08-party-wear',
  'sar-09-wedding',
  'sar-10-designer-silk',
  'sar-11-printed',
  'sar-12-floral',
  'sar-13-embroidered',
  'sar-14-handloom',
  'sar-15-soft-silk',
  'sar-16-linen',
  'sar-17-bandhani',
  'sar-18-chanderi',
  'sar-19-maheshwari',
  'sar-20-patola',
  'sar-21-net',
  'sar-22-tissue',
  'sar-23-ruffle',
  'sar-24-festive',
  'sar-25-daily-wear',
  'sar-26-traditional',
  'sar-27-kalamkari',
  'sar-28-mirror-work',
  'sar-29-satin',
  'sar-30-wedding-silk',
  'sar-31-south-indian',
  'sar-32-designer-party',
  'sar-33-lightweight',
  'sar-34-sequin',
  'sar-35-premium-bridal',
  // Ladies Fashion (27)
  'wom-01-designer-kurti',
  'wom-02-cotton-kurti',
  'wom-03-anarkali-kurti',
  'wom-04-kurti-pant-set',
  'wom-05-palazzo-suit-set',
  'wom-06-straight-kurta-set',
  'wom-07-sharara-suit',
  'wom-08-salwar-suit',
  'wom-09-party-gown',
  'wom-10-designer-lehenga',
  'wom-11-western-dress',
  'wom-12-floral-maxi-dress',
  'wom-13-coord-set',
  'wom-14-ethnic-wear-dress',
  'wom-15-party-wear-dress',
  'wom-16-womens-tops',
  'wom-17-long-kurti',
  'wom-18-short-kurti',
  'wom-19-nightwear',
  'wom-20-leggings',
  'wom-21-designer-dupatta',
  'wom-22-festive-wear-suit',
  'wom-23-wedding-wear-dress',
  'wom-24-embroidered-suit',
  'wom-25-casual-wear-dress',
  'wom-26-fashion-accessories-potli',
  'wom-27-fashion-accessories-jhumka',
  // Fashion & Beauty (3)
  'fab-01-fashion-bags',
  'fab-02-hair-accessories',
  'fab-03-fashion-accessories-belt-scarf',
  // Beauty & Makeup (6)
  'bty-01-makeup-kits',
  'bty-02-lipstick',
  'bty-03-foundation',
  'bty-04-kajal',
  'bty-05-face-makeup',
  'bty-06-beauty-accessories',
  // Shoes & Footwear (5)
  'sho-01-womens-sandals',
  'sho-02-heels',
  'sho-03-flats',
  'sho-04-sneakers',
  'sho-05-casual-shoes',
  // Women's Lingerie & Innerwear (4)
  'lin-01-womens-innerwear',
  'lin-02-everyday-essentials',
  'lin-03-comfortable-nightwear',
  'lin-04-floral-nightdress',
  // Kids Fashion (4)
  'kid-01-kids-dresses',
  'kid-02-girls-clothing',
  'kid-03-boys-clothing',
  'kid-04-kids-ethnic-wear',
  // Baby Products (3)
  'bab-01-baby-clothing',
  'bab-02-baby-accessories',
  'bab-03-baby-essentials',
  // Toys & Games (4)
  'toy-01-educational-toys',
  'toy-02-soft-toys',
  'toy-03-building-toys',
  'toy-04-indoor-games',
  // Women's Jewellery (7)
  'jew-01-earrings',
  'jew-02-necklaces',
  'jew-03-bangles',
  'jew-04-bracelets',
  'jew-05-rings',
  'jew-06-traditional-jewellery',
  'jew-07-artificial-jewellery',
];

export const PRODUCT_IMAGE_MAP: Record<string, string> = Object.fromEntries(
  CURATED_PRODUCT_IMAGE_IDS.map((id) => [id, `/src/assets/images/products/${id}.jpg`])
);

const CURATED_ID_SET = new Set<string>(CURATED_PRODUCT_IMAGE_IDS);

export function getUniqueProductImageUrl(productId: string): string | null {
  return PRODUCT_IMAGE_MAP[productId] ?? null;
}

export function isValidProductImageUrl(src: string | undefined | null): boolean {
  if (!src || typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/images/')) {
    return /\.(jpg|jpeg|png|webp|avif)$/i.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const DEPARTMENT_FORBIDDEN_KEYWORDS: Record<Department, string[]> = {
  sarees: ['toy', 'teddy', 'baby', 'kids', 'boys', 'girls', 'footwear', 'mojari', 'sneaker', 'makeup', 'lipstick', 'loungewear', 'jewellery', 'choker', 'handbag'],
  women: ['toy', 'teddy', 'baby', 'boys_', 'girls_', 'kids_fashion', 'footwear', 'mojari', 'sneaker', 'makeup', 'lipstick'],
  'fashion-beauty': ['saree', 'toy', 'teddy', 'baby', 'kids', 'boys_', 'girls_', 'footwear', 'loungewear'],
  'beauty-makeup': ['saree', 'toy', 'teddy', 'baby', 'kids', 'boys_', 'girls_', 'footwear', 'loungewear', 'kurti', 'anarkali', 'lehenga', 'sharara'],
  'shoes-footwear': ['saree', 'toy', 'teddy', 'baby', 'kids', 'boys_', 'girls_', 'makeup', 'lipstick', 'loungewear', 'kurti', 'jewellery', 'choker'],
  'lingerie-innerwear': ['saree', 'toy', 'teddy', 'baby', 'kids', 'boys_', 'girls_', 'footwear', 'makeup', 'jewellery', 'choker', 'lehenga'],
  'kids-fashion': ['saree', 'toy', 'teddy', 'makeup', 'lipstick', 'footwear', 'jewellery', 'choker', 'loungewear', 'handbag'],
  'baby-products': ['saree', 'makeup', 'lipstick', 'footwear', 'jewellery', 'choker', 'womens_', 'boys_', 'girls_'],
  'toys-games': ['saree', 'womens_', 'girls_', 'boys_', 'kids_fashion', 'makeup', 'lipstick', 'footwear', 'jewellery', 'choker', 'loungewear'],
  jewellery: ['saree', 'toy', 'teddy', 'baby', 'kids', 'boys_', 'girls_', 'footwear', 'mojari', 'sneaker', 'makeup', 'lipstick', 'loungewear', 'kurti', 'lehenga'],
};

export function doesCategoryMatchImage(product: AffiliateProduct): boolean {
  if (product.visual.kind !== 'photo') return true;
  const src = product.visual.src;
  if (!isValidProductImageUrl(src)) return false;

  // Exact per-product unique asset always passes if IDs align
  if (src.startsWith('/src/assets/images/products/')) {
    const expected = PRODUCT_IMAGE_MAP[product.id];
    if (expected && src !== expected) {
      return false;
    }
    if (src === expected) {
      return true;
    }
  }

  const lowerSrc = src.toLowerCase();
  const forbidden = DEPARTMENT_FORBIDDEN_KEYWORDS[product.department] ?? [];
  if (forbidden.some((kw) => lowerSrc.includes(kw))) {
    return false;
  }

  // Specific sub-category safeguards:
  const lowerCat = product.category.toLowerCase();
  const lowerName = product.name.toLowerCase();
  if (product.department === 'kids-fashion') {
    const isBoys = lowerCat.includes('boy') || lowerName.includes('boys');
    const isGirls = lowerCat.includes('girl') || lowerCat.includes('dress') || lowerName.includes('frock') || lowerName.includes('sharara');
    if (isBoys && (lowerSrc.includes('girl') || lowerSrc.includes('frock') || lowerSrc.includes('dress'))) {
      return false;
    }
    if (isGirls && lowerSrc.includes('boy')) {
      return false;
    }
  }

  if (product.department === 'toys-games') {
    const isSoftToy = lowerCat.includes('soft') || lowerName.includes('teddy');
    if (!isSoftToy && lowerSrc.includes('teddy')) {
      return false;
    }
  }

  return true;
}

export interface CatalogImageValidationReport {
  valid: boolean;
  total: number;
  uniqueImageCount: number;
  invalidIds: string[];
  duplicateUrls: string[];
  duplicateProductIds: string[];
  mismatchedIds: string[];
}

export function validateProductCatalogImages(
  products: AffiliateProduct[]
): CatalogImageValidationReport {
  const urlOwners = new Map<string, string[]>();
  const invalidIds: string[] = [];
  const mismatchedIds: string[] = [];

  for (const p of products) {
    if (p.visual.kind !== 'photo') {
      invalidIds.push(p.id);
      continue;
    }
    const src = p.visual.src?.trim() ?? '';
    if (!isValidProductImageUrl(src)) {
      invalidIds.push(p.id);
    }
    if (!doesCategoryMatchImage(p)) {
      mismatchedIds.push(p.id);
    }
    const owners = urlOwners.get(src) ?? [];
    owners.push(p.id);
    urlOwners.set(src, owners);
  }

  const duplicateUrls: string[] = [];
  const duplicateProductIds: string[] = [];
  for (const [url, ids] of urlOwners.entries()) {
    if (ids.length > 1) {
      duplicateUrls.push(url);
      duplicateProductIds.push(...ids);
    }
  }

  return {
    valid:
      invalidIds.length === 0 &&
      duplicateUrls.length === 0 &&
      mismatchedIds.length === 0,
    total: products.length,
    uniqueImageCount: urlOwners.size,
    invalidIds,
    duplicateUrls,
    duplicateProductIds,
    mismatchedIds,
  };
}

export function deduplicateAndRepairProductImages(
  products: AffiliateProduct[]
): AffiliateProduct[] {
  const seenUrls = new Set<string>();

  return products.map((product) => {
    const curatedSrc = CURATED_ID_SET.has(product.id) ? PRODUCT_IMAGE_MAP[product.id] : null;
    const currentSrc = product.visual.kind === 'photo' ? product.visual.src.trim() : '';

    const isCuratedValid =
      curatedSrc !== null &&
      !seenUrls.has(curatedSrc) &&
      (currentSrc === curatedSrc || !isValidProductImageUrl(currentSrc) || !doesCategoryMatchImage(product) || seenUrls.has(currentSrc));

    if (curatedSrc && (currentSrc === curatedSrc || isCuratedValid) && !seenUrls.has(curatedSrc)) {
      seenUrls.add(curatedSrc);
      const isCloseUp =
        product.id === 'wom-19-nightwear' ||
        product.id === 'wom-20-leggings' ||
        product.id === 'wom-21-designer-dupatta' ||
        product.id === 'wom-26-fashion-accessories-potli' ||
        product.id === 'wom-27-fashion-accessories-jhumka';

      return {
        ...product,
        visual: {
          kind: 'photo',
          src: curatedSrc,
          ...(isCloseUp ? { objectPosition: 'center center' } : {}),
        },
      };
    }

    if (
      product.visual.kind === 'photo' &&
      isValidProductImageUrl(currentSrc) &&
      doesCategoryMatchImage(product) &&
      !seenUrls.has(currentSrc)
    ) {
      seenUrls.add(currentSrc);
      return product;
    }

    // Fallback for any custom/admin item that somehow had a broken, mismatched, or duplicate URL:
    // render a unique bespoke textile/editorial graphic rather than repeating another product's photo.
    return {
      ...product,
      visual: {
        kind: 'textile',
        primaryColor: '#071A33',
        secondaryColor: '#06152B',
        zariColor: '#FFB52E',
        motif: product.department === 'jewellery'
          ? 'jewellery'
          : product.department === 'beauty-makeup'
          ? 'beauty'
          : product.department === 'shoes-footwear'
          ? 'footwear'
          : product.department === 'toys-games'
          ? 'toys'
          : product.department === 'baby-products'
          ? 'baby'
          : product.department === 'kids-fashion'
          ? 'kids'
          : product.department === 'lingerie-innerwear'
          ? 'nightwear'
          : product.department === 'fashion-beauty'
          ? 'handbag'
          : product.department === 'women'
          ? 'kurti'
          : 'banarasi',
        weaveLabel: product.category,
      },
    };
  });
}

const DEPARTMENT_STUDIO_FALLBACKS: Record<Department, readonly string[]> = {
  sarees: [
    '/src/assets/images/saree_crimson_banarasi_1795959513570.jpg',
    '/src/assets/images/saree_marigold_kanjivaram_1795959513595.jpg',
    '/src/assets/images/saree_emerald_paithani_1795959515575.jpg',
    '/src/assets/images/saree_organza_rose_pink_1795961613687.jpg',
    '/src/assets/images/cotton_handloom_saree_1796046417195.jpg',
    '/src/assets/images/navy_sequin_party_saree_1796046417340.jpg',
  ],
  women: [
    '/src/assets/images/womens_burgundy_kurti_set_1795960858496.jpg',
    '/src/assets/images/indigo_cotton_kurti_palazzo_1796046417689.jpg',
    '/src/assets/images/womens_ivory_anarkali_set_1795959516051.jpg',
    '/src/assets/images/emerald_festive_salwar_dupatta_1796046418967.jpg',
    '/src/assets/images/womens_floral_western_dress_1795961614999.jpg',
    '/src/assets/images/womens_peplum_top_coord_1796046419025.jpg',
  ],
  'fashion-beauty': [
    '/src/assets/images/fashion_tote_handbag_1795971991883.jpg',
    '/src/assets/images/hair_accessories_stole_1795971991370.jpg',
    '/src/assets/images/bridal_potli_clutch_bag_1796046419200.jpg',
  ],
  'beauty-makeup': [
    '/src/assets/images/beauty_makeup_kit_1795971367742.jpg',
    '/src/assets/images/lipstick_foundation_makeup_1795971993233.jpg',
  ],
  'shoes-footwear': [
    '/src/assets/images/womens_footwear_collection_1795971367926.jpg',
    '/src/assets/images/ethnic_mojari_sneakers_1795971993284.jpg',
  ],
  'lingerie-innerwear': [
    '/src/assets/images/cotton_loungewear_essentials_1795971992971.jpg',
    '/src/assets/images/products/lin-01-womens-innerwear.jpg',
    '/src/assets/images/products/lin-03-comfortable-nightwear.jpg',
  ],
  'kids-fashion': [
    '/src/assets/images/girls_floral_party_frock_1796047026448.jpg',
    '/src/assets/images/boys_casual_shirt_shorts_1796047024841.jpg',
    '/src/assets/images/boys_ethnic_kurta_pajama_1796047025402.jpg',
  ],
  'baby-products': [
    '/src/assets/images/baby_products_essentials_1795971368613.jpg',
    '/src/assets/images/products/bab-01-baby-clothing.jpg',
    '/src/assets/images/products/bab-02-baby-accessories.jpg',
  ],
  'toys-games': [
    '/src/assets/images/toys_games_set_1795971369560.jpg',
    '/src/assets/images/colorful_building_blocks_set_1796047026776.jpg',
    '/src/assets/images/family_wooden_board_game_1796047027774.jpg',
  ],
  jewellery: [
    '/src/assets/images/womens_gold_jewellery_1795971368378.jpg',
    '/src/assets/images/bridal_kundan_choker_1795971993660.jpg',
    '/src/assets/images/products/jew-01-earrings.jpg',
    '/src/assets/images/products/jew-03-bangles.jpg',
  ],
};

/**
 * Returns an ordered list of reliable fallback image URLs strictly from the
 * same product category/sub-category & department so broken external URLs
 * automatically recover with a category-appropriate photo.
 */
export function getCategoryFallbackImages(
  product: Pick<AffiliateProduct, 'id' | 'department' | 'category' | 'name' | 'visual'>
): string[] {
  const currentSrc = product.visual.kind === 'photo' ? product.visual.src.trim() : '';
  const lowerCat = product.category.toLowerCase();
  const lowerName = product.name.toLowerCase();
  const candidates: string[] = [];

  // 1. Sub-category exact studio matches first
  if (product.department === 'kids-fashion') {
    const isBoys = lowerCat.includes('boy') || lowerName.includes('boys');
    if (isBoys) {
      candidates.push(
        '/src/assets/images/boys_casual_shirt_shorts_1796047024841.jpg',
        '/src/assets/images/boys_ethnic_kurta_pajama_1796047025402.jpg',
        '/src/assets/images/products/kid-03-boys-clothing.jpg',
        '/src/assets/images/products/kid-04-kids-ethnic-wear.jpg'
      );
    } else {
      candidates.push(
        '/src/assets/images/girls_floral_party_frock_1796047026448.jpg',
        '/src/assets/images/products/kid-01-kids-dresses.jpg',
        '/src/assets/images/products/kid-02-girls-clothing.jpg'
      );
    }
    return candidates.filter((u, idx) => u !== currentSrc && candidates.indexOf(u) === idx).slice(0, 3);
  }

  if (product.department === 'toys-games') {
    const isSoft = lowerCat.includes('soft') || lowerName.includes('teddy') || lowerName.includes('plush');
    const isBuilding = lowerCat.includes('building') || lowerName.includes('block');
    const isBoardGame = lowerCat.includes('indoor') || lowerName.includes('chess') || lowerName.includes('board');
    if (isSoft) {
      candidates.push(
        '/src/assets/images/plush_golden_teddy_bear_1796047025870.jpg',
        '/src/assets/images/products/toy-02-soft-toys.jpg'
      );
    } else if (isBuilding) {
      candidates.push(
        '/src/assets/images/colorful_building_blocks_set_1796047026776.jpg',
        '/src/assets/images/toys_games_set_1795971369560.jpg',
        '/src/assets/images/products/toy-03-building-toys.jpg'
      );
    } else if (isBoardGame) {
      candidates.push(
        '/src/assets/images/family_wooden_board_game_1796047027774.jpg',
        '/src/assets/images/toys_games_set_1795971369560.jpg',
        '/src/assets/images/products/toy-04-indoor-games.jpg'
      );
    } else {
      candidates.push(
        '/src/assets/images/toys_games_set_1795971369560.jpg',
        '/src/assets/images/colorful_building_blocks_set_1796047026776.jpg',
        '/src/assets/images/family_wooden_board_game_1796047027774.jpg'
      );
    }
    return candidates.filter((u, idx) => u !== currentSrc && candidates.indexOf(u) === idx).slice(0, 3);
  }

  if (product.department === 'women') {
    if (lowerCat.includes('nightwear')) {
      candidates.push(
        '/src/assets/images/cotton_loungewear_essentials_1795971992971.jpg',
        '/src/assets/images/products/lin-03-comfortable-nightwear.jpg'
      );
    } else if (lowerCat.includes('accessories')) {
      candidates.push(
        '/src/assets/images/bridal_potli_clutch_bag_1796046419200.jpg',
        '/src/assets/images/womens_gold_jewellery_1795971368378.jpg'
      );
    } else if (lowerCat.includes('western') || lowerCat.includes('maxi') || lowerCat.includes('top') || lowerCat.includes('co-ord') || lowerCat.includes('party wear dress') || lowerCat.includes('casual wear dress')) {
      candidates.push(
        '/src/assets/images/womens_floral_western_dress_1795961614999.jpg',
        '/src/assets/images/womens_rose_party_gown_1795961614440.jpg',
        '/src/assets/images/womens_peplum_top_coord_1796046419025.jpg'
      );
    } else if (lowerCat.includes('lehenga') || lowerCat.includes('gown') || lowerCat.includes('wedding')) {
      candidates.push(
        '/src/assets/images/womens_bridal_lehenga_gown_1795960859167.jpg',
        '/src/assets/images/womens_rose_party_gown_1795961614440.jpg',
        '/src/assets/images/womens_plum_sharara_suit_1795961615202.jpg'
      );
    }
  }

  // 2. Append verified department-level studio fallbacks
  for (const fallback of DEPARTMENT_STUDIO_FALLBACKS[product.department] ?? []) {
    candidates.push(fallback);
  }

  return candidates.filter((u, idx) => u !== currentSrc && candidates.indexOf(u) === idx).slice(0, 3);
}

