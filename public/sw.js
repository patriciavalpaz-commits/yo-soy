// Yo Soy sin internet (07 pulido): guarda en el celular lo que ya abrió para leerlo sin conexión.
//  · Páginas de la app: primero la red (siempre lo más nuevo); sin red, la copia guardada o la pantalla "sin internet".
//  · Libros de la Biblia y archivos de la app (con nombre único por versión): se guardan al abrirlos.
//  · Nunca se guarda: el panel, el inicio de sesión, ni ninguna respuesta del servidor (/api).
const VERSION = "yosoy-v1";
const PAGINAS = `${VERSION}-paginas`;
const ARCHIVOS = `${VERSION}-archivos`;
const SIN_CONEXION = "/sin-conexion";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(PAGINAS).then((c) => c.add(SIN_CONEXION)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Al cerrar sesión la app pide borrar las copias (lo de una cuenta no queda para la siguiente).
self.addEventListener("message", (e) => {
  if (e.data === "borrar-copias") e.waitUntil(caches.delete(PAGINAS).then(() => caches.open(PAGINAS)).then((c) => c.add(SIN_CONEXION)));
});

const PRIVADAS = /^\/(admin|auth|entrar|api)(\/|$)/;

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || PRIVADAS.test(url.pathname)) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((r) => {
          if (r.ok && r.type === "basic" && !r.redirected) {
            const copia = r.clone();
            caches.open(PAGINAS).then((c) => c.put(req, copia));
          }
          return r;
        })
        .catch(async () => (await caches.match(req, { ignoreSearch: true })) ?? (await caches.match(SIN_CONEXION)) ?? Response.error()),
    );
    return;
  }

  if (url.pathname.startsWith("/biblia/") || url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/imagenes/")) {
    e.respondWith(
      caches.match(req).then(
        (guardada) =>
          guardada ??
          fetch(req).then((r) => {
            if (r.ok) {
              const copia = r.clone();
              caches.open(ARCHIVOS).then((c) => c.put(req, copia));
            }
            return r;
          }),
      ),
    );
  }
});
