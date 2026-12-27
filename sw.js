// RYNOX notifications
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(clients.claim()));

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
