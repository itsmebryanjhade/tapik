import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { locales, type Locale } from '@/i18n';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Onest, JetBrains_Mono } from 'next/font/google';
import { RegisterSW } from '@/components/tapik/RegisterSW';
import { SmoothScroll } from '@/components/SmoothScroll';
import { SITE_URL } from '@/lib/site';
import '../globals.css';

const onest = Onest({ variable: '--font-onest', subsets: ['latin'], weight: ['400', '500'] });
const mono = JetBrains_Mono({ variable: '--font-jetbrains', subsets: ['latin'], weight: ['500'] });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(SITE_URL),
    title: t('title'),
    description: t('description'),
    // The preview image comes from app/[locale]/opengraph-image.tsx.
    openGraph: {
      title: t('title'),
      description: t('description'),
      siteName: 'Tapik',
      locale: locale === 'tl' ? 'tl_PH' : 'en_PH',
      type: 'website',
    },
    icons: { icon: { url: '/brand/tapik-icon-glossy.png', type: 'image/png' }, apple: '/icons/apple-touch-icon.png' },
    twitter: { card: 'summary_large_image', title: t('title'), description: t('description') },
  };
}

const themeScript = `try{var t=localStorage.getItem('tapik-theme');if(t!=='dark')t='light';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#06525c',
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Only real locales render; anything else (e.g. /robots.txt before a file existed) is a 404, not the landing page.
  if (!locales.includes(locale as Locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale === 'tl' ? 'tl' : 'en'} className={`${onest.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Set the theme before first paint: saved choice, else the device setting. Avoids a light flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-paper text-ink antialiased">
        <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>
        <RegisterSW />
        <SmoothScroll />
      </body>
    </html>
  );
}
