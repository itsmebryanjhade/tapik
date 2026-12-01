import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import { locales } from '@/i18n';

// Link preview for chats and social posts (1200×630): the landing hero in miniature. Flat, light tokens only.
export const alt = 'Tapik: a daily check-in for people who live alone';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const c = {
  paper: '#f7f9f8', raised: '#ffffff', line: '#d5e2df', ink: '#0b2a2e', muted: '#4a6a6d', teal: '#06525c',
  onTeal: '#f7f9f8', tint: '#e3eeec', tap: '#f2b705', alert: '#b23b0a', alertTint: '#fbeee6', device: '#0e2124',
};

// Onest, the brand font, as TTF (the renderer can't read woff2). Built once per deploy; falls back to the default font.
async function onest(weight: 400 | 500) {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Onest:wght@${weight}`, { headers: { 'User-Agent': 'Mozilla/4.0' } })).text();
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    return url ? { name: 'Onest', data: await (await fetch(url)).arrayBuffer(), weight, style: 'normal' as const } : null;
  } catch {
    return null;
  }
}

const card = { display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 16, background: c.raised, border: `1.5px solid ${c.line}`, boxShadow: '0 10px 30px -12px rgba(11,42,46,0.25)' } as const;
const dotIcon = (bg: string, fg: string) => ({ display: 'flex', width: 34, height: 34, borderRadius: 34, background: bg, alignItems: 'center', justifyContent: 'center', color: fg, fontSize: 18 }) as const;

export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const icon = `data:image/png;base64,${(await readFile(join(process.cwd(), 'public/brand/tapik-icon-glossy.png'))).toString('base64')}`;
  const fonts = (await Promise.all([onest(400), onest(500)])).filter((f) => f !== null);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: c.paper, color: c.ink, fontFamily: 'Onest', position: 'relative', overflow: 'hidden' }}>
        {/* Signal rings pulsing out from the phone's check-in button. */}
        {[900, 700, 500].map((d) => (
          <div key={d} style={{ position: 'absolute', left: 905 - d / 2, top: 470 - d / 2, width: d, height: d, borderRadius: d, border: `1.5px solid ${c.line}` }} />
        ))}

        {/* Left: brand, headline, pitch. */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '56px 0 56px 72px', width: 720 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the image renderer only takes a plain img */}
            <img src={icon} width={56} height={56} alt="" />
            <div style={{ fontSize: 40, fontWeight: 500, letterSpacing: -1.2 }}>tapik</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, alignSelf: 'flex-start', padding: '8px 18px 8px 14px', borderRadius: 999, border: `1.5px solid ${c.line}`, background: c.raised, fontSize: 20, fontWeight: 500, color: c.muted }}>
              <div style={{ width: 10, height: 10, borderRadius: 10, background: c.tap }} />
              {t('hero.eyebrow')}
            </div>
            <div style={{ marginTop: 24, fontSize: 52, lineHeight: 1.08, letterSpacing: -2 }}>{t('meta.ogLine1')}</div>
            <div style={{ fontSize: 52, lineHeight: 1.08, letterSpacing: -2, color: c.muted }}>{t('meta.ogLine2')}</div>
            <div style={{ marginTop: 22, fontSize: 24, lineHeight: 1.4, color: c.muted, maxWidth: 520 }}>{t('hero.body')}</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', padding: '12px 24px', borderRadius: 999, background: c.teal, color: c.onTeal, fontSize: 20, fontWeight: 500 }}>tapik.sanx.dev</div>
          </div>
        </div>

        {/* Right: the phone rising from the bottom edge, as in the hero. */}
        <div style={{ position: 'absolute', left: 760, top: 96, width: 290, height: 600, display: 'flex', borderRadius: 48, background: c.device, padding: 9, boxShadow: '0 30px 70px -20px rgba(11,42,46,0.35)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%', borderRadius: 40, background: c.paper, padding: '14px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, fontWeight: 500, padding: '0 6px' }}>
              <div>{t('phone.time')}</div>
              <div style={{ width: 84, height: 24, borderRadius: 24, background: c.device }} />
              <div style={{ width: 22, height: 11, borderRadius: 3, border: `1.5px solid ${c.ink}` }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: 22, padding: '4px 10px 4px 8px', borderRadius: 999, border: `1px solid ${c.line}`, background: c.raised, fontSize: 11, color: c.muted }}>
              <div style={{ width: 6, height: 6, borderRadius: 6, background: c.tap }} />
              {t('phone.day')}
            </div>
            <div style={{ display: 'flex', marginTop: 10, fontSize: 20, letterSpacing: -0.6, columnGap: 6, flexWrap: 'wrap' }}>
              <span>{t('phone.greeting')}</span>
              <span style={{ color: c.muted }}>{t('phone.greetingName')}</span>
            </div>
            <div style={{ display: 'flex', marginTop: 14, padding: '10px 12px', borderRadius: 14, background: c.tint, color: c.teal, fontSize: 12, lineHeight: 1.4 }}>
              {`${t('phone.bannerWaitStrong')} ${t('phone.bannerWait')}`}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 34 }}>
              <div style={{ display: 'flex', width: 172, height: 172, borderRadius: 172, background: c.tint, alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', width: 148, height: 148, borderRadius: 148, background: c.teal, color: c.onTeal, alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: -0.6 }}>{t('phone.button')}</div>
                  <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>{t('phone.buttonSub')}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The two story cards beside the phone. */}
        <div style={{ ...card, position: 'absolute', left: 610, top: 500 }}>
          <div style={dotIcon(c.alertTint, c.alert)}>!</div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 16, fontWeight: 500 }}>{t('hero.cards.alertTitle')}</div>
            <div style={{ fontSize: 14, color: c.muted }}>{t('hero.cards.alertBody')}</div>
          </div>
        </div>
        <div style={{ ...card, position: 'absolute', right: 28, top: 112 }}>
          <div style={dotIcon(c.tint, c.teal)}>✓</div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 16, fontWeight: 500 }}>{t('hero.cards.privacyTitle')}</div>
            <div style={{ fontSize: 14, color: c.muted }}>{t('hero.cards.privacyBody')}</div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
