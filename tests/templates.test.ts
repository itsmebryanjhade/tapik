import { expect, test } from 'vitest';
import { render, type TemplateCtx } from '@/lib/notify/templates';

const base: TemplateCtx = { locale: 'en', userName: 'Ana', contactName: 'Ben', since: '10:00 AM', day: 2, checkedInAt: '10:30 AM', c1Name: 'Cy', optOutUrl: 'https://tapik.sanx.dev/optout/tok', appUrl: 'https://tapik.sanx.dev', tierLabel: 'nearby' };
const E911 = 'Not an emergency service. In an emergency, call 911.';

test('contact emails carry 911 line and opt-out url', () => {
  for (const kind of ['step2', 'step3', 'followup', 'safe', 'headsup'] as const) {
    const r = render(kind, base);
    expect(r.text).toContain(E911);
    expect(r.text).toContain(base.optOutUrl!);
    expect(r.html).toContain(base.optOutUrl!);
  }
});
test('user emails have no opt-out link', () => {
  const r = render('step1', base);
  expect(r.text).not.toContain('optout');
  expect(r.text).toContain(base.appUrl);
});
test('test emails are prefixed [TEST]', () => {
  expect(render('step2', { ...base, test: true }).subject.startsWith('[TEST] ')).toBe(true);
});
test('tl step2 uses po and the contact name', () => {
  const r = render('step2', { ...base, locale: 'tl' });
  expect(r.text).toContain('po');
  expect(r.text).toContain('Hi Ben');
});
test('names are HTML-escaped', () => {
  expect(render('step1', { ...base, userName: '<b>x' }).html).toContain('&lt;b&gt;x');
});
test('subject mentions Tapik, never Still Kicking', () => {
  for (const locale of ['en', 'tl'] as const)
    for (const kind of ['headsup', 'step1', 'step2', 'step3', 'followup', 'safe'] as const) {
      const r = render(kind, { ...base, locale });
      expect(r.subject).toContain('Tapik');
      expect(r.subject + r.text + r.html).not.toMatch(/still kicking/i);
    }
});
test('tl headsup uses po and kayo', () => {
  const r = render('headsup', { ...base, locale: 'tl' });
  expect(r.text).toContain('po');
  expect(r.text).toContain('kayo');
});
test('step3 omits the alerted sentence without c1Name', () => {
  expect(render('step3', { ...base, c1Name: undefined }).text).not.toContain('alerted');
  expect(render('step3', { ...base, locale: 'tl', c1Name: undefined }).text).not.toContain('Na-alert');
});
test('followup to the user has app link and no opt-out', () => {
  const r = render('followup', { ...base, contactName: undefined });
  expect(r.text).not.toContain('optout');
  expect(r.text).not.toContain('911');
  expect(r.text).toContain(base.appUrl);
});
