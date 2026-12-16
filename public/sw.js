// Service worker mínimo do Leal Açaí.
// Guarda uma cópia dos arquivos do app para ele abrir mesmo sem internet.
// Quando trocar fotos ou ícones, aumente o número da versão abaixo (v1 -> v2).
const VERSAO = "leal-acai-v1";
const ARQUIVOS_BASE = [
  "/",
  "/favicon.svg",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

// Instalação: guarda os arquivos básicos.
self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(VERSAO).then((cache) => cache.addAll(ARQUIVOS_BASE)),
  );
  self.skipWaiting();
});

// Ativação: apaga caches de versões antigas.
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) =>
        Promise.all(
          nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Busca: só cuida de pedidos GET do próprio site (ViaCEP, fontes etc. passam direto).
self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  const url = new URL(pedido.url);
  if (pedido.method !== "GET" || url.origin !== self.location.origin) return;

  // Páginas: tenta a internet primeiro; sem internet, usa a cópia da página inicial.
  if (pedido.mode === "navigate") {
    evento.respondWith(
      fetch(pedido)
        .then((resposta) => {
          const copia = resposta.clone();
          caches.open(VERSAO).then((cache) => cache.put("/", copia));
          return resposta;
        })
        .catch(() => caches.match("/")),
    );
    return;
  }

  // Demais arquivos (código, fotos, ícones): usa a cópia guardada e, se não tiver, busca.
  evento.respondWith(
    caches.match(pedido).then(
      (guardado) =>
        guardado ||
        fetch(pedido).then((resposta) => {
          if (resposta.ok) {
            const copia = resposta.clone();
            caches.open(VERSAO).then((cache) => cache.put(pedido, copia));
          }
          return resposta;
        }),
    ),
  );
});
