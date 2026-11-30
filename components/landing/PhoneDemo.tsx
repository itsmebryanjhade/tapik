'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from './Icon';

// The Tapik home screen as a working demo: the countdown ticks, "Okay ako" checks in, then it resets.
// Matches docs/design-system/components (CheckInButton, StatusBanner, LadderStep).
const START = 1 * 3600 + 13 * 60 + 42; // seconds to the 10:00 AM deadline at the demo's 8:46 AM
const RESET_AFTER = 6000;

function fmt(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h ${String(m).padStart(2, '0')}m ${String(s % 60).padStart(2, '0')}s`;
}

// still: a decorative, non-interactive copy frozen in the checked-in state (final CTA).
export function PhoneDemo({ still = false }: { still?: boolean }) {
  const t = useTranslations('phone');
  const [left, setLeft] = useState(START);
  const [done, setDone] = useState(still);
  const [ripple, setRipple] = useState(0);

  useEffect(() => {
    if (still) return;
    if (done) {
      const id = setTimeout(() => setDone(false), RESET_AFTER);
      return () => clearTimeout(id);
    }
    const id = setInterval(() => setLeft((s) => (s > 1 ? s - 1 : START)), 1000);
    return () => clearInterval(id);
  }, [done, still]);

  function checkIn() {
    if (done) return;
    setRipple((r) => r + 1);
    setDone(true);
  }

  const streak = done ? 13 : 12;
  const week = t('week').split(' ');

  return (
    <figure aria-label={still ? undefined : t('label')} aria-hidden={still || undefined} inert={still || undefined} className="relative mx-auto w-[312px] max-w-full select-none">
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

          {/* Greeting */}
          <div className="mt-7 flex items-start justify-between">
            <div>
              <p className="text-[13px] text-ink-muted">{t('day')}</p>
              <p className="text-[26px] leading-[30px] tracking-[-0.8px]">{t('greeting')}</p>
            </div>
            <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full border border-line bg-surface-raised text-teal">
              <Icon name="user" className="size-[18px]" />
            </span>
          </div>

          {/* Status banner */}
          <div aria-live="polite" className="mt-4 flex min-h-[60px] items-start gap-2.5 rounded-md bg-teal-tint px-3.5 py-3 text-[13px] leading-[18px] text-teal">
            <Icon name={done ? 'check' : 'clock'} className="mt-px size-[18px]" />
            <span>
              <strong className="font-medium">{done ? t('bannerDoneStrong') : t('bannerWaitStrong')}</strong> {done ? t('bannerDone') : t('bannerWait')}
            </span>
          </div>

          {/* Check-in button */}
          <div className="relative mt-7 flex justify-center">
            {!done && <span aria-hidden="true" className="due-pulse absolute top-1/2 left-1/2 size-[164px] rounded-full bg-teal-tint" />}
            {ripple > 0 && <span key={ripple} aria-hidden="true" className="tap-ripple absolute top-1/2 left-1/2 size-[164px] rounded-full border-2 border-tap" />}
            <button
              type="button"
              onClick={checkIn}
              aria-pressed={done}
              className={`relative flex size-[164px] flex-col items-center justify-center gap-1 rounded-full transition-[transform,background-color] duration-[180ms] ease-[cubic-bezier(.3,1.4,.6,1)] active:scale-[.96] motion-reduce:transition-none ${
                done ? 'cursor-default border border-line bg-surface-raised text-teal' : 'bg-teal text-on-teal shadow-raised ring-[10px] ring-teal-tint hover:scale-[1.02]'
              }`}
            >
              <b className="text-[26px] leading-8 font-medium tracking-[-0.6px]">{done ? t('buttonDone') : t('button')}</b>
              <span className="text-[12px] opacity-85">{done ? t('time') : t('buttonSub')}</span>
            </button>
          </div>

          {/* Countdown + streak */}
          <p className="mt-6 text-center text-[12px] text-ink-muted">
            {done ? (
              t('doneNext')
            ) : (
              <>
                {t('due')} <span className="font-mono text-[14px] font-medium text-ink tabular-nums" suppressHydrationWarning>{fmt(left)}</span>
              </>
            )}
          </p>
          <div className="mt-4 flex items-center justify-between gap-2 rounded-md bg-surface px-3 py-2.5">
            <span className="flex items-center gap-1.5 text-[12px] whitespace-nowrap text-ink-muted">
              <span className="size-2 rounded-full bg-tap" />
              {t('streak', { count: streak })}
            </span>
            <span aria-hidden="true" className="flex gap-[3px]">
              {week.map((d, i) => {
                const today = i === week.length - 1;
                const filled = !today || done;
                return (
                  <span key={i} className={`flex size-4 items-center justify-center rounded-full text-[8px] font-medium transition-colors ${filled ? 'bg-teal text-on-teal' : 'border border-dashed border-teal text-teal'}`}>
                    {d}
                  </span>
                );
              })}
            </span>
          </div>

          {/* Ladder preview */}
          <div className="mt-3 rounded-md border border-line bg-surface-raised px-3.5 py-3">
            <p className="text-[12px] font-medium text-ink-muted">{t('ladderTitle')}</p>
            <ul className="mt-2 flex flex-col gap-2">
              {(['rosa', 'mama'] as const).map((c) => (
                <li key={c} className="flex items-center gap-2.5 text-[13px]">
                  <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-teal-tint text-[11px] font-medium text-teal">{t(`${c}Initial`)}</span>
                  <span className="flex-1">
                    {t(c)} <span className="text-ink-muted">· {t(`${c}Role`)}</span>
                  </span>
                  <span className={`font-mono text-[11px] font-medium ${done ? 'text-ink-muted line-through' : 'text-ink'}`}>{t(`${c}Time`)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </figure>
  );
}
