/* Oferta de fin de año: ventana grande en el centro que aparece al bajar un poco, en el idioma activo.
   Se cierra con la ✕, tocando fuera o con Esc, y no vuelve a salir en esa visita. Al tocar la imagen lleva a Contacto.
   Deja de salir sola en FIN. */
(() => {
  "use strict";
  const FIN = new Date("2027-01-01T00:00:00Z"); // medianoche en Lisboa (en invierno, hora UTC)
  if (Date.now() >= FIN) return;
  document.documentElement.classList.add("promo-on"); // muestra el precio rebajado en Preços (styles.css)
  // Cuenta regresiva: "11d 10:22:05" o, en cajas, días / horas / min / seg
  const RESTA = { pt: ["A oferta termina em", "dias", "horas", "min", "seg", "-50% termina em"],
    es: ["La oferta termina en", "días", "horas", "min", "seg", "-50% termina en"],
    en: ["Offer ends in", "days", "hours", "min", "sec", "-50% ends in"] };
  const partes = () => { const s = Math.max(0, Math.floor((FIN - Date.now()) / 1000));
    return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; };
  const dd = (n) => String(n).padStart(2, "0");
  const lang = () => { const l = (document.documentElement.lang || "pt").slice(0, 2); return RESTA[l] ? l : "pt"; };
  let pastilla = null;
  const tic = () => {
    if (Date.now() >= FIN) { document.querySelectorAll(".bf-reloj, .bf-promo-reloj").forEach(e => e.remove()); return; }
    const [d, h, m, s] = partes(), r = RESTA[lang()];
    document.querySelectorAll(".bf-promo-reloj").forEach(el => {
      el.querySelector("p").textContent = r[0];
      el.querySelectorAll("b").forEach((b, i) => { b.textContent = dd([d, h, m, s][i]); });
      el.querySelectorAll("small").forEach((x, i) => { x.textContent = r[i + 1]; });
    });
    if (pastilla) pastilla.innerHTML = "<span>" + r[5] + "</span> <b>" + d + "d " + dd(h) + ":" + dd(m) + ":" + dd(s) + "</b>";
  };
  setInterval(tic, 1000);
  const ponPastilla = () => {
    if (pastilla) return;
    pastilla = document.createElement("a"); pastilla.className = "bf-reloj"; pastilla.href = "#contacto";
    document.body.append(pastilla); tic();
    requestAnimationFrame(() => requestAnimationFrame(() => pastilla.classList.add("is-on")));
  };
  try { if (sessionStorage.getItem("bf-promo50-cerrada")) {
    if (window.__bfEntrada) addEventListener("bf-entrada-fin", ponPastilla, { once: true }); else addEventListener("DOMContentLoaded", ponPastilla);
    return; } } catch (_) {}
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
    setTimeout(ponPastilla, 700);
  };
  const esc = (e) => { if (e.key === "Escape") cierra(); };
  const abre = () => {
    hecho = true; removeEventListener("scroll", mira); clearInterval(reloj);
    fondo = document.createElement("div");
    fondo.className = "bf-promo"; fondo.setAttribute("role", "dialog"); fondo.setAttribute("aria-modal", "true");
    fondo.innerHTML = '<div class="bf-promo-caja"><div class="bf-promo-reloj" aria-live="off"><p></p><div>' +
      '<span><b>00</b><small></small></span><span><b>00</b><small></small></span><span><b>00</b><small></small></span><span><b>00</b><small></small></span></div></div>' +
      '<a href="#contacto"><img width="900" height="1125" decoding="async"></a>' +
      '<button type="button">✕</button><p class="bf-promo-nota"></p></div>';
    fondo.addEventListener("click", (e) => { if (e.target === fondo) cierra(); });
    fondo.querySelector("button").addEventListener("click", cierra);
    fondo.querySelector("a").addEventListener("click", (e) => {
      e.preventDefault(); cierra();
      setTimeout(() => { const c = document.getElementById("contacto"); if (c) c.scrollIntoView({ behavior: "smooth" }); }, 80);
    });
    addEventListener("keydown", esc);
    document.body.append(fondo); pinta(); tic();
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
