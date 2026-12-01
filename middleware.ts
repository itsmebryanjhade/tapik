import createIntlMiddleware from 'next-intl/middleware';
import { createServerClient } from '@supabase/ssr';
import type { NextRequest } from 'next/server';
import { locales, defaultLocale } from './i18n';
import { supabaseUrl, supabaseAnonKey } from './lib/supabase/env';

const intl = createIntlMiddleware({ locales, defaultLocale, localePrefix: 'as-needed', localeDetection: false });

export default async function middleware(request: NextRequest) {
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
  await supabase.auth.getUser();

  return response;
}

export const config = {
  // Every page route; API, auth callback, opt-out, Next internals and files are left alone.
  matcher: ['/((?!api|auth|optout|_next|_vercel|.*opengraph-image|.*\\..*).*)'],
};
