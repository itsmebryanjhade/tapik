import { useTranslations } from 'next-intl';
import { formatTime } from '@/lib/time/deadline';

/** The last 7 check-ins, newest first, in the user's timezone. */
export function History({ checkins, tz }: { checkins: Date[]; tz: string }) {
  const t = useTranslations('home');
  const day = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: tz });
  return (
    <section aria-labelledby="history-title">
      <h2 id="history-title" className="text-[18px] leading-[26px] font-medium tracking-[-0.2px]">{t('historyTitle')}</h2>
      {checkins.length === 0 ? (
        <p className="mt-3 rounded-md bg-surface px-4 py-3 text-[14px] leading-5 text-ink-muted">{t('historyEmpty')}</p>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-md bg-surface px-4">
          {checkins.map((c) => (
            <li key={c.toISOString()} className="flex items-center justify-between py-3 text-[14px] leading-5">
              <span>{day.format(c)}</span>
              <span className="text-ink-muted">{formatTime(c, tz)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
