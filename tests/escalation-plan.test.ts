process.env.TZ = 'UTC';
import { expect, test } from 'vitest';
import { deadlineOn } from '@/lib/time/deadline';
import { planEscalation } from '@/lib/escalation/plan';
import type { SentAlert, UserState } from '@/lib/escalation/types';

const M = 'Asia/Manila';
const at = (hhmm: string, day = '2026-12-01') => deadlineOn(day, hhmm, M);
const plus = (d: Date, min: number) => new Date(d.getTime() + min * 60_000);
const D = at('10:00');

function base(over: Partial<UserState> = {}): UserState {
  return {
    userId: 'u1', deadline: '10:00', timezone: M,
    busy: false, busyChangedAt: null,
    profileCreatedAt: at('09:00', '2026-11-24'), deadlineChangedAt: at('09:00', '2026-11-24'),
    checkins: [], openSilence: null, alerts: [],
    contacts: [
      { tier: 1, optedOut: false, introduced: true },
      { tier: 2, optedOut: false, introduced: true },
    ],
    ...over,
  };
}
const open = (missed = D) => ({ id: 's1', missedDeadlineAt: missed, startedAt: missed });
const sent = (kind: SentAlert['kind'], recipient: SentAlert['recipient'], sentAt: Date | null, day = 1): SentAlert =>
  ({ kind, day, recipient, sentAt });
const send = (kind: string, day: number, recipient: string) => ({ type: 'send', kind, day, recipient });

test('no action before the deadline', () => {
  // yesterday's deadline was met, so 9:59 today has nothing missed yet
  expect(planEscalation(base({ checkins: [at('08:00', '2026-11-30')] }), at('09:59'))).toEqual([]);
});

test('starts silence and step1 at the deadline', () => {
  expect(planEscalation(base(), D)).toEqual([
    { type: 'startSilence', missedDeadlineAt: D },
    send('step1', 1, 'user'),
  ]);
});

test('check-in before deadline means no action', () => {
  expect(planEscalation(base({ checkins: [at('07:00')] }), plus(D, 5))).toEqual([]);
});

test('step2 30 min after step1 sentAt, not before', () => {
  const s = base({ openSilence: open(), alerts: [sent('step1', 'user', D)] });
  expect(planEscalation(s, plus(D, 29))).toEqual([]);
  expect(planEscalation(s, plus(D, 30))).toEqual([send('step2', 1, 'c1')]);
});

test('step3 30 min after step2 sentAt', () => {
  const s = base({ openSilence: open(), alerts: [sent('step1', 'user', D), sent('step2', 'c1', plus(D, 31))] });
  expect(planEscalation(s, plus(D, 60))).toEqual([]);
  expect(planEscalation(s, plus(D, 61))).toEqual([send('step3', 1, 'c2')]);
});

test('unsent step1 blocks step2', () => {
  const s = base({ openSilence: open(), alerts: [sent('step1', 'user', null)] });
  expect(planEscalation(s, plus(D, 45))).toEqual([]);
});

test('skips opted-out c1: step3 30 min after step1', () => {
  const s = base({
    openSilence: open(), alerts: [sent('step1', 'user', D)],
    contacts: [{ tier: 1, optedOut: true, introduced: true }, { tier: 2, optedOut: false, introduced: true }],
  });
  expect(planEscalation(s, plus(D, 29))).toEqual([]);
  expect(planEscalation(s, plus(D, 30))).toEqual([send('step3', 1, 'c2')]);
});

test('skips contact without heads-up', () => {
  const s = base({
    openSilence: open(), alerts: [sent('step1', 'user', D)],
    contacts: [{ tier: 1, optedOut: false, introduced: false }, { tier: 2, optedOut: false, introduced: true }],
  });
  expect(planEscalation(s, plus(D, 30))).toEqual([send('step3', 1, 'c2')]);
});

test('busy: nothing during open silence', () => {
  const s = base({ busy: true, busyChangedAt: plus(D, 10), openSilence: open(), alerts: [sent('step1', 'user', D)] });
  expect(planEscalation(s, plus(D, 120))).toEqual([]);
});

test('busy off resumes 30 min after busyChangedAt', () => {
  const off = at('11:00');
  const s = base({ busy: false, busyChangedAt: off, openSilence: open(), alerts: [sent('step1', 'user', D)] });
  expect(planEscalation(s, plus(off, 29))).toEqual([]);
  expect(planEscalation(s, plus(off, 30))).toEqual([send('step2', 1, 'c1')]);
});

test('busy turned off after deadline restarts at step1, never family first', () => {
  const s = base({ busy: false, busyChangedAt: at('14:00') });
  expect(planEscalation(s, at('14:00'))).toEqual([
    { type: 'startSilence', missedDeadlineAt: D },
    send('step1', 1, 'user'),
  ]);
});

test('no ladder for a deadline before setup', () => {
  expect(planEscalation(base({ profileCreatedAt: at('15:00') }), at('16:00'))).toEqual([]);
});

test('no ladder for a deadline before an edit', () => {
  expect(planEscalation(base({ deadlineChangedAt: at('11:00') }), at('11:30'))).toEqual([]);
});

test('deadline 23:45: step3 lands next calendar day', () => {
  const d = at('23:45');
  const step2At = at('00:15', '2026-12-02');
  const s = base({
    deadline: '23:45', openSilence: open(d),
    alerts: [sent('step1', 'user', d), sent('step2', 'c1', step2At)],
  });
  expect(planEscalation(s, at('00:44', '2026-12-02'))).toEqual([]);
  expect(planEscalation(s, at('00:45', '2026-12-02'))).toEqual([send('step3', 1, 'c2')]);
});

const ladderDone = [sent('step1', 'user', D), sent('step2', 'c1', plus(D, 30)), sent('step3', 'c2', plus(D, 60))];

test('day-2 follow-up at next deadline to user, c1, c2', () => {
  const s = base({ openSilence: open(), alerts: ladderDone });
  expect(planEscalation(s, at('09:59', '2026-12-02'))).toEqual([]);
  expect(planEscalation(s, at('10:00', '2026-12-02'))).toEqual([
    send('followup', 2, 'user'), send('followup', 2, 'c1'), send('followup', 2, 'c2'),
  ]);
});

test('no second ladder while silence open', () => {
  const s = base({
    openSilence: open(),
    alerts: [...ladderDone, sent('followup', 'user', at('10:00', '2026-12-02'), 2),
      sent('followup', 'c1', at('10:00', '2026-12-02'), 2), sent('followup', 'c2', null, 2)],
  });
  // c2's day-2 row exists (unsent) -> runner retries it; nothing new, and no startSilence
  expect(planEscalation(s, at('10:05', '2026-12-02'))).toEqual([]);
});

test('day-3 follow-up only after day-3 deadline', () => {
  const day2 = at('10:00', '2026-12-02');
  const s = base({
    openSilence: open(),
    alerts: [...ladderDone, sent('followup', 'user', day2, 2), sent('followup', 'c1', day2, 2), sent('followup', 'c2', day2, 2)],
  });
  expect(planEscalation(s, at('09:59', '2026-12-03'))).toEqual([]);
  expect(planEscalation(s, at('10:00', '2026-12-03'))).toEqual([
    send('followup', 3, 'user'), send('followup', 3, 'c1'), send('followup', 3, 'c2'),
  ]);
});

test('deadline edited to a later time today while a silence is open → no follow-up', () => {
  const s = base({ deadline: '10:15', deadlineChangedAt: plus(D, 10), openSilence: open(), alerts: ladderDone });
  expect(planEscalation(s, plus(D, 20))).toEqual([]);
  expect(planEscalation(s, at('10:14', '2026-12-02'))).toEqual([]);
  expect(planEscalation(s, at('10:15', '2026-12-02'))).toEqual([
    send('followup', 2, 'user'), send('followup', 2, 'c1'), send('followup', 2, 'c2'),
  ]);
});

test('follow-up skips opted-out contact', () => {
  const s = base({
    openSilence: open(), alerts: ladderDone,
    contacts: [{ tier: 1, optedOut: false, introduced: true }, { tier: 2, optedOut: true, introduced: true }],
  });
  expect(planEscalation(s, at('10:00', '2026-12-02'))).toEqual([send('followup', 2, 'user'), send('followup', 2, 'c1')]);
});
