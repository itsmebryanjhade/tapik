'use client';

import { Icon } from '@/components/landing/Icon';
import { useOptimistic, useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toggleBusy } from '@/app/[locale]/actions';

export function BusyToggle({ busy: saved }: { busy: boolean }) {
  const t = useTranslations('home');
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  // Shows the new state at once; reverts by itself if the save fails.
  const [busy, setBusy] = useOptimistic(saved);

  function flip() {
    if (pending) return;
    setError(false);
    const next = !busy;
    startTransition(async () => {
      setBusy(next);
      try {
        const res = await toggleBusy(next);
        if (!res.ok) setError(true);
      } catch {
        setError(true);
      }
    });
  }

  return (
    <section aria-labelledby="busy-title" className="rounded-[24px] border border-line bg-surface-raised p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex size-9 flex-none items-center justify-center rounded-full bg-paper text-teal ring-1 ring-line"><Icon name="plane" className="size-[18px]" /></span>
        <h2 id="busy-title" className="text-[17px] leading-6 font-medium tracking-[-0.2px]">{t('busyTitle')}</h2>
      </div>
      <p className="mt-3 text-[14px] leading-5 text-ink-muted">{busy ? t('busyOn') : t('busyOff')}</p>
      <button
        type="button"
        onClick={flip}
        disabled={pending}
        aria-pressed={busy}
        aria-busy={pending}
        className="mt-4 h-12 w-full rounded-full border border-line bg-paper px-5 text-[15px] font-medium text-teal transition-colors hover:bg-teal-tint enabled:active:translate-y-px disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? t('resume') : t('pause')}
      </button>
      {error && <p role="alert" className="mt-2 text-[14px] leading-5 text-alert">{t('busyFailed')}</p>}
    </section>
  );
}
