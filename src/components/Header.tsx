import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Heart,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Headphones,
  ExternalLink,
  LayoutGrid,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  AMAZON_INFLUENCER_STOREFRONT_URL,
  DEPARTMENT_LABELS,
  matchesUmbrellaCategory,
  SOCIAL_CHANNEL_LIST,
} from '../data/storeConfig';
import { CatalogPreset, Department } from '../types/shop';
import { BrandLogo } from './BrandLogo';
import { getCategoryFallbackImages } from '../utils/imageValidator';
import { ProductVisual } from './ProductVisual';
import { SocialIcon } from './SocialIcons';

const SEARCH_CATEGORIES: {
  id: string;
  label: string;
  department?: Department | 'all';
  category?: string;
}[] = [
  { id: 'all', label: 'All Categories' },
  { id: 'ladies-fashion', label: 'Ladies Fashion', department: 'women' },
  { id: 'fashion-beauty', label: 'Fashion & Beauty', department: 'fashion-beauty', category: 'Fashion & Beauty' },
  { id: 'beauty-makeup', label: 'Beauty & Makeup', department: 'beauty-makeup', category: 'Beauty & Makeup' },
  { id: 'shoes-footwear', label: 'Shoes & Footwear', department: 'shoes-footwear', category: 'Shoes & Footwear' },
  { id: 'lingerie-innerwear', label: "Women's Lingerie & Innerwear", department: 'lingerie-innerwear', category: "Women's Lingerie & Innerwear" },
  { id: 'kids-fashion', label: 'Kids Fashion', department: 'kids-fashion', category: 'Kids Fashion' },
  { id: 'baby-products', label: 'Baby Products', department: 'baby-products', category: 'Baby Products' },
  { id: 'toys-games', label: 'Toys & Games', department: 'toys-games', category: 'Toys & Games' },
  { id: 'womens-jewellery', label: "Women's Jewellery", department: 'jewellery', category: "Women's Jewellery" },
  { id: 'sarees', label: 'Sarees', department: 'sarees', category: 'Sarees' },
  { id: 'designer-sarees', label: 'Designer Sarees', department: 'sarees', category: 'Designer Sarees' },
  { id: 'silk-sarees', label: 'Silk Sarees', department: 'sarees', category: 'Silk Sarees' },
  { id: 'womens-kurtis', label: "Women's Kurtis", department: 'women', category: "Women's Kurtis" },
  { id: 'ladies-dresses', label: 'Ladies Dresses', department: 'women', category: 'Ladies Dresses' },
  { id: 'ethnic-wear', label: 'Ethnic Wear', department: 'women', category: 'Ethnic Wear' },
  { id: 'party-wear', label: 'Party Wear', department: 'all', category: 'Party Wear' },
  { id: 'wedding-wear', label: 'Wedding Wear', department: 'all', category: 'Wedding Wear' },
];

const ALL_CATEGORIES_MENU: {
  heading: string;
  links: { label: string; preset: CatalogPreset }[];
}[] = [
  {
    heading: 'Sarees & Occasion Wear',
    links: [
      { label: 'Sarees', preset: { department: 'sarees', category: 'Sarees' } },
      { label: 'Silk Sarees', preset: { department: 'sarees', category: 'Silk Sarees' } },
      { label: 'Designer Sarees', preset: { department: 'sarees', category: 'Designer Sarees' } },
      { label: 'Party Wear', preset: { department: 'all', category: 'Party Wear' } },
      { label: 'Wedding Wear', preset: { department: 'all', category: 'Wedding Wear' } },
      { label: 'Banarasi Silk Sarees', preset: { department: 'sarees', category: 'Banarasi Silk Sarees' } },
      { label: 'Kanjivaram Silk Sarees', preset: { department: 'sarees', category: 'Kanjivaram Silk Sarees' } },
    ],
  },
  {
    heading: 'Ladies Fashion & Style',
    links: [
      { label: 'Ladies Fashion', preset: { department: 'women' } },
      { label: "Women's Kurtis", preset: { department: 'women', category: "Women's Kurtis" } },
      { label: 'Ladies Dresses', preset: { department: 'women', category: 'Ladies Dresses' } },
      { label: 'Ethnic Wear', preset: { department: 'women', category: 'Ethnic Wear' } },
      { label: 'Fashion & Beauty', preset: { department: 'fashion-beauty', category: 'Fashion & Beauty' } },
      { label: "Women's Lingerie & Innerwear", preset: { department: 'lingerie-innerwear', category: "Women's Lingerie & Innerwear" } },
      { label: 'Shoes & Footwear', preset: { department: 'shoes-footwear', category: 'Shoes & Footwear' } },
    ],
  },
  {
    heading: 'Beauty, Jewellery & Family',
    links: [
      { label: 'Beauty & Makeup', preset: { department: 'beauty-makeup', category: 'Beauty & Makeup' } },
      { label: "Women's Jewellery", preset: { department: 'jewellery', category: "Women's Jewellery" } },
      { label: 'Kids Fashion', preset: { department: 'kids-fashion', category: 'Kids Fashion' } },
      { label: 'Baby Products', preset: { department: 'baby-products', category: 'Baby Products' } },
      { label: 'Toys & Games', preset: { department: 'toys-games', category: 'Toys & Games' } },
      { label: 'View All Curated Products', preset: { department: 'all' } },
    ],
  },
];

export const Header: React.FC = () => {
  const {
    products,
    activePage,
    navigateToHome,
    navigateToCatalog,
    updateCatalogSearch,
    navigateToProduct,
    wishlistIds,
    setInfoModal,
  } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');
  const [searchFocused, setSearchFocused] = useState(false);
  const [allCatsOpen, setAllCatsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const catalogQuery = activePage.view === 'catalog' ? (activePage.preset?.query ?? '') : null;

  useEffect(() => {
    if (catalogQuery !== null && catalogQuery !== searchTerm) {
      setSearchTerm(catalogQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogQuery]);

  const selectedSearchCat = useMemo(
    () => SEARCH_CATEGORIES.find((c) => c.id === searchCategory) ?? SEARCH_CATEGORIES[0],
    [searchCategory]
  );

  const allSearchMatches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => {
      if (
        selectedSearchCat.department &&
        selectedSearchCat.department !== 'all' &&
        p.department !== selectedSearchCat.department
      ) {
        return false;
      }
      if (
        selectedSearchCat.category &&
        !matchesUmbrellaCategory(p, selectedSearchCat.category)
      ) {
        return false;
      }
      const deptLabel = DEPARTMENT_LABELS[p.department] ?? '';
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        deptLabel.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        (p.asin && p.asin.toLowerCase().includes(q))
      );
    });
  }, [searchTerm, products, selectedSearchCat]);

  const searchSuggestions = useMemo(() => allSearchMatches.slice(0, 6), [allSearchMatches]);

  const matchingCategoryChips = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set<string>();
    const chips: { category: string; department: Department }[] = [];
    for (const p of allSearchMatches) {
      if (
        !seen.has(p.category) &&
        (p.category.toLowerCase().includes(q) ||
          (DEPARTMENT_LABELS[p.department] ?? '').toLowerCase().includes(q))
      ) {
        seen.add(p.category);
        chips.push({ category: p.category, department: p.department });
      }
      if (chips.length >= 4) break;
    }
    return chips;
  }, [searchTerm, allSearchMatches]);

  const handleSearchInputChange = (nextValue: string) => {
    setSearchTerm(nextValue);
    if (activePage.view === 'catalog') {
      updateCatalogSearch(nextValue);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    if (activePage.view === 'catalog') {
      updateCatalogSearch('');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    navigateToCatalog({
      query: searchTerm.trim() || undefined,
      department: selectedSearchCat.department ?? 'all',
      category: selectedSearchCat.category,
    });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#071A33] text-[#FFFFFF] shadow-[0_4px_20px_rgba(7,26,51,0.18)]">
      {/* Top Orange Accent Strip */}
      <div className="h-1 w-full bg-gradient-to-r from-[#FF8C00] via-[#FF9900] to-[#FFB52E]" />

      {/* ROW 1: DARK NAVY HEADER | MINAKSHI FASHION LOGO | SEARCH BAR | CUSTOMER SUPPORT & WISHLIST */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3 lg:gap-6">
        {/* Left: Hamburger (mobile) + Orange Shopping Bag Logo + Brand + Tagline */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 -ml-1 text-[#FFFFFF] hover:bg-[#06152B] hover:text-[#FFB52E] rounded-lg transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={navigateToHome}
            className="flex items-center text-left group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900] rounded-lg cursor-pointer"
          >
            <BrandLogo variant="header" theme="dark" />
          </button>
        </div>

        {/* Center (Desktop & Tablet): Search Input + Category Dropdown + Orange Search Button */}
        <div className="hidden md:block flex-1 max-w-2xl relative">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-stretch h-11 rounded-xl overflow-hidden bg-[#FFFFFF] border-2 border-[#E5E7EB]/20 focus-within:border-[#FF9900] shadow-sm"
          >
            <select
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value)}
              aria-label="Select fashion category"
              className="h-full px-3 bg-[#F8F7F3] text-[#172033] text-xs font-semibold border-r border-[#E5E7EB] focus:outline-none cursor-pointer max-w-[155px] truncate"
            >
              {SEARCH_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>

            <div className="relative flex-1 flex items-center min-w-0 bg-[#FFFFFF]">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => handleSearchInputChange(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Search by product name or category (Sarees, Kurtis, Jewellery...)"
                aria-label="Search products by name or category across catalog"
                className="w-full h-full pl-4 pr-8 text-sm text-[#172033] placeholder:text-[#64748B] bg-[#FFFFFF] focus:outline-none min-w-0"
              />
              {searchTerm.length > 0 && (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleClearSearch();
                  }}
                  aria-label="Clear search query"
                  className="absolute right-2 p-1 text-[#64748B] hover:text-[#172033] rounded-full cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="submit"
              aria-label="Search products"
              className="px-5 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden xl:inline">Search</span>
            </button>
          </form>

          {searchFocused && searchTerm.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-12 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-2xl overflow-hidden z-50 text-[#172033]">
              {matchingCategoryChips.length > 0 && (
                <div className="px-3 py-2 bg-[#F8F7F3] border-b border-[#E5E7EB] flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] mr-1">
                    Categories:
                  </span>
                  {matchingCategoryChips.map((chip) => (
                    <button
                      key={chip.category}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearchFocused(false);
                        navigateToCatalog({
                          department: chip.department,
                          category: chip.category,
                        });
                      }}
                      className="px-2.5 py-0.5 rounded-full bg-[#FFFFFF] hover:bg-[#FF9900] text-[#172033] hover:text-[#FFFFFF] border border-[#E5E7EB] hover:border-[#FF9900] text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      {chip.category}
                    </button>
                  ))}
                </div>
              )}

              {searchSuggestions.length === 0 ? (
                <div className="p-4 text-sm text-[#64748B]">
                  No exact matches for &ldquo;{searchTerm}&rdquo;. Press Search to browse all{' '}
                  {products.length} catalog items.
                </div>
              ) : (
                <div className="divide-y divide-[#E5E7EB]">
                  {searchSuggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearchFocused(false);
                        navigateToProduct(item.id);
                      }}
                      className="w-full flex items-center gap-3 p-3 hover:bg-[#F8F7F3] text-left transition-colors cursor-pointer"
                    >
                      <ProductVisual
                        visual={item.visual}
                        alt={item.name}
                        className="w-11 h-14 rounded-lg shrink-0"
                        showLabelOverlay={false}
                        fallbackSrcs={getCategoryFallbackImages(item)}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#172033] truncate">{item.name}</p>
                        <p className="text-xs text-[#64748B] truncate">
                          {item.category} · {item.fabric}
                        </p>
                      </div>
                      <span className="text-xs font-extrabold text-[#FF8C00] tabular-nums shrink-0">
                        {item.verifiedPrice !== null
                          ? `₹${item.verifiedPrice.toLocaleString('en-IN')}`
                          : 'Amazon.in'}
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSearchSubmit(e);
                    }}
                    className="w-full py-2.5 px-4 text-xs font-bold text-[#FF8C00] bg-[#F8F7F3] hover:bg-[#FF9900] hover:text-[#FFFFFF] text-center transition-colors cursor-pointer"
                  >
                    See all {allSearchMatches.length} matching products for &ldquo;{searchTerm}&rdquo;
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Customer Support | Wishlist */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setInfoModal('contact')}
            aria-label="Customer Support"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#06152B] text-xs font-semibold text-[#FFFFFF] transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#FF9900]/15 text-[#FFB52E] flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4" />
            </div>
            <div className="text-left leading-tight hidden xl:block">
              <span className="block text-[10px] text-[#CBD5E1]">Need Help?</span>
              <span className="block text-xs font-bold text-[#FFFFFF]">Customer Support</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setInfoModal('wishlist')}
            aria-label="Wishlist"
            className="relative flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-[#06152B] hover:bg-[#FF9900] text-[#FFFFFF] border border-[#1E3A5F] hover:border-[#FF9900] transition-colors group cursor-pointer"
          >
            <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFB52E] group-hover:text-[#FFFFFF] transition-colors" />
            <span className="hidden sm:inline text-xs font-bold">Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF9900] group-hover:bg-[#FFFFFF] text-[#FFFFFF] group-hover:text-[#071A33] text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                {wishlistIds.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* MOBILE SEARCH ROW */}
      <div className="md:hidden px-3 pb-3 relative">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-stretch h-10 rounded-xl overflow-hidden bg-[#FFFFFF] border border-[#E5E7EB] focus-within:border-[#FF9900]"
        >
          <select
            value={searchCategory}
            onChange={(e) => setSearchCategory(e.target.value)}
            aria-label="Category filter"
            className="px-2 bg-[#F8F7F3] text-[#172033] text-[11px] font-semibold border-r border-[#E5E7EB] max-w-[105px] truncate focus:outline-none"
          >
            {SEARCH_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
          <div className="relative flex-1 flex items-center min-w-0">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => handleSearchInputChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Search name or category..."
              aria-label="Search products by name or category"
              className="w-full h-full pl-3 pr-7 text-xs text-[#172033] placeholder:text-[#64748B] focus:outline-none min-w-0"
            />
            {searchTerm.length > 0 && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleClearSearch();
                }}
                aria-label="Clear mobile search"
                className="absolute right-1.5 p-1 text-[#64748B] hover:text-[#172033]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            aria-label="Search"
            className="px-3.5 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] flex items-center justify-center shrink-0"
          >
            <Search className="w-4 h-4 stroke-[2.5]" />
          </button>
        </form>

        {searchFocused && searchTerm.trim().length > 0 && (
          <div className="absolute left-3 right-3 top-11 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-2xl overflow-hidden z-50 text-[#172033]">
            {matchingCategoryChips.length > 0 && (
              <div className="px-2.5 py-2 bg-[#F8F7F3] border-b border-[#E5E7EB] flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] mr-0.5">
                  Categories:
                </span>
                {matchingCategoryChips.map((chip) => (
                  <button
                    key={chip.category}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearchFocused(false);
                      navigateToCatalog({
                        department: chip.department,
                        category: chip.category,
                      });
                    }}
                    className="px-2 py-0.5 rounded-full bg-[#FFFFFF] hover:bg-[#FF9900] text-[#172033] hover:text-[#FFFFFF] border border-[#E5E7EB] hover:border-[#FF9900] text-[10px] font-bold transition-colors"
                  >
                    {chip.category}
                  </button>
                ))}
              </div>
            )}

            {searchSuggestions.length === 0 ? (
              <div className="p-3 text-xs text-[#64748B]">
                No matches for &ldquo;{searchTerm}&rdquo;. Tap Search to browse catalog.
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {searchSuggestions.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearchFocused(false);
                      navigateToProduct(item.id);
                    }}
                    className="w-full flex items-center gap-2.5 p-2.5 hover:bg-[#F8F7F3] text-left"
                  >
                    <ProductVisual
                      visual={item.visual}
                      alt={item.name}
                      className="w-9 h-12 rounded-md shrink-0"
                      showLabelOverlay={false}
                      fallbackSrcs={getCategoryFallbackImages(item)}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#172033] truncate">{item.name}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{item.category}</p>
                    </div>
                    <span className="text-[11px] font-extrabold text-[#FF8C00] tabular-nums shrink-0">
                      {item.verifiedPrice !== null
                        ? `₹${item.verifiedPrice.toLocaleString('en-IN')}`
                        : 'Amazon'}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSearchSubmit(e);
                  }}
                  className="w-full py-2 px-3 text-xs font-bold text-[#FF8C00] bg-[#F8F7F3] text-center"
                >
                  See all {allSearchMatches.length} results
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ROW 2: DEEP NAVY NAVIGATION BAR | ORANGE ALL CATEGORIES DROPDOWN | NAV LINKS */}
      <div className="hidden lg:block bg-[#06152B] border-y border-[#13294B] relative">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 xl:gap-6">
            {/* Orange All Categories Dropdown Button */}
            <div
              className="relative"
              onMouseEnter={() => setAllCatsOpen(true)}
              onMouseLeave={() => setAllCatsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setAllCatsOpen((v) => !v)}
                className="h-9 px-4 rounded-lg bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4" />
                <span>All Categories</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {allCatsOpen && (
                <div className="absolute left-0 top-full pt-1.5 z-50 w-[760px]">
                  <div className="bg-[#FFFFFF] text-[#172033] rounded-xl border border-[#E5E7EB] shadow-2xl p-6 grid grid-cols-3 gap-6">
                    {ALL_CATEGORIES_MENU.map((col) => (
                      <div key={col.heading}>
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071A33] pb-2 mb-2.5 border-b-2 border-[#FF9900]">
                          {col.heading}
                        </h3>
                        <ul className="space-y-1.5">
                          {col.links.map((link) => (
                            <li key={link.label}>
                              <button
                                type="button"
                                onClick={() => {
                                  setAllCatsOpen(false);
                                  navigateToCatalog(link.preset);
                                }}
                                className="w-full text-left py-1 text-xs font-medium text-[#172033] hover:text-[#FF8C00] hover:translate-x-1 transition-all flex items-center justify-between cursor-pointer"
                              >
                                <span>{link.label}</span>
                                <ChevronRight className="w-3 h-3 text-[#FF9900]" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Main Navigation Links */}
            <nav aria-label="Main navigation" className="flex items-center gap-4 xl:gap-5">
              {[
                { label: 'Home', action: () => navigateToHome() },
                { label: 'Sarees', action: () => navigateToCatalog({ department: 'sarees' }) },
                { label: 'Ladies Fashion', action: () => navigateToCatalog({ department: 'women' }) },
                { label: 'New Arrivals', action: () => navigateToCatalog({ collectionTag: 'new-arrivals' }) },
                { label: 'Best Deals', action: () => navigateToCatalog({ collectionTag: 'best-deals' }) },
                { label: 'Blog', action: () => setInfoModal('blog') },
                { label: 'About Us', action: () => setInfoModal('about') },
                { label: 'Contact Us', action: () => setInfoModal('contact') },
              ].map((nav) => (
                <button
                  key={nav.label}
                  type="button"
                  onClick={nav.action}
                  className="text-[13px] font-bold text-[#FFFFFF] hover:text-[#FFB52E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {nav.label}
                </button>
              ))}

              <a
                href={AMAZON_INFLUENCER_STOREFRONT_URL}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                className="px-3 py-1.5 rounded-lg bg-[#071A33] hover:bg-[#FF9900] text-[#FFB52E] hover:text-[#FFFFFF] border border-[#FF9900]/70 text-xs font-extrabold inline-flex items-center gap-1 transition-colors whitespace-nowrap shadow-xs"
              >
                <span>Amazon</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </nav>
          </div>

          <a
            href={AMAZON_INFLUENCER_STOREFRONT_URL}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            className="hidden xl:inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FFB52E] hover:text-[#FFFFFF] transition-colors whitespace-nowrap"
          >
            <span>Shop Official Amazon Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#071A33]/65" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-[#FFFFFF] text-[#172033] h-full shadow-2xl flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between px-4 py-3.5 bg-[#071A33] text-[#FFFFFF] border-b-2 border-[#FF9900]">
              <BrandLogo variant="mobile" theme="dark" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#FFFFFF] hover:text-[#FFB52E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-1 flex-1">
              {[
                { label: 'Home', action: () => navigateToHome() },
                { label: 'Sarees', action: () => navigateToCatalog({ department: 'sarees', category: 'Sarees' }) },
                { label: 'Ladies Fashion', action: () => navigateToCatalog({ department: 'women' }) },
                { label: 'Fashion & Beauty', action: () => navigateToCatalog({ department: 'fashion-beauty', category: 'Fashion & Beauty' }) },
                { label: 'Beauty & Makeup', action: () => navigateToCatalog({ department: 'beauty-makeup', category: 'Beauty & Makeup' }) },
                { label: 'Shoes & Footwear', action: () => navigateToCatalog({ department: 'shoes-footwear', category: 'Shoes & Footwear' }) },
                { label: "Women's Lingerie & Innerwear", action: () => navigateToCatalog({ department: 'lingerie-innerwear', category: "Women's Lingerie & Innerwear" }) },
                { label: "Women's Jewellery", action: () => navigateToCatalog({ department: 'jewellery', category: "Women's Jewellery" }) },
                { label: 'Kids Fashion', action: () => navigateToCatalog({ department: 'kids-fashion', category: 'Kids Fashion' }) },
                { label: 'Baby Products', action: () => navigateToCatalog({ department: 'baby-products', category: 'Baby Products' }) },
                { label: 'Toys & Games', action: () => navigateToCatalog({ department: 'toys-games', category: 'Toys & Games' }) },
                { label: 'New Arrivals', action: () => navigateToCatalog({ collectionTag: 'new-arrivals' }) },
                { label: 'Best Deals', action: () => navigateToCatalog({ collectionTag: 'best-deals' }) },
                { label: 'Blog', action: () => setInfoModal('blog') },
                { label: 'About Us', action: () => setInfoModal('about') },
                { label: 'Contact Us', action: () => setInfoModal('contact') },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    item.action();
                  }}
                  className="w-full py-2.5 px-2 border-b border-[#E5E7EB] flex items-center justify-between text-left text-sm font-bold text-[#172033] hover:text-[#FF8C00]"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#FF9900]" />
                </button>
              ))}

              <div className="pt-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF8C00] mb-2">
                  Official Shopping Marketplace
                </p>
                <a
                  href={AMAZON_INFLUENCER_STOREFRONT_URL}
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Shop on Amazon</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="p-4 bg-[#F8F7F3] border-t border-[#E5E7EB]">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#071A33] mb-2.5">
                Follow MINAKSHI FASHION
              </p>
              <div className="flex items-center gap-2">
                {SOCIAL_CHANNEL_LIST.map((ch) => (
                  <a
                    key={ch.id}
                    href={ch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={ch.name}
                    className="w-9 h-9 rounded-full bg-[#FFFFFF] hover:bg-[#FF9900] text-[#071A33] hover:text-[#FFFFFF] border border-[#E5E7EB] flex items-center justify-center transition-colors shadow-xs"
                  >
                    <SocialIcon platform={ch.id} className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
