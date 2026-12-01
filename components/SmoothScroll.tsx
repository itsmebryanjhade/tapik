'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// Eased wheel/trackpad scrolling; touch stays native. Off when the user prefers reduced motion.
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -80 } });
    document.documentElement.style.scrollBehavior = 'auto'; // CSS smooth would fight Lenis
    let id = requestAnimationFrame(function raf(t) {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      document.documentElement.style.scrollBehavior = '';
    };
  }, []);
  return null;
}
