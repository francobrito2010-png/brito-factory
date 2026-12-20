/* Oferta de fin de año: ventana grande en el centro que aparece al bajar un poco, en el idioma activo.
   Se cierra con la ✕, tocando fuera o con Esc, y no vuelve a salir en esa visita. Al tocar la imagen lleva a Contacto.
   Deja de salir sola en FIN. */
(() => {
  "use strict";
  const FIN = new Date("2027-01-01T00:00:00");
  if (Date.now() >= FIN) return;
  try { if (sessionStorage.getItem("bf-promo50-cerrada")) return; } catch (_) {}
  const IMG = { pt: "promo-50-fim-de-ano-pt", es: "promo-50-fin-de-ano-es", en: "promo-50-year-end-en" };
  const TXT = {
    pt: ["Oferta de fim de ano: -50% no teu site profissional, válida até 31 de dezembro. Quero aproveitar", "Fechar", "Fecha para continuar a ver a página"],
    es: ["Oferta de fin de año: -50% en tu web profesional, válida hasta el 31 de diciembre. Quiero aprovechar", "Cerrar", "Cierra para seguir viendo la página"],
    en: ["Year-end offer: -50% on your professional website, valid until December 31. I want this", "Close", "Close to keep browsing"],
  };
  const idioma = () => { const l = (document.documentElement.lang || "pt").slice(0, 2); return IMG[l] ? l : "pt"; };
  let fondo = null, hecho = false, reloj = 0;

  const pinta = () => {
    if (!fondo) return;
    const l = idioma(), t = TXT[l], img = fondo.querySelector("img");
    img.src = "assets/img/promo/" + IMG[l] + ".webp"; img.alt = t[0];
    fondo.querySelector("a").setAttribute("aria-label", t[0]);
    fondo.querySelector("button").setAttribute("aria-label", t[1]);
    fondo.querySelector(".bf-promo-nota").textContent = t[2];
    fondo.setAttribute("aria-label", t[0]);
  };
  const cierra = () => {
    try { sessionStorage.setItem("bf-promo50-cerrada", "1"); } catch (_) {}
    document.documentElement.classList.remove("bf-promo-abierta");
    removeEventListener("keydown", esc);
    fondo.classList.remove("is-on"); setTimeout(() => fondo && fondo.remove(), 500);
  };
  const esc = (e) => { if (e.key === "Escape") cierra(); };
  const abre = () => {
    hecho = true; removeEventListener("scroll", mira); clearInterval(reloj);
    fondo = document.createElement("div");
    fondo.className = "bf-promo"; fondo.setAttribute("role", "dialog"); fondo.setAttribute("aria-modal", "true");
    fondo.innerHTML = '<div class="bf-promo-caja"><a href="#contacto"><img width="900" height="1125" decoding="async"></a>' +
      '<button type="button">✕</button><p class="bf-promo-nota"></p></div>';
    fondo.addEventListener("click", (e) => { if (e.target === fondo) cierra(); });
    fondo.querySelector("button").addEventListener("click", cierra);
    fondo.querySelector("a").addEventListener("click", (e) => {
      e.preventDefault(); cierra();
      setTimeout(() => { const c = document.getElementById("contacto"); if (c) c.scrollIntoView({ behavior: "smooth" }); }, 80);
    });
    addEventListener("keydown", esc);
    document.body.append(fondo); pinta();
    new MutationObserver(pinta).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    const img = fondo.querySelector("img"), muestra = () => {
      document.documentElement.classList.add("bf-promo-abierta");
      requestAnimationFrame(() => requestAnimationFrame(() => fondo.classList.add("is-on")));
      setTimeout(() => fondo.querySelector("button").focus({ preventScroll: true }), 400);
    };
    if (img.complete) muestra(); else { img.onload = muestra; img.onerror = muestra; }
  };
  // Sale cuando se ha bajado un poco y el aviso de cookies ya no está delante
  const mira = () => {
    if (hecho || document.querySelector(".bf-aviso:not(.fuera)")) return;
    if (scrollY > Math.min(420, innerHeight * .45)) abre();
  };
  const empieza = () => {
    addEventListener("scroll", mira, { passive: true }); reloj = setInterval(mira, 1500); mira();
    // La imagen se descarga al empezar a bajar, no al cargar la página (portada más rápida)
    addEventListener("scroll", () => { const pre = new Image(); pre.src = "assets/img/promo/" + IMG[idioma()] + ".webp"; }, { passive: true, once: true });
  };
  if (window.__bfEntrada) addEventListener("bf-entrada-fin", empieza, { once: true }); else empieza();
})();
