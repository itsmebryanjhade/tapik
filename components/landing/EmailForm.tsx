'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { createBrowserSupabase } from '@/lib/supabase/browser';
import { localePath } from '@/lib/locale-path';

type Status = 'idle' | 'sending' | 'sent' | 'error';
type ErrorKey = 'errorInvalid' | 'errorRate' | 'errorGeneric' | 'errorLink';
type CodeState = 'idle' | 'verifying' | 'wrong' | 'rate' | 'failed' | 'resending' | 'resent';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// compact: label is screen-reader only and the helper note is hidden (errors still show) — for the hero.
export function EmailForm({ cta = 'start', onTeal = false, compact = false, initialError }: { cta?: 'start' | 'send'; onTeal?: boolean; compact?: boolean; initialError?: 'errorLink' }) {
  const t = useTranslations('auth');
  const locale = useLocale();
  const id = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>(initialError ? 'error' : 'idle');
  const [error, setError] = useState<ErrorKey | null>(initialError ?? null);
  const router = useRouter();
  const [code, setCode] = useState('');
  const [codeState, setCodeState] = useState<CodeState>('idle');

  // One email carries both the link and the sign-in code when the Supabase template includes {{ .Token }}.
  // The code is 6 to 10 digits, depending on the project's OTP length setting.
  function sendLink(address: string) {
    return createBrowserSupabase().auth.signInWithOtp({
      email: address,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${localePath(locale, '/home')}` },
    });
  }

  // The code signs in inside whatever app the person is in, e.g. the installed iOS home-screen app,
  // whose cookies are separate from Safari's (where the magic link would open).
  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6,10}$/.test(code)) {
      setCodeState('wrong');
      return;
    }
    setCodeState('verifying');
    const { error } = await createBrowserSupabase().auth.verifyOtp({ email, token: code, type: 'email' });
    if (!error) {
      router.replace(localePath(locale, '/home'));
      router.refresh();
      return;
    }
    if (error.status === 429 || error.code === 'over_request_rate_limit') setCodeState('rate');
    else if (error.code === 'otp_expired' || error.status === 400 || error.status === 403) setCodeState('wrong');
    else setCodeState('failed');
  }

  async function resend() {
    setCodeState('resending');
    setCode('');
    const { error } = await sendLink(email);
    if (!error) setCodeState('resent');
    else if (error.status === 429 || error.code === 'over_email_send_rate_limit') setCodeState('rate');
    else setCodeState('failed');
  }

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
    const { error } = await sendLink(address);
    if (!error) {
      setEmail(address);
      setCode('');
      setCodeState('idle');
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
    const codeMsg = { wrong: 'codeWrong', rate: 'errorRate', failed: 'errorGeneric', resent: 'codeResent' } as const;
    const msgKey = codeState in codeMsg ? codeMsg[codeState as keyof typeof codeMsg] : null;
    const bad = codeState === 'wrong' || codeState === 'rate' || codeState === 'failed';
    const accent = onTeal ? 'text-on-teal' : 'text-teal';
    return (
      <div className={`max-w-md rounded-md p-4 ${onTeal ? 'bg-on-teal/10' : 'bg-teal-tint'}`}>
        <p role="status" className={`text-lg font-medium ${accent}`}>{t('sentTitle')}</p>
        <p className={`mt-1 ${ink}`}>{t('sentBody', { email })}</p>
        <p className={`mt-2 text-sm ${muted}`}>{t('sentHint')}</p>

        <form onSubmit={verifyCode} noValidate className={`mt-4 border-t pt-4 ${onTeal ? 'border-on-teal/20' : 'border-teal/15'}`}>
          <label htmlFor={`${id}-code`} className={`mb-2 block text-[13px] font-medium tracking-[0.2px] ${ink}`}>
            {t('codeLabel')}
          </label>
          <div className="flex gap-2">
            <input
              id={`${id}-code`}
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={10}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 10));
                if (bad) setCodeState('idle');
              }}
              placeholder="123456"
              aria-invalid={bad || undefined}
              aria-describedby={`${id}-code-msg`}
              className="h-12 w-0 min-w-0 flex-1 rounded-sm border border-line bg-surface-raised px-3.5 font-mono text-lg tracking-[0.3em] text-ink placeholder:text-ink-muted/50 aria-[invalid]:border-alert"
            />
            <button
              type="submit"
              disabled={codeState === 'verifying'}
              className={`h-12 rounded-sm px-5 text-[15px] font-medium transition active:translate-y-px disabled:opacity-70 ${
                onTeal ? 'bg-paper text-teal hover:bg-teal-tint' : 'bg-teal text-on-teal hover:opacity-90'
              }`}
            >
              {codeState === 'verifying' ? t('codeVerifying') : t('codeSubmit')}
            </button>
          </div>
          <p id={`${id}-code-msg`} aria-live="polite" className={`mt-2 min-h-5 text-sm ${bad ? (onTeal ? 'font-medium text-on-teal' : 'text-alert') : muted}`}>
            {msgKey ? t(msgKey) : null}
          </p>
        </form>

        <div className="mt-1 flex flex-wrap gap-x-5">
          <button type="button" onClick={resend} disabled={codeState === 'resending'} className={`min-h-11 text-sm font-medium underline underline-offset-4 disabled:opacity-60 ${accent}`}>
            {codeState === 'resending' ? t('sending') : t('codeResend')}
          </button>
          <button type="button" onClick={() => setStatus('idle')} className={`min-h-11 text-sm font-medium underline underline-offset-4 ${accent}`}>
            {t('useOther')}
          </button>
        </div>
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
