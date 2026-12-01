import { notify } from '@/lib/notify';
import { render } from '@/lib/notify/templates';
import { formatTime } from '@/lib/time/deadline';
import type { Recipient } from './types';
import type { Recipients } from './run';

export interface ResolveStore {
  openSilence(userId: string): Promise<{ id: string } | null>;
  sentContactRecipients(silenceId: string): Promise<Array<'c1' | 'c2'>>;
  /** Atomic: true only for the caller that set resolved_at. */
  resolve(silenceId: string, at: Date): Promise<boolean>;
  /** Contacts that opted out or were never introduced are omitted; recipients.user is unused here. */
  loadRecipients(userId: string): Promise<{ userName: string; locale: 'en' | 'tl'; timezone: string; recipients: Recipients }>;
  logEmail(userId: string, kind: 'safe'): Promise<void>;
}

export async function resolveOnCheckin(
  store: ResolveStore, userId: string, at: Date, send: typeof notify = notify,
): Promise<{ notified: Recipient[] }> {
  const silence = await store.openSilence(userId);
  if (!silence) return { notified: [] };
  const alerted = await store.sentContactRecipients(silence.id);
  if (!(await store.resolve(silence.id, at))) return { notified: [] };
  if (!alerted.length) return { notified: [] };

  const l = await store.loadRecipients(userId);
  const appUrl = process.env.APP_URL || 'https://tapik.sanx.dev';
  const notified: Recipient[] = [];
  for (const r of alerted) {
    const c = l.recipients[r];
    if (!c) continue; // opted out since the alert
    const msg = render('safe', {
      locale: l.locale, userName: l.userName, appUrl, contactName: c.name,
      tierLabel: r === 'c1' ? 'nearby' : 'family',
      checkedInAt: formatTime(at, l.timezone), optOutUrl: `${appUrl}/optout/${c.optOutToken}`,
    });
    try {
      if (!(await send('email', { to: c.email, ...msg })).ok) continue;
      await store.logEmail(userId, 'safe');
      notified.push(r);
    } catch (e) { console.error('safe email failed', e); }
  }
  return { notified };
}
