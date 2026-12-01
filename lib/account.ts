import { randomBytes } from 'node:crypto';
import { getTranslations } from 'next-intl/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getUserOrRedirect } from '@/lib/supabase/server';
import { canSend, logEmail, SupabaseLimitStore } from '@/lib/limits';
import { render } from '@/lib/notify/templates';
import { notify } from '@/lib/notify';
import type { ContactRow, ProfileRow } from '@/lib/db/types';

// Server-only: shared by the setup and settings server actions. Not a 'use server' file on purpose,
// so nothing here is exposed as an action by itself.

export type SaveResult = { ok: true } | { ok: false; error: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (form: FormData, k: string) => String(form.get(k) ?? '').trim();
export const routeLocale = (form: FormData) => (form.get('routeLocale') === 'tl' ? 'tl' : 'en');

/**
 * Upserts the signed-in user's profile and both contacts, then sends any pending heads-ups.
 * Contact writes use the service role (clients cannot write contacts) and are always scoped by the verified user id.
 */
export async function saveAccount(form: FormData): Promise<SaveResult> {
  const user = await getUserOrRedirect(routeLocale(form));
  const t = await getTranslations({ locale: routeLocale(form), namespace: 'setup.errors' });

  const name = str(form, 'name').slice(0, 80);
  const deadline = str(form, 'deadline');
  const locale = form.get('language') === 'tl' ? 'tl' : 'en';
  const wanted = ([1, 2] as const).map((tier) => ({
    tier,
    name: str(form, `c${tier}name`).slice(0, 80),
    email: str(form, `c${tier}email`).toLowerCase(),
  }));

  if (!name || wanted.some((c) => !c.name || !c.email)) return { ok: false, error: t('missing') };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(deadline.slice(0, 5))) return { ok: false, error: t('time') };
  if (wanted.some((c) => !EMAIL.test(c.email) || c.email.length > 254)) return { ok: false, error: t('email') };
  if (wanted[0].email === wanted[1].email) return { ok: false, error: t('sameEmail') };

  try {
    const db = createAdminClient();
    const [{ data: profile, error: pErr }, { data: rows, error: cErr }] = await Promise.all([
      db.from('profiles').select('*').eq('id', user.id).maybeSingle<ProfileRow>(),
      db.from('contacts').select('*').eq('user_id', user.id).returns<ContactRow[]>(),
    ]);
    if (pErr || cErr) throw new Error((pErr ?? cErr)!.message);
    const existing = new Map((rows ?? []).map((r) => [r.tier, r]));

    // A new or changed email must not belong to someone who opted out (they may have been deleted and re-added).
    const changed = wanted.filter((c) => existing.get(c.tier)?.email !== c.email);
    if (changed.length) {
      const { data: blocked, error } = await db.from('optouts').select('email')
        .eq('user_id', user.id).in('email', changed.map((c) => c.email));
      if (error) throw new Error(error.message);
      if (blocked?.length) return { ok: false, error: t('blocked') };
    }

    const now = new Date().toISOString();
    const deadlineChanged = !profile || profile.deadline.slice(0, 5) !== deadline.slice(0, 5);
    const { error: upErr } = await db.from('profiles').upsert({
      id: user.id, name, deadline: deadline.slice(0, 5), locale,
      ...(deadlineChanged ? { deadline_changed_at: now } : {}),
    });
    if (upErr) throw new Error(upErr.message);

    const saved: ContactRow[] = [];
    for (const c of wanted) {
      const row = existing.get(c.tier);
      // A new person gets a fresh token so the previous person's remove-me link cannot opt them out.
      const patch = row?.email === c.email
        ? { name: c.name }
        : { name: c.name, email: c.email, introduced_at: null, opted_out: false, opt_out_token: randomBytes(18).toString('hex') };
      const { data, error } = row
        ? await db.from('contacts').update(patch).eq('id', row.id).eq('user_id', user.id).select().single<ContactRow>()
        : await db.from('contacts').insert({ user_id: user.id, tier: c.tier, ...patch }).select().single<ContactRow>();
      if (error) throw new Error(error.message);
      saved.push(data);
    }

    // Heads-ups: anyone not yet introduced (new, changed, or a previous send failed) and not opted out.
    const limits = new SupabaseLimitStore(db);
    const appUrl = process.env.APP_URL || 'https://tapik.sanx.dev';
    for (const c of saved.filter((r) => !r.introduced_at && !r.opted_out)) {
      const allowed = await canSend(limits, user.id, 'headsup', new Date());
      if (!allowed.ok) return { ok: false, error: t(allowed.reason === 'account_limit' ? 'accountLimit' : 'dailyValve') };
      const msg = render('headsup', {
        locale, userName: name, contactName: c.name, tierLabel: c.tier === 1 ? 'nearby' : 'family',
        optOutUrl: `${appUrl}/optout/${c.opt_out_token}`, appUrl,
      });
      const sent = await notify('email', { to: c.email, ...msg });
      if (!sent.ok) return { ok: false, error: t('sendFailed', { name: c.name }) };
      await logEmail(db, user.id, 'headsup');
      const { error } = await db.from('contacts').update({ introduced_at: new Date().toISOString() })
        .eq('id', c.id).eq('user_id', user.id);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  } catch (e) {
    console.error('saveAccount failed', e instanceof Error ? e.message : e);
    return { ok: false, error: t('generic') };
  }
}
