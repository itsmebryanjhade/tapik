'use client';

import { startTransition, useActionState, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { SaveResult } from '@/lib/account';

export type ContactStatus = 'introduced' | 'waiting' | 'optedOut';
export interface AccountDefaults {
  name: string;
  deadline: string; // 'HH:MM'
  language: 'en' | 'tl';
  contacts: { name: string; email: string; status?: ContactStatus }[];
}

const input = 'h-12 w-full rounded-md border border-line bg-paper px-4 text-base text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-ink-muted/70 hover:border-ink-muted/40 focus:border-teal focus:ring-4 focus:ring-teal/15 focus:outline-none';
const card = 'rounded-[24px] border border-line bg-surface-raised p-5 sm:p-6';

function Heading({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <h2 className="mb-5 flex items-center gap-3 text-[17px] font-medium tracking-[-0.2px]">
      <span aria-hidden="true" className="font-mono text-[12px] font-medium text-teal">{n}</span>
      {children}
    </h2>
  );
}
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
  // Save is only offered once something changed; a successful save makes the form clean again.
  const [dirty, setDirty] = useState(false);
  const [state, run, pending] = useActionState(async (_: SaveResult | null, form: FormData) => {
    const res = await action(form);
    if (res.ok) setDirty(false);
    return res;
  }, null);

  return (
    // onSubmit instead of action={run}: React resets uncontrolled fields after a form action, which would wipe input on an error.
    <form
      onInput={() => setDirty(true)}
      onChange={() => setDirty(true)}
      onSubmit={(e) => {
        e.preventDefault();
        if (pending || !dirty) return;
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="routeLocale" value={locale} />

      <section className={card}>
        <Heading n="01">{t('sections.you')}</Heading>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={label}>{t('name.label')}</label>
            <input id="name" name="name" required maxLength={80} autoComplete="given-name" defaultValue={defaults.name} aria-describedby="name-help" className={input} />
            <p id="name-help" className="mt-2 text-[13px] text-ink-muted">{t('name.help')}</p>
          </div>
          <div>
            <label htmlFor="deadline" className={label}>{t('deadline.label')}</label>
            <input id="deadline" name="deadline" type="time" required defaultValue={defaults.deadline} aria-describedby="deadline-help" className={`${input} font-mono`} />
            <p id="deadline-help" className="mt-2 text-[13px] text-ink-muted">{t('deadline.help')}</p>
          </div>
        </div>
      </section>

      <section className={card}>
        <Heading n="02">{t('sections.ladder')}</Heading>
        <div className="flex flex-col gap-4">
          {([1, 2] as const).map((tier) => {
            const c = defaults.contacts[tier - 1];
            return (
              <fieldset key={tier} className="rounded-[18px] border border-line bg-paper p-4 sm:p-5">
                <legend className="sr-only">{t(`c${tier}.title`)}</legend>
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex size-9 flex-none items-center justify-center rounded-full bg-teal-tint text-[14px] font-medium text-teal">{tier}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-[15px] font-medium">{t(`c${tier}.title`)}</p>
                      {c?.status && (
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-medium ${badge[c.status]}`}>{ts(`status.${c.status}`)}</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[13px] text-ink-muted">{t(`c${tier}.help`)}</p>
                    <p className="mt-1.5 text-[12px] font-medium text-teal">{t(`c${tier}when`)}</p>
                    {c?.status && c.status !== 'introduced' && <p className="mt-2 text-[13px] text-ink-muted">{ts(`status.${c.status}Help`)}</p>}
                  </div>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`c${tier}name`} className={label}>{t('contactName')}</label>
                    <input id={`c${tier}name`} name={`c${tier}name`} required maxLength={80} autoComplete="off" defaultValue={c?.name} className={`${input} bg-surface-raised`} />
                  </div>
                  <div>
                    <label htmlFor={`c${tier}email`} className={label}>{t('contactEmail')}</label>
                    <input id={`c${tier}email`} name={`c${tier}email`} type="email" inputMode="email" required autoComplete="off" defaultValue={c?.email} placeholder="name@email.com" className={`${input} bg-surface-raised`} />
                  </div>
                </div>
              </fieldset>
            );
          })}
        </div>
      </section>

      <section className={card}>
        <Heading n="03">{t('sections.prefs')}</Heading>
        <label htmlFor="language" className="sr-only">{t('language.label')}</label>
        <select id="language" name="language" defaultValue={defaults.language} className={input}>
          <option value="en">{t('language.en')}</option>
          <option value="tl">{t('language.tl')}</option>
        </select>
      </section>

      <div>
        <button type="submit" disabled={pending || !dirty} className="mt-2 h-13 w-full rounded-full bg-teal px-6 text-[15px] font-medium text-on-teal transition-[opacity,transform] duration-150 hover:opacity-90 enabled:active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50">
          {pending ? t('saving') : submitLabel}
        </button>
        <p role="status" aria-live="polite" className={`mt-3 min-h-5 text-sm ${state && !state.ok ? 'text-alert' : 'text-safe'}`}>
          {state && !(dirty && state.ok) ? (state.ok ? ts('saved') : state.error) : null}
        </p>
      </div>
    </form>
  );
}
