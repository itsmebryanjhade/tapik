import { useTranslations } from 'next-intl';
import { Icon } from './Icon';

// The Tapik home screen in HTML, styled like the CheckInButton and StatusBanner previews. Decorative.
export function Phone() {
  const t = useTranslations('phone');
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-[340px] select-none">
      <div className="rounded-[44px] border border-line bg-surface p-2.5">
        <div className="overflow-hidden rounded-[36px] border border-line bg-paper px-5 pt-3 pb-7">
          <div className="flex items-center justify-between font-mono text-[11px] text-ink-muted">
            <span>{t('time')}</span>
            <span className="h-5 w-20 rounded-full bg-surface" />
            <span>5G</span>
          </div>
          <p className="mt-8 text-[26px] leading-[30px] tracking-[-0.8px]">{t('greeting')}</p>
          <div className="mt-4 flex items-start gap-2.5 rounded-md bg-teal-tint px-3.5 py-3 text-sm text-teal">
            <Icon name="clock" />
            <span><strong className="font-medium">{t('bannerStrong')}</strong> {t('banner')}</span>
          </div>
          <div className="mt-8 flex justify-center">
            <div className="flex size-44 flex-col items-center justify-center gap-1 rounded-full bg-teal text-on-teal shadow-raised ring-[10px] ring-teal-tint">
              <b className="text-[28px] leading-8 font-medium tracking-[-0.6px]">{t('button')}</b>
              <span className="text-[13px] opacity-85">{t('buttonSub')}</span>
            </div>
          </div>
          <p className="mt-6 text-center text-[13px] text-ink-muted">
            {t('due')} <span className="font-mono text-[15px] font-medium text-ink">{t('countdown')}</span>
          </p>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-[13px] text-ink-muted">
            <span className="size-2.5 rounded-full bg-tap" />
            {t('streak')}
          </p>
          <div className="mt-6 rounded-md border border-line bg-surface-raised px-3.5 py-3">
            <p className="text-[13px] font-medium text-ink-muted">{t('nextLabel')}</p>
            <p className="mt-0.5 text-sm">{t('next')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
