import React from 'react';
import { ExternalLink } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  AFFILIATE_DISCLOSURE_SHORT,
  AMAZON_ASSOCIATES_TAG,
  AMAZON_INFLUENCER_ID,
  AMAZON_INFLUENCER_STOREFRONT_URL,
  MARKETPLACE_LINKS,
  SOCIAL_CHANNEL_LIST,
  STORE_CONFIG,
} from '../data/storeConfig';
import { BrandLogo } from './BrandLogo';
import { SocialIcon } from './SocialIcons';

export const Footer: React.FC = () => {
  const { navigateToHome, navigateToCatalog, navigateToAdmin, setInfoModal } = useStore();

  return (
    <footer className="bg-[#071A33] text-[#FFFFFF] border-t-4 border-[#FF9900] pb-16 md:pb-0">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9">
          {/* Column 1: MINAKSHI FASHION Brand, Tagline & Affiliate Disclosure */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={navigateToHome}
              className="flex items-center text-left group cursor-pointer"
            >
              <BrandLogo variant="footer" theme="dark" />
            </button>

            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed max-w-sm">
              {STORE_CONFIG.subtitle}. Exclusively curated for Indian women’s sarees, silk drapes,
              designer kurtis, dresses, and accessories.
            </p>

            {/* Social Media Icons */}
            <div className="flex items-center flex-wrap gap-2 pt-1">
              {SOCIAL_CHANNEL_LIST.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`MINAKSHI FASHION on ${ch.name}`}
                  title={ch.name}
                  className="w-9 h-9 rounded-lg bg-[#06152B] hover:bg-[#FF9900] text-[#FFB52E] hover:text-[#FFFFFF] border border-[#1E3A5F] hover:border-[#FF9900] flex items-center justify-center transition-colors"
                >
                  <SocialIcon platform={ch.id} className="w-4 h-4" />
                </a>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-[#06152B] border border-[#1E3A5F] text-xs leading-relaxed">
              <p className="font-extrabold text-[#FFB52E] mb-1">Amazon Associates Disclosure</p>
              <p className="text-[#E2E8F0]">{AFFILIATE_DISCLOSURE_SHORT}</p>
              <p className="mt-1 text-[11px] text-[#94A3B8]">
                Tracking ID: {AMAZON_ASSOCIATES_TAG} · Storefront: {AMAZON_INFLUENCER_ID}
              </p>
              <a
                href={AMAZON_INFLUENCER_STOREFRONT_URL}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#FFB52E] hover:text-[#FFFFFF] hover:underline"
              >
                <span>Open Official Amazon Storefront</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-extrabold tracking-[0.16em] uppercase text-[#FFB52E] mb-4">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Sarees', preset: { department: 'sarees' as const } },
                {
                  label: 'Silk Sarees',
                  preset: { department: 'sarees' as const, category: 'Kanjivaram Silk Sarees' },
                },
                {
                  label: 'Designer Sarees',
                  preset: { department: 'sarees' as const, category: 'Designer Silk Sarees' },
                },
                {
                  label: 'Ladies Kurtis',
                  preset: { department: 'women' as const, category: 'Designer Kurtis' },
                },
                { label: 'Party Wear', preset: { collectionTag: 'party-wear' as const } },
                {
                  label: 'Ethnic Wear',
                  preset: { department: 'women' as const, collectionTag: 'womens-ethnic' as const },
                },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => navigateToCatalog(item.preset)}
                    className="text-[#CBD5E1] hover:text-[#FFB52E] font-medium transition-colors text-left cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Information */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-extrabold tracking-[0.16em] uppercase text-[#FFB52E] mb-4">
              Information
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'About Us', modal: 'about' as const },
                { label: 'Contact Us', modal: 'contact' as const },
                { label: 'Privacy Policy', modal: 'privacy' as const },
                { label: 'Disclaimer', modal: 'disclaimer' as const },
                { label: 'Affiliate Disclosure', modal: 'disclosure' as const },
                { label: 'Terms & Conditions', modal: 'terms' as const },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => setInfoModal(item.modal)}
                    className="text-[#CBD5E1] hover:text-[#FFB52E] font-medium transition-colors text-left cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={navigateToAdmin}
                  className="text-[#FFB52E] hover:text-[#FFFFFF] font-bold transition-colors text-left cursor-pointer"
                >
                  Admin Catalog Manager
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Social Media */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-extrabold tracking-[0.16em] uppercase text-[#FFB52E] mb-4">
              Social Media
            </h3>
            <ul className="space-y-2.5 text-sm">
              {SOCIAL_CHANNEL_LIST.map((ch) => (
                <li key={ch.id}>
                  <a
                    href={ch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#CBD5E1] hover:text-[#FFB52E] font-medium transition-colors"
                  >
                    <SocialIcon platform={ch.id} className="w-4 h-4 text-[#FF9900]" />
                    <span>{ch.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Amazon Storefront */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-extrabold tracking-[0.16em] uppercase text-[#FFB52E] mb-4">
              Amazon Shopping
            </h3>
            <ul className="space-y-2.5 text-sm">
              {MARKETPLACE_LINKS.map((mp) => (
                <li key={mp.id}>
                  <a
                    href={mp.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow sponsored"
                    className="inline-flex items-center gap-1.5 text-[#FFFFFF] hover:text-[#FFB52E] font-bold transition-colors"
                  >
                    <span>{mp.label} Storefront</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#FF9900]" />
                  </a>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setInfoModal('blog')}
              className="mt-5 px-4 py-2 rounded-lg bg-[#FF9900] hover:bg-[#FF8C00] text-[#FFFFFF] text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              Read Fashion Blog
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Deep Navy Copyright Bar */}
      <div className="bg-[#06152B] border-t border-[#13294B] text-[#CBD5E1]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="font-bold text-[#FFFFFF]">&copy; 2026 MINAKSHI FASHION. All Rights Reserved.</p>
          <p className="text-[11px] text-[#CBD5E1]">{AFFILIATE_DISCLOSURE_SHORT}</p>
        </div>
      </div>
    </footer>
  );
};
