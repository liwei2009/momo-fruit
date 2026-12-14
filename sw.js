// 每个部署目录单独版本化。新版本完整缓存后才替换旧版，不中断本局。
const base = self.registration.scope;
const prefix = `momo:${base}:`;
const cacheName = prefix + '570BFB5B5A21F7847BA39FD7BE9E084E1FFA3C6956624BEE69720DCCDF04DA4F';
const files = ["index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"].map(path => new URL(path, base).href);
const home = new URL('index.html', base).href;
self.addEventListener('install', event => {
    event.waitUntil(caches.open(cacheName).then(cache =>
        cache.addAll(files.map(url => new Request(url, {cache:'reload'})))));
});
self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
            .map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    url.search = url.hash = '';
    const key = url.href === base ? home : url.href;
    if (!files.includes(key)) return;
    event.respondWith((async () => {
        const cache = await caches.open(cacheName);
        return await cache.match(key) || fetch(event.request);
    })());
});
