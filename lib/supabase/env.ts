// Tolerates a pasted REST URL or quoted values in .env.local (same rules as lib/supabase.ts).
const clean = (v: string | undefined) => (v || '').trim().replace(/^["']|["']$/g, '');

export const supabaseUrl = clean(process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
export const supabaseAnonKey = clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
