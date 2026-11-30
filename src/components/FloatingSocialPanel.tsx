import React from 'react';
import { SOCIAL_LINKS } from '../data/storeConfig';
import { SocialIcon } from './SocialIcons';

const FLOATING_CHANNELS = [
  {
    ...SOCIAL_LINKS.instagram,
    bgClass: 'bg-gradient-to-tr from-[#F77737] via-[#E1306C] to-[#833AB4]',
    title: 'Follow MINAKSHI FASHION on Instagram',
  },
  {
    ...SOCIAL_LINKS.whatsapp,
    bgClass: 'bg-[#16A34A]',
    title: 'Join MINAKSHI FASHION WhatsApp Channel',
  },
  {
    ...SOCIAL_LINKS.telegram,
    bgClass: 'bg-[#229ED9]',
    title: 'Join MINAKSHI FASHION Telegram Channel',
  },
  {
    ...SOCIAL_LINKS.youtube,
    bgClass: 'bg-[#EF4444]',
    title: 'Watch MINAKSHI FASHION on YouTube',
  },
];

export const FloatingSocialPanel: React.FC = () => {
  return (
    <>
      {/* Desktop: Vertical right-side floating dock */}
      <aside
        aria-label="MINAKSHI FASHION Social Quick Links"
        className="hidden md:flex fixed right-3.5 top-1/2 -translate-y-1/2 z-30 flex-col gap-2 p-2 rounded-2xl bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#E5E7EB] shadow-[0_10px_28px_rgba(7,26,51,0.14)]"
      >
        {FLOATING_CHANNELS.map((ch) => (
          <a
            key={ch.id}
            href={ch.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ch.title}
            title={ch.title}
            className={`group relative w-9 h-9 rounded-xl ${ch.bgClass} text-[#FFFFFF] flex items-center justify-center shadow-sm hover:scale-110 ring-2 ring-transparent hover:ring-[#FF9900] transition-all`}
          >
            <SocialIcon platform={ch.id} className="w-4 h-4" />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute right-12 px-2.5 py-1 rounded-lg bg-[#071A33] text-[#FFFFFF] border border-[#FF9900]/40 text-[11px] font-bold whitespace-nowrap shadow-md">
              {ch.name}
            </span>
          </a>
        ))}
      </aside>

      {/* Mobile: Compact bottom-left pill bar clearing shopping cards and CTAs */}
      <aside
        aria-label="Mobile Social Quick Links"
        className="md:hidden fixed bottom-3 left-3 z-30 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#E5E7EB] shadow-lg"
      >
        {FLOATING_CHANNELS.slice(0, 3).map((ch) => (
          <a
            key={ch.id}
            href={ch.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ch.title}
            className={`w-8 h-8 rounded-full ${ch.bgClass} text-white flex items-center justify-center shadow-sm active:scale-95 transition-transform`}
          >
            <SocialIcon platform={ch.id} className="w-4 h-4" />
          </a>
        ))}
      </aside>
    </>
  );
};
