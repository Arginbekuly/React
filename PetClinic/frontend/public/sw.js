importScripts("./precache.js");

const { version, files, apiUrl } = self.PETCLINIC_CACHE;
const scope = new URL(self.registration.scope);
const namespace = "petclinic:" + scope.pathname + ":";
const shellCache = namespace + "shell-" + version;
const directoryCache = namespace + "directory-v1-" + version;
const assets = new Set(files.map(file => new URL(file, scope).href));
const directory = new URL(apiUrl.replace(/\/$/, "") + "/veterinarians", scope);
const shell = new URL("index.html", scope).href;
const offline = new URL("offline.html", scope).href;

self.addEventListener("install", event => {
    event.waitUntil(caches.open(shellCache).then(cache => cache.addAll(
        [...assets].map(url => new Request(url, { cache: "reload" }))
    )));
});

self.addEventListener("activate", event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(
        keys.filter(key => key.startsWith(namespace) && ![shellCache, directoryCache].includes(key))
            .map(key => caches.delete(key))
    )).then(() => self.clients.claim()));
});

async function navigate(request, url) {
    try {
        return await fetch(request, { cache: "no-store" });
    } catch {
        const path = url.pathname.slice(scope.pathname.length);
        const publicRoute = /^(?:|index\.html|about\/?|veterinarians(?:\/\d+)?\/?)$/.test(path);
        const cache = await caches.open(shellCache);
        return (publicRoute ? await cache.match(shell) : null) || await cache.match(offline);
    }
}

async function readDirectory(request) {
    const cache = await caches.open(directoryCache);
    let response;
    try {
        response = await fetch(request, { cache: "no-cache" });
        if (response.ok && response.headers.get("Content-Type")?.includes("application/json")) {
            await cache.put(request, response.clone()).catch(() => {});
            const keys = await cache.keys();
            await Promise.all(keys.slice(0, Math.max(0, keys.length - 30)).map(key => cache.delete(key)));
            return response;
        }
        if (response.status < 500) {
            await cache.delete(request);
            return response;
        }
    } catch {
        // A previously visited public directory page can still be shown.
    }
    return await cache.match(request) || response || Response.json(
        { message: "This directory page is unavailable offline. Reconnect and try again." },
        { status: 503 }
    );
}

self.addEventListener("fetch", event => {
    const { request } = event;
    if (request.method !== "GET") return;
    const url = new URL(request.url);
    if (request.credentials === "omit" && url.origin === directory.origin
        && (url.pathname === directory.pathname || (
            url.pathname.startsWith(directory.pathname + "/") && /^\d+$/.test(url.pathname.slice(directory.pathname.length + 1))
        ))) {
        event.respondWith(readDirectory(request));
    } else if (assets.has(url.href) && request.mode !== "navigate") {
        event.respondWith(caches.open(shellCache).then(cache => cache.match(request)).then(hit => hit || fetch(request)));
    } else if (request.mode === "navigate" && url.origin === scope.origin
        && url.pathname.startsWith(scope.pathname) && !url.pathname.slice(scope.pathname.length).startsWith("api/")) {
        event.respondWith(navigate(request, url));
    }
});
