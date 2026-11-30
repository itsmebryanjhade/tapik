// Only same-site locale paths; anything else (absolute URLs, //host, /api) falls back to /en.
export function safeNext(next: string | null): string {
  return next && /^\/(en|tl)(\/|$|\?|#)/.test(next) ? next : '/en';
}
