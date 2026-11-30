import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import {
  AFFILIATE_DISCLOSURE_SHORT,
  ALL_DEPARTMENT_IDS,
  DEPARTMENT_LABELS,
  getCategoriesForDepartment,
  matchesUmbrellaCategory,
} from '../data/storeConfig';
import { PHOTO_ASSETS, SHOP_CATEGORIES } from '../data/products';
import { AffiliateProduct, CatalogPreset, CollectionTag, Department, PriceTier, VisualStyle } from '../types/shop';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface CatalogViewProps {
  preset?: CatalogPreset;
}

type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'discount-desc';

function getDiscountPercentage(product: AffiliateProduct): number {
  if (
    product.verifiedPrice !== null &&
    product.verifiedOriginalPrice !== null &&
    product.verifiedOriginalPrice > product.verifiedPrice
  ) {
    const pct = Math.round(
      ((product.verifiedOriginalPrice - product.verifiedPrice) /
        product.verifiedOriginalPrice) *
        100
    );
    return pct > 0 ? pct : 0;
  }
  if (product.verifiedDiscountText) {
    const parsed = parseInt(product.verifiedDiscountText.replace(/[^0-9]/g, ''), 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }
  return 0;
}

export const CatalogView: React.FC<CatalogViewProps> = ({ preset }) => {
  const { products, navigateToHome, updateCatalogSearch } = useStore();

  const [query, setQuery] = useState(preset?.query ?? '');
  const [department, setDepartment] = useState<Department | 'all'>(preset?.department ?? 'all');
  const [selectedCategory, setSelectedCategory] = useState<string>(preset?.category ?? 'all');
  const [collectionTag, setCollectionTag] = useState<CollectionTag | 'all'>(
    preset?.collectionTag ?? 'all'
  );
  const [priceTier, setPriceTier] = useState<PriceTier | 'all'>(preset?.priceTier ?? 'all');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [selectedFabric, setSelectedFabric] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(Boolean(preset?.verifiedOnly));
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setQuery(preset?.query ?? '');
  }, [preset?.query]);

  useEffect(() => {
    setDepartment(preset?.department ?? 'all');
    setSelectedCategory(preset?.category ?? 'all');
    setCollectionTag(preset?.collectionTag ?? 'all');
    setPriceTier(preset?.priceTier ?? 'all');
    setSelectedColor('all');
    setSelectedFabric('all');
    setVerifiedOnly(Boolean(preset?.verifiedOnly));
  }, [
    preset?.department,
    preset?.category,
    preset?.collectionTag,
    preset?.priceTier,
    preset?.verifiedOnly,
  ]);

  const departmentCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of ALL_DEPARTMENT_IDS) {
      map[d] = products.filter((p) => p.department === d).length;
    }
    return map;
  }, [products]);

  const availableCategories = useMemo(
    () => getCategoriesForDepartment(department),
    [department]
  );

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => {
      if (!map.has(p.color)) map.set(p.color, p.colorHex);
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const allFabrics = useMemo(
    () => Array.from(new Set(products.map((p) => p.fabric))),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = products.filter((p) => {
      if (department !== 'all' && p.department !== department) return false;
      if (selectedCategory !== 'all' && !matchesUmbrellaCategory(p, selectedCategory)) {
        return false;
      }
      if (collectionTag !== 'all' && !p.collectionTags.includes(collectionTag)) return false;
      if (priceTier !== 'all' && p.priceTier !== priceTier) return false;
      if (selectedColor !== 'all' && p.color !== selectedColor) return false;
      if (selectedFabric !== 'all' && p.fabric !== selectedFabric) return false;
      if (verifiedOnly && !p.asin) return false;

      if (q) {
        const hay = [
          p.name,
          p.category,
          p.subCategory,
          DEPARTMENT_LABELS[p.department] ?? '',
          p.fabric,
          p.color,
          p.occasion,
          p.shortDescription,
          p.asin ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') {
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      if (sortBy === 'price-asc') {
        const pa = a.verifiedPrice ?? Number.MAX_SAFE_INTEGER;
        const pb = b.verifiedPrice ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      }
      if (sortBy === 'price-desc') {
        const pa = a.verifiedPrice ?? -1;
        const pb = b.verifiedPrice ?? -1;
        return pb - pa;
      }
      if (sortBy === 'discount-desc') {
        const da = getDiscountPercentage(a);
        const db = getDiscountPercentage(b);
        if (db !== da) return db - da;
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
    });
  }, [
    products,
    query,
    department,
    selectedCategory,
    collectionTag,
    priceTier,
    selectedColor,
    selectedFabric,
    verifiedOnly,
    sortBy,
  ]);

  const resetAll = () => {
    setQuery('');
    updateCatalogSearch('');
    setDepartment('all');
    setSelectedCategory('all');
    setCollectionTag('all');
    setPriceTier('all');
    setSelectedColor('all');
    setSelectedFabric('all');
    setVerifiedOnly(false);
  };

  const pageTitle = useMemo(() => {
    if (selectedCategory !== 'all') return selectedCategory;
    if (collectionTag === 'best-selling-sarees') return 'Best Selling Fashion & Sarees';
    if (collectionTag === 'trending-sarees') return 'Trending Sarees & Ethnic Styles';
    if (collectionTag === 'new-arrivals') return 'New Arrivals';
    if (collectionTag === 'designer-kurtis') return 'Designer Kurti Collection';
    if (collectionTag === 'womens-ethnic') return "Women's Ethnic Wear";
    if (collectionTag === 'party-wear') return 'Party Wear Collection';
    if (collectionTag === 'wedding-fashion') return 'Wedding Fashion Collection';
    if (collectionTag === 'best-deals') return 'Best Amazon Fashion Deals';
    if (collectionTag === 'recommended') return 'Recommended Curations';
    if (department !== 'all') return `${DEPARTMENT_LABELS[department]} Collection`;
    if (query.trim()) return `Search Results for "${query.trim()}"`;
    return `All Curated Collections (${products.length} Styles)`;
  }, [selectedCategory, collectionTag, department, query, products.length]);

  const activeBanner = useMemo<{ description: string; visual: VisualStyle }>(() => {
    if (selectedCategory !== 'all') {
      const tile = SHOP_CATEGORIES.find(
        (c) =>
          c.title === selectedCategory ||
          c.categoryFilter === selectedCategory
      );
      if (tile) {
        return { description: tile.bannerDescription, visual: tile.visual };
      }
      const sample = filteredProducts[0];
      if (sample) {
        return {
          description: `Discover curated ${selectedCategory} deals linked directly to verified Amazon India listings.`,
          visual: sample.visual,
        };
      }
    }
    if (department !== 'all') {
      const tile = SHOP_CATEGORIES.find((c) => c.department === department);
      if (tile) {
        return { description: tile.bannerDescription, visual: tile.visual };
      }
    }
    return {
      description:
        'Explore Sarees, Ladies Fashion, Beauty & Makeup, Footwear, Jewellery, Kids, Baby & Toys curated on Amazon India.',
      visual: { kind: 'photo', src: PHOTO_ASSETS.heroNavyBanner },
    };
  }, [selectedCategory, department, filteredProducts]);

  const FilterPanel = (
    <div className="space-y-5 text-sm">
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071A33] mb-2.5">
          Department
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setDepartment('all');
              setSelectedCategory('all');
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              department === 'all'
                ? 'bg-[#FF9900] text-[#FFFFFF]'
                : 'text-[#172033] hover:bg-[#F8F7F3]'
            }`}
          >
            All Categories ({products.length})
          </button>
          {ALL_DEPARTMENT_IDS.map((deptId) => (
            <button
              key={deptId}
              type="button"
              onClick={() => {
                setDepartment(deptId);
                setSelectedCategory('all');
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                department === deptId
                  ? 'bg-[#FF9900] text-[#FFFFFF]'
                  : 'text-[#172033] hover:bg-[#F8F7F3]'
              }`}
            >
              {DEPARTMENT_LABELS[deptId]} ({departmentCounts[deptId] ?? 0})
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E5E7EB]">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071A33] mb-2">
          Category
        </h3>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by category"
          className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
        >
          <option value="all">All Categories</option>
          {availableCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-[#E5E7EB]">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071A33] mb-2">
          Collection
        </h3>
        <select
          value={collectionTag}
          onChange={(e) => setCollectionTag(e.target.value as CollectionTag | 'all')}
          aria-label="Filter by collection"
          className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
        >
          <option value="all">All Collections</option>
          <option value="best-selling-sarees">Best Selling Sarees</option>
          <option value="trending-sarees">Trending Sarees</option>
          <option value="new-arrivals">New Arrivals</option>
          <option value="designer-kurtis">Designer Kurtis</option>
          <option value="womens-ethnic">Women&apos;s Ethnic Wear</option>
          <option value="party-wear">Party Wear Collection</option>
          <option value="wedding-fashion">Wedding Fashion</option>
          <option value="best-deals">Best Amazon Deals</option>
          <option value="recommended">Recommended Picks</option>
        </select>
      </div>

      <div className="pt-4 border-t border-[#E5E7EB]">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071A33] mb-2">
          Price Tier
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'budget', label: 'Budget Finds' },
            { id: 'mid', label: 'Mid-Range' },
            { id: 'premium', label: 'Luxury Picks' },
          ].map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setPriceTier(tier.id as PriceTier | 'all')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                priceTier === tier.id
                  ? 'bg-[#FF9900] text-[#FFFFFF] border-[#FF9900]'
                  : 'bg-[#FFFFFF] text-[#172033] border-[#E5E7EB] hover:border-[#FF9900]'
              }`}
            >
              {tier.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E5E7EB]">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071A33] mb-2">
          Color
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedColor('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
              selectedColor === 'all'
                ? 'border-[#FF9900] bg-[#FF9900] text-[#FFFFFF]'
                : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#172033]'
            }`}
          >
            All
          </button>
          {allColors.map((c) => (
            <button
              key={c.name}
              type="button"
              title={c.name}
              onClick={() => setSelectedColor(selectedColor === c.name ? 'all' : c.name)}
              className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                selectedColor === c.name
                  ? 'border-[#FF9900] scale-110 ring-2 ring-[#FF9900]/40'
                  : 'border-[#E5E7EB]'
              }`}
              style={{ backgroundColor: c.hex }}
              aria-label={`Color ${c.name}`}
            />
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E5E7EB]">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071A33] mb-2">
          Fabric / Material
        </h3>
        <select
          value={selectedFabric}
          onChange={(e) => setSelectedFabric(e.target.value)}
          aria-label="Filter by fabric"
          className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] focus:outline-none focus:border-[#FF9900]"
        >
          <option value="all">All Fabrics &amp; Materials</option>
          {allFabrics.map((fab) => (
            <option key={fab} value={fab}>
              {fab}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-[#E5E7EB]">
        <label className="flex items-center gap-2 text-xs text-[#172033] cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="accent-[#FF9900] w-4 h-4"
          />
          <span>Verified Direct ASIN Links Only</span>
        </label>
      </div>

      <button
        type="button"
        onClick={resetAll}
        className="w-full py-2.5 px-4 bg-[#FFFFFF] hover:bg-[#071A33] text-[#172033] hover:text-[#FFFFFF] border border-[#E5E7EB] hover:border-[#071A33] rounded-lg text-xs font-bold transition-colors cursor-pointer"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="bg-[#F8F7F3] min-h-screen py-7">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Category Header Banner */}
        <div className="mb-6 rounded-2xl overflow-hidden bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-8 p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={navigateToHome}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF8C00] hover:text-[#071A33] mb-3 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </button>

              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#071A33] text-[#FFB52E] text-[10px] font-extrabold uppercase tracking-wider">
                  <Sparkles className="w-3 h-3 text-[#FF9900]" />
                  <span>MINAKSHI FASHION Category</span>
                </span>
                <span className="text-xs font-bold text-[#16A34A]">
                  {filteredProducts.length} Deals Available
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#172033] leading-tight">
                {pageTitle}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-[#64748B] max-w-2xl leading-relaxed">
                {activeBanner.description}
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-[#64748B]">
                {AFFILIATE_DISCLOSURE_SHORT}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="relative w-full sm:w-64">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    const next = e.target.value;
                    setQuery(next);
                    updateCatalogSearch(next);
                  }}
                  placeholder="Search inside category..."
                  aria-label="Refine catalog search"
                  className="w-full h-10 pl-3.5 pr-9 text-xs bg-[#F8F7F3] border border-[#E5E7EB] rounded-lg text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#FF9900]"
                />
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute right-3 top-1/2 -translate-y-1/2" />
              </div>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden h-10 px-4 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] rounded-lg text-xs font-bold inline-flex items-center gap-2"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="h-10 px-3 bg-[#F8F7F3] border border-[#E5E7EB] rounded-lg text-xs font-bold text-[#172033] focus:outline-none focus:border-[#FF9900]"
              >
                <option value="featured">Sort: Featured Curations</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount-desc">Latest Discount %: High to Low</option>
                <option value="newest">Sort: Latest Added</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-4 relative min-h-[180px] md:min-h-[220px] bg-[#071A33] border-t md:border-t-0 md:border-l border-[#E5E7EB]">
            <ProductVisual
              visual={activeBanner.visual}
              alt={`${pageTitle} banner at MINAKSHI FASHION`}
              loading="eager"
              className="w-full h-full"
              imgClassName="object-center"
              showLabelOverlay={false}
            />
          </div>
        </div>

        {/* Quick 17-Category Filter Strip */}
        <div className="mb-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={resetAll}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
              department === 'all' && selectedCategory === 'all'
                ? 'bg-[#071A33] text-[#FFFFFF] border-[#071A33]'
                : 'bg-[#FFFFFF] text-[#172033] border-[#E5E7EB] hover:border-[#FF9900]'
            }`}
          >
            All Categories
          </button>
          {SHOP_CATEGORIES.map((tile) => {
            const active =
              (tile.categoryFilter && selectedCategory === tile.categoryFilter) ||
              (!tile.categoryFilter && department === tile.department && selectedCategory === 'all');
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => {
                  setDepartment(tile.department);
                  setSelectedCategory(tile.categoryFilter ?? 'all');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF9900] text-[#FFFFFF] border-[#FF9900] shadow-xs'
                    : 'bg-[#FFFFFF] text-[#172033] border-[#E5E7EB] hover:border-[#FF9900] hover:text-[#FF8C00]'
                }`}
              >
                {tile.title}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-4 sticky top-32 shadow-sm">
            {FilterPanel}
          </aside>

          <div className="lg:col-span-9 xl:col-span-10">
            {filteredProducts.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-10 text-center">
                <h2 className="text-xl font-extrabold text-[#172033]">No matching styles found</h2>
                <p className="mt-2 text-sm text-[#64748B] max-w-md mx-auto">
                  Try clearing active filters or browsing all {products.length} curated deals across
                  all categories.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-5 px-6 py-2.5 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider rounded-lg cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-[#071A33]/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#FFFFFF] h-full p-5 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E7EB]">
              <h2 className="text-lg font-extrabold text-[#071A33]">Filter Products</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-[#172033]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
