/* App de socios: deja instalar la zona como aplicación. No guarda datos de nadie:
   todo va siempre a internet; sin conexión enseña un aviso sencillo. */
self.addEventListener("install", (e) => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#0F0F0E;color:#ECE7DD;font:16px system-ui;display:grid;place-items:center;height:100vh;margin:0;text-align:center"><p>Sem internet · Sin conexión · Offline<br><br>BF Sócios</p>',
    { headers: { "content-type": "text/html; charset=utf-8" } })));
});
