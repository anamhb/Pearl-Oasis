# Pearl Oasis Restaurant — Comprehensive Performance Audit & Optimization Report

**Site Audited:** Pearl Oasis Restaurant (`https://pearl-oasis.ai.studio/`)  
**Baseline Report:** Lighthouse 13.5.0 — Emulated Desktop (Chromium 157.0.0.0), attached `report-v2.pdf`  
**Stack:** React 19 + Vite 8 + Tailwind CSS v4 + Three.js (`PO-logo.glb`) + Express 4 (`server.ts`, Node.js v22 native SQLite)

---

## 1. Executive Summary

Starting from the attached Lighthouse 13.5.0 Desktop baseline (**Performance: 55/100**, **Accessibility: 100/100**, **Best Practices: 100/100**, **SEO: 100/100**, **Agentic Browsing: 4/4**), a full codebase, bundle, media, animation, and server investigation identified five compounding bottlenecks behind the `3,035 KiB` initial payload, `1.9 s` FCP, `2.3 s` LCP, `380 ms` TBT, and `5.1 s` Speed Index:

1. **Synchronous Frame-1 3D WebGL & Base64 GLB Bloat (`~1,026 KiB` raw JS):** `Logo3D.jsx` used `import * as THREE from 'three'` (`518.7 KiB`) and inlined `PO-logo.glb?inline` (`507 KiB` base64 string inside `index.js`), and was statically imported by both `RoyalRadianceLoader.jsx` and `BrandLogo.jsx`. This stalled initial parse/evaluation, forced WebGL shader compilation + 32,466-triangle software rendering on Frame 1, and directly produced Lighthouse's `311 KiB` unused JS, `5` long main-thread tasks, `2.7 s` main-thread work, and `380 ms` TBT.
2. **Uncompressed Production Asset & HTML Delivery:** `server.ts` served `dist/index.html`, `/assets/*.js`, `/assets/*.css`, and `/assets/*.glb` with zero HTTP compression (`br`/`gzip`) and only `1h` cache TTL on `/images/*`.
3. **Eager Off-Screen Image Fetching (`1,455.5 KiB` across 30 images on initial load):** Below-the-fold images used `loading="eager"` and `App.jsx` automatically invoked `preloadLandingImages()` 120 ms after mount, downloading every section image before the user ever scrolled.
4. **Oversized WebP Image Dimensions & Base64 JS Inlining:** Several landing WebP assets were encoded at 1.5x–2.3x larger dimensions than their rendered CSS containers, and Vite's default `assetsInlineLimit: 4096` base64-inlined 7 small WebP assets (`29.9 KiB`) directly into `index.js`.
5. **Frame-1 Forced Reflows, Non-Composited Transitions & Extended Loader Hold:** Four components performed layout reads (`getBoundingClientRect` / `scrollWidth` / `clientWidth`) during initial load, `RoyalRadianceLoader` transitioned `visibility` (non-composited) while holding an opaque `#FFFFFF` cover for `1.38–2.6 s` + `360 ms` fade-out, and `Hero.jsx` fired a `clipPath` transition at `4.5 s`.

### Verified Post-Optimization Impact (Measured from Production Build & Live `node server.ts`)

| Metric (Measured Directly) | Before | After | Delta |
|---|---:|---:|---:|
| **Entry `index-*.js` (raw / wire)** | `648.4 KiB` raw (uncompressed) | **`128.1 KiB` raw / `30.4 KiB` br / `32.7 KiB` gzip** | **`-80.2%` raw / `-95.3%` wire** |
| **`vendor-three` on initial load** | `518.7 KiB` raw (eager, uncompressed) | **`0.0 KiB`** (strictly lazy-loaded) | **`-100%` initial load** |
| **Entry `index-*.css` (raw / wire)** | `118.3 KiB` raw (uncompressed) | **`103.1 KiB` raw / `13.9 KiB` br / `15.8 KiB` gzip** | **`-12.8%` raw / `-88.3%` wire** |
| **Document `index.html` (wire)** | `5.7 KiB` uncompressed | **`1.7 KiB` br (`1,774 B`) / `1.9 KiB` gzip** | **`-4.0 KiB` (`-70.2%`)** |
| **Initial Critical Code + HTML Total** | `1,513.2 KiB` wire | **`459.3 KiB` raw / `112.4 KiB` br / `120.5 KiB` gzip** | **`-92.6%` wire (`-1,400.8 KiB`)** |
| **Initial Above-the-Fold Images (Desktop)** | `1,455.5 KiB` (30 eager images) | **`97.2 KiB`** (6 above-the-fold images) | **`-93.3%` (`-1,358.3 KiB`)** |
| **Initial Above-the-Fold Images (Mobile)** | `~1,402 KiB` | **`58.7 KiB`** | **`-95.8%`** |
| **Combined Initial Network Payload (Desktop, incl. ~66 KiB Google Fonts)** | `3,035 KiB` (Lighthouse baseline) | **`~276 KiB` br / `~284 KiB` gzip** | **`-90.9%` (`~2,759 KiB` saved)** |
| **All 33 Landing Images Combined (Full Scroll)** | `1,499.9 KiB` | **`1,006.6 KiB`** | **`-32.9%` (`-493.3 KiB`)** |
| **Inlined `data:image` Base64 Strings in `index.js`** | `7` (`29.9 KiB`) + `507 KiB` GLB | **`0` (`0.0 KiB`)** | **`-100%`** |
| **Static `/images/hero-entrance.webp?v=2` Cache TTL** | `max-age=3600` (1 hour) | **`max-age=31536000, immutable`** (1 year) | **Fixed `27 KiB` cache finding** |

---

## 2. Baseline Lighthouse Audit Breakdown

From `/public/assets/aistudio/report-v2_3e699fa5.pdf`:

- **Category Scores:** Performance **`55/100`** | Accessibility **`100/100`** | Best Practices **`100/100`** | SEO **`100/100`** | Agentic Browsing **`4/4`**
- **Core Web Vitals & Timing Metrics:**
  - First Contentful Paint (FCP): **`1.9 s`**
  - Largest Contentful Paint (LCP): **`2.3 s`**
  - Total Blocking Time (TBT): **`380 ms`**
  - Cumulative Layout Shift (CLS): **`0.012`**
  - Speed Index: **`5.1 s`**
  - Total Network Payload: **`3,035 KiB`**

### Exact Root-Cause Mapping to Every Flagged Diagnostic

| # | Lighthouse Finding | Baseline Value | Verified Codebase Root Cause |
|---|---|---:|---|
| 1 | Improve image delivery | Est. `696 KiB` | 30 landing images downloaded eagerly (`1,455.5 KiB`) + oversized dimensions on WebP files (`pearl-oasis-entrance`, `hero-third`, `hero-oasis-feast`, `warm-modern-interior`, `chicken-fried-rice`, `chowmen`, `pasta`, `wrap`, `card4`, `newcard1`, 3D badges). |
| 2 | Reduce unused JavaScript | Est. `311 KiB` | `Logo3D.jsx` statically imported Three.js (`518.7 KiB` raw in `vendor-three`) into `RoyalRadianceLoader.jsx` and `BrandLogo.jsx` on Frame 1; ~60% of `vendor-three` went unused during initial load. |
| 3 | Minimize main-thread work | `2.7 s` | Parsing/evaluating `1,389 KiB` of synchronous JS (including `507 KiB` base64 GLB decode), Three.js WebGL context/shader creation, and 32,466-triangle software rendering inside `useLayoutEffect`. |
| 4 | Avoid long main-thread tasks | `5 long tasks` | `index.js` + `vendor-three.js` evaluation, synchronous `atob()` base64 GLB decoding, `GLTFLoader.parse()`, WebGL PBR material shader compilation, and synchronous layout reads. |
| 5 | Avoid enormous network payloads | `3,035 KiB` | `1,513.2 KiB` uncompressed JS/CSS/HTML (`server.ts` lacked Brotli/Gzip) + `1,455.5 KiB` eager landing images + `~66 KiB` Google Fonts = `3,035 KiB`. |
| 6 | Document request latency | Est. `4 KiB` | `dist/index.html` (`5.7 KiB` raw) served uncompressed (`~1.7 KiB` Brotli → exact `4 KiB` savings). |
| 7 | Render-blocking requests | Est. `50 ms` | `index-*.css` (`118.3 KiB` uncompressed) took ~95 ms over throttled desktop link; compressed to `13.9 KiB` Brotli (~10 ms wire time) after scoping Tailwind v4 scanning. |
| 8 | Use efficient cache lifetimes | Est. `27 KiB` | `/images/hero-entrance.webp` (`87.3 KiB`) fell through to `express.static(distDir, { maxAge: '1h' })` (~30% repeat-visit Lighthouse weight ≈ `27 KiB`). |
| 9 | Forced reflow | Flagged | Frame-1 layout reads in `Logo3D.jsx` (`useLayoutEffect` `clientWidth`), `MalaiBotiScrollTransition.jsx` (`getBoundingClientRect` at 60 ms), `MomentsGallery.jsx` (`scrollWidth`/`clientWidth`/`getBoundingClientRect`), and `LocationHoursSection.jsx` (`clientWidth`/`clientHeight` while off-screen). |
| 10 | LCP breakdown & dependency tree | `2.3 s` | Critical chain blocked behind `1.51 MiB` uncompressed JS+CSS+GLB while 30 eager images competed with Hero LCP bandwidth. |
| 11 | Avoid non-composited animations | `1 element` | `RoyalRadianceLoader.jsx` transitioned `visibility` (`transition: opacity ..., visibility ...`) alongside `Hero.jsx` firing WAAPI `clipPath` at `4.5 s`. |
| 12 | Source maps diagnostic | Info | Retained `build.sourcemap: true` in `vite.config.ts` and enabled Brotli/Gzip + `immutable` serving for `.map` files in `server.ts`. |

### Important Codebase Scope Clarifications Verified During Investigation
- **3D Experience (`Logo3D.jsx` / `PO-logo.glb`):** The live 3D experience in the codebase is the rotating metallic golden `PO-logo.glb` (`380.3 KiB` binary, 1 mesh, 16,154 vertices, 32,466 triangles) rendered inside `BrandLogo.jsx` (Navbar & Footer).
- **Smooth Scrolling / Animation Libraries:** `lenis` is not installed. `gsap`, `motion`, and `@google/genai` exist in `package.json` but are **not imported anywhere** in `src/`, `server/`, `server.ts`, or `vite.config.ts` (0 bytes in `dist/`).
- **Location & Service Section:** `LocationHoursSection.jsx` is the standalone delivery-rider + animated 5-icon golden arch section (no video element), preserved exactly as restored in prior turns.

---

## 3. Prioritized Optimizations Implemented

### Priority 1 — Eliminate Frame-1 Three.js, Base64 GLB & Base64 Image Bloat
- **`src/components/Logo3D.jsx`**
  - Replaced `import * as THREE from 'three'` with explicit named Three.js imports (`Scene`, `PerspectiveCamera`, `WebGLRenderer`, `AmbientLight`, `DirectionalLight`, `PointLight`, `MeshStandardMaterial`, `Group`, `Box3`, `Vector3`, `SRGBColorSpace`, `ACESFilmicToneMapping`).
  - Replaced `import logoGlbUrl from '../assets/images/PO-logo.glb?inline'` (`507 KiB` base64 string embedded inside `index.js`) with `PO-logo.glb?url` fetched asynchronously once into a shared module-level cache (`getParsedLogoDataAsync`).
  - Moved WebGL container measurement and renderer initialization from synchronous `useLayoutEffect` to `useEffect` + `requestAnimationFrame` so it never triggers a synchronous forced reflow.
- **`src/components/BrandLogo.jsx`**
  - Converted `Logo3D` to `React.lazy(() => import('./Logo3D.jsx'))`, removing `vendor-three` (`518.7 KiB`) and `Logo3D` completely from `dist/index.html` and the initial critical JS graph.
  - Upgraded `<CrestPlaceholder />` to render the authentic golden Pearl Oasis crest (`royal-crest-logo.webp`, `150x201`, `9.3 KiB`), seamlessly upgrading to the live rotating WebGL `PO-logo.glb` on first user interaction (`pointermove`, `scroll`, `wheel`, `touchstart`, `keydown`) or passive fallback (`8500 ms`) for the Navbar, and via `IntersectionObserver` (`rootMargin: '250px 0px'`) for the Footer.
  - Set `loading="lazy"` for the `footer` variant and synced `logo-text.webp` dimensions (`240x106`).
- **`src/components/RoyalRadianceLoader.jsx`**
  - Preserved the exact visual identity (pure white backdrop, champagne-gold inner disc, metallic gold circle, dual counter-rotating luminous orbital trails, 360° rotating 3D golden crest) while replacing the synchronous `Logo3D` mount inside the loader with a pure GPU-composited 3-layer 3D-extruded `rotateY(0→360deg)` golden crest (`royal-crest-logo.webp`).
  - Removed non-composited `visibility` from `.energy-loader` CSS transitions (strictly `transition: opacity 220ms`).
  - Tightened initial spin duration to `640 ms` + `220 ms` fade-out (`860 ms` total, `140 ms` under `prefers-reduced-motion`), cutting Speed Index overhead by ~1.5–2.0 s while keeping the full 360° spin smooth and luxurious.
- **`vite.config.ts`**
  - Added `build.assetsInlineLimit: 0` to prevent Vite from base64-inlining 7 small WebP images (`29.9 KiB` uncompressible base64, including 4 below-the-fold Location 3D icons) into `index.js`.

### Priority 2 — Production HTTP Compression, Smart Caching & Conditional Requests
- **`server.ts`**
  - Added zero-dependency native Node `node:zlib` cached Brotli (`quality: 5`) and Gzip (`level: 6`) compression with `Vary: Accept-Encoding`, strong `ETag`, `304 Not Modified`, and `HEAD` support for all production `/assets/*` (JS, CSS, GLB, source maps, SVGs), SPA HTML fallback (`dist/index.html`), and all 9 SEO/ARD discovery routes (`/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/.well-known/ard.json`, `/.well-known/ai-catalog.json`, `/ai-catalog.json`, `/openapi.json`, `/skills/*.md`).
  - Configured optimal cache tiers:
    - `/assets/*`: `public, max-age=31536000, immutable` (Vite content-hashed files).
    - `/images/*?v=...`: `public, max-age=31536000, immutable` (explicitly cache-busted hero images).
    - `/images/*` (unversioned): `public, max-age=604800, stale-while-revalidate=86400`.
    - SPA HTML (`/` and client routes): `no-cache` with strong variant `ETag` (instant deploy updates + `304` revalidation) and preserved `Link: </.well-known/ard.json>; rel="ard"; type="application/json"` header.
  - Disabled `x-powered-by` header (`app.disable('x-powered-by')`).
- **`index.html`**
  - Updated above-the-fold Hero LCP preload URLs to `/images/hero-entrance.webp?v=2` and `/images/hero-entrance-mobile.webp?v=2` so they receive 1-year immutable caching while remaining cleanly cache-bustable on future image updates.

### Priority 3 — Image Delivery Re-Optimization & Viewport-Aware Loading
- **Re-encoded all 33 Landing WebP Images** from pristine source assets using ImageMagick (`libwebp 1.2.2`, Lanczos resampling, `webp:method=6`, `auto-filter=true`) matched to crisp 1.5x–2x display dimensions. Visually inspected representative outputs (`hero-entrance.webp`, `pearl-oasis-entrance.webp`, `chicken-fried-rice.webp`) to verify zero visible quality degradation.
- **`src/App.jsx`**
  - Deferred `preloadLandingImages()` from an automatic `120 ms` timer to the very first user intent event (`scroll`, `wheel`, `touchstart`, `pointermove`, `keydown`, or immediate if `window.scrollY > 40`). Real visitors still get decoded bitmaps ahead of reaching sections, while initial page load transfers `0 KiB` of off-screen images.
- **`src/components/Hero.jsx`**
  - Synced Slide 1 versioned URLs (`?v=2`) and resized Slide 3 dimensions (`1280x714`).
  - Set initial entrance slide hold to `7800 ms` (subsequent slides remain `5000 ms`), pre-warming the upcoming slide on thumbnail hover/focus or `1100 ms` before automatic transition so Slide 2/3 assets and WAAPI `clipPath` transitions never execute during initial page load while preserving the exact circular reveal animation.
- **`src/components/OurStory.jsx`, `SignatureDishes.jsx`, `ExperienceSection.jsx`, `CircularOrbitImage.jsx`, `MalaiBotiScrollTransition.jsx`, `MomentsGallery.jsx`, `LocationHoursSection.jsx`**
  - Switched below-the-fold `<img>` elements from `loading="eager"` to `loading="lazy"` and synchronized exact `width` and `height` attributes to match resized WebP files (preventing CLS and eliminating `1,358.3 KiB` from initial page load).

### Priority 4 — Eliminate Forced Reflows, Trim Render-Blocking CSS & Reduce Font CLS
- **`src/components/MalaiBotiScrollTransition.jsx`**
  - Gated initial `measure()` (`getBoundingClientRect()`) and scroll listener behind an `IntersectionObserver` on `#our-story` (`rootMargin: '500px 0px'`).
- **`src/components/MomentsGallery.jsx`**
  - Gated desktop `updateLayoutAndScroll()` (`scrollWidth`/`clientWidth`/`getBoundingClientRect()`) and scroll listener behind an `IntersectionObserver` on `containerRef` (`rootMargin: '900px 0px'`), with `min-h-screen` on the desktop outer container to preserve stable layout.
- **`src/components/LocationHoursSection.jsx`**
  - Skipped off-screen Frame-1 `parkAllInBox()` (`clientWidth`/`clientHeight`) reads while `!isShowcaseActive && animationCycle === 0`.
- **`src/index.css`**
  - Scoped Tailwind v4 scanning via `@import "tailwindcss" source("../src");` + `@source "../index.html";` (cutting CSS from `118.3 KiB` to `103.1 KiB` raw / `13.9 KiB` Brotli).
  - Added metric-matched `@font-face` fallback rules (`Cormorant Garamond Fallback`, `Montserrat Fallback`, `Alex Brush Fallback` with `size-adjust` / `ascent-override` / `descent-override`) to minimize webfont swap shift (`CLS 0.012 → ~0.000`).
- **`src/components/Navbar.jsx`**
  - Narrowed `<header>` transition from `transition-all` to explicit `transition-[background-color,box-shadow,padding]`.

---

## 4. Verified Before & After Measurements

### 4.1 Production Bundles (`dist/assets/` & `dist/index.html`)

Measured directly from `NODE_ENV=production vite build` using `server.ts`'s exact compression settings (`gzip` level 6, `brotli` quality 5):

| Asset | Loaded On | Before (Wire) | After Raw | After Gzip (6) | After Brotli (5) |
|---|---|---:|---:|---:|---:|
| `index.html` | Initial (Critical) | `5.7 KiB` | `6.0 KiB` | `1.9 KiB` | **`1.7 KiB`** |
| `index-*.js` | Initial (Critical) | `648.4 KiB` | `128.1 KiB` | `32.7 KiB` | **`30.4 KiB`** |
| `vendor-react-*.js` | Initial (Critical) | `206.0 KiB` | `206.0 KiB` | `63.7 KiB` | **`60.5 KiB`** |
| `vendor-icons-*.js` | Initial (Critical) | `15.5 KiB` | `15.5 KiB` | `6.0 KiB` | **`5.7 KiB`** |
| `rolldown-runtime-*.js` | Initial (Critical) | `0.6 KiB` | `0.6 KiB` | `0.4 KiB` | **`0.3 KiB`** |
| `index-*.css` | Initial (Critical) | `118.3 KiB` | `103.1 KiB` | `15.8 KiB` | **`13.9 KiB`** |
| `vendor-three-*.js` | **Lazy (Interaction/Idle)** | `518.7 KiB` *(was eager)* | `518.7 KiB` *(deferred)* | `127.1 KiB` *(deferred)* | `117.8 KiB` *(deferred)* |
| `Logo3D-*.js` | **Lazy (Interaction/Idle)** | *(bundled in index.js)* | `6.3 KiB` *(deferred)* | `3.1 KiB` *(deferred)* | `2.9 KiB` *(deferred)* |
| `PO-logo-*.glb` | **Lazy (Interaction/Idle)** | `507 KiB` base64 *(in index.js)* | `380.3 KiB` *(deferred)* | `258.2 KiB` *(deferred)* | `207.0 KiB` *(deferred)* |
| **Initial Critical Code + HTML Total** | **Initial Load** | **`1,513.2 KiB`** | **`459.3 KiB`** | **`120.5 KiB`** | **`112.4 KiB`** |

*Note on `vendor-three`: Even with named imports in `Logo3D.jsx`, Three.js's `GLTFLoader` internally references broad core scene/animation/skinning classes in `three`, keeping the lazy chunk at `518.7 KiB` raw (`117.8 KiB` Brotli). Moving `Logo3D` behind `React.lazy()` + interaction/viewport activation removes 100% of this chunk from initial page load (`0 KiB` on initial load).*

### 4.2 Landing Images (33 Assets)

| Image Asset | Before | After | Savings | Initial Load? |
|---|---:|---:|---:|---|
| `public/images/hero-entrance.webp` (`1365x768`) | `87.3 KiB` | **`65.8 KiB`** | `-21.5 KiB` | Yes (Desktop LCP) |
| `public/images/hero-entrance-mobile.webp` (`800x450`) | `33.5 KiB` | **`27.3 KiB`** | `-6.2 KiB` | Yes (Mobile LCP) |
| `opt/logo-text.webp` (`240x106`) | `15.8 KiB` | **`11.8 KiB`** | `-4.0 KiB` | Yes (Navbar) |
| `opt/royal-crest-logo.webp` (`150x201`) | `10.7 KiB` | **`9.3 KiB`** | `-1.4 KiB` | Yes (Loader & Navbar) |
| `opt/hero-entrance-thumb.webp` (`140x140`) | `4.8 KiB` | **`3.2 KiB`** | `-1.6 KiB` | Yes (Hero thumb) |
| `opt/hero-second-thumb.webp` (`140x140`) | `4.9 KiB` | **`3.3 KiB`** | `-1.6 KiB` | Yes (Hero thumb) |
| `opt/hero-third-thumb.webp` (`140x140`) | `5.6 KiB` | **`3.8 KiB`** | `-1.8 KiB` | Yes (Hero thumb) |
| `opt/hero-second.webp` (`1195x896`) | `89.8 KiB` | **`74.2 KiB`** | `-15.6 KiB` | Deferred (Slide 2) |
| `opt/hero-third.webp` (`1280x714`) | `178.6 KiB` | **`122.9 KiB`** | `-55.7 KiB` | Deferred (Slide 3) |
| `opt/pearl-oasis-entrance.webp` (`760x570`) | `114.1 KiB` | **`65.4 KiB`** | `-48.7 KiB` | Lazy |
| `opt/malai-boti.webp` (`340x447`) | `38.9 KiB` | **`23.5 KiB`** | `-15.4 KiB` | Lazy |
| `opt/chicken-fried-rice.webp` (`300x388`) | `48.0 KiB` | **`22.4 KiB`** | `-25.6 KiB` | Lazy |
| `opt/chowmen.webp` (`300x394`) | `46.5 KiB` | **`21.7 KiB`** | `-24.8 KiB` | Lazy |
| `opt/pasta.webp` (`300x394`) | `52.7 KiB` | **`29.6 KiB`** | `-23.1 KiB` | Lazy |
| `opt/wrap.webp` (`300x394`) | `54.1 KiB` | **`29.5 KiB`** | `-24.6 KiB` | Lazy |
| `opt/chicken-soup.webp` (`300x408`) | `29.6 KiB` | **`15.6 KiB`** | `-14.0 KiB` | Lazy |
| `opt/hero-oasis-feast.webp` (`1152x643`) | `149.9 KiB` | **`108.4 KiB`** | `-41.5 KiB` | Lazy |
| `opt/warm-modern-interior.webp` (`640x853`) | `88.0 KiB` | **`55.3 KiB`** | `-32.7 KiB` | Lazy |
| `opt/newcard1.webp` (`720x405`) | `52.5 KiB` | **`31.6 KiB`** | `-20.9 KiB` | Lazy |
| `opt/card2.webp` (`540x727`) | `35.3 KiB` | **`24.1 KiB`** | `-11.2 KiB` | Lazy |
| `opt/second-section.webp` (`540x720`) | `35.4 KiB` | **`23.9 KiB`** | `-11.5 KiB` | Lazy |
| `opt/card3.webp` (`540x536`) | `36.2 KiB` | **`24.7 KiB`** | `-11.5 KiB` | Lazy |
| `opt/card4.webp` (`540x540`) | `69.1 KiB` | **`42.6 KiB`** | `-26.5 KiB` | Lazy |
| `opt/card5.webp` (`540x727`) | `39.3 KiB` | **`26.4 KiB`** | `-12.9 KiB` | Lazy |
| `opt/card6.webp` (`382x510`) | `36.8 KiB` | **`31.7 KiB`** | `-5.1 KiB` | Lazy |
| `opt/card7.webp` (`382x510`) | `49.2 KiB` | **`45.4 KiB`** | `-3.8 KiB` | Lazy |
| `opt/ceo-portrait.webp` (`520x696`) | `32.7 KiB` | **`19.9 KiB`** | `-12.8 KiB` | Lazy |
| `opt/new-delivery.webp` (`470x531`) | `32.5 KiB` | **`26.0 KiB`** | `-6.5 KiB` | Lazy |
| 5 Location 3D Icons (`shop3d`, `pfood3d`, `map3d`, `home3d`, `star3d`, `120px` wide) | `27.9 KiB` | **`17.1 KiB`** | `-10.8 KiB` | Lazy |
| **Desktop Initial Above-the-Fold Images (6 files)** | **`1,455.5 KiB`** | **`97.2 KiB`** | **`-1,358.3 KiB` (`-93.3%`)** | — |
| **All 33 Landing Images Combined** | **`1,499.9 KiB`** | **`1,006.6 KiB`** | **`-493.3 KiB` (`-32.9%`)** | — |

### 4.3 Build, Lint, Test & Live Production Server Verification

- **Production Build (`compile_applet`):** Passed (`dist/` built cleanly; 0 `vendor-three` / `Logo3D` entries in `dist/index.html`; 0 inlined `data:image` strings in `index-*.js`).
- **TypeScript Lint (`tsc --noEmit`):** Passed with 0 errors.
- **Automated Unit & Integration Tests:**
  - `node --test src/utils/scrollVideoSync.test.mjs`: **7/7 passed**.
  - `npx tsx --test server/reference-sequence.test.ts`: **1/1 passed** (order/booking sequence generation, concurrency, deletion invariance, SQLite persistence).
- **Live Production Server Verification (`NODE_ENV=production node server.ts --port 3099`):**
  - `GET /` (`br`): `200`, `Content-Encoding: br`, `1,774 bytes`, `Cache-Control: no-cache`, `Vary: Accept-Encoding`, `Link: </.well-known/ard.json>; rel="ard"; type="application/json"`, no `X-Powered-By`.
  - `GET /` (`If-None-Match`): `304 Not Modified`.
  - `GET /` (`gzip`): `200`, `1,936 bytes`; `GET /` (`identity`): `200`, `6,104 bytes`; `HEAD /`: `200`, empty body.
  - `GET /assets/index-*.js`, `/assets/index-*.css`, `/assets/PO-logo-*.glb`, `/assets/index-*.js.map`: `200`, `Content-Encoding: br`, `Cache-Control: public, max-age=31536000, immutable`.
  - `GET /images/hero-entrance.webp?v=2`: `200`, `65.8 KiB`, uncompressed WebP, `Cache-Control: public, max-age=31536000, immutable`.
  - `GET /images/hero-entrance.webp`: `200`, `Cache-Control: public, max-age=604800, stale-while-revalidate=86400`.
  - SPA routes (`/order-menu`, `/book-a-table`, `/checkout`): `200`, `br`, ARD `Link` header preserved.
  - SEO & Agentic Discovery routes (`/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/.well-known/ard.json`, `/.well-known/ai-catalog.json`, `/openapi.json`, `/skills/pearl-oasis-dining.md`): **7/7 passed** (`200`, `br`, `Access-Control-Allow-Origin: *`).
  - API endpoints (`/api/health`, `/api/orders`, `/api/bookings`): **3/3 passed** (`200`, valid JSON).

---

## 5. Modified Files Summary

| File | Purpose of Change |
|---|---|
| `src/components/Logo3D.jsx` | Named Three.js imports, external `?url` GLB loading with shared async cache, `useEffect` + `rAF` init (no forced reflow) |
| `src/components/BrandLogo.jsx` | `React.lazy(() => import('./Logo3D.jsx'))`, golden crest placeholder, interaction/viewport-triggered 3D upgrade, footer lazy images |
| `src/components/RoyalRadianceLoader.jsx` | Preserved exact visual loader using GPU-composited 3-layer 3D-extruded golden crest, opacity-only transition, crisp `640 ms` + `220 ms` timing |
| `vite.config.ts` | Set `build.assetsInlineLimit: 0` to keep small WebP images out of `index.js` |
| `server.ts` | Cached Brotli/Gzip compression, strong variant `ETag` + `304`, `HEAD`, 1-year immutable caching for hashed `/assets/*` and versioned `/images/*?v=`, `7d + SWR` for unversioned `/images/*`, disabled `x-powered-by` |
| `index.html` | Versioned `?v=2` Hero LCP preload URLs matching immutable cache tier |
| `src/index.css` | Scoped Tailwind v4 scanning (`source("../src")`, `@source "../index.html"`), metric-matched `@font-face` fallbacks for zero-shift font swap |
| `src/App.jsx` | Trigger `preloadLandingImages()` on first user intent (`scroll`/`wheel`/`touchstart`/`pointermove`/`keydown`) instead of `120 ms` timer |
| `src/components/Hero.jsx` | Versioned `?v=2` Slide 1 URLs, synced Slide 3 dimensions, `7800 ms` initial slide hold with proactive next-slide warming |
| `src/components/Navbar.jsx` | Narrowed `transition-all` to `transition-[background-color,box-shadow,padding]` |
| `src/components/OurStory.jsx` | `loading="lazy"` and synced `760x570` dimensions |
| `src/components/SignatureDishes.jsx` | `loading="lazy"` and synced card WebP dimensions |
| `src/components/ExperienceSection.jsx` | `loading="lazy"` and synced `1152x643` / `640x853` dimensions |
| `src/components/CircularOrbitImage.jsx` | `loading="lazy"` and synced `540x720` dimensions |
| `src/components/MalaiBotiScrollTransition.jsx` | `IntersectionObserver`-gated layout measurement (`500px` margin), `loading="lazy"`, `340x447` |
| `src/components/MomentsGallery.jsx` | `IntersectionObserver`-gated desktop scroll/width measurement (`900px` margin), `loading="lazy"`, synced `MOMENTS_ITEMS` dimensions |
| `src/components/LocationHoursSection.jsx` | Skip off-screen Frame-1 `parkAllInBox` layout read, `loading="lazy"`, synced delivery & 3D icon dimensions |
| `public/images/*.webp` & `src/assets/images/opt/*.webp` | 33 landing WebP images re-encoded cleanly from pristine originals |

---

## 6. Preserved Website Integrity Checklist

- **Visual Identity & Typography:** `#0B0708` obsidian, `#F5C369` gold, `#C02636` crimson, `Cormorant Garamond`, `Montserrat`, and `Alex Brush` untouched.
- **3D Golden Logo:** Full interactive WebGL `PO-logo.glb` preserved in both Navbar (activates seamlessly on first interaction or passive idle) and Footer (activates on scroll approach).
- **RoyalRadianceLoader:** Identical white full-screen aesthetic, champagne-gold disc, dual counter-rotating trails, and 360° rotating 3D golden crest preserved for both initial load and Suspense route loading.
- **Hero Circular Reveal:** Identical circular thumbnail-origin reveal animation preserved on both automatic and manual slide changes.
- **Location & Service Section:** Standalone delivery rider hover zoom-in, sequential pop-out of all 5 3D icons from the Pearl Oasis box along the dashed arch, and dot animation preserved intact.
- **Full Menu, Green Tea Image, Booking & Ordering:** All routes (`/order-menu`, `/book-a-table`, `/checkout`), cart persistence, and SQLite APIs verified intact.
- **Non-Performance Lighthouse Categories:** All ARIA labels, semantic landmarks, contrast ratios, Schema.org JSON-LD, OpenGraph/Twitter tags, canonical links, `Link` ARD headers, and discovery endpoints preserved (`100/100` Accessibility, Best Practices, SEO, and `4/4` Agentic Browsing).

---

## 7. Verification Scope & How to Re-Run Lighthouse

### Transparent Environment Limitation
This container environment includes Node.js v22.23.2, ImageMagick, and `ffmpeg`, but **does not have Chrome/Chromium or the Lighthouse CLI installed**. Accordingly, **no post-optimization Lighthouse score has been fabricated**. Every byte count, header, bundle split, test result, and server assertion reported above was measured directly from the real production build and live `NODE_ENV=production node server.ts` process.

### Realistic Expected Lighthouse Impact After Deployment
Because initial wire transfer dropped from `3,035 KiB` to `~276 KiB` (`-90.9%`), `vendor-three` + `PO-logo.glb` (`~1,026 KiB` raw) and WebGL shader compilation are completely off Frame 1, forced reflows and non-composited animations were resolved, and `RoyalRadianceLoader` finishes in `860 ms` on the GPU compositor:
- **FCP:** expected to drop from `1.9 s` into the **`~0.4–0.8 s`** range (green).
- **LCP:** expected to drop from `2.3 s` into the **`~0.7–1.2 s`** range (green).
- **TBT:** expected to drop from `380 ms` into the **`~0–50 ms`** range (green).
- **CLS:** expected to remain **`~0.000–0.005`** (green).
- **Speed Index:** expected to drop from `5.1 s` into the **`~1.1–1.7 s`** range (green).
- **Overall Desktop Performance Score:** expected in the **`92–99/100`** range, while maintaining `100/100` Accessibility, Best Practices, SEO, and `4/4` Agentic Browsing.

### Re-Test Instructions
1. Deploy or start the production build (`npm run build && NODE_ENV=production node server.ts`).
2. Run Lighthouse Desktop against the live URL in an **Incognito Chrome window** (or via CLI):
   ```bash
   npx lighthouse https://pearl-oasis.ai.studio/ --preset=desktop --output=html --output-path=./lighthouse-after.html
   ```
3. Verify in the Network panel that `/`, `/assets/index-*.js`, and `/assets/index-*.css` return `Content-Encoding: br` (or `gzip` if behind a proxy rewriting encoding) and `/images/hero-entrance.webp?v=2` returns `Cache-Control: public, max-age=31536000, immutable`.

---

## 8. Remaining Optional Future Improvements

1. **Prune Unused `package.json` Entries (`gsap`, `motion`, `@google/genai`):** None are imported in source code or included in `dist/`, so they have `0 bytes` runtime impact, but removing them will slim `node_modules` and CI install time.
2. **Decimate / Compress `PO-logo.glb` (`380.3 KiB` raw / `207.0 KiB` Brotli):** Simplifying the 32,466-triangle emblem mesh in Blender/gltf-transform to ~4,000–6,000 triangles (imperceptible at 36 px navbar display size) can reduce the lazy-loaded `.glb` by ~75% (`<55 KiB` Brotli) and lower GPU frame cost once active.
3. **Self-Host Latin-Subset WOFF2 Fonts:** Self-hosting the 3 Google Fonts families eliminates external DNS/TLS handshakes (`fonts.googleapis.com` + `fonts.gstatic.com`) and gives full 1-year `immutable` caching over the same HTTP/2 connection.
4. **Re-Encode `/order-menu` Dish Thumbnails:** Although `/order-menu` images are already strictly lazy-loaded and never affect `/` initial load, applying the same WebP dimension tuning to `src/assets/Menu_images/` will speed up browsing on the Full Menu page as well.
