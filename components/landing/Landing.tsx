import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { EmailForm } from './EmailForm';
import { HeroRipples } from './HeroRipples';
import { Icon } from './Icon';
import { LadderReveal } from './LadderReveal';
import { Logo } from './Logo';
import { InstallSection } from './InstallSection';
import { PhoneDemo } from './PhoneDemo';
import { ScrollReveal } from './ScrollReveal';
import { ThemeToggle } from './ThemeToggle';
import { localePath } from '@/lib/locale-path';

const wrap = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8';
const section = 'py-20 md:py-28';

// Hero texture: a fine dot grid in the line colour, fading out from behind the headline.
const heroDots = {
  backgroundImage: 'radial-gradient(var(--line) 1px, transparent 1.4px)',
  backgroundSize: '22px 22px',
  maskImage: 'radial-gradient(ellipse 70% 55% at 50% 38%, #000 25%, transparent 75%)',
  WebkitMaskImage: 'radial-gradient(ellipse 70% 55% at 50% 38%, #000 25%, transparent 75%)',
} as React.CSSProperties;

// Final CTA band: deep teal gradient from the glossy app icon with a faint tap-yellow glow (owner's call; the one
// gradient outside the icon). Tokens are pinned to light values so the text and form stay light-on-dark in both themes.
export const ctaBand = {
  '--paper': '#f7f9f8', '--surface': '#ebf0ee', '--surface-raised': '#ffffff', '--line': '#d5e2df',
  '--ink': '#0b2a2e', '--ink-muted': '#4a6a6d', '--teal': '#06525c', '--on-teal': '#f7f9f8', '--teal-tint': '#e3eeec',
  colorScheme: 'light',
  background: [
    'radial-gradient(40% 70% at 85% 0%, rgba(242, 183, 5, 0.14), transparent 70%)',
    'radial-gradient(55% 100% at 15% 0%, #1a8a92 0%, transparent 65%)',
    'linear-gradient(165deg, #0a6872 0%, #06525c 45%, #043a41 100%)',
  ].join(', '),
} as React.CSSProperties;

export function Landing({ locale }: { locale: string }) {
  const t = useTranslations();

  const steps = ['one', 'two', 'three'] as const;
  const faqs = ['free', 'contacts', 'busy', 'emergency', 'data'] as const;

  return (
    <>
      <a href="#main" className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-50 focus-visible:rounded-sm focus-visible:bg-teal focus-visible:px-4 focus-visible:py-3 focus-visible:text-on-teal">
        {t('site.skip')}
      </a>

      {/* Floating pill header: frosted, rounded, logo left, links centred, theme toggle and Sign in right. */}
      <header className="sticky top-0 z-40 pt-3">
        <div className={wrap}>
          <nav
            aria-label="Main"
            className="grid h-[60px] grid-cols-[1fr_auto] items-center rounded-full border border-line bg-paper/75 pr-2 pl-5 shadow-[0_10px_30px_-14px_rgba(11,42,46,0.22)] backdrop-blur-xl md:grid-cols-[1fr_auto_1fr]"
          >
            <Link href={localePath(locale)} aria-label={t('site.home')} className="-m-2 flex items-center justify-self-start rounded-full p-2">
              <Logo className="h-[30px] w-auto" />
            </Link>
            <ul className="hidden items-center md:flex">
              {(['how', 'privacy', 'install', 'faq'] as const).map((k) => (
                <li key={k}>
                  <a href={`#${k}`} className="nav-link inline-flex min-h-11 items-center rounded-full px-4 text-[15px] text-ink-muted transition-colors duration-150 hover:text-ink">
                    <span>{t(`site.${k}`)}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-1 justify-self-end">
              <ThemeToggle />
              <Link href={localePath(locale, '/login')} className="inline-flex h-11 items-center rounded-full bg-teal px-5 text-[15px] font-medium text-on-teal transition-[opacity,transform] duration-150 hover:opacity-90 active:translate-y-px">
                {t('site.signIn')}
              </Link>
            </div>
          </nav>
        </div>
      </header>
      <ScrollReveal />

      <main id="main">
        {/* Hero: centred copy on paper, the working app rising from the section's bottom edge. */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" style={heroDots} className="hero-fade pointer-events-none absolute inset-0" />
          <div className={`${wrap} relative flex flex-col items-center pt-14 text-center md:pt-20`}>
            <p className="enter inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-raised py-1.5 pr-3.5 pl-3 text-[13px] font-medium text-ink-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-tap" />
              {t('hero.eyebrow')}
            </p>
            <h1 style={{ animationDelay: '80ms' }} className="enter mt-7 text-[42px] leading-[46px] tracking-[-1.6px] text-balance sm:text-[60px] sm:leading-[62px] sm:tracking-[-2.4px] lg:text-[76px] lg:leading-[80px] lg:tracking-[-3.2px]">
              {t.rich('hero.title', {
                nb: (c) => <span className="whitespace-nowrap">{c}</span>,
                muted: (c) => <span className="text-ink-muted lg:block">{c}</span>,
              })}
            </h1>
            <p style={{ animationDelay: '160ms' }} className="enter mt-6 max-w-[26rem] text-lg leading-7 text-balance text-ink-muted">{t('hero.body')}</p>
            <div style={{ animationDelay: '240ms' }} className="enter mt-9 flex w-full justify-center text-left">
              <EmailForm compact />
            </div>

            <div className="relative mt-16 h-[440px] w-full sm:h-[520px]">
              <div className="hero-fade absolute inset-0">
                <HeroRipples />
              </div>

              {/* Two story cards beside the phone (desktop only). */}
              <div aria-hidden="true" className="hero-card-l absolute top-24 right-[calc(50%+190px)] hidden w-[262px] items-start gap-3 rounded-md border border-line bg-surface-raised p-3.5 text-left shadow-raised lg:flex">
                <span className="flex size-8 flex-none items-center justify-center rounded-full bg-alert-tint text-alert">
                  <Icon name="bell" className="size-4" />
                </span>
                <span>
                  <span className="block text-[13px] font-medium">{t('hero.cards.alertTitle')}</span>
                  <span className="mt-0.5 block text-[12px] text-ink-muted">{t('hero.cards.alertBody')}</span>
                </span>
              </div>
              <div aria-hidden="true" className="hero-card-r absolute top-60 left-[calc(50%+190px)] hidden w-[220px] items-start gap-3 rounded-md border border-line bg-surface-raised p-3.5 text-left shadow-raised lg:flex">
                <span className="flex size-8 flex-none items-center justify-center rounded-full bg-teal-tint text-teal">
                  <Icon name="mapOff" className="size-4" />
                </span>
                <span>
                  <span className="block text-[13px] font-medium">{t('hero.cards.privacyTitle')}</span>
                  <span className="mt-0.5 block text-[12px] text-ink-muted">{t('hero.cards.privacyBody')}</span>
                </span>
              </div>

              {/* Clipped to the hero's height so the phone ends in the bottom fade, whatever its screen holds. */}
              <div className="absolute top-0 left-1/2 h-full -translate-x-1/2 overflow-hidden px-10 text-left">
                <div className="hero-rise">
                  <PhoneDemo />
                </div>
              </div>
            </div>
          </div>
          {/* No seam: the hero's bottom dissolves into the next section's surface, phone and rings with it. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-b from-transparent to-section" />
        </section>

        {/* Why: editorial split (heading left, the 1-in-11 stat card right), then the three gaps. */}
        <section className="relative overflow-hidden bg-section">
          <div className={`${wrap} ${section} flex flex-col items-center`}>
            <div className="grid w-full items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
              <h2 data-reveal className="max-w-[14ch] text-[36px] leading-[42px] tracking-[-1.3px] text-balance md:text-[56px] md:leading-[62px] md:tracking-[-2.2px]">
                {t.rich('why.title', { muted: (c) => <span className="text-ink-muted">{c}</span> })}
              </h2>

              <figure data-reveal className="rounded-[24px] border border-line bg-surface-raised p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-[64px] leading-none tracking-[-2.8px] text-ink-muted md:text-[88px] md:tracking-[-3.8px]">
                    {t.rich('why.stat', { em: (c) => <span className="text-teal">{c}</span> })}
                  </p>
                  <span className="mt-2 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] font-medium text-ink-muted">PIDS</span>
                </div>
                {/* A street of eleven homes; one is a person living alone. */}
                <div aria-hidden="true" className="mt-8 grid grid-cols-11 gap-1 sm:gap-1.5">
                  {Array.from({ length: 11 }, (_, i) => (
                    <span
                      key={i}
                      className={`flex h-12 items-center justify-center rounded-sm sm:h-16 ${i === 7 ? 'bg-teal text-on-teal' : 'bg-surface text-ink-muted/40'}`}
                    >
                      <Icon name="home" className="size-4 sm:size-5" />
                    </span>
                  ))}
                </div>
                <figcaption className="mt-6 flex flex-col gap-1.5 border-t border-line pt-5">
                  <span className="text-[17px] leading-6">{t('why.statBody')}</span>
                  <span className="text-[12px] text-ink-muted">{t('why.source')}</span>
                </figcaption>
              </figure>
            </div>

            <div data-reveal className="mt-24 flex w-full items-center gap-5">
              <span aria-hidden="true" className="h-px flex-1 bg-line" />
              <h3 className="text-[13px] font-medium tracking-[0.2px] text-ink-muted">{t('why.toolsTitle')}</h3>
              <span aria-hidden="true" className="h-px flex-1 bg-line" />
            </div>
            <ul data-reveal-group className="mt-6 grid w-full gap-4 text-left md:grid-cols-3">
              {([
                ['reply', 'message'],
                ['tracking', 'pin'],
                ['rule', 'users'],
              ] as const).map(([k, icon]) => (
                <li key={k} className="rounded-lg border border-line bg-surface-raised p-2">
                  <div aria-hidden="true" className="relative flex h-40 flex-col justify-center rounded-md bg-paper px-6">
                    <span className="absolute top-3.5 left-4 flex items-center gap-1.5 text-[11px] font-medium tracking-[0.2px] text-ink-muted">
                      <Icon name={icon} className="size-3.5" />
                      {t(`why.points.${k}.app`)}
                    </span>
                    {k === 'reply' && (
                      <div className="mt-4 flex flex-col items-end gap-1.5">
                        <span className="rounded-[16px] rounded-br-sm bg-teal px-3.5 py-2 text-sm text-on-teal">{t('why.points.reply.ui')}</span>
                        <span className="text-[11px] text-ink-muted">
                          {t('why.points.reply.meta')} · <span className="font-medium text-alert">{t('why.points.reply.flag')}</span>
                        </span>
                      </div>
                    )}
                    {k === 'tracking' && (
                      <div className="mt-4 flex flex-col items-start gap-1.5">
                        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-raised py-1.5 pr-3.5 pl-2.5 text-sm">
                          <span className="relative flex size-2.5"><span className="absolute inset-0 rounded-full bg-teal opacity-30 ring-4 ring-teal/20" /><span className="relative size-2.5 rounded-full bg-teal" /></span>
                          {t('why.points.tracking.ui')}
                        </span>
                        <span className="pl-1 text-[11px] text-ink-muted">
                          {t('why.points.tracking.meta')} · <span className="font-medium text-alert">{t('why.points.tracking.flag')}</span>
                        </span>
                      </div>
                    )}
                    {k === 'rule' && (
                      <div className="mt-4 flex items-center gap-3">
                        <span className="relative flex size-10 items-center justify-center rounded-full bg-surface text-sm font-medium text-ink-muted">
                          J<span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-paper bg-line" />
                        </span>
                        <span className="flex flex-col">
                          <span className="text-sm font-medium">{t('why.points.rule.ui')}</span>
                          <span className="text-[11px] text-ink-muted">
                            {t('why.points.rule.meta')} <span className="font-medium text-alert">{t('why.points.rule.flag')}</span>
                          </span>
                        </span>
                      </div>
                    )}
                  </div>
                  <h4 className="px-4 pt-4 pb-3 text-[17px] leading-6 font-medium tracking-[-0.2px]">{t(`why.points.${k}.title`)}</h4>
                </li>
              ))}
            </ul>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-paper" />
        </section>

        {/* How it works */}
        <section id="how" className="relative">
          <div className={`${wrap} ${section}`}>
            <h2 data-reveal className="mx-auto max-w-[20ch] text-center text-[36px] leading-[42px] tracking-[-1.3px] text-balance md:text-[56px] md:leading-[62px] md:tracking-[-2.2px]">
              {t.rich('how.title', { muted: (c) => <span className="block text-ink-muted">{c}</span> })}
            </h2>
            <ol data-reveal-group className="mt-14 grid gap-4 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s} className="rounded-lg border border-line bg-surface-raised p-2">
                  <div aria-hidden="true" className="relative flex h-44 items-center justify-center rounded-md bg-surface px-5">
                    <span className="absolute top-3 left-3 rounded-full border border-line bg-surface-raised px-2 py-0.5 font-mono text-[11px] font-medium text-teal">0{i + 1}</span>
                    {i === 0 && (
                      <div className="w-full max-w-[240px] rounded-md border border-line bg-surface-raised p-3.5">
                        <p className="text-[12px] font-medium text-ink-muted">{t('how.ui.deadline')}</p>
                        <p className="mt-1 flex h-9 items-center justify-between rounded-sm border border-line bg-paper px-3 font-mono text-[14px] font-medium">
                          10:00 AM
                          <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current text-ink-muted" strokeWidth={1.75}><path d="m6 9 6 6 6-6" /></svg>
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {(['rosa', 'mama'] as const).map((c) => (
                            <span key={c} className="inline-flex items-center gap-1.5 rounded-full bg-teal-tint py-1 pr-2.5 pl-1 text-[12px] text-teal">
                              <span className="flex size-5 items-center justify-center rounded-full bg-surface-raised text-[10px] font-medium">{t(`phone.${c}Initial`)}</span>
                              {t(`phone.${c}`)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {i === 1 && (
                      <div className="flex flex-col items-center gap-3">
                        <span className="flex size-24 flex-col items-center justify-center rounded-full bg-teal text-on-teal shadow-raised ring-8 ring-teal-tint">
                          <b className="text-[17px] leading-5 font-medium tracking-[-0.3px]">{t('phone.button')}</b>
                        </span>
                        <span className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                          <span className="size-2 rounded-full bg-tap" />
                          {t('phone.streak', { count: 12 })}
                        </span>
                      </div>
                    )}
                    {i === 2 && (
                      <div className="flex w-full max-w-[260px] items-start gap-2.5 rounded-md bg-alert-tint px-3.5 py-3 text-[13px] leading-[18px] text-alert">
                        <Icon name="bell" className="mt-px size-[18px]" />
                        <span>
                          <strong className="font-medium">{t('how.ui.alertStrong')}</strong> {t('how.ui.alert')}
                        </span>
                      </div>
                    )}
                  </div>
                  <h3 className="px-4 pt-4 pb-3 text-[17px] leading-6 font-medium tracking-[-0.2px]">{t(`how.steps.${s}.title`)}</h3>
                </li>
              ))}
            </ol>

            <div data-reveal className="mt-4 rounded-[24px] border border-line bg-surface p-4 sm:p-6 lg:p-8">
              <h3 className="text-[13px] font-medium tracking-[0.2px] text-ink-muted">{t('how.ladderTitle')}</h3>
              <LadderReveal className="relative mt-5 lg:mt-7">
                {/* Desktop track: alert from step 1 to 3, safe from 3 to 4; node centres sit 6px into each column. */}
                <span aria-hidden="true" className="absolute top-[5px] right-[calc((100%-48px)/4-6px)] left-1.5 hidden h-0.5 bg-line lg:block" />
                <span aria-hidden="true" className="ladder-fill absolute top-[5px] left-1.5 hidden h-0.5 w-[calc(2*((100%-48px)/4+16px))] bg-alert lg:block" />
                <span aria-hidden="true" className="ladder-fill ladder-fill-2 absolute top-[5px] left-[calc(6px+2*((100%-48px)/4+16px))] hidden h-0.5 w-[calc((100%-48px)/4+16px)] bg-safe lg:block" />
                <ol aria-label={t('how.ladderTitle')} className="relative flex flex-col gap-3 pl-8 before:absolute before:top-6 before:bottom-6 before:left-[7px] before:w-0.5 before:bg-line lg:grid lg:grid-cols-4 lg:items-start lg:gap-4 lg:pl-0 lg:before:hidden">
                  <Step tone="alert" title={t('how.ladder.you')} time="10:00 AM" sub={t('how.ladder.youSub')} />
                  <Step tone="alert" title={t('how.ladder.rosa')} time="10:30 AM" sub={t('how.ladder.rosaSub')} msg={t('how.ladder.rosaMsg')} />
                  <Step tone="alert" title={t('how.ladder.mama')} time="11:00 AM" sub={t('how.ladder.mamaSub')} />
                  <Step tone="safe" title={t('how.ladder.safe')} time="11:12 AM" sub={t('how.ladder.safeSub')} />
                </ol>
              </LadderReveal>
            </div>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-section" />
        </section>

        {/* Privacy */}
        <section id="privacy" className="relative bg-section">
          <div className={`${wrap} ${section} grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16`}>
            <div>
              <h2 data-reveal className="max-w-[14ch] text-[36px] leading-[42px] tracking-[-1.3px] text-balance md:text-[56px] md:leading-[62px] md:tracking-[-2.2px]">
                {t.rich('privacy.title', { muted: (c) => <span className="text-ink-muted">{c}</span> })}
              </h2>
              <ul data-reveal-group className="mt-10 border-t border-line">
                {([
                  ['location', 'mapOff'],
                  ['status', 'check'],
                  ['consent', 'mail'],
                  ['emergency', 'phone'],
                ] as const).map(([k, icon]) => (
                  <li key={k} className="flex items-center gap-4 border-b border-line py-4">
                    <span className="flex size-9 flex-none items-center justify-center rounded-full bg-surface-raised text-teal ring-1 ring-line">
                      <Icon name={icon} className="size-[18px]" />
                    </span>
                    <h3 className="text-[17px] leading-6 font-medium tracking-[-0.2px]">{t(`privacy.points.${k}.title`)}</h3>
                  </li>
                ))}
              </ul>
            </div>

            {/* The alert email a contact receives: status only, never a location. Decorative. */}
            <div data-reveal aria-hidden="true" className="overflow-hidden rounded-[24px] border border-line bg-surface-raised">
              <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
                <span className="size-2.5 rounded-full bg-line" />
                <span className="size-2.5 rounded-full bg-line" />
                <span className="size-2.5 rounded-full bg-line" />
              </div>
              <dl className="grid grid-cols-[64px_1fr] gap-y-1.5 border-b border-line px-5 py-4 text-[13px] sm:px-6">
                <dt className="text-ink-muted">{t('privacy.email.fromLabel')}</dt>
                <dd>Tapik &lt;alerts@tapik.sanx.dev&gt;</dd>
                <dt className="text-ink-muted">{t('privacy.email.toLabel')}</dt>
                <dd>Aling Rosa</dd>
                <dt className="text-ink-muted">{t('privacy.email.subjectLabel')}</dt>
                <dd className="font-medium">{t('privacy.email.subject')}</dd>
              </dl>
              <div className="px-5 py-6 sm:px-6">
                <p className="text-[15px] leading-[23px]">{t('privacy.email.body')}</p>
                <div className="mt-5 flex items-center justify-between gap-4 rounded-md bg-alert-tint px-4 py-3 text-alert">
                  <span className="flex items-center gap-2 text-[13px] font-medium">
                    <Icon name="bell" className="size-[18px]" />
                    {t('privacy.email.last')}
                  </span>
                  <span className="font-mono text-[13px] font-medium">{t('privacy.email.lastValue')}</span>
                </div>
                <div className="mt-6 border-t border-line pt-4 text-[12px] leading-[18px] text-ink-muted">
                  <p>{t('footer.emergency')}</p>
                  <p className="mt-1 text-teal underline underline-offset-2">{t('privacy.email.remove')}</p>
                </div>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-paper" />
        </section>

        {/* Who it's for: two-tone heading; each persona card shows their own little ladder (you, nearby, family). */}
        <section className="relative">
          <div className={`${wrap} ${section}`}>
            <h2 data-reveal className="mx-auto max-w-[20ch] text-center text-[36px] leading-[42px] tracking-[-1.3px] text-balance md:text-[56px] md:leading-[62px] md:tracking-[-2.2px]">
              {t.rich('who.title', { muted: (c) => <span className="block text-ink-muted">{c}</span> })}
            </h2>
            <ul data-reveal-group className="mt-14 grid gap-4 md:grid-cols-3">
              {([
                ['students', 'book'],
                ['parents', 'plane'],
                ['workers', 'briefcase'],
              ] as const).map(([k, icon]) => (
                <li key={k} className="rounded-lg border border-line bg-surface-raised p-2">
                  <div className="relative flex h-44 items-center justify-center rounded-md bg-surface px-4">
                    <span aria-hidden="true" className="absolute top-3 left-3 flex size-7 items-center justify-center rounded-full border border-line bg-surface-raised text-teal">
                      <Icon name={icon} className="size-3.5" />
                    </span>
                    <ol className="flex w-full max-w-[300px] items-start justify-between">
                      {([
                        ['you', 'user', t('who.you'), null],
                        ['nearby', 'home', t(`who.items.${k}.nearbyName`), t(`who.items.${k}.nearbyNote`)],
                        ['family', 'users', t(`who.items.${k}.familyName`), t(`who.items.${k}.familyNote`)],
                      ] as const).map(([role, ic, name, note], i) => (
                        <li key={role} className="relative flex w-[33%] flex-col items-center text-center">
                          {i > 0 && <span aria-hidden="true" className="absolute top-[22px] right-1/2 w-full border-t border-dashed border-line" />}
                          <span aria-hidden="true" className={`relative z-10 flex size-11 items-center justify-center rounded-full ${role === 'you' ? 'bg-teal text-on-teal' : 'border border-line bg-surface-raised text-teal'}`}>
                            <Icon name={ic} className="size-[18px]" />
                          </span>
                          <span className="mt-2 text-[13px] leading-4 font-medium">{name}</span>
                          {note && <span className="mt-0.5 text-[11px] leading-4 text-ink-muted">{note}</span>}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <h3 className="px-4 pt-4 pb-3 text-[17px] leading-6 font-medium tracking-[-0.2px]">{t(`who.items.${k}.title`)}</h3>
                </li>
              ))}
            </ul>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-section" />
        </section>

        {/* Install: the app on your home screen, with steps for every device. */}
        <section id="install" className="relative">
          <div className={`${wrap} ${section}`}>
            <InstallSection title={t.rich('install.title', { muted: (c) => <span className="block text-ink-muted">{c}</span> })} />
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-section">
          <div className={`${wrap} ${section} grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16`}>
            <h2 data-reveal className="max-w-[12ch] text-[36px] leading-[42px] tracking-[-1.3px] text-balance md:text-[56px] md:leading-[62px] md:tracking-[-2.2px]">
              {t.rich('faq.title', { muted: (c) => <span className="block text-ink-muted">{c}</span> })}
            </h2>
            <div data-reveal className="overflow-hidden rounded-[24px] border border-line bg-surface-raised">
              {faqs.map((f, i) => (
                <details key={f} open={i === 0} className="faq group border-b border-line last:border-0">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[17px] leading-6 font-medium tracking-[-0.2px] transition-colors hover:text-teal sm:px-6 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-baseline gap-4">
                      <span aria-hidden="true" className="w-5 flex-none font-mono text-[12px] font-medium text-teal">0{i + 1}</span>
                      {t(`faq.items.${f}.q`)}
                    </span>
                    <span aria-hidden="true" className="flex size-8 flex-none items-center justify-center rounded-full border border-line text-teal transition-[transform,background-color] duration-200 group-open:rotate-45 group-open:bg-teal-tint motion-reduce:transition-none">
                      <Icon name="plus" className="size-4" />
                    </span>
                  </summary>
                  <p className="max-w-[36rem] pr-5 pb-5 pl-14 text-ink-muted sm:pr-6 sm:pl-15">{t(`faq.items.${f}.a`)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA: full-bleed band on the brand gradient (owner's call; the one gradient outside the icon). */}
        <section style={ctaBand} className="text-on-teal">
          <div data-reveal-group className={`${wrap} flex flex-col items-center py-24 text-center md:py-32`}>
            <h2 className="max-w-[16ch] text-[34px] leading-[40px] tracking-[-1.2px] text-balance md:text-[52px] md:leading-[58px] md:tracking-[-2px]">{t('cta.title')}</h2>
            <p className="mt-4 max-w-[28rem] text-lg leading-7 text-balance text-on-teal/80">{t('cta.body')}</p>
            <div className="mt-10 flex w-full justify-center text-left">
              <EmailForm onTeal compact />
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className={`${wrap} grid grid-cols-2 gap-x-6 gap-y-10 pt-16 pb-12 md:grid-cols-[1.6fr_1fr_1fr_1fr] md:gap-8 md:pt-20`}>
          <div className="col-span-2 md:col-span-1">
            <Link href={localePath(locale)} aria-label={t('site.home')} className="-m-1.5 inline-flex rounded-sm p-1.5">
              <Logo />
            </Link>
            <p className="mt-4 max-w-[17rem] text-[15px] leading-[22px] text-ink-muted">{t('footer.about')}</p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface-raised py-1.5 pr-3.5 pl-2.5 text-[13px] font-medium">
              <Icon name="phone" className="size-4 text-alert" />
              {t('footer.emergencyShort')}
            </p>
          </div>

          <nav aria-labelledby="footer-product">
            <h2 id="footer-product" className="text-[13px] font-medium tracking-[0.2px] text-ink">{t('footer.product')}</h2>
            <ul className="mt-3 flex flex-col">
              {(['how', 'privacy', 'install', 'faq'] as const).map((k) => (
                <li key={k}>
                  <a href={`#${k}`} className="nav-link -mx-1 inline-flex min-h-11 items-center px-1 text-[15px] text-ink-muted transition-colors hover:text-ink">
                    <span>{t(`site.${k}`)}</span>
                  </a>
                </li>
              ))}
              <li>
                <Link href={localePath(locale, '/login')} className="nav-link -mx-1 inline-flex min-h-11 items-center px-1 text-[15px] text-ink-muted transition-colors hover:text-ink">
                  <span>{t('site.signIn')}</span>
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-language">
            <h2 id="footer-language" className="text-[13px] font-medium tracking-[0.2px] text-ink">{t('footer.language')}</h2>
            <ul className="mt-3 flex flex-col">
              {(['en', 'tl'] as const).map((l) => (
                <li key={l}>
                  <Link
                    href={localePath(l)}
                    hrefLang={l}
                    aria-current={l === locale ? 'page' : undefined}
                    className={`nav-link -mx-1 inline-flex min-h-11 items-center gap-2 px-1 text-[15px] transition-colors ${l === locale ? 'text-ink' : 'text-ink-muted hover:text-ink'}`}
                  >
                    <span>{l === 'en' ? 'English' : 'Taglish'}</span>
                    {l === locale && <Icon name="check" className="size-4 text-teal" />}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-project">
            <h2 id="footer-project" className="text-[13px] font-medium tracking-[0.2px] text-ink">{t('footer.project')}</h2>
            <ul className="mt-3 flex flex-col">
              <li>
                <a href="https://github.com/cypggs/safety-checkin" className="nav-link -mx-1 inline-flex min-h-11 items-center px-1 text-[15px] text-ink-muted transition-colors hover:text-ink">
                  <span>{t('footer.credit')}</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className={wrap}>
          <div className="flex flex-col gap-2 border-t border-line py-6 text-[13px] text-ink-muted md:flex-row md:items-center md:justify-between">
            <p>
              &copy; 2026 Tapik. {t('footer.tagline')} Built by{' '}
              <a href="https://bryanjhadeebuan.sanx.dev" className="font-medium text-ink underline underline-offset-4 transition-colors hover:text-teal">
                Bryan Jhade Ebuan
              </a>
            </p>
            <p>{t('footer.emergency')}</p>
          </div>
        </div>
      </footer>
    </>
  );
}

function Step({ tone, title, time, sub, msg }: { tone: 'alert' | 'safe'; title: string; time: string; sub: string; msg?: string }) {
  const safe = tone === 'safe';
  return (
    <li className="relative">
      <span className={`absolute top-5 -left-[30px] size-3 rounded-full ring-4 ring-surface lg:top-0 lg:left-0 ${safe ? 'bg-safe' : 'bg-alert'}`} />
      <p className={`absolute top-0 left-4 hidden h-3 items-center bg-surface px-2 font-mono text-[13px] font-medium lg:flex ${safe ? 'text-safe' : 'text-alert'}`}>{time}</p>
      <div className={`rounded-md px-4 py-3.5 lg:mt-5 ${safe ? 'bg-safe-tint text-safe' : 'bg-alert-tint text-alert'}`}>
        <div className="flex items-baseline justify-between gap-3">
          <span className="flex items-center gap-2 text-lg leading-[26px] font-medium tracking-[-0.2px]">
            <Icon name={safe ? 'check' : 'bell'} />
            <span className={safe ? '' : 'text-ink'}>{title}</span>
          </span>
          <span className="font-mono text-[13px] font-medium lg:hidden">{time}</span>
        </div>
        <p className="mt-0.5 text-sm">{sub}</p>
        {msg && <p className="mt-2.5 rounded-sm bg-surface-raised px-3 py-2.5 text-sm text-ink">{msg}</p>}
      </div>
    </li>
  );
}
