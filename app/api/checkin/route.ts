import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { resolveOnCheckin } from '@/lib/escalation/resolve';
import { SupabaseResolveStore } from '@/lib/escalation/supabase-store';
import { isDone } from '@/lib/time/deadline';

export async function POST() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const at = new Date();
  // One check-in per day: if today's deadline is already covered, keep the existing one.
  const [{ data: profile }, { data: recent }] = await Promise.all([
    supabase.from('profiles').select('deadline, timezone').eq('id', user.id).maybeSingle<{ deadline: string; timezone: string }>(),
    supabase.from('checkins').select('at').eq('user_id', user.id).gte('at', new Date(at.getTime() - 2 * 86_400_000).toISOString())
      .order('at', { ascending: false }).returns<{ at: string }[]>(),
  ]);
  const prior = (recent ?? []).map((r) => new Date(r.at));
  if (profile && prior.length && isDone(at, profile.deadline.slice(0, 5), profile.timezone, prior)) {
    return NextResponse.json({ ok: true, at: prior[0].toISOString(), already: true });
  }

  const { error } = await supabase.from('checkins').insert({ user_id: user.id, at: at.toISOString() });
  if (error) {
    console.error('checkin insert failed', error.message);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
  try {
    await resolveOnCheckin(new SupabaseResolveStore(), user.id, at);
  } catch (e) { // the check-in itself succeeded
    console.error('resolveOnCheckin failed', e instanceof Error ? e.message : e);
  }
  return NextResponse.json({ ok: true, at: at.toISOString() });
}
