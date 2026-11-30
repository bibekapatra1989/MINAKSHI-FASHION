import React, { useEffect, useState } from 'react';
import { VisualStyle } from '../types/shop';

interface ProductVisualProps {
  visual: VisualStyle;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
  showLabelOverlay?: boolean;
  fallbackSrcs?: string[];
}

const PRE_CONVERTED_IMAGES = new Set([
  'hero_navy_saree_deals_1795963402436',
  'hero_palace_sarees_banner_1795959512542',
  'saree_crimson_banarasi_1795959513570',
  'saree_emerald_paithani_1795959515575',
  'saree_marigold_kanjivaram_1795959513595',
  'saree_organza_rose_pink_1795961613687',
  'saree_plum_party_georgette_1795961613331',
  'saree_teal_bandhani_silk_1795961613834',
  'womens_bridal_lehenga_gown_1795960859167',
  'womens_burgundy_kurti_set_1795960858496',
  'womens_floral_western_dress_1795961614999',
  'womens_ivory_anarkali_set_1795959516051',
  'womens_plum_sharara_suit_1795961615202',
  'womens_rose_party_gown_1795961614440',
]);

function hasMultiFormatVariant(src: string): boolean {
  if (!src.startsWith('/src/assets/images/') || !src.endsWith('.jpg')) return false;
  const stem = src.slice('/src/assets/images/'.length, -'.jpg'.length);
  return PRE_CONVERTED_IMAGES.has(stem);
}

export function getAvifVariant(src: string): string | null {
  return hasMultiFormatVariant(src) ? src.replace(/\.jpg$/, '.avif') : null;
}

export function getWebpVariant(src: string): string | null {
  return hasMultiFormatVariant(src) ? src.replace(/\.jpg$/, '.webp') : null;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  visual,
  alt,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  showLabelOverlay = true,
  fallbackSrcs = [],
}) => {
  const [fallbackStep, setFallbackStep] = useState(0);
  const photoSrc = visual.kind === 'photo' ? visual.src : '';
  const fallbackKey = fallbackSrcs.join('|');

  useEffect(() => {
    setFallbackStep(0);
  }, [photoSrc, fallbackKey]);

  const candidateSrcs =
    visual.kind === 'photo'
      ? [visual.src, ...fallbackSrcs].filter(
          (src, idx, arr) => Boolean(src) && arr.indexOf(src) === idx
        )
      : [];
  const activeSrc = candidateSrcs[fallbackStep] ?? '';

  if (visual.kind === 'photo' && activeSrc) {
    const avifSrc = getAvifVariant(activeSrc);
    const webpSrc = getWebpVariant(activeSrc);
    return (
      <div className={`relative overflow-hidden bg-[#FFFFFF] ${className}`}>
        <picture className="block w-full h-full">
          {avifSrc && <source srcSet={avifSrc} type="image/avif" />}
          {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
          <img
            src={activeSrc}
            alt={alt}
            loading={loading}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFallbackStep((step) => step + 1)}
            style={
              fallbackStep === 0 && visual.objectPosition
                ? { objectPosition: visual.objectPosition }
                : undefined
            }
            className={`w-full h-full object-cover ${imgClassName}`}
          />
        </picture>
      </div>
    );
  }

  const primary = visual.kind === 'textile' ? visual.primaryColor : '#071A33';
  const secondary = visual.kind === 'textile' ? visual.secondaryColor : '#06152B';
  const zari = visual.kind === 'textile' ? visual.zariColor : '#FFB52E';
  const motif = visual.kind === 'textile' ? visual.motif : 'banarasi';
  const weaveLabel = visual.kind === 'textile' ? visual.weaveLabel : alt;
  const patternId = `loom-${motif}-${primary.replace('#', '')}-${zari.replace('#', '')}`;
  const isLifestyleStudio =
    motif === 'handbag' ||
    motif === 'nightwear' ||
    motif === 'beauty' ||
    motif === 'footwear' ||
    motif === 'jewellery' ||
    motif === 'kids' ||
    motif === 'baby' ||
    motif === 'toys';

  return (
    <div
      className={`relative overflow-hidden select-none flex flex-col justify-between ${className}`}
      style={{
        background: `linear-gradient(155deg, ${primary} 0%, ${secondary} 100%)`,
      }}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 12 H24 M12 0 V24" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="0.6" />
            {(motif === 'banarasi' || motif === 'paithani' || motif === 'lehenga' || motif === 'tissue') && (
              <path
                d="M12 5 L15 12 L12 19 L9 12 Z"
                fill="none"
                stroke={zari}
                strokeOpacity="0.32"
                strokeWidth="0.85"
              />
            )}
            {(motif === 'organza' || motif === 'gown' || motif === 'ruffle' || motif === 'beauty' || motif === 'jewellery') && (
              <circle cx="12" cy="12" r="3.8" fill="none" stroke={zari} strokeOpacity="0.3" strokeWidth="0.75" />
            )}
            {motif === 'bandhani' && (
              <g stroke={zari} strokeOpacity="0.38" fill="none" strokeWidth="0.8">
                <circle cx="12" cy="12" r="4.5" strokeDasharray="1.5 1.5" />
                <circle cx="12" cy="12" r="1.3" fill={zari} fillOpacity="0.45" />
              </g>
            )}
            {(motif === 'patola' || motif === 'cotton' || motif === 'kurti' || motif === 'western' || motif === 'handbag' || motif === 'nightwear' || motif === 'footwear' || motif === 'kids' || motif === 'baby' || motif === 'toys') && (
              <path
                d="M6 12 Q12 6 18 12 Q12 18 6 12 Z"
                fill="none"
                stroke={zari}
                strokeOpacity="0.24"
                strokeWidth="0.8"
              />
            )}
          </pattern>

          <linearGradient id={`${patternId}-sheen`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        <rect width="300" height="400" fill={`url(#${patternId})`} />
        <rect width="300" height="400" fill={`url(#${patternId}-sheen)`} />

        <path
          d="M22 378 V95 C22 52, 72 28, 150 28 C228 28, 278 52, 278 95 V378 Z"
          fill="none"
          stroke={zari}
          strokeOpacity="0.48"
          strokeWidth="1.2"
        />
        <path
          d="M30 370 V99 C30 62, 78 38, 150 38 C222 38, 270 62, 270 99 V370 Z"
          fill="none"
          stroke={zari}
          strokeOpacity="0.25"
          strokeWidth="0.7"
        />

        {motif === 'handbag' ? (
          <g transform="translate(150, 175)" stroke={zari} fill="none" strokeWidth="2.2">
            <path d="M-26 -24 C-26 -48, 26 -48, 26 -24" strokeOpacity="0.88" />
            <rect x="-48" y="-22" width="96" height="72" rx="12" fill={zari} fillOpacity="0.16" strokeOpacity="0.88" />
            <path d="M-48 4 L0 18 L48 4" strokeOpacity="0.7" />
            <circle cx="0" cy="18" r="5" fill={zari} fillOpacity="0.85" />
          </g>
        ) : motif === 'nightwear' ? (
          <g transform="translate(150, 175)" stroke={zari} fill="none" strokeWidth="2">
            <rect x="-46" y="-42" width="92" height="94" rx="12" fill={zari} fillOpacity="0.14" strokeOpacity="0.82" />
            <path d="M-22 -42 L0 -18 L22 -42" strokeOpacity="0.88" />
            <line x1="0" y1="-18" x2="0" y2="52" strokeOpacity="0.65" />
            <circle cx="0" cy="-2" r="2.5" fill={zari} fillOpacity="0.85" />
            <circle cx="0" cy="16" r="2.5" fill={zari} fillOpacity="0.85" />
            <circle cx="0" cy="34" r="2.5" fill={zari} fillOpacity="0.85" />
          </g>
        ) : motif === 'beauty' ? (
          <g transform="translate(150, 175)" stroke={zari} fill="none" strokeWidth="2">
            <rect x="-42" y="-12" width="32" height="58" rx="4" fill={zari} fillOpacity="0.18" />
            <path d="M-36 -12 V-44 L-16 -54 V-12" fill={zari} fillOpacity="0.32" />
            <circle cx="24" cy="18" r="28" fill={zari} fillOpacity="0.14" />
            <circle cx="24" cy="18" r="18" strokeOpacity="0.6" strokeDasharray="3 3" />
          </g>
        ) : motif === 'footwear' ? (
          <g transform="translate(150, 175)" stroke={zari} fill="none" strokeWidth="2.2">
            <path d="M-54 22 C-20 22, -6 -10, 14 -24 L42 -10 C22 14, 34 26, 56 26 L56 36 L-54 36 Z" fill={zari} fillOpacity="0.18" />
            <rect x="-50" y="36" width="14" height="16" rx="2" fill={zari} fillOpacity="0.3" />
          </g>
        ) : motif === 'jewellery' ? (
          <g transform="translate(150, 175)" stroke={zari} fill="none" strokeWidth="2">
            <path d="M-42 -36 C-34 10, 34 10, 42 -36" strokeOpacity="0.85" />
            <circle cx="0" cy="2" r="10" fill={zari} fillOpacity="0.28" />
            <circle cx="-22" cy="-5" r="5" fill={zari} fillOpacity="0.22" />
            <circle cx="22" cy="-5" r="5" fill={zari} fillOpacity="0.22" />
            <path d="M-12 28 H12 L18 52 H-18 Z" fill={zari} fillOpacity="0.22" />
          </g>
        ) : motif === 'kids' || motif === 'baby' ? (
          <g transform="translate(150, 175)" stroke={zari} fill="none" strokeWidth="2">
            <path d="M-24 -44 L-48 -24 L-36 -10 L-24 -18 V44 H24 V-18 L36 -10 L48 -24 L24 -44 C14 -34, -14 -34, -24 -44 Z" fill={zari} fillOpacity="0.16" />
            <circle cx="0" cy="0" r="8" fill={zari} fillOpacity="0.35" />
          </g>
        ) : motif === 'toys' ? (
          <g transform="translate(150, 175)" stroke={zari} fill="none" strokeWidth="2">
            <rect x="-42" y="-8" width="38" height="38" rx="6" fill={zari} fillOpacity="0.22" />
            <rect x="4" y="-8" width="38" height="38" rx="6" fill={zari} fillOpacity="0.16" />
            <polygon points="0,-52 24,-14 -24,-14" fill={zari} fillOpacity="0.28" />
          </g>
        ) : (
          <>
            <path
              d="M40 0 C65 130, 50 260, 85 400 L145 400 C115 260, 125 130, 100 0 Z"
              fill="#FFFFFF"
              fillOpacity="0.08"
            />
            <path
              d="M185 0 C170 150, 210 270, 240 400 L275 400 C248 270, 218 150, 232 0 Z"
              fill="#000000"
              fillOpacity="0.1"
            />
            <g transform="translate(150, 175)" stroke={zari} fill="none">
              <circle r="48" strokeOpacity="0.46" strokeWidth="1.2" />
              <circle r="36" strokeOpacity="0.32" strokeWidth="0.8" strokeDasharray="3 3" />
              <path
                d="M0 -30 C10 -14, 24 -10, 30 0 C24 10, 10 14, 0 30 C-10 14, -24 10, -30 0 C-24 -10, -10 -14, 0 -30 Z"
                strokeOpacity="0.68"
                strokeWidth="1.2"
                fill={zari}
                fillOpacity="0.14"
              />
              <circle r="6" fill={zari} fillOpacity="0.55" stroke="none" />
            </g>
          </>
        )}

        {!isLifestyleStudio && (
          <>
            <rect x="0" y="328" width="300" height="4" fill={zari} fillOpacity="0.6" />
            <rect x="0" y="336" width="300" height="22" fill={zari} fillOpacity="0.2" />
            <path
              d="M0 347 L15 338 L30 347 L45 338 L60 347 L75 338 L90 347 L105 338 L120 347 L135 338 L150 347 L165 338 L180 347 L195 338 L210 347 L225 338 L240 347 L255 338 L270 347 L285 338 L300 347"
              fill="none"
              stroke={zari}
              strokeOpacity="0.68"
              strokeWidth="1.15"
            />
            <rect x="0" y="362" width="300" height="2" fill={zari} fillOpacity="0.48" />
          </>
        )}
      </svg>

      {showLabelOverlay && (
        <div className="relative z-10 mt-auto p-3.5 text-center bg-gradient-to-t from-[#071A33]/90 via-[#071A33]/50 to-transparent">
          <p className="text-[10px] tracking-[0.18em] uppercase text-[#FFB52E] font-bold">
            MINAKSHI FASHION
          </p>
          <p className="text-sm font-semibold text-[#FFFFFF] mt-0.5 leading-snug line-clamp-1">
            {weaveLabel}
          </p>
        </div>
      )}
    </div>
  );
};
