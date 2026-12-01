import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { Landing } from '@/components/landing/Landing';
import { Logo } from '@/components/landing/Logo';
import { Icon } from '@/components/landing/Icon';
import { StatusBanner, type BannerState } from '@/components/tapik/StatusBanner';
import { CheckInButton } from '@/components/tapik/CheckInButton';
import { Countdown } from '@/components/tapik/Countdown';
import { BusyToggle } from '@/components/tapik/BusyToggle';
import { Ladder } from '@/components/tapik/Ladder';
import { History } from '@/components/tapik/History';
import type { AlertRow, CheckinRow, ContactRow, ProfileRow, SilenceRow } from '@/lib/db/types';
import { countdownTarget, formatTime, isDone, isSatisfied, localDate, nextDeadline, streak } from '@/lib/time/deadline';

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
  if (!profile) redirect(`/${locale}/setup`);

  const tz = profile.timezone;
  const deadline = profile.deadline.slice(0, 5);
  const today = localDate(now, tz);
  const checkins = (checkinRows ?? []).map((r) => new Date(r.at));
  const latest = checkins[0];
  // Done = the upcoming deadline is already covered (its window, not the calendar day); latest is then the covering check-in.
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
  const greeting = t(hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening', { name: profile.name });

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

  return (
    <main className="mx-auto flex min-h-screen max-w-[440px] flex-col px-4 pt-6 pb-16">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href={`/${locale}/settings`} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-teal">
          <Icon name="user" />
          <span>{t('settings')}</span>
        </Link>
      </header>

      <h1 className="mt-12 text-[40px] leading-[44px] tracking-[-1.4px] break-words">{greeting}</h1>
      <div className="mt-6">
        <StatusBanner {...banner} />
      </div>

      <div className="mt-8 flex flex-col items-center gap-3">
        <CheckInButton doneAt={doneToday ? formatTime(latest, tz) : null} />
        <div className="mt-5 flex flex-col items-center gap-2">
          <Countdown target={target.toISOString()} label={doneToday ? t('next') : t('due')} />
          <p className="flex items-center gap-1.5 text-[13px] text-ink-muted">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-tap" />
            {t('streak', { count: streakDays })}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-6">
        <BusyToggle busy={profile.busy} />
        <Ladder contacts={contacts ?? []} silence={shown} alerts={alerts} deadlineTime={formatTime(upcoming, tz)} tz={tz} />
        <History checkins={checkins.slice(0, 7)} tz={tz} />
      </div>

      <p className="mt-10 flex items-center gap-2 text-[14px] leading-5 text-ink-muted">
        <Icon name="phone" />
        {t('emergency')}
      </p>
    </main>
  );
}
