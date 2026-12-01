'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

function fmt(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h ${String(m).padStart(2, '0')}m ${String(s % 60).padStart(2, '0')}s`;
}

/** Live countdown to `target` (ISO). Refreshes the page once when it reaches zero so the state moves on. */
export function Countdown({ target, label }: { target: string; label: string }) {
  const router = useRouter();
  const end = Date.parse(target);
  const [left, setLeft] = useState(() => end - Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      const l = end - Date.now();
      setLeft(l);
      if (l <= 0) {
        clearInterval(id);
        router.refresh();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [end, router]);

  return (
    <p className="flex flex-col gap-1 text-[12px] text-ink-muted">
      {label}
      {/* Ticks every second, so not announced; the banner carries the state for screen readers. */}
      <span role="timer" aria-live="off" className="font-mono text-[15px] leading-5 font-medium text-ink tabular-nums" suppressHydrationWarning>
        {fmt(left)}
      </span>
    </p>
  );
}
