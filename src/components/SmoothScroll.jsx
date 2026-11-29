'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Single-layer desktop wheel smoothing using Lenis.
 * Automatically disabled when:
 *  - `prefers-reduced-motion: reduce` is active (honoring native instant scroll)
 *  - Pointer is coarse / touch device (preserving crisp native mobile momentum scroll)
 * Native scroll events continue firing normally so scroll-driven sequences stay deterministic.
 */
export function SmoothScroll({ children }) {
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarsePointer) {
      return;
    }

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    let animationFrameId = 0;

    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
    };
  }, []);

  return children;
}
