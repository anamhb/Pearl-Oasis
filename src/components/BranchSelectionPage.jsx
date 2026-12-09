import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  UtensilsCrossed,
} from 'lucide-react';
import { BRANCHES } from '../data/branchesData.js';
import royalCrestImg from '../assets/images/opt/royal-crest-logo.webp?inline';

const SLIDESHOW_INTERVAL_MS = 4200;

export default function BranchSelectionPage({
  branches = BRANCHES,
  selectedBranchId = null,
  onSelectBranch,
  onBranchIntent,
  whatsappUrl,
}) {
  const initialIndex = selectedBranchId
    ? Math.max(
        0,
        branches.findIndex((branch) => branch.id === selectedBranchId)
      )
    : 0;

  const [activeSlideIndex, setActiveSlideIndex] = useState(initialIndex);
  const [isPaused, setIsPaused] = useState(false);
  const [imageErrors, setImageErrors] = useState({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Pre-warm remaining branch slide WebP assets seamlessly after first paint
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const timerId = window.setTimeout(() => {
      branches.forEach((branch, index) => {
        if (index === initialIndex) return;
        const img = new window.Image();
        img.decoding = 'async';
        img.src = branch.imageWebp || branch.image;
      });
    }, 250);
    return () => window.clearTimeout(timerId);
  }, [branches, initialIndex]);

  // Automatic slideshow rotation across all three branch photographs
  useEffect(() => {
    if (isPaused || prefersReducedMotion || branches.length <= 1) return undefined;
    const intervalId = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % branches.length);
    }, SLIDESHOW_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [isPaused, prefersReducedMotion, branches.length]);

  const handlePrevSlide = useCallback(() => {
    setActiveSlideIndex((prev) => (prev - 1 + branches.length) % branches.length);
  }, [branches.length]);

  const handleNextSlide = useCallback(() => {
    setActiveSlideIndex((prev) => (prev + 1) % branches.length);
  }, [branches.length]);

  const handleBranchHover = (index) => {
    setIsPaused(true);
    setActiveSlideIndex(index);
    if (onBranchIntent) {
      onBranchIntent();
    }
  };

  const handleBranchBlur = () => {
    setIsPaused(false);
  };

  const activeBranch = branches[activeSlideIndex] || branches[0];

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0B0708] text-[#F8F3E8] flex flex-col lg:grid lg:grid-cols-12 font-sans selection:bg-[#C02636] selection:text-[#F8F3E8]">
      {/* Left Side: Warm Food Greeting, Subtitle & Three Branch Buttons */}
      <section
        aria-labelledby="branch-welcome-heading"
        className="shrink-0 lg:col-span-6 lg:h-full lg:min-h-0 relative flex flex-col justify-center lg:justify-between px-4 py-3.5 sm:px-10 sm:py-6 lg:px-14 lg:py-8 bg-gradient-to-br from-[#0B0708] via-[#120608] to-[#18080B] overflow-hidden"
      >
        {/* Subtle burgundy & gold ambient glow */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 bg-[radial-gradient(circle,rgba(138,24,38,0.22)_0%,transparent_70%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-0 w-80 h-80 bg-[radial-gradient(circle,rgba(201,164,92,0.08)_0%,transparent_70%)]"
          aria-hidden="true"
        />

        {/* Top Spacer on Desktop for Balanced Vertical Centering */}
        <div className="hidden lg:block h-2 shrink-0" aria-hidden="true" />

        {/* Centered Welcome & Branch Selection Stack */}
        <main className="relative z-10 w-full max-w-[468px] mx-auto flex flex-col items-center text-center">
          {/* Centered Royal Golden Crest */}
          <div className="mb-2 sm:mb-4 lg:mb-5">
            <img
              src={royalCrestImg}
              alt="Pearl Oasis Crest"
              width={72}
              height={96}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="w-9 h-12 sm:w-12 sm:h-16 lg:w-14 lg:h-[72px] object-contain mx-auto drop-shadow-[0_4px_18px_rgba(245,195,105,0.45)]"
            />
          </div>

          {/* Warm, Appetizing Food-Related Greeting */}
          <h1
            id="branch-welcome-heading"
            className="font-serif-heading text-[24px] min-[390px]:text-[27px] sm:text-[36px] lg:text-[42px] xl:text-[46px] font-medium text-[#F8F3E8] leading-[1.1] tracking-tight text-balance"
          >
            Craving something{' '}
            <span className="bg-gradient-to-b from-[#FCE1A6] via-[#F5C369] to-[#C99B48] bg-clip-text text-transparent font-semibold">
              truly delicious?
            </span>
          </h1>

          {/* Short Conversational Subtitle */}
          <p className="mt-1.5 sm:mt-3 text-[12px] sm:text-sm text-[#D8C5B8] font-light leading-snug sm:leading-relaxed max-w-sm">
            From sizzling karahis to smoky charcoal BBQ, pick your nearest branch to explore our menu and order fresh.
          </p>

          {/* Hairline Gold Divider */}
          <div
            className="w-20 sm:w-24 h-[1px] bg-gradient-to-r from-transparent via-[#C9A45C]/80 to-transparent my-2.5 sm:my-5"
            aria-hidden="true"
          />

          {/* Three Branch Selection Buttons in Exact Requested Order */}
          <div
            className="w-full space-y-2 sm:space-y-3"
            role="group"
            aria-label="Choose a Pearl Oasis branch"
          >
            {branches.map((branch, index) => {
              const isPrimary = index === 0;
              const isActiveSelection = selectedBranchId === branch.id;

              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => onSelectBranch?.(branch)}
                  onMouseEnter={() => handleBranchHover(index)}
                  onMouseLeave={handleBranchBlur}
                  onFocus={() => handleBranchHover(index)}
                  onBlur={handleBranchBlur}
                  className={`group/btn w-full min-h-[44px] sm:min-h-[50px] lg:min-h-[52px] px-3.5 sm:px-5 py-2 sm:py-3 rounded-xl inline-flex items-center justify-between gap-2 text-[12px] min-[400px]:text-[13px] sm:text-sm transition-all duration-200 cursor-pointer motion-safe:active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE1A6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0708] ${
                    isPrimary
                      ? 'bg-gradient-to-r from-[#C9A45C] via-[#E8CC8B] to-[#F5C369] hover:brightness-110 text-[#0B0708] font-semibold shadow-[0_10px_28px_rgba(245,195,105,0.22)] hover:shadow-[0_14px_34px_rgba(245,195,105,0.36)]'
                      : 'bg-[#16080B]/95 hover:bg-gradient-to-r hover:from-[#8A1826] hover:via-[#A81E2E] hover:to-[#C02636] text-[#F8F3E8] font-medium border border-[#C9A45C]/55 hover:border-[#F5C369] shadow-[0_6px_20px_rgba(0,0,0,0.45)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <MapPin
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform duration-200 motion-safe:group-hover/btn:scale-110 ${
                        isPrimary ? 'text-[#0B0708]' : 'text-[#F5C369] group-hover/btn:text-[#FCE1A6]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="leading-tight text-left">{branch.buttonLabel}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {isActiveSelection && (
                      <span
                        className={`text-[11px] font-semibold tracking-wide ${
                          isPrimary ? 'text-[#0B0708]/80' : 'text-[#F5C369]'
                        }`}
                      >
                        Active
                      </span>
                    )}
                    <ArrowRight
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform duration-200 motion-safe:group-hover/btn:translate-x-0.5 ${
                        isPrimary ? 'text-[#0B0708]' : 'text-[#F5C369] group-hover/btn:text-[#F8F3E8]'
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </main>

        {/* Quiet Bottom Metadata Line */}
        <footer className="relative z-10 hidden sm:block pt-3 text-center shrink-0">
          <div className="text-xs text-[#D8C5B8]/75 font-light">
            Open Daily <span aria-hidden="true" className="mx-1.5 text-[#C9A45C]/70">·</span> 11:00 AM – 11:00 PM <span aria-hidden="true" className="mx-1.5 text-[#C9A45C]/70">·</span> Dine-In, Takeaway &amp; Delivery
          </div>
        </footer>
      </section>

      {/* Right Side: Full-Bleed Automatic Branch Photography Slideshow */}
      <aside
        aria-label="Pearl Oasis branches photography slideshow"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="flex-1 min-h-0 lg:col-span-6 lg:h-full relative overflow-hidden bg-[#120709] border-t lg:border-t-0 lg:border-l border-[#C9A45C]/30"
      >
        {/* Top-Right Quick WhatsApp Support Link */}
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Pearl Oasis on WhatsApp"
            title="Chat with Pearl Oasis"
            className="inline-flex absolute top-3.5 right-3.5 sm:top-5 sm:right-5 lg:top-6 lg:right-6 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#0B0708]/75 hover:bg-[#18080B] backdrop-blur-md border border-[#C9A45C]/55 hover:border-[#F5C369] text-[#F5C369] items-center justify-center shadow-lg transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369]"
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </a>
        )}

        {/* Stacked Crossfading Branch Slides (all 3 images) */}
        <div className="absolute inset-0">
          {branches.map((branch, index) => {
            const isActive = index === activeSlideIndex;
            const hasFailed = Boolean(imageErrors[branch.id]);

            return (
              <div
                key={branch.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                  isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                {!hasFailed ? (
                  <picture className="block w-full h-full">
                    <source
                      type="image/webp"
                      srcSet={`${branch.imageWebp540} 540w, ${branch.imageWebp} 800w`}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                    />
                    <img
                      src={branch.image}
                      alt={branch.alt}
                      width={branch.width}
                      height={branch.height}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding={index === 0 ? 'sync' : 'async'}
                      fetchPriority={index === 0 ? 'high' : 'low'}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImageErrors((prev) => ({ ...prev, [branch.id]: true }))
                      }
                      className={`w-full h-full object-cover object-center transition-transform duration-[4500ms] ease-out ${
                        prefersReducedMotion
                          ? 'scale-100'
                          : isActive
                            ? 'scale-100'
                            : 'scale-[1.04]'
                      }`}
                    />
                  </picture>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 bg-[radial-gradient(circle_at_center,rgba(56,16,23,0.92)_0%,rgba(11,7,8,1)_100%)] text-center">
                    <UtensilsCrossed className="w-10 h-10 text-[#C9A45C]/70" aria-hidden="true" />
                    <div className="font-serif-heading text-xl sm:text-2xl text-[#F8F3E8]">{branch.name}</div>
                    <div className="text-xs text-[#D8C5B8]">{branch.address}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Edge Blending & High-Contrast Scrim */}
        <div
          className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-[#0B0708]/75 via-[#0B0708]/20 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0B0708]/95 via-[#0B0708]/25 via-40% to-[#0B0708]/15"
          aria-hidden="true"
        />

        {/* Bottom Caption & Slideshow Navigation Controls */}
        <div className="absolute inset-x-0 bottom-0 z-20 px-4 py-3 sm:p-6 lg:p-9 flex flex-row items-end justify-between gap-3">
          <div className="space-y-0.5 sm:space-y-1 min-w-0 max-w-md">
            <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#F5C369] font-semibold">
              <span>Branch {activeBranch.orderNumber}</span>
              <span aria-hidden="true" className="text-[#C9A45C]/65">·</span>
              <span className="text-[#F8F3E8]/90 truncate">{activeBranch.city}</span>
            </div>
            <h2 className="font-serif-heading text-lg sm:text-2xl lg:text-3xl text-[#F8F3E8] font-medium leading-tight truncate">
              {activeBranch.name}
            </h2>
            <p className="hidden sm:block text-xs sm:text-sm text-[#D8C5B8] font-light leading-relaxed line-clamp-2">
              {activeBranch.address}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Slide Progress Indicators */}
            <div className="flex items-center gap-0.5 sm:gap-1" role="tablist" aria-label="Branch slides">
              {branches.map((branch, index) => {
                const isActive = index === activeSlideIndex;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`View ${branch.name} photo`}
                    onClick={() => setActiveSlideIndex(index)}
                    className="min-h-[40px] sm:min-h-[44px] px-1 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369] rounded"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-6 sm:w-8 bg-[#F5C369]'
                          : 'w-3 sm:w-4 bg-[#F8F3E8]/35 hover:bg-[#F8F3E8]/65'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Previous / Next Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handlePrevSlide}
                aria-label="Previous branch photo"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#140608]/85 hover:bg-[#240C11] border border-[#C9A45C]/45 hover:border-[#F5C369] text-[#F5C369] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                aria-label="Next branch photo"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#140608]/85 hover:bg-[#240C11] border border-[#C9A45C]/45 hover:border-[#F5C369] text-[#F5C369] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369]"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
