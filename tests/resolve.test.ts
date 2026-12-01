import { expect, test, vi } from 'vitest';
import type { Recipients } from '@/lib/escalation/run';
import { resolveOnCheckin, type ResolveStore } from '@/lib/escalation/resolve';

const AT = new Date('2026-12-01T03:00:00Z');
class Mem implements ResolveStore {
  open: { id: string } | null = { id: 's1' };
  sent: Array<'c1' | 'c2'> = [];
  contacts: Recipients = {
    user: 'u@x.com',
    c1: { name: 'Ana', email: 'a@x.com', optOutToken: 't1' },
    c2: { name: 'Ben', email: 'b@x.com', optOutToken: 't2' },
  };
  logged: string[] = [];
  async openSilence() { return this.open; }
  async sentContactRecipients() { return this.sent; }
  async resolve() { if (!this.open) return false; this.open = null; return true; }
  async loadRecipients() {
    return { userName: 'Lola', locale: 'en' as const, timezone: 'Asia/Manila', recipients: this.contacts };
  }
  async logEmail(_u: string, kind: 'safe') { this.logged.push(kind); }
}
const fake = () => vi.fn(async () => ({ ok: true as const, id: 'x' }));
const tos = (f: ReturnType<typeof fake>) => f.mock.calls.map((c: unknown[]) => (c[1] as { to: string }).to);

test('safe goes only to contacts already alerted', async () => {
  const s = new Mem(); const f = fake();
  s.sent = [];
  expect((await resolveOnCheckin(s, 'u1', AT, f)).notified).toEqual([]);
  expect(f).not.toHaveBeenCalled();
  const s2 = new Mem(); s2.sent = ['c1'];
  expect((await resolveOnCheckin(s2, 'u1', AT, f)).notified).toEqual(['c1']);
  expect(tos(f)).toEqual(['a@x.com']);
  expect(s2.logged).toEqual(['safe']);
});

test('second check-in does not resend safe', async () => {
  const s = new Mem(); s.sent = ['c1', 'c2']; const f = fake();
  await resolveOnCheckin(s, 'u1', AT, f);
  await resolveOnCheckin(s, 'u1', AT, f);
  expect(f).toHaveBeenCalledTimes(2);
});

test('no open silence: check-in only records', async () => {
  const s = new Mem(); s.open = null; const f = fake();
  expect((await resolveOnCheckin(s, 'u1', AT, f)).notified).toEqual([]);
  expect(f).not.toHaveBeenCalled();
});

test('lost resolve race sends nothing; opted-out contact skipped', async () => {
  const s = new Mem(); s.sent = ['c1']; s.resolve = async () => false; const f = fake();
  expect((await resolveOnCheckin(s, 'u1', AT, f)).notified).toEqual([]);
  const s2 = new Mem(); s2.sent = ['c1', 'c2']; s2.contacts.c1 = undefined;
  expect((await resolveOnCheckin(s2, 'u1', AT, f)).notified).toEqual(['c2']);
});
