/* 외식 골목 · 요리 레시피 — 오프라인 앱 셸 캐시 서비스워커 (GitHub Pages: /recipe-alley/) */
/* v6: 🍚 유튜브 한그릇 12선 가게 추가(14곳·219종, 썸네일 12장), vRenderCard 펼침 버그 수정 */
const CACHE_NAME = 'recipe-alley-v6';

/* 배포 폴더에 실제로 존재하는 파일만 정확히 나열합니다. */
const APP_SHELL = [
  './index.html',
  './data.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './village-banner.jpg',
  './finished-dish.jpg',
  './thumb-bakery.jpg',
  './thumb-bbq.jpg',
  './thumb-bibimbap.jpg',
  './thumb-brunch.jpg',
  './thumb-cheese.jpg',
  './thumb-chinese.jpg',
  './thumb-cocktail.jpg',
  './thumb-coffee.jpg',
  './thumb-egg.jpg',
  './thumb-izakaya.jpg',
  './thumb-jokim.jpg',
  './thumb-juice.jpg',
  './thumb-noodle.jpg',
  './thumb-nurungji.jpg',
  './thumb-ob-beef-muguk.jpg',
  './thumb-ob-chadol-sprout.jpg',
  './thumb-ob-curry-udon.jpg',
  './thumb-ob-daepae.jpg',
  './thumb-ob-kimchi-fried.jpg',
  './thumb-ob-magic-egg.jpg',
  './thumb-ob-myeongran-avo.jpg',
  './thumb-ob-soy-egg.jpg',
  './thumb-ob-spam-mayo.jpg',
  './thumb-ob-sundubu-ramen.jpg',
  './thumb-ob-tomato-egg.jpg',
  './thumb-ob-tuna-bibim.jpg',
  './thumb-pasta.jpg',
  './thumb-patjuk.jpg',
  './thumb-pumpkin.jpg',
  './thumb-ramen.jpg',
  './thumb-salad.jpg',
  './thumb-sashimi.jpg',
  './thumb-side.jpg',
  './thumb-soup.jpg',
  './thumb-tea.jpg',
  './thumb-tteok.jpg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        /* HTTP 캐시가 남은 파일로 덮이지 않도록 새 버전 설치는 네트워크에서 다시 받아요 */
        return cache.addAll(APP_SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys.filter(function (key) {
            return key.indexOf('recipe-alley-') === 0 && key !== CACHE_NAME;
          }).map(function (key) { return caches.delete(key); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* 이 앱 폴더(scope) 안의 파일만 다룹니다. */
  var scopePath = new URL(self.registration.scope).pathname;
  if (url.pathname.indexOf(scopePath) !== 0) return;

  /* 화면 이동(HTML)은 네트워크 우선, 오프라인이면 캐시된 index.html로 */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (cache) { cache.put('./index.html', copy); });
          }
          return res;
        })
        .catch(function () {
          return caches.match('./index.html').then(function (cached) {
            return cached || caches.match('./');
          });
        })
    );
    return;
  }

  /* 정적 파일(JS·이미지·manifest·아이콘)은 캐시 우선, 없으면 네트워크에서 받아 캐시에 저장 */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});
