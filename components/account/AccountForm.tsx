'use client';

import { startTransition, useActionState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { SaveResult } from '@/lib/account';

export type ContactStatus = 'introduced' | 'waiting' | 'optedOut';
export interface AccountDefaults {
  name: string;
  deadline: string; // 'HH:MM'
  language: 'en' | 'tl';
  contacts: { name: string; email: string; status?: ContactStatus }[];
}

const input = 'h-12 w-full rounded-sm border border-line bg-surface-raised px-3.5 text-base text-ink placeholder:text-ink-muted/70';
const label = 'mb-2 block text-[13px] font-medium tracking-[0.2px] text-ink';
const badge: Record<ContactStatus, string> = {
  introduced: 'bg-safe-tint text-safe',
  waiting: 'bg-teal-tint text-teal',
  optedOut: 'bg-alert-tint text-alert',
};

export function AccountForm({ action, defaults, submitLabel }: {
  action: (form: FormData) => Promise<SaveResult>;
  defaults: AccountDefaults;
  submitLabel: string;
}) {
  const t = useTranslations('setup');
  const ts = useTranslations('settings');
  const locale = useLocale();
  const [state, run, pending] = useActionState((_: SaveResult | null, form: FormData) => action(form), null);

  return (
    // onSubmit instead of action={run}: React resets uncontrolled fields after a form action, which would wipe input on an error.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
      className="flex flex-col gap-8"
    >
      <input type="hidden" name="routeLocale" value={locale} />

      <div className="flex flex-col gap-5">
        <div>
          <label htmlFor="name" className={label}>{t('name.label')}</label>
          <input id="name" name="name" required maxLength={80} autoComplete="given-name" defaultValue={defaults.name} aria-describedby="name-help" className={input} />
          <p id="name-help" className="mt-2 text-sm text-ink-muted">{t('name.help')}</p>
        </div>
        <div>
          <label htmlFor="deadline" className={label}>{t('deadline.label')}</label>
          <input id="deadline" name="deadline" type="time" required defaultValue={defaults.deadline} aria-describedby="deadline-help" className={input} />
          <p id="deadline-help" className="mt-2 text-sm text-ink-muted">{t('deadline.help')}</p>
        </div>
      </div>

      {([1, 2] as const).map((tier) => {
        const c = defaults.contacts[tier - 1];
        return (
          <fieldset key={tier} className="flex flex-col gap-4 rounded-md border border-line p-4">
            <legend className="px-1 text-[15px] font-medium">{t(`c${tier}.title`)}</legend>
            <p className="-mt-1 text-sm text-ink-muted">{t(`c${tier}.help`)}</p>
            {c?.status && (
              <p className="text-sm">
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-medium ${badge[c.status]}`}>{ts(`status.${c.status}`)}</span>
                {c.status !== 'introduced' && <span className="mt-1 block text-ink-muted">{ts(`status.${c.status}Help`)}</span>}
              </p>
            )}
            <div>
              <label htmlFor={`c${tier}name`} className={label}>{t('contactName')}</label>
              <input id={`c${tier}name`} name={`c${tier}name`} required maxLength={80} autoComplete="off" defaultValue={c?.name} className={input} />
            </div>
            <div>
              <label htmlFor={`c${tier}email`} className={label}>{t('contactEmail')}</label>
              <input id={`c${tier}email`} name={`c${tier}email`} type="email" inputMode="email" required autoComplete="off" defaultValue={c?.email} placeholder="name@email.com" className={input} />
            </div>
          </fieldset>
        );
      })}

      <div>
        <label htmlFor="language" className={label}>{t('language.label')}</label>
        <select id="language" name="language" defaultValue={defaults.language} className={input}>
          <option value="en">{t('language.en')}</option>
          <option value="tl">{t('language.tl')}</option>
        </select>
      </div>

      <div>
        <button type="submit" disabled={pending} className="h-12 w-full rounded-sm bg-teal px-5 text-[15px] font-medium text-on-teal transition hover:opacity-90 active:translate-y-px disabled:opacity-70">
          {pending ? t('saving') : submitLabel}
        </button>
        <p role="status" aria-live="polite" className={`mt-3 min-h-5 text-sm ${state && !state.ok ? 'text-alert' : 'text-safe'}`}>
          {state ? (state.ok ? ts('saved') : state.error) : null}
        </p>
      </div>
    </form>
  );
}
