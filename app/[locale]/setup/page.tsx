import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AccountForm } from '@/components/account/AccountForm';
import { Logo } from '@/components/landing/Logo';
import { createServerSupabase, getUserOrRedirect } from '@/lib/supabase/server';
import { saveSetup } from './actions';

export default async function SetupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getUserOrRedirect(locale);
  const supabase = await createServerSupabase();
  const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle();
  if (profile) redirect(`/${locale}/settings`);

  const t = await getTranslations('setup');
  return (
    <main className="mx-auto flex min-h-screen max-w-[440px] flex-col px-4 pt-12 pb-16">
      <Logo />
      <h1 className="mt-12 text-[32px] leading-[38px] tracking-[-1px]">{t('title')}</h1>
      <p className="mt-3 mb-10 text-ink-muted">{t('body')}</p>
      <AccountForm
        action={saveSetup}
        submitLabel={t('save')}
        defaults={{ name: '', deadline: '10:00', language: locale === 'tl' ? 'tl' : 'en', contacts: [] }}
      />
      <p className="mt-10 text-[12px] text-ink-muted">{t('emergency')}</p>
    </main>
  );
}
