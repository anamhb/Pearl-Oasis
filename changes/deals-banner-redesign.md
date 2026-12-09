# Deals Section Redesign — Deal of the Week Promotional Banner

## Overview
Redesigned `#deals` (`src/components/DealsOffersSection.jsx`) immediately below `TestimonialsSection` from a 3-card grid into a **single, wide dark promotional banner** with golden border accents, blended food photography, a textured savings seal, and direct Order Tray integration.

## 1. Data-Driven Deal & Verified Pricing (`src/data/dealsData.js`)
- Replaced the multi-card list with `DEAL_OF_THE_WEEK` powered by verified menu pricing in `src/data/pearlOasisFullMenu.js`:
  - **Featured Offer**: **Full Chicken Karahi** (`karahi-chicken`, variation `Full`, `Serves 3–4`).
  - **Price Comparison**: Two Half Chicken Karahi portions (`2 × Rs. 1,190 = Rs. 2,380` shown with strikethrough) vs. a single Full Chicken Karahi (`Rs. 2,090`).
  - **Calculated Savings**: `Rs. 290` saved, computed dynamically as **`Save 12%`** (`Math.round((290 / 2380) * 100)`), ensuring no invented discounts or fake expiry claims.
- Uses existing dark-ground karahi photography (`src/assets/images/opt/dish-mutton-karahi.webp`, `720×538`) already established for Pearl Oasis karahi dishes.

## 2. Promotional Banner Design (`src/components/DealsOffersSection.jsx`)
- **Banner Frame**: Deep `#0A0506` dark surface inside `max-w-7xl` with a thin gold border (`border-[#C9A45C]/55`, `rounded-2xl sm:rounded-3xl`) and subtle top/bottom gold light glints.
- **Left Column**: `"Limited Time Offer"` badge with clock icon, prominent `"Deal of the Week"` serif heading (`Cormorant Garamond`), concise description, thin gold hairline divider, tabular strikethrough vs. gold deal pricing (`Rs. 2,380` → `Rs. 2,090`), primary gold `"Grab This Deal"` CTA button (`>= 44px` touch target, `Added to Tray` state), and secondary `"Explore Karahi Menu"` navigation link.
- **Right Column**: Full-bleed karahi photography blended seamlessly into the dark banner via directional linear/radial gradient overlays, paired with a metallic gold jagged seal badge (`Save 12%`) at the bottom-right corner.
- **Responsive Layout**: Horizontal two-sided split (`lg:grid-cols-12`) on desktop and stacked layout on mobile/tablet with zero horizontal overflow and `motion-safe` hover/press transitions.

## 3. Ordering & Preloader Updates (`src/App.jsx`, `src/utils/imagePreloader.js`)
- Updated `handleAddToTrayFromLanding` in `src/App.jsx` to match `dish.variation` (`"Full"`) against `matchedItem.variations` so clicking **"Grab This Deal"** adds `Chicken Karahi (Full)` at its verified `Rs. 2,090` price and opens `OrderTrayDrawer`.
- Synced `LANDING_ORDERED_IMAGES` in `src/utils/imagePreloader.js` with the redesigned banner image.
