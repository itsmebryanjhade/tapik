process.env.TZ = 'UTC';
import { expect, test } from 'vitest';
import { deadlineOn, mostRecentDeadline, isSatisfied, nextDueDeadline, streak, formatTime } from '@/lib/time/deadline';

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
