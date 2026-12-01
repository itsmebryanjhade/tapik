// English is the default and has no prefix (/settings); other locales are prefixed (/tl/settings).
export function localePath(locale: string, path = ''): string {
  return locale === 'tl' ? `/tl${path}` : path || '/';
}
