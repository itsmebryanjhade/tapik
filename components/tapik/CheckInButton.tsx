'use client';

import { CHECKIN_EVENT } from '@/components/landing/HeroRipples';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

/** The one teal fill on home. `doneAt` is today's check-in time ("7:42 AM"), or null while due. */
export function CheckInButton({ doneAt }: { doneAt: string | null }) {
  const t = useTranslations('home');
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [ripple, setRipple] = useState(0);
  const [error, setError] = useState(false);
  const done = doneAt !== null && !pending;

  function checkIn() {
    setRipple((r) => r + 1);
    setError(false);
    navigator.vibrate?.(60);
    window.dispatchEvent(new Event(CHECKIN_EVENT));
    startTransition(async () => {
      try {
        const res = await fetch('/api/checkin', { method: 'POST' });
        if (!res.ok) throw new Error(String(res.status));
        router.refresh();
      } catch {
        setError(true);
      }
    });
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative z-10">
        {!done && !pending && <span aria-hidden="true" className="due-pulse absolute top-1/2 left-1/2 size-[176px] rounded-full bg-teal-tint" />}
        {ripple > 0 && <span key={ripple} aria-hidden="true" className="tap-ripple absolute top-1/2 left-1/2 size-[176px] rounded-full border-2 border-tap" />}
        {/* Disabled only while a request is in flight; once done, tapping again records another check-in. */}
        <button
          type="button"
          onClick={checkIn}
          disabled={pending}
          className={`relative flex size-[176px] flex-col items-center justify-center gap-1 rounded-full transition-transform duration-[180ms] ease-[cubic-bezier(.3,1.4,.6,1)] focus-visible:outline-offset-4 active:scale-[.96] motion-reduce:transition-none ${
            done ? 'border border-line bg-surface-raised text-teal' : 'bg-teal text-on-teal shadow-raised ring-[10px] ring-teal-tint'
          } ${pending ? 'scale-[.96]' : ''}`}
        >
          <b className="text-[28px] leading-8 font-medium tracking-[-0.6px]">{done ? t('checkedIn') : t('button')}</b>
          <span className="text-[13px] opacity-85">{pending ? t('checking') : done ? doneAt : t('buttonSub')}</span>
        </button>
      </div>
      <p aria-live="polite" className="sr-only">{pending ? t('checking') : ''}</p>
      {error && <p role="alert" className="mt-4 text-center text-[14px] leading-5 text-alert">{t('checkinFailed')}</p>}
    </div>
  );
}
