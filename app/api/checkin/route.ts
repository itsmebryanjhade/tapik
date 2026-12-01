import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { resolveOnCheckin } from '@/lib/escalation/resolve';
import { SupabaseResolveStore } from '@/lib/escalation/supabase-store';

export async function POST() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const at = new Date();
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
