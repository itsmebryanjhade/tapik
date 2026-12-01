import { Icon } from '@/components/landing/Icon';
import { useTranslations } from 'next-intl';
import { formatTime } from '@/lib/time/deadline';

/** The last 7 check-ins, newest first, in the user's timezone. */
export function History({ checkins, tz }: { checkins: Date[]; tz: string }) {
  const t = useTranslations('home');
  const day = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: tz });
  return (
    <section aria-labelledby="history-title" className="rounded-[24px] border border-line bg-surface-raised p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex size-9 flex-none items-center justify-center rounded-full bg-paper text-teal ring-1 ring-line"><Icon name="clock" className="size-[18px]" /></span>
        <h2 id="history-title" className="text-[17px] leading-6 font-medium tracking-[-0.2px]">{t('historyTitle')}</h2>
      </div>
      {checkins.length === 0 ? (
        <p className="mt-3 rounded-[14px] bg-paper px-4 py-3 text-[14px] leading-5 text-ink-muted">{t('historyEmpty')}</p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {checkins.map((c) => (
            <li key={c.toISOString()} className="flex items-center justify-between py-3 text-[14px] leading-5">
              <span>{day.format(c)}</span>
              <span className="font-mono text-[13px] font-medium text-ink-muted">{formatTime(c, tz)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
