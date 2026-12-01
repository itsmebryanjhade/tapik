import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AccountForm } from '@/components/account/AccountForm';
import { Logo } from '@/components/landing/Logo';
import { ThemeToggle } from '@/components/landing/ThemeToggle';
import { createServerSupabase, getUserOrRedirect } from '@/lib/supabase/server';
import { saveSetup } from './actions';
import { localePath } from '@/lib/locale-path';

export default async function SetupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getUserOrRedirect(locale);
  const supabase = await createServerSupabase();
  const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle();
  if (profile) redirect(localePath(locale, '/settings'));

  const t = await getTranslations('setup');
  const steps = [
    { k: 'you', mark: 'bg-teal text-on-teal' },
    { k: 'c1', mark: 'border border-line bg-surface-raised text-teal' },
    { k: 'c2', mark: 'border border-line bg-surface-raised text-teal' },
  ] as const;

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1120px] px-4 pt-8 pb-16 sm:px-6 lg:px-8 lg:pt-10">
      <div className="flex items-center justify-between">
        <Logo />
        <ThemeToggle />
      </div>
      <div className="mt-10 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-10 lg:self-start">
          <p className="enter inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-raised py-1.5 pr-3.5 pl-3 text-[13px] font-medium text-ink-muted">
            <span aria-hidden="true" className="size-2 rounded-full bg-tap" />
            {t('eyebrow')}
          </p>
          <h1 className="enter mt-5 max-w-[14ch] text-[36px] leading-[42px] tracking-[-1.3px] text-balance md:text-[48px] md:leading-[54px] md:tracking-[-1.8px]">
            {t('title')}
          </h1>
          <p className="enter enter-2 mt-4 max-w-[46ch] text-[17px] leading-7 text-ink-muted">{t('body')}</p>

          <div className="mt-10 hidden rounded-[24px] border border-line bg-surface-raised p-6 lg:block">
            <p className="text-[13px] font-medium tracking-[0.2px] text-ink-muted">{t('ladder.title')}</p>
            <ol className="mt-5 flex flex-col">
              {steps.map(({ k, mark }, i) => (
                <li key={k} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-10 bottom-1 left-[19px] w-px bg-line" />}
                  <span aria-hidden="true" className={`relative flex size-10 flex-none items-center justify-center rounded-full font-mono text-[12px] font-medium ${mark}`}>
                    0{i + 1}
                  </span>
                  <span className="pt-1">
                    <span className="block text-[15px] font-medium">{t(`ladder.${k}`)}</span>
                    <span className="mt-0.5 block text-[13px] text-ink-muted">{t(`ladder.${k}When`)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-6 hidden text-[12px] text-ink-muted lg:block">{t('emergency')}</p>
        </aside>

        <div>
          <AccountForm
            action={saveSetup}
            submitLabel={t('save')}
            defaults={{ name: '', deadline: '10:00', language: locale === 'tl' ? 'tl' : 'en', contacts: [] }}
          />
          <p className="mt-8 text-[12px] text-ink-muted lg:hidden">{t('emergency')}</p>
        </div>
      </div>
    </main>
  );
}
