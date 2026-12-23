// Service worker PACEY: menampilkan push dan membuka layarnya. Tanpa cache; halaman selalu dari jaringan.
self.addEventListener("push", (event) => {
  const { title = "PACEY", body = "", url = "/notifikasi", silent = false } = event.data?.json() ?? {};
  event.waitUntil(self.registration.showNotification(title, { body, silent, icon: "/icon-192.png", badge: "/icon-192.png", tag: url, data: { url } }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url ?? "/notifikasi", self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (!open) return self.clients.openWindow(target.href);
    await open.focus();
    // navigate() ditolak bila tab belum dikendalikan service worker ini.
    return open.navigate(target.href).catch(() => self.clients.openWindow(target.href));
  })());
});
