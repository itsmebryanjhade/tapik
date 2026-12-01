'use client';

import { useEffect } from 'react';

// Scroll reveal for the landing page: each [data-reveal] element rises, fades and un-blurs once when it enters
// the viewport; children of a [data-reveal-group] do the same, staggered. Elements stay fully visible without
// JS and under reduced motion (only armed elements start hidden). Styles live here so the page carries its motion.
export function ScrollReveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const items: HTMLElement[] = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
    document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
      [...group.children].forEach((child, i) => {
        const el = child as HTMLElement;
        el.style.setProperty('--reveal-delay', `${i * 90}ms`);
        items.push(el);
      });
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.revealShown = '';
          io.unobserve(e.target);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    for (const el of items) {
      // Already on screen at load (e.g. after a reload mid-page): leave it visible, no flash.
      if (el.getBoundingClientRect().top < innerHeight * 0.9) continue;
      el.dataset.revealArmed = '';
      io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return (
    <style>{`
      [data-reveal-armed] {
        opacity: 0;
        transform: translateY(24px);
        filter: blur(6px);
        transition: opacity 800ms cubic-bezier(.16,1,.3,1), transform 900ms cubic-bezier(.16,1,.3,1), filter 800ms cubic-bezier(.16,1,.3,1);
        transition-delay: var(--reveal-delay, 0ms);
      }
      [data-reveal-armed][data-reveal-shown] { opacity: 1; transform: none; filter: none; }
    `}</style>
  );
}
