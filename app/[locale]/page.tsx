import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { HeroRipples } from '@/components/landing/HeroRipples';
import { Landing } from '@/components/landing/Landing';
import { Logo } from '@/components/landing/Logo';
import { ThemeToggle } from '@/components/landing/ThemeToggle';
import { Icon } from '@/components/landing/Icon';
import { StatusBanner, type BannerState } from '@/components/tapik/StatusBanner';
import { CheckInButton } from '@/components/tapik/CheckInButton';
import { Countdown } from '@/components/tapik/Countdown';
import { BusyToggle } from '@/components/tapik/BusyToggle';
import { Ladder } from '@/components/tapik/Ladder';
import { History } from '@/components/tapik/History';
import type { AlertRow, CheckinRow, ContactRow, ProfileRow, SilenceRow } from '@/lib/db/types';
import { countdownTarget, formatTime, isDone, isSatisfied, localDate, nextDeadline, streak } from '@/lib/time/deadline';
import { localePath } from '@/lib/locale-path';

const DAY = 24 * 60 * 60 * 1000;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return <Landing locale={locale} />;

  const now = new Date();
  const [{ data: profile }, { data: contacts }, { data: checkinRows }, { data: silence }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle<ProfileRow>(),
    supabase.from('contacts').select('*').eq('user_id', user.id).order('tier').returns<ContactRow[]>(),
    supabase.from('checkins').select('at').eq('user_id', user.id).gte('at', new Date(now.getTime() - 60 * DAY).toISOString())
      .order('at', { ascending: false }).returns<Pick<CheckinRow, 'at'>[]>(),
    supabase.from('silences').select('*').eq('user_id', user.id).order('started_at', { ascending: false }).limit(1).maybeSingle<SilenceRow>(),
  ]);
  if (!profile) redirect(localePath(locale, '/setup'));

  const tz = profile.timezone;
  const deadline = profile.deadline.slice(0, 5);
  const today = localDate(now, tz);
  const checkins = (checkinRows ?? []).map((r) => new Date(r.at));
  const latest = checkins[0];
  // History shows one row per day: that day's first check-in (older data may hold repeat taps).
  const perDay = [...new Map(checkins.map((c) => [localDate(c, tz), c])).values()];
  // Done: the upcoming deadline is covered, or a check-in made today covered the one that just passed (see isDone).
  const doneToday = !!latest && isDone(now, deadline, tz, checkins);

  // The ladder shows the open silence, or one resolved today (with its safe row); otherwise only waiting steps.
  const shown = silence && (!silence.resolved_at || localDate(new Date(silence.resolved_at), tz) === today) ? silence : null;
  const { data: alertRows } = shown
    ? await supabase.from('alerts').select('*').eq('silence_id', shown.id).order('created_at').returns<AlertRow[]>()
    : { data: [] as AlertRow[] };
  const alerts = alertRows ?? [];

  const target = countdownTarget(now, deadline, tz, checkins);
  // A check-in that already covers the upcoming deadline counts toward the streak now, not after the deadline passes.
  const upcoming = nextDeadline(now, deadline, tz);
  const streakDays = streak(checkins, deadline, tz, isSatisfied(upcoming, checkins) ? upcoming : now);

  const t = await getTranslations('home');
  const hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: tz }).format(now));
  const greeting = t.rich(hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening', { name: profile.name, muted: (c) => <span className="block text-ink-muted">{c}</span> });

  let banner: { state: BannerState; strong: string; text: string };
  if (profile.busy) {
    banner = { state: 'paused', strong: t('pausedStrong'), text: t('paused') };
  } else if (shown && !shown.resolved_at) {
    const last = alerts.filter((a) => a.sent_at).sort((a, b) => Date.parse(b.sent_at!) - Date.parse(a.sent_at!))[0];
    const at = last && formatTime(new Date(last.sent_at!), tz);
    const name = last && last.recipient !== 'user' ? contacts?.find((c) => c.tier === (last.recipient === 'c1' ? 1 : 2))?.name : undefined;
    banner = { state: 'escalating', strong: t('escStrong'), text: !last ? t('escNone') : name ? t('escContact', { name, time: at }) : t('escYou', { time: at }) };
  } else if (shown?.resolved_at) {
    const told = alerts.some((a) => a.sent_at && a.recipient !== 'user');
    banner = { state: 'safe', strong: t('safeStrong', { time: formatTime(new Date(shown.resolved_at), tz) }), text: t(told ? 'safeTold' : 'safeQuiet') };
  } else if (doneToday) {
    banner = { state: 'done', strong: t('doneStrong', { time: formatTime(latest, tz) }), text: t('done') };
  } else {
    banner = { state: 'waiting', strong: t('waitStrong'), text: t('wait', { time: formatTime(target, tz) }) };
  }

  const dateLabel = new Intl.DateTimeFormat(locale === 'tl' ? 'fil-PH' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: tz }).format(now);
  const card = 'rounded-[24px] border border-line bg-surface-raised';

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1120px] px-4 pt-4 pb-16 sm:px-6 lg:px-8">
      <header className="sticky top-3 z-20 flex h-[60px] items-center justify-between rounded-full border border-line bg-paper/75 pr-2 pl-5 shadow-[0_10px_30px_-14px_rgba(11,42,46,0.22)] backdrop-blur-xl">
        <Logo />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link href={localePath(locale, '/settings')} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-medium text-teal transition-colors hover:bg-teal-tint">
          <Icon name="user" />
          <span>{t('settings')}</span>
        </Link>
        </div>
      </header>

      <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
        <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <div>
            <p className="enter inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-raised py-1.5 pr-3.5 pl-3 text-[13px] font-medium text-ink-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-tap" />
              {dateLabel}
            </p>
            <h1 className="enter mt-5 text-[40px] leading-[44px] tracking-[-1.4px] break-words text-balance md:text-[52px] md:leading-[56px] md:tracking-[-2px]">{greeting}</h1>
          </div>
          <StatusBanner {...banner} />

          <section aria-label={t('button')} className={`${card} overflow-hidden`}>
            <div className="relative flex justify-center overflow-hidden px-6 pt-14 pb-12">
              <HeroRipples className="top-1/2" />
              <CheckInButton doneAt={doneToday ? formatTime(latest, tz) : null} />
            </div>
            <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
              <div className="px-5 py-4">
                <Countdown target={target.toISOString()} label={doneToday ? t('next') : t('due')} />
              </div>
              <div className="px-5 py-4">
                <p className="text-[12px] text-ink-muted">{t('streakLabel')}</p>
                <p className="mt-1 flex items-center gap-2 text-[15px] font-medium">
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-tap" />
                  {t('streakDays', { count: streakDays })}
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <Ladder contacts={contacts ?? []} silence={shown} alerts={alerts} deadlineTime={formatTime(upcoming, tz)} tz={tz} />
          <BusyToggle busy={profile.busy} />
          <History checkins={perDay.slice(0, 7)} tz={tz} />
          <p className="flex items-center gap-2 px-1 text-[13px] leading-5 text-ink-muted">
            <Icon name="phone" />
            {t('emergency')}
          </p>
        </div>
      </div>
    </main>
  );
}
