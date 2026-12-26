import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  createFestiveBurst,
  getHolidayMessage,
  launchChristmasNewYearCelebration,
} from '../lib/festiveFx';

interface FestiveChristmasNewYearProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  ambientMotionEnabled?: boolean;
}

export const FestiveChristmasNewYear: React.FC<FestiveChristmasNewYearProps> = ({
  className = '',
  size = 'md',
  ambientMotionEnabled = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const celebrateTimerRef = useRef<number | null>(null);
  const greetingTimerRef = useRef<number | null>(null);

  const holiday = getHolidayMessage();

  const sizeMap = {
    sm: { box: 'w-9 h-9', svg: 34 },
    md: { box: 'w-11 h-11', svg: 42 },
    lg: { box: 'w-14 h-14', svg: 54 },
  };
  const currentSize = sizeMap[size];

  useEffect(() => {
    return () => {
      if (celebrateTimerRef.current !== null) window.clearTimeout(celebrateTimerRef.current);
      if (greetingTimerRef.current !== null) window.clearTimeout(greetingTimerRef.current);
    };
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height * 0.25; // Star topper

    createFestiveBurst(originX, originY, {
      count: 28,
      colors: ['#FBBF24', '#FDE68A', '#10B981', '#E11D48', '#F8FAFC'],
      sound: false,
    });

    launchChristmasNewYearCelebration();

    setIsCelebrating(true);
    setShowGreeting(true);

    if (celebrateTimerRef.current !== null) window.clearTimeout(celebrateTimerRef.current);
    if (greetingTimerRef.current !== null) window.clearTimeout(greetingTimerRef.current);

    celebrateTimerRef.current = window.setTimeout(() => setIsCelebrating(false), 900);
    greetingTimerRef.current = window.setTimeout(() => setShowGreeting(false), 3600);
  };

  const pineGradId = `pine-grad-${uid}`;
  const starGradId = `star-grad-${uid}`;
  const giftGradId = `gift-grad-${uid}`;
  const pauseClass = ambientMotionEnabled ? '' : 'festive-motion-paused';

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Portal-mounted viewport-centered holiday greeting pill (escapes parent stacking contexts) */}
      {showGreeting &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-x-0 bottom-24 sm:bottom-auto sm:top-[4.75rem] flex justify-center px-4 pointer-events-none z-[10000]">
            <div
              role="status"
              aria-live="polite"
              className="max-w-full whitespace-nowrap px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-700 via-teal-700 to-rose-700 text-white font-semibold text-xs shadow-xl shadow-emerald-900/30 animate-badge-pop flex items-center gap-1.5 border border-amber-200/60"
            >
              <span aria-hidden="true">{holiday.emoji}</span>
              <span>{holiday.label}</span>
              <span aria-hidden="true">✨</span>
            </div>
          </div>,
          document.body
        )}

      <button
        type="button"
        onClick={handleClick}
        title={`Tap for ${holiday.shortLabel} snow & New Year starlight ✨`}
        aria-label={`Christmas and New Year celebration - Tap for snowfall and starlight (${holiday.label})`}
        className={`relative ${currentSize.box} rounded-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F3] dark:focus-visible:ring-offset-slate-900 group select-none ${pauseClass}`}
      >
        {/* Subtle winter evergreen & champagne halo */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-full blur-md transition-all duration-300 ${
            isCelebrating
              ? 'scale-150 bg-amber-300/55 dark:bg-amber-300/35'
              : 'bg-emerald-400/20 dark:bg-amber-300/15 group-hover:scale-125'
          }`}
        />

        {/* Handcrafted Vector Snow-Dusted Christmas Tree & Gift */}
        <svg
          width={currentSize.svg}
          height={currentSize.svg}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="overflow-visible relative z-10 drop-shadow-sm"
        >
          <defs>
            <linearGradient id={pineGradId} x1="32" y1="14" x2="32" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#10B981" />
              <stop offset="0.55" stopColor="#047857" />
              <stop offset="1" stopColor="#064E3B" />
            </linearGradient>
            <linearGradient id={starGradId} x1="32" y1="4" x2="32" y2="17" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FEF9C3" />
              <stop offset="0.55" stopColor="#FBBF24" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id={giftGradId} x1="15" y1="48" x2="25" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F43F5E" />
              <stop offset="1" stopColor="#BE123C" />
            </linearGradient>
          </defs>

          {/* Soft snow mound base */}
          <ellipse cx="32" cy="56.5" rx="20" ry="3.6" fill="#E2E8F0" opacity="0.85" />
          <ellipse cx="32" cy="55.8" rx="15" ry="2.2" fill="#FFFFFF" opacity="0.92" />

          {/* Wooden tree trunk */}
          <rect x="28.5" y="48" width="7" height="8" rx="1.5" fill="#78350F" />

          {/* Bottom Pine Tier */}
          <path
            d="M32 29L12 49.5H52L32 29Z"
            fill={`url(#${pineGradId})`}
            stroke="#064E3B"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
          {/* Middle Pine Tier */}
          <path
            d="M32 20L16 37.5H48L32 20Z"
            fill={`url(#${pineGradId})`}
            stroke="#064E3B"
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
          {/* Top Pine Tier */}
          <path
            d="M32 13L21 26.5H43L32 13Z"
            fill={`url(#${pineGradId})`}
            stroke="#064E3B"
            strokeWidth="0.5"
            strokeLinejoin="round"
          />

          {/* Delicate snow-dusted bough tips */}
          <path d="M21 26.5Q26 24.8 31 26.2Q37 24.6 43 26.5" stroke="#F8FAFC" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
          <path d="M16.5 37.5Q24 35.6 32 37.2Q40 35.5 47.5 37.5" stroke="#F8FAFC" strokeWidth="1.7" strokeLinecap="round" opacity="0.9" />

          {/* Champagne gold draped tinsel garlands */}
          <path d="M24 23.5Q32 27 39.5 22.8" stroke="#FDE68A" strokeWidth="1.15" strokeLinecap="round" opacity="0.88" />
          <path d="M20 33.8Q32 39.2 44.5 33.2" stroke="#FDE68A" strokeWidth="1.25" strokeLinecap="round" opacity="0.88" />
          <path d="M16 44.8Q32 51.2 48.5 44.5" stroke="#FDE68A" strokeWidth="1.35" strokeLinecap="round" opacity="0.85" />

          {/* Staggered twinkling ornaments (gentle slow opacity breath, WCAG-safe) */}
          <circle cx="28" cy="24.5" r="1.9" fill="#F43F5E" className="animate-fairy-twinkle" />
          <circle cx="36" cy="23.5" r="1.7" fill="#FBBF24" className="animate-fairy-twinkle-delayed" />
          <circle cx="24" cy="35" r="2.1" fill="#38BDF8" className="animate-fairy-twinkle-delayed" />
          <circle cx="33" cy="36.2" r="2.2" fill="#F43F5E" className="animate-fairy-twinkle-slow" />
          <circle cx="40.5" cy="34.5" r="1.8" fill="#FDE68A" className="animate-fairy-twinkle" />
          <circle cx="21" cy="46.2" r="2.2" fill="#FBBF24" className="animate-fairy-twinkle-slow" />
          <circle cx="30" cy="47.2" r="2.1" fill="#E0F2FE" className="animate-fairy-twinkle" />
          <circle cx="39" cy="46.8" r="2.2" fill="#F43F5E" className="animate-fairy-twinkle-delayed" />
          <circle cx="45" cy="45.2" r="1.7" fill="#FDE68A" className="animate-fairy-twinkle-slow" />

          {/* Tiny crimson & gold gift box */}
          <g>
            <rect x="14.5" y="48.5" width="9.5" height="8" rx="1.4" fill={`url(#${giftGradId})`} />
            <rect x="18.3" y="48.5" width="1.9" height="8" fill="#FDE68A" />
            <rect x="14.5" y="51.6" width="9.5" height="1.7" fill="#FDE68A" />
            <path d="M19.25 48.5C17.6 46.2 15.8 47.4 17.8 48.5" stroke="#FDE68A" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            <path d="M19.25 48.5C20.9 46.2 22.7 47.4 20.7 48.5" stroke="#FDE68A" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          </g>

          {/* Golden Star Topper */}
          <g className="animate-star-glow">
            <path
              d="M32 3.2L34.15 8.1L39.4 8.6L35.45 12.1L36.6 17.2L32 14.5L27.4 17.2L28.55 12.1L24.6 8.6L29.85 8.1L32 3.2Z"
              fill={`url(#${starGradId})`}
              stroke="#B45309"
              strokeWidth="0.45"
              strokeLinejoin="round"
            />
          </g>

          {/* Soft flanking winter sparkles */}
          <path d="M14 16L14.8 18.2L17 19L14.8 19.8L14 22L13.2 19.8L11 19L13.2 18.2L14 16Z" fill="#BAE6FD" className="animate-fairy-twinkle-slow" />
          <path d="M51 22L51.7 23.9L53.6 24.6L51.7 25.3L51 27.2L50.3 25.3L48.4 24.6L50.3 23.9L51 22Z" fill="#FDE68A" className="animate-fairy-twinkle-delayed" />
        </svg>
      </button>
    </div>
  );
};

export default FestiveChristmasNewYear;
