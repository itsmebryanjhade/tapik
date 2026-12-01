import { Resend } from 'resend';

export interface OutgoingMessage { to: string; subject: string; text: string; html: string }
export type NotifyResult = { ok: true; id: string } | { ok: false; error: string };

export async function notify(_channel: 'email', msg: OutgoingMessage): Promise<NotifyResult> {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY); // lazy: env read at call time
    const { data, error } = await resend.emails.send({ from: process.env.EMAIL_FROM as string, ...msg });
    if (error || !data) return { ok: false, error: error?.message ?? 'no response' };
    return { ok: true, id: data.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'send failed' };
  }
}
