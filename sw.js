// A tiny helper that lets phones install Bird Teams as an app. It stores nothing:
// every request goes straight to the internet as normal, so updates still arrive at once.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
