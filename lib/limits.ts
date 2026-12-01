import type { SupabaseClient } from '@supabase/supabase-js';

export type LimitedKind = 'headsup' | 'test';
export type EmailKind = LimitedKind | 'alert' | 'safe';

export interface LimitStore {
  countUser(userId: string, kind: LimitedKind, since: Date): Promise<number>;
  /** All kinds logged on the UTC day containing `nowUtcDay`. */
  countAllToday(nowUtcDay: Date): Promise<number>;
}

const PER_ACCOUNT: Record<LimitedKind, number> = { headsup: 5, test: 9 };
const VALVE = 90;
const DAY = 24 * 3600_000;

export async function canSend(
  store: LimitStore, userId: string, kind: LimitedKind, now: Date,
): Promise<{ ok: true } | { ok: false; reason: 'account_limit' | 'daily_valve' }> {
  if (await store.countUser(userId, kind, new Date(now.getTime() - DAY)) >= PER_ACCOUNT[kind]) return { ok: false, reason: 'account_limit' };
  if (await store.countAllToday(now) >= VALVE) return { ok: false, reason: 'daily_valve' };
  return { ok: true };
}

/** email_log-backed store; pass the service-role client (email_log is not client-writable). */
export class SupabaseLimitStore implements LimitStore {
  constructor(private db: SupabaseClient) {}

  private async count(q: PromiseLike<{ count: number | null; error: { message: string } | null }>) {
    const { count, error } = await q;
    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  countUser(userId: string, kind: LimitedKind, since: Date) {
    return this.count(this.db.from('email_log').select('*', { count: 'exact', head: true })
      .eq('user_id', userId).eq('kind', kind).gte('created_at', since.toISOString()));
  }

  countAllToday(nowUtcDay: Date) {
    const start = nowUtcDay.toISOString().slice(0, 10) + 'T00:00:00Z';
    return this.count(this.db.from('email_log').select('*', { count: 'exact', head: true }).gte('created_at', start));
  }
}

export async function logEmail(db: SupabaseClient, userId: string, kind: EmailKind) {
  const { error } = await db.from('email_log').insert({ user_id: userId, kind });
  if (error) throw new Error(error.message);
}
