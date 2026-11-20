import React, { useEffect, useId, useRef, useState } from 'react';
import { RESTAURANT_INFO } from '../data/restaurantData.js';
import { MapPin, Phone, Clock, ExternalLink } from 'lucide-react';
import deliveryRiderImg from '../assets/images/opt/new-delivery.webp';
import shopIconImg from '../assets/images/opt/shop3d.webp';
import foodIconImg from '../assets/images/opt/pfood3d.webp';
import mapIconImg from '../assets/images/opt/map3d.webp';
import homeIconImg from '../assets/images/opt/home3d.webp';
import starIconImg from '../assets/images/opt/star3d.webp';

const MAP_DIRECT_URL = RESTAURANT_INFO.mapsUrl || 'https://maps.app.goo.gl/LeJogix9azNPMHiq7';

// SVG viewBox is 500 x 430 (aspect 1 / 0.86) so both left card & right showcase fit comfortably in one viewport
const ARCH_PATH_D = 'M 47.5 176.3 A 207.5 173 0 0 1 452.5 176.3';

// Origin point inside the "PEARL OASIS" delivery box on the rider's scooter (in showcase % coordinates)
const BOX_ORIGIN = { x: 0.304, y: 0.52 };

// Strict non-overlapping sequential emergence timings (each icon seats cleanly before the next launches)
const ICON_DURATION_MS = 560;
const ICON_GAP_MS = 40;
const FIRST_ICON_START_MS = 100;

const ARCH_DRAW_START_MS = FIRST_ICON_START_MS + ICON_DURATION_MS; // 660ms (right as Shop seats)
const ARCH_DRAW_END_MS = FIRST_ICON_START_MS + 4 * (ICON_DURATION_MS + ICON_GAP_MS) + ICON_DURATION_MS; // 3060ms (right as Star seats)
const DOT_START_DELAY_MS = ARCH_DRAW_END_MS + 140; // 3200ms
const DOT_SWEEP_MS = 7000;
const DOT_PAUSE_MS = 400;

const ARCH_FEATURE_BADGES = [
  {
    id: 'shop',
    src: shopIconImg,
    alt: 'Pearl Oasis Restaurant',
    width: 120,
    height: 105,
    positionClass: 'absolute left-[9.5%] top-[41%] -translate-x-1/2 -translate-y-1/2',
    finalX: 0.095,
    finalY: 0.41,
    ctrlX: 0.18,
    ctrlY: 0.27,
    startMs: FIRST_ICON_START_MS,
    durationMs: ICON_DURATION_MS,
    floatPeriodSec: 3.3,
  },
  {
    id: 'food',
    src: foodIconImg,
    alt: 'Freshly Prepared Specialties',
    width: 120,
    height: 112,
    positionClass: 'absolute left-[23.5%] top-[19%] -translate-x-1/2 -translate-y-1/2',
    finalX: 0.235,
    finalY: 0.19,
    ctrlX: 0.28,
    ctrlY: 0.28,
    startMs: FIRST_ICON_START_MS + (ICON_DURATION_MS + ICON_GAP_MS),
    durationMs: ICON_DURATION_MS,
    floatPeriodSec: 3.8,
  },
  {
    id: 'map',
    src: mapIconImg,
    alt: 'Kohat City Centre Location',
    width: 120,
    height: 103,
    positionClass: 'absolute left-1/2 top-[9.5%] -translate-x-1/2 -translate-y-1/2',
    finalX: 0.5,
    finalY: 0.095,
    ctrlX: 0.32,
    ctrlY: 0.17,
    startMs: FIRST_ICON_START_MS + 2 * (ICON_DURATION_MS + ICON_GAP_MS),
    durationMs: ICON_DURATION_MS,
    floatPeriodSec: 3.5,
  },
  {
    id: 'home',
    src: homeIconImg,
    alt: 'Doorstep Delivery Service',
    width: 120,
    height: 108,
    positionClass: 'absolute left-[76.5%] top-[19%] -translate-x-1/2 -translate-y-1/2',
    finalX: 0.765,
    finalY: 0.19,
    ctrlX: 0.44,
    ctrlY: 0.06,
    startMs: FIRST_ICON_START_MS + 3 * (ICON_DURATION_MS + ICON_GAP_MS),
    durationMs: ICON_DURATION_MS,
    floatPeriodSec: 4.1,
  },
  {
    id: 'rating',
    src: starIconImg,
    alt: '5-Star Rated Dining Experience',
    width: 120,
    height: 112,
    positionClass: 'absolute left-[90.5%] top-[41%] -translate-x-1/2 -translate-y-1/2',
    finalX: 0.905,
    finalY: 0.41,
    ctrlX: 0.54,
    ctrlY: 0.04,
    startMs: FIRST_ICON_START_MS + 4 * (ICON_DURATION_MS + ICON_GAP_MS),
    durationMs: ICON_DURATION_MS,
    floatPeriodSec: 3.6,
  },
];

// Silky C1-continuous easing: gentle lift from the box and feather-soft settle into the arch slot
function easeSmoothLaunch(t) {
  const easeInOutCubic = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOutCubic = 1 - Math.pow(1 - t, 3);
  return 0.55 * easeInOutCubic + 0.45 * easeOutCubic;
}

export default function LocationHoursSection() {
  const showcaseRef = useRef(null);
  const archPathRef = useRef(null);
  const archMaskPathRef = useRef(null);
  const dotRef = useRef(null);
  const boxPulseRef = useRef(null);
  const badgeMotionRefs = useRef([]);
  const wheelsSvgRef = useRef(null);
  const wheelUid = useId().replace(/:/g, '');
  const wasActiveRef = useRef(false);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isShowcaseActive, setIsShowcaseActive] = useState(() => prefersReducedMotion);
  const [animationCycle, setAnimationCycle] = useState(0);

  // Respect user reduced-motion preference dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => {
      setPrefersReducedMotion(event.matches);
      if (event.matches) {
        setIsShowcaseActive(true);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Pause SVG wheel animations when reduced motion is enabled
  useEffect(() => {
    const svgEl = wheelsSvgRef.current;
    if (!svgEl) return;
    const isReduced =
      prefersReducedMotion ||
      (typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
    if (isReduced) {
      svgEl.pauseAnimations?.();
    } else {
      svgEl.unpauseAnimations?.();
    }
  }, [prefersReducedMotion]);

  // Re-trigger the full Pearl Oasis box emergence sequence every time the user enters this section
  useEffect(() => {
    if (prefersReducedMotion) {
      setIsShowcaseActive(true);
      return undefined;
    }

    const showcaseEl = showcaseRef.current;
    if (!showcaseEl) return undefined;

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsShowcaseActive(true);
      setAnimationCycle((prev) => prev + 1);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (!wasActiveRef.current && entry.isIntersecting && entry.intersectionRatio >= 0.2) {
          wasActiveRef.current = true;
          setIsShowcaseActive(true);
          setAnimationCycle((prev) => prev + 1);
        } else if (wasActiveRef.current && !entry.isIntersecting) {
          wasActiveRef.current = false;
          setIsShowcaseActive(false);
        }
      },
      { threshold: [0, 0.2] }
    );

    observer.observe(showcaseEl);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  // Unified 60fps GPU-composited choreography:
  // 1) Smooth quadratic-Bézier pop-out from Pearl Oasis box (strictly one-by-one)
  // 2) Seamless transition into calm sinusoidal floating after each badge seats
  // 3) Synchronized left-to-right dashed gold arch reveal
  // 4) Unhurried, strictly left-to-right glowing circle dot loop
  useEffect(() => {
    const showcaseEl = showcaseRef.current;
    const pathEl = archPathRef.current;
    const maskPathEl = archMaskPathRef.current;
    const dotEl = dotRef.current;
    const pulseEl = boxPulseRef.current;

    if (!showcaseEl || !pathEl || !maskPathEl || !dotEl) return undefined;

    // Helper to park badges inside the Pearl Oasis box
    const parkAllInBox = () => {
      const width = showcaseEl.clientWidth || 460;
      const height = showcaseEl.clientHeight || width * 0.86;
      ARCH_FEATURE_BADGES.forEach((badge, idx) => {
        const el = badgeMotionRefs.current[idx];
        if (!el) return;
        const dx = (BOX_ORIGIN.x - badge.finalX) * width;
        const dy = (BOX_ORIGIN.y - badge.finalY) * height;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(0.2)`;
        el.style.opacity = '0';
      });
      maskPathEl.setAttribute('stroke-dashoffset', '100');
      dotEl.setAttribute('opacity', '0');
      if (pulseEl) {
        pulseEl.style.opacity = '0';
        pulseEl.style.transform = 'scale(0.5)';
      }
    };

    // Helper to place everything statically for reduced motion
    const settleStatic = () => {
      ARCH_FEATURE_BADGES.forEach((_, idx) => {
        const el = badgeMotionRefs.current[idx];
        if (!el) return;
        el.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
        el.style.opacity = '1';
      });
      maskPathEl.setAttribute('stroke-dashoffset', '0');
      dotEl.setAttribute('opacity', '0');
      if (pulseEl) {
        pulseEl.style.opacity = '0';
      }
    };

    if (prefersReducedMotion) {
      settleStatic();
      return undefined;
    }

    if (!isShowcaseActive) {
      // On initial mount (before user ever enters this section), badges are already opacity-0.
      // Avoid measuring showcaseEl.clientWidth/clientHeight off-screen during initial page load.
      if (animationCycle > 0) {
        parkAllInBox();
      }
      return undefined;
    }

    const totalLength = pathEl.getTotalLength();
    const startPoint =
      Number.isFinite(totalLength) && totalLength > 0 ? pathEl.getPointAtLength(0) : { x: 47.5, y: 176.3 };
    dotEl.setAttribute('cx', startPoint.x.toFixed(2));
    dotEl.setAttribute('cy', startPoint.y.toFixed(2));

    // Park cleanly on frame 0 before launching
    parkAllInBox();

    let rafId = null;
    let startTimestamp = null;
    let boxW = showcaseEl.clientWidth || 460;
    let boxH = showcaseEl.clientHeight || boxW * 0.86;

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        boxW = showcaseEl.clientWidth || 460;
        boxH = showcaseEl.clientHeight || boxW * 0.86;
      });
      resizeObserver.observe(showcaseEl);
    }

    const archDrawSpanMs = ARCH_DRAW_END_MS - ARCH_DRAW_START_MS;
    const dotCycleMs = DOT_SWEEP_MS + DOT_PAUSE_MS;

    const tick = (now) => {
      if (startTimestamp === null) {
        startTimestamp = now;
      }
      const elapsed = now - startTimestamp;

      // 1. Update each of the 5 badges along its smooth quadratic Bézier curve & post-landing float
      let activeBoxGlow = 0;
      for (let idx = 0; idx < ARCH_FEATURE_BADGES.length; idx += 1) {
        const badge = ARCH_FEATURE_BADGES[idx];
        const el = badgeMotionRefs.current[idx];
        if (!el) continue;

        if (elapsed < badge.startMs) {
          const dx = (BOX_ORIGIN.x - badge.finalX) * boxW;
          const dy = (BOX_ORIGIN.y - badge.finalY) * boxH;
          el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(0.2)`;
          el.style.opacity = '0';
        } else if (elapsed < badge.startMs + badge.durationMs) {
          const rawT = (elapsed - badge.startMs) / badge.durationMs;
          const u = easeSmoothLaunch(rawT);
          const inv = 1 - u;

          // Smooth quadratic Bézier from Pearl Oasis box -> elevated arc control point -> arch seat
          const curX = inv * inv * BOX_ORIGIN.x + 2 * inv * u * badge.ctrlX + u * u * badge.finalX;
          const curY = inv * inv * BOX_ORIGIN.y + 2 * inv * u * badge.ctrlY + u * u * badge.finalY;
          const dx = (curX - badge.finalX) * boxW;
          const dy = (curY - badge.finalY) * boxH;

          const scale = 0.2 + 0.8 * (1 - Math.pow(1 - rawT, 3));
          const opacity = Math.min(1, rawT / 0.16);

          el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);

          // Soft warm shimmer at the Pearl Oasis box lid right as each icon emerges
          if (rawT < 0.45) {
            const pulseT = rawT / 0.45;
            activeBoxGlow = Math.max(activeBoxGlow, Math.sin(pulseT * Math.PI));
          }
        } else {
          // Seamless handoff from landing (y=0, velocity=0) into gentle continuous vertical float
          const floatSec = (elapsed - (badge.startMs + badge.durationMs)) / 1000;
          const floatY = -((1 - Math.cos((floatSec * Math.PI * 2) / badge.floatPeriodSec)) * 3.2);
          el.style.transform = `translate3d(0px, ${floatY.toFixed(2)}px, 0) scale(1)`;
          el.style.opacity = '1';
        }
      }

      // 2. Subtle warm golden pulse at the Pearl Oasis box opening during each pop-out
      if (pulseEl) {
        pulseEl.style.opacity = (activeBoxGlow * 0.85).toFixed(3);
        const pulseScale = 0.55 + activeBoxGlow * 0.55;
        pulseEl.style.transform = `scale(${pulseScale.toFixed(3)})`;
      }

      // 3. Draw the dashed gold arch smoothly left-to-right in lockstep with icons settling
      if (elapsed <= ARCH_DRAW_START_MS) {
        maskPathEl.setAttribute('stroke-dashoffset', '100');
      } else if (elapsed < ARCH_DRAW_END_MS) {
        const archT = (elapsed - ARCH_DRAW_START_MS) / archDrawSpanMs;
        const offset = 100 * (1 - archT);
        maskPathEl.setAttribute('stroke-dashoffset', offset.toFixed(2));
      } else {
        maskPathEl.setAttribute('stroke-dashoffset', '0');
      }

      // 4. Slow, calm, strictly left-to-right glowing circle dot along the dashed arch
      if (elapsed < DOT_START_DELAY_MS || !Number.isFinite(totalLength) || totalLength <= 0) {
        dotEl.setAttribute('opacity', '0');
      } else {
        const loopTime = (elapsed - DOT_START_DELAY_MS) % dotCycleMs;
        if (loopTime <= DOT_SWEEP_MS) {
          const linearT = loopTime / DOT_SWEEP_MS;
          const smoothT = 0.28 * linearT + 0.72 * (0.5 - 0.5 * Math.cos(Math.PI * linearT));
          const point = pathEl.getPointAtLength(smoothT * totalLength);
          dotEl.setAttribute('cx', point.x.toFixed(2));
          dotEl.setAttribute('cy', point.y.toFixed(2));

          let opacity = 1;
          if (linearT < 0.06) {
            opacity = linearT / 0.06;
          } else if (linearT > 0.92) {
            opacity = Math.max(0, (1 - linearT) / 0.08);
          }
          dotEl.setAttribute('opacity', opacity.toFixed(3));
        } else {
          dotEl.setAttribute('cx', startPoint.x.toFixed(2));
          dotEl.setAttribute('cy', startPoint.y.toFixed(2));
          dotEl.setAttribute('opacity', '0');
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [isShowcaseActive, animationCycle, prefersReducedMotion]);

  return (
    <section
      id="contact"
      aria-label="Location and Service Hours"
      className="relative scroll-mt-16 bg-[#0B0708] py-8 sm:py-10 lg:py-11 px-4 sm:px-6 lg:px-8 overflow-x-clip border-b border-[#C9A45C]/20"
    >
      {/* Ambient Burgundy Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(68,20,28,0.34)_0%,rgba(11,7,8,1)_72%)] pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Compact Centered Section Header so Header + Left Card + Right Delivery Showcase all fit in one viewport */}
        <div className="max-w-2xl mx-auto text-center flex flex-col items-center mb-5 sm:mb-6 lg:mb-7">
          <div className="w-20 h-[1px] bg-gradient-to-r from-transparent via-[#C9A45C] to-transparent mb-2" />
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#F5C369] font-semibold mb-1">
            VISIT PEARL OASIS
          </p>
          <h2 className="font-serif-heading text-2xl sm:text-3xl lg:text-4xl text-[#F8F3E8] font-normal leading-tight [text-wrap:balance]">
            Location &amp; Service Hours
          </h2>
        </div>

        {/* Balanced Side-by-Side Grid: Both Left Card & Right Rider Showcase Visible Together in Viewport */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 xl:gap-10 items-center">
          {/* LEFT SIDE: Unified Luxury Information Card */}
          <div className="md:col-span-6 relative bg-[#18080B]/95 border border-[#C9A45C]/35 rounded-2xl p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#C9A45C]/70 to-transparent"
            />

            {/* Card Header */}
            <div className="flex flex-wrap items-start justify-between gap-2.5 pb-3.5 border-b border-[#C9A45C]/20">
              <div>
                <h3 className="font-serif-heading text-xl sm:text-2xl lg:text-[26px] text-[#F8F3E8] font-normal leading-tight">
                  Visit &amp; Contact Us
                </h3>
                <p className="text-xs text-[#D8C5B8]/80 mt-0.5">
                  Pearl Oasis, Kohat City Centre
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#240C11] border border-[#C9A45C]/45 text-[10px] uppercase tracking-[0.18em] text-[#F5C369] font-semibold shrink-0">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#F5C369]" />
                OPEN DAILY
              </span>
            </div>

            {/* Ordered Info Details */}
            <div className="mt-4 space-y-3.5">
              {/* 1. Address */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#240C11] border border-[#C9A45C]/35 flex items-center justify-center shrink-0 text-[#F5C369]">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#C9A45C] font-semibold mb-0.5">
                    Address
                  </div>
                  <p className="text-xs sm:text-sm text-[#F8F3E8] leading-relaxed">
                    {RESTAURANT_INFO.address}
                  </p>
                </div>
              </div>

              {/* 2. Phone Number */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#240C11] border border-[#C9A45C]/35 flex items-center justify-center shrink-0 text-[#F5C369]">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#C9A45C] font-semibold mb-0.5">
                    Phone Number
                  </div>
                  <a
                    href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, '')}`}
                    className="font-sans text-sm sm:text-base text-[#F5C369] hover:text-[#F8F3E8] font-semibold tabular-nums tracking-wide transition-colors duration-200 inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369] focus-visible:ring-offset-2 focus-visible:ring-offset-[#18080B] rounded-sm"
                  >
                    {RESTAURANT_INFO.phone}
                  </a>
                </div>
              </div>

              {/* 3. Service Hours */}
              <div className="rounded-xl bg-[#240C11]/75 border border-[#C9A45C]/25 p-3.5">
                <div className="flex items-center gap-2 mb-2.5">
                  <Clock className="w-3.5 h-3.5 text-[#F5C369] shrink-0" aria-hidden="true" />
                  <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#C9A45C] font-semibold">
                    Service Hours
                  </span>
                </div>

                <dl className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <dt className="text-xs sm:text-[13px] text-[#D8C5B8] font-light">
                      Daily Operating Hours
                    </dt>
                    <dd className="font-sans text-xs sm:text-[13px] text-[#F5C369] font-semibold tabular-nums tracking-wide">
                      {RESTAURANT_INFO.openingHours.hours}
                    </dd>
                  </div>

                  <div className="pt-2 border-t border-[#C9A45C]/20 flex flex-wrap items-baseline justify-between gap-2">
                    <dt className="text-xs sm:text-[13px] text-[#D8C5B8] font-light">
                      Friday Prayer Break
                    </dt>
                    <dd className="font-sans text-xs sm:text-[13px] text-[#F8F3E8] font-medium tabular-nums tracking-wide">
                      {RESTAURANT_INFO.openingHours.fridayBreak}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* 4. Get Directions CTA Button */}
              <div className="pt-0.5">
                <a
                  href={MAP_DIRECT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] py-2.5 px-5 rounded-full bg-gradient-to-r from-[#8A1826] via-[#A81E2E] to-[#C02636] hover:from-[#9B1C28] hover:to-[#D12B3D] hover:brightness-110 text-[#F8F3E8] font-semibold text-xs uppercase tracking-[0.1em] transition-all duration-200 shadow-[0_8px_24px_rgba(186,37,53,0.4)] hover:shadow-[0_10px_28px_rgba(186,37,53,0.58)] hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369] focus-visible:ring-offset-2 focus-visible:ring-offset-[#18080B] cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-[#F5C369] shrink-0" aria-hidden="true" />
                  <span>Get directions on Google Map</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#F8F3E8]/85 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Viewport-Balanced Delivery Rider + Smooth Sequential Box-Emergence Badges + Dashed SVG Arc */}
          <div className="md:col-span-6 flex items-center justify-center">
            <div
              ref={showcaseRef}
              className="relative w-full max-w-[390px] sm:max-w-[430px] md:max-w-[420px] lg:max-w-[475px] xl:max-w-[500px] mx-auto aspect-[1/0.86] flex items-end justify-center pt-10 sm:pt-12 select-none"
            >
              {/* Soft Ambient Gold/Burgundy Halo Behind Rider */}
              <div
                aria-hidden="true"
                className="absolute inset-x-[10%] bottom-[2%] top-[18%] rounded-full bg-[radial-gradient(circle,rgba(201,164,92,0.16)_0%,rgba(56,16,23,0.22)_48%,transparent_72%)] pointer-events-none"
              />

              {/* Dashed Gold SVG Arch (Draws Left -> Right) & Slower Left-to-Right Traveling Dot */}
              <svg
                aria-hidden="true"
                viewBox="0 0 500 430"
                fill="none"
                className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible"
              >
                <defs>
                  <linearGradient id="locationArchGoldGradient" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.4" />
                    <stop offset="50%" stopColor="#F5C369" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.4" />
                  </linearGradient>
                  <filter id="locationDotGlow" x="-100%" y="-100%" width="300%" height="300%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <mask
                    id="locationArchRevealMask"
                    maskUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="500"
                    height="430"
                  >
                    <path
                      ref={archMaskPathRef}
                      d={ARCH_PATH_D}
                      pathLength="100"
                      stroke="#FFFFFF"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray="100"
                      strokeDashoffset={prefersReducedMotion ? '0' : '100'}
                    />
                  </mask>
                </defs>

                <path
                  ref={archPathRef}
                  d={ARCH_PATH_D}
                  stroke="url(#locationArchGoldGradient)"
                  strokeWidth="2"
                  strokeDasharray="6 7"
                  strokeLinecap="round"
                  mask="url(#locationArchRevealMask)"
                />

                <circle
                  ref={dotRef}
                  cx="47.5"
                  cy="176.3"
                  r="5.2"
                  fill="#F5C369"
                  opacity="0"
                  filter="url(#locationDotGlow)"
                />
              </svg>

              {/* Warm Golden Shimmer Pulse at the Pearl Oasis Box Opening as Each Icon Emerges */}
              <div
                aria-hidden="true"
                className="absolute left-[30.4%] top-[47%] -translate-x-1/2 -translate-y-1/2 z-25 pointer-events-none"
              >
                <div
                  ref={boxPulseRef}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[radial-gradient(circle,rgba(245,195,105,0.52)_0%,rgba(201,164,92,0.18)_46%,transparent_72%)] opacity-0 will-change-[transform,opacity]"
                />
              </div>

              {/* 5 Circular Feature Badges (Layer 1: Fixed Arch Slot, Layer 2: Silky GPU Bézier Emergence + Gentle Float) */}
              {ARCH_FEATURE_BADGES.map((badge, idx) => (
                <div key={badge.id} className={`${badge.positionClass} z-30 pointer-events-none`}>
                  <div
                    ref={(node) => {
                      badgeMotionRefs.current[idx] = node;
                    }}
                    className={`will-change-[transform,opacity] ${
                      prefersReducedMotion ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <div className="pointer-events-auto w-12 h-12 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-16 lg:h-16 xl:w-[70px] xl:h-[70px] rounded-full bg-[#18080B]/90 backdrop-blur-md border-2 border-[#C9A45C]/80 hover:border-[#F5C369] shadow-[0_4px_22px_rgba(201,164,92,0.35)] flex items-center justify-center p-2 sm:p-2.5 transition-colors duration-300">
                      <img
                        src={badge.src}
                        alt={badge.alt}
                        width={badge.width}
                        height={badge.height}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        className="w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 xl:w-11 xl:h-11 object-contain pointer-events-none"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {/* Central Standalone Delivery Rider Image — Smooth Slight Size Increase on Hover */}
              <div className="scooter relative z-20 w-[72%] sm:w-[74%] max-w-[365px] -mb-[7%] origin-center cursor-pointer transition-[transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.08] will-change-transform drop-shadow-[0_22px_32px_rgba(0,0,0,0.7)] hover:drop-shadow-[0_28px_40px_rgba(201,164,92,0.28)]">
                <img
                  src={deliveryRiderImg}
                  alt="Pearl Oasis express delivery rider on scooter"
                  width={470}
                  height={531}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  className="block w-full h-auto"
                />
                <svg
                  ref={wheelsSvgRef}
                  className="wheels absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 470 531"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id={`${wheelUid}-lip`}
                      gradientUnits="userSpaceOnUse"
                      x1="-100"
                      y1="-100"
                      x2="100"
                      y2="100"
                    >
                      <stop offset="0" stopColor="#d9dce0" />
                      <stop offset=".5" stopColor="#7d8187" />
                      <stop offset="1" stopColor="#c3c6cb" />
                    </linearGradient>
                    <linearGradient id={`${wheelUid}-sp`} x1="0" x2="1">
                      <stop offset="0" stopColor="#8b8f95" />
                      <stop offset=".5" stopColor="#dfe2e6" />
                      <stop offset="1" stopColor="#8b8f95" />
                    </linearGradient>
                    <path id={`${wheelUid}-spoke`} d="M-9 0L-6-88H6L9 0Z" fill={`url(#${wheelUid}-sp)`} />
                    <g id={`${wheelUid}-w`}>
                      <circle r="112" fill="#161616" />
                      <circle r="100" fill={`url(#${wheelUid}-lip)`} />
                      <circle r="88" fill="#3d4044" stroke="#25272a" strokeWidth="3" />
                      <use href={`#${wheelUid}-spoke`} />
                      <use href={`#${wheelUid}-spoke`} transform="rotate(72)" />
                      <use href={`#${wheelUid}-spoke`} transform="rotate(144)" />
                      <use href={`#${wheelUid}-spoke`} transform="rotate(216)" />
                      <use href={`#${wheelUid}-spoke`} transform="rotate(288)" />
                    </g>
                    <mask id={`${wheelUid}-mr`} maskUnits="userSpaceOnUse" x="0" y="0" width="470" height="531">
                      <rect width="470" height="531" />
                      <ellipse cx="138" cy="417.5" rx="32.5" ry="30.2" fill="#fff" />
                      <ellipse cx="138" cy="417.5" rx="5.8" ry="5.4" />
                      <polygon points="100.5,395.5 113,391.5 135,395.5 177,414.5 177.5,428 163.5,431 135,421.5 102,407.5" />
                      <polygon points="127.5,386.2 160,386.2 160,405 127.5,405" />
                    </mask>
                    <mask id={`${wheelUid}-mf`} maskUnits="userSpaceOnUse" x="0" y="0" width="470" height="531">
                      <rect width="470" height="531" />
                      <ellipse cx="410.5" cy="417.5" rx="34.2" ry="32.3" fill="#fff" />
                      <ellipse cx="410.5" cy="417.5" rx="10.4" ry="9.8" />
                      <polygon points="389.5,367.5 401.2,371.2 418,411.2 418,420 405,420 394.5,407.5" />
                      <polygon points="385.5,404.5 405,404.5 405,417.5 385.5,417.5" />
                      <polygon points="360,380 405,380 405,400 400,413.8 360,413.8" />
                    </mask>
                  </defs>
                  <g mask={`url(#${wheelUid}-mr)`}>
                    <g transform="translate(138 417.5) scale(.29 .27)">
                      <use href={`#${wheelUid}-w`}>
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0"
                          to="360"
                          dur=".55s"
                          repeatCount="indefinite"
                        />
                      </use>
                    </g>
                  </g>
                  <g mask={`url(#${wheelUid}-mf)`}>
                    <g transform="translate(410.5 417.5) scale(.305 .288)">
                      <use href={`#${wheelUid}-w`}>
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0"
                          to="360"
                          dur=".55s"
                          repeatCount="indefinite"
                        />
                      </use>
                    </g>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
