import { useTranslations } from 'next-intl';
import { Icon } from '@/components/landing/Icon';
import type { AlertRow, ContactRow, SilenceRow } from '@/lib/db/types';
import { formatTime } from '@/lib/time/deadline';
import { TestLadderButton } from './TestLadderButton';

type Look = 'waiting' | 'fired' | 'safe';
interface Step { key: string; heading: string; sub: string; time?: string; look: Look }

const card: Record<Look, string> = {
  waiting: 'border-line bg-surface-raised',
  fired: 'border-transparent bg-alert-tint',
  safe: 'border-transparent bg-safe-tint',
};
const dot: Record<Look, string> = { waiting: 'bg-line', fired: 'bg-alert', safe: 'bg-safe' };
const subTone: Record<Look, string> = { waiting: 'text-ink-muted', fired: 'text-alert', safe: 'text-safe' };

/**
 * Steps 1 to 3 always show; their state comes only from real alert rows of the shown silence
 * (sent → fired, row without sent_at → sending, no row → waiting). Follow-ups appear only as rows exist.
 */
export function Ladder({ contacts, silence, alerts, deadlineTime, tz }: {
  contacts: ContactRow[]; silence: SilenceRow | null; alerts: AlertRow[]; deadlineTime: string; tz: string;
}) {
  const t = useTranslations('home');
  const c = { c1: contacts.find((x) => x.tier === 1), c2: contacts.find((x) => x.tier === 2) };
  const nameOf = (r: AlertRow['recipient']) => (r === 'user' ? t('you') : c[r]?.name ?? '');
  const from = (row: AlertRow | undefined, sent: string, waiting: string): Pick<Step, 'sub' | 'time' | 'look'> =>
    row?.sent_at ? { sub: sent, time: formatTime(new Date(row.sent_at), tz), look: 'fired' }
      : row ? { sub: t('sending'), look: 'waiting' }
      : { sub: waiting, look: 'waiting' };
  const contactWaiting = (x: ContactRow, rule: string) => (x.opted_out ? t('optedOut') : x.introduced_at ? rule : t('notIntroduced'));
  const find = (kind: AlertRow['kind'], r: AlertRow['recipient']) => alerts.find((a) => a.kind === kind && a.day === 1 && a.recipient === r);

  const steps: Step[] = [
    { key: 'step1', heading: t('stepYou'), ...from(find('step1', 'user'), t('youSent'), t('youWaiting', { time: deadlineTime })) },
  ];
  if (c.c1) steps.push({ key: 'step2', heading: t('stepContact', { n: 2, name: c.c1.name }), ...from(find('step2', 'c1'), t('nearbySent'), contactWaiting(c.c1, t('nearbyWaiting'))) });
  if (c.c2) steps.push({ key: 'step3', heading: t('stepContact', { n: 3, name: c.c2.name }), ...from(find('step3', 'c2'), t('familySent'), contactWaiting(c.c2, t('familyWaiting'))) });
  for (const a of alerts.filter((x) => x.kind === 'followup').sort((x, y) => x.day - y.day || x.recipient.localeCompare(y.recipient))) {
    steps.push({ key: a.id, heading: t('followup', { day: a.day, name: nameOf(a.recipient) }), ...from(a, t(({ user: 'youSent', c1: 'nearbySent', c2: 'familySent' } as const)[a.recipient]), '') });
  }
  if (silence?.resolved_at) {
    steps.push({ key: 'resolved', heading: t('resolved'), sub: t('resolvedSub'), time: formatTime(new Date(silence.resolved_at), tz), look: 'safe' });
  }

  return (
    <section aria-labelledby="ladder-title">
      <h2 id="ladder-title" className="text-[18px] leading-[26px] font-medium tracking-[-0.2px]">{t('ladderTitle')}</h2>
      <ol className="relative mt-3 flex flex-col gap-3 pl-6 before:absolute before:top-5 before:bottom-5 before:left-[7px] before:w-0.5 before:bg-line">
        {steps.map((s) => (
          <li key={s.key} className={`relative rounded-md border px-4 py-3.5 ${card[s.look]}`}>
            <span aria-hidden="true" className={`absolute top-5 -left-[22px] size-3 rounded-full ring-4 ring-paper ${dot[s.look]}`} />
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-[18px] leading-[26px] font-medium tracking-[-0.2px] break-words">{s.heading}</h3>
              {s.time && <span className={`font-mono text-[13px] font-medium ${subTone[s.look]}`}>{s.time}</span>}
            </div>
            <p className={`mt-0.5 flex items-center gap-1 text-[14px] leading-5 ${subTone[s.look]}`}>
              {s.look === 'fired' && <Icon name="bell" className="size-4" />}
              {s.look === 'safe' && <Icon name="check" className="size-4" />}
              {s.sub}
            </p>
          </li>
        ))}
      </ol>
      <TestLadderButton />
    </section>
  );
}
