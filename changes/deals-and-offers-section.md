# Deals & Sharing Offers Section

## Overview
Added a data-driven **Deals & Sharing Offers** section (`DealsOffersSection.jsx`) immediately below the **Guest Testimonials** section (`TestimonialsSection.jsx`) and above the **Founder & CEO Vision** section (`CeoVisionSection.jsx`) on the Pearl Oasis homepage.

## 1. Data-Driven Configuration (`src/data/dealsData.js`)
- Created `DEALS_SECTION_CONTENT` and `DEALS_AND_OFFERS` using Pearl Oasis's verified multi-item platter bundles from `pearlOasisFullMenu.js` with exact PKR pricing, serving sizes, itemized inclusions, and existing optimized `640x640` WebP photography:
  1. **Oasis BBQ Platter** (`platter-oasis`, Serves 2 Persons, `Rs. 2,400`) — 4 Chicken Boti, 4 Chicken Malai Boti, 2 Chicken Reshmi Kabab, 1 Chicken Tikka Piece, Special Pulao & 1 Ltr Drink.
  2. **Shahi Platter** (`platter-shahi`, Serves 3 to 4 Persons, `Rs. 5,200`) — 6 Chicken Boti, 6 Chicken Malai Boti, 2 Chicken Tikka Pcs, 4 Chicken Reshmi Kabab, 6 Batair, Special Pulao & 1.5 Ltr Drink.
  3. **Shah Jahan Platter** (`platter-shah-jahan`, Serves 5 to 6 Persons, `Rs. 7,200`) — 8 Chicken Boti, 8 Chicken Malai Boti, 3 Chicken Tikka Pcs, 6 Chicken Kabab, 8 Batair, Special Pulao & 1.5 Ltr Drink.
- Avoided fabricated discounts, promo codes, or fake expiry dates.

## 2. Design & UI/UX (`src/components/DealsOffersSection.jsx`)
- Matches the Pearl Oasis dark luxury palette (`#0B0708` canvas, `#18080B` card surfaces, `#C9A45C` / `#F5C369` gold accents, `#8A1826`–`#C02636` crimson CTAs, `#F8F3E8` warm ivory headings, and `#D8C5B8` muted cream body text).
- Preserves typography (`Cormorant Garamond` / `font-serif-heading` + `Montserrat`), hairline gold divider flourish, and responsive 3-column layout (`grid-cols-1 md:grid-cols-3`).
- Renders unboxed typographic metadata (`Combo for 2 · Serves 2 Persons`), tabular PKR pricing (`tabular-nums`), itemized platter inclusions, subtle hover lift/scale transitions respecting `motion-safe`, and accessible focus rings with `>= 44px` button touch targets.

## 3. Ordering & Menu Integration
- **Order Now**: Adds the selected platter directly to the persistent cart (`orderItems`) via `handleAddToTrayFromLanding`, displays confirmation feedback (`Added to Tray`), and opens `OrderTrayDrawer` for immediate checkout or WhatsApp ordering.
- **Explore Deal**: Prefetches the menu chunk on hover/focus and navigates directly to `/order-menu` pre-filtered to the `BBQ Platters` category (`initialCategory: 'platters'` in `App.jsx` and `FullMenuOrderPage.jsx`).

## 4. Performance & Verification
- Placed inside the lazy-loaded `BelowFoldLanding.jsx` chunk so initial Frame 1 startup JS, FCP, LCP, and TBT remain unaffected.
- Uses existing `640x640` WebP assets with `aspect-square`, explicit `width={640}` / `height={640}`, `loading="lazy"`, `decoding="async"`, `fetchPriority="low"`, and graceful fallback UI.
- Verified with `compile_applet` (`vite build`), `lint_applet` (`tsc --noEmit`), and existing unit test suites (`frontendSubmissions.test.mjs`, `scrollVideoSync.test.mjs`).
