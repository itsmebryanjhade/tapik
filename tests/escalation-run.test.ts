process.env.TZ = 'UTC';
process.env.APP_URL = 'https://tapik.test';
import { expect, test } from 'vitest';
import { deadlineOn } from '@/lib/time/deadline';
import { runEscalation, type ContactRecipient, type EscalationStore } from '@/lib/escalation/run';
import type { AlertKind, Recipient, UserState } from '@/lib/escalation/types';
import type { OutgoingMessage, NotifyResult } from '@/lib/notify';

const M = 'Asia/Manila';
const at = (hhmm: string, day = '2026-12-01') => deadlineOn(day, hhmm, M);
const plus = (d: Date, min: number) => new Date(d.getTime() + min * 60_000);
const D = at('10:00');
const tick = () => Promise.resolve();

interface Contact extends ContactRecipient { tier: 1 | 2; optedOut: boolean; introduced: boolean }
interface Alert { id: string; silenceId: string; userId: string; kind: AlertKind; day: number; recipient: Recipient; sentAt: Date | null; createdAt: Date }
interface Silence { id: string; userId: string; missedDeadlineAt: Date; startedAt: Date; resolvedAt: Date | null }

/** In-memory store enforcing the same uniqueness as the DB (one open silence per user; unique alert key). */
class MemStore implements EscalationStore {
  contacts: Contact[] = [
    { tier: 1, name: 'Ana', email: 'ana@x.test', optOutToken: 'tok1', optedOut: false, introduced: true },
    { tier: 2, name: 'Ben', email: 'ben@x.test', optOutToken: 'tok2', optedOut: false, introduced: true },
  ];
  checkins: Date[] = [];
  silences: Silence[] = [];
  alerts: Alert[] = [];
  emailLog: string[] = [];
  private n = 0;

  async loadStates(now: Date) {
    await tick();
    const open = this.silences.find((s) => !s.resolvedAt) ?? null;
    const state: UserState = {
      userId: 'u1', deadline: '10:00', timezone: M, busy: false, busyChangedAt: null,
      profileCreatedAt: at('09:00', '2026-11-24'), deadlineChangedAt: at('09:00', '2026-11-24'),
      checkins: this.checkins.filter((c) => c.getTime() > now.getTime() - 48 * 3600_000),
      openSilence: open && { id: open.id, missedDeadlineAt: open.missedDeadlineAt, startedAt: open.startedAt },
      alerts: this.alerts.filter((a) => a.silenceId === open?.id).map(({ kind, day, recipient, sentAt }) => ({ kind, day, recipient, sentAt })),
      contacts: this.contacts.map(({ tier, optedOut, introduced }) => ({ tier, optedOut, introduced })),
    };
    const c = (t: number) => this.contacts.find((x) => x.tier === t);
    return [{ state, userName: 'Lola', locale: 'en' as const, recipients: { user: 'lola@x.test', c1: c(1), c2: c(2) } }];
  }
  async createSilence(userId: string, missedDeadlineAt: Date, startedAt: Date) {
    await tick();
    if (this.silences.some((s) => s.userId === userId && !s.resolvedAt)) return null;
    const id = `s${++this.n}`;
    this.silences.push({ id, userId, missedDeadlineAt, startedAt, resolvedAt: null });
    return id;
  }
  async claimAlert(a: { silenceId: string; userId: string; kind: AlertKind; day: number; recipient: Recipient }, createdAt: Date) {
    await tick();
    if (this.alerts.some((x) => x.silenceId === a.silenceId && x.kind === a.kind && x.day === a.day && x.recipient === a.recipient)) return null;
    const id = `a${++this.n}`;
    this.alerts.push({ ...a, id, sentAt: null, createdAt });
    return id;
  }
  async unsentAlerts(claimedBefore: Date) {
    await tick();
    return this.alerts.filter((a) => !a.sentAt && a.createdAt < claimedBefore)
      .map(({ id, silenceId, userId, kind, day, recipient }) => ({ alertId: id, silenceId, userId, kind, day, recipient }));
  }
  async currentContact(_userId: string, r: 'c1' | 'c2') {
    await tick();
    const c = this.contacts.find((x) => x.tier === (r === 'c1' ? 1 : 2));
    return c && c.introduced && !c.optedOut ? { name: c.name, email: c.email, optOutToken: c.optOutToken } : null;
  }
  async leaseAlert(alertId: string, claimedBefore: Date, now: Date) {
    await tick();
    const a = this.alerts.find((x) => x.id === alertId && !x.sentAt && x.createdAt < claimedBefore);
    if (a) a.createdAt = now;
    return !!a;
  }
  async releaseAlert(alertId: string) {
    await tick();
    this.alerts = this.alerts.filter((a) => a.id !== alertId || a.sentAt);
  }
  async markSent(alertId: string, at: Date) {
    await tick();
    this.alerts.find((a) => a.id === alertId)!.sentAt = at;
  }
  async logEmail(_userId: string, kind: 'alert' | 'safe' | 'headsup' | 'test') {
    await tick();
    this.emailLog.push(kind);
  }
}

function fakeNotify(fail: (m: OutgoingMessage, i: number) => boolean = () => false) {
  const sent: OutgoingMessage[] = [];
  let i = 0;
  const send = async (_c: 'email', m: OutgoingMessage): Promise<NotifyResult> => {
    await tick();
    if (fail(m, i++)) return { ok: false, error: 'boom' };
    sent.push(m);
    return { ok: true, id: `m${sent.length}` };
  };
  return { send, sent };
}

test('sends step1 once and records it', async () => {
  const store = new MemStore();
  const n = fakeNotify();
  expect(await runEscalation(store, plus(D, 1), n.send)).toEqual({ sent: 1, failed: 0 });
  expect(await runEscalation(store, plus(D, 2), n.send)).toEqual({ sent: 0, failed: 0 });
  expect(n.sent.map((m) => m.to)).toEqual(['lola@x.test']);
  expect(n.sent[0].text).toContain('since 10:00 AM');
  expect(store.silences).toHaveLength(1);
  expect(store.alerts).toMatchObject([{ kind: 'step1', day: 1, recipient: 'user', sentAt: plus(D, 1) }]);
  expect(store.emailLog).toEqual(['alert']);
});

test('runs twice concurrently', async () => {
  const store = new MemStore();
  const n = fakeNotify();
  const r = await Promise.all([runEscalation(store, plus(D, 1), n.send), runEscalation(store, plus(D, 1), n.send)]);
  expect(r[0].sent + r[1].sent).toBe(1);
  expect(store.silences).toHaveLength(1);
  expect(store.alerts).toHaveLength(1);
  expect(n.sent).toHaveLength(1);
});

test('failed send leaves sentAt null and is retried next run', async () => {
  const store = new MemStore();
  const n = fakeNotify((_m, i) => i === 0);
  expect(await runEscalation(store, plus(D, 1), n.send)).toEqual({ sent: 0, failed: 1 });
  expect(store.alerts[0].sentAt).toBeNull();
  expect(store.emailLog).toEqual([]);
  expect(await runEscalation(store, plus(D, 6), n.send)).toEqual({ sent: 1, failed: 0 });
  expect(store.alerts[0].sentAt).toEqual(plus(D, 6));
  expect(n.sent.map((m) => m.to)).toEqual(['lola@x.test']);
});

test('step2 waits for retried step1', async () => {
  const store = new MemStore();
  const n = fakeNotify((_m, i) => i === 0);
  await runEscalation(store, plus(D, 1), n.send);    // step1 fails
  await runEscalation(store, plus(D, 20), n.send);   // step1 retried, sentAt = D+20
  expect(await runEscalation(store, plus(D, 40), n.send)).toEqual({ sent: 0, failed: 0 }); // step2 not due until D+50
  expect(await runEscalation(store, plus(D, 51), n.send)).toEqual({ sent: 1, failed: 0 });
  const step2 = n.sent[1];
  expect(step2.to).toBe('ana@x.test');
  expect(step2.text).toContain('Hi Ana');
  expect(step2.text).toContain('Not an emergency service. In an emergency, call 911.');
  expect(step2.text).toContain('https://tapik.test/optout/tok1');
});

test('step3 names c1 once c1 was alerted', async () => {
  const store = new MemStore();
  const n = fakeNotify();
  for (const m of [1, 31, 61]) await runEscalation(store, plus(D, m), n.send);
  expect(n.sent.map((m) => m.to)).toEqual(['lola@x.test', 'ana@x.test', 'ben@x.test']);
  expect(n.sent[2].text).toContain('Ana has been alerted too.');
  expect(n.sent[2].text).toContain('https://tapik.test/optout/tok2');
});

test('follow-up reaches c1 and c2, retry resends only the failed recipient', async () => {
  const store = new MemStore();
  const n = fakeNotify((m) => m.to === 'ben@x.test' && m.subject.includes('still'));
  for (const m of [1, 31, 61]) await runEscalation(store, plus(D, m), n.send);
  const day2 = deadlineOn('2026-12-02', '10:00', M);
  expect(await runEscalation(store, plus(day2, 1), n.send)).toEqual({ sent: 2, failed: 1 });
  const fu = () => n.sent.filter((m) => m.subject.includes('still')).map((m) => m.to);
  expect(fu()).toEqual(['lola@x.test', 'ana@x.test']);
  expect(n.sent.find((m) => m.to === 'lola@x.test' && m.subject.includes('still'))!.text).toContain('https://tapik.test');
  // ben now succeeds
  const n2 = fakeNotify();
  expect(await runEscalation(store, plus(day2, 6), n2.send)).toEqual({ sent: 1, failed: 0 });
  expect(n2.sent.map((m) => m.to)).toEqual(['ben@x.test']);
  expect(n2.sent[0].text).toContain('Day 2:');
  expect(n2.sent[0].text).toContain('https://tapik.test/optout/tok2');
});

test('no alerts after the user checks in', async () => {
  const store = new MemStore();
  const n = fakeNotify((_m, i) => i === 0);
  await runEscalation(store, plus(D, 1), n.send); // silence open, step1 unsent
  store.checkins.push(plus(D, 3));
  expect(await runEscalation(store, plus(D, 40), n.send)).toEqual({ sent: 0, failed: 0 });
  expect(n.sent).toEqual([]);
});

for (const [why, block] of [
  ['opted out', (c: Contact) => { c.optedOut = true; }],
  ['is no longer introduced', (c: Contact) => { c.introduced = false; }],
] as const) {
  test(`contact who ${why} before a retry is not emailed and does not block the ladder`, async () => {
    const store = new MemStore();
    const n = fakeNotify((m) => m.to === 'ana@x.test');
    await runEscalation(store, plus(D, 1), n.send);  // step1
    expect(await runEscalation(store, plus(D, 31), n.send)).toEqual({ sent: 0, failed: 1 }); // step2 to Ana fails
    block(store.contacts[0]);
    expect(await runEscalation(store, plus(D, 36), n.send)).toEqual({ sent: 1, failed: 0 }); // step2 released; step3 goes to Ben
    expect(n.sent.map((m) => m.to)).toEqual(['lola@x.test', 'ben@x.test']);
    expect(store.alerts.some((a) => a.kind === 'step2')).toBe(false);
    expect(n.sent[1].text).not.toContain('Ana has been alerted');
  });
}

test('two concurrent runs retry a failed alert only once', async () => {
  const store = new MemStore();
  const n = fakeNotify((_m, i) => i === 0);
  await runEscalation(store, plus(D, 1), n.send); // step1 fails
  const r = await Promise.all([runEscalation(store, plus(D, 7), n.send), runEscalation(store, plus(D, 7), n.send)]);
  expect(r[0].sent + r[1].sent).toBe(1);
  expect(n.sent).toHaveLength(1);
});
