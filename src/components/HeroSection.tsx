import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Tag } from 'lucide-react';
import { PHOTO_ASSETS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { getAvifVariant, getWebpVariant, ProductVisual } from './ProductVisual';

interface HeroSlide {
  id: string;
  slideTag: string;
  headlineTop: string;
  headlineAccent: string;
  subheading: string;
  promoLabel: string;
  promoSubLabel: string;
  primaryCta: { label: string; department: 'sarees' | 'women' };
  secondaryCta: { label: string; collectionTag?: 'best-deals' | 'party-wear' | 'wedding-fashion' };
  heroImage: string;
  miniCards: { title: string; subtitle: string; image: string; category: string; dept: 'sarees' | 'women' }[];
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-silk-sarees',
    slideTag: 'MINAKSHI FASHION · Premium Silk Sarees · Shop Smart... Save More...',
    headlineTop: 'Big Savings',
    headlineAccent: 'Big Fashion Happiness',
    subheading: 'Discover Beautiful Sarees & Ladies Fashion at Amazing Deals',
    promoLabel: 'VERIFIED AMAZON DEALS',
    promoSubLabel: 'Live offers checked on Amazon.in',
    primaryCta: { label: 'SHOP NOW', department: 'sarees' },
    secondaryCta: { label: 'EXPLORE COLLECTION', collectionTag: 'best-deals' },
    heroImage: PHOTO_ASSETS.heroNavyBanner,
    miniCards: [
      {
        title: 'Banarasi Silk',
        subtitle: 'Zari Weaves',
        image: PHOTO_ASSETS.crimsonBanarasi,
        category: 'Banarasi Silk Sarees',
        dept: 'sarees',
      },
      {
        title: 'Kanjivaram Silk',
        subtitle: 'Temple Border',
        image: PHOTO_ASSETS.marigoldKanjivaram,
        category: 'Kanjivaram Silk Sarees',
        dept: 'sarees',
      },
      {
        title: 'Paithani Sarees',
        subtitle: 'Peacock Pallu',
        image: PHOTO_ASSETS.emeraldPaithani,
        category: 'Paithani Sarees',
        dept: 'sarees',
      },
    ],
  },
  {
    id: 'slide-designer-ladies',
    slideTag: 'MINAKSHI FASHION · Designer Ladies Fashion · Kurtis, Dresses & Lehengas',
    headlineTop: 'Big Savings',
    headlineAccent: 'Big Fashion Happiness',
    subheading: 'Explore Designer Kurtis, Kurta Sets, Party Gowns & Western Styles on Amazon India',
    promoLabel: 'CURATED LADIES EDIT',
    promoSubLabel: '27 Trending Styles & Sets',
    primaryCta: { label: 'SHOP NOW', department: 'women' },
    secondaryCta: { label: 'EXPLORE COLLECTION', collectionTag: 'best-deals' },
    heroImage: PHOTO_ASSETS.heroBanner,
    miniCards: [
      {
        title: 'Designer Kurtis',
        subtitle: 'Silk & Cotton',
        image: PHOTO_ASSETS.burgundyKurti,
        category: 'Designer Kurtis',
        dept: 'women',
      },
      {
        title: 'Anarkali Sets',
        subtitle: 'Festive Couture',
        image: PHOTO_ASSETS.ivoryAnarkali,
        category: 'Anarkali Kurtis',
        dept: 'women',
      },
      {
        title: 'Party Gowns',
        subtitle: 'Evening Glamour',
        image: PHOTO_ASSETS.rosePartyGown,
        category: 'Party Wear Gowns',
        dept: 'women',
      },
    ],
  },
  {
    id: 'slide-party-ethnic',
    slideTag: 'MINAKSHI FASHION · Party Wear & Ethnic Collection · Weddings & Celebrations',
    headlineTop: 'Big Savings',
    headlineAccent: 'Big Fashion Happiness',
    subheading: 'Discover Shimmering Party Sarees, Bridal Lehengas & Ethnic Sharara Sets',
    promoLabel: 'FESTIVE & WEDDING EDIT',
    promoSubLabel: 'Handpicked Amazon India Links',
    primaryCta: { label: 'SHOP NOW', department: 'sarees' },
    secondaryCta: { label: 'EXPLORE COLLECTION', collectionTag: 'party-wear' },
    heroImage: PHOTO_ASSETS.heroNavyBanner,
    miniCards: [
      {
        title: 'Sharara Suits',
        subtitle: 'Sangeet Ready',
        image: PHOTO_ASSETS.plumSharara,
        category: 'Sharara Suits',
        dept: 'women',
      },
      {
        title: 'Organza Sarees',
        subtitle: 'Sheer Florals',
        image: PHOTO_ASSETS.roseOrganza,
        category: 'Organza Sarees',
        dept: 'sarees',
      },
      {
        title: 'Bridal Lehengas',
        subtitle: 'Wedding Edit',
        image: PHOTO_ASSETS.bridalLehenga,
        category: 'Designer Lehengas',
        dept: 'women',
      },
    ],
  },
];

export const HeroSection: React.FC = () => {
  const { products, navigateToCatalog } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const maxVerifiedDiscountPct = products.reduce((max, p) => {
    if (!p.verifiedDiscountText) return max;
    const num = parseInt(p.verifiedDiscountText.replace(/[^0-9]/g, ''), 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isPaused || prefersReduced) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const current = HERO_SLIDES[activeIndex];
  const avifSrc = getAvifVariant(current.heroImage);
  const webpSrc = getWebpVariant(current.heroImage);

  return (
    <section
      aria-label="MINAKSHI FASHION Featured Saree and Ladies Fashion Banner"
      className="relative w-full overflow-hidden bg-[#071A33] text-[#FFFFFF]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Hero Model Image anchored right with dark navy blend */}
      <div className="absolute inset-0 pointer-events-none">
        <picture className="block w-full h-full">
          {avifSrc && <source srcSet={avifSrc} type="image/avif" />}
          {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
          <img
            src={current.heroImage}
            alt="Indian fashion model wearing elegant woven silk saree at MINAKSHI FASHION"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right opacity-85"
          />
        </picture>
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071A33]/96 via-[#06152B]/84 to-[#071A33]/30"
          aria-hidden="true"
        />
      </div>

      {/* Main Content Grid */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-20 sm:pt-14 sm:pb-24 lg:py-16 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[470px] lg:min-h-[540px]">
        {/* Left Copy Column */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#06152B]/90 border border-[#FFB52E]/50 text-xs font-extrabold text-[#FFB52E] shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#FF9900]" />
            <span>{current.slideTag}</span>
          </div>

          <div>
            <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-extrabold tracking-tight leading-[1.05] text-[#FFFFFF] drop-shadow-[0_2px_10px_rgba(6,21,43,0.45)]">
              <span className="block">{current.headlineTop}</span>
              <span className="block text-[#FFB52E] mt-1">{current.headlineAccent}</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#E2E8F0] max-w-xl font-medium leading-relaxed">
              {current.subheading}
            </p>
          </div>

          {/* Action Buttons + Verified Promotional Badge */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={() => navigateToCatalog({ department: current.primaryCta.department })}
              className="px-7 py-3.5 rounded-xl bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{current.primaryCta.label}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={() =>
                navigateToCatalog({
                  collectionTag: current.secondaryCta.collectionTag ?? 'best-deals',
                })
              }
              className="px-6 py-3.5 rounded-xl bg-[#FFFFFF]/10 hover:bg-[#FFFFFF] text-[#FFFFFF] hover:text-[#071A33] border border-[#FFFFFF]/40 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all cursor-pointer backdrop-blur-sm"
            >
              {current.secondaryCta.label}
            </button>

            {/* White Promo Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#FFFFFF] text-[#172033] shadow-md border border-[#E5E7EB]">
              <Tag className="w-4 h-4 text-[#FF9900] shrink-0" />
              <div className="leading-tight">
                <span className="block text-xs font-extrabold tracking-wide uppercase text-[#FF8C00]">
                  {maxVerifiedDiscountPct > 0
                    ? `UP TO ${maxVerifiedDiscountPct}% OFF`
                    : current.promoLabel}
                </span>
                <span className="block text-[10px] font-bold text-[#64748B]">
                  {current.promoSubLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Mini Fashion Showcase Cards */}
          <div className="pt-4 grid grid-cols-3 gap-2.5 sm:gap-3.5 max-w-lg">
            {current.miniCards.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() =>
                  navigateToCatalog({ department: card.dept, category: card.category })
                }
                className="group bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-left rounded-xl p-1.5 sm:p-2 shadow-lg border border-[#E5E7EB] hover:border-[#FF9900] transition-all flex items-center gap-2 cursor-pointer"
              >
                <div className="w-10 h-12 sm:w-12 sm:h-14 rounded-lg overflow-hidden shrink-0">
                  <ProductVisual
                    visual={{ kind: 'photo', src: card.image }}
                    alt={card.title}
                    loading="eager"
                    className="w-full h-full"
                    imgClassName="object-top group-hover:scale-105 transition-transform"
                    showLabelOverlay={false}
                  />
                </div>
                <div className="min-w-0 hidden sm:block">
                  <p className="text-[11px] font-extrabold text-[#172033] truncate group-hover:text-[#FF8C00]">
                    {card.title}
                  </p>
                  <p className="text-[10px] text-[#64748B] truncate">{card.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right spacer so model stays cleanly visible on lg+ */}
        <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />
      </div>

      {/* Curved Bottom Wave blending into #F8F7F3 main background */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none leading-none" aria-hidden="true">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-9 sm:h-14 lg:h-16"
        >
          <path
            d="M0,26 C360,72 1080,0 1440,38 L1440,72 L0,72 Z"
            fill="#F8F7F3"
            fillOpacity="0.45"
          />
          <path
            d="M0,44 C400,82 1060,18 1440,52 L1440,72 L0,72 Z"
            fill="#F8F7F3"
          />
        </svg>
      </div>

      {/* Slider Arrows */}
      <button
        type="button"
        onClick={() =>
          setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
        }
        aria-label="Previous slide"
        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FF9900] text-[#071A33] hover:text-[#FFFFFF] border border-[#E5E7EB] items-center justify-center shadow-lg transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
        aria-label="Next slide"
        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FF9900] text-[#071A33] hover:text-[#FFFFFF] border border-[#E5E7EB] items-center justify-center shadow-lg transition-colors cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Slider Dots */}
      <div className="absolute bottom-10 sm:bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-[#06152B]/85 px-3 py-1.5 rounded-full border border-[#1E3A5F] shadow-sm">
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Slide ${idx + 1}: ${slide.slideTag}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === activeIndex ? 'w-7 bg-[#FF9900]' : 'w-2 bg-[#FFFFFF]/40 hover:bg-[#FFB52E]'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
