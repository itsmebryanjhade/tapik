import { deadlineOn, localDate, mostRecentDeadline, shiftDate } from '@/lib/time/deadline';
import type { Action, AlertKind, Recipient, UserState } from './types';

const DAY = 24 * 60 * 60 * 1000;
const GAP = 30 * 60 * 1000;
const LADDER: { kind: AlertKind; recipient: Recipient }[] = [
  { kind: 'step1', recipient: 'user' },
  { kind: 'step2', recipient: 'c1' },
  { kind: 'step3', recipient: 'c2' },
];

function eligible(s: UserState, r: Recipient): boolean {
  if (r === 'user') return true;
  const c = s.contacts.find((c) => c.tier === (r === 'c1' ? 1 : 2));
  return !!c && !c.optedOut && c.introduced;
}

/** Pure: what the cron run should do for one user at `now`. */
export function planEscalation(s: UserState, now: Date): Action[] {
  if (s.busy) return [];

  if (!s.openSilence) {
    const d = mostRecentDeadline(now, s.deadline, s.timezone);
    if (d <= s.profileCreatedAt || d <= s.deadlineChangedAt) return [];
    if (s.checkins.some((c) => c.getTime() > d.getTime() - DAY && c <= now)) return [];
    return [{ type: 'startSilence', missedDeadlineAt: d }, { type: 'send', kind: 'step1', day: 1, recipient: 'user' }];
  }

  const actions: Action[] = [];
  const find = (kind: AlertKind, day: number, r: Recipient) =>
    s.alerts.find((a) => a.kind === kind && a.day === day && a.recipient === r);

  // Ladder: one step per run, each 30 min after the last sent step (or after busy turned off).
  let lastSent: Date | null = null;
  for (const step of LADDER) {
    const row = find(step.kind, 1, step.recipient);
    if (row) {
      if (!row.sentAt) break; // runner retries it; blocks later steps
      lastSent = row.sentAt;
      continue;
    }
    if (!eligible(s, step.recipient)) continue;
    let due = lastSent ? lastSent.getTime() + GAP : -Infinity;
    if (lastSent && s.busyChangedAt && s.busyChangedAt > lastSent) due = s.busyChangedAt.getTime() + GAP;
    if (now.getTime() >= due) actions.push({ type: 'send', kind: step.kind, day: 1, recipient: step.recipient });
    break;
  }

  // Follow-up day N is due at the (N-1)th deadline after the missed one.
  // Count calendar days, so a deadline edited mid-silence can't make "Day 2" fire the same day.
  const missedDay = localDate(s.openSilence.missedDeadlineAt, s.timezone);
  let day = 1;
  while (deadlineOn(shiftDate(missedDay, day), s.deadline, s.timezone) <= now) day++;
  if (day >= 2) {
    for (const r of ['user', 'c1', 'c2'] as Recipient[]) {
      if (eligible(s, r) && !find('followup', day, r)) actions.push({ type: 'send', kind: 'followup', day, recipient: r });
    }
  }
  return actions;
}
