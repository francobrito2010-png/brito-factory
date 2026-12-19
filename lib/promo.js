/* Oferta de fin de año: tarjeta en una esquina que aparece al bajar un poco, en el idioma activo.
   Se cierra con la ✕ (no vuelve a salir en esa visita). Al tocarla lleva a Contacto.
   Para quitarla: cambiar FIN o borrar la línea de promo.js en index.html. */
(() => {
  "use strict";
  const FIN = new Date("2027-01-01T00:00:00"); // deja de salir el 1 de enero de 2027
  if (Date.now() >= FIN) return;
  try { if (sessionStorage.getItem("bf-promo-cerrada")) return; } catch (_) {}
  const IMG = { pt: "promo-fim-de-ano-pt", es: "promo-fin-de-ano-es", en: "promo-year-end-en" };
  const TXT = {
    pt: ["Oferta de fim de ano: -25% no teu site profissional. Pedir orçamento", "Fechar oferta"],
    es: ["Oferta de fin de año: -25% en tu web profesional. Pedir presupuesto", "Cerrar oferta"],
    en: ["Year-end offer: -25% on your professional website. Get a quote", "Close offer"],
  };
  const idioma = () => { const l = (document.documentElement.lang || "pt").slice(0, 2); return IMG[l] ? l : "pt"; };
  let caja = null, puesta = false;

  const pinta = () => {
    if (!caja) return;
    const l = idioma(), a = caja.querySelector("a"), img = caja.querySelector("img"), x = caja.querySelector("button");
    img.src = "assets/img/promo/" + IMG[l] + ".webp"; img.alt = TXT[l][0]; a.setAttribute("aria-label", TXT[l][0]); x.setAttribute("aria-label", TXT[l][1]);
  };
  const cierra = () => {
    try { sessionStorage.setItem("bf-promo-cerrada", "1"); } catch (_) {}
    caja.classList.remove("is-on"); setTimeout(() => caja && caja.remove(), 500);
    removeEventListener("scroll", mira);
  };
  const crea = () => {
    caja = document.createElement("aside");
    caja.className = "bf-promo"; caja.setAttribute("role", "complementary");
    caja.innerHTML = '<a href="#contacto"><img width="720" height="900" decoding="async"></a><button type="button">✕</button>';
    caja.querySelector("a").addEventListener("click", () => { caja.classList.remove("is-on"); setTimeout(() => caja.classList.add("is-on"), 2500); });
    caja.querySelector("button").addEventListener("click", cierra);
    document.body.append(caja); pinta();
    new MutationObserver(pinta).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  };
  // Sale cuando se ha bajado un poco y no está el aviso de cookies delante; se esconde al llegar a Contacto
  const mira = () => {
    if (document.querySelector(".bf-aviso:not(.fuera)")) return;
    const c = document.getElementById("contacto"), enContacto = c && c.getBoundingClientRect().top < innerHeight * .6;
    const quiere = scrollY > Math.min(420, innerHeight * .45) && !enContacto;
    if (quiere && !caja) crea();
    if (caja) {
      if (quiere && !puesta) { puesta = true; requestAnimationFrame(() => requestAnimationFrame(() => caja.classList.add("is-on"))); }
      else if (!quiere && puesta) { puesta = false; caja.classList.remove("is-on"); }
    }
  };
  const empieza = () => { addEventListener("scroll", mira, { passive: true }); setInterval(mira, 1500); mira(); };
  if (window.__bfEntrada) addEventListener("bf-entrada-fin", empieza, { once: true }); else empieza();
})();
