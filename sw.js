/* The offline helper the phone stores want before they call this an app.
   Network first, always: every page load asks the site, and a new build
   arrives exactly as it did before there was a helper (checkBuild's
   cache:'reload' fetch goes straight through). Only when the network does
   not answer is the last copy that came down served instead, so the app
   still opens on a court with no signal. Nothing from another address is
   touched — the cloud, the web app, Google — those go out as they always did. */
const STORE = 'outfielder-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const bare = u => { const x = new URL(u); x.search = ''; x.hash = ''; return x.href; };
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(STORE).then(c => c.put(bare(r.url), copy)); }
    return res;
  }).catch(() => caches.open(STORE).then(async c =>
    (await c.match(bare(r.url))) || (r.mode === 'navigate' ? (await c.match(new URL('./', self.registration.scope).href)) || (await c.match(new URL('index.html', self.registration.scope).href)) : undefined)
    || Response.error())));
});
