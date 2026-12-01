'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Icon } from './Icon';
import { CHECKIN_EVENT } from './HeroRipples';

// The Tapik home screen as a working demo: the countdown ticks, "Okay ako" checks in, then it resets.
// Mirrors the real home screen (app/[locale]/page.tsx) at phone width; keep the two in step.
const START = 1 * 3600 + 13 * 60 + 42; // seconds to the 10:00 AM deadline at the demo's 8:46 AM
const RESET_AFTER = 6000;

function fmt(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h ${String(m).padStart(2, '0')}m ${String(s % 60).padStart(2, '0')}s`;
}

export function PhoneDemo() {
  const t = useTranslations('phone');
  const [left, setLeft] = useState(START);
  const [done, setDone] = useState(false);
  const [ripple, setRipple] = useState(0);

  useEffect(() => {
    if (done) {
      const id = setTimeout(() => setDone(false), RESET_AFTER);
      return () => clearTimeout(id);
    }
    const id = setInterval(() => setLeft((s) => (s > 1 ? s - 1 : START)), 1000);
    return () => clearInterval(id);
  }, [done]);

  function checkIn() {
    if (done) return;
    setRipple((r) => r + 1);
    setDone(true);
    window.dispatchEvent(new Event(CHECKIN_EVENT));
  }

  const streak = done ? 13 : 12;

  return (
    <figure aria-label={t('label')} className="relative mx-auto w-[312px] max-w-full select-none">
      {/* Device */}
      <div className="rounded-[52px] bg-[#0e2124] p-[9px] shadow-[0_1px_2px_rgba(11,42,46,0.08),0_24px_60px_-12px_rgba(11,42,46,0.28)] ring-1 ring-line dark:bg-[#061214]">
        <div className="relative overflow-hidden rounded-[44px] bg-paper px-5 pt-3.5 pb-6 text-ink">
          {/* Status bar */}
          <div aria-hidden="true" className="relative flex h-7 items-center justify-between px-2 text-[12px] font-medium text-ink">
            <span>{t('time')}</span>
            <span className="absolute top-0 left-1/2 h-7 w-[92px] -translate-x-1/2 rounded-full bg-[#0e2124] dark:bg-black" />
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 18 12" className="h-2.5 w-[15px] fill-current"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
              <svg viewBox="0 0 26 12" className="h-3 w-[25px]"><rect x="0.5" y="0.5" width="21" height="11" rx="3.5" className="fill-none stroke-current opacity-40" /><rect x="2.5" y="2.5" width="15" height="7" rx="2" className="fill-current" /><path d="M23.5 4v4c.8-.3 1.3-1 1.3-2s-.5-1.7-1.3-2" className="fill-current opacity-40" /></svg>
            </span>
          </div>

          {/* Header pill, as on home */}
          <div aria-hidden="true" className="mt-3 flex h-10 items-center justify-between rounded-full border border-line bg-paper pr-1.5 pl-3">
            <span className="flex items-center gap-1.5 text-[15px] font-medium tracking-[-0.3px]">
              <Image src="/brand/tapik-icon-glossy.png" alt="" width={20} height={20} className="size-5 rounded-[6px]" />
              tapik
            </span>
            <span className="flex items-center gap-1 rounded-full px-2 text-[11px] font-medium text-teal">
              <Icon name="user" className="size-3.5" />
              {t('settings')}
            </span>
          </div>

          {/* Date pill + greeting */}
          <p className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-raised py-1 pr-2.5 pl-2 text-[10px] font-medium text-ink-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-tap" />
            {t('day')}
          </p>
          <p className="mt-3 text-[24px] leading-[30px] tracking-[-0.8px] whitespace-nowrap">
            {t('greeting')} <span className="text-ink-muted">{t('greetingName')}</span>
          </p>

          {/* Status banner */}
          <div aria-live="polite" className="mt-4 flex items-start gap-2 rounded-[14px] bg-teal-tint px-3 py-2.5 text-[12px] leading-[17px] text-teal">
            <Icon name={done ? 'check' : 'clock'} className="mt-px size-4 flex-none" />
            <span>
              <strong className="font-medium">{done ? t('bannerDoneStrong') : t('bannerWaitStrong')}</strong> {done ? t('bannerDone') : t('bannerWait')}
            </span>
          </div>

          {/* Check-in card */}
          <div className="mt-3 overflow-hidden rounded-[20px] border border-line bg-surface-raised">
            <div className="relative flex justify-center px-4 pt-7 pb-6">
              {!done && <span aria-hidden="true" className="due-pulse absolute top-1/2 left-1/2 size-[132px] rounded-full bg-teal-tint" />}
              {ripple > 0 && <span key={ripple} aria-hidden="true" className="tap-ripple absolute top-1/2 left-1/2 size-[132px] rounded-full border-2 border-tap" />}
              <button
                type="button"
                onClick={checkIn}
                disabled={done}
                aria-pressed={done}
                className={`relative flex size-[132px] flex-col items-center justify-center gap-0.5 rounded-full transition-[transform,background-color] duration-[180ms] ease-[cubic-bezier(.3,1.4,.6,1)] enabled:active:scale-[.96] motion-reduce:transition-none ${
                  done ? 'border border-line bg-surface-raised text-teal' : 'bg-teal text-on-teal shadow-raised ring-8 ring-teal-tint hover:scale-[1.02]'
                }`}
              >
                <b className="text-[22px] leading-7 font-medium tracking-[-0.5px]">{done ? t('buttonDone') : t('button')}</b>
                <span className="text-[11px] opacity-85">{done ? t('time') : t('buttonSub')}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 divide-x divide-line border-t border-line text-[10px] text-ink-muted">
              <p className="flex flex-col gap-0.5 px-3 py-2.5">
                {done ? t('next') : t('due')}
                <span className="font-mono text-[12px] font-medium text-ink tabular-nums" suppressHydrationWarning>{done ? fmt(START + 23 * 3600) : fmt(left)}</span>
              </p>
              <p className="flex flex-col gap-0.5 px-3 py-2.5">
                {t('streakLabel')}
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
                  <span aria-hidden="true" className="size-2 rounded-full bg-tap" />
                  {t('streak', { count: streak })}
                </span>
              </p>
            </div>
          </div>

          {/* Ladder card */}
          <div className="mt-3 rounded-[20px] border border-line bg-surface-raised p-3.5">
            <p className="flex items-center gap-2 text-[13px] font-medium">
              <span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-paper text-teal ring-1 ring-line"><Icon name="bell" className="size-3" /></span>
              {t('ladderTitle')}
            </p>
            <ol className="mt-3 flex flex-col gap-2">
              {(['you', 'rosa', 'mama'] as const).map((c, i) => (
                <li key={c} className="flex items-center gap-2.5 text-[12px]">
                  <span aria-hidden="true" className="flex size-6 flex-none items-center justify-center rounded-full border border-line bg-surface-raised font-mono text-[9px] font-medium text-ink-muted">0{i + 1}</span>
                  <span>
                    {t(c)} <span className="text-ink-muted">· {t(`${c}Role`)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </figure>
  );
}
