import { TZDate } from '@date-fns/tz';

const DAY = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' of `d` on the wall clock in `tz`. */
export function localDate(d: Date, tz: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

export function shiftDate(localDay: string, days: number): string {
  return new Date(Date.parse(`${localDay}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

export function deadlineOn(localDay: string, deadline: string, tz: string): Date {
  const [y, m, d] = localDay.split('-').map(Number);
  const [hh, mm] = deadline.split(':').map(Number);
  return new Date(new TZDate(y, m - 1, d, hh, mm, 0, tz).getTime());
}

export function mostRecentDeadline(now: Date, deadline: string, tz: string): Date {
  const today = localDate(now, tz);
  const t = deadlineOn(today, deadline, tz);
  return t <= now ? t : deadlineOn(shiftDate(today, -1), deadline, tz);
}

export function nextDeadline(now: Date, deadline: string, tz: string): Date {
  const today = localDate(now, tz);
  const t = deadlineOn(today, deadline, tz);
  return t > now ? t : deadlineOn(shiftDate(today, 1), deadline, tz);
}

export function isSatisfied(d: Date, checkins: Date[]): boolean {
  return checkins.some((c) => c > new Date(d.getTime() - DAY) && c <= d);
}

export function nextDueDeadline(now: Date, deadline: string, tz: string, checkins: Date[]): Date {
  let d = nextDeadline(new Date(now.getTime() - 1), deadline, tz);
  while (isSatisfied(d, checkins)) d = nextDeadline(d, deadline, tz);
  return d;
}

export function streak(checkins: Date[], deadline: string, tz: string, now: Date): number {
  let d = mostRecentDeadline(now, deadline, tz);
  let n = 0;
  while (isSatisfied(d, checkins)) {
    n++;
    d = mostRecentDeadline(new Date(d.getTime() - 1), deadline, tz);
  }
  return n;
}

export function formatTime(d: Date, tz: string): string {
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(d).replace(/[  ]/g, ' '); // some ICU builds emit a narrow nbsp before AM/PM
}

/** What the home countdown counts to: the next unmet deadline, but never past tomorrow's,
 *  so a check-in made after today's deadline (which also covers tomorrow's) still shows under 24h. */
export function countdownTarget(now: Date, deadline: string, tz: string, checkins: Date[]): Date {
  const due = nextDueDeadline(now, deadline, tz, checkins);
  const tomorrow = deadlineOn(shiftDate(localDate(now, tz), 1), deadline, tz);
  return due < tomorrow ? due : tomorrow;
}
