import { revalidatePath } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import { createAdminClient } from '@/lib/supabase/admin';
import '../../globals.css';

export const dynamic = 'force-dynamic';

const TOKEN = /^[0-9a-f]{36}$/;

async function findContact(token: string) {
  if (!TOKEN.test(token)) return null;
  const db = createAdminClient();
  const { data: c } = await db.from('contacts').select('id, user_id, email, opted_out').eq('opt_out_token', token).maybeSingle();
  if (!c) return null;
  const { data: p } = await db.from('profiles').select('name, locale').eq('id', c.user_id).maybeSingle();
  return { ...c, userName: p?.name ?? 'Tapik', locale: p?.locale === 'tl' ? 'tl' : 'en' };
}

// A POST, not the GET: mail scanners open links, and must not opt anyone out. Idempotent.
async function optOut(form: FormData) {
  'use server';
  const token = String(form.get('token') ?? '');
  const c = await findContact(token);
  if (!c) return;
  const db = createAdminClient();
  const { error } = await db.from('optouts').upsert({ user_id: c.user_id, email: c.email.trim().toLowerCase() }, { ignoreDuplicates: true });
  if (error) throw new Error(error.message);
  const { error: e2 } = await db.from('contacts').update({ opted_out: true }).eq('id', c.id);
  if (e2) throw new Error(e2.message);
  revalidatePath(`/optout/${token}`);
}

export default async function OptOutPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await findContact(token);
  const locale = c?.locale ?? 'en';
  const t = await getTranslations({ locale, namespace: 'optout' });

  return (
    <html lang={locale}>
      <body className="min-h-screen bg-paper text-ink antialiased">
        <main className="mx-auto flex min-h-screen max-w-[440px] flex-col justify-center px-4 py-12">
          <p className="text-[15px] font-medium text-teal">Tapik</p>
          {!c ? (
            <h1 className="mt-4 text-[28px] leading-[34px] tracking-[-0.8px]">{t('invalid')}</h1>
          ) : c.opted_out ? (
            <h1 role="status" className="mt-4 text-[28px] leading-[34px] tracking-[-0.8px]">{t('done', { userName: c.userName })}</h1>
          ) : (
            <>
              <h1 className="mt-4 text-[28px] leading-[34px] tracking-[-0.8px]">{t('title', { userName: c.userName })}</h1>
              <p className="mt-3 text-ink-muted">{t('body', { userName: c.userName })}</p>
              <form action={optOut} className="mt-8">
                <input type="hidden" name="token" value={token} />
                <button className="h-12 w-full rounded-sm bg-teal px-5 text-[15px] font-medium text-on-teal transition hover:opacity-90 active:translate-y-px">
                  {t('confirm')}
                </button>
              </form>
            </>
          )}
          <p className="mt-10 text-[12px] text-ink-muted">{t('emergency')}</p>
        </main>
      </body>
    </html>
  );
}
