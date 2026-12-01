import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AccountForm, type ContactStatus } from '@/components/account/AccountForm';
import { Logo } from '@/components/landing/Logo';
import type { ContactRow, ProfileRow } from '@/lib/db/types';
import { createServerSupabase, getUserOrRedirect } from '@/lib/supabase/server';
import { deadlineOn, formatTime, localDate } from '@/lib/time/deadline';
import { saveSettings, signOut } from './actions';

const status = (c: ContactRow): ContactStatus => (c.opted_out ? 'optedOut' : c.introduced_at ? 'introduced' : 'waiting');

export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getUserOrRedirect(locale);
  const supabase = await createServerSupabase();
  const [{ data: profile }, { data: contacts }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle<ProfileRow>(),
    supabase.from('contacts').select('*').eq('user_id', user.id).order('tier').returns<ContactRow[]>(),
  ]);
  if (!profile) redirect(`/${locale}/setup`);

  const t = await getTranslations('settings');
  const deadline = profile.deadline.slice(0, 5);
  const byTier = (tier: number) => contacts?.find((c) => c.tier === tier);
  const time = formatTime(deadlineOn(localDate(new Date(), profile.timezone), deadline, profile.timezone), profile.timezone);

  return (
    <main className="mx-auto flex min-h-screen max-w-[640px] flex-col px-4 pt-12 pb-16">
      <div className="flex items-center justify-between">
        <Logo />
        <Link href={`/${locale}`} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-teal">
          <span aria-hidden="true">&larr;</span>
          <span>{t('back')}</span>
        </Link>
      </div>
      <h1 className="mt-12 text-[32px] leading-[38px] tracking-[-1px]">{t('title')}</h1>
      <p className="mt-3 mb-10 text-ink-muted">{t('deadlineNow', { time })}</p>
      <AccountForm
        action={saveSettings}
        submitLabel={t('save')}
        defaults={{
          name: profile.name,
          deadline,
          language: profile.locale,
          contacts: [1, 2].map((tier) => {
            const c = byTier(tier);
            return c ? { name: c.name, email: c.email, status: status(c) } : { name: '', email: '' };
          }),
        }}
      />
      <form action={signOut} className="mt-10 border-t border-line pt-8">
        <input type="hidden" name="routeLocale" value={locale} />
        <button className="h-12 rounded-sm border border-line bg-surface-raised px-5 text-[15px] font-medium text-teal transition-colors hover:bg-teal-tint">
          {t('signOut')}
        </button>
      </form>
    </main>
  );
}
