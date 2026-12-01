'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toggleBusy } from '@/app/[locale]/actions';

export function BusyToggle({ busy }: { busy: boolean }) {
  const t = useTranslations('home');
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  function flip() {
    setError(false);
    startTransition(async () => {
      try {
        const res = await toggleBusy(!busy);
        if (res.ok) router.refresh();
        else setError(true);
      } catch {
        setError(true);
      }
    });
  }

  return (
    <section aria-labelledby="busy-title" className="rounded-md bg-surface p-4">
      <h2 id="busy-title" className="text-[18px] leading-[26px] font-medium tracking-[-0.2px]">{t('busyTitle')}</h2>
      <p className="mt-1 text-[14px] leading-5 text-ink-muted">{busy ? t('busyOn') : t('busyOff')}</p>
      <button
        type="button"
        onClick={flip}
        disabled={pending}
        aria-pressed={busy}
        aria-busy={pending}
        className="mt-3 h-12 w-full rounded-sm border border-line bg-surface-raised px-5 text-[15px] font-medium text-teal transition-colors hover:bg-teal-tint active:translate-y-px"
      >
        {busy ? t('resume') : t('pause')}
      </button>
      {error && <p role="alert" className="mt-2 text-[14px] leading-5 text-alert">{t('busyFailed')}</p>}
    </section>
  );
}
