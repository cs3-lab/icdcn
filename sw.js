/* ICDCN 2027 service worker.
   Bump CACHE (v1 -> v2) if styles or scripts look out of date after an update. */
const CACHE = 'icdcn2027-v1';
const SCHEDULE = 'program/program-schedule.html';

/* saved on first visit; add or remove files to suit */
const PRECACHE = [
    SCHEDULE,
    'program/keynote.html',
    'program/tutorials.html',
    'program/panel-discussion.html',
    'program/accepted-paper.html',
    'css/style.css',
    'css/pages.css',
    'js/script.js',
    'images/logos/icdcn.png',
    'manifest.webmanifest'
];

self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE)
            .then(c => Promise.allSettled(PRECACHE.map(u => c.add(u))))   // one missing file does not stop the rest
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

const timeout = ms => new Promise((_, reject) => setTimeout(reject, ms));

self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET') return;

    const isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');

    if (isPage) {
        /* pages: network first (so schedule edits appear), saved copy if offline or slower than 3 s */
        const net = fetch(req).then(res => {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
            return res;
        });
        net.catch(() => {});
        e.respondWith(
            Promise.race([net, timeout(3000)]).catch(async () =>
                (await caches.match(req, { ignoreSearch: true })) ||
                (await caches.match(SCHEDULE)) ||
                net)
        );
        return;
    }

    /* everything else (css, js, images, fonts, icons): saved copy first, refreshed in the background */
    e.respondWith(
        caches.match(req).then(cached => {
            const net = fetch(req).then(res => {
                if (res && (res.ok || res.type === 'opaque')) {
                    const copy = res.clone();
                    caches.open(CACHE).then(c => c.put(req, copy));
                }
                return res;
            }).catch(() => cached);
            return cached || net;
        })
    );
});
