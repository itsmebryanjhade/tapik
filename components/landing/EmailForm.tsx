'use client';

import { useId, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { createBrowserSupabase } from '@/lib/supabase/browser';

type Status = 'idle' | 'sending' | 'sent' | 'error';
type ErrorKey = 'errorInvalid' | 'errorRate' | 'errorGeneric' | 'errorLink';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// compact: label is screen-reader only and the helper note is hidden (errors still show) — for the hero.
export function EmailForm({ cta = 'start', onTeal = false, compact = false, initialError }: { cta?: 'start' | 'send'; onTeal?: boolean; compact?: boolean; initialError?: 'errorLink' }) {
  const t = useTranslations('auth');
  const locale = useLocale();
  const id = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>(initialError ? 'error' : 'idle');
  const [error, setError] = useState<ErrorKey | null>(initialError ?? null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const address = email.trim();
    if (!EMAIL.test(address)) {
      setError('errorInvalid');
      setStatus('error');
      return;
    }
    setStatus('sending');
    setError(null);
    const { error } = await createBrowserSupabase().auth.signInWithOtp({
      email: address,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/${locale}` },
    });
    if (!error) {
      setEmail(address);
      setStatus('sent');
      return;
    }
    if (error.status === 429 || error.code === 'over_email_send_rate_limit' || error.code === 'over_request_rate_limit') setError('errorRate');
    else if (error.code === 'email_address_invalid' || error.code === 'validation_failed') setError('errorInvalid');
    else setError('errorGeneric');
    setStatus('error');
  }

  const ink = onTeal ? 'text-on-teal' : 'text-ink';
  const muted = onTeal ? 'text-on-teal/80' : 'text-ink-muted';

  if (status === 'sent') {
    return (
      <div role="status" className={`max-w-md rounded-md p-4 ${onTeal ? 'bg-on-teal/10' : 'bg-teal-tint'}`}>
        <p className={`text-lg font-medium ${onTeal ? 'text-on-teal' : 'text-teal'}`}>{t('sentTitle')}</p>
        <p className={`mt-1 ${ink}`}>{t('sentBody', { email })}</p>
        <p className={`mt-2 text-sm ${muted}`}>{t('sentHint')}</p>
        <button type="button" onClick={() => setStatus('idle')} className={`mt-3 min-h-11 text-sm font-medium underline underline-offset-4 ${onTeal ? 'text-on-teal' : 'text-teal'}`}>
          {t('useOther')}
        </button>
      </div>
    );
  }

  const invalid = status === 'error' && error === 'errorInvalid';
  return (
    <form onSubmit={submit} noValidate className="w-full max-w-md">
      <label htmlFor={`${id}-email`} className={compact ? 'sr-only' : `mb-2 block text-[13px] font-medium tracking-[0.2px] ${ink}`}>
        {t('emailLabel')}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('emailPlaceholder')}
          aria-invalid={invalid || undefined}
          aria-describedby={`${id}-msg`}
          className="h-12 min-w-0 flex-none rounded-sm sm:flex-1 border border-line bg-surface-raised px-3.5 text-base text-ink placeholder:text-ink-muted/70 aria-[invalid]:border-alert"
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className={`h-12 rounded-sm px-5 text-[15px] font-medium transition active:translate-y-px disabled:opacity-70 ${
            onTeal ? 'bg-paper text-teal hover:bg-teal-tint focus-visible:outline-on-teal' : 'bg-teal text-on-teal hover:opacity-90'
          }`}
        >
          {status === 'sending' ? t('sending') : t(cta)}
        </button>
      </div>
      <p id={`${id}-msg`} aria-live="polite" className={`mt-2 text-sm ${status === 'error' ? (onTeal ? 'font-medium text-on-teal' : 'text-alert') : muted}`}>
        {status === 'error' && error ? t(error) : compact ? null : t('note')}
      </p>
    </form>
  );
}
