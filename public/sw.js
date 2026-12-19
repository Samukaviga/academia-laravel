const CACHE_STATIC = 'academia-static-v1';
const CACHE_BUILD = 'academia-build-v1';
const CACHE_GIF = 'academia-gif-v1';
const GIF_MAX = 40;
const OFFLINE_URL = '/offline.html';

const PRECACHE = [
    OFFLINE_URL,
    '/manifest.webmanifest',
    '/logo/logo-academia.png',
    '/logo/favicon.png',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/icons/icon-512-maskable.png',
    '/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE_STATIC).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', (event) => {
    const atuais = new Set([CACHE_STATIC, CACHE_BUILD, CACHE_GIF]);

    event.waitUntil(
        caches
            .keys()
            .then((chaves) => Promise.all(chaves.filter((chave) => !atuais.has(chave)).map((chave) => caches.delete(chave))))
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('message', (event) => {
    if (event.data === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

self.addEventListener('push', (event) => {
    let dados = { title: 'FocusFit', body: '', url: '/', tag: 'focusfit' };

    try {
        dados = { ...dados, ...(event.data ? event.data.json() : {}) };
    } catch {
        dados.body = event.data ? event.data.text() : '';
    }

    event.waitUntil(
        self.registration.showNotification(dados.title || 'FocusFit', {
            body: dados.body || '',
            tag: dados.tag || 'focusfit',
            data: { url: dados.url || '/' },
            icon: '/icons/icon-192.png',
            badge: '/icons/icon-192.png',
        }),
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const destino = event.notification.data?.url || '/';

    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
            for (const janela of janelas) {
                if ('focus' in janela) {
                    janela.navigate(destino);
                    return janela.focus();
                }
            }

            return self.clients.openWindow(destino);
        }),
    );
});

self.addEventListener('fetch', (event) => {
    const pedido = event.request;

    if (pedido.method !== 'GET') {
        return;
    }

    const url = new URL(pedido.url);

    if (url.origin !== self.location.origin) {
        return;
    }

    if (pedido.headers.get('X-Inertia') || pedido.mode === 'navigate') {
        event.respondWith(redeOuOffline(pedido));
        return;
    }

    if (url.pathname.startsWith('/storage/assets/gifs/')) {
        event.respondWith(cachePrimeiro(pedido, CACHE_GIF, GIF_MAX));
        return;
    }

    if (url.pathname.startsWith('/build/')) {
        event.respondWith(cachePrimeiro(pedido, CACHE_BUILD));
        return;
    }

    if (
        url.pathname.startsWith('/logo/') ||
        url.pathname.startsWith('/icons/') ||
        url.pathname === OFFLINE_URL ||
        url.pathname === '/manifest.webmanifest'
    ) {
        event.respondWith(cachePrimeiro(pedido, CACHE_STATIC));
    }
});

async function redeOuOffline(pedido) {
    try {
        return await fetch(pedido);
    } catch {
        const offline = await caches.match(OFFLINE_URL);

        return offline ?? Response.error();
    }
}

async function cachePrimeiro(pedido, nomeCache, limite) {
    const cache = await caches.open(nomeCache);
    const emCache = await cache.match(pedido);

    if (emCache) {
        return emCache;
    }

    const resposta = await fetch(pedido);

    if (resposta.ok) {
        await cache.put(pedido, resposta.clone());

        if (limite) {
            await limitarCache(cache, limite);
        }
    }

    return resposta;
}

async function limitarCache(cache, limite) {
    const chaves = await cache.keys();

    if (chaves.length <= limite) {
        return;
    }

    await cache.delete(chaves[0]);
    await limitarCache(cache, limite);
}
