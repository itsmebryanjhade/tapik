'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { routeLocale, saveAccount, type SaveResult } from '@/lib/account';
import { createServerSupabase } from '@/lib/supabase/server';
import { localePath } from '@/lib/locale-path';

export async function saveSettings(form: FormData): Promise<SaveResult> {
  const result = await saveAccount(form);
  // Re-render even on error: contacts may be saved while a heads-up is still pending.
  revalidatePath(localePath(routeLocale(form), '/settings'));
  return result;
}

export async function signOut(form?: FormData) {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect(localePath(form ? routeLocale(form) : 'en'));
}
