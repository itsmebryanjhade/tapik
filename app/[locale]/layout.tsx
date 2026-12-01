import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { Onest, JetBrains_Mono } from 'next/font/google';
import { RegisterSW } from '@/components/tapik/RegisterSW';
import { SmoothScroll } from '@/components/SmoothScroll';
import '../globals.css';

const onest = Onest({ variable: '--font-onest', subsets: ['latin'], weight: ['400', '500'] });
const mono = JetBrains_Mono({ variable: '--font-jetbrains', subsets: ['latin'], weight: ['500'] });

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(process.env.APP_URL || 'http://localhost:3000'),
    title: 'Tapik',
    description: t('description'),
    openGraph: {
      title: 'Tapik',
      description: t('description'),
      siteName: 'Tapik',
      locale: locale === 'tl' ? 'tl_PH' : 'en_PH',
      type: 'website',
      images: [{ url: '/brand/tapik-icon-glossy.webp', alt: 'Tapik' }],
    },
    icons: { icon: { url: '/brand/tapik-icon-glossy.png', type: 'image/png' }, apple: '/icons/apple-touch-icon.png' },
    twitter: { card: 'summary', title: 'Tapik', description: t('description'), images: ['/brand/tapik-icon-glossy.webp'] },
  };
}

const themeScript = `try{var t=localStorage.getItem('tapik-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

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
