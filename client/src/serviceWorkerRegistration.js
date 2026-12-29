export function register() {
  if (process.env.NODE_ENV !== 'production') {
    // In development, unregister any leftover SW so hot reload isn't cached
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister());
      }).catch(() => {});
    }
    return;
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const swUrl = '/service-worker.js';
      navigator.serviceWorker
        .register(swUrl)
        .then((registration) => {
          registration.onupdatefound = () => {
            const installingWorker = registration.installing;
            if (!installingWorker) return;
            installingWorker.onstatechange = () => {
              if (installingWorker.state === 'installed') {
                if (navigator.serviceWorker.controller) {
                  console.log('[PWA] New content available — refresh to update.');
                } else {
                  console.log('[PWA] App cached for offline use.');
                }
              }
            };
          };
        })
        .catch((err) => console.error('[PWA] Service worker registration failed:', err));
    });
  }
}
