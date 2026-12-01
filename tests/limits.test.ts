import { expect, test } from 'vitest';
import { canSend, type LimitStore } from '@/lib/limits';

type Kind = 'headsup' | 'test' | 'alert' | 'safe';
const H = 3600_000;
const NOW = new Date('2026-12-01T12:00:00Z');

/** In-memory email_log. */
class MemLimits implements LimitStore {
  log: { userId: string; kind: Kind; at: Date }[] = [];
  add(userId: string, kind: Kind, at: Date, n = 1) {
    for (let i = 0; i < n; i++) this.log.push({ userId, kind, at });
  }
  async countUser(userId: string, kind: string, since: Date) {
    return this.log.filter((e) => e.userId === userId && e.kind === kind && e.at >= since).length;
  }
  async countAllToday(nowUtcDay: Date) {
    const day = nowUtcDay.toISOString().slice(0, 10);
    return this.log.filter((e) => e.at.toISOString().slice(0, 10) === day).length;
  }
}

test('6th heads-up in 24h is refused with account_limit', async () => {
  const s = new MemLimits();
  s.add('u1', 'headsup', new Date(NOW.getTime() - H), 4);
  expect(await canSend(s, 'u1', 'headsup', NOW)).toEqual({ ok: true });
  s.add('u1', 'headsup', NOW);
  expect(await canSend(s, 'u1', 'headsup', NOW)).toEqual({ ok: false, reason: 'account_limit' });
  expect(await canSend(s, 'u2', 'headsup', NOW)).toEqual({ ok: true });
});

test('10th test email refused', async () => {
  const s = new MemLimits();
  s.add('u1', 'test', NOW, 8);
  s.add('u1', 'headsup', NOW, 5);
  expect(await canSend(s, 'u1', 'test', NOW)).toEqual({ ok: true });
  s.add('u1', 'test', NOW);
  expect(await canSend(s, 'u1', 'test', NOW)).toEqual({ ok: false, reason: 'account_limit' });
});

test('valve at 90 today refuses headsup and test', async () => {
  const s = new MemLimits();
  s.add('other', 'alert', new Date('2026-12-01T00:30:00Z'), 89);
  s.add('other', 'alert', new Date('2026-11-30T23:30:00Z'), 50); // yesterday (UTC) does not count
  expect(await canSend(s, 'u1', 'headsup', NOW)).toEqual({ ok: true });
  s.add('other', 'safe', NOW);
  expect(await canSend(s, 'u1', 'headsup', NOW)).toEqual({ ok: false, reason: 'daily_valve' });
  expect(await canSend(s, 'u1', 'test', NOW)).toEqual({ ok: false, reason: 'daily_valve' });
});

test('heads-up from 25h ago no longer counts', async () => {
  const s = new MemLimits();
  s.add('u1', 'headsup', new Date(NOW.getTime() - 25 * H));
  s.add('u1', 'headsup', new Date(NOW.getTime() - H), 4);
  expect(await canSend(s, 'u1', 'headsup', NOW)).toEqual({ ok: true });
});
