import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/landing/Icon';

export type BannerState = 'waiting' | 'done' | 'escalating' | 'safe' | 'paused';

const look: Record<BannerState, { cls: string; icon: IconName }> = {
  waiting: { cls: 'bg-teal-tint text-teal', icon: 'clock' },
  done: { cls: 'bg-teal-tint text-teal', icon: 'check' },
  escalating: { cls: 'bg-alert-tint text-alert', icon: 'bell' },
  safe: { cls: 'bg-safe-tint text-safe', icon: 'check' },
  paused: { cls: 'bg-surface text-ink-muted', icon: 'plane' },
};

/** One line saying where today stands. Not dismissible: it is the state. */
export function StatusBanner({ state, strong, text }: { state: BannerState; strong: string; text: ReactNode }) {
  const { cls, icon } = look[state];
  return (
    <div role="status" aria-live="polite" className={`flex items-start gap-2.5 rounded-[18px] px-4 py-3.5 text-[14px] leading-5 ${cls}`}>
      <Icon name={icon} />
      <p><strong className="font-medium">{strong}</strong> {text}</p>
    </div>
  );
}
