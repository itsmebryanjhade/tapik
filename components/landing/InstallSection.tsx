'use client';

import Image from 'next/image';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Icon, type IconName } from './Icon';

type Device = 'ios' | 'android' | 'desktop';
type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

const DEVICES: { key: Device; icon: IconName }[] = [
  { key: 'ios', icon: 'apple' },
  { key: 'android', icon: 'smartphone' },
  { key: 'desktop', icon: 'monitor' },
];
// The control each step points at, drawn as a small chip so people recognise it on their own screen.
const STEP_ICON: Record<Device, IconName> = { ios: 'share', android: 'dots', desktop: 'download' };

function detect(): Device {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'desktop';
}

const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
const watchStandalone = (cb: () => void) => {
  const mq = matchMedia('(display-mode: standalone)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const noop = () => () => {};

/** Install section: the browser's own install prompt where it exists (Chrome, Edge, Android), steps for every device. */
export function InstallSection({ title }: { title: React.ReactNode }) {
  const t = useTranslations('install');
  const detected = useSyncExternalStore(noop, detect, () => 'android' as Device);
  const [picked, setPicked] = useState<Device | null>(null);
  const device = picked ?? detected;
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const isStandalone = useSyncExternalStore(watchStandalone, standalone, () => false);
  const [accepted, setAccepted] = useState(false);
  const installed = isStandalone || accepted;

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptEvent);
    };
    const onInstalled = () => {
      setAccepted(true);
      setPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!prompt) {
      // No native prompt (Safari, or the browser hasn't offered one yet): point at the steps for this device.
      document.getElementById('install-steps')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') setAccepted(true);
    setPrompt(null);
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
      <div data-reveal>
        <p className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-raised py-1.5 pr-3.5 pl-3 text-[13px] font-medium text-ink-muted">
          <span aria-hidden="true" className="size-2 rounded-full bg-tap" />
          {t('eyebrow')}
        </p>
        <h2 className="mt-5 max-w-[16ch] text-[36px] leading-[42px] tracking-[-1.3px] text-balance md:text-[56px] md:leading-[62px] md:tracking-[-2.2px]">{title}</h2>
        <p className="mt-5 max-w-[46ch] text-[17px] leading-7 text-ink-muted">{t('body')}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {installed ? (
            <p role="status" className="inline-flex h-12 items-center gap-2 rounded-full bg-safe-tint px-5 text-[15px] font-medium text-safe">
              <Icon name="check" className="size-[18px]" />
              {t('installed')}
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={install}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-teal px-6 text-[15px] font-medium text-on-teal transition-[opacity,transform] duration-150 hover:opacity-90 active:translate-y-px"
              >
                <Icon name="download" className="size-[18px]" />
                {t('button')}
              </button>
              <a href="#install-steps" className="nav-link inline-flex h-12 items-center px-2 text-[15px] font-medium text-teal">
                <span>{t('howTo')}</span>
              </a>
            </>
          )}
        </div>
        <p className="mt-5 text-[13px] text-ink-muted">{t('free')}</p>
      </div>

      <div data-reveal id="install-steps" className="scroll-mt-28 rounded-[28px] border border-line bg-surface-raised p-2">
        {/* A home screen with Tapik on it: what you end up with. */}
        <div aria-hidden="true" className="relative overflow-hidden rounded-[22px] bg-surface px-6 pt-6 pb-5">
          <div className="mx-auto grid max-w-[280px] grid-cols-4 gap-x-4 gap-y-3">
            {Array.from({ length: 8 }, (_, i) =>
              i === 5 ? (
                <span key={i} className="flex flex-col items-center gap-1">
                  <span className="relative">
                    <span className="install-glow absolute inset-0 rounded-[14px] ring-4 ring-tap/40" />
                    <Image src="/brand/tapik-icon-glossy.png" alt="" width={48} height={48} className="relative size-12 rounded-[14px] shadow-raised" />
                  </span>
                  <span className="text-[10px] font-medium text-ink">Tapik</span>
                </span>
              ) : (
                <span key={i} className="flex flex-col items-center gap-1">
                  <span className="size-12 rounded-[14px] bg-line/70" />
                  <span className="h-1.5 w-8 rounded-full bg-line/70" />
                </span>
              ),
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div role="tablist" aria-label={t('devicesLabel')} className="grid grid-cols-3 gap-1 rounded-full bg-paper p-1 ring-1 ring-line">
            {DEVICES.map(({ key, icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`install-tab-${key}`}
                aria-selected={device === key}
                aria-controls="install-panel"
                onClick={() => setPicked(key)}
                className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-1.5 text-[12px] font-medium whitespace-nowrap transition-colors sm:px-2 sm:text-[13px] duration-150 ${
                  device === key ? 'bg-teal text-on-teal' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon name={icon} className="hidden size-4 sm:block" />
                {t(`devices.${key}`)}
              </button>
            ))}
          </div>

          <ol id="install-panel" role="tabpanel" aria-labelledby={`install-tab-${device}`} className="relative mt-5 flex flex-col gap-4 before:absolute before:top-5 before:bottom-5 before:left-[17px] before:w-px before:bg-line">
            {(['1', '2', '3'] as const).map((n) => (
              <li key={`${device}-${n}`} className="install-step relative flex gap-4">
                <span aria-hidden="true" className="relative flex size-9 flex-none items-center justify-center rounded-full border border-line bg-surface-raised font-mono text-[11px] font-medium text-teal">
                  0{n}
                </span>
                <span className="min-w-0 pt-1.5">
                  <span className="flex flex-wrap items-center gap-2 text-[15px] font-medium">
                    {t(`steps.${device}.${n}.title`)}
                    {n === '2' && (
                      <span aria-hidden="true" className="inline-flex size-7 items-center justify-center rounded-[8px] border border-line bg-paper text-teal">
                        <Icon name={STEP_ICON[device]} className="size-4" />
                      </span>
                    )}
                    {n === '3' && (
                      <span aria-hidden="true" className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-paper px-2 py-1 font-mono text-[11px] font-medium text-teal">
                        <Icon name="plus" className="size-3" />
                        {t(`ui.${device}`)}
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-[14px] leading-5 text-ink-muted">{t(`steps.${device}.${n}.body`)}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <style>{`
        @keyframes install-glow { 0%, 100% { opacity: 0; transform: scale(1); } 50% { opacity: 1; transform: scale(1.08); } }
        .install-glow { animation: install-glow 2.8s ease-in-out infinite; }
        @keyframes install-step { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .install-step { animation: install-step 320ms cubic-bezier(.2,.7,.2,1) both; }
        .install-step:nth-child(2) { animation-delay: 70ms; }
        .install-step:nth-child(3) { animation-delay: 140ms; }
        @media (prefers-reduced-motion: reduce) { .install-glow, .install-step { animation: none; } }
      `}</style>
    </div>
  );
}
