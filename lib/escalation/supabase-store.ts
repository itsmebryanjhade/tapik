import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/admin';
import type { AlertRow, CheckinRow, ContactRow, ProfileRow, SilenceRow } from '@/lib/db/types';
import type { ResolveStore } from './resolve';
import type { AlertKey, ContactRecipient, EscalationStore, LoadedState } from './run';

const ok = <T>({ data, error }: { data: T | null; error: { message: string } | null }): T => {
  if (error) throw new Error(error.message);
  return data as T;
};
const toContact = (c: Pick<ContactRow, 'name' | 'email' | 'opt_out_token'>): ContactRecipient =>
  ({ name: c.name, email: c.email, optOutToken: c.opt_out_token });

// Pages past PostgREST's max-rows cap (1000 by default) so no row is silently dropped;
// a missing check-in would mean a false alarm. `query` must be ordered for stable paging.
const PAGE = 1000;
async function all<T>(query: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const page = ok(await query(from, from + PAGE - 1));
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

// shortcut: loads every profile each run; filter to users with a due deadline once that gets slow.
export class SupabaseEscalationStore implements EscalationStore {
  constructor(private db: SupabaseClient = createAdminClient()) {}

  async loadStates(now: Date): Promise<LoadedState[]> {
    const since = new Date(now.getTime() - 48 * 3600_000).toISOString();
    const [profiles, contacts, checkins, silences] = await Promise.all([
      all<ProfileRow>((a, b) => this.db.from('profiles').select('*').order('id').range(a, b)),
      all<ContactRow>((a, b) => this.db.from('contacts').select('*').order('id').range(a, b)),
      all<Pick<CheckinRow, 'user_id' | 'at'>>((a, b) => this.db.from('checkins').select('user_id, at').gte('at', since).order('id').range(a, b)),
      all<SilenceRow>((a, b) => this.db.from('silences').select('*').is('resolved_at', null).order('id').range(a, b)),
    ]);
    // Joined on open silences instead of `.in(ids)`, which would overflow the URL with many silences.
    const alerts = await all<AlertRow>((a, b) => this.db.from('alerts').select('*, silences!inner(resolved_at)')
      .is('silences.resolved_at', null).order('id').range(a, b));
    const emails = await this.userEmails();

    return profiles.filter((p) => emails.has(p.id)).map((p) => {
      const mine = contacts.filter((c) => c.user_id === p.id);
      const silence = silences.find((s) => s.user_id === p.id);
      const c = (tier: 1 | 2) => { const x = mine.find((m) => m.tier === tier); return x && toContact(x); };
      return {
        userName: p.name, locale: p.locale,
        recipients: { user: emails.get(p.id)!, c1: c(1), c2: c(2) },
        state: {
          userId: p.id, deadline: p.deadline.slice(0, 5), timezone: p.timezone,
          busy: p.busy, busyChangedAt: p.busy_changed_at ? new Date(p.busy_changed_at) : null,
          profileCreatedAt: new Date(p.created_at), deadlineChangedAt: new Date(p.deadline_changed_at),
          checkins: checkins.filter((x) => x.user_id === p.id).map((x) => new Date(x.at)),
          openSilence: silence
            ? { id: silence.id, missedDeadlineAt: new Date(silence.missed_deadline_at), startedAt: new Date(silence.started_at) }
            : null,
          alerts: alerts.filter((a) => a.silence_id === silence?.id)
            .map((a) => ({ kind: a.kind, day: a.day, recipient: a.recipient, sentAt: a.sent_at ? new Date(a.sent_at) : null })),
          contacts: mine.map((m) => ({ tier: m.tier, optedOut: m.opted_out, introduced: !!m.introduced_at })),
        },
      };
    });
  }

  private async userEmails(): Promise<Map<string, string>> {
    const map = new Map<string, string>();
    for (let page = 1; ; page++) {
      const { data, error } = await this.db.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw new Error(error.message);
      for (const u of data.users) if (u.email) map.set(u.id, u.email);
      if (data.users.length < 1000) return map;
    }
  }

  async createSilence(userId: string, missedDeadlineAt: Date, startedAt: Date) {
    const { data, error } = await this.db.from('silences')
      .insert({ user_id: userId, missed_deadline_at: missedDeadlineAt.toISOString(), started_at: startedAt.toISOString() })
      .select('id').single();
    if (error?.code === '23505') return null; // one open silence per user
    return ok<{ id: string }>({ data, error }).id;
  }

  async claimAlert(a: AlertKey, createdAt: Date) {
    const rows = ok<{ id: string }[]>(await this.db.from('alerts')
      .upsert(
        { silence_id: a.silenceId, user_id: a.userId, kind: a.kind, day: a.day, recipient: a.recipient, created_at: createdAt.toISOString() },
        { onConflict: 'silence_id,kind,day,recipient', ignoreDuplicates: true },
      ).select('id'));
    return rows[0]?.id ?? null;
  }

  async unsentAlerts(claimedBefore: Date) {
    const rows = await all<AlertRow>((a, b) => this.db.from('alerts').select('*, silences!inner(resolved_at)')
      .is('sent_at', null).lt('created_at', claimedBefore.toISOString()).is('silences.resolved_at', null)
      .order('id').range(a, b));
    return rows.map((r) => ({ alertId: r.id, silenceId: r.silence_id, userId: r.user_id, kind: r.kind, day: r.day, recipient: r.recipient }));
  }

  async currentContact(userId: string, recipient: 'c1' | 'c2') {
    const row = ok<Pick<ContactRow, 'name' | 'email' | 'opt_out_token'> | null>(await this.db.from('contacts')
      .select('name, email, opt_out_token').eq('user_id', userId).eq('tier', recipient === 'c1' ? 1 : 2)
      .eq('opted_out', false).not('introduced_at', 'is', null).maybeSingle());
    return row && toContact(row);
  }

  async leaseAlert(alertId: string, claimedBefore: Date, now: Date) {
    const rows = ok<{ id: string }[]>(await this.db.from('alerts').update({ created_at: now.toISOString() })
      .eq('id', alertId).is('sent_at', null).lt('created_at', claimedBefore.toISOString()).select('id'));
    return rows.length > 0;
  }

  async releaseAlert(alertId: string) {
    ok(await this.db.from('alerts').delete().eq('id', alertId).is('sent_at', null));
  }

  async markSent(alertId: string, at: Date) {
    ok(await this.db.from('alerts').update({ sent_at: at.toISOString() }).eq('id', alertId));
  }

  async logEmail(userId: string, kind: 'alert' | 'safe' | 'headsup' | 'test') {
    ok(await this.db.from('email_log').insert({ user_id: userId, kind }));
  }
}

export class SupabaseResolveStore implements ResolveStore {
  constructor(private db: SupabaseClient = createAdminClient()) {}

  async openSilence(userId: string) {
    return ok<{ id: string } | null>(await this.db.from('silences').select('id')
      .eq('user_id', userId).is('resolved_at', null).maybeSingle());
  }

  async sentContactRecipients(silenceId: string) {
    const rows = ok<{ recipient: 'c1' | 'c2' }[]>(await this.db.from('alerts').select('recipient')
      .eq('silence_id', silenceId).in('recipient', ['c1', 'c2']).not('sent_at', 'is', null));
    return [...new Set(rows.map((r) => r.recipient))];
  }

  async resolve(silenceId: string, at: Date) {
    const rows = ok<{ id: string }[]>(await this.db.from('silences').update({ resolved_at: at.toISOString() })
      .eq('id', silenceId).is('resolved_at', null).select('id'));
    return rows.length > 0;
  }

  async loadRecipients(userId: string) {
    const [profile, contacts, user] = await Promise.all([
      this.db.from('profiles').select('name, locale, timezone').eq('id', userId).single(),
      this.db.from('contacts').select('*').eq('user_id', userId).eq('opted_out', false),
      this.db.auth.admin.getUserById(userId),
    ]);
    const p = ok<Pick<ProfileRow, 'name' | 'locale' | 'timezone'>>(profile);
    const rows = ok<ContactRow[]>(contacts);
    if (user.error) throw new Error(user.error.message);
    const c = (tier: 1 | 2) => { const x = rows.find((m) => m.tier === tier); return x && toContact(x); };
    return { userName: p.name, locale: p.locale, timezone: p.timezone, recipients: { user: user.data.user.email ?? '', c1: c(1), c2: c(2) } };
  }

  async logEmail(userId: string, kind: 'safe') {
    ok(await this.db.from('email_log').insert({ user_id: userId, kind }));
  }
}
