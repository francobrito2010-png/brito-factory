/* Página «pedir»: el negocio deja sus datos desde el enlace de un vendedor (?ref=código).
   El servicio lo apunta como cliente de ese vendedor. */
(() => {
  "use strict";
  const API = "https://brito-factory-socios.francobrito2010.workers.dev", T = window.BF_SOCIOS_TXT;
  const ref = (new URLSearchParams(location.search).get("ref") || "").toLowerCase().slice(0, 40);
  let lang = (() => { try { const l = localStorage.getItem("bf-idioma"); if (T[l]) return l; } catch (_) {} const n = (navigator.language || "").slice(0, 2); return T[n] ? n : "pt"; })();
  const t = (k) => T[lang][k] ?? T.pt[k] ?? k;
  const pinta = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  };
  document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => { lang = b.dataset.lang; try { localStorage.setItem("bf-idioma", lang); } catch (_) {} pinta(); }));
  pinta();
  // Cuenta la visita para el socio (sin datos de la persona)
  if (ref) fetch(API + "/visita", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref }) }).catch(() => {});
  // Algunas webs de Franco: primero las de clientes reales, luego las muestras (máx. 4)
  const caja = document.querySelector("[data-muestras]"), works = ((window.__BRAND__ || {}).works || []).filter(w => w.url);
  if (caja) caja.innerHTML = works.filter(w => w.status === "entregado").concat(works.filter(w => w.status !== "entregado")).slice(0, 4)
    .map(w => '<a class="sc-muestra" href="' + w.url + '" target="_blank" rel="noopener"><img src="../' + w.image + '" alt="" loading="lazy" decoding="async"><div><b>' +
      w.title.replace(/[&<>"]/g, "") + "</b><span>↗</span></div></a>").join("");
  const f = document.querySelector("[data-pedir]"), msg = f.querySelector(".sc-msg"), btn = f.querySelector("button");
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (!d.negocio.trim() || d.telefono.replace(/\D/g, "").length < 9) { msg.className = "sc-msg bad"; msg.textContent = t("negocio") + " · " + t("tel_negocio") + " ✗"; return; }
    btn.disabled = true; msg.className = "sc-msg"; msg.textContent = "";
    try {
      const r = await fetch(API + "/interesado", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...d, ref }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "general");
      f.innerHTML = '<p class="sc-msg ok" style="font-size:1.1rem">' + t("p_gracias") + "</p>";
    } catch (err) {
      msg.className = "sc-msg bad";
      msg.innerHTML = "";
      msg.textContent = err.message === "ref" ? t("p_ref_mal") : err.message === "intentos" ? t("err_intentos") : t("err_general");
      btn.disabled = false;
    }
  });
})();
