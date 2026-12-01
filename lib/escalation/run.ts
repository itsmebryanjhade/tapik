import { planEscalation } from './plan';
import type { AlertKind, Recipient, UserState } from './types';
import { notify } from '@/lib/notify';
import { render } from '@/lib/notify/templates';
import { formatTime } from '@/lib/time/deadline';

export interface ContactRecipient { name: string; email: string; optOutToken: string }
export interface Recipients { user: string; c1?: ContactRecipient; c2?: ContactRecipient }
export interface LoadedState { state: UserState; userName: string; locale: 'en' | 'tl'; recipients: Recipients }
export interface AlertKey { silenceId: string; userId: string; kind: AlertKind; day: number; recipient: Recipient }

export interface EscalationStore {
  loadStates(now: Date): Promise<LoadedState[]>;
  createSilence(userId: string, missedDeadlineAt: Date, startedAt: Date): Promise<string | null>; // null if one is already open
  claimAlert(a: AlertKey, createdAt: Date): Promise<string | null>; // insert; null on unique conflict
  unsentAlerts(claimedBefore: Date): Promise<Array<AlertKey & { alertId: string }>>;
  /** The contact as of now, or null unless introduced and not opted out. */
  currentContact(userId: string, recipient: 'c1' | 'c2'): Promise<ContactRecipient | null>;
  /** Take an unsent row for retry: reset its claim time to now if still unsent and claimed before `claimedBefore`. False if another run got it. */
  leaseAlert(alertId: string, claimedBefore: Date, now: Date): Promise<boolean>;
  /** Delete an unsent claim so it neither blocks the ladder nor gets retried. */
  releaseAlert(alertId: string): Promise<void>;
  markSent(alertId: string, at: Date): Promise<void>;
  logEmail(userId: string, kind: 'alert' | 'safe' | 'headsup' | 'test'): Promise<void>;
}

// Only retry claims older than this, so an overlapping run doesn't resend one still in flight.
// shortcut: a send slower than 1 min may be sent twice by an overlapping run; fine for a 5-min cron.
const RETRY_AFTER = 60_000;

export async function runEscalation(store: EscalationStore, now: Date, send: typeof notify = notify): Promise<{ sent: number; failed: number }> {
  let sent = 0, failed = 0;
  const appUrl = process.env.APP_URL || 'https://tapik.sanx.dev';
  // A check-in after the missed deadline means they're okay (Task 8 resolves the silence): never alert after it.
  const checkedIn = (s: UserState) => !!s.openSilence && s.checkins.some((c) => c > s.openSilence!.missedDeadlineAt);
  const users = new Map((await store.loadStates(now)).filter((l) => !checkedIn(l.state)).map((l) => [l.state.userId, l]));

  async function deliver(l: LoadedState, missedDeadlineAt: Date, alertId: string, kind: AlertKind, day: number, recipient: Recipient) {
    const s = l.state;
    let to = l.recipients.user;
    let contact: ContactRecipient | null = null;
    if (recipient !== 'user') {
      contact = await store.currentContact(s.userId, recipient);
      if (!contact) { // opted out or never introduced: skip it and let the ladder move on this run
        await store.releaseAlert(alertId);
        s.alerts = s.alerts.filter((a) => !(a.kind === kind && a.day === day && a.recipient === recipient));
        s.contacts = s.contacts.filter((c) => c.tier !== (recipient === 'c1' ? 1 : 2));
        return;
      }
      to = contact.email;
    }
    const c1Alerted = s.alerts.some((a) => a.kind === 'step2' && a.recipient === 'c1' && a.sentAt);
    const msg = render(kind, {
      locale: l.locale, userName: l.userName, appUrl, day,
      since: formatTime(missedDeadlineAt, s.timezone),
      ...(contact && {
        contactName: contact.name,
        tierLabel: recipient === 'c1' ? 'nearby' : 'family',
        optOutUrl: `${appUrl}/optout/${contact.optOutToken}`,
      }),
      c1Name: kind === 'step3' && c1Alerted ? l.recipients.c1?.name : undefined,
    });
    const r = await send('email', { to, ...msg });
    if (!r.ok) { failed++; return; } // row stays unsent; retried next run
    await store.markSent(alertId, now);
    await store.logEmail(s.userId, 'alert');
    sent++;
  }

  // One user's bad row must not stop everyone else's alerts.
  async function guarded(userId: string, fn: () => Promise<void>) {
    try { await fn(); } catch (e) { failed++; console.error('escalation failed for', userId, e); }
  }

  const claimedBefore = new Date(now.getTime() - RETRY_AFTER);
  for (const a of await store.unsentAlerts(claimedBefore)) {
    const l = users.get(a.userId);
    const silence = l?.state.openSilence;
    if (!l || l.state.busy || silence?.id !== a.silenceId) continue;
    if (!(await store.leaseAlert(a.alertId, claimedBefore, now))) continue; // an overlapping run is retrying it
    await guarded(a.userId, () => deliver(l, silence.missedDeadlineAt, a.alertId, a.kind, a.day, a.recipient));
  }

  for (const l of users.values()) {
    await guarded(l.state.userId, async () => {
      let silence = l.state.openSilence;
      for (const act of planEscalation(l.state, now)) {
        if (act.type === 'startSilence') {
          const id = await store.createSilence(l.state.userId, act.missedDeadlineAt, now);
          if (!id) return; // another run opened it
          silence = { id, missedDeadlineAt: act.missedDeadlineAt, startedAt: now };
          continue;
        }
        if (!silence) return;
        const alertId = await store.claimAlert({ silenceId: silence.id, userId: l.state.userId, kind: act.kind, day: act.day, recipient: act.recipient }, now);
        if (alertId) await deliver(l, silence.missedDeadlineAt, alertId, act.kind, act.day, act.recipient);
      }
    });
  }
  return { sent, failed };
}
