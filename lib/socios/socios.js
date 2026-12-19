/* Zona de socios: portada del programa, entrar/registrarse, panel del vendedor y panel de Franco.
   Habla con el servicio de Cloudflare «brito-factory-socios» (carpeta servicio-vendedores, fuera de git).
   La sesión se guarda en este navegador (bf-socio-token) y dura 30 días. */
(() => {
  "use strict";
  const API = "https://brito-factory-socios.francobrito2010.workers.dev";
  const WA = "351911185716";
  const T = window.BF_SOCIOS_TXT, app = document.getElementById("app");
  const ORDEN = ["recibido", "contactado", "propuesta", "senal", "progreso", "detalles", "terminado", "liberada", "pagada"];
  const TODOS = ["recibido", "contactado", "propuesta", "senal", "progreso", "detalles", "terminado", "pagado", "liberada", "pagada", "rechazado", "cancelado"];
  let lang = (() => { try { const l = localStorage.getItem("bf-idioma"); return T[l] ? l : "pt"; } catch (_) { return "pt"; } })();
  let token = (() => { try { return localStorage.getItem("bf-socio-token") || ""; } catch (_) { return ""; } })();
  let atab = "resumen", vfil = "todos", tab = "clientes", ops = null, datos = null, admin = null, vista = "socio", filtro = "activos", pestana = "registro";

  const t = (k) => T[lang][k] ?? T.pt[k] ?? k;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fecha = (ms) => new Date(ms).toLocaleDateString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "pt-PT", { day: "numeric", month: "short" });
  const guarda = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (_) {} };
  const enlace = (ref) => new URL("../pedir/?ref=" + encodeURIComponent(ref), location.href).href;

  async function api(ruta, cuerpo) {
    const r = await fetch(API + ruta, { method: cuerpo ? "POST" : "GET", headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    let j = {}; try { j = await r.json(); } catch (_) {}
    if (r.status === 401 && j.error === "sesion") { token = ""; guarda("bf-socio-token", ""); }
    if (r.status === 401 && j.error === "pin") { pantallaPin(); throw new Error("pin"); } // sesión cerrada con PIN: pedirlo
    if (!r.ok) throw new Error(j.error || "general");
    return j;
  }

  /* ---------- app instalable + PIN ---------- */
  let aviso = null, pinEnCurso = false; // aviso = evento del navegador para instalar la app
  const enApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); aviso = e; reApp(); });
  addEventListener("appinstalled", () => { aviso = null; reApp(); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/socios/sw.js", { scope: "/socios/" }).catch(() => {});

  function tarjetaApp() {
    const yo = datos.yo, pinPend = !yo.admin && !yo.pin;
    if (enApp && !pinPend) return "";
    return '<div class="sc-card sc-app" data-appcard><h2>' + esc(t("app_titulo")) + '</h2><p class="sc-help">' + esc(t("app_texto")) + "</p>" +
      (enApp ? "" : aviso ? '<button class="btn acc small" type="button" data-instalar>' + esc(t("instalar")) + "</button>" :
        '<p class="sc-help sc-app-ayuda">' + esc(t(esIOS ? "ios_ayuda" : "otro_ayuda")) + "</p>") +
      (pinPend ? '<form data-form="pin" class="sc-pinform" novalidate>' +
        "<label>" + esc(t("pin")) + '<input name="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off"></label>' +
        "<label>" + esc(t("pin_repetir")) + '<input name="pin2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off"></label>' +
        '<button class="btn small" type="submit">' + esc(t("pin_crear")) + '</button><p class="sc-help">' + esc(t("pin_texto")) + '</p><p class="sc-msg" role="status" aria-live="polite"></p></form>' : "") +
      "</div>";
  }
  function reApp() {
    const c = app.querySelector("[data-appcard]"); if (!c || !datos) return;
    const h = tarjetaApp(); if (h) c.outerHTML = h; else c.remove(); atarApp();
  }
  function atarApp() {
    const c = app.querySelector("[data-appcard]"); if (!c) return;
    c.querySelector("[data-instalar]")?.addEventListener("click", async () => {
      const a = aviso; if (!a) return; a.prompt(); try { await a.userChoice; } catch (_) {} aviso = null; reApp();
    });
    const f = c.querySelector('[data-form="pin"]'); if (!f) return;
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = f.querySelector(".sc-msg"), a = f.pin.value, b = f.pin2.value, mal = (k) => { msg.className = "sc-msg bad"; msg.textContent = t(k); };
      if (!/^\d{4,6}$/.test(a)) return mal("err_pin_formato");
      if (a !== b) return mal("pin_distintos");
      try { await api("/pin/crear", { pin: a }); guarda("bf-socio-pin-len", String(a.length)); datos.yo.pin = true; panelSocio(); }
      catch (err) { msg.className = "sc-msg bad"; msg.textContent = error(err); }
    });
  }
  // Teclado del PIN: aparece al abrir la app (o tras 30 min sin usarla) si este dispositivo tiene PIN
  function pantallaPin(aviso1) {
    const largo = Number((() => { try { return localStorage.getItem("bf-socio-pin-len"); } catch (_) { return 0; } })()) || 0;
    let v = "";
    app.innerHTML = '<section class="sc-pin"><b class="sc-pin-logo">BF</b><h1>' + esc(t("pin_titulo")) + '</h1><div class="sc-pin-puntos" data-puntos aria-hidden="true"></div>' +
      '<p class="sc-msg bad" data-pinmsg role="status" aria-live="polite">' + esc(aviso1 || "") + '</p><div class="sc-teclado">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => '<button type="button" data-n="' + n + '">' + n + "</button>").join("") +
      '<button type="button" data-borrar aria-label="' + esc(t("borrar")) + '">⌫</button><button type="button" data-n="0">0</button><button type="button" data-ok aria-label="OK">→</button></div>' +
      '<button type="button" class="sc-pin-clave" data-usaclave>' + esc(t("pin_usar_clave")) + "</button></section>";
    const puntos = app.querySelector("[data-puntos]"), msg = app.querySelector("[data-pinmsg]");
    const dibuja = () => { puntos.innerHTML = Array.from({ length: Math.max(largo || 4, v.length) }, (_, i) => "<i" + (i < v.length ? ' class="on"' : "") + "></i>").join(""); };
    const envia = async () => {
      if (v.length < 4 || pinEnCurso) return;
      pinEnCurso = true;
      try {
        const r = await api("/pin/abrir", { pin: v });
        if (r.ok) { pinEnCurso = false; return carga(); }
        v = ""; dibuja(); msg.textContent = t("pin_mal").replace("{n}", r.quedan);
      } catch (err) {
        if (!token) { datos = null; pestana = "entrar"; portada(); } else { v = ""; dibuja(); msg.textContent = error(err); }
      }
      pinEnCurso = false;
    };
    const pulsa = (n) => { if (v.length >= 6) return; v += n; msg.textContent = ""; dibuja(); if (largo && v.length === largo) envia(); };
    app.querySelectorAll("[data-n]").forEach(b => b.addEventListener("click", () => pulsa(b.dataset.n)));
    app.querySelector("[data-borrar]").addEventListener("click", () => { v = v.slice(0, -1); dibuja(); });
    app.querySelector("[data-ok]").addEventListener("click", envia);
    app.querySelector("[data-usaclave]").addEventListener("click", async () => {
      try { await api("/salir", {}); } catch (_) {} token = ""; guarda("bf-socio-token", ""); guarda("bf-socio-pin-len", ""); datos = null; pestana = "entrar"; portada();
    });
    dibuja();
  }
  // Teclado físico (ordenador): números, borrar e Intro en la pantalla del PIN
  document.addEventListener("keydown", (e) => {
    if (!app.querySelector(".sc-pin")) return;
    const k = e.key, b = /^\d$/.test(k) ? app.querySelector('[data-n="' + k + '"]') : k === "Backspace" ? app.querySelector("[data-borrar]") : k === "Enter" ? app.querySelector("[data-ok]") : null;
    if (b) { e.preventDefault(); b.click(); }
  });

  const marca = (tipo, detalle) => { api("/actividad", { tipo, detalle }).catch(() => {}); }; // envíos y copias, para el panel de Franco
  const error = (e) => { const k = "err_" + e.message; return T[lang][k] ? t(k) : t("err_general"); };

  /* ---------- idioma ---------- */
  function pintaIdioma() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); });
  }
  document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => { lang = b.dataset.lang; guarda("bf-idioma", lang); pintaIdioma(); pinta(); }));

  /* ---------- portada + entrar ---------- */
  function portada() {
    const titulo = esc(t("titulo")).replace(/150\s?€/, "<em>150 €</em>");
    app.innerHTML =
      '<p class="sc-eyebrow">' + esc(t("programa")) + "</p><h1>" + titulo + '</h1><p class="sc-sub">' + esc(t("sub")) + "</p>" +
      '<ol class="sc-pasos">' + t("pasos").map(p => "<li><b>" + esc(p.t) + "</b><span>" + esc(p.d) + "</span></li>").join("") + "</ol>" +
      '<div class="sc-grid dos"><div class="sc-card" id="acceso">' +
        '<div class="sc-tabs" role="tablist"><button type="button" role="tab" data-tab="registro" aria-selected="' + (pestana === "registro") + '">' + esc(t("cta_registro")) + "</button>" +
        '<button type="button" role="tab" data-tab="entrar" aria-selected="' + (pestana === "entrar") + '">' + esc(t("cta_entrar")) + "</button></div>" +
        (pestana === "registro" ?
          '<form data-form="registro" novalidate>' +
          campo("nombre", "nombre", "text", "name", true) + campo("email", "email", "email", "email", true) +
          campo("telefono", "telefono", "tel", "tel", false) + campo("como_cobrar", "cobro", "text", "off", false) +
          campo("contrasena", "contrasena", "password", "new-password", true, t("contrasena_ayuda")) +
          campo("confirmar", "contrasena2", "password", "new-password", true) +
          '<label class="sc-check"><input type="checkbox" name="acepto"> <span>' + esc(t("acepto")).replace(/(condi\w+|conditions|condições)/i, '<a href="#condiciones">$1</a>') + "</span></label>" +
          '<input class="sc-trampa" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<button class="btn acc" type="submit">' + esc(t("crear_cuenta")) + '</button><p class="sc-msg" role="status" aria-live="polite"></p></form>'
          :
          '<form data-form="entrar" novalidate>' + campo("email", "email", "email", "email", true) + campo("contrasena", "contrasena", "password", "current-password", true) +
          '<button class="btn acc" type="submit">' + esc(t("entrar")) + '</button><p class="sc-msg" role="status" aria-live="polite"></p>' +
          '<p class="sc-help"><a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">' + esc(t("olvide")) + "</a></p></form>") +
      '</div><div><h2>FAQ</h2>' + t("faq").map(f => "<details><summary>" + esc(f.q) + "</summary><p>" + esc(f.a) + "</p></details>").join("") + "</div></div>" +
      condiciones();
    app.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => { pestana = b.dataset.tab; portada(); app.querySelector("#acceso input")?.focus(); }));
    const f = app.querySelector("form");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = f.querySelector(".sc-msg"), btn = f.querySelector("button[type=submit]"), d = Object.fromEntries(new FormData(f));
      d.acepto = !!f.acepto?.checked;
      if (pestana === "registro" && !d.acepto) { msg.className = "sc-msg bad"; msg.textContent = t("err_condiciones"); return; }
      if (pestana === "registro" && (d.contrasena || "").length < 8) { msg.className = "sc-msg bad"; msg.textContent = t("err_corta"); return; }
      if (pestana === "registro" && distintas(d)) { msg.className = "sc-msg bad"; msg.textContent = t("err_distintas"); return; }
      delete d.contrasena2;
      btn.disabled = true; msg.className = "sc-msg"; msg.textContent = "";
      try {
        const r = await api(pestana === "registro" ? "/registro" : "/entrar", d);
        token = r.token; guarda("bf-socio-token", token); await carga();
        scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) { msg.className = "sc-msg bad"; msg.textContent = error(err); btn.disabled = false; }
    });
  }
  function campo(et, nombre, tipo, auto, req, ayuda) {
    const input = '<input name="' + nombre + '" type="' + tipo + '" autocomplete="' + auto + '"' + (req ? " required" : "") + (tipo === "password" ? ' minlength="8"' : "") + ">";
    return "<label>" + esc(t(et)) + (tipo === "password" ? '<span class="sc-pass">' + input + ojo() + "</span>" : input) +
      (ayuda ? '<span class="sc-help">' + esc(ayuda) + "</span>" : "") + "</label>";
  }
  // Ojito: enseña u oculta lo escrito en la contraseña de al lado
  const ojo = () => '<button type="button" class="sc-ojo" data-ojo aria-label="' + esc(t("ver")) + '" aria-pressed="false">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="sc-ojo-x" d="M4 4l16 16"/></svg></button>';
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-marca]"); if (a) marca(a.dataset.marca, "whatsapp"); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ojo]"); if (!b) return;
    const i = b.parentElement.querySelector("input"), ver = i.type === "password";
    i.type = ver ? "text" : "password"; b.setAttribute("aria-pressed", String(ver)); b.setAttribute("aria-label", t(ver ? "ocultar" : "ver"));
  });
  // Las dos contraseñas tienen que ser iguales (registro y cambio en «mi perfil»)
  const distintas = (d) => d.contrasena2 !== undefined && d.contrasena !== d.contrasena2;
  const condiciones = () => '<section class="sc-card sc-cond" id="condiciones" style="margin-top:2rem"><h2>' + esc(t("cond_titulo")) + "</h2>" +
    t("cond").map(c => "<h3>" + esc(c.t) + "</h3><p>" + esc(c.d) + "</p>").join("") + '<p class="sc-help" style="margin-top:1rem">' + esc(t("cond_nota")) + "</p></section>";

  /* ---------- panel del vendedor ---------- */
  function paso(e) { const i = ORDEN.indexOf(e === "pagado" ? "liberada" : e); return i < 0 ? 0 : (i + 1) / ORDEN.length; }
  function tarjeta(c) {
    const e = T[lang].estados[c.estado] || { t: c.estado, d: "" }, cerrado = c.estado === "rechazado" || c.estado === "cancelado";
    return '<article class="sc-cli"><div class="sc-cli-top"><div><h3>' + esc(c.negocio) + "</h3><small>" + esc([c.contacto, c.ciudad].filter(Boolean).join(" · ")) +
      '</small></div><span class="sc-badge" data-e="' + esc(c.estado) + '">' + esc(e.t) + "</span></div>" +
      (cerrado ? "" : '<div class="sc-bar" aria-hidden="true"><i style="width:' + Math.round(paso(c.estado) * 100) + '%"></i></div>') +
      '<p class="sc-desc">' + esc(e.d) + " · " + esc(t("comision")) + ": <b>" + c.comision + " €</b></p>" +
      "<details><summary>" + esc(t("historial")) + '</summary><ul class="sc-hist">' +
      c.eventos.slice().reverse().map(v => "<li><time>" + fecha(v.creado) + "</time><span>" + esc((T[lang].estados[v.estado] || {}).t || v.estado) +
        (v.nota ? "<em>" + esc(v.nota) + "</em>" : "") + "</span></li>").join("") + "</ul></details></article>";
  }
  /* ---------- pestaña Oportunidades: negocios sin web; quien la coge, la llama ---------- */
  const telLink = (tel) => tel.replace(/[^\d+]/g, "");
  const enlacesOp = (o) => [o.maps && '<a target="_blank" rel="noopener" href="' + esc(o.maps) + '">' + esc(t("op_ver_mapa")) + "</a>",
    o.instagram && '<a target="_blank" rel="noopener" href="' + esc(o.instagram) + '">Instagram</a>'].filter(Boolean).join(" · ");
  async function pintaOportunidades(aviso) {
    const caja = app.querySelector("[data-tabc]");
    try { ops = await api("/oportunidades"); } catch (err) { caja.innerHTML = '<p class="sc-msg bad">' + esc(error(err)) + "</p>"; return; }
    caja.innerHTML = '<h2>' + esc(t("op_titulo")) + '</h2><p class="sc-sub">' + esc(t("op_intro")) + "</p>" +
      (aviso ? '<p class="sc-msg ' + aviso[0] + '" role="status">' + esc(aviso[1]) + "</p>" : "") +
      (ops.mias.length ? "<h2>" + esc(t("op_mias")) + "</h2>" + ops.mias.map(o => '<article class="sc-cli"><div class="sc-cli-top"><div><h3>' + esc(o.negocio) + "</h3><small>" +
        esc([o.tipo, o.zona].filter(Boolean).join(" · ")) + '</small></div><span class="sc-badge" data-e="liberada">' + esc((t("op_cogido").match(/^[^.,!]*!?/) || [""])[0]) + "</span></div>" +
        (o.nota ? '<p class="sc-desc">' + esc(o.nota) + "</p>" : "") + (o.direccion ? '<p class="sc-desc">' + esc(o.direccion) + "</p>" : "") +
        '<div class="sc-row" style="margin-top:.7rem">' + (o.telefono ? '<a class="btn small acc" href="tel:' + esc(telLink(o.telefono)) + '">☎ ' + esc(o.telefono) + "</a>" : "") +
        '<span class="sc-desc">' + enlacesOp(o) + "</span></div>" +
        '<p class="sc-help" style="margin-top:.8rem">' + esc(t("res_titulo")) + '</p><div class="sc-adm-fil" style="margin:.4rem 0 0">' +
        ["interesado", "volver", "no_contesta", "no_interesa"].map(r => '<button type="button" data-res="' + r + '" data-op="' + o.id + '" aria-pressed="' + (o.resultado === r) + '">' + esc(t("res_" + r)) + "</button>").join("") +
        "</div></article>").join("") : "") +
      "<h2 style=\"margin-top:1.5rem\">" + esc(t("op_titulo")) + " (" + ops.libres.length + ")</h2>" +
      (ops.libres.length ? '<div class="sc-ops">' + ops.libres.map(o => '<article class="sc-cli"><h3>' + esc(o.negocio) + "</h3><small>" + esc([o.tipo, o.zona].filter(Boolean).join(" · ")) + "</small>" +
        (o.nota ? '<p class="sc-desc">' + esc(o.nota) + "</p>" : "") + '<p class="sc-desc">' + enlacesOp(o) + (enlacesOp(o) ? " · " : "") + esc(t("op_tel_oculto")) + "</p>" +
        '<button class="btn small" type="button" data-coger="' + o.id + '" style="margin-top:.7rem">' + esc(t("op_coger")) + "</button></article>").join("") + "</div>"
        : '<div class="sc-card"><p class="sc-sub" style="margin:0">' + esc(t("op_vacio")) + "</p></div>");
    caja.querySelectorAll("[data-res]").forEach(b => b.addEventListener("click", async () => {
      try { await api("/oportunidades/resultado", { id: +b.dataset.op, resultado: b.dataset.res }); pintaOportunidades(["ok", t("res_ok")]); }
      catch (err) { pintaOportunidades(["bad", error(err)]); }
    }));
    caja.querySelectorAll("[data-coger]").forEach(b => b.addEventListener("click", async () => {
      b.disabled = true;
      try { await api("/oportunidades/coger", { id: +b.dataset.coger }); datos = await api("/yo"); pintaOportunidades(["ok", t("op_cogido")]); }
      catch (err) { pintaOportunidades(["bad", err.message === "limite" ? t("op_limite") : err.message === "ya" ? t("op_ya") : error(err)]); }
    }));
  }

  /* ---------- pestaña Recursos: muestras, mensajes, guía, llamada y objeciones ---------- */
  function pintaRecursos(link) {
    const caja = app.querySelector("[data-tabc]"), works = (window.__BRAND__ || {}).works || [];
    const msgs = t("mensajes"), relleno = (m, muestra) => m.replace(/\{enlace\}/g, link).replace(/\{muestra\}/g, muestra || (works[0] ? works[0].url : ""));
    caja.innerHTML =
      "<h2>" + esc(t("rec_muestras_titulo")) + '</h2><p class="sc-sub">' + esc(t("rec_muestras_intro")) + "</p>" +
      '<div class="sc-muestras">' + works.filter(w => w.url).map(w => '<article class="sc-muestra"><a href="' + esc(w.url) + '" target="_blank" rel="noopener"><img src="../' + esc(w.image) +
        '" alt="" loading="lazy" decoding="async"></a><div><b>' + esc(w.title) + '</b><span class="sc-badge"' + (w.status === "entregado" ? ' data-e="liberada"' : "") + ">" +
        esc(t(w.status === "entregado" ? "real" : "muestra")) + '</span></div><div class="sc-row"><a class="btn small ghost" href="' + esc(w.url) + '" target="_blank" rel="noopener">' + esc(t("abrir")) +
        '</a><a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(w.title + ": " + w.url) + '" data-marca="envio">' + esc(t("enviar_muestra")) + "</a></div></article>").join("") + "</div>" +
      '<div class="sc-grid dos" style="margin-top:2rem"><section class="sc-card"><h2>' + esc(t("rec_msj_titulo")) + '</h2><p class="sc-help">' + esc(t("rec_msj_intro")) + "</p>" +
        '<div class="sc-adm-fil" style="margin-top:.8rem">' + msgs.map((m, i) => '<button type="button" data-msj="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(m.t) + "</button>").join("") + "</div>" +
        '<label>' + esc(t("editar_ayuda")) + '<textarea data-texto rows="7">' + esc(relleno(msgs[0].d)) + "</textarea></label>" +
        '<div class="sc-row" style="margin-top:.7rem"><button class="btn small acc" type="button" data-wa>' + esc(t("enviar_wa")) + '</button><button class="btn small ghost" type="button" data-copiatexto>' + esc(t("copiar_texto")) + "</button></div>" +
      '</section><section class="sc-card"><h2>' + esc(t("rec_guia_titulo")) + '</h2><ol class="sc-guia">' + t("guia").map(g => "<li><b>" + esc(g.t) + "</b><span>" + esc(g.d) + "</span></li>").join("") + "</ol></section></div>" +
      '<div class="sc-grid dos" style="margin-top:1.25rem"><section class="sc-card"><h2>' + esc(t("llamada_titulo")) + '</h2><p class="sc-guion">' + esc(t("llamada")) + "</p>" +
        "<h2 style=\"margin-top:1.5rem\">" + esc(t("nunca_titulo")) + '</h2><ul class="sc-nunca">' + t("nunca").map(n => "<li>" + esc(n) + "</li>").join("") + "</ul></section>" +
      '<section><h2>' + esc(t("obj_titulo")) + "</h2>" + t("objeciones").map(o => "<details><summary>«" + esc(o.q) + "»</summary><p>" + esc(o.a) + "</p></details>").join("") + "</section></div>";
    const area = caja.querySelector("[data-texto]");
    caja.querySelectorAll("[data-msj]").forEach(b => b.addEventListener("click", () => {
      caja.querySelectorAll("[data-msj]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); area.value = relleno(msgs[+b.dataset.msj].d);
    }));
    caja.querySelector("[data-wa]").addEventListener("click", () => marca("envio", "mensaje") || window.open("https://wa.me/?text=" + encodeURIComponent(area.value), "_blank", "noopener"));
    caja.querySelector("[data-copiatexto]").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(area.value); } catch (_) { area.select(); document.execCommand("copy"); }
      e.target.textContent = t("copiado"); setTimeout(() => { e.target.textContent = t("copiar_texto"); }, 1800); marca("copia", "mensaje");
    });
  }

  function panelSocio() {
    const { yo, clientes, totales } = datos, link = enlace(yo.ref), kit = t("kit_mensaje").replace("{enlace}", link);
    app.innerHTML =
      '<div class="sc-row" style="justify-content:space-between;margin-top:1rem"><h1 style="margin:.5rem 0">' + esc(t("hola").replace("{nombre}", yo.nombre.split(" ")[0])) + "</h1>" +
      '<div class="sc-row">' + (yo.admin ? '<button class="btn small acc" type="button" data-ir="admin">Panel de Franco</button>' : "") +
      '<button class="btn small ghost" type="button" data-salir>' + esc(t("salir")) + "</button></div></div>" +
      '<div class="sc-tot"><div><b>' + totales.en_curso + "</b><span>" + esc(t("en_curso")) + "</span></div><div><b>" + totales.pendiente + " €</b><span>" + esc(t("pendiente")) +
      "</span></div><div><b>" + totales.cobrado + " €</b><span>" + esc(t("cobrado")) + "</span></div></div>" + tarjetaApp() +
      '<div class="sc-tabs sc-tabs3" role="tablist">' + ["clientes", "oportunidades", "recursos"].map(k => '<button type="button" role="tab" data-ptab="' + k + '" aria-selected="' + (tab === k) + '">' + esc(t("tab_" + k)) + "</button>").join("") + "</div>" +
      (tab !== "clientes" ? '<div data-tabc><p class="sc-load">' + esc(t("cargando")) + "</p></div>" + condiciones() :
      '<div class="sc-grid dos"><section><h2>' + esc(t("mis_clientes")) + "</h2>" +
        (clientes.length ? clientes.map(tarjeta).join("") : '<div class="sc-card"><p class="sc-sub" style="margin:0">' + esc(t("vacio")) + "</p></div>") +
      '</section><aside class="sc-grid">' +
        '<div class="sc-card"><h2>' + esc(t("tu_enlace")) + '</h2><p class="sc-help">' + esc(t("tu_enlace_ayuda")) + '</p><div class="sc-link">' + esc(link) + "</div>" +
        '<div class="sc-row"><button class="btn small" type="button" data-copiar>' + esc(t("copiar")) + "</button>" +
        '<a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(kit) + '" data-marca="envio">' + esc(t("compartir_wa")) + "</a></div>" +
        "<details><summary>" + esc(t("kit_titulo")) + "</summary><p>" + esc(kit) + "</p></details></div>" +
        '<div class="sc-card"><h2>' + esc(t("registrar")) + '</h2><form data-form="cliente" novalidate>' +
          campo("negocio", "negocio", "text", "organization", true) + campo("contacto", "contacto", "text", "off", false) +
          campo("tel_negocio", "telefono", "tel", "off", true) + campo("email_negocio", "email", "email", "off", false) + campo("ciudad", "ciudad", "text", "off", false) +
          "<label>" + esc(t("nota")) + '<textarea name="nota" maxlength="800"></textarea><span class="sc-help">' + esc(t("nota_ayuda")) + "</span></label>" +
          '<button class="btn acc" type="submit">' + esc(t("enviar")) + '</button><p class="sc-msg" role="status" aria-live="polite"></p></form></div>' +
        '<div class="sc-card"><details style="border:0;padding:0"><summary>' + esc(t("perfil")) + '</summary><form data-form="perfil" style="margin-top:1rem">' +
          '<label>' + esc(t("nombre")) + '<input name="nombre" value="' + esc(yo.nombre) + '" autocomplete="name"></label>' +
          '<label>' + esc(t("telefono")) + '<input name="telefono" type="tel" value="' + esc(yo.telefono) + '" autocomplete="tel"></label>' +
          '<label>' + esc(t("como_cobrar")) + '<input name="cobro" value="' + esc(yo.cobro) + '"></label>' +
          campo("nueva_contrasena", "contrasena", "password", "new-password", false) + campo("confirmar", "contrasena2", "password", "new-password", false) +
          '<button class="btn small" type="submit">' + esc(t("guardar")) + '</button><p class="sc-msg" role="status" aria-live="polite"></p></form>' +
          (yo.pin ? '<p class="sc-help sc-pin-estado">' + esc(t("pin_guardado")) + ' <button type="button" class="btn small ghost" data-quitapin>' + esc(t("pin_quitar")) + "</button></p>" : "") + "</details></div>" +
      "</aside></div>" + condiciones());
    app.querySelector("[data-salir]").addEventListener("click", salir);
    atarApp();
    app.querySelector("[data-quitapin]")?.addEventListener("click", async () => {
      try { await api("/pin/quitar", {}); guarda("bf-socio-pin-len", ""); datos.yo.pin = false; panelSocio(); } catch (_) {}
    });
    app.querySelector("[data-ir]")?.addEventListener("click", () => { vista = "admin"; cargaAdmin(); });
    app.querySelectorAll("[data-ptab]").forEach(b => b.addEventListener("click", () => { tab = b.dataset.ptab; panelSocio(); }));
    if (tab === "oportunidades") return pintaOportunidades();
    if (tab === "recursos") return pintaRecursos(link);
    app.querySelector("[data-copiar]").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(link); } catch (_) { const i = document.createElement("textarea"); i.value = link; document.body.append(i); i.select(); document.execCommand("copy"); i.remove(); }
      e.target.textContent = t("copiado"); setTimeout(() => { e.target.textContent = t("copiar"); }, 1800); marca("copia", "enlace");
    });
    const fc = app.querySelector('[data-form="cliente"]');
    fc.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = fc.querySelector(".sc-msg"), btn = fc.querySelector("button");
      btn.disabled = true; msg.className = "sc-msg"; msg.textContent = "";
      try { await api("/clientes", Object.fromEntries(new FormData(fc))); await carga(); const m = app.querySelector('[data-form="cliente"] .sc-msg'); m.className = "sc-msg ok"; m.textContent = t("enviado"); }
      catch (err) { msg.className = "sc-msg bad"; msg.textContent = err.message === "datos" ? t("tel_negocio") + " / " + t("negocio") + " ✗" : error(err); btn.disabled = false; }
    });
    const fp = app.querySelector('[data-form="perfil"]');
    fp.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = fp.querySelector(".sc-msg"), d = Object.fromEntries(new FormData(fp));
      if (distintas(d)) { msg.className = "sc-msg bad"; msg.textContent = t("err_distintas"); return; }
      delete d.contrasena2; if (!d.contrasena) delete d.contrasena;
      try { await api("/perfil", d); msg.className = "sc-msg ok"; msg.textContent = t("guardado"); fp.contrasena.value = fp.contrasena2.value = ""; } catch (err) { msg.className = "sc-msg bad"; msg.textContent = error(err); }
    });
  }

  /* ---------- panel de Franco (solo en español) ---------- */
  const NOMBRE = (e) => (T.es.estados[e] || {}).t || e;
  function panelAdmin() {
    const lista = admin.clientes.filter(c => filtro === "todos" ? true : filtro === "activos" ? !["rechazado", "cancelado", "pagada"].includes(c.estado) : c.estado === filtro);
    const cuenta = (f) => admin.clientes.filter(c => f === "todos" ? true : f === "activos" ? !["rechazado", "cancelado", "pagada"].includes(c.estado) : c.estado === f).length;
    app.innerHTML =
      '<div class="sc-row sc-adm" style="justify-content:space-between;margin-top:1rem"><h1 style="margin:.5rem 0">Panel de Franco</h1><div class="sc-row">' +
      '<button class="btn small ghost" type="button" data-ir="socio">Mi perfil de socio</button><button class="btn small ghost" type="button" data-recarga>Actualizar</button></div></div>' +
      '<div class="sc-tabs sc-tabs3" role="tablist">' + [["resumen", "Resumen"], ["clientes", "Clientes (" + cuenta("activos") + ")"], ["bolsa", "Bolsa (" + (admin.oportunidades || []).filter(o => o.estado === "libre").length + ")"]]
        .map(([k, n]) => '<button type="button" role="tab" data-atab="' + k + '" aria-selected="' + (atab === k) + '">' + n + "</button>").join("") + "</div>" +
      (atab === "resumen" ? resumenAdmin() : atab === "bolsa" ? bolsaAdmin() : '<div class="sc-adm-fil">' + ["activos", "recibido", "liberada", "todos"].map(f => '<button type="button" data-fil="' + f + '" aria-pressed="' + (filtro === f) + '">' +
        ({ activos: "En marcha", recibido: "Nuevos", liberada: "Comisión por pagar", todos: "Todos" })[f] + " (" + cuenta(f) + ")</button>").join("") + "</div>" +
      '<div class="sc-grid">' + (lista.length ? lista.map(c =>
        '<article class="sc-cli sc-adm"><div class="sc-cli-top"><div><h3>' + esc(c.negocio) + "</h3><small>De <b>" + esc(c.vendedor) + "</b> · " + fecha(c.creado) +
        "</small></div><span class=\"sc-badge\" data-e=\"" + esc(c.estado) + '">' + esc(NOMBRE(c.estado)) + "</span></div>" +
        '<p class="sc-desc">' + esc([c.contacto, c.ciudad, c.email].filter(Boolean).join(" · ")) +
        (c.telefono ? ' · <a target="_blank" rel="noopener" href="https://wa.me/' + esc(c.telefono.replace(/\D/g, "")) + '">' + esc(c.telefono) + "</a>" : "") + "</p>" +
        (c.nota ? '<p class="sc-desc">«' + esc(c.nota) + "»</p>" : "") +
        '<form data-id="' + c.id + '"><label>Estado<select name="estado">' + TODOS.map(e => '<option value="' + e + '"' + (e === c.estado ? " selected" : "") + ">" + esc(NOMBRE(e)) +
          (e === "pagado" ? " (libera la comisión)" : "") + "</option>").join("") + "</select></label>" +
        '<label>Comisión (€)<input name="comision" type="number" min="0" max="5000" value="' + c.comision + '"></label>' +
        '<label class="full">Nota que verá el vendedor<input name="nota" maxlength="500" placeholder="Ej.: ya le envié la muestra"></label>' +
        '<label class="full">Notas solo para ti<textarea name="notas_franco" maxlength="2000">' + esc(c.notas_franco) + "</textarea></label>" +
        '<div class="sc-row full"><button class="btn small acc" type="submit">Guardar</button><p class="sc-msg" role="status"></p></div></form></article>').join("")
        : '<div class="sc-card"><p class="sc-sub" style="margin:0">No hay clientes aquí.</p></div>') + "</div>");
    app.querySelectorAll("[data-atab]").forEach(b => b.addEventListener("click", () => { atab = b.dataset.atab; panelAdmin(); }));
    app.querySelectorAll("[data-vfil]").forEach(b => b.addEventListener("click", () => { vfil = b.dataset.vfil; panelAdmin(); }));
    app.querySelectorAll("[data-liberar]").forEach(b => b.addEventListener("click", async () => {
      if (!confirm("¿Devolver este negocio a la bolsa? El socio lo pierde y otro lo podrá coger.")) return;
      try { await api("/admin/oportunidades/liberar", { id: +b.dataset.liberar }); cargaAdmin(); } catch (err) { alert("No se pudo: " + err.message); }
    }));
    app.querySelectorAll("[data-liberar-todas]").forEach(b => b.addEventListener("click", async () => {
      const ids = b.dataset.liberarTodas.split(",").map(Number);
      if (!confirm("¿Devolver a la bolsa los " + ids.length + " negocios que este socio tiene parados más de 7 días?")) return;
      for (const id of ids) { try { await api("/admin/oportunidades/liberar", { id }); } catch (_) {} }
      cargaAdmin();
    }));
    app.querySelectorAll("[data-bloquear]").forEach(b => b.addEventListener("click", async () => {
      const bloquear = b.dataset.estado !== "1";
      if (!confirm(bloquear ? "¿Pausar a este socio? No podrá entrar hasta que lo actives." : "¿Activar otra vez a este socio?")) return;
      try { await api("/admin/bloquear", { usuario: +b.dataset.bloquear, bloqueado: bloquear }); cargaAdmin(); } catch (err) { alert("No se pudo: " + err.message); }
    }));
    app.querySelector('[data-ir="socio"]').addEventListener("click", () => { vista = "socio"; carga(); });
    app.querySelector("[data-recarga]").addEventListener("click", cargaAdmin);
    app.querySelectorAll("[data-fil]").forEach(b => b.addEventListener("click", () => { filtro = b.dataset.fil; panelAdmin(); }));
    app.querySelectorAll("form[data-id]").forEach(f => f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = f.querySelector(".sc-msg"), d = Object.fromEntries(new FormData(f)); d.id = +f.dataset.id;
      try { await api("/admin/estado", d); msg.className = "sc-msg ok"; msg.textContent = "Guardado"; setTimeout(cargaAdmin, 700); }
      catch (err) { msg.className = "sc-msg bad"; msg.textContent = "No se pudo guardar (" + err.message + ")"; }
    }));
    app.querySelector("[data-subir]")?.addEventListener("click", async () => {
      const area = app.querySelector("[data-lista]"), msg = app.querySelector("[data-subir-msg]");
      let lista; try { lista = JSON.parse(area.value); if (!Array.isArray(lista)) throw 0; } catch (_) { msg.className = "sc-msg bad"; msg.textContent = "Pega una lista en formato JSON: [ {\"negocio\": ..., \"telefono\": ...} ]"; return; }
      try { const r = await api("/admin/oportunidades", { lista }); msg.className = "sc-msg ok"; msg.textContent = r.nuevas + " nuevas, " + r.repetidas + " repetidas (ya estaban)."; area.value = ""; setTimeout(cargaAdmin, 1200); }
      catch (err) { msg.className = "sc-msg bad"; msg.textContent = "No se pudo subir (" + err.message + ")"; }
    });
    app.querySelectorAll("[data-quitar]").forEach(b => b.addEventListener("click", async () => {
      if (!confirm("¿Quitar esta oportunidad de la bolsa?")) return;
      try { await api("/admin/oportunidades/quitar", { id: +b.dataset.quitar }); cargaAdmin(); } catch (err) { alert("No se pudo: " + err.message); }
    }));
    app.querySelectorAll("[data-clave]").forEach(b => b.addEventListener("click", async () => {
      if (!confirm("¿Crear una contraseña nueva para este vendedor? La antigua dejará de funcionar.")) return;
      try { const r = await api("/admin/clave", { usuario: +b.dataset.clave }); prompt("Contraseña temporal. Envíasela por WhatsApp y que la cambie en «Mi perfil»:", r.temporal); }
      catch (err) { alert("No se pudo: " + err.message); }
    }));
  }

  /* ---------- Resumen de jefe: quién trabaja y quién solo coge negocios ---------- */
  const DIA = 864e5;
  const hace = (ms) => { if (!ms) return "nunca"; const m = Math.round((Date.now() - ms) / 6e4); return m < 60 ? "hace " + Math.max(1, m) + " min" : m < 1440 ? "hace " + Math.round(m / 60) + " h" : "hace " + Math.round(m / 1440) + " d"; };
  // Semáforo: parado (coge y no trabaja), flojo, trabajando o sin empezar
  function semaforo(v) {
    const ultima = v.ultima_accion || 0, dias = ultima ? (Date.now() - ultima) / DIA : Infinity;
    if (v.bloqueado) return ["pausado", "Pausado"];
    if (v.viejas > 0 || (v.cogidas > 0 && dias >= 14)) return ["parado", "Coge y no trabaja"];
    if (!ultima && !v.cogidas && !v.clientes) return ["nuevo", "Sin empezar"];
    if (dias <= 7 && v.acciones30 > 0) return ["activo", "Trabajando"];
    return ["flojo", "Flojo"];
  }
  const ACCION = { coger: "cogió", resultado: "contó el resultado de", cliente: "registró a", enlace: "consiguió por su enlace a", envio: "envió un mensaje", copia: "copió su enlace", visita: "recibió una visita en su enlace" };
  function resumenAdmin() {
    const socios = admin.vendedores.filter(v => !v.admin), ops = admin.oportunidades || [], cl = admin.clientes;
    socios.forEach(v => { v.sem = semaforo(v); });
    const n = (k) => socios.filter(v => v.sem[0] === k).length;
    const kpi = [
      [socios.length, "Socios"], [n("activo"), "Trabajando (7 días)"], [n("parado"), "Cogen y no trabajan", n("parado") ? "bad" : ""],
      [ops.filter(o => o.estado === "cogida" && !o.resultado && Date.now() - o.cogida > 7 * DIA).length, "Negocios parados +7 días", "bad"],
      [cl.filter(c => !["recibido", "rechazado", "cancelado", "pagada", "liberada"].includes(c.estado)).length, "Clientes en marcha"],
      [cl.filter(c => ["pagado", "liberada", "pagada"].includes(c.estado)).length, "Ventas cerradas", "ok"],
      [cl.filter(c => c.estado === "liberada").reduce((a, c) => a + c.comision, 0) + " €", "Comisión por pagar"],
    ];
    const orden = { parado: 0, flojo: 1, activo: 2, nuevo: 3, pausado: 4 };
    const lista = socios.filter(v => vfil === "todos" || v.sem[0] === vfil)
      .sort((a, b) => orden[a.sem[0]] - orden[b.sem[0]] || b.cerrados - a.cerrados || b.acciones30 - a.acciones30);
    return '<div class="sc-kpis">' + kpi.map(([v, t, c]) => '<div' + (c && v !== 0 ? ' class="' + c + '"' : "") + "><b>" + esc(v) + "</b><span>" + esc(t) + "</span></div>").join("") + "</div>" +
      '<div class="sc-adm-fil">' + [["todos", "Todos"], ["parado", "Cogen y no trabajan"], ["flojo", "Flojos"], ["activo", "Trabajando"], ["nuevo", "Sin empezar"], ["pausado", "Pausados"]]
        .map(([k, t]) => '<button type="button" data-vfil="' + k + '" aria-pressed="' + (vfil === k) + '">' + t + " (" + (k === "todos" ? socios.length : n(k)) + ")</button>").join("") + "</div>" +
      (lista.length ? lista.map(v => {
        const suyas = ops.filter(o => o.estado === "cogida" && o.usuario === v.id), viejas = suyas.filter(o => !o.resultado && Date.now() - o.cogida > 7 * DIA);
        const susCl = cl.filter(c => c.vendedor_id === v.id);
        return '<article class="sc-cli sc-socio" data-sem="' + v.sem[0] + '"><div class="sc-cli-top"><div><h3>' + esc(v.nombre) + "</h3><small>" + esc(v.email) + (v.telefono ? " · " + esc(v.telefono) : "") +
          " · socio desde " + fecha(v.creado) + '</small></div><span class="sc-sem" data-sem="' + v.sem[0] + '">' + esc(v.sem[1]) + "</span></div>" +
          '<div class="sc-mini">' + [[v.cogidas, "negocios cogidos"], [v.sin_resultado, "sin resultado"], [v.clientes, "clientes"], [v.avanzados, "avanzados"], [v.cerrados, "ventas"],
            [v.visitas30, "visitas a su enlace (30 d)"], [v.envios30, "envíos (30 d)"]].map(([x, t]) => "<span><b>" + x + "</b> " + t + "</span>").join("") + "</div>" +
          '<p class="sc-desc">Última acción: <b>' + hace(v.ultima_accion) + "</b> · último acceso: " + hace(v.ultimo_acceso) + (v.por_pagar ? " · <b>le debes " + v.por_pagar + " €</b>" : "") + (v.cobro ? " (" + esc(v.cobro) + ")" : "") + "</p>" +
          (suyas.length || susCl.length ? "<details><summary>Ver sus negocios (" + suyas.length + " cogidos, " + susCl.length + " clientes)</summary>" +
            (suyas.length ? '<table class="sc-tabla" style="margin-top:.6rem"><tbody>' + suyas.map(o => "<tr><td>" + esc(o.negocio) + "<br><small>" + esc(o.zona) + "</small></td><td>cogido " + hace(o.cogida) + "</td><td>" +
              (o.resultado ? esc(T.es["res_" + o.resultado] || o.resultado) : '<span style="color:var(--bad)">sin resultado</span>') + '</td><td><button class="btn small ghost" type="button" data-liberar="' + o.id + '">Devolver a la bolsa</button></td></tr>').join("") + "</tbody></table>" : "") +
            (susCl.length ? '<p class="sc-desc">Clientes: ' + susCl.map(c => esc(c.negocio) + " (" + esc(NOMBRE(c.estado)) + ")").join(" · ") + "</p>" : "") + "</details>" : "") +
          '<div class="sc-row" style="margin-top:.8rem">' + (viejas.length ? '<button class="btn small acc" type="button" data-liberar-todas="' + viejas.map(o => o.id).join(",") + '">Devolver los ' + viejas.length + " parados</button>" : "") +
            (v.telefono ? '<a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/' + esc(v.telefono.replace(/\D/g, "")) + '">WhatsApp</a>' : "") +
            '<button class="btn small ghost" type="button" data-bloquear="' + v.id + '" data-estado="' + (v.bloqueado ? 1 : 0) + '">' + (v.bloqueado ? "Activar" : "Pausar") + "</button>" +
            '<button class="btn small ghost" type="button" data-clave="' + v.id + '">Nueva contraseña</button></div></article>';
      }).join("") : '<div class="sc-card"><p class="sc-sub" style="margin:0">Nadie en este grupo.</p></div>') +
      '<h2 style="margin-top:2.5rem">Lo último que han hecho</h2><div class="sc-card"><ul class="sc-hist">' +
      ((admin.actividad || []).map(a => "<li><time>" + hace(a.creado) + "</time><span><b>" + esc(a.nombre) + "</b> " + esc(ACCION[a.tipo] || a.tipo) + (a.detalle && !["envio", "copia", "visita"].includes(a.tipo) ? " <b>" + esc(a.detalle) + "</b>" : "") + "</span></li>").join("") ||
        '<li><span>Todavía no hay actividad.</span></li>') + "</ul></div>";
  }

  // Bolsa de oportunidades en el panel de Franco: libres (se pueden quitar), cogidas (quién la tiene) y subir lista nueva
  function bolsaAdmin() {
    const ops = admin.oportunidades || [], libres = ops.filter(o => o.estado === "libre"), cogidas = ops.filter(o => o.estado === "cogida");
    return '<h2 style="margin-top:2.5rem">Bolsa de oportunidades (' + libres.length + " libres, " + cogidas.length + " cogidas)</h2>" +
      '<div class="sc-card"><p class="sc-help">Pega aquí una lista en JSON (la que hace Codex: negocio, tipo, zona, direccion, telefono, instagram, maps, nota). Se saltan las repetidas.</p>' +
      '<textarea data-lista rows="4" placeholder=\'[{"negocio":"Café X","telefono":"+351 ...","zona":"Lisboa"}]\'></textarea>' +
      '<div class="sc-row" style="margin-top:.7rem"><button class="btn small acc" type="button" data-subir>Subir a la bolsa</button><p class="sc-msg" data-subir-msg role="status"></p></div></div>' +
      '<div class="sc-card sc-scroll" style="margin-top:1rem"><table class="sc-tabla"><thead><tr><th>Negocio</th><th>Zona</th><th>Teléfono</th><th>Estado</th><th></th></tr></thead><tbody>' +
      cogidas.concat(libres).map(o => "<tr><td>" + esc(o.negocio) + "<br><small>" + esc(o.nota) + "</small></td><td>" + esc(o.zona) + "</td><td>" + esc(o.telefono) + "</td><td>" +
        (o.estado === "cogida" ? "Cogida por <b>" + esc(o.vendedor || "?") + "</b>" : "Libre") + "</td><td>" +
        (o.estado === "libre" ? '<button class="btn small ghost" type="button" data-quitar="' + o.id + '">Quitar</button>' : "") + "</td></tr>").join("") +
      "</tbody></table></div>";
  }

  /* ---------- carga ---------- */
  async function carga() {
    if (!token) { datos = null; return pinta(); }
    try { datos = await api("/yo"); } catch (e) { if (e.message === "pin") return; datos = null; }
    pinta();
  }
  async function cargaAdmin() {
    try { admin = await api("/admin"); panelAdmin(); } catch (err) { vista = "socio"; carga(); }
  }
  async function salir() { try { await api("/salir", {}); } catch (_) {} token = ""; guarda("bf-socio-token", ""); datos = null; admin = null; vista = "socio"; pinta(); }
  function pinta() { if (vista === "admin" && admin) return panelAdmin(); datos ? panelSocio() : portada(); }

  pintaIdioma();
  app.innerHTML = '<p class="sc-load">' + esc(t("cargando")) + "</p>";
  carga();
})();
