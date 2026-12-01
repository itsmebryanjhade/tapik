'use server';

import { redirect } from 'next/navigation';
import { routeLocale, saveAccount, type SaveResult } from '@/lib/account';
import { localePath } from '@/lib/locale-path';

export async function saveSetup(form: FormData): Promise<SaveResult> {
  const result = await saveAccount(form);
  if (result.ok) redirect(localePath(routeLocale(form), '/home'));
  return result;
}
