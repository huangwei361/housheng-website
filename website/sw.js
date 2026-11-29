// 厚生 HOUSHENG - Service Worker
// 策略:
//   - HTML:  network-first(回退 cache)  →  保留最新内容
//   - CSS/JS/SVG/font: stale-while-revalidate  →  快速加载同时后台更新
//   - 图片:  stale-while-revalidate  →  换图后能自动更新(不再 cache-first 永久锁定旧图)
const CACHE = 'housheng-v9';
const PRECACHE = [
  './',
  './index.html',
  './style.css',
  './logo.svg',
  './logo-mark.svg',
  './manifest.json',
  './corporate.html',
  './nutrition/index.html',
  './nutrition/data.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(PRECACHE).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // HTML: network-first
  if (req.headers.get('accept')?.includes('text/html') || req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // 数据文件(data.js): network-first
  // 饮食数据每天都在变,必须永远读最新的,否则用户看到的是昨天的记录。
  // 离线时回退缓存,保证断网也能打开。
  if (/\/data\.js$/i.test(url.pathname)) {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  // 图片: stale-while-revalidate(先给缓存,后台悄悄换新)
  if (/\.(png|jpg|jpeg|webp|gif|svg)$/i.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(cached => {
        const fetchPromise = fetch(req).then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          return res;
        }).catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // JS/CSS/字体: stale-while-revalidate
  e.respondWith(
    caches.match(req).then(cached => {
      const fetchPromise = fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
