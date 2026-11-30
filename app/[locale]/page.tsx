import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { Landing } from '@/components/landing/Landing';
import { Logo } from '@/components/landing/Logo';

async function signOut(formData: FormData) {
  'use server';
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  const locale = formData.get('locale') === 'tl' ? 'tl' : 'en';
  redirect(`/${locale}`);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return <Landing locale={locale} />;

  // shortcut: placeholder home until build plan Task 9 replaces it with the check-in screen.
  const t = await getTranslations('home');
  return (
    <main className="mx-auto flex min-h-screen max-w-[440px] flex-col px-4 pt-12">
      <Logo />
      <h1 className="mt-12 text-[28px] leading-[34px] tracking-[-0.8px] break-words">{t('signedInAs', { email: user.email ?? '' })}</h1>
      <p className="mt-3 text-ink-muted">{t('body')}</p>
      <form action={signOut} className="mt-8">
        <input type="hidden" name="locale" value={locale} />
        <button className="h-12 rounded-sm border border-line bg-surface-raised px-5 text-[15px] font-medium text-teal transition-colors hover:bg-teal-tint">
          {t('signOut')}
        </button>
      </form>
    </main>
  );
}
