import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import logoText1xImg from '../assets/images/opt/logo-text-1x.webp';
import logoText130Img from '../assets/images/opt/logo-text-130.webp';
import logoTextImg from '../assets/images/opt/logo-text.webp';
import royalCrestImg from '../assets/images/opt/royal-crest-logo.webp?inline';

// Code-split Three.js + PO-logo.glb completely out of the initial critical startup bundle
const Logo3D = lazy(() => import('./Logo3D.jsx'));

// Once activated during the session, keep 3D navbar logo active across page switches
// without reverting to a smaller static placeholder or resetting size.
let has3DLogoActivated = false;

function CrestPlaceholder({ loading = 'eager', className = '' }) {
  return (
    <div
      className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <img
        src={royalCrestImg}
        alt=""
        width={72}
        height={96}
        decoding="sync"
        loading={loading}
        className="w-full h-full object-contain object-center drop-shadow-[0_2px_12px_rgba(255,215,0,0.55)]"
      />
    </div>
  );
}

export default function BrandLogo({ variant = "navbar", className = "" }) {
  const wrapperRef = useRef(null);
  const [shouldMount3D, setShouldMount3D] = useState(
    () => variant !== 'footer' && has3DLogoActivated
  );
  const [is3DLoaded, setIs3DLoaded] = useState(false);
  const imgLoading = variant === 'footer' ? 'lazy' : 'eager';

  const handle3DLoaded = useCallback(() => {
    setIs3DLoaded(true);
  }, []);

  useEffect(() => {
    if (variant === 'footer') {
      const el = wrapperRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') {
        setShouldMount3D(true);
        return undefined;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setShouldMount3D(true);
            observer.disconnect();
          }
        },
        { rootMargin: '250px 0px' }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }

    if (has3DLogoActivated) {
      setShouldMount3D(true);
      return undefined;
    }

    // Navbar 3D emblem: upgrade to live WebGL Three.js PO-logo.glb immediately on first user
    // interaction (or gracefully after initial load settles) so initial LCP/TBT stays 0 ms WebGL cost.
    let cancelled = false;
    let idleId = null;
    let timerId = null;

    const cleanupListeners = () => {
      window.removeEventListener('pointermove', onUserIntent);
      window.removeEventListener('scroll', onUserIntent);
      window.removeEventListener('wheel', onUserIntent);
      window.removeEventListener('touchstart', onUserIntent);
      window.removeEventListener('keydown', onUserIntent);
    };

    const mount = () => {
      if (cancelled) return;
      cleanupListeners();
      has3DLogoActivated = true;
      setShouldMount3D(true);
    };

    function onUserIntent() {
      if (cancelled) return;
      cleanupListeners();
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      if ('requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(mount, { timeout: 600 });
      } else {
        timerId = window.setTimeout(mount, 120);
      }
    }

    window.addEventListener('pointermove', onUserIntent, { passive: true, once: true });
    window.addEventListener('scroll', onUserIntent, { passive: true, once: true });
    window.addEventListener('wheel', onUserIntent, { passive: true, once: true });
    window.addEventListener('touchstart', onUserIntent, { passive: true, once: true });
    window.addEventListener('keydown', onUserIntent, { passive: true, once: true });

    // Passive fallback so even hands-off visitors see the rotating 3D WebGL logo after load settles
    timerId = window.setTimeout(() => {
      if (cancelled) return;
      if ('requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(mount, { timeout: 1200 });
      } else {
        mount();
      }
    }, 8500);

    return () => {
      cancelled = true;
      cleanupListeners();
      if (idleId !== null && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [variant]);

  return (
    <div
      ref={wrapperRef}
      className={`relative inline-flex flex-col items-center justify-center select-none group ${className}`}
    >
      {/* 3D Rotating Golden Emblem directly above "Pearl Oasis" */}
      <div
        className="relative z-10 flex items-center justify-center pointer-events-none w-8 h-8 sm:w-9 sm:h-9 shrink-0"
        style={{
          transform: 'translateX(-2px)',
          marginBottom: '-8px',
        }}
        aria-hidden="true"
      >
        {!is3DLoaded && (
          <CrestPlaceholder loading={imgLoading} className="absolute inset-0" />
        )}
        {shouldMount3D && (
          <Suspense fallback={null}>
            <Logo3D
              className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-[0_2px_12px_rgba(255,215,0,0.55)]"
              showLoadingSpinner={false}
              onLoaded={handle3DLoaded}
            />
          </Suspense>
        )}
      </div>

      {/* Brand Text Logo Image: Pearl Oasis RESTAURANT */}
      <img
        src={logoText1xImg}
        srcSet={`${logoText1xImg} 90w, ${logoText130Img} 130w, ${logoTextImg} 180w`}
        sizes="(min-width: 768px) 90px, (min-width: 640px) 81px, 72px"
        alt="Pearl Oasis Restaurant"
        width="90"
        height="40"
        decoding="async"
        className="h-8 sm:h-9 md:h-10 max-h-[42px] w-auto object-contain transition-opacity duration-300 filter drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] group-hover:brightness-110"
        loading={imgLoading}
      />
    </div>
  );
}
