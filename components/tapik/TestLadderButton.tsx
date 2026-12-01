'use client';

import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { testLadder } from '@/app/[locale]/actions';

export function TestLadderButton() {
  const t = useTranslations('home');
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  function run() {
    if (pending) return;
    setResult(null);
    startTransition(async () => {
      try {
        const res = await testLadder(locale);
        setResult(res.ok ? { ok: true, text: t('testSent') } : { ok: false, text: res.error });
      } catch {
        setResult({ ok: false, text: t('testFailed') });
      }
    });
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={run}
        disabled={pending}
        aria-busy={pending}
        className="h-12 w-full rounded-full border border-line bg-paper px-5 text-[15px] font-medium text-teal transition-colors hover:bg-teal-tint enabled:active:translate-y-px disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? t('testing') : t('test')}
      </button>
      <p aria-live="polite" className={`mt-2 text-[14px] leading-5 ${result?.ok ? 'text-ink-muted' : 'text-alert'}`}>{result?.text}</p>
    </div>
  );
}
