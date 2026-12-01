'use client';

import { useEffect, useState } from 'react';

export const CHECKIN_EVENT = 'tapik:checkin';

// The hero ground: a quiet signal pulsing out from the check-in button, and one tap-yellow ripple across the
// whole hero when someone taps "Okay ako" in the demo. Under reduced motion the rings rest in place.
// The hero's entrance (phone rise, cards, fade) is defined here too. Keyframes live here, not in globals.css,
// so the hero carries its own motion.
export function HeroRipples({ className = 'top-[312px]' }: { className?: string }) {
  const [bursts, setBursts] = useState<number[]>([]);

  useEffect(() => {
    const onCheckIn = () => setBursts((b) => [...b.slice(-2), Date.now()]);
    window.addEventListener(CHECKIN_EVENT, onCheckIn);
    return () => window.removeEventListener(CHECKIN_EVENT, onCheckIn);
  }, []);

  return (
    <div aria-hidden="true" className={`hero-ripples pointer-events-none absolute left-1/2 size-0 ${className}`}>
      <style>{`
        @keyframes hero-wave { 0% { transform: translate(-50%, -50%) scale(.32); opacity: 0; } 12% { opacity: .9; } 100% { transform: translate(-50%, -50%) scale(2.1); opacity: 0; } }
        @keyframes hero-burst { from { transform: translate(-50%, -50%) scale(.3); opacity: 1; } to { transform: translate(-50%, -50%) scale(3.2); opacity: 0; } }
        .hero-ripples .wave { animation: hero-wave 9s cubic-bezier(.2,.5,.4,1) infinite; }
        .hero-ripples .burst { animation: hero-burst 1800ms cubic-bezier(.15,.6,.3,1) forwards; }
        @keyframes hero-rise { from { opacity: 0; transform: translateY(56px); } to { opacity: 1; transform: none; } }
        @keyframes hero-card-l { from { opacity: 0; transform: translateX(-18px); } to { opacity: 1; transform: none; } }
        @keyframes hero-card-r { from { opacity: 0; transform: translateX(18px); } to { opacity: 1; transform: none; } }
        @keyframes hero-fade { from { opacity: 0; } to { opacity: 1; } }
        .hero-rise { animation: hero-rise 1100ms cubic-bezier(.16,1,.3,1) 360ms both; }
        .hero-card-l { animation: hero-card-l 800ms cubic-bezier(.16,1,.3,1) 950ms both; }
        .hero-card-r { animation: hero-card-r 800ms cubic-bezier(.16,1,.3,1) 1100ms both; }
        .hero-fade { animation: hero-fade 1400ms ease-out 200ms both; }
        @media (prefers-reduced-motion: reduce) {
          .hero-ripples .wave { animation: none; opacity: .6; }
          .hero-ripples .wave:nth-of-type(1) { transform: translate(-50%, -50%) scale(.8); }
          .hero-ripples .wave:nth-of-type(2) { transform: translate(-50%, -50%) scale(1.1); }
          .hero-ripples .wave:nth-of-type(3) { transform: translate(-50%, -50%) scale(1.4); }
          .hero-ripples .wave:nth-of-type(4) { transform: translate(-50%, -50%) scale(1.7); }
          .hero-ripples .burst { display: none; }
          .hero-rise, .hero-card-l, .hero-card-r, .hero-fade { animation: none; }
        }
      `}</style>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="wave absolute top-0 left-0 size-[560px] rounded-full border border-teal/30"
          style={{ animationDelay: `${i * -2.25}s` }}
        />
      ))}
      {bursts.map((id) => (
        <span
          key={id}
          className="burst absolute top-0 left-0 size-[560px] rounded-full border-2 border-tap"
          onAnimationEnd={() => setBursts((b) => b.filter((x) => x !== id))}
        />
      ))}
    </div>
  );
}
