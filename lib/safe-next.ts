// Only same-site app pages, optionally under /tl; anything else (absolute URLs, //host, /api) falls back to /.
export function safeNext(next: string | null): string {
  return next && /^\/(?:tl(?:\/|(?=[?#]|$)))?(?:home|login|settings|setup)?(?:[?#]|$)/.test(next) ? next : '/';
}
