# Branch Selection Welcome Page — Pearl Oasis

## Overview
Introduced a split-screen **Branch Selection Welcome Page** (`src/components/BranchSelectionPage.jsx`) as the initial entry experience when visitors open the Pearl Oasis website (`/`), allowing them to pick one of the three restaurant branches before entering the main website while preserving all existing homepage sections, ordering, reservations, and navigation.

## 1. Branch Directory & Context Persistence (`src/data/branchesData.js`)
- Defined `BRANCHES` in the exact requested order:
  1. **Continue with Kohat City Centre Branch** (`kohat-city-centre`) — `src/assets/images/pearl-oasis-b1.jpg`
  2. **Continue with Kohat Cantonment Branch** (`kohat-cantonment`) — `src/assets/images/pearl-oasis-b2.jpg`
  3. **Continue with Satellite Town Rawalpindi Branch** (`satellite-town-rawalpindi`) — `src/assets/images/pearl-oasis-b3.jpg`
- Generated optimized responsive WebP derivatives (`540w` and `800w`) in `src/assets/images/opt/` paired via `<picture>` with the original `.jpg` assets as fallbacks.
- Implemented `readStoredBranchId` and `persistSelectedBranchId` (`sessionStorage` + `localStorage`) so the chosen branch context stays intact across navigation, order trays, checkouts, and table reservations.

## 2. Split-Screen Full-Viewport Layout & Automatic Slideshow (`src/components/BranchSelectionPage.jsx`)
- **No-Scroll Full-Viewport Fit (`h-[100dvh]`)**: Left controls and right photography slideshow adapt responsively (`flex-col` on mobile/tablet with `flex-1 min-h-0` for the slideshow, `lg:grid lg:grid-cols-12` on desktop) so both panels remain simultaneously visible without vertical or horizontal scrolling across mobile, tablet, and desktop.
- **Left Panel**: Removed the top-left text/3D logo lockup, kept the centered royal golden crest, updated the greeting to `"Craving something truly delicious?"` with a warm food-focused subtitle, hairline gold divider, and the three full-width branch buttons in Pearl Oasis's dark burgundy & gold palette.
- **Right Panel**: Displays a responsive automatic crossfade slideshow cycling through all three branch photographs with smooth compositor-only transitions (`prefers-reduced-motion` compliant), interactive slide dots, previous/next controls, branch location captioning, and a quick WhatsApp contact action.
- **Hover Sync**: Hovering or focusing any branch button smoothly pauses auto-rotation and highlights that branch's photo in the slideshow.

## 3. Website Integration & Branch Context Propagation
- **`src/App.jsx`**: Displays `BranchSelectionPage` upon initial root open (`/`), transitions into the intact Pearl Oasis homepage when any branch is selected, gates heavy below-fold/hero asset warming until entry/intent, and exposes `onSwitchBranch` cleanly so guests can change branches anytime without losing their cart.
- **Ordering & Booking (`OrderTrayDrawer.jsx`, `FullMenuOrderPage.jsx`, `CheckoutPage.jsx`, `BookTablePage.jsx`, `ReservationModal.jsx`, `frontendSubmissions.js`)**: Preserves the selected branch name, pickup/city/postal defaults, and branch WhatsApp routing across menus, tray drawers, orders, and table bookings.
- **Navigation & Footer (`Navbar.jsx`, `Footer.jsx`)**: Keeps desktop top navigation untouched while surfacing active branch context and a `"Switch"` / `"Change Branch"` trigger in the mobile drawer and footer.
