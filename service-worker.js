const ZIVA_CACHE = 'ziva-field-app-v4';
const ZIVA_ASSETS = [
    './',
    './dashboard.php',
    './mobile-app.php',
    './mobile-assessment.php',
    './ai-planner.php',
    './resource-requests.php',
    './reports.php',
    './assets/style.css',
    './assets/app.js',
    './manifest.json'
];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(ZIVA_CACHE).then((cache) => cache.addAll(ZIVA_ASSETS)));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== ZIVA_CACHE).map((key) => caches.delete(key))))
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    event.respondWith(
        fetch(event.request).catch(() => caches.match(event.request).then((cached) => cached || caches.match('./mobile-app.php')))
    );
});
