import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { EmailForm } from '@/components/landing/EmailForm';
import { Icon } from '@/components/landing/Icon';
import { ctaBand } from '@/components/landing/Landing';
import { Logo } from '@/components/landing/Logo';
import { ThemeToggle } from '@/components/landing/ThemeToggle';
import { localePath } from '@/lib/locale-path';
import { languageAlternates } from '@/lib/site';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return { alternates: { canonical: localePath(locale, '/login'), languages: languageAlternates('/login') } };
}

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
  if (user) redirect(localePath(locale, '/home'));

  const t = await getTranslations();
  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      {/* Form column on paper. */}
      <div className="flex flex-col px-6 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Link href={localePath(locale)} aria-label={t('auth.back')} className="-m-2 rounded-full p-2">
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
            <Link href={localePath(locale)} className="nav-link mt-10 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-teal">
              <span aria-hidden="true">&larr;</span>
              <span>{t('auth.back')}</span>
            </Link>
          </div>
        </div>

        <p className="text-[12px] text-ink-muted">{t('footer.emergency')}</p>
      </div>

      {/* Brand panel (desktop): the final CTA's gradient, the app icon sending the signal, two glass notifications. */}
      <aside aria-hidden="true" style={ctaBand} className="login-panel relative m-3 hidden overflow-hidden rounded-[28px] text-on-teal lg:flex lg:flex-col lg:justify-end lg:p-14">
        <style>{`
          @keyframes login-wave { 0% { transform: translate(-50%, -50%) scale(.25); opacity: 0; } 15% { opacity: .5; } 100% { transform: translate(-50%, -50%) scale(1.9); opacity: 0; } }
          .login-panel .wave { animation: login-wave 8s cubic-bezier(.2,.5,.4,1) infinite; }
          @media (prefers-reduced-motion: reduce) {
            .login-panel .wave { animation: none; opacity: .35; }
            .login-panel .wave:nth-of-type(2) { transform: translate(-50%, -50%) scale(1.3); }
            .login-panel .wave:nth-of-type(3) { transform: translate(-50%, -50%) scale(1.7); }
          }
        `}</style>
        <div className="absolute top-[40%] left-1/2 size-0">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} style={{ animationDelay: `${i * -2}s` }} className="wave absolute top-0 left-0 size-[520px] rounded-full border border-white/40" />
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand icon */}
          <img src="/brand/tapik-icon-glossy.png" alt="" width={96} height={96} className="absolute top-0 left-0 size-24 max-w-none -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_18px_30px_rgba(0,0,0,0.35)]" />
        </div>

        {/* Glass notifications */}
        <div className="absolute top-[14%] left-[9%] flex w-[260px] items-start gap-3 rounded-[18px] border border-white/15 bg-white/10 p-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)] backdrop-blur-md">
          <span className="flex size-9 flex-none items-center justify-center rounded-full bg-white/15">
            <Icon name="check" className="size-[18px]" />
          </span>
          <span>
            <span className="block text-[14px] font-medium">{t('auth.panel.checkedTitle')}</span>
            <span className="mt-0.5 block text-[13px] text-on-teal/75">{t('auth.panel.checkedBody')}</span>
          </span>
        </div>
        <div className="absolute top-[56%] right-[9%] flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 py-2 pr-4 pl-3 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)] backdrop-blur-md">
          <span className="size-2.5 rounded-full bg-[#f2b705]" />
          <span className="text-[13px] font-medium">{t('auth.panel.streak')}</span>
        </div>

        <p className="relative max-w-[12ch] text-[56px] leading-[60px] tracking-[-2.4px]">{t('footer.tagline')}</p>
        <p className="relative mt-4 max-w-[24rem] text-lg leading-7 text-on-teal/80">{t('hero.body')}</p>
      </aside>
    </main>
  );
}
