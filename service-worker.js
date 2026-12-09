// Retires the old caching service worker. Browsers that still have it installed
// pick this up on their next update check, clear its caches, unregister it and
// reload. Pages no longer register a worker, so new visitors never get this.
// Safe to delete once old installs have had time to update (a few months).
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(cacheNames => Promise.all(cacheNames.map(cacheName => caches.delete(cacheName))))
            .then(() => self.registration.unregister())
            .then(() => self.clients.matchAll({ type: 'window' }))
            .then(clients => clients.forEach(client => client.navigate(client.url)))
    );
});
