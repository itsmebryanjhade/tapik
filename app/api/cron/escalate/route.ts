import { runEscalation } from '@/lib/escalation/run';
import { SupabaseEscalationStore } from '@/lib/escalation/supabase-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }
  return Response.json(await runEscalation(new SupabaseEscalationStore(), new Date()));
}
