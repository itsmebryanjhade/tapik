import { createClient } from '@supabase/supabase-js';
import { supabaseUrl } from './env';

/** Service-role client: bypasses RLS. Server code only (cron, server actions). */
export function createAdminClient() {
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim().replace(/^["']|["']$/g, '');
  return createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
