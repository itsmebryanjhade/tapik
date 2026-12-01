import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AccountForm, type ContactStatus } from '@/components/account/AccountForm';
import { Logo } from '@/components/landing/Logo';
import { ThemeToggle } from '@/components/landing/ThemeToggle';
import { Icon } from '@/components/landing/Icon';
import type { ContactRow, ProfileRow } from '@/lib/db/types';
import { createServerSupabase, getUserOrRedirect } from '@/lib/supabase/server';
import { deadlineOn, formatTime, localDate } from '@/lib/time/deadline';
import { saveSettings, signOut } from './actions';
import { localePath } from '@/lib/locale-path';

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
  if (!profile) redirect(localePath(locale, '/setup'));

  const t = await getTranslations('settings');
  const deadline = profile.deadline.slice(0, 5);
  const byTier = (tier: number) => contacts?.find((c) => c.tier === tier);
  const time = formatTime(deadlineOn(localDate(new Date(), profile.timezone), deadline, profile.timezone), profile.timezone);

  const tSetup = await getTranslations('setup');

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1120px] px-4 pt-4 pb-16 sm:px-6 lg:px-8">
      <header className="sticky top-3 z-20 flex h-[60px] items-center justify-between rounded-full border border-line bg-paper/75 pr-2 pl-5 shadow-[0_10px_30px_-14px_rgba(11,42,46,0.22)] backdrop-blur-xl">
        <Logo />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link href={localePath(locale, '/home')} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-medium text-teal transition-colors hover:bg-teal-tint">
          <span aria-hidden="true">&larr;</span>
          <span>{t('back')}</span>
        </Link>
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <div>
            <p className="enter inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-raised py-1.5 pr-3.5 pl-3 text-[13px] font-medium text-ink-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-tap" />
              <span className="font-mono">{time}</span>
            </p>
            <h1 className="enter mt-5 text-[40px] leading-[44px] tracking-[-1.4px] md:text-[52px] md:leading-[56px] md:tracking-[-2px]">{t('title')}</h1>
            <p className="enter enter-2 mt-4 text-[17px] leading-7 text-ink-muted">{t('deadlineNow', { time })}</p>
          </div>

          <section aria-labelledby="account-title" className="hidden rounded-[24px] border border-line bg-surface-raised p-5 sm:p-6 lg:block">
            <AccountCard />
          </section>
          <p className="hidden text-[12px] text-ink-muted lg:block">{tSetup('emergency')}</p>
        </aside>

        <div className="flex flex-col gap-4">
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
          <section aria-labelledby="account-title-m" className="rounded-[24px] border border-line bg-surface-raised p-5 sm:p-6 lg:hidden">
            <AccountCard mobile />
          </section>
          <p className="text-[12px] text-ink-muted lg:hidden">{tSetup('emergency')}</p>
        </div>
      </div>
    </main>
  );

  function AccountCard({ mobile = false }: { mobile?: boolean }) {
    return (
      <>
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex size-9 flex-none items-center justify-center rounded-full bg-paper text-teal ring-1 ring-line"><Icon name="user" className="size-[18px]" /></span>
          <h2 id={mobile ? 'account-title-m' : 'account-title'} className="text-[17px] leading-6 font-medium tracking-[-0.2px]">{t('account')}</h2>
        </div>
        <p className="mt-4 text-[12px] text-ink-muted">{t('signedInAs')}</p>
        <p className="mt-0.5 truncate text-[15px] font-medium">{user.email}</p>
        <form action={signOut} className="mt-4">
          <input type="hidden" name="routeLocale" value={locale} />
          <button className="h-12 w-full rounded-full border border-line bg-paper px-5 text-[15px] font-medium text-teal transition-colors hover:bg-teal-tint">
            {t('signOut')}
          </button>
        </form>
      </>
    );
  }
}
