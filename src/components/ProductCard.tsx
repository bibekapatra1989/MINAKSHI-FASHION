import React from 'react';
import { ExternalLink, Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { DEPARTMENT_DEAL_BADGES } from '../data/storeConfig';
import { AffiliateProduct } from '../types/shop';
import { useStore } from '../context/StoreContext';
import { getCategoryFallbackImages } from '../utils/imageValidator';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: AffiliateProduct;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    navigateToProduct,
    toggleWishlist,
    isWishlisted,
    trackAffiliateClick,
  } = useStore();

  const wishlisted = isWishlisted(product.id);

  // Compute accurate verified discount percentage only when verified price & MRP exist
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

  const dealBadgeLabel = DEPARTMENT_DEAL_BADGES[product.department] ?? 'Fashion Deal';
  const isPortraitModel =
    product.department === 'sarees' ||
    product.department === 'women' ||
    product.department === 'kids-fashion';

  return (
    <article className="group bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] overflow-hidden flex flex-col h-full shadow-[0_4px_18px_rgba(7,26,51,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(255,153,0,0.14)] hover:border-[#FFB52E]">
      {/* Portrait Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F8F7F3]">
        <button
          type="button"
          onClick={() => navigateToProduct(product.id)}
          className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900] cursor-pointer"
          aria-label={`View details for ${product.name}`}
        >
          <ProductVisual
            visual={product.visual}
            alt={`${product.name} — ${product.category} at MINAKSHI FASHION`}
            className="w-full h-full"
            imgClassName={`${isPortraitModel ? 'object-top' : 'object-center'} transition-transform duration-500 group-hover:scale-105`}
            fallbackSrcs={getCategoryFallbackImages(product)}
          />
        </button>

        {/* Top Badges & Wishlist Heart */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between pointer-events-none">
          <div className="flex flex-col gap-1 pointer-events-none">
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider bg-[#FF9900] text-[#FFFFFF] rounded shadow-sm inline-block">
              AMAZON OFFER
            </span>
            {verifiedDiscountPct !== null && (
              <span
                className="px-2 py-0.5 bg-[#16A34A] text-[#FFFFFF] text-[10px] font-extrabold rounded shadow-sm inline-block"
                aria-label={`${verifiedDiscountPct}% OFF`}
              >
                {verifiedDiscountPct}% OFF
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={
              wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
            }
            className={`pointer-events-auto w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-sm cursor-pointer border ${
              wishlisted
                ? 'bg-[#FF9900] text-[#FFFFFF] border-[#FF9900]'
                : 'bg-[#FFFFFF]/95 text-[#172033] border-[#E5E7EB] hover:bg-[#FF9900] hover:text-[#FFFFFF] hover:border-[#FF9900]'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
            <span className="uppercase tracking-wide font-extrabold text-[#FF8C00] truncate">
              {product.category}
            </span>
            {product.verifiedRating !== null && (
              <span className="inline-flex items-center gap-0.5 text-[#172033] font-bold shrink-0 tabular-nums">
                <Star className="w-3 h-3 fill-[#FFB52E] text-[#FFB52E]" />
                {product.verifiedRating.toFixed(1)}
                {product.verifiedReviewCount !== null && (
                  <span className="text-[#64748B] font-normal">
                    ({product.verifiedReviewCount})
                  </span>
                )}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigateToProduct(product.id)}
            className="text-left block w-full group/title cursor-pointer"
          >
            <h3 className="text-xs sm:text-sm font-bold text-[#172033] group-hover/title:text-[#FF8C00] transition-colors line-clamp-2 leading-snug min-h-[2.4rem]">
              {product.name}
            </h3>
          </button>

          <p className="mt-1 text-[11px] text-[#64748B] truncate">
            {product.fabric} · {product.color}
          </p>
        </div>

        <div className="space-y-2 pt-1">
          {/* Discount & Pricing Immediately Above BUY NOW */}
          <div className="rounded-xl bg-[#F8F7F3] border border-[#E5E7EB] px-2.5 py-2">
            {product.verifiedPrice !== null && product.verifiedPrice > 0 ? (
              <div className="flex flex-col gap-1 tabular-nums">
                {product.verifiedOriginalPrice !== null &&
                  product.verifiedOriginalPrice > product.verifiedPrice && (
                    <span className="text-[11px] sm:text-xs text-[#64748B] line-through">
                      Original Price: ₹{product.verifiedOriginalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  <span className="text-sm sm:text-base font-extrabold text-[#FF8C00]">
                    Offer Price: ₹{product.verifiedPrice.toLocaleString('en-IN')}
                  </span>
                  {verifiedDiscountPct !== null && (
                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-[#16A34A] text-[#FFFFFF] text-[10px] sm:text-[11px] font-extrabold shadow-xs whitespace-nowrap">
                      {verifiedDiscountPct}% OFF
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-1 text-center">
                <a
                  href={product.affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  className="text-xs font-extrabold text-[#FF8C00] hover:underline"
                >
                  CHECK LATEST OFFER PRICE ON AMAZON
                </a>
              </div>
            )}
            <p className="mt-0.5 text-[10px] text-[#64748B]">Price may change on Amazon</p>
          </div>

          {/* Shopping Actions: BUY NOW & VIEW ON AMAZON */}
          <div className="space-y-1.5">
            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              onClick={() => trackAffiliateClick(product.id)}
              className="w-full h-9 px-3 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] rounded-lg text-xs font-extrabold tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>BUY NOW</span>
              <ExternalLink className="w-3 h-3 shrink-0 opacity-90" />
            </a>

            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              onClick={() => trackAffiliateClick(product.id)}
              className="w-full h-8 px-3 bg-[#FFFFFF] hover:bg-[#071A33] text-[#172033] hover:text-[#FFFFFF] border border-[#E5E7EB] hover:border-[#071A33] rounded-lg text-[11px] font-bold tracking-wide uppercase transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>VIEW ON AMAZON</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};
