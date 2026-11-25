const CACHE_NAME = 'birthday-pwa-v1';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/stylesheet.css',
  './css/loading.css',
  './js/effect.js',
  './cake.less',
  './assets/audio/hbd.mp3',
  './assets/fonts/Sweet-Toffee.ttf',
  './assets/images/favicon.ico',
  './assets/images/banner.png',
  './assets/images/Balloon-Border.png',
  './assets/images/can-zoom.png',
  './assets/images/person.png',
  './assets/images/photo1.jpg',
  './assets/images/photo2.jpg',
  './assets/images/photo3.jpg',
  './assets/images/photo4.jpg',
  './assets/images/icons/icon-192.png',
  './assets/images/icons/icon-512.png',
  './assets/images/balloons/b1.png',
  './assets/images/balloons/b2.png',
  './assets/images/balloons/b3.png',
  './assets/images/balloons/b4.png',
  './assets/images/balloons/b5.png',
  './assets/images/balloons/b6.png',
  './assets/images/balloons/b7.png',
  './assets/images/balloons/b8.png',
  './assets/images/bulbs/bulb.png',
  './assets/images/bulbs/bulb_blue.png',
  './assets/images/bulbs/bulb_green.png',
  './assets/images/bulbs/bulb_orange.png',
  './assets/images/bulbs/bulb_pink.png',
  './assets/images/bulbs/bulb_red.png',
  './assets/images/bulbs/bulb_yellow.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET' || request.headers.get('range')) {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache);
        });
        return networkResponse;
      });
    })
  );
});
