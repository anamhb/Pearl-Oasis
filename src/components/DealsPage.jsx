import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import { DEAL_CATEGORIES, DEALS_CATALOG } from '../data/dealsData.js';

function DealCard({ deal, index, onOrderDeal, isRecentlyAdded }) {
  const [imageError, setImageError] = useState(false);

  return (
    <article className="group flex flex-col rounded-2xl bg-[#120608] border border-[#C9A45C]/30 hover:border-[#F5C369]/75 overflow-hidden shadow-[0_14px_38px_rgba(0,0,0,0.65)] transition-all duration-200 motion-safe:hover:-translate-y-0.5">
      {/* Uniform 4:3 Food Photography Slot */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#18080B]">
        {!imageError && deal.image ? (
          <img
            src={deal.image}
            alt={deal.alt}
            width={deal.width}
            height={deal.height}
            loading={index < 3 ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 bg-[radial-gradient(circle_at_center,rgba(56,16,23,0.9)_0%,rgba(11,7,8,1)_100%)] text-center">
            <UtensilsCrossed className="w-9 h-9 text-[#C9A45C]/70" aria-hidden="true" />
            <span className="font-serif-heading text-lg text-[#F8F3E8]">{deal.title}</span>
          </div>
        )}

        {/* Measured bottom scrim for clean transition into card body */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#120608] via-[#120608]/45 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Card Body */}
      <div className="flex-1 flex flex-col p-5 sm:p-6 gap-3.5">
        {/* Clean Unboxed Metadata Kicker (zero pill enclosures) */}
        <div className="text-[11px] uppercase tracking-[0.16em] text-[#F5C369] font-semibold leading-snug">
          {deal.kicker}
        </div>

        {/* Deal Title & Description */}
        <div className="space-y-2 flex-1">
          <h2 className="font-serif-heading text-2xl sm:text-[26px] font-medium text-[#F8F3E8] leading-tight">
            {deal.title}
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#D8C5B8] font-light leading-relaxed">
            {deal.description}
          </p>
        </div>

        {/* Hairline Divider */}
        <div className="h-[1px] w-full bg-[#381017]" aria-hidden="true" />

        {/* Verified Pricing & Order CTA Row */}
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="font-serif-heading text-2xl sm:text-[28px] font-semibold text-[#F5C369] leading-none tabular-nums whitespace-nowrap">
                {deal.formattedDealPrice}
              </span>
              {deal.formattedOriginalPrice && (
                <span
                  className="font-serif-heading text-sm sm:text-base text-[#D8C5B8]/60 line-through decoration-[#D8C5B8]/60 tabular-nums whitespace-nowrap"
                  aria-label={`Regular two-half price ${deal.formattedOriginalPrice}`}
                >
                  {deal.formattedOriginalPrice}
                </span>
              )}
            </div>
            <div className="mt-1 text-[11px] text-[#D8C5B8]/80 font-light truncate">
              {deal.savingsLabel || deal.portion}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOrderDeal(deal)}
            aria-label={`Order ${deal.title} for ${deal.formattedDealPrice}`}
            className={`min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer motion-safe:active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE1A6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#120608] ${
              isRecentlyAdded
                ? 'bg-[#240C11] text-[#F5C369] border border-[#F5C369]'
                : 'bg-gradient-to-r from-[#C9A45C] via-[#E8CC8B] to-[#F5C369] hover:brightness-110 text-[#0B0708] shadow-[0_6px_20px_rgba(245,195,105,0.22)] hover:shadow-[0_10px_26px_rgba(245,195,105,0.38)]'
            }`}
          >
            {isRecentlyAdded ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <span>{deal.ctaLabel || 'Order Now'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function DealsPage({
  deals = DEALS_CATALOG,
  onAddToTray,
  onOpenTray,
  onBackToHome,
  onNavigateToFullMenu,
  onNavigateToBookTable,
  selectedBranch = null,
  onSwitchBranch,
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [addedDealIds, setAddedDealIds] = useState({});
  const timersRef = useRef({});

  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((timerId) => {
        window.clearTimeout(timerId);
      });
    };
  }, []);

  const filteredDeals = useMemo(() => {
    if (activeCategory === 'all') return deals;
    return deals.filter((deal) => deal.filterGroup === activeCategory);
  }, [deals, activeCategory]);

  const handleOrderDeal = async (deal) => {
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

    setAddedDealIds((prev) => ({ ...prev, [deal.id]: true }));
    if (onOpenTray) {
      onOpenTray();
    }

    if (timersRef.current[deal.id]) {
      window.clearTimeout(timersRef.current[deal.id]);
    }
    timersRef.current[deal.id] = window.setTimeout(() => {
      setAddedDealIds((prev) => ({ ...prev, [deal.id]: false }));
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-[#0B0708] text-[#F8F3E8] flex flex-col font-sans selection:bg-[#C02636] selection:text-[#F8F3E8]">
      {/* Page Header Section */}
      <section className="relative pt-28 pb-8 sm:pt-34 sm:pb-10 border-b border-[#C9A45C]/25 overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(138,24,38,0.34)_0%,rgba(11,7,8,0.98)_75%)] pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          {/* Top Navigation Return + Branch Context */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <button
              type="button"
              onClick={onBackToHome}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F5C369] hover:text-[#F8F3E8] bg-[#18080B]/90 hover:bg-[#240C11] border border-[#C9A45C]/40 hover:border-[#F5C369] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </button>

            {selectedBranch && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#D8C5B8]">
                <span>
                  Branch:{' '}
                  <strong className="text-[#F5C369] font-medium">{selectedBranch.name}</strong>
                </span>
                {onSwitchBranch && (
                  <>
                    <span aria-hidden="true" className="text-[#C9A45C]/60">·</span>
                    <button
                      type="button"
                      onClick={onSwitchBranch}
                      className="text-[#F8F3E8] hover:text-[#F5C369] underline underline-offset-2 cursor-pointer transition-colors"
                    >
                      Switch Branch
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="max-w-3xl">
            <div className="text-xs uppercase tracking-[0.26em] text-[#F5C369] font-semibold mb-2">
              Pearl Oasis · Deals &amp; Combos
            </div>
            <h1 className="font-serif-heading text-4xl sm:text-5xl lg:text-[54px] font-medium text-[#F8F3E8] leading-[1.08] tracking-tight text-balance">
              Special Deals &amp;{' '}
              <span className="bg-gradient-to-b from-[#FCE1A6] via-[#F5C369] to-[#C99B48] bg-clip-text text-transparent font-semibold">
                Exclusive Combos
              </span>
            </h1>
            <p className="mt-3 font-sans text-sm sm:text-base text-[#D8C5B8] font-light leading-relaxed max-w-2xl">
              Explore verified portion savings on our signature Karahi, Handi, and Boneless Fish, plus complete BBQ sharing platters and Chinese wok combos prepared fresh to order.
            </p>
          </div>

          {/* Category Filter Controls */}
          <div
            className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            role="group"
            aria-label="Filter deals by category"
          >
            {DEAL_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369] ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#8A1826] via-[#A81E2E] to-[#C02636] text-[#F8F3E8] shadow-[0_4px_16px_rgba(186,37,53,0.4)]'
                      : 'bg-[#16080B] hover:bg-[#240C11] text-[#D8C5B8] hover:text-[#F8F3E8] border border-[#C9A45C]/30'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deals Cards Grid */}
      <section className="flex-1 py-10 sm:py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          {filteredDeals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {filteredDeals.map((deal, index) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  index={index}
                  onOrderDeal={handleOrderDeal}
                  isRecentlyAdded={Boolean(addedDealIds[deal.id])}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#120608] border border-[#C9A45C]/30 p-10 text-center space-y-3">
              <p className="font-serif-heading text-2xl text-[#F8F3E8]">
                No deals found in this category.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#F5C369] text-[#0B0708] cursor-pointer"
              >
                Show All Deals
              </button>
            </div>
          )}

          {/* Secondary Action Row */}
          <div className="mt-12 sm:mt-16 rounded-2xl bg-[#120608] border border-[#C9A45C]/30 px-6 py-7 sm:px-10 sm:py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <h2 className="font-serif-heading text-2xl sm:text-3xl text-[#F8F3E8] font-medium">
                Want to explore every dish on our menu?
              </h2>
              <p className="text-xs sm:text-sm text-[#D8C5B8] font-light">
                Browse all 16 Pakistani, Chinese, BBQ, and Fast Food categories or reserve a table in advance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {onNavigateToFullMenu && (
                <button
                  type="button"
                  onClick={onNavigateToFullMenu}
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-gradient-to-r from-[#8A1826] via-[#A81E2E] to-[#C02636] hover:brightness-110 text-[#F8F3E8] shadow-[0_6px_20px_rgba(186,37,53,0.4)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Full Menu &amp; Order</span>
                </button>
              )}

              {onNavigateToBookTable && (
                <button
                  type="button"
                  onClick={onNavigateToBookTable}
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium text-[#F8F3E8] bg-[#18080B] hover:bg-[#240C11] border border-[#C9A45C]/45 hover:border-[#F5C369] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Book A Table</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
