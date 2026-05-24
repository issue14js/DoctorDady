const CACHE_NAME = "doctordady-v1";

// Jo pages/assets offline mein bhi kaam karein
const STATIC_ASSETS = [
  "/",
  "/offline",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

// ── INSTALL: cache static assets ──────────────────────
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// ── ACTIVATE: purana cache delete karo ────────────────
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// ── FETCH: network first, cache fallback ──────────────
self.addEventListener("fetch", (e) => {
  // PDF requests skip karo (dynamic hain)
  if (e.request.url.includes("/report/")) return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        // Response clone karke cache mein store karo
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((cached) => cached || caches.match("/offline"))
      )
  );
});

// ── PUSH NOTIFICATIONS ────────────────────────────────
self.addEventListener("push", (e) => {
  const data = e.data?.json() || {
    title: "Doctor Dady Pathology",
    body: "Aapki report taiyaar hai!",
    icon: "/icons/icon-192.png",
  };

  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon || "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      vibrate: [200, 100, 200],
      data: { url: data.url || "/" },
    })
  );
});

// Notification click → open URL
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data.url));
});