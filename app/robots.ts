import type { MetadataRoute } from 'next';

// Crawlers (including link-preview bots) may read everything public; the signed-in pages redirect to login anyway.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/auth/', '/optout/'] },
    host: process.env.APP_URL || 'https://tapik.sanx.dev',
  };
}
