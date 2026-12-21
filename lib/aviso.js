/* Aviso de cookies: informativo (la web no usa cookies de publicidad ni de rastreo, así que no hace falta pedir permiso).
   Sale una vez, abajo, sin tapar nada; «Entendido» lo guarda en bf-aviso. */
(() => {
  "use strict";
  try { if (localStorage.getItem("bf-aviso")) return; } catch (_) { return; }
  const T = {
    pt: ["Este site não usa cookies de publicidade nem de rastreio. Só guarda no teu navegador as tuas preferências (idioma, cores, som).", "Privacidade", "Entendido"],
    es: ["Esta web no usa cookies de publicidad ni de rastreo. Solo guarda en tu navegador tus preferencias (idioma, colores, sonido).", "Privacidad", "Entendido"],
    en: ["This site uses no advertising or tracking cookies. It only stores your preferences (language, colours, sound) in your browser.", "Privacy", "Got it"],
  };
  // En el teléfono, una línea: así no tapa los botones de la portada (el detalle está en Privacidad)
  const C = { pt: "Sem cookies de publicidade nem rastreio.", es: "Sin cookies de publicidad ni rastreo.", en: "No advertising or tracking cookies." };
  const base = document.currentScript && document.currentScript.dataset.base || "";
  const pon = () => {
    let l = "pt"; try { l = localStorage.getItem("bf-idioma") || document.documentElement.lang || "pt"; } catch (_) {}
    const t = T[l] || T.pt, corto = matchMedia("(max-width: 539px)").matches && C[l in T ? l : "pt"], d = document.createElement("div");
    d.className = "bf-aviso"; d.setAttribute("role", "region"); d.setAttribute("aria-label", t[1]);
    d.innerHTML = '<p></p><a></a><button type="button"></button>';
    d.querySelector("p").textContent = corto || t[0];
    const a = d.querySelector("a"); a.textContent = t[1]; a.href = base + "privacidad.html";
    const b = d.querySelector("button"); b.textContent = t[2];
    b.addEventListener("click", () => { try { localStorage.setItem("bf-aviso", "1"); } catch (_) {} d.classList.add("fuera"); setTimeout(() => d.remove(), 400); });
    const css = document.createElement("style");
    css.textContent = ".bf-aviso{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;width:min(560px,calc(100% - 24px));" +
      "display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .9rem;padding:.8rem 1rem;border-radius:14px;background:rgba(18,18,16,.97);color:#ece7dd;" +
      "border:1px solid rgba(236,231,221,.12);box-shadow:0 12px 40px rgba(0,0,0,.45);font:13px/1.45 Archivo,system-ui,sans-serif;" +
      "animation:bf-aviso-in .5s cubic-bezier(.16,1,.3,1) both;transition:opacity .35s,transform .35s}" +
      ".bf-aviso.fuera{opacity:0;transform:translate(-50%,12px)}.bf-aviso p{margin:0;flex:1 1 260px}.bf-aviso a{color:var(--acc,#c49a5a)}" +
      ".bf-aviso button{background:#ece7dd;color:#141310;border:0;border-radius:99px;padding:.5rem 1rem;font:600 13px Archivo,system-ui,sans-serif;cursor:pointer}" +
      "@media(max-width:539px){.bf-aviso{flex-wrap:nowrap;gap:.7rem;padding:.5rem .5rem .5rem .9rem;font-size:12px;line-height:1.3}.bf-aviso p{flex:1 1 auto}.bf-aviso button{padding:.55rem .9rem;font-size:12px}}" +
      "@keyframes bf-aviso-in{from{opacity:0;transform:translate(-50%,16px)}}";
    document.head.append(css); document.body.append(d);
  };
  // En la portada espera a que termine la entrada del logo
  if (window.__bfEntrada) addEventListener("bf-entrada-fin", () => setTimeout(pon, 1800), { once: true }); else setTimeout(pon, 1500);
})();
