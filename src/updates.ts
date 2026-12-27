// Installs the service worker and finds out when a new version is ready.

import { useEffect, useState } from 'react';

let waiting: ServiceWorker | null = null;
const listeners = new Set<() => void>();

function found(worker: ServiceWorker | null) {
  // Without a controller this is the first install, not an update.
  if (!worker || !navigator.serviceWorker.controller) return;
  waiting = worker;
  listeners.forEach(notify => notify());
}

if (process.env.NODE_ENV === 'production' && navigator.serviceWorker) {
  navigator.serviceWorker.register(`${process.env.EXPO_BASE_URL ?? ''}/sw.js`).then(registration => {
    found(registration.waiting);
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => { if (worker.state === 'installed') found(worker); });
    });
    // A home screen app can stay open for days, so look again whenever it comes back.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') registration.update().catch(() => {});
    });
  }).catch(() => {});
}

export function useUpdateReady(): boolean {
  const [ready, setReady] = useState(waiting !== null);
  useEffect(() => {
    const notify = () => setReady(true);
    listeners.add(notify);
    return () => { listeners.delete(notify); };
  }, []);
  return ready;
}

export function applyUpdate() {
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  waiting?.postMessage('activate');
}
