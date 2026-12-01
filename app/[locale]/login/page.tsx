import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { EmailForm } from '@/components/landing/EmailForm';
import { ctaBand } from '@/components/landing/Landing';
import { Logo } from '@/components/landing/Logo';
import { ThemeToggle } from '@/components/landing/ThemeToggle';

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

  const t = await getTranslations();
  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      {/* Form column on paper. */}
      <div className="flex flex-col px-6 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Link href={`/${locale}`} aria-label={t('auth.back')} className="-m-2 rounded-full p-2">
            <Logo className="h-[30px] w-auto" />
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center py-16">
          <div className="w-full max-w-[420px]">
            <h1 className="text-[40px] leading-[44px] tracking-[-1.5px] text-balance md:text-[52px] md:leading-[56px] md:tracking-[-2.2px]">
              {t.rich('auth.loginTitle', { muted: (c) => <span className="block text-ink-muted">{c}</span> })}
            </h1>
            <p className="mt-5 mb-10 text-lg leading-7 text-ink-muted">{t('auth.loginBody')}</p>
            <EmailForm cta="send" initialError={error === 'link' ? 'errorLink' : undefined} />
            <Link href={`/${locale}`} className="nav-link mt-10 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-teal">
              <span aria-hidden="true">&larr;</span>
              <span>{t('auth.back')}</span>
            </Link>
          </div>
        </div>

        <p className="text-[12px] text-ink-muted">{t('footer.emergency')}</p>
      </div>

      {/* Brand panel (desktop): the final CTA's gradient with faint signal rings and the tagline. */}
      <aside aria-hidden="true" style={ctaBand} className="relative m-3 hidden overflow-hidden rounded-[28px] text-on-teal lg:flex lg:flex-col lg:justify-end lg:p-14">
        <svg viewBox="-400 -400 800 800" className="pointer-events-none absolute top-[38%] left-1/2 w-[900px] max-w-none -translate-x-1/2 -translate-y-1/2 fill-none stroke-white">
          <circle r="120" strokeOpacity="0.16" />
          <circle r="200" strokeOpacity="0.11" />
          <circle r="280" strokeOpacity="0.07" />
          <circle r="360" strokeOpacity="0.04" />
          <circle r="22" className="fill-tap stroke-none" />
        </svg>
        <p className="relative max-w-[12ch] text-[56px] leading-[60px] tracking-[-2.4px]">{t('footer.tagline')}</p>
        <p className="relative mt-4 max-w-[24rem] text-lg leading-7 text-on-teal/80">{t('hero.body')}</p>
      </aside>
    </main>
  );
}
