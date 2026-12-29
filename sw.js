// RYNOX: jaldi khulna + notifications
const CACHE = "rynox-v4";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
  await clients.claim();
})()));

const keep = async (request, response) => {
  if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
  return response;
};

self.addEventListener("fetch", e => {
  const { request } = e;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // library files ka version pakka hota hai, ek baar download kaafi
  if (url.href.startsWith("https://www.gstatic.com/firebasejs/") || url.href.startsWith("https://cdn.jsdelivr.net/npm/")) {
    e.respondWith(caches.match(request).then(hit => hit || fetch(request).then(r => keep(request, r))));
  } else if (url.origin === location.origin) {
    // pehle net se (naya update turant mile), net dheema ho to saved copy
    e.respondWith((async () => {
      const saved = await caches.match(request, { ignoreSearch: request.mode === "navigate" });
      const fresh = fetch(request, { cache: "no-cache" }).then(r => keep(request, r));
      if (!saved) return fresh;
      fresh.catch(() => {});
      const late = new Promise(done => setTimeout(done, 2500, saved));
      return Promise.race([fresh.then(r => r.ok ? r : saved, () => saved), late]);
    })());
  }
});

self.addEventListener("push", e => e.waitUntil((async () => {
  const open = await clients.matchAll({ type: "window", includeUncontrolled: true });
  if (open.some(w => w.focused && w.url.startsWith(registration.scope))) return; // app saamne hai
  await registration.showNotification("RYNOX 💌", {
    body: "Aapke dost ne kuchh bheja hai", icon: "icon-192.png", tag: "rynox", renotify: true, vibrate: [200, 100, 200]
  });
})()));

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = await clients.matchAll({ type: "window", includeUncontrolled: true });
    const app = open.find(w => w.url.startsWith(registration.scope));
    return app ? app.focus() : clients.openWindow(registration.scope);
  })());
});
