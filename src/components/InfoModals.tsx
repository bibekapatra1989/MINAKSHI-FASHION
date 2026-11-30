import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  AFFILIATE_DISCLOSURE_SHORT,
  POLICY_CONTENT,
  SOCIAL_CHANNEL_LIST,
  STORE_CONFIG,
} from '../data/storeConfig';
import { getCategoryFallbackImages } from '../utils/imageValidator';
import { ProductVisual } from './ProductVisual';
import { SocialIcon } from './SocialIcons';

export const InfoModals: React.FC = () => {
  const {
    products,
    infoModal,
    setInfoModal,
    wishlistIds,
    toggleWishlist,
    navigateToProduct,
    trackAffiliateClick,
    showToast,
  } = useStore();

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);

  if (!infoModal) return null;

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      showToast('Please complete all fields before submitting.');
      return;
    }
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  const modalTitle = (() => {
    if (infoModal === 'wishlist') return `Saved Wishlist (${wishlistProducts.length})`;
    if (infoModal === 'contact') return 'Customer Support & Contact';
    if (infoModal in POLICY_CONTENT) {
      return POLICY_CONTENT[infoModal as keyof typeof POLICY_CONTENT].title;
    }
    return STORE_CONFIG.shortBrandName;
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#071A33]/65 backdrop-blur-[2px]"
        onClick={() => {
          setContactSent(false);
          setInfoModal(null);
        }}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-2xl bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
      >
        <div className="px-6 py-4 bg-[#071A33] text-[#FFFFFF] border-b-2 border-[#FF9900] flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold tracking-wide">{modalTitle}</h2>
          <button
            type="button"
            onClick={() => {
              setContactSent(false);
              setInfoModal(null);
            }}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg hover:bg-[#FFFFFF]/15 flex items-center justify-center text-[#FFFFFF] hover:text-[#FFB52E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* WISHLIST */}
          {infoModal === 'wishlist' && (
            <>
              <p className="text-xs text-[#64748B]">{AFFILIATE_DISCLOSURE_SHORT}</p>
              {wishlistProducts.length === 0 ? (
                <div className="py-10 text-center bg-[#F8F7F3] rounded-xl border border-[#E5E7EB] p-6">
                  <Heart className="w-10 h-10 text-[#FF9900] mx-auto mb-3" />
                  <p className="text-lg font-extrabold text-[#172033]">
                    Your wishlist is currently empty
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Tap the heart icon on any saree or ladies fashion item to save it here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-4 p-3.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setInfoModal(null);
                          navigateToProduct(p.id);
                        }}
                        className="w-16 aspect-[3/4] rounded-lg overflow-hidden shrink-0 cursor-pointer"
                      >
                        <ProductVisual
                          visual={p.visual}
                          alt={p.name}
                          className="w-full h-full"
                          imgClassName={
                            p.department === 'sarees' ||
                            p.department === 'women' ||
                            p.department === 'kids-fashion'
                              ? 'object-top'
                              : 'object-center'
                          }
                          showLabelOverlay={false}
                          fallbackSrcs={getCategoryFallbackImages(p)}
                        />
                      </button>
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            setInfoModal(null);
                            navigateToProduct(p.id);
                          }}
                          className="text-left text-sm font-bold text-[#172033] hover:text-[#FF8C00] line-clamp-1 cursor-pointer"
                        >
                          {p.name}
                        </button>
                        <p className="text-xs text-[#64748B] mt-0.5">{p.category}</p>
                        {p.verifiedPrice !== null ? (
                          <div className="flex items-center gap-1.5 mt-1 tabular-nums flex-wrap">
                            {p.verifiedOriginalPrice !== null &&
                              p.verifiedOriginalPrice > p.verifiedPrice && (
                                <span className="text-[11px] text-[#64748B] line-through">
                                  ₹{p.verifiedOriginalPrice.toLocaleString('en-IN')}
                                </span>
                              )}
                            <span className="text-xs font-extrabold text-[#FF8C00]">
                              ₹{p.verifiedPrice.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ) : (
                          <p className="text-xs font-bold text-[#FF8C00] mt-1">
                            Check Latest Price on Amazon
                          </p>
                        )}
                        <p className="text-[10px] text-[#64748B]">Price may change on Amazon</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={p.affiliateUrl}
                          target="_blank"
                          rel="noopener noreferrer nofollow sponsored"
                          onClick={() => trackAffiliateClick(p.id)}
                          className="px-3.5 py-2 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] rounded-lg text-xs font-extrabold inline-flex items-center gap-1 shadow-xs"
                        >
                          <span>BUY NOW</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          aria-label="Remove from wishlist"
                          className="p-2 text-[#64748B] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* CONTACT */}
          {infoModal === 'contact' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E5E7EB] text-xs space-y-2.5">
                <p className="font-extrabold text-[#071A33]">
                  MINAKSHI FASHION Support &amp; Official Social Channels
                </p>
                <p className="text-[#64748B]">Support Hours: {STORE_CONFIG.supportHours}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {SOCIAL_CHANNEL_LIST.map((ch) => (
                    <a
                      key={ch.id}
                      href={ch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#FF9900] text-[#172033] font-bold transition-colors"
                    >
                      <SocialIcon platform={ch.id} className="w-3.5 h-3.5 text-[#FF9900]" />
                      <span>{ch.name}</span>
                    </a>
                  ))}
                </div>
              </div>

              {contactSent ? (
                <div className="p-5 bg-[#F8F7F3] border border-[#16A34A] rounded-xl flex items-center gap-3 text-sm text-[#172033]">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  <span className="font-semibold">
                    Thank you. Your inquiry has been received by the MINAKSHI FASHION team.
                  </span>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3.5 bg-[#F8F7F3] p-5 rounded-xl border border-[#E5E7EB]">
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Full name"
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Message
                    </label>
                    <textarea
                      rows={3}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Ask about sarees, kurti sets, or Amazon product links..."
                      className="w-full p-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#FF9900]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider rounded-lg cursor-pointer shadow-sm"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          )}

          {/* POLICY / BLOG / ABOUT / DISCLAIMER */}
          {infoModal in POLICY_CONTENT && (
            <div className="space-y-4">
              {POLICY_CONTENT[infoModal as keyof typeof POLICY_CONTENT].sections.map((sec) => (
                <div
                  key={sec.heading}
                  className="bg-[#F8F7F3] p-4 rounded-xl border border-[#E5E7EB]"
                >
                  <h3 className="text-base font-extrabold text-[#071A33]">{sec.heading}</h3>
                  <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{sec.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
