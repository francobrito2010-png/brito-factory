// Genera las páginas por tipo de negocio (SEO local) a partir de textos/nichos.json.
// Uso: node herramientas/generar-nichos.mjs   (desde la carpeta del proyecto)
import fs from "node:fs";

const WA = "351911185716";
const TRAB = {
  "blive": { img: "/assets/img/blive-web-portada.webp", url: "https://blive-lounge-bar.bliveloungebar-web.workers.dev" },
  "shisha-store": { img: "/assets/img/shisha-portada.webp", url: "https://shishastoreamadora.pt/" },
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const { paginas } = JSON.parse(fs.readFileSync("textos/nichos.json", "utf8"));
const enlaces = [
  ["sites-para-restaurantes", "Restaurantes e bares"],
  ["sites-para-lojas", "Lojas"],
  ["sites-para-negocios-locais", "Negócios locais"],
];

for (const p of paginas) {
  const url = "https://britofactory.com/" + p.slug + "/";
  const wa = "https://wa.me/" + WA + "?text=" + encodeURIComponent("Olá Franco, vi a página " + p.h1.split(" em ")[0].toLowerCase() + " e quero uma amostra grátis para o meu negócio: ");
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", name: p.h1, areaServed: "Lisboa", serviceType: "Web design",
        provider: { "@type": "ProfessionalService", name: "Brito Factory", url: "https://britofactory.com/", founder: "Franco Brito", address: { "@type": "PostalAddress", addressLocality: "Lisboa", addressCountry: "PT" } } },
      { "@type": "FAQPage", mainEntity: p.faq.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
  const html = `<!DOCTYPE html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.description)}">
  <meta name="theme-color" content="#0F0F0E">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="https://britofactory.com/assets/og.jpg">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/archivo-normal-latin-3.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/fonts/fuentes.css?v=1">
  <link rel="stylesheet" href="/lib/nicho.css?v=2">
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
  <header class="ni-top">
    <a class="ni-logo" href="/"><span>BF</span> Brito Factory</a>
    <a class="ni-btn ni-btn-s" href="${wa}" target="_blank" rel="noopener">Pedir amostra grátis</a>
  </header>
  <main>
    <section class="ni-hero">
      <p class="ni-eyebrow">Web design em Lisboa · Franco Brito</p>
      <h1>${esc(p.h1)}</h1>
      <p class="ni-intro">${esc(p.intro)}</p>
      <div class="ni-cta">
        <a class="ni-btn" href="${wa}" target="_blank" rel="noopener">Pedir amostra grátis no WhatsApp</a>
        <a class="ni-link" href="/#obra">Ver todos os trabalhos →</a>
      </div>
    </section>
    <section class="ni-sec">
      <h2>O que o teu site faz por ti</h2>
      <div class="ni-grid">${p.beneficios.map(b => `
        <article class="ni-card"><h3>${esc(b.titulo)}</h3><p>${esc(b.texto)}</p></article>`).join("")}
      </div>
    </section>
    <section class="ni-sec ni-dos">
      <div><h2>O que inclui</h2><ul class="ni-lista">${p.inclui.map(i => `<li>${esc(i)}</li>`).join("")}</ul></div>
      <div><h2>Como funciona</h2><ol class="ni-pasos"><li><b>Falamos</b> pelo WhatsApp sobre o teu negócio.</li><li><b>Amostra grátis</b>: vês uma primeira versão feita para ti.</li><li><b>Só avanças se gostares</b> e publico o site.</li></ol></div>
    </section>
    <section class="ni-sec">
      <h2>Trabalhos reais</h2>
      <div class="ni-trab">${p.trabalhos.filter(t => TRAB[t.slug]).map(t => `
        <a class="ni-obra" href="${TRAB[t.slug].url}" target="_blank" rel="noopener">
          <img src="${TRAB[t.slug].img}" alt="Site ${esc(t.nombre)}" width="800" height="500" loading="lazy" decoding="async">
          <span><b>${esc(t.nombre)} ↗</b>${esc(t.frase)}</span>
        </a>`).join("")}
      </div>
    </section>
    <section class="ni-sec">
      <h2>Perguntas frequentes</h2>${p.faq.map(f => `
      <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}
    </section>
    <section class="ni-fim">
      <p>${esc(p.cta)}</p>
      <a class="ni-btn" href="${wa}" target="_blank" rel="noopener">Falar com o Franco</a>
    </section>
  </main>
  <footer class="ni-pie">
    <nav aria-label="Outros tipos de negócio">${enlaces.filter(e => e[0] !== p.slug).map(e => `<a href="/${e[0]}/">Sites para ${e[1].toLowerCase()}</a>`).join("")}</nav>
    <span>© 2026 Brito Factory · <a href="/">Portefólio</a> · <a href="/privacidad.html">Privacidade</a></span>
  </footer>
</body>
</html>
`;
  fs.mkdirSync(p.slug, { recursive: true });
  fs.writeFileSync(p.slug + "/index.html", html);
  console.log("ok", p.slug);
}

// Sitemap y robots
const hoy = new Date().toISOString().slice(0, 10);
const urls = ["", ...enlaces.map(e => e[0] + "/"), "pack-entrada/", "qr/", "socios/"];
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>https://britofactory.com/${u}</loc><lastmod>${hoy}</lastmod></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync("robots.txt", `User-agent: *
Disallow: /pedir/
Disallow: /demo-fabrica/

Sitemap: https://britofactory.com/sitemap.xml
`);
console.log("ok sitemap + robots");
