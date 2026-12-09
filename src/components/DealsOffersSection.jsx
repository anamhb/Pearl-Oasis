import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Clock, UtensilsCrossed } from 'lucide-react';
import { DEAL_OF_THE_WEEK } from '../data/dealsData.js';

function SavingsGoldBadge({ topLabel, valueLabel }) {
  return (
    <div
      className="relative z-10 inline-flex items-center justify-center w-[92px] h-[92px] sm:w-[108px] sm:h-[108px] shrink-0 select-none drop-shadow-[0_10px_24px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
      aria-label={`${topLabel} ${valueLabel}`}
    >
      {/* Textured Gold Starburst Seal matching promotional badge aesthetic */}
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="deal-seal-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCE1A6" />
            <stop offset="48%" stopColor="#F5C369" />
            <stop offset="100%" stopColor="#C18F3E" />
          </linearGradient>
        </defs>
        <path
          d="M60 4 L68 12 L79 7 L84 17 L96 16 L97 27 L108 30 L105 42 L114 49 L107 59 L114 70 L105 78 L108 89 L97 93 L95 104 L84 103 L78 113 L68 108 L60 116 L52 108 L42 113 L36 103 L25 104 L23 93 L12 89 L15 78 L6 70 L13 59 L6 49 L15 42 L12 30 L23 27 L24 16 L36 17 L41 7 L52 12 Z"
          fill="url(#deal-seal-gold)"
          stroke="#FCE1A6"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative flex flex-col items-center justify-center text-center text-[#0B0708] leading-none -rotate-3">
        <span className="font-sans text-xs sm:text-sm font-bold tracking-tight">
          {topLabel}
        </span>
        <span className="font-sans text-2xl sm:text-[28px] font-extrabold tracking-tight tabular-nums mt-0.5">
          {valueLabel}
        </span>
      </div>
    </div>
  );
}

export default function DealsOffersSection({
  deal = DEAL_OF_THE_WEEK,
  onAddToTray,
  onOpenTray,
  onNavigateToFullMenu,
  onPrefetchFullMenu,
}) {
  const [isAdded, setIsAdded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleGrabDeal = async () => {
    if (onAddToTray) {
      await onAddToTray({
        id: deal.menuItemId,
        name: deal.menuMatchName,
        category: deal.category,
        variation: deal.variation,
        portion: deal.portion,
        price: deal.dealPrice,
      });
    }

    setIsAdded(true);
    if (onOpenTray) {
      onOpenTray();
    }

    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setIsAdded(false);
    }, 1800);
  };

  const handleExploreCategory = () => {
    if (onNavigateToFullMenu) {
      onNavigateToFullMenu(deal.menuCategoryId || 'karahi');
    }
  };

  return (
    <section
      id="deals"
      aria-labelledby="deals-heading"
      className="relative py-14 sm:py-20 lg:py-24 bg-[#0B0708] overflow-hidden border-b border-[#C9A45C]/20"
    >
      {/* Subtle burgundy & warm gold ambient glow behind banner */}
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,18,25,0.34)_0%,rgba(11,7,8,1)_72%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 z-10">
        {/* Single Wide Dark Promotional Banner */}
        <article className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0A0506] border border-[#C9A45C]/55 hover:border-[#F5C369]/85 shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_28px_rgba(201,164,92,0.08)] transition-colors duration-300">
          {/* Subtle gold border shimmer highlights */}
          <div
            className="pointer-events-none absolute top-0 left-1/4 right-1/6 h-[1px] bg-gradient-to-r from-transparent via-[#FCE1A6]/80 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute bottom-0 left-1/3 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-[#F5C369]/80 to-transparent"
            aria-hidden="true"
          />

          {/* Subtle warm radial glow behind the left headline */}
          <div
            className="pointer-events-none absolute -top-12 -left-12 w-72 h-72 bg-[radial-gradient(circle,rgba(201,164,92,0.12)_0%,transparent_70%)]"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Side: Badge, Heading, Copy, Price & Gold CTA */}
            <div className="lg:col-span-6 relative z-10 px-6 py-8 sm:px-10 sm:py-11 lg:px-12 lg:py-12 flex flex-col justify-center items-start gap-4 sm:gap-5">
              {/* Limited Time Offer Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#C9A45C]/70 bg-[#16080B]/85 text-[#F5C369] text-xs font-medium tracking-wide">
                <Clock className="w-3.5 h-3.5 shrink-0 text-[#F5C369]" aria-hidden="true" />
                <span>{deal.badge}</span>
              </div>

              {/* Prominent Deal of the Week Heading */}
              <h2
                id="deals-heading"
                className="font-serif-heading text-[34px] sm:text-5xl lg:text-[52px] font-medium leading-[1.06] tracking-tight text-balance"
              >
                <span className="bg-gradient-to-b from-[#FCE1A6] via-[#F5C369] to-[#B8893A] bg-clip-text text-transparent font-semibold">
                  {deal.headingAccent}
                </span>{' '}
                <span className="text-[#F8F3E8] font-normal">
                  {deal.headingRest}
                </span>
              </h2>

              {/* Short Verified Offer Description */}
              <p className="font-sans text-sm sm:text-base text-[#D8C5B8] font-light leading-relaxed max-w-md">
                {deal.description}
              </p>

              {/* Thin Gold Hairline Divider */}
              <div
                className="w-20 h-[1px] bg-gradient-to-r from-[#F5C369] via-[#C9A45C]/60 to-transparent"
                aria-hidden="true"
              />

              {/* Pricing Row: Strikethrough Compare Price + Gold Deal Price */}
              <div className="flex items-baseline flex-wrap gap-3.5 sm:gap-4 pt-0.5">
                <span
                  className="font-serif-heading text-lg sm:text-xl text-[#D8C5B8]/65 line-through decoration-[#D8C5B8]/65 tabular-nums whitespace-nowrap"
                  aria-label={`Regular two-half price ${deal.formattedOriginalPrice}`}
                >
                  {deal.formattedOriginalPrice}
                </span>
                <span
                  className="font-serif-heading text-3xl sm:text-4xl lg:text-[42px] font-semibold bg-gradient-to-b from-[#FCE1A6] via-[#F5C369] to-[#C99B48] bg-clip-text text-transparent leading-none tabular-nums whitespace-nowrap"
                  aria-label={`Deal price ${deal.formattedDealPrice}`}
                >
                  {deal.formattedDealPrice}
                </span>
              </div>

              {/* Gold CTA + Optional Category Link */}
              <div className="pt-1 flex flex-wrap items-center gap-3 sm:gap-5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleGrabDeal}
                  className={`group/cta min-h-[46px] inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer motion-safe:active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE1A6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0506] ${
                    isAdded
                      ? 'bg-[#240C11] text-[#F5C369] border border-[#F5C369]'
                      : 'bg-gradient-to-r from-[#C9A45C] via-[#E8CC8B] to-[#F5C369] hover:brightness-110 text-[#0B0708] shadow-[0_8px_26px_rgba(245,195,105,0.28)] hover:shadow-[0_12px_32px_rgba(245,195,105,0.44)]'
                  }`}
                  aria-label={`Grab This Deal: Add ${deal.dishTitle} (${deal.formattedDealPrice}) to Order Tray`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{deal.addedLabel}</span>
                    </>
                  ) : (
                    <>
                      <span>{deal.ctaLabel}</span>
                      <ArrowRight
                        className="w-4 h-4 shrink-0 transition-transform duration-200 motion-safe:group-hover/cta:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>

                {onNavigateToFullMenu && (
                  <button
                    type="button"
                    onMouseEnter={onPrefetchFullMenu}
                    onFocus={onPrefetchFullMenu}
                    onClick={handleExploreCategory}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm font-medium text-[#D8C5B8] hover:text-[#F5C369] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369] rounded-lg group/link"
                  >
                    <span>{deal.secondaryCtaLabel}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 motion-safe:group-hover/link:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Right Side: Blended Appetizing Food Photography + Gold Discount Seal */}
            <div className="lg:col-span-6 relative min-h-[250px] sm:min-h-[320px] lg:min-h-[380px] flex items-end justify-end overflow-hidden bg-[#0A0506]">
              {!imageError && deal.image ? (
                <img
                  src={deal.image}
                  alt={deal.alt}
                  width={deal.width}
                  height={deal.height}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 p-6 bg-[radial-gradient(circle_at_center,rgba(56,16,23,0.85)_0%,rgba(10,5,6,1)_100%)] text-center">
                  <UtensilsCrossed className="w-10 h-10 text-[#C9A45C]/65" aria-hidden="true" />
                  <span className="font-serif-heading text-xl text-[#F8F3E8]">{deal.dishTitle}</span>
                </div>
              )}

              {/* Directional Dark Blending Gradients so food image melts cleanly into banner */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0506] via-[#0A0506]/25 via-30% to-transparent lg:hidden"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none hidden lg:block absolute inset-0 bg-gradient-to-r from-[#0A0506] via-[#0A0506]/45 via-25% to-transparent"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,transparent_48%,rgba(10,5,6,0.82)_100%)]"
                aria-hidden="true"
              />

              {/* Discount Seal Badge */}
              <div className="p-4 sm:p-6 lg:p-7">
                <SavingsGoldBadge
                  topLabel={deal.savingsBadgeTop}
                  valueLabel={deal.savingsBadgeValue}
                />
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
