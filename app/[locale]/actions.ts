'use server';

import { revalidatePath } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createServerSupabase } from '@/lib/supabase/server';
import { canSend, logEmail, SupabaseLimitStore } from '@/lib/limits';
import { notify } from '@/lib/notify';
import { render } from '@/lib/notify/templates';
import type { ContactRow, ProfileRow } from '@/lib/db/types';

export async function toggleBusy(on: boolean): Promise<{ ok: boolean }> {
  if (typeof on !== 'boolean') return { ok: false };
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false };
  const { error } = await supabase.from('profiles')
    .update({ busy: on, busy_changed_at: new Date().toISOString() }).eq('id', user.id);
  // Refresh home in the same response, so the button only unlocks once the page shows the new state.
  if (!error) revalidatePath('/[locale]/home', 'page');
  return { ok: !error };
}

export type TestResult = { ok: true } | { ok: false; error: string };

/** Sends step 1, 2 and 3 as [TEST] emails to the signed-in user's own address only. */
export async function testLadder(routeLocale: string): Promise<TestResult> {
  const loc = routeLocale === 'tl' ? 'tl' : 'en';
  const t = await getTranslations({ locale: loc, namespace: 'testLadder' });
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return { ok: false, error: t('generic') };

  try {
    const db = createAdminClient();
    const allowed = await canSend(new SupabaseLimitStore(db), user.id, 'test', new Date());
    if (!allowed.ok) return { ok: false, error: t(allowed.reason === 'account_limit' ? 'accountLimit' : 'dailyValve') };

    const [{ data: profile }, { data: contacts }] = await Promise.all([
      db.from('profiles').select('name, locale').eq('id', user.id).maybeSingle<Pick<ProfileRow, 'name' | 'locale'>>(),
      db.from('contacts').select('tier, name').eq('user_id', user.id).returns<Pick<ContactRow, 'tier' | 'name'>[]>(),
    ]);
    const c = (tier: number) => contacts?.find((x) => x.tier === tier)?.name;
    const appUrl = process.env.APP_URL || 'https://tapik.sanx.dev';
    const ctx = {
      locale: profile?.locale ?? loc, userName: profile?.name ?? 'You', appUrl, test: true,
      contactName: c(1) ?? 'Your contact', c1Name: c(1) ?? 'Your nearby contact', since: '10:00 AM',
    };
    // Sent in order so they land 1, 2, 3; each successful send is logged against the limit.
    let sentCount = 0;
    for (const kind of ['step1', 'step2', 'step3'] as const) {
      const sent = await notify('email', { to: user.email, ...render(kind, ctx) });
      if (!sent.ok) break;
      sentCount++;
    }
    await Promise.all(Array.from({ length: sentCount }, () => logEmail(db, user.id, 'test')));
    return sentCount === 3 ? { ok: true } : { ok: false, error: t('sendFailed') };
  } catch (e) {
    console.error('testLadder failed', e instanceof Error ? e.message : e);
    return { ok: false, error: t('generic') };
  }
}
