import { setRequestLocale } from 'next-intl/server';
import { Landing } from '@/components/landing/Landing';

// Prebuilt and served from the CDN, so link-preview crawlers read it without a live sign-in check.
// Signed-in visitors are sent to /home by the middleware.
export const dynamic = 'force-static';

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Landing locale={locale} />;
}
