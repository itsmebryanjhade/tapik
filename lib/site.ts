/** Public address of the live site, used for canonical links, the sitemap and emails. */
export const SITE_URL = (process.env.APP_URL || 'https://tapik.sanx.dev').replace(/\/$/, '');

/** hreflang links for a page that exists in both languages; English has no prefix. */
export function languageAlternates(path = '') {
  return { en: path || '/', tl: `/tl${path}`, 'x-default': path || '/' };
}
