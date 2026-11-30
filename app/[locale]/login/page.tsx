import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { EmailForm } from '@/components/landing/EmailForm';

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  const { error } = await searchParams;
  setRequestLocale(locale);
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(`/${locale}`);

  const t = await getTranslations('auth');
  return (
    <main className="mx-auto flex min-h-screen max-w-[440px] flex-col px-4 pt-12 pb-16">
      <Link href={`/${locale}`} aria-label={t('back')} className="self-start rounded-sm">
        <picture>
          <source srcSet="/brand/tapik-lockup-horizontal-dark.svg" media="(prefers-color-scheme: dark)" />
          <img src="/brand/tapik-lockup-horizontal.svg" alt="Tapik" width={122} height={48} className="h-12 w-auto" />
        </picture>
      </Link>
      <h1 className="mt-12 text-[40px] leading-[44px] tracking-[-1.4px]">{t('loginTitle')}</h1>
      <p className="mt-3 mb-8 text-ink-muted">{t('loginBody')}</p>
      <EmailForm cta="send" initialError={error === 'link' ? 'errorLink' : undefined} />
      <Link href={`/${locale}`} className="mt-10 inline-flex min-h-11 items-center self-start text-sm font-medium text-teal underline-offset-4 hover:underline">
        {t('back')}
      </Link>
    </main>
  );
}
