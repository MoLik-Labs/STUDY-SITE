// Service worker của site: để dùng offline. Sinh tự động bởi site/build.mjs.
// Bản cache gắn với mã build, nên mỗi lần deploy là một bộ cache mới; bộ cũ bị xoá khi kích hoạt.
const BUILD = '2b0790b030d7';
const CACHE = 'sf-' + BUILD;
const PRECACHE = ["/","/404.html","/physic/","/physic/index.html","/physic/app.css","/physic/js/00-core.js","/physic/js/01-core.js","/physic/js/02-data.js","/physic/js/03-content.js","/physic/js/04-prefs.js","/physic/js/05-core.js","/physic/js/06-explore.js","/physic/js/07-physics.js","/physic/js/08-lab.js","/physic/fonts/be-vietnam-pro-latin-400-normal.woff2","/physic/fonts/be-vietnam-pro-latin-500-normal.woff2","/physic/fonts/be-vietnam-pro-latin-600-normal.woff2","/physic/fonts/be-vietnam-pro-latin-700-normal.woff2","/physic/fonts/be-vietnam-pro-vietnamese-400-normal.woff2","/physic/fonts/be-vietnam-pro-vietnamese-500-normal.woff2","/physic/fonts/be-vietnam-pro-vietnamese-600-normal.woff2","/physic/fonts/be-vietnam-pro-vietnamese-700-normal.woff2","/physic/fonts/jetbrains-mono-latin-400-normal.woff2","/physic/fonts/jetbrains-mono-latin-500-normal.woff2","/physic/fonts/jetbrains-mono-latin-600-normal.woff2","/physic/fonts/jetbrains-mono-vietnamese-400-normal.woff2","/physic/fonts/jetbrains-mono-vietnamese-500-normal.woff2","/physic/fonts/jetbrains-mono-vietnamese-600-normal.woff2","/physic/fonts/lora-latin-400-italic.woff2","/physic/fonts/lora-latin-400-normal.woff2","/physic/fonts/lora-latin-500-italic.woff2","/physic/fonts/lora-latin-500-normal.woff2","/physic/fonts/lora-latin-600-italic.woff2","/physic/fonts/lora-latin-600-normal.woff2","/physic/fonts/lora-vietnamese-400-italic.woff2","/physic/fonts/lora-vietnamese-400-normal.woff2","/physic/fonts/lora-vietnamese-500-italic.woff2","/physic/fonts/lora-vietnamese-500-normal.woff2","/physic/fonts/lora-vietnamese-600-italic.woff2","/physic/fonts/lora-vietnamese-600-normal.woff2","/tai-khoan/","/quyen-rieng-tu/","/assets/boot.js","/assets/chunk-46UXOUWJ.js","/assets/chunk-FWCS4FJM.js","/assets/firebase-sdk.js","/assets/styles.css","/assets/theme-init.js"];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('sf-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function sameOrigin(url) {
  return url.origin === self.location.origin;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/')) return; // dữ liệu riêng tư: không cache, không đi qua SW
  if (!sameOrigin(url)) return; // đám mây Firebase không bao giờ đi qua cache

  // Trang điều hướng: mạng trước để nhận bản mới; mất mạng thì dùng bản đã cache.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(url.pathname.endsWith('/') ? url.pathname : url.pathname + '/', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(url.pathname.endsWith('/') ? url.pathname : url.pathname + '/')
          .then(hit => hit || caches.match('/404.html') || Response.error()))
    );
    return;
  }

  // Tệp tĩnh: cache trước (đã precache theo mã build), không có thì mạng.
  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok && PRECACHE.includes(url.pathname)) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }))
  );
});
