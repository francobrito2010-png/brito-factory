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
  let datos = null, admin = null, vista = "socio", filtro = "activos", pestana = "registro";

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
    if (!r.ok) throw new Error(j.error || "general");
    return j;
  }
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
  function panelSocio() {
    const { yo, clientes, totales } = datos, link = enlace(yo.ref), kit = t("kit_mensaje").replace("{enlace}", link);
    app.innerHTML =
      '<div class="sc-row" style="justify-content:space-between;margin-top:1rem"><h1 style="margin:.5rem 0">' + esc(t("hola").replace("{nombre}", yo.nombre.split(" ")[0])) + "</h1>" +
      '<div class="sc-row">' + (yo.admin ? '<button class="btn small acc" type="button" data-ir="admin">Panel de Franco</button>' : "") +
      '<button class="btn small ghost" type="button" data-salir>' + esc(t("salir")) + "</button></div></div>" +
      '<div class="sc-tot"><div><b>' + totales.en_curso + "</b><span>" + esc(t("en_curso")) + "</span></div><div><b>" + totales.pendiente + " €</b><span>" + esc(t("pendiente")) +
      "</span></div><div><b>" + totales.cobrado + " €</b><span>" + esc(t("cobrado")) + "</span></div></div>" +
      '<div class="sc-grid dos"><section><h2>' + esc(t("mis_clientes")) + "</h2>" +
        (clientes.length ? clientes.map(tarjeta).join("") : '<div class="sc-card"><p class="sc-sub" style="margin:0">' + esc(t("vacio")) + "</p></div>") +
      '</section><aside class="sc-grid">' +
        '<div class="sc-card"><h2>' + esc(t("tu_enlace")) + '</h2><p class="sc-help">' + esc(t("tu_enlace_ayuda")) + '</p><div class="sc-link">' + esc(link) + "</div>" +
        '<div class="sc-row"><button class="btn small" type="button" data-copiar>' + esc(t("copiar")) + "</button>" +
        '<a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(kit) + '">' + esc(t("compartir_wa")) + "</a></div>" +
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
          '<button class="btn small" type="submit">' + esc(t("guardar")) + '</button><p class="sc-msg" role="status" aria-live="polite"></p></form></details></div>' +
      "</aside></div>" + condiciones();
    app.querySelector("[data-salir]").addEventListener("click", salir);
    app.querySelector("[data-ir]")?.addEventListener("click", () => { vista = "admin"; cargaAdmin(); });
    app.querySelector("[data-copiar]").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(link); } catch (_) { const i = document.createElement("textarea"); i.value = link; document.body.append(i); i.select(); document.execCommand("copy"); i.remove(); }
      e.target.textContent = t("copiado"); setTimeout(() => { e.target.textContent = t("copiar"); }, 1800);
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
      '<div class="sc-adm-fil">' + ["activos", "recibido", "liberada", "todos"].map(f => '<button type="button" data-fil="' + f + '" aria-pressed="' + (filtro === f) + '">' +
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
        : '<div class="sc-card"><p class="sc-sub" style="margin:0">No hay clientes aquí.</p></div>') + "</div>" +
      '<h2 style="margin-top:2.5rem">Vendedores (' + admin.vendedores.length + ')</h2><div class="sc-card sc-scroll"><table class="sc-tabla"><thead><tr><th>Nombre</th><th>Contacto</th><th>Cobro</th><th>Clientes</th><th>Por pagar</th><th>Pagado</th><th></th></tr></thead><tbody>' +
      admin.vendedores.map(v => "<tr><td>" + esc(v.nombre) + (v.admin ? " (tú)" : "") + "<br><small>" + esc(v.ref) + "</small></td><td>" + esc(v.email) + "<br>" + esc(v.telefono) + "</td><td>" + esc(v.cobro) +
        "</td><td>" + v.clientes + "</td><td>" + v.por_pagar + " €</td><td>" + v.pagado + ' €</td><td><button class="btn small ghost" type="button" data-clave="' + v.id + '">Nueva contraseña</button></td></tr>').join("") +
      "</tbody></table></div>";
    app.querySelector('[data-ir="socio"]').addEventListener("click", () => { vista = "socio"; carga(); });
    app.querySelector("[data-recarga]").addEventListener("click", cargaAdmin);
    app.querySelectorAll("[data-fil]").forEach(b => b.addEventListener("click", () => { filtro = b.dataset.fil; panelAdmin(); }));
    app.querySelectorAll("form[data-id]").forEach(f => f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = f.querySelector(".sc-msg"), d = Object.fromEntries(new FormData(f)); d.id = +f.dataset.id;
      try { await api("/admin/estado", d); msg.className = "sc-msg ok"; msg.textContent = "Guardado"; setTimeout(cargaAdmin, 700); }
      catch (err) { msg.className = "sc-msg bad"; msg.textContent = "No se pudo guardar (" + err.message + ")"; }
    }));
    app.querySelectorAll("[data-clave]").forEach(b => b.addEventListener("click", async () => {
      if (!confirm("¿Crear una contraseña nueva para este vendedor? La antigua dejará de funcionar.")) return;
      try { const r = await api("/admin/clave", { usuario: +b.dataset.clave }); prompt("Contraseña temporal. Envíasela por WhatsApp y que la cambie en «Mi perfil»:", r.temporal); }
      catch (err) { alert("No se pudo: " + err.message); }
    }));
  }

  /* ---------- carga ---------- */
  async function carga() {
    if (!token) { datos = null; return pinta(); }
    try { datos = await api("/yo"); } catch (_) { datos = null; }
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
