// 厚生 HOUSHENG - Service Worker
// 策略:
//   - HTML / CSS / JS / 数据文件: network-first(回退 cache)
//     GitHub Pages 的响应头是 Cache-Control: max-age=600(10 分钟),
//     浏览器 HTTP 缓存 + 旧的 stale-while-revalidate 会把上一个版本的
//     样式和脚本发给用户,表现为「网站改了但手机上看不到」。
//     这里一律先走网络拿最新的,断网再回退本地缓存。
//   - 所有 fetch 都带 cache:'reload',绕开 HTTP 缓存,保证拿到服务器上的真文件
//   - 图片: stale-while-revalidate(先给缓存,后台悄悄换新)
const CACHE = 'housheng-v22';
const PRECACHE = [
  './',
  './index.html',
  './style.css?v=18',
  './darkmode.js?v=18',
  './logo.svg',
  './logo-mark.svg',
  './manifest.json',
  './corporate.html',
  './nutrition/index.html',
  './nutrition/data.js',
  './beauty.html',
  './beauty-science.html',
  './beauty-diagnosis.html',
  './beauty-courses.html',
  './beauty-consult.html',
  './beauty-medical.html',
  './beauty-body.html',
  './beauty-hands.html',
  './details/beauty-day1.html',
  './details/beauty-day2.html',
  './details/beauty-day3.html',
  './details/beauty-day4.html',
  './details/beauty-day5.html',
  './details/beauty-day6.html',
  './details/beauty-day7.html',
  './details/beauty-ccamp.html',
  './details/beauty-cintro.html',
  './details/beauty-ccleanse.html',
  './details/beauty-cingredients.html',
  './details/beauty-cmassage.html',
  './details/beauty-cproblem.html',
  './details/beauty-cmedical.html',
  './details/beauty-cconsult.html',
  './nutrition-cert.html',
  './details/nutrition-cert-1205.html',
];

// 预缓存也走 cache:'reload',否则可能把 HTTP 缓存里的旧文件存进 Cache
async function precache(){
  const c = await caches.open(CACHE);
  await Promise.all(PRECACHE.map(async u => {
    try {
      const res = await fetch(new Request(u, {cache: 'reload'}));
      if (res && res.ok) await c.put(u, res);
    } catch (e) { /* 某个文件拿不到就跳过,不影响其余 */ }
  }));
}

self.addEventListener('install', e => {
  e.waitUntil(precache());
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

  // HTML: network-first(回退 cache)
  if (req.headers.get('accept')?.includes('text/html') || req.mode === 'navigate') {
    e.respondWith(
      fetch(req, {cache: 'reload'}).then(res => {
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
      fetch(req, {cache: 'reload'}).then(res => {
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
        const fetchPromise = fetch(req, {cache: 'reload'}).then(res => {
          // 只缓存正常响应:把 404 错误页存成图片,以后这张图就永远出不来了
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // JS/CSS/字体: network-first(断网才回退缓存)
  // 以前是 stale-while-revalidate —— 先给旧缓存,后台才更新,
  // 用户会看到上一个版本的脚本(比如新加的浮动按钮没出现)。
  // 改成先走网络,保证拿到的永远是服务器上的最新版本。
  e.respondWith(
    fetch(req, {cache: 'reload'}).then(res => {
      // 404 之类不缓存,否则一次错误会永久卡住
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
