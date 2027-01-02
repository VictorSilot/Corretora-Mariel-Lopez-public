/**
 * Registers the PWA service worker in production so Android/Chrome can
 * install Mariel López as a standalone app (no browser address bar).
 * Registration failures never block the app itself.
 */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD) return;
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Offline/install support is progressive enhancement only.
    });
  });
}
