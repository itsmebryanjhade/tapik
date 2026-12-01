import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

// Link-preview crawlers that Vercel's edge refuses on middleware routes; they skip the middleware (see middleware.ts).
const PREVIEW_BOTS = '.*(facebookexternalhit|meta-externalagent|facebookcatalog).*';

const nextConfig: NextConfig = {
  async rewrites() {
    // Without the middleware there is no locale rewrite, so map the landing pages to their prebuilt routes directly.
    const has = [{ type: 'header' as const, key: 'user-agent', value: PREVIEW_BOTS }];
    return {
      beforeFiles: [
        { source: '/', has, destination: '/en' },
        { source: '/:page(login|home|settings|setup)', has, destination: '/en/:page' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default withNextIntl(nextConfig);
