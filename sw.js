const CACHE_NAME = 'drone-flight-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png',
  './icon-192.png' // Удалите эту строку, если используете только icon.png
  // Добавьте сюда ваши скрипты, стили и звуки, например:
  // './game.js',
  // './style.css',
  // './drone-sound.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Кэшируем только GET-запросы по http/https (защита от ошибок расширений браузера)
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Сохраняем в кэш только успешные ответы
        if (response && response.status === 200) {
          const resClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone));
        }
        return response;
      })
      .catch(() => {
        // ignoreSearch: true позволяет найти index.html, даже если к URL добавлены ?utm_source=...
        return caches.match(event.request, { ignoreSearch: true });
      })
  );
});
