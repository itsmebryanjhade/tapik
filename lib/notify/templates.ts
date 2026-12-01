export type TemplateKind = 'headsup' | 'step1' | 'step2' | 'step3' | 'followup' | 'safe';
export interface TemplateCtx {
  locale: 'en' | 'tl'; userName: string; contactName?: string; tierLabel?: 'nearby' | 'family';
  since?: string; day?: number; checkedInAt?: string;
  c1Name?: string; optOutUrl?: string; appUrl: string; test?: boolean;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const E911 = {
  en: 'Not an emergency service. In an emergency, call 911.',
  tl: 'Hindi po ito emergency service. Kung may emergency, tumawag po sa 911.',
};
const REMOVE = { en: 'Remove me from these emails', tl: 'Alisin po ako sa mga email na ito' };
const OPEN = { en: 'Open Tapik', tl: 'Buksan ang Tapik' };

export function render(kind: TemplateKind, ctx: TemplateCtx): { subject: string; text: string; html: string } {
  const { locale: l, userName: u, contactName: c, since = '', day = 1, checkedInAt = '', c1Name = '', tierLabel = 'nearby' } = ctx;
  const en = l === 'en';
  let subject: string; let body: string;
  // A followup is "to a contact" when contactName is set; otherwise it goes to the user.
  const toContact = kind === 'followup' ? !!c : kind !== 'step1';

  switch (kind) {
    case 'headsup':
      subject = en ? `${u} added you as a contact on Tapik` : `Idinagdag ka ni ${u} bilang contact sa Tapik`;
      body = en
        ? `${u} added you as their ${tierLabel} contact on Tapik. You'll only hear from us if they miss a daily check-in.`
        : `Idinagdag po kayo ni ${u} bilang ${tierLabel === 'family' ? 'family' : 'nearby'} contact sa Tapik. Mag-e-email lang po kami kapag hindi nag-check in si ${u} sa araw-araw niyang check-in.`;
      break;
    case 'step1':
      subject = en ? 'Are you okay? Check in on Tapik' : 'Okay ka lang ba? Mag-check in sa Tapik';
      body = en
        ? `Hi ${u}! You haven't checked in since ${since}. Are you okay? Open Tapik and tap "I'm okay".`
        : `Hi ${u}! Hindi ka pa nag-check in since ${since}. Okay ka lang ba? Buksan ang Tapik at i-tap ang Okay ako.`;
      break;
    case 'step2':
      subject = en ? `Tapik: please check on ${u}` : `Tapik: pakisilip po si ${u}`;
      body = en
        ? `Hi ${c}, ${u} hasn't checked in since ${since}. You're the closest to them. Could you please look in on them?`
        : `Hi ${c}, si ${u} po ay hindi pa nag-check in since ${since}. Kayo po ang pinakamalapit. Pwede po bang pakisilip siya?`;
      break;
    case 'step3':
      subject = en ? `Tapik: please check on ${u}` : `Tapik: pakisilip po si ${u}`;
      body = (en
        ? `Hi ${c}, ${u} hasn't checked in since ${since}. You're the closest to them. Could you please look in on them?`
        : `Hi ${c}, si ${u} po ay hindi pa nag-check in since ${since}. Kayo po ang pinakamalapit. Pwede po bang pakisilip siya?`)
        + (!c1Name ? '' : en ? ` ${c1Name} has been alerted too.` : ` Na-alert na rin po si ${c1Name}.`);
      break;
    case 'followup':
      subject = en ? `Tapik: ${u} still hasn't checked in` : `Tapik: hindi pa rin nag-check in si ${u}`;
      body = en
        ? `Day ${day}: ${u} still hasn't checked in since ${since}.`
        : `Day ${day}: si ${u} po ay hindi pa rin nag-check in since ${since}.`;
      break;
    case 'safe':
      subject = en ? `Tapik: ${u} is okay` : `Tapik: okay na po si ${u}`;
      body = en
        ? `${u} is okay. They checked in at ${checkedInAt}. Thank you.`
        : `Okay na po si ${u}. Nag-check in na siya at ${checkedInAt}. Salamat po.`;
      break;
  }
  if (ctx.test) subject = `[TEST] ${subject}`;

  const lines = [body];
  const links: string[] = [];
  if (toContact) {
    lines.push(E911[l]);
    if (ctx.optOutUrl) links.push(`${REMOVE[l]}: ${ctx.optOutUrl}`);
  } else {
    links.push(`${OPEN[l]}: ${ctx.appUrl}`);
  }
  const text = [...lines, ...links].join('\n\n');
  const a = (s: string) => {
    const i = s.lastIndexOf(': ');
    const url = s.slice(i + 2);
    return `<p><a href="${esc(url)}" style="color:#06525c">${esc(s.slice(0, i))}</a></p>`;
  };
  const html = [...lines.map((s) => `<p>${esc(s)}</p>`), ...links.map(a)].join('\n');
  return { subject, text, html };
}
