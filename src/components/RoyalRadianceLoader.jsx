import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import LoaderLogo3D from './LoaderLogo3D.jsx';

// Helper to build a circular SVG arc path centered at (cx, cy) from startDeg to endDeg
function describeCircularArc(cx, cy, radius, startDeg, endDeg) {
  const startRad = ((startDeg - 90) * Math.PI) / 180;
  const endRad = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy + radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy + radius * Math.sin(endRad);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg >= startDeg ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

// Single compact inner circle radius centered at (200, 200) inside 400x400 viewBox
const INNER_RADIUS = 64;

// Regal 360-degree 3D rotation speed in radians/second (~0.82s initial, ~1.1s transition)
const INITIAL_ROTATION_SPEED = (Math.PI * 2) / 0.82;
const TRANSITION_ROTATION_SPEED = (Math.PI * 2) / 1.1;

// Top-anchored luminous node trails along the inner circle (rotated smoothly 360 deg via outer container)
const INNER_TRAIL_CW = describeCircularArc(200, 200, INNER_RADIUS, -28, 0);
const INNER_TRAIL_CCW = describeCircularArc(200, 200, INNER_RADIUS, 0, 28);

function NodeHaloGradient({ id }) {
  return (
    <radialGradient id={id} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#E8C46A" stopOpacity="1" />
      <stop offset="36%" stopColor="#D0A64A" stopOpacity="0.88" />
      <stop offset="72%" stopColor="#B8892D" stopOpacity="0.42" />
      <stop offset="100%" stopColor="#A87524" stopOpacity="0" />
    </radialGradient>
  );
}

export default function RoyalRadianceLoader({
  mode = 'initial', // 'initial' | 'transition' | 'suspense'
  readyPromise = null,
  onComplete,
}) {
  const uid = useId().replace(/:/g, '');
  const isTransition = mode === 'transition';
  const isSuspense = mode === 'suspense';
  const rotationSpeed = isTransition || isSuspense ? TRANSITION_ROTATION_SPEED : INITIAL_ROTATION_SPEED;

  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const dismissStateRef = useRef(null);
  if (!dismissStateRef.current) {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    dismissStateRef.current = {
      domReady: isTransition
        ? !readyPromise
        : typeof document !== 'undefined' && document.readyState !== 'loading',
      rotationDone: false,
      fadeTriggered: false,
      prefersReduced,
      fadeOutMs: prefersReduced ? 100 : isTransition ? 140 : 120,
      unmountTimer: null,
      fallbackTimer: null,
    };
  }

  const triggerDismiss = useCallback(() => {
    if (isSuspense) return;
    const state = dismissStateRef.current;
    if (state.fadeTriggered) return;
    if (state.domReady && state.rotationDone) {
      state.fadeTriggered = true;
      setIsFadingOut(true);
      state.unmountTimer = window.setTimeout(() => {
        setIsUnmounted(true);
        onCompleteRef.current?.();
      }, state.fadeOutMs);
    }
  }, [isSuspense]);

  const handleFullRotation = useCallback(() => {
    if (isSuspense) return;
    const state = dismissStateRef.current;
    state.rotationDone = true;
    triggerDismiss();
  }, [isSuspense, triggerDismiss]);

  const handleLogoError = useCallback(() => {
    if (isSuspense) return;
    const state = dismissStateRef.current;
    if (state.fallbackTimer) return;
    state.fallbackTimer = window.setTimeout(() => {
      state.rotationDone = true;
      triggerDismiss();
    }, 600);
  }, [isSuspense, triggerDismiss]);

  useEffect(() => {
    if (isSuspense) return undefined;

    const state = dismissStateRef.current;
    let cancelled = false;

    if (state.prefersReduced) {
      state.fallbackTimer = window.setTimeout(() => {
        if (!cancelled) {
          state.rotationDone = true;
          triggerDismiss();
        }
      }, 160);
    }

    if (isTransition) {
      if (readyPromise && typeof readyPromise.then === 'function') {
        state.domReady = false;
        Promise.resolve(readyPromise)
          .catch(() => {})
          .finally(() => {
            if (!cancelled) {
              state.domReady = true;
              triggerDismiss();
            }
          });
      } else {
        state.domReady = true;
        triggerDismiss();
      }

      const transitionSafetyTimer = window.setTimeout(() => {
        state.domReady = true;
        state.rotationDone = true;
        triggerDismiss();
      }, state.prefersReduced ? 320 : 3400);

      return () => {
        cancelled = true;
        window.clearTimeout(transitionSafetyTimer);
        if (state.fallbackTimer) window.clearTimeout(state.fallbackTimer);
        if (state.unmountTimer) window.clearTimeout(state.unmountTimer);
      };
    }

    state.domReady = typeof document !== 'undefined' && document.readyState !== 'loading';

    const handleDomReady = () => {
      state.domReady = true;
      triggerDismiss();
    };

    if (!state.domReady) {
      document.addEventListener('DOMContentLoaded', handleDomReady, { once: true });
    }

    const maxSafetyTimer = window.setTimeout(() => {
      state.domReady = true;
      state.rotationDone = true;
      triggerDismiss();
    }, state.prefersReduced ? 180 : 1400);

    return () => {
      cancelled = true;
      document.removeEventListener('DOMContentLoaded', handleDomReady);
      window.clearTimeout(maxSafetyTimer);
      if (state.fallbackTimer) window.clearTimeout(state.fallbackTimer);
      if (state.unmountTimer) window.clearTimeout(state.unmountTimer);
    };
  }, [isSuspense, isTransition, readyPromise, triggerDismiss]);

  if (isUnmounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Pearl Oasis"
      className={`energy-loader fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden select-none bg-[#FFFFFF] ${
        isTransition ? 'energy-loader--transition' : ''
      } ${isFadingOut ? 'energy-loader--exit pointer-events-none' : ''}`}
    >
      {/* Compact Centered Energy Core Stage */}
      <div className="relative flex items-center justify-center w-[184px] h-[184px] sm:w-[252px] sm:h-[252px] md:w-[296px] md:h-[296px] max-w-[85vw] max-h-[85vw]">
        {/* Inner Circle Clipped Stage (exact 31.6% diameter matches INNER_RADIUS = 64 inside 400x400) */}
        <div
          className="energy-inner-disc absolute z-10 w-[31.6%] h-[31.6%] rounded-full overflow-hidden flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          {/* Soft Champagne-Gold Ambient Glow — strictly confined inside the inner circle */}
          <div className="energy-ambient-glow absolute inset-0 rounded-full pointer-events-none" />

          {/* Central 360-Degree Rotating 3D Golden Logo (synchronous Frame 1 WebGL, zero fetch delay) */}
          <div className="energy-crest-shadow relative z-10 w-[94%] h-[94%] flex items-center justify-center pointer-events-none">
            <LoaderLogo3D
              className="w-full h-full"
              rotationSpeed={rotationSpeed}
              onFullRotation={handleFullRotation}
              onError={handleLogoError}
            />
          </div>
        </div>

        {/* Inner Circle Base Layer */}
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 z-20 w-full h-full overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`coreInnerGoldGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B8892D" stopOpacity="0.94" />
              <stop offset="35%" stopColor="#C49A36" stopOpacity="1" />
              <stop offset="60%" stopColor="#D0A64A" stopOpacity="1" />
              <stop offset="100%" stopColor="#B8892D" stopOpacity="0.94" />
            </linearGradient>
          </defs>

          {/* Soft Outer Gold Rim Halo */}
          <circle
            cx="200"
            cy="200"
            r={INNER_RADIUS}
            fill="none"
            stroke="#D0A64A"
            strokeWidth="4.2"
            strokeOpacity="0.16"
          />

          {/* Primary Inner Metallic Gold Circle */}
          <circle
            cx="200"
            cy="200"
            r={INNER_RADIUS}
            fill="none"
            stroke={`url(#coreInnerGoldGrad-${uid})`}
            strokeWidth="1.9"
          />
        </svg>

        {/* Clockwise Orbiting Luminous Node & Trail */}
        <div
          className="energy-orbit energy-orbit--cw absolute inset-0 z-30 pointer-events-none"
          aria-hidden="true"
        >
          <svg viewBox="0 0 400 400" className="w-full h-full overflow-visible">
            <defs>
              <NodeHaloGradient id={`innerNodeHaloCw-${uid}`} />
              <linearGradient
                id={`innerTrailGradCw-${uid}`}
                gradientUnits="userSpaceOnUse"
                x1="170"
                y1="143.5"
                x2="200"
                y2="136"
              >
                <stop offset="0%" stopColor="#C49A36" stopOpacity="0" />
                <stop offset="65%" stopColor="#D0A64A" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#E8C46A" stopOpacity="1" />
              </linearGradient>
            </defs>

            <path
              d={INNER_TRAIL_CW}
              fill="none"
              stroke={`url(#innerTrailGradCw-${uid})`}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx="200" cy={200 - INNER_RADIUS} r="10.5" fill={`url(#innerNodeHaloCw-${uid})`} />
            <circle cx="200" cy={200 - INNER_RADIUS} r="2.7" fill="#FFFDF5" />
          </svg>
        </div>

        {/* Counter-Clockwise Orbiting Luminous Node & Trail */}
        <div
          className="energy-orbit energy-orbit--ccw absolute inset-0 z-30 pointer-events-none"
          aria-hidden="true"
        >
          <svg viewBox="0 0 400 400" className="w-full h-full overflow-visible">
            <defs>
              <NodeHaloGradient id={`innerNodeHaloCcw-${uid}`} />
              <linearGradient
                id={`innerTrailGradCcw-${uid}`}
                gradientUnits="userSpaceOnUse"
                x1="200"
                y1="136"
                x2="230"
                y2="143.5"
              >
                <stop offset="0%" stopColor="#E8C46A" stopOpacity="1" />
                <stop offset="35%" stopColor="#D0A64A" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#C49A36" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              d={INNER_TRAIL_CCW}
              fill="none"
              stroke={`url(#innerTrailGradCcw-${uid})`}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="200" cy={200 - INNER_RADIUS} r="9.5" fill={`url(#innerNodeHaloCcw-${uid})`} />
            <circle cx="200" cy={200 - INNER_RADIUS} r="2.4" fill="#FFFDF5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
