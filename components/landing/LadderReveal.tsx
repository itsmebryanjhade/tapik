'use client';

import { useEffect, useRef } from 'react';

// Plays the ladder once when it scrolls into view. Without JS, or under reduced motion, it rests fully visible.
export function LadderReveal({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.dataset.armed = '';
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.played = '';
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ol ref={ref} aria-label={label} className="ladder relative flex flex-col gap-3 pl-8 before:absolute before:top-6 before:bottom-6 before:left-[7px] before:w-0.5 before:bg-line">
      {children}
    </ol>
  );
}
