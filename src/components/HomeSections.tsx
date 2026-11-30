import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Headphones,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  countProductsForCategoryTile,
  EDITORIAL_NOTES,
  PHOTO_ASSETS,
  SHOP_CATEGORIES,
} from '../data/products';
import {
  AFFILIATE_DISCLOSURE_SHORT,
  AMAZON_INFLUENCER_ID,
  AMAZON_INFLUENCER_STOREFRONT_URL,
  buildAmazonCategoryUrl,
  SOCIAL_CHANNEL_LIST,
} from '../data/storeConfig';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';
import { SocialIcon } from './SocialIcons';

type CatalogTabId = 'all' | 'sarees' | 'women' | 'beauty' | 'footwear-innerwear' | 'kids-toys';

export const HomeSections: React.FC = () => {
  const { products, navigateToCatalog, setInfoModal, showToast } = useStore();
  const [catalogTab, setCatalogTab] = useState<CatalogTabId>('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const trendingSliderRef = useRef<HTMLDivElement>(null);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of SHOP_CATEGORIES) {
      map[cat.id] = countProductsForCategoryTile(products, cat);
    }
    return map;
  }, [products]);

  const bestSellingProducts = useMemo(() => {
    const picked = products.filter(
      (p) =>
        p.collectionTags.includes('best-selling-sarees') ||
        p.collectionTags.includes('designer-kurtis') ||
        p.isFeatured
    );
    return picked.slice(0, 8);
  }, [products]);

  const trendingDeals = useMemo(() => {
    const tags = new Set([
      'trending-sarees',
      'designer-kurtis',
      'party-wear',
      'wedding-fashion',
      'womens-ethnic',
    ]);
    return products.filter((p) => p.collectionTags.some((t) => tags.has(t))).slice(0, 12);
  }, [products]);

  const newArrivalsSpecialOffers = useMemo(() => {
    return products
      .filter(
        (p) =>
          p.collectionTags.includes('new-arrivals') ||
          p.department === 'beauty-makeup' ||
          p.department === 'fashion-beauty' ||
          p.department === 'jewellery'
      )
      .slice(0, 8);
  }, [products]);

  const filteredFullCatalog = useMemo(() => {
    if (catalogTab === 'sarees') return products.filter((p) => p.department === 'sarees');
    if (catalogTab === 'women') return products.filter((p) => p.department === 'women');
    if (catalogTab === 'beauty') {
      return products.filter(
        (p) =>
          p.department === 'fashion-beauty' ||
          p.department === 'beauty-makeup' ||
          p.department === 'jewellery'
      );
    }
    if (catalogTab === 'footwear-innerwear') {
      return products.filter(
        (p) => p.department === 'shoes-footwear' || p.department === 'lingerie-innerwear'
      );
    }
    if (catalogTab === 'kids-toys') {
      return products.filter(
        (p) =>
          p.department === 'kids-fashion' ||
          p.department === 'baby-products' ||
          p.department === 'toys-games'
      );
    }
    return products;
  }, [products, catalogTab]);

  const sareeTotal = useMemo(
    () => products.filter((p) => p.department === 'sarees').length,
    [products]
  );
  const womenTotal = useMemo(
    () => products.filter((p) => p.department === 'women').length,
    [products]
  );
  const beautyJewelleryTotal = useMemo(
    () =>
      products.filter(
        (p) =>
          p.department === 'fashion-beauty' ||
          p.department === 'beauty-makeup' ||
          p.department === 'jewellery'
      ).length,
    [products]
  );
  const footwearInnerwearTotal = useMemo(
    () =>
      products.filter(
        (p) => p.department === 'shoes-footwear' || p.department === 'lingerie-innerwear'
      ).length,
    [products]
  );
  const kidsToysTotal = useMemo(
    () =>
      products.filter(
        (p) =>
          p.department === 'kids-fashion' ||
          p.department === 'baby-products' ||
          p.department === 'toys-games'
      ).length,
    [products]
  );

  const scrollTrending = (dir: 'left' | 'right') => {
    if (!trendingSliderRef.current) return;
    trendingSliderRef.current.scrollBy({
      left: dir === 'left' ? -340 : 340,
      behavior: 'smooth',
    });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setNewsletterDone(true);
    setNewsletterEmail('');
    showToast('Subscribed to MINAKSHI FASHION alerts');
  };

  return (
    <div className="bg-[#F8F7F3]">
      {/* 1. SHOP BY CATEGORY (ALL 17 REQUESTED CATEGORIES) */}
      <section className="py-10 sm:py-12 bg-[#F8F7F3] border-b border-[#E5E7EB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#FF8C00]">
                Sarees, Ladies Fashion, Beauty, Jewellery &amp; Family
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172033] mt-0.5">
                SHOP BY CATEGORY
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateToCatalog({})}
              className="text-xs font-extrabold text-[#071A33] hover:text-[#FF8C00] inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>All {products.length} Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible no-scrollbar snap-x pb-2 sm:pb-0">
            {SHOP_CATEGORIES.map((cat) => {
              const isModelTile =
                cat.department === 'sarees' ||
                cat.department === 'women' ||
                cat.department === 'kids-fashion' ||
                cat.department === 'all';
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    navigateToCatalog({
                      department: cat.department,
                      category: cat.categoryFilter,
                    })
                  }
                  className="group w-[148px] sm:w-auto shrink-0 snap-start bg-[#FFFFFF] rounded-2xl p-3 border border-[#E5E7EB] hover:border-[#FFB52E] shadow-sm hover:shadow-[0_10px_24px_rgba(255,153,0,0.14)] hover:-translate-y-1 transition-all flex flex-col items-center text-center cursor-pointer"
                >
                  <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-full lg:aspect-square rounded-xl overflow-hidden bg-[#F8F7F3] border border-[#E5E7EB]">
                    <ProductVisual
                      visual={cat.visual}
                      alt={cat.title}
                      className="w-full h-full"
                      imgClassName={`${isModelTile ? 'object-top' : 'object-center'} transition-transform duration-300 group-hover:scale-105`}
                      showLabelOverlay={false}
                    />
                  </div>
                  <h3 className="mt-2.5 text-xs sm:text-[13px] font-bold text-[#172033] group-hover:text-[#FF8C00] transition-colors line-clamp-2 min-h-[2rem] flex items-center justify-center">
                    {cat.title}
                  </h3>
                  <span className="mt-0.5 text-[11px] font-semibold text-[#64748B]">
                    {categoryCounts[cat.id] || 3} Products
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. DISCOVER BEST-SELLING FASHION PRODUCTS */}
      <section className="py-12 bg-[#F8F7F3] border-b border-[#E5E7EB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded bg-[#FF9900]/15 text-[#FF8C00] text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                Top Picks on Amazon.in
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
                Discover Best-Selling Fashion Products
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Explore Beautiful Sarees and Trending Ladies Fashion at Great Prices.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToCatalog({ collectionTag: 'best-selling-sarees' })}
              className="px-5 py-2.5 rounded-xl bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 self-start sm:self-auto transition-all shadow-sm cursor-pointer"
            >
              <span>View All Best Sellers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {bestSellingProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. PROMOTIONAL BANNER 1: "Beautiful Sarees, Beautiful You" */}
      <section className="py-8 bg-[#F8F7F3]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#071A33] via-[#06152B] to-[#071A33] text-[#FFFFFF] grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-lg border border-[#1E3A5F]">
            <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-center relative">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF9900]/20 border border-[#FFB52E]/35 text-[#FFB52E] text-[11px] font-extrabold uppercase tracking-wider self-start mb-3 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#FF9900]" />
                <span>MINAKSHI FASHION · Silk Saree Edit</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight text-[#FFFFFF]">
                Beautiful Sarees, <span className="text-[#FFB52E]">Beautiful You</span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#CBD5E1] max-w-xl leading-relaxed">
                Explore Banarasi silk, Kanjivaram temple weaves, emerald Paithani, and sheer organza
                drapes linked straight to verified Amazon India sellers.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateToCatalog({ department: 'sarees' })}
                  className="px-7 py-3 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider rounded-xl inline-flex items-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <span>SHOP NOW</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={buildAmazonCategoryUrl('Banarasi Kanjivaram Paithani Silk Saree Women')}
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  className="px-5 py-3 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF] text-[#FFFFFF] hover:text-[#071A33] border border-[#FFFFFF]/40 text-xs font-bold uppercase tracking-wider rounded-xl inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Browse on Amazon.in</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 p-3 bg-[#06152B] border-t lg:border-t-0 lg:border-l border-[#1E3A5F]">
              <ProductVisual
                visual={{ kind: 'photo', src: PHOTO_ASSETS.crimsonBanarasi }}
                alt="Crimson Banarasi Silk Saree"
                className="aspect-[3/4] rounded-xl"
                imgClassName="object-top"
                showLabelOverlay={false}
              />
              <ProductVisual
                visual={{ kind: 'photo', src: PHOTO_ASSETS.marigoldKanjivaram }}
                alt="Marigold Kanjivaram Silk Saree"
                className="aspect-[3/4] rounded-xl"
                imgClassName="object-top"
                showLabelOverlay={false}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. TRENDING FASHION DEALS (HORIZONTAL PRODUCT SLIDER) */}
      <section className="py-12 bg-[#FFFFFF] border-y border-[#E5E7EB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded bg-[#FF9900]/15 text-[#FF8C00] text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                Trending Sarees · Kurtis · Party · Wedding · Ethnic
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
                Trending Fashion Deals
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollTrending('left')}
                aria-label="Scroll trending fashion deals left"
                className="w-10 h-10 rounded-lg bg-[#F8F7F3] border border-[#E5E7EB] hover:border-[#FF9900] hover:bg-[#FF9900] text-[#172033] hover:text-[#FFFFFF] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrending('right')}
                aria-label="Scroll trending fashion deals right"
                className="w-10 h-10 rounded-lg bg-[#F8F7F3] border border-[#E5E7EB] hover:border-[#FF9900] hover:bg-[#FF9900] text-[#172033] hover:text-[#FFFFFF] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateToCatalog({ collectionTag: 'trending-sarees' })}
                className="px-4 py-2.5 rounded-lg bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider transition-all ml-1 cursor-pointer shadow-sm"
              >
                Explore All
              </button>
            </div>
          </div>

          <div
            ref={trendingSliderRef}
            className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x pb-2"
          >
            {trendingDeals.map((p) => (
              <div
                key={p.id}
                className="w-[210px] sm:w-[245px] lg:w-[260px] shrink-0 snap-start"
              >
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4B. NEW ARRIVALS & SPECIAL OFFERS */}
      <section className="py-12 bg-gradient-to-b from-[#F8F7F3] to-[#FFFFFF] border-b border-[#E5E7EB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded bg-[#FFB52E]/25 border border-[#FFB52E]/50 text-[#9A5800] text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                Fresh Festive Drops · Beauty · Accessories
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
                New Arrivals &amp; Special Offers
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Curated sarees, western dresses, beauty &amp; makeup picks, and bridal jewellery deals.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToCatalog({ collectionTag: 'new-arrivals' })}
              className="px-5 py-2.5 rounded-xl bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 self-start sm:self-auto transition-all shadow-sm cursor-pointer"
            >
              <span>Shop New Arrivals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {newArrivalsSpecialOffers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROMOTIONAL BANNER 2: "Upgrade Your Everyday Style" */}
      <section className="py-8 bg-[#F8F7F3]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden bg-[#FFFFFF] border border-[#E5E7EB] grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm">
            <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 p-3 bg-[#F8F7F3]">
              <ProductVisual
                visual={{ kind: 'photo', src: PHOTO_ASSETS.burgundyKurti }}
                alt="Women's Designer Festive Kurti"
                className="aspect-[3/4] rounded-xl"
                imgClassName="object-top"
                showLabelOverlay={false}
              />
              <ProductVisual
                visual={{ kind: 'photo', src: PHOTO_ASSETS.ivoryAnarkali }}
                alt="Ivory Chanderi Anarkali Ethnic Dress"
                className="aspect-[3/4] rounded-xl"
                imgClassName="object-top"
                showLabelOverlay={false}
              />
            </div>

            <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-center">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FF9900]/15 text-[#FF8C00] text-[11px] font-extrabold uppercase tracking-wider self-start mb-3">
                Kurtis · Kurta Sets · Ethnic Dresses
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#172033] leading-tight">
                Upgrade Your <span className="text-[#FF8C00]">Everyday Style</span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-xl leading-relaxed">
                From breathable Jaipur cotton kurtis to coordinated palazzo sets, Chanderi Anarkalis,
                and everyday ethnic dresses curated for smart comfort and savings.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigateToCatalog({ department: 'women' })}
                  className="px-7 py-3 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider rounded-xl inline-flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <span>SHOP NOW</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ALL 62 PRODUCTS FULL STOREFRONT CATALOG GRID */}
      <section id="complete-fashion-catalog" className="py-12 bg-[#F8F7F3] border-y border-[#E5E7EB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded bg-[#16A34A]/15 text-[#16A34A] text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                Complete Live Database · {products.length} Curated Items
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
                Complete Sarees &amp; Ladies Fashion Deals ({filteredFullCatalog.length})
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Every saree weave, designer kurti, party gown, and accessory linked directly to Amazon India.
              </p>
            </div>

            <div className="inline-flex flex-wrap p-1 bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] self-start lg:self-auto gap-1">
              {[
                { id: 'all' as const, label: `All Products (${products.length})` },
                { id: 'sarees' as const, label: `Sarees (${sareeTotal})` },
                { id: 'women' as const, label: `Ladies Fashion (${womenTotal})` },
                { id: 'beauty' as const, label: `Beauty & Jewellery (${beautyJewelleryTotal})` },
                { id: 'footwear-innerwear' as const, label: `Footwear & Innerwear (${footwearInnerwearTotal})` },
                { id: 'kids-toys' as const, label: `Kids, Baby & Toys (${kidsToysTotal})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCatalogTab(tab.id)}
                  className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    catalogTab === tab.id
                      ? 'bg-[#FF9900] text-[#FFFFFF] shadow-sm'
                      : 'text-[#172033] hover:text-[#FF8C00]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredFullCatalog.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. PROMOTIONAL BANNER 3: "Fashion You Love, Deals You'll Enjoy" */}
      <section className="py-10 bg-[#F8F7F3]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#071A33] to-[#06152B] text-[#FFFFFF] grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-lg border border-[#1E3A5F]">
            <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-center">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FF9900]/20 border border-[#FFB52E]/35 text-[#FFB52E] text-[11px] font-extrabold uppercase tracking-wider self-start mb-3 shadow-xs">
                Party Wear · Bridal Lehengas · Western Dresses
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Fashion You Love, <span className="text-[#FFB52E]">Deals You&apos;ll Enjoy</span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#CBD5E1] max-w-xl leading-relaxed">
                Explore sequin reception gowns, designer lehengas, pleated midi dresses, and
                festive accessories curated to help you shop smart and save more on Amazon India.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigateToCatalog({ collectionTag: 'best-deals' })}
                  className="px-7 py-3 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider rounded-xl inline-flex items-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <span>SHOP NOW</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 p-3 bg-[#06152B] border-t lg:border-t-0 lg:border-l border-[#1E3A5F]">
              <ProductVisual
                visual={{ kind: 'photo', src: PHOTO_ASSETS.rosePartyGown }}
                alt="Evening Party Wear Gown"
                className="aspect-[3/4] rounded-xl"
                imgClassName="object-top"
                showLabelOverlay={false}
              />
              <ProductVisual
                visual={{ kind: 'photo', src: PHOTO_ASSETS.bridalLehenga }}
                alt="Bridal Designer Lehenga Choli"
                className="aspect-[3/4] rounded-xl"
                imgClassName="object-top"
                showLabelOverlay={false}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. FOLLOW MINAKSHI FASHION (AMAZON STOREFRONT + 5 SOCIAL MEDIA CARDS) */}
      <section
        id="follow-minakshi-fashion"
        className="py-14 bg-[#FFFFFF] border-t border-[#E5E7EB]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-9">
            <span className="inline-block px-3 py-1 rounded-full bg-[#F8F7F3] border border-[#E5E7EB] text-[11px] font-extrabold uppercase tracking-wider text-[#FF8C00] mb-2">
              Official Social Channels
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172033] uppercase tracking-wide">
              FOLLOW MINAKSHI FASHION
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#64748B]">
              Join Our Community and Never Miss the Latest Fashion Deals, New Arrivals and Special Offers.
            </p>
          </div>

          <div className="mb-6 p-5 sm:p-6 rounded-2xl bg-[#071A33] text-[#FFFFFF] border border-[#1E3A5F] shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-block px-2.5 py-0.5 rounded bg-[#FF9900]/20 text-[#FFB52E] text-[11px] font-extrabold uppercase tracking-wider">
                Official Amazon Influencer Page · {AMAZON_INFLUENCER_ID}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#FFFFFF]">
                MINAKSHI FASHION&apos;s Amazon Storefront
              </h3>
              <p className="text-xs sm:text-sm text-[#CBD5E1] max-w-2xl">
                Shop all our recommended finds directly on our official Amazon.in Influencer storefront page.
              </p>
            </div>
            <a
              href={AMAZON_INFLUENCER_STOREFRONT_URL}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="px-6 py-3 rounded-xl bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 shadow-md transition-colors whitespace-nowrap shrink-0"
            >
              <span>Visit Amazon Storefront</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            {SOCIAL_CHANNEL_LIST.map((ch) => (
              <a
                key={ch.id}
                href={ch.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative bg-[#FFFFFF] rounded-xl p-5 border border-[#E5E7EB] hover:border-[#FF9900] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center justify-between gap-4 overflow-hidden"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${ch.accentGradient}`}
                  aria-hidden="true"
                />

                <div className="pt-2 flex flex-col items-center">
                  <div
                    className={`w-13 h-13 rounded-xl bg-gradient-to-br ${ch.accentGradient} text-[#FFFFFF] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}
                  >
                    <SocialIcon platform={ch.id} className="w-6 h-6" />
                  </div>
                  <h3 className="mt-3.5 text-lg font-extrabold text-[#172033]">{ch.name}</h3>
                  <p className="mt-1 text-xs text-[#64748B] leading-relaxed min-h-[2.25rem]">
                    {ch.cardCaption}
                  </p>
                </div>

                <span className="w-full py-2 px-3 rounded-lg bg-[#F8F7F3] group-hover:bg-[#FF9900] text-[#172033] group-hover:text-[#FFFFFF] text-xs font-extrabold tracking-wide uppercase transition-colors inline-flex items-center justify-center gap-1.5">
                  <span>{ch.ctaLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            ))}
          </div>

          {/* Smart Shopping Editorial Notes */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {EDITORIAL_NOTES.map((item) => (
              <div
                key={item.id}
                className="bg-[#F8F7F3] rounded-xl p-4 border border-[#E5E7EB] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-extrabold mb-1.5">
                    <span className="text-[#FF8C00]">{item.categoryLabel}</span>
                    <span className="text-[#64748B]">{item.date}</span>
                  </div>
                  <p className="text-xs text-[#172033] leading-relaxed">{item.note}</p>
                </div>

                <div className="pt-2.5 border-t border-[#E5E7EB] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#071A33] text-[#FFB52E] text-xs font-extrabold flex items-center justify-center shrink-0">
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#172033]">{item.authorName}</p>
                    <p className="text-[10px] text-[#64748B]">{item.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. NEWSLETTER SUBSCRIPTION */}
      <section className="py-12 bg-[#F8F7F3] border-t border-[#E5E7EB]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF8C00]">
            MINAKSHI FASHION Newsletter
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172033] mt-1">
            Never Miss Smart Saree &amp; Fashion Deals
          </h2>
          <p className="mt-2 text-sm text-[#64748B]">
            Subscribe for curated Amazon India saree deals, festive kurti alerts, and seasonal styling updates.
          </p>

          {newsletterDone ? (
            <div className="mt-5 p-4 rounded-xl bg-[#FFFFFF] border border-[#16A34A] inline-flex items-center gap-2.5 text-sm text-[#172033] shadow-sm">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
              <span className="font-semibold">
                Subscribed! Watch your inbox for MINAKSHI FASHION alerts.
              </span>
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="mt-5 max-w-md mx-auto">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for deal alerts"
                  className="flex-1 h-11 px-4 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-sm text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#FF9900]"
                />
                <button
                  type="submit"
                  className="h-11 px-6 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
                >
                  Subscribe
                </button>
              </div>
              {newsletterError && (
                <p className="mt-2 text-xs text-red-600 font-semibold text-left">
                  {newsletterError}
                </p>
              )}
            </form>
          )}
        </div>
      </section>

      {/* 10. TRUST AND SERVICE SECTION (NAVY STRIP WITH CRISP CARDS & BRIGHT ORANGE ICONS) */}
      <section className="bg-[#071A33] text-[#FFFFFF] py-10 border-t border-[#13294B]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Award,
                title: 'Amazing Fashion Deals',
                desc: 'Handpicked sarees, kurtis, and ladies fashion curated to help you compare value.',
                action: () => navigateToCatalog({ collectionTag: 'best-deals' }),
              },
              {
                icon: ShieldCheck,
                title: 'Trusted Shopping Links',
                desc: 'Direct links to verified Amazon.in pages where checkout & returns occur.',
                action: () => setInfoModal('disclosure'),
              },
              {
                icon: Compass,
                title: 'Easy Product Discovery',
                desc: `Browse ${products.length} curated fashion, saree, beauty, jewellery, kids & baby picks.`,
                action: () => navigateToCatalog({}),
              },
              {
                icon: Headphones,
                title: 'Customer Support',
                desc: 'Reach our curation team via Contact Us or join our official Telegram & WhatsApp channels.',
                action: () => setInfoModal('contact'),
              },
            ].map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={item.action}
                  className="text-left p-4 rounded-xl bg-[#06152B] hover:bg-[#0B2242] text-[#FFFFFF] border border-[#1E3A5F] hover:border-[#FF9900]/60 shadow-md transition-all flex items-start gap-3.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#FF9900] text-[#FFFFFF] flex items-center justify-center shrink-0 shadow-xs">
                    <IconComp className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#FFFFFF]">{item.title}</h3>
                    <p className="mt-1 text-xs text-[#CBD5E1] leading-relaxed">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-center text-[11px] font-medium text-[#CBD5E1]">
            {AFFILIATE_DISCLOSURE_SHORT} Orders, payments, shipping, and returns are handled by Amazon India.
          </p>
        </div>
      </section>
    </div>
  );
};
