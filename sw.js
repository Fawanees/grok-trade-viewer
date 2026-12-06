/* Grok Trade service worker: network-first for the app shell. Never caches snapshot.json or GitHub gist/API data. */
const C = 'grok-trade-shell-v3';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const host = u.hostname;
  if (u.pathname.endsWith('snapshot.json') || host === 'api.github.com' || host.indexOf('gist.') !== -1 || host.indexOf('githubusercontent.com') !== -1) {
    return; // network only, never cached
  }
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate' || /\/$|\.html$|(manifest\.webmanifest|version\.json|sw\.js)$/.test(u.pathname)) {
    e.respondWith(fetch(r, {cache: 'no-store'}).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(C).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || Response.error())));
  }
});
