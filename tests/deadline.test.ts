process.env.TZ = 'UTC';
import { expect, test } from 'vitest';
import { deadlineOn, mostRecentDeadline, isSatisfied, nextDueDeadline, streak, formatTime, countdownTarget, isDone } from '@/lib/time/deadline';

const M = 'Asia/Manila';
test('deadlineOn is Manila wall time', () => {
  expect(deadlineOn('2026-12-01', '10:00', M).toISOString()).toBe('2026-12-01T02:00:00.000Z');
});
test('mostRecentDeadline before and after today\'s deadline', () => {
  expect(mostRecentDeadline(new Date('2026-12-01T01:59:00Z'), '10:00', M).toISOString()).toBe('2026-11-30T02:00:00.000Z');
  expect(mostRecentDeadline(new Date('2026-12-01T02:00:00Z'), '10:00', M).toISOString()).toBe('2026-12-01T02:00:00.000Z');
});
test('7 AM check-in satisfies today\'s 10 AM deadline', () => {
  const d = deadlineOn('2026-12-01', '10:00', M);
  expect(isSatisfied(d, [new Date('2026-11-30T23:00:00Z')])).toBe(true);
});
test('11 PM check-in satisfies tomorrow, not yesterday', () => {
  const ci = new Date('2026-12-01T15:00:00Z');
  expect(isSatisfied(deadlineOn('2026-12-02', '10:00', M), [ci])).toBe(true);
  expect(isSatisfied(deadlineOn('2026-12-01', '10:00', M), [ci])).toBe(false);
});
test('nextDueDeadline skips a deadline already satisfied (no "31h" countdown bug)', () => {
  const now = new Date('2026-12-01T00:00:00Z');
  const due = nextDueDeadline(now, '10:00', M, [new Date('2026-11-30T23:30:00Z')]);
  expect(due.toISOString()).toBe('2026-12-02T02:00:00.000Z');
});
test('deadline at 11:45 PM', () => {
  expect(deadlineOn('2026-12-01', '23:45', M).toISOString()).toBe('2026-12-01T15:45:00.000Z');
});
test('streak counts consecutive satisfied deadlines', () => {
  const ci = ['2026-11-28T23:00:00Z', '2026-11-29T23:00:00Z', '2026-11-30T23:00:00Z'].map((s) => new Date(s));
  expect(streak(ci, '10:00', M, new Date('2026-12-01T03:00:00Z'))).toBe(3);
});
test('formatTime', () => {
  expect(formatTime(new Date('2026-12-01T02:00:00Z'), M)).toBe('10:00 AM');
  expect(formatTime(new Date('2026-12-01T02:00:00Z'), M)).not.toContain(' ');
});

test('countdownTarget: due today before deadline, capped at tomorrow after a late check-in', () => {
  const at = (iso: string) => new Date(iso);
  // 8 AM Manila, no check-in: today's 10 AM.
  expect(countdownTarget(at('2026-12-01T00:00:00Z'), '10:00', M, []).toISOString()).toBe('2026-12-01T02:00:00.000Z');
  // Checked in 11 AM Manila (after the deadline), now 11:05 AM: tomorrow's 10 AM, under 24h away.
  const now = at('2026-12-01T03:05:00Z');
  const t = countdownTarget(now, '10:00', M, [at('2026-12-01T03:00:00Z')]);
  expect(t.toISOString()).toBe('2026-12-02T02:00:00.000Z');
  expect(t.getTime() - now.getTime()).toBeLessThan(24 * 3600 * 1000);
});

test('11 PM check-in, then past midnight: still done, countdown to that morning\'s deadline', () => {
  const ci = new Date('2026-12-01T15:00:00Z'); // 11 PM Dec 1 Manila
  const now = new Date('2026-12-01T16:30:00Z'); // 12:30 AM Dec 2 Manila
  expect(isDone(now, '10:00', M, [ci])).toBe(true);
  const t = countdownTarget(now, '10:00', M, [ci]);
  expect(t.toISOString()).toBe('2026-12-02T02:00:00.000Z');
  expect(t.getTime() - now.getTime()).toBeLessThan(24 * 3600 * 1000);
  // Once Dec 2 10 AM passes, it is due again for Dec 3.
  expect(isDone(new Date('2026-12-02T02:30:00Z'), '10:00', M, [ci])).toBe(false);
});

test('9 AM check-in stays done for the rest of that day, then is due after midnight', () => {
  const ci = new Date('2026-12-01T01:00:00Z'); // 9 AM Dec 1 Manila
  for (const iso of ['2026-12-01T02:01:00Z', '2026-12-01T15:30:00Z']) { // 10:01 AM and 11:30 PM
    const now = new Date(iso);
    expect(isDone(now, '10:00', M, [ci])).toBe(true);
    const t = countdownTarget(now, '10:00', M, [ci]);
    expect(t.toISOString()).toBe('2026-12-02T02:00:00.000Z');
    expect(t.getTime() - now.getTime()).toBeLessThanOrEqual(24 * 3600 * 1000);
  }
  expect(isDone(new Date('2026-12-01T16:30:00Z'), '10:00', M, [ci])).toBe(false); // 12:30 AM Dec 2
});
