const CACHE = 'digischool-v12';
const SHELL = ['./', './index.html', './manifest.json', './logo.svg', './icon-192.png', './icon-512.png', './xlsx.full.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      // प्रत्येक फाईल स्वतंत्रपणे — एखादी नसेल तरी install फसत नाही
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Firebase data/auth calls are handled by the Firebase SDK itself
  if (url.hostname.endsWith('googleapis.com') && url.hostname !== 'fonts.googleapis.com') return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
