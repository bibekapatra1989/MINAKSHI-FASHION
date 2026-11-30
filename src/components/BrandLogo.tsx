import React from 'react';

interface BrandLogoProps {
  variant?: 'header' | 'mobile' | 'footer';
  theme?: 'light' | 'dark';
  showText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'header',
  theme = 'light',
  showText = true,
}) => {
  const iconBoxSize =
    variant === 'mobile'
      ? 'w-9 h-9 rounded-lg'
      : variant === 'footer'
      ? 'w-11 h-11 rounded-xl'
      : 'w-10 h-10 sm:w-11 sm:h-11 rounded-xl';

  const titleClasses =
    variant === 'mobile'
      ? 'text-sm font-extrabold tracking-wide uppercase leading-none'
      : variant === 'footer'
      ? 'text-xl font-extrabold tracking-wide uppercase leading-none'
      : 'text-base sm:text-xl font-extrabold tracking-wide uppercase leading-none';

  const taglineClasses =
    variant === 'mobile'
      ? 'text-[10px] font-semibold tracking-wide mt-1'
      : variant === 'footer'
      ? 'text-xs font-bold mt-1'
      : 'text-[11px] sm:text-xs font-semibold tracking-wide mt-1';

  const isDarkSurface = theme === 'dark';

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      {/* Custom MINAKSHI FASHION Orange Shopping Bag Logo Emblem */}
      <div
        className={`${iconBoxSize} ${
          isDarkSurface
            ? 'bg-[#FF9900] text-[#FFFFFF] ring-2 ring-[#FFB52E]/60'
            : 'bg-[#FF9900] text-[#FFFFFF] ring-1 ring-[#FFB52E]/50'
        } flex items-center justify-center shadow-[0_4px_14px_rgba(255,153,0,0.32)] shrink-0 group-hover:scale-105 transition-transform`}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-7 h-7 sm:w-8 sm:h-8"
          aria-hidden="true"
        >
          {/* Bag Handle */}
          <path
            d="M14.5 14V11.2C14.5 8.328 16.962 6 20 6C23.038 6 25.5 8.328 25.5 11.2V14"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Bag Body */}
          <path
            d="M8.75 13.5C8.75 12.672 9.422 12 10.25 12H29.75C30.578 12 31.25 12.672 31.25 13.5L32.65 31.4C32.78 32.89 31.6 34.2 30.1 34.2H9.9C8.4 34.2 7.22 32.89 7.35 31.4L8.75 13.5Z"
            fill="#FFFFFF"
          />
          {/* Handle Eyelets */}
          <circle cx="14.5" cy="15.5" r="1.25" fill="#071A33" />
          <circle cx="25.5" cy="15.5" r="1.25" fill="#071A33" />
          {/* Stylish MF Emblem inside Bag */}
          <path
            d="M13.5 27.5V19.6L16.8 24.4L20.1 19.6V27.5"
            stroke="#071A33"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M23.2 27.5V19.6H27.4M23.2 23.4H26.4"
            stroke="#FF8C00"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="text-left">
          <span
            className={`block ${titleClasses} ${
              isDarkSurface ? 'text-[#FFFFFF]' : 'text-[#172033]'
            }`}
          >
            MINAKSHI <span className={isDarkSurface ? 'text-[#FFB52E]' : 'text-[#FF9900]'}>FASHION</span>
          </span>
          <span
            className={`block ${taglineClasses} ${
              isDarkSurface ? 'text-[#FFB52E]' : 'text-[#FF8C00]'
            }`}
          >
            Shop Smart... Save More...
          </span>
        </div>
      )}
    </div>
  );
};
