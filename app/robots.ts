import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Signed-in screens hold personal check-in data, so crawlers stay on the landing and login pages.
const PRIVATE = ['/api/', '/auth/', '/optout/', '/home', '/setup', '/settings', '/tl/home', '/tl/setup', '/tl/settings'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: PRIVATE },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
