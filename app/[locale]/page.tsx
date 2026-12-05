import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Landing } from '@/components/landing/Landing';
import { localePath } from '@/lib/locale-path';
import { languageAlternates, SITE_URL } from '@/lib/site';

// Prebuilt and served from the CDN, so link-preview crawlers read it without a live sign-in check.
// Signed-in visitors are sent to /home by the middleware.
export const dynamic = 'force-static';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: { canonical: localePath(locale), languages: languageAlternates() } };
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'Tapik', url: `${SITE_URL}/`, inLanguage: ['en', 'tl'] },
    {
      '@type': 'WebApplication',
      name: 'Tapik',
      url: `${SITE_URL}/`,
      description: 'A daily check-in for people who live alone in the Philippines. One tap a day; if you go quiet, Tapik alerts the person nearest you, then your family. No location, ever.',
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'PHP' },
      author: { '@type': 'Person', name: 'Bryan Jhade Ebuan', url: 'https://bryanjhadeebuan.sanx.dev' },
    },
  ],
};

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Landing locale={locale} />
    </>
  );
}
