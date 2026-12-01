'use server';

import { redirect } from 'next/navigation';
import { routeLocale, saveAccount, type SaveResult } from '@/lib/account';

export async function saveSetup(form: FormData): Promise<SaveResult> {
  const result = await saveAccount(form);
  if (result.ok) redirect(`/${routeLocale(form)}`);
  return result;
}
