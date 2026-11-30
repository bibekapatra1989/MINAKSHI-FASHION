import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellRing,
  CheckCircle2,
  ExternalLink,
  Eye,
  Heart,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Star,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  AFFILIATE_DISCLOSURE_FULL,
  DEPARTMENT_LABELS,
  STORE_CONFIG,
} from '../data/storeConfig';
import { useStore } from '../context/StoreContext';
import { getCategoryFallbackImages } from '../utils/imageValidator';
import { ProductVisual } from './ProductVisual';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  productId: string;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({ productId }) => {
  const {
    products,
    navigateToCatalog,
    toggleWishlist,
    isWishlisted,
    priceAlerts,
    subscribePriceAlert,
    removePriceAlert,
    getPriceAlert,
    recentlyViewedIds,
    trackAffiliateClick,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.id === productId) ?? products[0],
    [products, productId]
  );

  const [zoomed, setZoomed] = useState(false);
  const [alertFormOpen, setAlertFormOpen] = useState(false);
  const [alertEmail, setAlertEmail] = useState('');
  const [alertError, setAlertError] = useState('');

  const existingAlert = product ? getPriceAlert(product.id) : undefined;

  useEffect(() => {
    setZoomed(false);
    setAlertFormOpen(false);
    setAlertError('');
    if (existingAlert) {
      setAlertEmail(existingAlert.email);
    } else if (priceAlerts.length > 0) {
      setAlertEmail(priceAlerts[0].email);
    } else {
      setAlertEmail('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  if (!product) return null;

  const wishlisted = isWishlisted(product.id);

  const handlePriceAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = alertEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setAlertError('Please enter a valid email address.');
      return;
    }
    setAlertError('');
    subscribePriceAlert(product.id, product.name, cleaned, product.verifiedPrice);
    setAlertFormOpen(false);
  };
  const verifiedDiscountPct = (() => {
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
      return pct > 0 ? pct : null;
    }
    if (product.verifiedDiscountText) {
      const parsed = parseInt(product.verifiedDiscountText.replace(/[^0-9]/g, ''), 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    }
    return null;
  })();

  const isPortraitModel =
    product.department === 'sarees' ||
    product.department === 'women' ||
    product.department === 'kids-fashion';

  const relatedProducts = useMemo(
    () =>
      products
        .filter((p) => p.id !== product.id && p.department === product.department)
        .slice(0, 4),
    [products, product]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .filter((id) => id !== product.id)
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 5),
    [recentlyViewedIds, products, product.id]
  );

  return (
    <div className="bg-[#F8F7F3] min-h-screen py-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#64748B] mb-6 flex-wrap">
          <button
            type="button"
            onClick={() => navigateToCatalog({ department: product.department })}
            className="inline-flex items-center gap-1.5 text-[#FF8C00] font-bold hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{DEPARTMENT_LABELS[product.department] ?? 'Ladies Fashion'}</span>
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() =>
              navigateToCatalog({ department: product.department, category: product.category })
            }
            className="hover:text-[#FF8C00] font-medium cursor-pointer"
          >
            {product.category}
          </button>
          <span>/</span>
          <span className="text-[#172033] font-semibold line-clamp-1">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] p-5 sm:p-8 shadow-sm">
          {/* LEFT: Large Product Visual */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#FFFFFF] border border-[#E5E7EB]">
              <div
                onClick={() => setZoomed((z) => !z)}
                className={`w-full h-full transition-transform duration-300 cursor-zoom-in ${
                  zoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'
                }`}
              >
                <ProductVisual
                  visual={product.visual}
                  alt={`${product.name} — ${product.category} at ${STORE_CONFIG.brandName}`}
                  loading="eager"
                  className="w-full h-full"
                  imgClassName={isPortraitModel ? 'object-top' : 'object-center'}
                  fallbackSrcs={getCategoryFallbackImages(product)}
                />
              </div>

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Reset zoom' : 'Zoom product image'}
                className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-[#FFFFFF]/95 hover:bg-[#FF9900] text-[#172033] hover:text-[#FFFFFF] border border-[#E5E7EB] flex items-center justify-center shadow-md transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* RIGHT: Details & Bright Orange BUY NOW */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="px-2.5 py-0.5 rounded bg-[#FF9900]/15 text-[#FF8C00] text-[11px] uppercase tracking-wider font-extrabold">
                  {product.category} · {product.subCategory}
                </span>
                {product.asin && (
                  <span className="text-[11px] font-bold text-[#64748B] tabular-nums">
                    ASIN: {product.asin}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172033] leading-tight">
                {product.name}
              </h1>

              {product.verifiedRating !== null && (
                <div className="mt-2.5 flex items-center gap-2 text-xs text-[#172033] tabular-nums">
                  <div className="flex items-center gap-0.5 text-[#FFB52E]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.round(product.verifiedRating!)
                            ? 'fill-[#FFB52E]'
                            : 'text-[#E5E7EB]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-bold">{product.verifiedRating.toFixed(1)}</span>
                  {product.verifiedReviewCount !== null && (
                    <span className="text-[#64748B]">
                      ({product.verifiedReviewCount} verified Amazon reviews)
                    </span>
                  )}
                </div>
              )}

              <p className="mt-3 text-sm text-[#64748B] leading-relaxed">{product.description}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E5E7EB]">
              {product.verifiedPrice !== null ? (
                <div className="flex items-center gap-3 flex-wrap tabular-nums">
                  {product.verifiedOriginalPrice !== null &&
                    product.verifiedOriginalPrice > product.verifiedPrice && (
                      <span className="text-base text-[#64748B] line-through">
                        ₹{product.verifiedOriginalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#FF8C00]">
                    ₹{product.verifiedPrice.toLocaleString('en-IN')}
                  </span>
                  {verifiedDiscountPct !== null && (
                    <span className="px-3 py-1 rounded-full bg-[#16A34A] text-[#FFFFFF] text-xs font-extrabold">
                      {verifiedDiscountPct}% OFF
                    </span>
                  )}
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-base font-extrabold text-[#FF8C00]">
                      Check Latest Price
                    </p>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#16A34A] text-[#FFFFFF] text-[11px] font-extrabold">
                      Amazon Offer
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Amazon pricing, festive offers, and seller stock update live—tap BUY NOW or
                    VIEW ON AMAZON below to verify current pricing directly on Amazon India.
                  </p>
                </div>
              )}
              <p className="mt-2 text-[11px] font-medium text-[#64748B]">
                Price may change on Amazon
              </p>
            </div>

            {/* CTAs: BUY NOW + VIEW ON AMAZON + Price Drop Alert + Wishlist */}
            <div className="flex flex-wrap items-stretch gap-3">
              <a
                href={product.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                onClick={() => trackAffiliateClick(product.id)}
                className="flex-1 min-w-[180px] h-12 px-6 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>BUY NOW</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <a
                href={product.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                onClick={() => trackAffiliateClick(product.id)}
                className="h-12 px-5 rounded-xl bg-[#FFFFFF] hover:bg-[#071A33] text-[#172033] hover:text-[#FFFFFF] border border-[#E5E7EB] hover:border-[#071A33] font-extrabold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <Eye className="w-4 h-4" />
                <span>VIEW ON AMAZON</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setAlertError('');
                  setAlertFormOpen((prev) => !prev);
                }}
                aria-expanded={alertFormOpen}
                className={`h-12 px-4 rounded-xl border font-extrabold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs ${
                  existingAlert
                    ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A] hover:bg-[#16A34A]/15'
                    : 'bg-[#071A33] hover:bg-[#06152B] text-[#FFFFFF] border-[#071A33]'
                }`}
              >
                {existingAlert ? (
                  <>
                    <BellRing className="w-4 h-4" />
                    <span>Alert Active</span>
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4 text-[#FFB52E]" />
                    <span>Price Drop Alert</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                  wishlisted
                    ? 'bg-[#FF9900] text-[#FFFFFF] border-[#FF9900]'
                    : 'bg-[#FFFFFF] text-[#172033] border-[#E5E7EB] hover:border-[#FF9900] hover:text-[#FF8C00]'
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Active Price Drop Alert Status or Inline Subscription Form */}
            {(existingAlert || alertFormOpen) && (
              <div className="rounded-xl bg-[#F8F7F3] border border-[#E5E7EB] p-4 space-y-3">
                {existingAlert && !alertFormOpen && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-extrabold text-[#172033]">
                          Price Drop Alert saved for {existingAlert.email}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          Tracking this item
                          {existingAlert.currentPrice !== null
                            ? ` from ₹${existingAlert.currentPrice.toLocaleString('en-IN')}`
                            : ''}
                          . Stored locally in your browser.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setAlertFormOpen(true)}
                        className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#FF9900] text-[11px] font-bold text-[#172033] cursor-pointer"
                      >
                        Change Email
                      </button>
                      <button
                        type="button"
                        onClick={() => removePriceAlert(product.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E5E7EB] hover:border-red-500 text-[11px] font-bold text-red-600 cursor-pointer"
                      >
                        Unsubscribe
                      </button>
                    </div>
                  </div>
                )}

                {alertFormOpen && (
                  <form onSubmit={handlePriceAlertSubmit} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="price-drop-alert-email"
                        className="text-xs font-extrabold text-[#071A33] inline-flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#FF8C00]" />
                        <span>Get notified by email if this item&apos;s price drops</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setAlertFormOpen(false);
                          setAlertError('');
                        }}
                        aria-label="Close price drop alert form"
                        className="p-1 text-[#64748B] hover:text-[#172033] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        id="price-drop-alert-email"
                        type="email"
                        value={alertEmail}
                        onChange={(e) => setAlertEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className="flex-1 h-10 px-3.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#FF9900]"
                      />
                      <button
                        type="submit"
                        className="h-10 px-5 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {existingAlert ? 'Update Alert' : 'Subscribe'}
                      </button>
                    </div>

                    {alertError && (
                      <p className="text-xs font-semibold text-red-600">{alertError}</p>
                    )}
                  </form>
                )}
              </div>
            )}

            {/* Highlights */}
            <div className="bg-[#F8F7F3] border border-[#E5E7EB] rounded-xl p-5">
              <h2 className="text-base font-extrabold text-[#172033] mb-3">
                Highlights &amp; Fabric Details
              </h2>
              <ul className="space-y-2 text-xs sm:text-sm text-[#172033]">
                {product.highlights.map((hl, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-5 pt-4 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <dt className="text-[#64748B]">Fabric</dt>
                  <dd className="font-bold text-[#172033] mt-0.5">{product.fabric}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Primary Color</dt>
                  <dd className="font-bold text-[#172033] mt-0.5">{product.color}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Occasion</dt>
                  <dd className="font-bold text-[#172033] mt-0.5">{product.occasion}</dd>
                </div>
              </dl>
            </div>

            {/* Explicit Affiliate Disclosure */}
            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E5E7EB] text-[#172033] flex items-start gap-3 text-xs">
              <ShieldCheck className="w-4 h-4 text-[#FF8C00] shrink-0 mt-0.5" />
              <p className="leading-relaxed text-[#172033]">{AFFILIATE_DISCLOSURE_FULL}</p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-12 pt-8 border-t border-[#E5E7EB]">
          <h2 className="text-2xl font-extrabold text-[#172033] mb-5">Related Fashion Deals</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {/* Recently Viewed */}
        {recentlyViewedProducts.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#E5E7EB]">
            <h2 className="text-2xl font-extrabold text-[#172033] mb-5">Recently Viewed Styles</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {recentlyViewedProducts.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
