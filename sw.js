/* Lập Biên bản Hiện trường – lưu đệm để mở được khi mất sóng.
   Mỗi lần cập nhật index.html, tăng PHIEN_BAN để máy người dùng tải bản mới. */
const PHIEN_BAN = "bbht-3.0.3";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
const PHU = ["html2canvas.min.js"];   // bộ tạo PDF: thiếu file này cũng không được làm hỏng việc cài bản mới
self.addEventListener("install", e => { e.waitUntil(caches.open(PHIEN_BAN).then(c => c.addAll(FILES).then(() => Promise.all(PHU.map(f => c.add(f).catch(() => 0)))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== PHIEN_BAN).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // gọi AI đi thẳng, không lưu đệm
  // Ưu tiên mạng để luôn có bản mới; mất sóng thì dùng bản đã lưu
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(PHIEN_BAN).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
