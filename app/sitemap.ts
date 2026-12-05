import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Only the landing page is public; each language lists the other as its alternate.
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { en: `${SITE_URL}/`, tl: `${SITE_URL}/tl` };
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 1, alternates: { languages } },
    { url: `${SITE_URL}/tl`, changeFrequency: 'monthly', priority: 0.8, alternates: { languages } },
  ];
}
