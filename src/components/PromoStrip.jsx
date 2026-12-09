import React from 'react';
import { X } from 'lucide-react';
import { PROMO_STRIP_MESSAGES } from '../data/dealsData.js';

function StripMessageSequence({ prefix }) {
  // Repeat sequence 3x per half so half width exceeds ultra-wide viewports (zero seams/jumps)
  const cycles = [0, 1, 2];

  return (
    <div className="flex items-center shrink-0">
      {cycles.map((cycleIdx) =>
        PROMO_STRIP_MESSAGES.map((message, msgIdx) => (
          <span
            key={`${prefix}-${cycleIdx}-${msgIdx}`}
            className="inline-flex items-center gap-3 sm:gap-4 px-3 sm:px-4 whitespace-nowrap text-[11px] sm:text-xs font-semibold tracking-[0.06em] text-[#18080B]"
          >
            <span className={msgIdx % 2 === 0 ? 'text-[#0B0708] font-bold' : 'text-[#18080B]'}>
              {message}
            </span>
            <span
              aria-hidden="true"
              className="text-[9px] text-[#18080B]/55 select-none"
            >
              ✦
            </span>
          </span>
        ))
      )}
    </div>
  );
}

export default function PromoStrip({
  onNavigateToDeals,
  onPrefetchDeals,
  onDismiss,
  currentView = 'landing',
}) {
  const handleClick = (e) => {
    if (onNavigateToDeals) {
      e.preventDefault();
      onNavigateToDeals();
    }
  };

  return (
    <div
      className="w-full h-8 sm:h-[34px] bg-[#F5C369] border-b border-[#18080B]/20 relative overflow-hidden select-none flex items-center"
      role="region"
      aria-label="Promotional Deals Announcement"
    >
      {/* Subtle top highlight */}
      <div
        className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#FCE1A6] to-transparent z-20"
        aria-hidden="true"
      />

      <a
        href="/deals"
        onClick={handleClick}
        onMouseEnter={onPrefetchDeals}
        onFocus={onPrefetchDeals}
        aria-label={
          currentView === 'deals'
            ? 'Viewing Pearl Oasis Deals and Offers'
            : 'Explore Pearl Oasis Special Deals and Exclusive Food Combos'
        }
        className="group/promo relative flex-1 min-w-0 flex items-center h-full overflow-hidden cursor-pointer transition-colors duration-200 hover:bg-[#FCE1A6]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#18080B]"
      >
        {/* Continuous GPU-composited right-to-left scrolling marquee (pauses on hover/focus) */}
        <div className="promo-strip-track items-center h-full">
          <StripMessageSequence prefix="a" />
          <div className="promo-strip-duplicate flex items-center shrink-0" aria-hidden="true">
            <StripMessageSequence prefix="b" />
          </div>
        </div>

        {/* Edge fade masks */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-12 bg-gradient-to-r from-[#F5C369] to-transparent z-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-12 bg-gradient-to-l from-[#F5C369] to-transparent z-10"
          aria-hidden="true"
        />
      </a>

      {/* Dismiss Button */}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss promotional announcement"
        className="relative z-20 shrink-0 h-full inline-flex items-center gap-1 px-2.5 sm:px-4 bg-[#F5C369] hover:bg-[#FCE1A6]/75 text-[11px] font-bold uppercase tracking-[0.12em] text-[#18080B] hover:text-[#0B0708] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#18080B]"
      >
        <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Dismiss</span>
      </button>
    </div>
  );
}
