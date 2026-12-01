import createIntlMiddleware from 'next-intl/middleware';
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { locales, defaultLocale } from './i18n';
import { supabaseUrl, supabaseAnonKey } from './lib/supabase/env';
import { localePath } from './lib/locale-path';

const intl = createIntlMiddleware({ locales, defaultLocale, localePrefix: 'as-needed', localeDetection: false });

export default async function middleware(request: NextRequest) {
  // Visitors without a Supabase session cookie (including link-preview crawlers) skip the auth round trip entirely.
  if (!request.cookies.getAll().some((c) => c.name.startsWith('sb-'))) return intl(request);

  const response = intl(request);

  // Refresh the Supabase session on the same response next-intl produced.
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(toSet) {
        toSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();

  // The landing page is static; signed-in people go straight to their home screen.
  const { pathname } = request.nextUrl;
  if (user && (pathname === '/' || pathname === '/tl' || pathname === '/en')) {
    const to = NextResponse.redirect(new URL(localePath(pathname === '/tl' ? 'tl' : 'en', '/home'), request.url));
    response.cookies.getAll().forEach((c) => to.cookies.set(c));
    return to;
  }
  return response;
}

export const config = {
  // Every page route; API, auth callback, opt-out, Next internals and files are left alone.
  // Link-preview crawlers skip it entirely (next.config.ts maps / to the prebuilt landing for them).
  matcher: [
    {
      source: '/((?!api|auth|optout|_next|_vercel|.*opengraph-image|.*\\..*).*)',
      missing: [{ type: 'header', key: 'user-agent', value: '.*(facebookexternalhit|meta-externalagent|facebookcatalog).*' }],
    },
  ],
};
