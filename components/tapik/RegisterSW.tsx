'use client';

import { useEffect } from 'react';

// Production only: a dev service worker would serve stale chunks during hot reload.
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);
  return null;
}
