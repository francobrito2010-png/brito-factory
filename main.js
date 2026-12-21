/* =============================================================
   BRITO FACTORY — main.js
   Fondo orgánico (WebGL) · letras elásticas · color por scroll ·
   obra filtrable · almacén (iconos, sonidos, efectos, paletas)
   ============================================================= */
(function () {
  "use strict";

  const data = window.__BRAND__ || {};
  // Idioma: el que eligió la persona; si no ha elegido, portugués
  var LANG = (function () {
    try { const s = localStorage.getItem("bf-idioma"); if (["es", "pt", "en"].includes(s)) return s; } catch (_) {}
    return "pt";
  })();
  var lastFilter = "all";
  const root = document.documentElement;
  const $ = (s, sc) => (sc || document).querySelector(s);
  const $$ = (s, sc) => Array.from((sc || document).querySelectorAll(s));
  const fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  /* ---------- Un solo bucle de animación para todo ---------- */
  const tasks = [];
  let time = 0, vueltas = 0, quieto = 0, parado = 0;
  function loop(ts) {
    // Durante la entrada: dos vueltas para dejar todo pintado, y quieto hasta que termine
    if (window.__bfEntrada && vueltas++ > 1) { if (!parado) parado = ts; requestAnimationFrame(loop); return; }
    if (parado) { quieto += ts - parado; parado = 0; }
    time = (ts - quieto) / 1000;
    for (let i = 0; i < tasks.length; i++) { try { tasks[i](time); } catch (e) { tasks.splice(i--, 1); console.warn(e); } }
    requestAnimationFrame(loop);
  }

  /* ---------- Puntero compartido ---------- */
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, moved: false, last: -10 };
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = true; pointer.last = time;
  }, { passive: true });

  /* ---------- Colores ---------- */
  const hex = (h) => { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const rgbStr = (a) => "rgb(" + a.map(v => Math.round(v)).join(",") + ")";
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  /* =============================================================
     1. COLOR POR SCROLL
     ============================================================= */
  const tone = { bg: hex("#0F0F0E"), fg: hex("#ECE7DD"), acc: hex("#C49A5A"), acc2: hex("#3B2A1A"), tAcc2: hex("#3B2A1A"),
    tBg: null, tFg: null, tAcc: null, idx: 0, retarget: null };
  let sections = [];

  function initTone() {
    sections = $$(".tone").map(el => {
      const s = { el, name: el.dataset.name || "", role: el.dataset.role || "base", bg: hex(el.dataset.bg), fg: hex(el.dataset.fg), acc: hex(el.dataset.acc) };
      s.orig = { bg: s.bg, fg: s.fg, acc: s.acc };
      return s;
    });
    if (!sections.length) return;
    root.classList.add("js-tone");
    const meta = $('meta[name="theme-color"]');

    // Posiciones guardadas: así el scroll no obliga al navegador a recalcular la página
    function medir() {
      const y0 = scrollY;
      sections.forEach(s => { const r = s.el.getBoundingClientRect(); s.top = r.top + y0; s.h = r.height || 1; });
      tone.max = document.documentElement.scrollHeight - innerHeight;
      tone.vh = innerHeight;
      target();
    }
    function target() {
      tone.y = scrollY;
      const y = tone.y + tone.vh * 0.55;
      let i = 0;
      for (let k = 0; k < sections.length; k++) if (sections[k].top <= y) i = k;
      const s = sections[i], n = sections[i + 1] || s;
      const t = smooth(clamp((clamp((y - s.top) / s.h, 0, 1) - 0.62) / 0.38, 0, 1));
      tone.tBg = mix(s.bg, n.bg, t); tone.tFg = mix(s.fg, n.fg, t); tone.tAcc = mix(s.acc, n.acc, t);
      tone.idx = t > 0.5 ? Math.min(i + 1, sections.length - 1) : i;
    }
    tone.retarget = target;
    medir();
    addEventListener("scroll", target, { passive: true });
    addEventListener("resize", medir);
    if ("ResizeObserver" in window) new ResizeObserver(medir).observe(document.body);

    // Cambiar una variable en <html> recalcula la página entera en cada fotograma. Por eso los colores
    // vivos se escriben solo en lo que está en pantalla (.tono); <html> se pone al día al terminar el cambio.
    const zonas = $$("main > *, .nav, .rail, .cursor, .wa-float").map(el => ({ el, fija: !el.closest("main"), ve: !el.closest("main"), puesto: "" }));
    const ocultas = () => zonas.forEach(z => { if (z.fija) z.ve = getComputedStyle(z.el).display !== "none"; });
    ocultas(); addEventListener("resize", () => { ocultas(); pintarZonas(); });
    zonas.forEach(z => z.el.classList.add("tono"));
    let key = "", enRaiz = "", escrito = -1, cambio = 0, dado = [];
    const pintar = (el) => {
      el.style.setProperty("--bg", rgbStr(tone.bg));
      el.style.setProperty("--fg", rgbStr(tone.fg));
      el.style.setProperty("--acc", rgbStr(tone.acc));
    };
    const pintarZonas = () => zonas.forEach(z => { if (z.ve && z.puesto !== key) { z.puesto = key; pintar(z.el); if (!z.cambia) { z.cambia = true; z.el.classList.add("en-cambio"); } } });
    const pintarRaiz = () => {
      if (enRaiz === key) return;
      enRaiz = key; pintar(root);
      if (meta) meta.setAttribute("content", rgbStr(tone.bg));
    };
    const clave = () => tone.bg.concat(tone.fg, tone.acc).map(v => Math.round(v)).join();
    // Al abrir la web (o con un tema guardado) los colores salen ya puestos, sin pasar por los originales
    tone.poner = () => {
      tone.bg = tone.tBg.slice(); tone.fg = tone.tFg.slice(); tone.acc = tone.tAcc.slice(); tone.acc2 = tone.tAcc2.slice();
      key = clave(); pintarRaiz(); zonas.forEach(z => { z.puesto = key; pintar(z.el); });
      document.body.style.backgroundColor = rgbStr(tone.bg);
    };
    tone.poner();
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => {
        es.forEach(e => { zonas.find(z => z.el === e.target).ve = e.isIntersecting; });
        pintarZonas();
      }, { rootMargin: "12% 0px" });
      zonas.forEach(z => { if (!z.fija) io.observe(z.el); });
    } else zonas.forEach(z => { z.ve = true; });

    tasks.push((t) => {
      const k = 0.09;
      tone.bg = mix(tone.bg, tone.tBg, k); tone.fg = mix(tone.fg, tone.tFg, k); tone.acc = mix(tone.acc, tone.tAcc, k);
      tone.acc2 = mix(tone.acc2, tone.tAcc2, 0.05);
      // El fondo cambia en cada fotograma (WebGL); textos y bordes, 20 veces por segundo: se ve igual y cuesta mucho menos
      if (t - escrito < 0.05) return;
      const nueva = clave();
      // Los textos se repintan cuando el cambio ya se nota, no por cada pizca de color
      const va = tone.bg.concat(tone.fg, tone.acc), salto = va.reduce((s, v, i) => s + Math.abs(v - (dado[i] || 0)), 0);
      const queda = tone.tBg.concat(tone.tFg, tone.tAcc).reduce((s, v, i) => s + Math.abs(v - va[i]), 0);
      if (nueva !== key && salto < 14 && queda > 4) return;
      if (nueva !== key) {
        dado = va;
        key = nueva; escrito = cambio = t;
        document.body.style.backgroundColor = rgbStr(tone.bg);
        pintarZonas();
        if (root.classList.contains("is-locked")) pintarRaiz(); // con un panel abierto, el panel también cambia
      } else if (t - cambio > 0.3) {
        if (enRaiz !== key) pintarRaiz();
        zonas.forEach(z => { if (z.cambia) { z.cambia = false; z.el.classList.remove("en-cambio"); } });
      }
    });
  }

  /* =============================================================
     2. FONDO ORGÁNICO (WebGL) — sutil, reacciona al cursor
     ============================================================= */
  const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uAmt;
uniform vec3 uBg; uniform vec3 uFg; uniform vec3 uAcc; uniform vec3 uAcc2;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++){ v += a*noise(p); p = m*p; a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x*asp, uv.y);
  vec2 m = vec2(uMouse.x*asp, uMouse.y);
  float d = distance(p, m);
  float infl = exp(-d*d*9.0) * uAmt;
  vec2 dir = p - m;
  p += vec2(-dir.y, dir.x) * infl * 0.55 + dir * infl * 0.12;
  float t = uTime * 0.035;
  vec2 q = vec2(fbm(p*1.3 + t), fbm(p*1.3 - t + 3.1));
  vec2 r = vec2(fbm(p*1.5 + q*1.9 + vec2(1.7, 9.2) + t*1.2), fbm(p*1.5 + q*1.9 + vec2(8.3, 2.8) - t));
  float f = fbm(p*1.15 + r*1.7);
  vec3 col = uBg;
  col = mix(col, mix(uBg, uFg, 0.075), smoothstep(0.38, 0.9, f));
  col = mix(col, mix(uBg, uAcc2, 0.45), smoothstep(0.35, 0.95, q.y * f * 1.7) * 0.7);
  col = mix(col, mix(uBg, uAcc, 0.28), smoothstep(0.5, 1.0, f*r.x*1.6) * 0.75);
  col = mix(col, mix(uBg, uAcc, 0.16), infl * 0.35);
  float v = smoothstep(0.35, 1.25, length(uv - 0.5) * 1.35);
  col = mix(col, col * 0.86, v);
  gl_FragColor = vec4(col, 1.0);
}`;
  const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";

  function initField() {
    const cv = $("[data-field]");
    if (!cv) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ["uRes", "uTime", "uMouse", "uAmt", "uBg", "uFg", "uAcc", "uAcc2"].forEach(n => U[n] = gl.getUniformLocation(pr, n));

    // Modo ahorro: en móviles modestos o con "ahorro de datos", menos resolución y 30 fps
    const LOW = // solo con «ahorro de datos» activado
      !!(navigator.connection && navigator.connection.saveData);
    const SCALE = 0.5; // misma nitidez en el teléfono que en el ordenador
    let lastDraw = -1, aw = 0, ah = 0;
    function size() {
      // En el móvil la barra del navegador cambia el alto al bajar: no se rehace el fondo por eso (parpadeaba)
      if (innerWidth === aw && Math.abs(innerHeight - ah) < 130) return;
      aw = innerWidth; ah = innerHeight;
      const w = Math.max(2, Math.round(innerWidth * SCALE)), h = Math.max(2, Math.round(innerHeight * SCALE));
      cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(U.uRes, w, h);
    }
    size(); addEventListener("resize", size);

    const m = { x: 0.5, y: 0.5, amt: 0 };
    tasks.push((t) => {
      // Con una ficha, el juego o los recursos abiertos, el fondo no se ve: no se pinta
      if (document.querySelector("dialog[open]")) return;
      const active = pointer.moved && (t - pointer.last) < 1.6;
      // 30 por segundo bastan (se mueve muy despacio); con el ratón en marcha, todos
      if ((LOW || !active) && t - lastDraw < 0.03) return;
      const paso = Math.min(3, (t - lastDraw) * 60) || 1;
      lastDraw = t;
      m.x += (pointer.x / aw - m.x) * 0.045 * paso;
      m.y += ((1 - pointer.y / ah) - m.y) * 0.045 * paso;
      m.amt += ((active ? 1 : 0.25) - m.amt) * 0.02 * paso;
      gl.uniform1f(U.uTime, t);
      gl.uniform2f(U.uMouse, m.x, m.y);
      gl.uniform1f(U.uAmt, m.amt);
      gl.uniform3f(U.uBg, tone.bg[0] / 255, tone.bg[1] / 255, tone.bg[2] / 255);
      gl.uniform3f(U.uFg, tone.fg[0] / 255, tone.fg[1] / 255, tone.fg[2] / 255);
      gl.uniform3f(U.uAcc, tone.acc[0] / 255, tone.acc[1] / 255, tone.acc[2] / 255);
      gl.uniform3f(U.uAcc2, tone.acc2[0] / 255, tone.acc2[1] / 255, tone.acc2[2] / 255);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    requestAnimationFrame(() => cv.classList.add("is-on"));
  }

  /* =============================================================
     3. LETRAS ELÁSTICAS (fuente variable: peso + anchura)
     ============================================================= */
  function splitChars(el) {
    if (el.dataset.split) return;
    el.dataset.split = "1";
    const txt = el.textContent;
    el.textContent = "";
    txt.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(" ")); return; }
      const w = document.createElement("span");
      w.className = "wd";
      for (const c of part) { const s = document.createElement("span"); s.className = "ch"; s.textContent = c; w.appendChild(s); }
      el.appendChild(w);
    });
  }

  function flexEngine(el, opts) {
    splitChars(el);
    const base = +(el.dataset.base || opts.base || 220), max = +(el.dataset.max || opts.max || 880), wb = +(el.dataset.wdth || 100);
    let chars = $$(".ch", el).map(s => ({ s, t: 0, intro: 0 }));
    const state = { visible: true, born: null, fs: 0, last: -1 };
    addEventListener("resize", () => { state.fs = 0; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(es => es.forEach(e => state.visible = e.isIntersecting), { threshold: 0 }).observe(el);
    }
    return function (t) {
      if (el.dataset.split !== "1") { splitChars(el); chars = $$(".ch", el).map(s => ({ s, t: 0, intro: 1 })); }
      if (!state.visible) return;
      if (state.born === null) state.born = window.__bfEntrada ? t - 10 : t; // tras la entrada, el titular ya está formado
      if (!state.fs) state.fs = parseFloat(getComputedStyle(el).fontSize) || 100;
      const R = state.fs * (opts.radius || 1.05);
      // Puntero real, o uno "fantasma" que respira si no hay ratón
      let px = pointer.x, py = pointer.y;
      const idle = !fineHover || !pointer.moved || (t - pointer.last) > 2.8;
      // Sin ratón encima respira despacio: 30 por segundo se ven igual que 60
      const entrando = t - state.born < 1.2 + chars.length * 0.06;
      if (idle && !entrando && t - state.last < 0.03) return;
      const ritmo = Math.min(3, (t - state.last) * 60) || 1; state.last = t;
      // Medir obliga a recalcular la página: con ratón, en cada fotograma; respirando sola, dos veces por segundo
      if (!idle || entrando || !state.cajas || state.cajas.length !== chars.length || t - state.medido > 0.5) {
        state.medido = t; state.box = el.getBoundingClientRect(); state.cajas = chars.map(c => c.s.getBoundingClientRect());
      }
      const cajas = state.cajas;
      if (idle) {
        const box = state.box;
        px = box.left + box.width * (0.5 + 0.5 * Math.sin(t * 0.45 + (opts.phase || 0)));
        py = box.top + box.height * 0.5;
      }
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i], r = cajas[i];
        const d = Math.hypot(r.left + r.width / 2 - px, (r.top + r.height / 2 - py) * 1.25);
        let target = smooth(clamp(1 - d / R, 0, 1)) * (idle ? 0.55 : 1);
        c.t += (target - c.t) * Math.min(1, (opts.ease || 0.1) * ritmo);
        // entrada: las letras nacen finas y van ganando cuerpo
        c.intro = clamp((t - state.born - i * 0.06) / 1.1, 0, 1);
        const intro = 1 - Math.pow(1 - c.intro, 3);
        const w = 100 + (base - 100) * intro + (max - base) * c.t;
        const wd = wb + 22 * c.t;
        const v = '"wght" ' + Math.round(w) + ', "wdth" ' + wd.toFixed(1);
        if (v !== c.v) { c.v = v; c.s.style.fontVariationSettings = v; }
      }
    };
  }

  function initFlex() {
    if (matchMedia("not all").matches) return;
    $$("[data-flex]").forEach((el, i) => tasks.push(flexEngine(el, { phase: i * 1.7 })));
  }

  /* =============================================================
     4. CURSOR + MAGNÉTICO
     ============================================================= */
  function initCursor() {
    if (!fineHover) return;
    const cur = $("[data-cursor]");
    if (!cur) return;
    let x = -100, y = -100, ready = false, puesto = "";
    addEventListener("pointermove", (e) => {
      if (!ready) { ready = true; x = e.clientX; y = e.clientY; cur.classList.add("is-ready"); }
      const tgt = e.target;
      cur.classList.toggle("is-hover", !!(tgt.closest && tgt.closest("a, button, label, [data-magnetic], .swatch")));
      cur.classList.toggle("is-text", !!(tgt.closest && tgt.closest(".hero-title, .contact-title")));
    }, { passive: true });
    document.addEventListener("pointerleave", () => cur.classList.remove("is-ready"));
    document.addEventListener("pointerenter", () => ready && cur.classList.add("is-ready"));
    // Estela: 8 puntos que siguen al cursor con retraso
    const trail = [];
    for (let i = 0; i < 8; i++) {
      const d = document.createElement("div"); d.className = "cursor-trail"; d.setAttribute("aria-hidden", "true");
      d.style.setProperty("--o", String(0.55 - i * 0.06)); d.style.transform = "translate3d(-100px,-100px,0) scale(" + (1 - i * 0.09) + ")";
      document.body.appendChild(d); trail.push({ el: d, x: -100, y: -100, s: 1 - i * 0.09 });
    }
    const SPEED = { anillo: 0.14, mancha: 0.08, texto: 0.16 };
    tasks.push(() => {
      const k = SPEED[root.dataset.cur] || 0.22;
      x += (pointer.x - x) * k; y += (pointer.y - y) * k;
      const pos = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      if (pos !== puesto) { puesto = pos; cur.style.transform = pos; }
      if (root.dataset.cur === "estela") {
        let px = pointer.x, py = pointer.y;
        trail.forEach((p) => { p.x += (px - p.x) * 0.35; p.y += (py - p.y) * 0.35; px = p.x; py = p.y;
          p.el.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0) scale(" + p.s + ")"; });
      }
    });
  }

  function magnetize(el, k) {
    k = k || 0.28;
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      el.style.transition = "transform .18s";
      el.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * k) + "px," + ((e.clientY - r.top - r.height / 2) * k * 1.4) + "px)";
    });
    el.addEventListener("pointerleave", () => { el.style.transition = "transform .7s cubic-bezier(.16,1,.3,1)"; el.style.transform = ""; });
  }
  function initMagnetic() { if (fineHover) $$("[data-magnetic]").forEach(el => magnetize(el)); }

  /* =============================================================
     5. NAV + RAIL + REVEALS
     ============================================================= */
  function initNav() {
    const nav = $("[data-nav]");
    if (!nav) return;
    let lastY = scrollY;
    addEventListener("scroll", () => {
      const y = scrollY;
      nav.classList.toggle("is-scrolled", y > 40);
      nav.classList.toggle("is-hidden", y > 700 && y > lastY + 4);
      if (y < lastY - 4) nav.classList.remove("is-hidden");
      lastY = y;
    }, { passive: true });
  }

  // Entrar por #obra o #contacto: la mano y el carrusel cambian el alto de la página al montarse,
  // así que se mantiene la sección en su sitio hasta que el visitante toca algo (o 12 s)
  function initAncla() {
    const id = decodeURIComponent(location.hash.slice(1)), el = id && id !== "top" && document.getElementById(id);
    const nav = (performance.getEntriesByType("navigation")[0] || {}).type;
    if (!el || nav === "reload" || nav === "back_forward" || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => el.scrollIntoView({ behavior: "instant" }));
    const gestos = ["wheel", "touchstart", "pointerdown", "keydown"];
    const fin = () => { ro.disconnect(); gestos.forEach(g => removeEventListener(g, fin, true)); };
    gestos.forEach(g => addEventListener(g, fin, { capture: true, passive: true }));
    ro.observe(document.body); setTimeout(fin, 12000);
  }

  function initRail() {
    const num = $("[data-rail-num]"), name = $("[data-rail-name]"), fill = $("[data-rail-fill]"), rail = num && num.closest(".rail");
    if (!num || !sections.length) return;
    let shown = -1, lleno = "", hay = true;
    const mira = () => { hay = !rail || getComputedStyle(rail).display !== "none"; };
    mira(); addEventListener("resize", mira);
    tasks.push(() => {
      if (!hay) return; // en el teléfono está escondido
      const f = (tone.max > 0 ? tone.y / tone.max : 0).toFixed(4);
      if (f !== lleno) { lleno = f; fill.style.transform = "scaleY(" + f + ")"; }
      if (tone.idx !== shown) {
        shown = tone.idx;
        num.textContent = String(shown + 1).padStart(2, "0");
        name.textContent = sections[shown].name;
      }
    });
  }

  // Lo que no está en pantalla no se anima: ahorra batería y deja libre el desplazamiento
  function initPausa() {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("bf-pausa", !e.isIntersecting)), { rootMargin: "160px 0px" });
    $$("main > *").forEach(el => io.observe(el));
  }

  function initReveals() {
    const els = $$("[data-reveal]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    root.classList.add("js-reveal");
    const io = new IntersectionObserver(es => {
      let i = 0;
      es.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target; io.unobserve(el);
        // Los que entran juntos aparecen uno detrás de otro
        const d = Math.min(i++, 5) * 80; if (d) { el.style.transitionDelay = d + "ms"; setTimeout(() => { el.style.transitionDelay = ""; }, d + 1000); }
        el.classList.add("is-revealed");
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
    els.forEach(el => io.observe(el));
    setTimeout(() => els.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-revealed"); }), 5000);
  }

  /* =============================================================
     6. SONIDO — sintetizado en el navegador (sin archivos)
     ============================================================= */
  const SR = 44100;
  const noiseBuf = (ctx, dur) => {
    const b = ctx.createBuffer(1, Math.ceil(SR * dur), SR), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  };
  const env = (g, t0, a, peak, dec) => {
    g.setValueAtTime(0.0001, t0);
    g.exponentialRampToValueAtTime(peak, t0 + a);
    g.exponentialRampToValueAtTime(0.0001, t0 + a + dec);
  };
  const osc = (ctx, type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; };
  const gainNode = (ctx) => ctx.createGain();

  const SOUNDS = [
    { id: "clic", name: "Clic seco", use: "Botones y menús", dur: 0.14, build(ctx, out) {
      const n = ctx.createBufferSource(); n.buffer = noiseBuf(ctx, 0.05);
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 3200; bp.Q.value = 2.5;
      const g = gainNode(ctx); env(g.gain, 0, 0.001, 0.9, 0.04);
      n.connect(bp).connect(g).connect(out); n.start(0);
      const o = osc(ctx, "sine", 1800), g2 = gainNode(ctx); env(g2.gain, 0, 0.001, 0.35, 0.06);
      o.connect(g2).connect(out); o.start(0); o.stop(0.12);
    } },
    { id: "pop", name: "Pop", use: "Notificaciones, likes", dur: 0.22, build(ctx, out) {
      const o = osc(ctx, "sine", 620); o.frequency.setValueAtTime(620, 0); o.frequency.exponentialRampToValueAtTime(160, 0.09);
      const g = gainNode(ctx); env(g.gain, 0, 0.002, 0.85, 0.15);
      o.connect(g).connect(out); o.start(0); o.stop(0.2);
    } },
    { id: "barrido", name: "Barrido", use: "Transiciones, aperturas", dur: 0.95, build(ctx, out) {
      const n = ctx.createBufferSource(); n.buffer = noiseBuf(ctx, 0.95);
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.3;
      bp.frequency.setValueAtTime(250, 0); bp.frequency.exponentialRampToValueAtTime(3200, 0.45); bp.frequency.exponentialRampToValueAtTime(500, 0.88);
      const g = gainNode(ctx); g.gain.setValueAtTime(0.0001, 0); g.gain.exponentialRampToValueAtTime(0.75, 0.4); g.gain.exponentialRampToValueAtTime(0.0001, 0.9);
      n.connect(bp).connect(g).connect(out); n.start(0);
    } },
    { id: "exito", name: "Éxito", use: "Pagos, formularios enviados", dur: 1.0, build(ctx, out) {
      [659.25, 987.77, 1318.5].forEach((f, i) => {
        const t0 = i * 0.09, o = osc(ctx, "triangle", f), g = gainNode(ctx);
        env(g.gain, t0, 0.005, 0.32, 0.55); o.connect(g).connect(out); o.start(t0); o.stop(t0 + 0.65);
      });
      const s = osc(ctx, "sine", 329.6), gs = gainNode(ctx); env(gs.gain, 0, 0.01, 0.2, 0.8);
      s.connect(gs).connect(out); s.start(0); s.stop(0.9);
    } },
    { id: "error", name: "Error suave", use: "Avisos sin agobiar", dur: 0.45, build(ctx, out) {
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1300; lp.connect(out);
      [[233.1, 0], [196, 0.14]].forEach(([f, t0]) => {
        const o = osc(ctx, "triangle", f), g = gainNode(ctx); env(g.gain, t0, 0.005, 0.6, 0.18);
        o.connect(g).connect(lp); o.start(t0); o.stop(t0 + 0.22);
      });
    } },
    { id: "tic", name: "Tic metálico", use: "Hover, detalles finos", dur: 0.75, build(ctx, out) {
      const c = osc(ctx, "sine", 1250), m = osc(ctx, "sine", 1250 * 1.41), mg = gainNode(ctx);
      mg.gain.setValueAtTime(900, 0); mg.gain.exponentialRampToValueAtTime(1, 0.5);
      m.connect(mg).connect(c.frequency);
      const g = gainNode(ctx); env(g.gain, 0, 0.001, 0.45, 0.6);
      c.connect(g).connect(out); c.start(0); m.start(0); c.stop(0.72); m.stop(0.72);
    } },
    { id: "golpe", name: "Golpe grave", use: "Tráilers, anuncios, intros", dur: 0.7, build(ctx, out) {
      const o = osc(ctx, "sine", 140); o.frequency.setValueAtTime(140, 0); o.frequency.exponentialRampToValueAtTime(42, 0.35);
      const g = gainNode(ctx); env(g.gain, 0, 0.002, 1, 0.6);
      o.connect(g).connect(out); o.start(0); o.stop(0.68);
      const n = ctx.createBufferSource(); n.buffer = noiseBuf(ctx, 0.08);
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
      const gn = gainNode(ctx); env(gn.gain, 0, 0.001, 0.5, 0.06);
      n.connect(lp).connect(gn).connect(out); n.start(0);
    } },
    { id: "aviso", name: "Aviso", use: "Mensajes nuevos", dur: 0.9, build(ctx, out) {
      [[880, 0, 0.42], [1318.5, 0.12, 0.42], [1318.5, 0.34, 0.12]].forEach(([f, t0, pk]) => {
        const o = osc(ctx, "sine", f), g = gainNode(ctx); env(g.gain, t0, 0.004, pk, 0.4);
        o.connect(g).connect(out); o.start(t0); o.stop(t0 + 0.5);
      });
    } }
  ];

  const audio = { ctx: null, buffers: {}, on: false };
  function ac() {
    if (!audio.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; audio.ctx = new C(); }
    if (audio.ctx.state === "suspended") audio.ctx.resume();
    return audio.ctx;
  }
  function renderSound(snd) {
    if (audio.buffers[snd.id]) return Promise.resolve(audio.buffers[snd.id]);
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!O) return Promise.reject(new Error("no offline audio"));
    const off = new O(1, Math.ceil(SR * snd.dur), SR);
    const master = off.createGain(); master.gain.value = 0.8; master.connect(off.destination);
    snd.build(off, master);
    return off.startRendering().then(b => (audio.buffers[snd.id] = b));
  }
  function playSound(id, vol) {
    const snd = SOUNDS.find(s => s.id === id), ctx = ac();
    if (!snd || !ctx) return Promise.resolve();
    return renderSound(snd).then(b => {
      const src = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = vol == null ? 1 : vol;
      src.buffer = b; src.connect(g).connect(ctx.destination); src.start();
      return new Promise(r => (src.onended = r));
    });
  }
  function ui(id, vol) { if (audio.on) safe(() => playSound(id, vol), "ui-sound"); }

  function toWav(buf) {
    const d = buf.getChannelData(0), len = d.length, ab = new ArrayBuffer(44 + len * 2), v = new DataView(ab);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + len * 2, true); w(8, "WAVE"); w(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, len * 2, true);
    for (let i = 0; i < len; i++) { const s = clamp(d[i], -1, 1); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
    return new Blob([ab], { type: "audio/wav" });
  }

  function initSoundToggle() {
    const btn = $("[data-sound-toggle]");
    if (!btn) return;
    try { audio.on = localStorage.getItem("bf-sound") === "1"; } catch (_) {}
    btn.setAttribute("aria-pressed", String(audio.on));
    btn.addEventListener("click", () => {
      audio.on = !audio.on;
      btn.setAttribute("aria-pressed", String(audio.on));
      try { localStorage.setItem("bf-sound", audio.on ? "1" : "0"); } catch (_) {}
      if (audio.on) playSound("aviso", 0.35);
      syncSoundChip();
    });
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-sound-toggle], .play")) return;
      if (e.target.closest("button, .btn, .chip, .tab")) ui("clic", 0.3);
    });
    $$(".line-list a").forEach(a => a.addEventListener("pointerenter", () => ui("tic", 0.06)));
  }

  /* =============================================================
     7. UTILIDADES: copiar, descargar, aviso
     ============================================================= */
  let toastT;
  // Lo que flota por encima (aviso, cursor) debe vivir dentro de la ventana abierta,
  // si no, queda tapado por ella.
  function adoptOverlays() {
    const host = document.querySelector("dialog[open]") || document.body;
    ["[data-toast]", "[data-cursor]"].forEach(s => { const el = $(s); if (el && el.parentNode !== host) host.appendChild(el); });
    $$(".cursor-trail").forEach(el => { if (el.parentNode !== host) host.appendChild(el); });
  }
  function toast(msg) {
    const t = $("[data-toast]");
    if (!t) return;
    adoptOverlays();
    t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 1900);
  }
  function copy(text, msg) {
    const done = () => { toast(msg || tr("copied")); ui("pop", 0.35); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallback());
    } else fallback();
    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (_) { toast("No se pudo copiar"); }
      ta.remove();
    }
  }
  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast("Descargado ✓");
  }
  const vt = (fn) => {
    if (!document.startViewTransition || document.hidden) return fn();
    const t = document.startViewTransition(fn);
    const quiet = () => {};
    if (t) { t.ready && t.ready.catch(quiet); t.finished && t.finished.catch(quiet); t.updateCallbackDone && t.updateCallbackDone.catch(quiet); }
    return t;
  };

  /* =============================================================
     8. OBRA — tarjetas, filtros, hoja de detalle
     ============================================================= */
  const LINE_ART = {
    hosteleria: ["#C49A5A", "#3B2A1A", "#0F0F0E"],
    tienda:     ["#CC7A4C", "#3A1F12", "#100C0A"],
    web:        ["#C49A5A", "#3B2A1A", "#0F0F0E"],
    app:        ["#8C98A6", "#1F262E", "#0E1013"],
    juego:      ["#A4533F", "#2A1512", "#0F0D0C"],
    software:   ["#6E8B79", "#18221C", "#0D100E"],
    imagen:     ["#C2B192", "#3A3326", "#141412"],
    publicidad: ["#CC7A4C", "#3A1F12", "#100C0A"]
  };
  const STATUS = { entregado: "Entregado", boceto: "Boceto", muestra: "Muestra", fabricando: "En fabricación" };
  const lineName = (id) => { const k = "line_" + id; const v = tr(k); return v !== k ? v : (((data.lines || []).find(l => l.id === id) || {}).name || id); };

  function seeded(id) {
    let h = 2166136261;
    for (const c of id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
  }
  function artHTML(w) {
    if (w.image) return '<img src="' + esc(w.image) + '" alt="' + esc(w.title) + '" loading="lazy" decoding="async">';
    const [a, b, c] = LINE_ART[w.line] || LINE_ART.web, r = seeded(w.id);
    const P = () => Math.round(r() * 100);
    const bg =
      "radial-gradient(65% 75% at " + P() + "% " + P() + "%, " + a + " 0%, transparent 70%)," +
      "radial-gradient(55% 65% at " + P() + "% " + P() + "%, " + b + " 0%, transparent 72%)," +
      "conic-gradient(from " + Math.round(r() * 360) + "deg at " + P() + "% " + P() + "%, " + c + ", " + b + ", " + c + ")";
    const lines = "repeating-linear-gradient(" + Math.round(r() * 180) + "deg, rgba(236,231,221,.06) 0 1px, transparent 1px " + (6 + Math.round(r() * 10)) + "px)";
    return '<div class="card-art" style="background:' + lines + "," + bg + '"></div>' +
      '<span class="card-glyph" aria-hidden="true">' + esc(lineName(w.line)) + "</span>";
  }

  // Proyecto en el idioma actual (las traducciones están en lib/works-i18n.js)
  function wl(w) {
    const T = window.__WORKS_I18N__, x = (w && T && T[LANG] && T[LANG][w.id]) || null;
    const TG = window.__TAGS_I18N__ && window.__TAGS_I18N__[LANG];
    if (!w || (!x && !TG)) return w;
    const X = x || {};
    const o = Object.assign({}, w, { did: X.did || w.did, title: X.title || w.title, client: X.client || w.client, summary: X.summary || w.summary,
      tags: TG && w.tags ? w.tags.map(t => TG[t] || t) : w.tags });
    if (!x) return o;
    if (w.post) o.post = Object.assign({}, w.post, { note: x.note || w.post.note, story: x.story || w.post.story, built: x.built || w.post.built });
    return o;
  }

  function mountWorks() {
    const grid = $("[data-works]");
    if (!grid || !data.works || grid.querySelector(".card")) return;
    // Primero las elegidas en manifest.js (carrusel.primero); después, el resto
    const P = (data.carrusel || {}).primero || [], puesto = (w) => { const i = P.indexOf(w.id); return i < 0 ? P.length : i; };
    grid.innerHTML = data.works.slice().sort((a, b) => puesto(a) - puesto(b)).map(w0 => {
      const w = wl(w0);
      const slot = w.status === "fabricando";
      return '<button type="button" class="card' + (slot ? " is-slot" : "") + '" data-id="' + esc(w.id) + '" data-line="' + esc(w.line) + '" style="view-transition-name:vt-' + esc(w.id) + '">' +
        '<div class="card-cover"><span class="card-status" data-s="' + esc(w.status) + '">' + esc(tr("status_" + w.status)) + "</span>" + artHTML(w) + "</div>" +
        '<div class="card-meta"><h3 class="card-title">' + esc(w.title) + '</h3><span class="card-line">' + esc(lineName(w.line)) + " · " + esc(w.year) + "</span></div>" +
        '<p class="card-did">' + (w.did || []).slice(0, 3).map(esc).join(" · ") + "</p>" +
        (w.post ? '<span class="card-read">' + esc(tr("read")) + ' <i aria-hidden="true">→</i></span>' : "") +
        "</button>";
    }).join("");
    recorta(); pintaTodos();
  }

  // En el ordenador el carrusel lleva un máximo de webs (el scroll no se alarga). En el teléfono se pasa
  // con el dedo y no alarga nada: salen todas. Las que no son del filtro quedan fuera
  const mqTope = matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
  const tope = () => mqTope.matches ? (data.carrusel || {}).max || Infinity : Infinity;
  mqTope.addEventListener?.("change", () => { recorta(); pintaTodos(); });
  function recorta() {
    const max = tope(); let n = 0;
    $$(".card", $("[data-works]")).forEach(c => c.classList.toggle("is-out", (lastFilter !== "all" && c.dataset.line !== lastFilter) || ++n > max));
  }

  // «Ver todos los trabajos»: cuadrícula con todas las webs, debajo del carrusel. Las imágenes se cargan al abrirla
  function pintaTodos() {
    const b = $("[data-todos-btn]"), g = $("[data-todos]"); if (!b || !g) return;
    b.hidden = data.works.length <= tope(); // en el teléfono no hace falta: el carrusel ya las tiene todas
    if (b.hidden) b.setAttribute("aria-expanded", "false");
    const abierto = b.getAttribute("aria-expanded") === "true";
    b.textContent = abierto ? tr("verMenos") : tr("verTodos") + " (" + data.works.length + ")";
    g.hidden = !abierto;
    g.innerHTML = !abierto ? "" : data.works.map(w0 => {
      const w = wl(w0);
      return '<button type="button" class="tw" data-id="' + esc(w.id) + '"><span class="tw-img"><img src="' + esc(w.image) + '" alt="" loading="lazy" decoding="async"></span><b>' + esc(w.title) + "</b><small>" + esc(lineName(w.line)) + " · " + esc(tr("status_" + w.status)) + "</small></button>";
    }).join("");
  }

  function setFilter(f, instant) {
    lastFilter = f || "all";
    const chips = $$("[data-filter]");
    chips.forEach(c => c.classList.toggle("is-on", c.dataset.filter === lastFilter));
    // Con los carruseles 3D la cinta normal está invisible: la transición la sacaría a la vista
    // (tarjetas fantasma solapadas). Ahí se cambia de golpe, sin animación.
    const b3d = $("[data-belt]"); if (instant || (b3d && b3d.classList.contains("is-3d"))) recorta(); else vt(recorta);
  }

  let openWorkById = () => {};
  function initWorks() {
    openWorkById = (id) => openWork(id, true);
    $$("[data-filter]").forEach(c => c.addEventListener("click", () => setFilter(c.dataset.filter)));
    $$("[data-line]", $("[data-line-list]")).forEach(a => a.addEventListener("click", () => setFilter(a.dataset.line)));

    const sheet = $("[data-sheet]");
    if (!sheet || typeof sheet.showModal !== "function") return;
    $("[data-works]").addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      if (card) openWork(card.dataset.id, true);
    });
    const todosB = $("[data-todos-btn]"), todosG = $("[data-todos]");
    if (todosB && todosG) {
      todosB.addEventListener("click", () => { todosB.setAttribute("aria-expanded", String(todosB.getAttribute("aria-expanded") !== "true")); pintaTodos(); });
      todosG.addEventListener("click", (e) => { const t = e.target.closest(".tw"); if (t) openWork(t.dataset.id, true); });
    }

    // Ficha del proyecto. Textos e imágenes en lib/casos.js; si una web aún no está ahí,
    // se usan los de manifest.js, así cualquier trabajo nuevo funciona desde el primer día.
    function casoHTML(w, visitLabel) {
      const C = (window.__CASOS__ || {})[w.id], t = C && (C[LANG] || C.es), p = w.post || {};
      const dir = "assets/img/casos/" + w.id + "-";
      const wide = (w.gallery || []).map(g => g.src).filter(x => !/movil/.test(x)), tall = (w.gallery || []).map(g => g.src).filter(x => /movil/.test(x));
      const hero = C ? dir + "1.webp" : w.image;
      const scenes = C ? t.esc.map((e, i) => ({ src: dir + (i + 2) + ".webp", h: e[0], p: e[1] })) : wide.slice(1, 4).map((src, i) => ({ src, h: (w.did || [])[i] || w.title, p: (p.built || [])[i] || "" }));
      const phones = C ? [1, 2, 3].map(n => dir + "m" + n + ".webp") : tall;
      const img = (src, alt, eager) => '<img src="' + esc(src) + '" alt="' + esc(alt) + '" decoding="async"' + (eager ? "" : ' loading="lazy"') + ">";
      const phone = (src, eager) => '<span class="cs-phone">' + img(src, w.title + " · " + tr("csPhone"), eager) + "</span>";
      const visit = (big) => w.url ? '<a class="btn btn-solid' + (big || "") + '" href="' + esc(w.url) + '" target="_blank" rel="noopener">' + esc(visitLabel) + "</a>" : "";
      const want = '<a class="btn btn-ghost" href="#contacto" data-want="' + esc(w.line) + '">' + esc(tr("want")) + "</a>";
      const all = data.works, nx = wl(all[(all.findIndex(x => x.id === w.id) + 1) % all.length]);
      const nxImg = (window.__CASOS__ || {})[nx.id] ? "assets/img/casos/" + nx.id + "-1.webp" : nx.image;
      return '<header class="cs-head"><div><p class="cs-kicker">' + (w.status === "boceto" && !/^demo|own demo/i.test(w.client || "") ? esc(tr("csProp")) + " · " : "") + esc(w.client || lineName(w.line)) + " · " + esc(w.year) + "</p>" +
          '<h3 id="sheet-title">' + esc(w.title) + "</h3></div>" +
          '<div class="cs-lead"><p>' + esc(t ? t.frase : w.summary || "") + '</p><div class="cs-acts">' + visit() + want + "</div></div></header>" +
        (hero ? '<div class="cs-stage cs-hero"><div class="cs-screen">' + img(hero, w.title, true) + "</div>" + (phones[0] ? phone(phones[0], true) : "") + "</div>" : "") +
        (t || p.story ? '<section class="cs-why"><h4>' + esc(tr("csStart")) + "</h4><p>" + esc(t ? t.inicio : p.story) + "</p></section>" : "") +
        scenes.map(s => '<section class="cs-scene"><div class="cs-stage"><div class="cs-screen">' + img(s.src, s.h) + '</div></div><div class="cs-text"><h4>' + esc(s.h) + "</h4><p>" + esc(s.p) + "</p></div></section>").join("") +
        (phones.length > 1 ? '<section class="cs-mobile cs-stage"><div class="cs-text"><h4>' + esc(tr("csPhone")) + "</h4><p>" + esc(tr("csPhoneT")) + '</p></div><div class="cs-phones">' + phones.map(x => phone(x)).join("") + "</div></section>" : "") +
        (p.built && p.built.length ? '<details class="cs-all"><summary>' + esc(tr("csAll")) + "</summary><ul>" + p.built.map(b => "<li>" + esc(b) + "</li>").join("") + "</ul></details>" : "") +
        (p.note ? '<p class="cs-note">' + esc(p.note) + "</p>" : "") +
        '<section class="cs-end"><h4>' + esc(tr("csLike")) + '</h4><div class="cs-acts"><a class="btn btn-solid" href="#contacto" data-want="' + esc(w.line) + '">' + esc(tr("want")) + "</a>" + (w.url ? visit().replace("btn-solid", "btn-ghost") : "") + "</div></section>" +
        (nx.id !== w.id ? '<button type="button" class="cs-next" data-next="' + esc(nx.id) + '"><span><small>' + esc(tr("csNext")) + "</small><b>" + esc(nx.title) + "</b></span>" + (nxImg ? img(nxImg, "") : "") + "</button>" : "");
    }

    // Página completa del proyecto. "push" = añade un paso al historial
    // para que el botón Atrás del móvil la cierre (y el enlace se pueda compartir).
    let closingFromHistory = false;
    function openWork(id, push) {
      const w = wl(data.works.find(x => x.id === id));
      if (!w) return;
      const visitTop = $("[data-sheet-topvisit]");
      if (visitTop) { visitTop.hidden = !w.url; if (w.url) visitTop.href = w.url; visitTop.textContent = tr("visitS"); }
      const tt = $("[data-sheet-toptitle]"); if (tt) tt.textContent = w.title;
      $("[data-caso]").innerHTML = casoHTML(w, tr("visit"));
      const CC = (window.__CASOS__ || {})[w.id];
      if (CC && CC.color) sheet.style.setProperty("--cs", CC.color); else sheet.style.removeProperty("--cs");
      sheet.classList.remove("is-scrolled");
      if (!sheet.open) sheet.showModal();
      root.classList.add("is-locked"); adoptOverlays();
      sheet.scrollTop = 0;
      const back = $("[data-sheet-close]"); if (back) back.focus({ preventScroll: true });
      if (push) history.pushState({ bfWork: id }, "", "#proyecto-" + id);
      ui("barrido", 0.25);
    }

    function closeWork() { if (sheet.open) sheet.close(); }

    sheet.addEventListener("close", () => {
      root.classList.remove("is-locked"); adoptOverlays();
      // Si se cerró con el botón Volver o Escape, quitamos el paso del historial
      if (!closingFromHistory && history.state && history.state.bfWork) history.back();
      closingFromHistory = false;
    });
    addEventListener("popstate", () => {
      const m = location.hash.match(/^#proyecto-(.+)$/);
      if (m) openWork(decodeURIComponent(m[1]), false);
      else if (sheet.open) { closingFromHistory = true; sheet.close(); }
    });
    // La barra de arriba muestra el título al bajar
    sheet.addEventListener("scroll", () => sheet.classList.toggle("is-scrolled", sheet.scrollTop > 220), { passive: true });

    sheet.addEventListener("click", (e) => {
      if (e.target.closest("[data-sheet-close]")) { closeWork(); return; }
      const nx = e.target.closest("[data-next]");
      if (nx) { // cambia de ficha sin añadir pasos: "Volver" sigue llevando a los trabajos
        const id = nx.dataset.next;
        openWork(id, false);
        history.replaceState(history.state && history.state.bfWork ? { bfWork: id } : history.state, "", "#proyecto-" + id);
        return;
      }
      const want = e.target.closest("[data-want]");
      if (want) {
        e.preventDefault();
        const map = { hosteleria: "hosteleria", tienda: "tienda", web: "una web" };
        const box = $('.order-lines input[value="' + map[want.dataset.want] + '"]');
        if (box) box.checked = true;
        closeWork();
        setTimeout(() => { const c = document.getElementById("contacto"); if (c) c.scrollIntoView({ behavior: "smooth" }); }, 400);
      }
    });

    // Enlace directo: …/brito-factory/#proyecto-blive abre el proyecto
    const m = location.hash.match(/^#proyecto-(.+)$/);
    if (m) {
      history.replaceState(null, "", location.pathname + location.search + "#obra");
      openWork(decodeURIComponent(m[1]), true);
    }
  }

  /* =============================================================
     9. ALMACÉN
     ============================================================= */
  const ICON_WRAP = (body) => '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>";
  const ICONS = [
    ["fabrica", "Fábrica", '<path d="M3 21V10l5 3v-3l5 3V6l8 4v11z"/><path d="M7 17h2M12 17h2M17 17h2"/>'],
    ["ajustes", "Ajustes", '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="6.5"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'],
    ["cubo", "Cubo", '<path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4z"/><path d="M4 7.4l8 4.6 8-4.6M12 12v9.2"/>'],
    ["mando", "Mando", '<path d="M7.5 8h9a4.5 4.5 0 0 1 4.4 5.4l-.7 3.4a2.4 2.4 0 0 1-4.2 1L14.5 16h-5L8 17.8a2.4 2.4 0 0 1-4.2-1l-.7-3.4A4.5 4.5 0 0 1 7.5 8z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="15.5" cy="11.5" r=".6"/><circle cx="17" cy="13.5" r=".6"/>'],
    ["app", "Ventana", '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18"/><circle cx="6" cy="6.3" r=".5"/><circle cx="8" cy="6.3" r=".5"/>'],
    ["terminal", "Terminal", '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 10l3 2.5L7 15M12.5 15H17"/>'],
    ["imagen", "Imagen", '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M21 15.5l-5-5L5 20"/>'],
    ["megafono", "Megáfono", '<path d="M3 10v4a1 1 0 0 0 1 1h2l9 5V4L6 9H4a1 1 0 0 0-1 1z"/><path d="M18.5 9a4 4 0 0 1 0 6"/>'],
    ["cursor", "Cursor", '<path d="M5 3l6.5 17 2.3-7.2L21 10.5z"/>'],
    ["capas", "Capas", '<path d="M12 3 2.5 8 12 13l9.5-5z"/><path d="M2.5 12.5 12 17.5l9.5-5"/>'],
    ["rayo", "Rayo", '<path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z"/>'],
    ["play", "Play", '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z"/>'],
    ["descarga", "Descarga", '<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17"/>'],
    ["chispa", "Chispa", '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/><path d="M19 15.5c.2 1.4.8 2 2.2 2.2-1.4.2-2 .8-2.2 2.2-.2-1.4-.8-2-2.2-2.2 1.4-.2 2-.8 2.2-2.2z"/>'],
    ["brujula", "Brújula", '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'],
    ["mensaje", "Mensaje", '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>']
  ];

  const FX = [
    { id: "flex", name: "Letras elásticas", desc: "Las letras ganan peso y anchura cuando el cursor pasa cerca. Funciona con cualquier fuente variable.",
      stage: '<div class="demo-flex" data-demo-flex>Elástico</div>',
      code: [
        '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap" rel="stylesheet">',
        '<h1 class="flex" data-base="200" data-max="900">Elástico</h1>',
        "<style>",
        ".flex{font-family:Archivo,sans-serif;font-size:12vw;font-weight:200;letter-spacing:-.04em}",
        ".flex span{display:inline-block}",
        "</style>",
        "<script>",
        "document.querySelectorAll('.flex').forEach(function(el){",
        "  var base=+el.dataset.base||200,max=+el.dataset.max||900,mx=-9999,my=-9999;",
        "  el.innerHTML=el.textContent.split('').map(function(c){return '<span>'+(c===' '?'&nbsp;':c)+'</span>'}).join('');",
        "  var chars=[].slice.call(el.children).map(function(s){return {s:s,t:0}});",
        "  addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY});",
        "  (function loop(){",
        "    var R=parseFloat(getComputedStyle(el).fontSize)*1.05;",
        "    chars.forEach(function(c){",
        "      var r=c.s.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-mx,(r.top+r.height/2-my)*1.25);",
        "      var t=Math.max(0,1-d/R);t=t*t*(3-2*t);c.t+=(t-c.t)*.1;",
        "      c.s.style.fontVariationSettings='\"wght\" '+(base+(max-base)*c.t).toFixed(1)+', \"wdth\" '+(100+22*c.t).toFixed(1);",
        "    });",
        "    requestAnimationFrame(loop);",
        "  })();",
        "});",
        "<\/script>"
      ].join("\n") },
    { id: "magnet", name: "Botón magnético", desc: "El botón se deja atraer por el cursor y vuelve a su sitio con suavidad. Perfecto para llamadas a la acción.",
      stage: '<button type="button" class="demo-magnet" data-demo-magnet>Contrátame</button>',
      code: [
        '<button class="magnet">Contrátame</button>',
        "<style>",
        ".magnet{padding:18px 34px;border:0;border-radius:999px;background:#111;color:#fff;font:500 16px system-ui;cursor:pointer}",
        "</style>",
        "<script>",
        "document.querySelectorAll('.magnet').forEach(function(b){",
        "  b.addEventListener('pointermove',function(e){",
        "    var r=b.getBoundingClientRect();",
        "    b.style.transition='transform .18s';",
        "    b.style.transform='translate('+(e.clientX-r.left-r.width/2)*.3+'px,'+(e.clientY-r.top-r.height/2)*.42+'px)';",
        "  });",
        "  b.addEventListener('pointerleave',function(){",
        "    b.style.transition='transform .7s cubic-bezier(.16,1,.3,1)';b.style.transform='';",
        "  });",
        "});",
        "<\/script>"
      ].join("\n") },
    { id: "mesh", name: "Fondo vivo", desc: "Manchas de color que respiran despacio y siguen al cursor. Ligero: un canvas, sin librerías.",
      stage: '<canvas class="demo-gradient" data-demo-mesh></canvas><span class="demo-gradient-label">Mueve el cursor</span>',
      code: [
        '<canvas id="live" style="position:fixed;inset:0;width:100%;height:100%;z-index:-1"></canvas>',
        "<script>",
        "(function(){",
        "  var c=document.getElementById('live'),x=c.getContext('2d'),W,H,mx=.5,my=.5,t=0;",
        "  var cols=['#C49A5A','#3B2A1A','#2B3138'];",
        "  function size(){W=c.width=innerWidth/2;H=c.height=innerHeight/2}size();addEventListener('resize',size);",
        "  addEventListener('pointermove',function(e){mx=e.clientX/innerWidth;my=e.clientY/innerHeight});",
        "  (function loop(){",
        "    t+=.004;x.fillStyle='#0F0F0E';x.fillRect(0,0,W,H);",
        "    cols.forEach(function(col,i){",
        "      var a=t*(1+i*.3)+i*2.1,px=(.5+Math.cos(a)*.3)*W*.6+mx*W*.4,py=(.5+Math.sin(a*1.3)*.3)*H*.6+my*H*.4;",
        "      var g=x.createRadialGradient(px,py,0,px,py,Math.max(W,H)*(.35+i*.06));",
        "      g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);",
        "    });",
        "    requestAnimationFrame(loop);",
        "  })();",
        "})();",
        "<\/script>"
      ].join("\n") },
    { id: "scrolltone", name: "Color por scroll", desc: "El fondo de la página cambia de color, suave, al pasar de una sección a otra. Es el efecto de esta web.",
      stage: '<div class="demo-gradient" data-demo-tone></div><span class="demo-gradient-label">Mueve el cursor → simula el scroll</span>',
      code: [
        '<section data-bg="#0F0F0E" data-fg="#ECE7DD" style="min-height:100vh">Uno</section>',
        '<section data-bg="#E8E3D8" data-fg="#141412" style="min-height:100vh">Dos</section>',
        '<section data-bg="#1E1712" data-fg="#EFE6DA" style="min-height:100vh">Tres</section>',
        "<script>",
        "(function(){",
        "  var s=[].slice.call(document.querySelectorAll('[data-bg]'));",
        "  function hex(h){h=h.replace('#','');return [0,2,4].map(function(i){return parseInt(h.substr(i,2),16)})}",
        "  function mix(a,b,t){return 'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*t)}).join(',')+')'}",
        "  function upd(){",
        "    var y=scrollY+innerHeight/2;",
        "    for(var i=0;i<s.length;i++){",
        "      var r=s[i].getBoundingClientRect(),top=r.top+scrollY;",
        "      if(y>=top&&y<top+r.height){",
        "        var n=s[i+1]||s[i],t=Math.max(0,((y-top)/r.height-.65)/.35);t=t*t*(3-2*t);",
        "        document.body.style.backgroundColor=mix(hex(s[i].dataset.bg),hex(n.dataset.bg),t);",
        "        document.body.style.color=mix(hex(s[i].dataset.fg),hex(n.dataset.fg),t);",
        "        break;",
        "      }",
        "    }",
        "  }",
        "  addEventListener('scroll',upd,{passive:true});upd();",
        "})();",
        "<\/script>"
      ].join("\n") },
    { id: "book", name: "Revista que pasa página", noUse: true, tall: true,
      desc: "Tu catálogo, carta o portafolio como una revista de verdad: las páginas giran en 3D al tocar, deslizar o usar las flechas. Aquí dentro va mi propio portafolio.",
      stage: '<div class="demo-book" data-demo-book></div><button type="button" class="demo-book-open" data-book-open>Ver en grande ⤢</button>',
      code: "" }
  ];

  const PLAY_SVG = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>';

  /* Mi portafolio como revista (efecto "Revista que pasa página") */
  const BOOK_T = {
    es: { kicker: "Portafolio", sub: "Webs · Apps · Juegos · Imagen con IA", ed: "Editorial", edH: "Webs que se ven, se tocan y venden.", edP: "Soy Franco. Hago webs y herramientas para bares, restaurantes y tiendas de Lisboa: rápidas, bonitas y fáciles de cambiar.", idx: "En este número", end: "¿Hablamos?", endH: "Tu negocio puede ser la próxima página.", endP: "Cuéntame qué necesitas y te enseño una muestra con tu marca, sin compromiso.", cta: "Contrátame →", quote: "Cada web empieza con una visita al local.", hint: "Toca o desliza para pasar página" },
    pt: { kicker: "Portefólio", sub: "Sites · Apps · Jogos · Imagem com IA", ed: "Editorial", edH: "Sites que se veem, se tocam e vendem.", edP: "Sou o Franco. Faço sites e ferramentas para bares, restaurantes e lojas de Lisboa: rápidos, bonitos e fáceis de mudar.", idx: "Nesta edição", end: "Falamos?", endH: "O teu negócio pode ser a próxima página.", endP: "Diz-me o que precisas e mostro-te uma amostra com a tua marca, sem compromisso.", cta: "Contrata-me →", quote: "Cada site começa com uma visita ao espaço.", hint: "Toca ou desliza para virar a página" },
    en: { kicker: "Portfolio", sub: "Websites · Apps · Games · AI imagery", ed: "Editorial", edH: "Websites people see, touch and buy from.", edP: "I'm Franco. I build websites and tools for bars, restaurants and shops in Lisbon: fast, beautiful and easy to change.", idx: "In this issue", end: "Shall we talk?", endH: "Your business could be the next page.", endP: "Tell me what you need and I'll show you a sample with your brand, no strings attached.", cta: "Hire me →", quote: "Every website starts with a visit to the venue.", hint: "Tap or swipe to turn the page" }
  };
  function portfolioPages() {
    const T = BOOK_T[LANG] || BOOK_T.es;
    const works = (data.works || []).filter(w => w.image && w.status !== "fabricando").map(wl);
    const num = (n) => '<span class="bfp-num">' + n + "</span>";
    const pages = [];
    pages.push('<div class="bfp bfp-cover"><p class="bfp-k">' + esc(T.kicker) + " · " + new Date().getFullYear() + '</p><h2 class="bfp-logo">Brito<br>Factory</h2><p class="bfp-sub">' + esc(T.sub) + '</p><p class="bfp-by">Franco Brito · Lisboa</p></div>');
    pages.push('<div class="bfp bfp-text"><p class="bfp-k">' + esc(T.ed) + '</p><h3 class="bfp-h">' + esc(T.edH) + '</h3><p class="bfp-p">' + esc(T.edP) + '</p><p class="bfp-k bfp-k2">' + esc(T.idx) + '</p><ol class="bfp-idx">' +
      works.map((w, i) => "<li><span>" + esc(w.title) + "</span><i></i><b>" + (i + 3) + "</b></li>").join("") + "</ol>" + num(2) + "</div>");
    works.forEach((w, i) => {
      pages.push('<div class="bfp bfp-work"><div class="bfp-img"><img src="' + esc(w.image) + '" alt="" loading="lazy" draggable="false"></div><div class="bfp-body"><p class="bfp-k">' +
        esc(tr("status_" + w.status)) + " · " + esc(w.year) + '</p><h3 class="bfp-t">' + esc(w.title) + "</h3>" + (w.client ? '<p class="bfp-c">' + esc(w.client) + "</p>" : "") +
        '<p class="bfp-p">' + esc(w.summary || "") + "</p></div>" + num(i + 3) + "</div>");
    });
    if (pages.length % 2 === 1) pages.push('<div class="bfp bfp-quote"><p>“' + esc(T.quote) + '”</p><span>— Franco</span>' + num(pages.length + 1) + "</div>");
    pages.push('<div class="bfp bfp-text bfp-end"><p class="bfp-k">' + esc(T.end) + '</p><h3 class="bfp-h">' + esc(T.endH) + '</h3><p class="bfp-p">' + esc(T.endP) + '</p><span class="bfp-cta">' + esc(T.cta) + "</span>" + num(pages.length + 1) + "</div>");
    pages.push('<div class="bfp bfp-cover bfp-backcover"><span class="bfp-mark">BF</span><p class="bfp-by">brito factory</p></div>');
    return pages;
  }
  function openBookModal() {
    if (!window.BFBook || document.querySelector(".book-modal")) return;
    const T = BOOK_T[LANG] || BOOK_T.es;
    const m = document.createElement("div"); m.className = "book-modal";
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Portafolio en forma de revista");
    m.innerHTML = '<button type="button" class="book-close" aria-label="Cerrar">✕</button><div class="book-stage"></div>' +
      '<div class="book-bar"><button type="button" class="book-nav" data-bk="-1" aria-label="Anterior">←</button><span class="book-count"></span><button type="button" class="book-nav" data-bk="1" aria-label="Siguiente">→</button></div><p class="book-hint">' + esc(T.hint) + "</p>";
    document.body.appendChild(m); document.documentElement.classList.add("book-open");
    const cnt = $(".book-count", m);
    const bk = window.BFBook($(".book-stage", m), portfolioPages(), { fill: 0.94, label: "Portafolio de Franco Brito", onchange: (c, n, lab) => { cnt.textContent = lab; } });
    const onEsc = (e) => { if (e.key === "Escape") close(); };
    const close = () => { bk.destroy(); m.remove(); document.documentElement.classList.remove("book-open"); removeEventListener("keydown", onEsc); };
    addEventListener("keydown", onEsc);
    m.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) { if (e.target === m) close(); return; } if (b.classList.contains("book-close")) close(); else if (b.dataset.bk) (b.dataset.bk === "1" ? bk.next : bk.prev)(); });
    requestAnimationFrame(() => m.classList.add("is-on")); $(".book-stage", m).focus();
  }
  // Código copiable del efecto: el motor real + una revista de ejemplo
  let bookPedido = false;
  function cargarBook() { if (bookPedido) return; bookPedido = true; fetch("lib/flipbook.js").then(r => r.ok ? r.text() : "").then(src => {
    const f = FX.find(x => x.id === "book"); if (!f || !src) return;
    f.code = [
      '<div id="revista" style="width:100%;height:80vh"></div>',
      "<style>",
      ".pg{position:absolute;inset:0;padding:10cqw;font:400 5cqw/1.4 Georgia,serif}",
      ".pg h2{font-size:14cqw;line-height:1;margin:0 0 4cqw}",
      ".pg.dark{background:#111;color:#E8C88A}",
      "</style>",
      "<script>", src.trim(),
      "BFBook(document.getElementById('revista'), [",
      "  '<div class=\"pg dark\"><h2>Mi revista</h2><p>Toca para abrir</p></div>',",
      "  '<div class=\"pg\"><h2>Página 2</h2><p>Escribe aquí.</p></div>',",
      "  '<div class=\"pg\"><h2>Página 3</h2><p>Pon fotos con &lt;img&gt;.</p></div>',",
      "  '<div class=\"pg\"><h2>Página 4</h2></div>',",
      "  '<div class=\"pg\"><h2>Página 5</h2></div>',",
      "  '<div class=\"pg dark\"><h2>Fin</h2></div>'",
      "], { auto: false });",
      "<\/script>"
    ].join("\n");
  }).catch(() => {}); }

  const storeRender = {
    iconos(inHub) {
      return '<div class="store-grid icons">' + ICONS.map(([id, name, body]) =>
        '<div class="item icon-tile' + (inHub && hub.icon === id ? " is-on" : "") + '"><div class="glyph">' + ICON_WRAP(body) + "</div>" +
        '<div><p class="item-name">' + esc(name) + '</p><div class="item-actions">' +
        (inHub ? '<button type="button" class="mini mini-solid" data-hub-ico="' + id + '">' + tr(hub.icon === id ? "inUse" : "useIt") + "</button>" : "") +
        '<button type="button" class="mini" data-copy-icon="' + id + '">' + tr("copy") + '</button>' +
        '<button type="button" class="mini" data-dl-icon="' + id + '">.svg</button></div></div></div>').join("") + "</div>";
    },
    sonidos(inHub) {
      return '<div class="store-grid sounds">' + SOUNDS.map(s =>
        '<div class="item sound-row' + (inHub && hub.snd === s.id ? " is-on" : "") + '"><button type="button" class="play" data-play="' + s.id + '" aria-label="Escuchar ' + esc(s.name) + '">' + PLAY_SVG + "</button>" +
        '<div class="sound-info"><p class="sound-title">' + esc(s.name) + '</p><canvas class="wave" data-wave="' + s.id + '" aria-hidden="true"></canvas><p class="item-name">' + esc(s.use) + "</p></div>" +
        (inHub ? '<button type="button" class="mini mini-solid" data-hub-snd="' + s.id + '">' + tr(hub.snd === s.id ? "inUse" : "useIt") + "</button>" : "") +
        '<button type="button" class="mini" data-dl-sound="' + s.id + '">.wav</button></div>').join("") + "</div>";
    },
    efectos(inHub) {
      return '<div class="store-grid effects">' + FX.map(f =>
        '<div class="item effect-row' + (inHub && hub.fx === f.id ? " is-on" : "") + (f.tall ? " is-tall" : "") + '"><div class="effect-stage" data-stage="' + f.id + '">' + f.stage + "</div>" +
        '<div class="effect-copy"><h3>' + esc(f.name) + "</h3><p>" + esc(f.desc) + '</p><div class="item-actions" style="margin-top:1rem">' +
        (inHub && !f.noUse ? '<button type="button" class="mini mini-solid" data-hub-fx="' + f.id + '">' + tr(hub.fx === f.id ? "inUse" : "useSite") + "</button>" : "") +
        '<button type="button" class="mini" data-copy-fx="' + f.id + '">' + tr("copyCode") + '</button>' +
        '<button type="button" class="mini" data-dl-fx="' + f.id + '">.html</button></div></div></div>').join("") + "</div>";
    },
    paletas() {
      return '<div class="store-grid palettes">' + (data.themes || data.palettes || []).map((p, i) =>
        '<div class="item palette-row"><div class="swatches">' + p.colors.map((c, j) => {
          const light = hex(c).reduce((a, b) => a + b, 0) > 400;
          return '<button type="button" class="swatch" data-copy-hex="' + c + '" style="background:' + c + ";color:" + (light ? "#141412" : "#ECE7DD") + '" aria-label="Copiar ' + c + '"><span>' + c + "</span></button>";
        }).join("") + '</div><div class="palette-head"><p class="item-name">' + esc(p.name) + '</p><button type="button" class="mini" data-copy-pal="' + i + '">' + tr("copyCss") + '</button></div></div>').join("") + "</div>";
    }
  };

  let demoTasks = [];
  function mountDemos(panel) {
    demoTasks = [];
    (panel.__books || []).forEach(b => b.destroy());
    panel.__books = $$("[data-demo-book]", panel).map(el => window.BFBook ? window.BFBook(el, portfolioPages(), { auto: true, single: false, fill: 0.86, every: 2400, label: "Portafolio de Franco Brito en forma de revista" }) : null).filter(Boolean);
    $$("[data-demo-flex]", panel).forEach(el => demoTasks.push(flexEngine(el, { base: 220, max: 900, radius: 1.3, ease: 0.12 })));
    // Botón magnético: con ratón responde a ti; sin ratón, un cursor falso lo "atrae" solo (como un vídeo)
    $$("[data-demo-magnet]", panel).forEach(el => {
      magnetize(el, 0.32);
      const stage = el.parentElement; let inside = false;
      stage.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") inside = true; });
      stage.addEventListener("pointerleave", () => { inside = false; el.style.transform = ""; });
      const dot = document.createElement("span"); dot.className = "demo-dot"; dot.setAttribute("aria-hidden", "true"); stage.appendChild(dot);
      let ox = 0, oy = 0;
      demoTasks.push((t) => {
        dot.style.opacity = inside ? "0" : "1";
        if (inside) return;
        const W = stage.clientWidth, H = stage.clientHeight; if (!W) return;
        const px = W / 2 + Math.sin(t * 0.9) * W * 0.32, py = H / 2 + Math.sin(t * 1.6) * H * 0.3;
        dot.style.transform = "translate(" + px + "px," + py + "px)";
        const dx = px - W / 2, dy = py - H / 2, near = Math.hypot(dx, dy) < 110 ? 1 : 0;
        ox += (dx * 0.3 * near - ox) * 0.12; oy += (dy * 0.42 * near - oy) * 0.12;
        el.style.transition = "none"; el.style.transform = "translate(" + ox + "px," + oy + "px)";
      });
    });
    $$("[data-demo-mesh]", panel).forEach(cv => {
      const x = cv.getContext("2d"), cols = ["#C49A5A", "#3B2A1A", "#2B3138"];
      let mx = 0.5, my = 0.5, last = -9;
      cv.parentElement.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; last = time; });
      demoTasks.push((t) => {
        const W = cv.width = cv.clientWidth / 2, H = cv.height = cv.clientHeight / 2;
        if (!W || !H) return;
        if (t - last > 2) { mx += (0.5 + Math.sin(t * 0.7) * 0.45 - mx) * 0.05; my += (0.5 + Math.cos(t * 0.9) * 0.4 - my) * 0.05; }
        x.fillStyle = "#0F0F0E"; x.fillRect(0, 0, W, H);
        cols.forEach((col, i) => {
          const a = t * 0.25 * (1 + i * 0.3) + i * 2.1;
          const px = (0.5 + Math.cos(a) * 0.3) * W * 0.6 + mx * W * 0.4, py = (0.5 + Math.sin(a * 1.3) * 0.3) * H * 0.6 + my * H * 0.4;
          const g = x.createRadialGradient(px, py, 0, px, py, Math.max(W, H) * (0.35 + i * 0.06));
          g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
        });
      });
    });
    $$("[data-demo-tone]", panel).forEach(el => {
      const stops = ["#0F0F0E", "#14161A", "#1B1A17", "#E8E3D8", "#1E1712"].map(hex);
      let target = 0, cur = 0, last = -9;
      el.parentElement.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); target = clamp((e.clientX - r.left) / r.width, 0, 1); last = time; });
      const label = el.parentElement.querySelector(".demo-gradient-label");
      if (label && !fineHover) label.textContent = "Así cambia al bajar por la página";
      demoTasks.push((t) => {
        if (t - last > 2) target = (Math.sin(t * 0.5) + 1) / 2;
        cur += (target - cur) * 0.08;
        const f = cur * (stops.length - 1), i = Math.min(Math.floor(f), stops.length - 2), c = mix(stops[i], stops[i + 1], smooth(f - i));
        el.style.background = rgbStr(c);
        if (label) label.style.color = c.reduce((a, b) => a + b, 0) > 400 ? "rgba(20,20,18,.7)" : "rgba(236,231,221,.7)";
      });
    });
  }

  function drawWaves(panel) {
    $$("[data-wave]", panel).forEach(cv => {
      const snd = SOUNDS.find(s => s.id === cv.dataset.wave);
      renderSound(snd).then(buf => {
        const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
        if (!W) return;
        cv.width = W * dpr; cv.height = H * dpr;
        const x = cv.getContext("2d"); x.scale(dpr, dpr);
        x.fillStyle = getComputedStyle(cv).color;
        const d = buf.getChannelData(0), bars = Math.floor(W / 3), step = Math.floor(d.length / bars);
        let peak = 0.0001; for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
        for (let b = 0; b < bars; b++) {
          let m = 0; for (let i = 0; i < step; i++) m = Math.max(m, Math.abs(d[b * step + i] || 0));
          const h = Math.max(1, (m / peak) * H * 0.9);
          x.globalAlpha = 0.35 + 0.65 * (m / peak);
          x.fillRect(b * 3, (H - h) / 2, 2, h);
        }
      }).catch(() => {});
    });
  }

  // Acciones del almacén (copiar, descargar, escuchar). Sirve en la página y en el panel de recursos.
  function storeClick(e) {
    {
      const b = e.target.closest("button");
      if (!b) return;
      const d = b.dataset;
      const icon = (id) => ICONS.find(i => i[0] === id);
      if (d.copyIcon) copy(ICON_WRAP(icon(d.copyIcon)[2]), "SVG copiado ✓");
      else if (d.dlIcon) download(new Blob([ICON_WRAP(icon(d.dlIcon)[2])], { type: "image/svg+xml" }), "bf-" + d.dlIcon + ".svg");
      else if (d.play) {
        b.classList.add("is-playing");
        playSound(d.play, 0.9).then(() => b.classList.remove("is-playing"), () => b.classList.remove("is-playing"));
      } else if (d.dlSound) {
        const s = SOUNDS.find(x => x.id === d.dlSound);
        renderSound(s).then(buf => download(toWav(buf), "bf-" + s.id + ".wav"));
      } else if (d.bookOpen !== undefined) openBookModal();
      else if (d.copyFx) copy(FX.find(f => f.id === d.copyFx).code, "Código copiado ✓");
      else if (d.dlFx) {
        const f = FX.find(x => x.id === d.dlFx);
        const html = "<!doctype html>\n<html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>" + f.name + " — Brito Factory</title></head>\n<body style=\"margin:0;min-height:100vh;display:grid;place-items:center;background:#E8E3D8\">\n" + f.code + "\n</body></html>";
        download(new Blob([html], { type: "text/html" }), "bf-" + f.id + ".html");
      } else if (d.copyHex) copy(d.copyHex, d.copyHex + " copiado ✓");
      else if (d.copyPal) {
        const p = (data.themes || data.palettes)[+d.copyPal];
        copy(":root {\n" + p.colors.map((c, i) => "  --color-" + (i + 1) + ": " + c + ";").join("\n") + "\n}", "Paleta copiada ✓");
      }
    }
  }

  /* =============================================================
     10. ENCARGOS (formulario → WhatsApp / email)
     ============================================================= */
  function initOrder() {
    const form = $("[data-order]"), note = $("[data-order-note]"), c = data.contact || {};
    const ig = $("[data-instagram]"), em = $("[data-email]");
    if (ig && c.instagram) ig.href = c.instagram;
    if (em) { if (c.email) em.href = "mailto:" + c.email; else em.remove(); }
    const yr = $("[data-year]"); if (yr) yr.textContent = new Date().getFullYear();
    if (!form) return;
    const btn = form.querySelector('[type="submit"]');
    if (!c.whatsapp && c.email && btn) btn.textContent = "Enviar por email";

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const nombre = String(fd.get("nombre") || "").trim(), msg = String(fd.get("mensaje") || "").trim();
      const que = $$(".order-lines input:checked").map(i => (i.nextElementSibling || i).textContent.trim());
      if (!nombre || !msg) {
        note.textContent = tr("formMissing"); note.classList.add("is-warn");
        ui("error", 0.4);
        (nombre ? form.mensaje : form.nombre).focus();
        return;
      }
      note.classList.remove("is-warn");
      const text = tr("msgHi") + " " + nombre + "." + (que.length ? " " + tr("msgNeed") + " " + que.join(", ") + "." : "") + "\n\n" + msg;
      if (c.whatsapp) {
        window.open("https://wa.me/" + c.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(text), "_blank", "noopener");
      } else if (c.email) {
        location.href = "mailto:" + c.email + "?subject=" + encodeURIComponent("Encargo — " + nombre) + "&body=" + encodeURIComponent(text);
      } else {
        copy(text, "Mensaje copiado ✓");
        note.textContent = tr("formNoWa");
        return;
      }
      ui("exito", 0.4);
      note.textContent = tr("formSent");
    });
  }

  /* =============================================================
     11. COLORES DE LA CASA — carrusel de paletas que recolorea todo
     ============================================================= */
  const THEMES = data.themes || [];
  let themeIdx = 0, elegido = false;

  // Convierte 4 colores (profundo → claro) en los colores de cada sección
  function themeRoles(t) {
    const [c1, c2, c3, c4] = t.colors.map(hex);
    const BLACK = [0, 0, 0], WHITE = [255, 255, 255], INK = hex("#121212"), PAPER = hex("#FAF8F4");
    const base = mix(hex("#0D0D0E"), c1, 0.10);
    const dark = (bg) => ({ bg, fg: mix(c4, WHITE, 0.55), acc: c3 });
    const light = (bg) => ({ bg, fg: mix(INK, c1, 0.28), acc: mix(c1, BLACK, 0.22) });
    return {
      base: dark(base),
      deep: dark(mix(base, c1, 0.16)),
      warm: dark(mix(base, c2, 0.12)),
      rich: dark(mix(base, c1, 0.30)),
      light: light(mix(c4, PAPER, 0.35)),
      light2: light(mix(c4, c3, 0.22)),
      acc2: c2
    };
  }

  function applyTheme(i, opts) {
    if (!THEMES.length) return;
    themeIdx = (i + THEMES.length) % THEMES.length;
    const t = THEMES[themeIdx], auto = opts && opts.auto;
    if (!auto && !(opts && opts.silent)) elegido = true; // la persona ha escogido: el ciclo para
    if (t.original) {
      sections.forEach(s => { s.bg = s.orig.bg; s.fg = s.orig.fg; s.acc = s.orig.acc; });
      tone.tAcc2 = hex(t.colors[1]);
    } else {
      const r = themeRoles(t);
      sections.forEach(s => { const c = r[s.role] || r.base; s.bg = c.bg; s.fg = c.fg; s.acc = c.acc; });
      tone.tAcc2 = r.acc2;
    }
    if (tone.retarget) tone.retarget();
    if (!auto) try {
      localStorage.setItem("bf-theme", t.id);
      const s0 = sections[0]; // color de la portada: lo usa la entrada en la próxima visita
      if (t.original || !s0) localStorage.removeItem("bf-tono");
      else localStorage.setItem("bf-tono", JSON.stringify({ "--bg": rgbStr(s0.bg), "--fg": rgbStr(s0.fg), "--acc": rgbStr(s0.acc) }));
    } catch (_) {}

    // Interfaz: nombre, punto del menú, tarjeta activa
    $$("[data-theme-name]").forEach(el => el.textContent = t.name);
    $$("[data-mock], [data-hub]").forEach(m => t.colors.forEach((c, k) => m.style.setProperty("--p" + (k + 1), c)));
    $$(".hpal").forEach(c => c.classList.toggle("is-on", +c.dataset.theme === themeIdx));
    if (window.__bfHubCombo) window.__bfHubCombo();
    const sw = $("[data-theme-swatch]");
    if (sw) sw.style.background = "conic-gradient(" + t.colors.concat(t.colors[0]).join(",") + ")";
    const track = $("[data-pal-track]");
    if (track) {
      $$(".pal-card", track).forEach((c, k) => { const on = k === themeIdx; c.classList.toggle("is-on", on); c.setAttribute("aria-selected", String(on)); });
      const card = $$(".pal-card", track)[themeIdx];
      if (card && !(opts && opts.silent)) {
        const left = card.offsetLeft - (track.clientWidth - card.clientWidth) / 2;
        track.scrollTo({ left, behavior: "smooth" });
      }
    }
    if (!auto && !(opts && opts.silent)) { toast(tr("colorT") + ": " + t.name); ui("tic", 0.12); }
  }

  // Los colores cambian solos cada 5 s (Medianoche, Bosque, Coral… hasta dar la vuelta) mientras nadie elija uno.
  // Esperan con la entrada, en otra pestaña, con un panel abierto o escribiendo en el formulario
  const CADA = 5000;
  function initCiclo() {
    if (THEMES.length < 2 || matchMedia("not all").matches) return;
    let primero = THEMES.findIndex(t => t.id === "medianoche");
    const id = setInterval(() => {
      if (elegido) return clearInterval(id);
      const a = document.activeElement;
      if (document.hidden || window.__bfEntrada || document.querySelector("dialog[open]") || (a && a.matches("input, textarea"))) return;
      applyTheme(primero >= 0 ? primero : themeIdx + 1, { auto: true }); primero = -1;
    }, CADA);
  }

  function initThemes() {
    const track = $("[data-pal-track]");
    if (!THEMES.length) return;
    if (track && !track.querySelector(".pal-card")) {
      track.innerHTML = THEMES.map((t, i) => {
        const vars = t.colors.map((c, k) => "--c" + (k + 1) + ":" + c).join(";");
        return '<div class="pal-card" role="option" tabindex="0" aria-selected="false" data-theme="' + i + '" style="' + vars + '">' +
          '<span class="pal-name">' + esc(t.name) + (t.original ? ' <small>original</small>' : "") + "</span>" +
          '<span class="pal-dots" aria-hidden="true">' + t.colors.map(c => '<i style="background:' + c + '"></i>').join("") + "</span>" +
          '<span class="pal-hexes">' + t.colors.map(c => '<button type="button" data-pal-hex="' + c + '" aria-label="Copiar ' + c + '">' + c.replace("#", "") + "</button>").join("") + "</span>" +
          '<span class="pal-bar" aria-hidden="true"></span>' +
          "</div>";
      }).join("");

      track.addEventListener("click", (e) => {
        const hx = e.target.closest("[data-pal-hex]");
        if (hx) { copy(hx.dataset.palHex, hx.dataset.palHex + " copiado ✓"); return; }
        const card = e.target.closest(".pal-card");
        if (card) applyTheme(+card.dataset.theme);
      });
      track.addEventListener("keydown", (e) => {
        const card = e.target.closest(".pal-card");
        if (!card) return;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); applyTheme(+card.dataset.theme); }
        if (e.key === "ArrowRight") { e.preventDefault(); applyTheme(themeIdx + 1); $$(".pal-card", track)[themeIdx].focus({ preventScroll: true }); }
        if (e.key === "ArrowLeft") { e.preventDefault(); applyTheme(themeIdx - 1); $$(".pal-card", track)[themeIdx].focus({ preventScroll: true }); }
      });
      // Arrastrar con el ratón para deslizar el carrusel
      let down = false, sx = 0, sl = 0, moved = 0;
      track.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; });
      addEventListener("pointermove", (e) => { if (!down) return; moved = Math.abs(e.clientX - sx); track.scrollLeft = sl - (e.clientX - sx); if (moved > 6) track.classList.add("is-drag"); });
      addEventListener("pointerup", () => { down = false; setTimeout(() => track.classList.remove("is-drag"), 0); });
      track.addEventListener("click", (e) => { if (moved > 6) { e.stopImmediatePropagation(); moved = 0; } }, true);
    }
    // Web de ejemplo: versión oscura / clara
    const mock = $("[data-mock]");
    $$("[data-mock-mode]").forEach(b => b.addEventListener("click", () => {
      $$("[data-mock-mode]").forEach(x => x.classList.toggle("is-on", x === b));
      if (mock) mock.dataset.mode = b.dataset.mockMode;
    }));
    // "Quiero mi web en ..." → deja el mensaje medio escrito
    const want = $("[data-want-palette]");
    if (want) want.addEventListener("click", () => {
      const ta = $('[data-order] textarea[name="mensaje"]'), box = $('.order-lines input[value="una web"]');
      if (box) box.checked = true;
      if (ta && !ta.value.trim()) ta.value = "Me gusta la paleta " + THEMES[themeIdx].name + " para mi web. Mi negocio es…";
    });

    const prev = $("[data-pal-prev]"), next = $("[data-pal-next]"), cyc = $("[data-theme-cycle]");
    hubApplyTheme = applyTheme; hubThemeIdx = () => themeIdx;
    if (prev) prev.addEventListener("click", () => applyTheme(themeIdx - 1));
    if (next) next.addEventListener("click", () => applyTheme(themeIdx + 1));
    if (cyc) cyc.addEventListener("click", () => applyTheme(themeIdx + 1));

    let saved = 0;
    try { const id = localStorage.getItem("bf-theme"); const k = THEMES.findIndex(t => t.id === id); if (k > 0) saved = k; } catch (_) {}
    applyTheme(saved, { silent: true });
    if (track && saved) requestAnimationFrame(() => { const c = $$(".pal-card", track)[saved]; if (c) track.scrollLeft = c.offsetLeft - (track.clientWidth - c.clientWidth) / 2; });
  }

  /* =============================================================
     12. RECURSOS VISUALES — panel completo
     ============================================================= */
  var hubApplyTheme = null, hubThemeIdx = () => 0;

  // --- Tipografías (parejas título + texto) ---
  const FONTS = [
    { id: "moderno",    name: "Moderno",     tag: "Limpio · tecnológico", d: ["Space Grotesk", "wght@500;700"], b: ["Inter", "wght@400;600"], dw: 700, dg: "sans-serif", bg: "sans-serif" },
    { id: "editorial",  name: "Editorial",   tag: "Revista · elegante",   d: ["Playfair Display", "wght@600;800"], b: ["Lato", "wght@400;700"], dw: 800, dg: "serif", bg: "sans-serif" },
    { id: "minimal",    name: "Minimalista", tag: "Calma · espacio",      d: ["Manrope", "wght@300;700"], b: ["Manrope", "wght@300;700"], dw: 300, dg: "sans-serif", bg: "sans-serif" },
    { id: "rigido",     name: "Rígido",      tag: "Industrial · deporte", d: ["Bebas Neue", "wght@400"], b: ["Barlow", "wght@400;600"], dw: 400, dg: "sans-serif", bg: "sans-serif" },
    { id: "artistico",  name: "Artístico",   tag: "Suave · con carácter", d: ["Fraunces", "ital,wght@0,700;1,400"], b: ["Work Sans", "wght@400;600"], dw: 400, ds: "italic", dg: "serif", bg: "sans-serif" },
    { id: "lujo",       name: "Lujo",        tag: "Clásico · premium",    d: ["Cormorant Garamond", "wght@500;700"], b: ["Montserrat", "wght@400;600"], dw: 600, dg: "serif", bg: "sans-serif" },
    { id: "retro",      name: "Retro",       tag: "Años 70 · cálido",     d: ["Shrikhand", "wght@400"], b: ["DM Sans", "wght@400;700"], dw: 400, dg: "cursive", bg: "sans-serif" },
    { id: "tecnico",    name: "Técnico",     tag: "Código · preciso",     d: ["JetBrains Mono", "wght@500;700"], b: ["IBM Plex Sans", "wght@400;600"], dw: 700, dg: "monospace", bg: "sans-serif" },
    { id: "brutal",     name: "Brutalista",  tag: "Pesado · directo",     d: ["Archivo Black", "wght@400"], b: ["Archivo", "wght@400;600"], dw: 400, dg: "sans-serif", bg: "sans-serif" },
    { id: "fino",       name: "Fino",        tag: "Delicado · moda",      d: ["Italiana", "wght@400"], b: ["Jost", "wght@300;500"], dw: 400, dg: "serif", bg: "sans-serif" },
    { id: "juego",      name: "Juego",       tag: "Divertido · gamer",    d: ["Bungee", "wght@400"], b: ["Nunito", "wght@400;700"], dw: 400, dg: "sans-serif", bg: "sans-serif" },
    { id: "vanguardia", name: "Vanguardia",  tag: "Arte · diseño",        d: ["Syne", "wght@700;800"], b: ["Inter", "wght@400;600"], dw: 800, dg: "sans-serif", bg: "sans-serif" }
  ];
  const famQ = (f) => f[0].replace(/ /g, "+") + ":" + f[1];
  const fontURL = (list) => "https://fonts.googleapis.com/css2?family=" +
    Array.from(new Set(list.flatMap(f => [famQ(f.d), famQ(f.b)]))).join("&family=") + "&display=swap";
  let fontsLoaded = false;
  function loadFonts() {
    if (fontsLoaded) return; fontsLoaded = true;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = fontURL(FONTS); document.head.appendChild(l);
  }
  const fStack = (f) => ({ d: "'" + f.d[0] + "', " + f.dg, b: "'" + f.b[0] + "', " + f.bg });

  // --- Escalas de tamaño ---
  const SCALES = [
    { id: "compacta",    name: "Compacta",    r: 1.125, tag: "Apps y paneles" },
    { id: "equilibrada", name: "Equilibrada", r: 1.25,  tag: "Webs de negocio" },
    { id: "editorial",   name: "Editorial",   r: 1.333, tag: "Blogs y revistas" },
    { id: "impacto",     name: "Impacto",     r: 1.5,   tag: "Portadas con fuerza" },
    { id: "dorada",      name: "Áurea",       r: 1.618, tag: "Proporción dorada" },
    { id: "monumental",  name: "Monumental",  r: 1.8,   tag: "Carteles y moda" }
  ];

  // --- Botones ---
  const BTNS = [
    { id: "pildora",   name: "Píldora",    tag: "Moderno",    css: "border-radius:999px;background:var(--accent);color:#141414;" },
    { id: "recto",     name: "Recto",      tag: "Rígido",     css: "border-radius:2px;background:var(--accent);color:#141414;text-transform:uppercase;letter-spacing:.12em;" },
    { id: "contorno",  name: "Contorno",   tag: "Minimal",    css: "border-radius:999px;background:transparent;color:var(--accent);box-shadow:inset 0 0 0 1.5px var(--accent);" },
    { id: "brutal",    name: "Brutal",     tag: "Brutalista", css: "border-radius:0;background:var(--accent);color:#141414;border:2px solid #111;box-shadow:4px 4px 0 #111;" },
    { id: "cristal",   name: "Cristal",    tag: "Elegante",   css: "border-radius:14px;background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(8px);" },
    { id: "subrayado", name: "Subrayado",  tag: "Editorial",  css: "border-radius:0;background:none;color:var(--accent);padding-inline:0;border-bottom:2px solid var(--accent);" },
    { id: "degradado", name: "Degradado",  tag: "Llamativo",  css: "border-radius:999px;background:linear-gradient(120deg,var(--c1),var(--c2),var(--c3));color:#fff;" },
    { id: "neon",      name: "Neón",       tag: "Nocturno",   css: "border-radius:999px;background:none;color:var(--accent);box-shadow:0 0 0 1.5px var(--accent),0 0 18px var(--accent);text-shadow:0 0 8px var(--accent);" },
    { id: "suave",     name: "Suave",      tag: "Amable",     css: "border-radius:12px;background:color-mix(in srgb,var(--accent) 22%,transparent);color:var(--accent);" },
    { id: "flecha",    name: "Con flecha", tag: "Directo",    css: "border-radius:999px;background:var(--accent);color:#141414;} .btn::after{content:' →';" }
  ];

  // --- Fondos ---
  const BGS = [
    { id: "malla",      name: "Malla de color", tag: "Suave · moderno", css: "background:radial-gradient(60% 90% at 85% 10%,var(--c2),transparent 70%),radial-gradient(50% 70% at 100% 100%,var(--c3),transparent 70%),radial-gradient(50% 60% at 0% 100%,var(--c1),transparent 70%),#0e0e0f;" },
    { id: "aurora",     name: "Aurora",         tag: "Animado",         css: "background:conic-gradient(from var(--a) at 60% 40%,var(--c1),var(--c2),var(--c3),var(--c2),var(--c1));animation:aurora 9s linear infinite;} @property --a{syntax:'<angle>';inherits:false;initial-value:0deg} @keyframes aurora{to{--a:360deg}" },
    { id: "cuadricula", name: "Cuadrícula",     tag: "Técnico",         css: "background:linear-gradient(var(--c3) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,var(--c3) 1px,transparent 1px) 0 0/22px 22px,#0e0e0f;" },
    { id: "puntos",     name: "Puntos",         tag: "Minimal",         css: "background:radial-gradient(var(--c3) 1.2px,transparent 1.6px) 0 0/16px 16px,#0e0e0f;" },
    { id: "rayas",      name: "Rayas",          tag: "Rígido",          css: "background:repeating-linear-gradient(-45deg,var(--c2) 0 10px,transparent 10px 22px),#0e0e0f;" },
    { id: "ondas",      name: "Ondas",          tag: "Artístico",       css: "background:repeating-radial-gradient(circle at 100% 0%,transparent 0 14px,var(--c3) 14px 15px),#0e0e0f;" },
    { id: "diagonal",   name: "Corte diagonal", tag: "Atrevido",        css: "background:linear-gradient(135deg,var(--c2) 0 48%,var(--c3) 48% 52%,transparent 52%),#0e0e0f;" },
    { id: "grano",      name: "Grano",          tag: "Analógico",       css: "background:linear-gradient(160deg,var(--c2),var(--c1));" },
    { id: "foco",       name: "Foco",           tag: "Escenario",       css: "background:radial-gradient(circle at 50% 120%,var(--c3),var(--c2) 35%,transparent 70%),#0e0e0f;" },
    { id: "liso",       name: "Liso",           tag: "Sin adornos",     css: "background:#0e0e0f;" }
  ];

  // --- Punteros ---
  const CURS = [
    { id: "original", name: "De la casa", tag: "Punto que invierte el color", css: "width:10px;height:10px;border-radius:50%;background:#fff;mix-blend-mode:difference;" },
    { id: "punto",    name: "Punto",      tag: "Mínimo",            css: "width:8px;height:8px;border-radius:50%;background:#C49A5A;" },
    { id: "anillo",   name: "Anillo",     tag: "Elegante · lento",  css: "width:36px;height:36px;border-radius:50%;border:1.5px solid #fff;" },
    { id: "mira",     name: "Mira",       tag: "Técnico · rígido",  css: "width:30px;height:30px;background:linear-gradient(#fff,#fff) center/1.5px 100% no-repeat,linear-gradient(#fff,#fff) center/100% 1.5px no-repeat;mix-blend-mode:difference;" },
    { id: "mancha",   name: "Mancha de luz", tag: "Artístico",      css: "width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(196,154,90,.55),transparent 65%);mix-blend-mode:screen;" },
    { id: "texto",    name: "Etiqueta VER", tag: "Para galerías",   css: "width:64px;height:64px;border-radius:50%;background:#C49A5A;display:grid;place-items:center;font:700 10px sans-serif;letter-spacing:.18em;color:#111;} .cur::after{content:'VER';" },
    { id: "estela",   name: "Estela",     tag: "Divertido",         css: "width:10px;height:10px;border-radius:50%;background:#C49A5A;" },
    { id: "flecha",   name: "Flecha propia", tag: "Clásico con estilo", css: "" }
  ];

  // --- Música generada (bucles) ---
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const nz = (ctx) => ctx.__nz || (ctx.__nz = noiseBuf(ctx, 1));
  function mKick(ctx, out, t, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); env(g.gain, t, 0.002, v || 0.9, 0.32); o.connect(g).connect(out); o.start(t); o.stop(t + 0.4); }
  function mNoise(ctx, out, t, v, type, f, dec) { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nz(ctx); fl.type = type; fl.frequency.value = f; env(g.gain, t, 0.001, v, dec); s.connect(fl).connect(g).connect(out); s.start(t, Math.random() * 0.5, dec + 0.05); }
  const mSnare = (ctx, out, t, v) => mNoise(ctx, out, t, v || 0.35, "bandpass", 1800, 0.16);
  const mHat = (ctx, out, t, v) => mNoise(ctx, out, t, v || 0.12, "highpass", 7000, 0.04);
  function mNote(ctx, out, type, m, t, dur, v, cut, atk) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = mtof(m);
    let node = o;
    if (cut) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cut; o.connect(f); node = f; }
    const a = atk || 0.01;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    node.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  const LOOPS = [
    { id: "ambiente", name: "Ambiente", tag: "Calma · fondo de web", bpm: 60, bars: 4, build(ctx, out, t0, b) {
      const ch = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]];
      ch.forEach((c, i) => c.forEach(m => { mNote(ctx, out, "triangle", m, t0 + i * 4 * b, 4.6 * b, 0.05, 1300, 1.2); mNote(ctx, out, "sine", m + 12, t0 + i * 4 * b, 4.2 * b, 0.02, 0, 1.4); }));
      [76, 74, 72, 69, 72, 74, 76, 79].forEach((m, i) => mNote(ctx, out, "sine", m, t0 + i * 2 * b + b, 1.6, 0.045));
    } },
    { id: "lofi", name: "Lo-fi", tag: "Relajado · para estudiar", bpm: 78, bars: 2, build(ctx, out, t0, b) {
      const ch = [[53, 57, 60, 64], [52, 55, 59, 62]];
      for (let bar = 0; bar < 2; bar++) {
        const s = t0 + bar * 4 * b;
        [0, 2.5].forEach(x => mKick(ctx, out, s + x * b, 0.8));
        [1, 3].forEach(x => mSnare(ctx, out, s + x * b, 0.22));
        for (let h = 0; h < 8; h++) mHat(ctx, out, s + h * 0.5 * b + (h % 2 ? 0.07 * b : 0), 0.07);
        ch[bar].forEach(m => { mNote(ctx, out, "triangle", m, s, 1.8 * b, 0.045, 900, 0.03); mNote(ctx, out, "triangle", m, s + 2.5 * b, 0.8 * b, 0.035, 900, 0.03); });
        mNote(ctx, out, "sine", ch[bar][0] - 12, s, 1.6 * b, 0.16); mNote(ctx, out, "sine", ch[bar][0] - 12, s + 2.5 * b, 1.2 * b, 0.14);
      }
    } },
    { id: "synthwave", name: "Synthwave", tag: "Neón · años 80", bpm: 100, bars: 2, build(ctx, out, t0, b) {
      const arps = [[57, 60, 64, 69], [53, 57, 60, 65]];
      for (let bar = 0; bar < 2; bar++) {
        const s = t0 + bar * 4 * b;
        for (let i = 0; i < 16; i++) mNote(ctx, out, "sawtooth", arps[bar][i % 4] + (i % 8 > 3 ? 12 : 0), s + i * 0.25 * b, 0.22 * b, 0.03, 2200);
        for (let i = 0; i < 8; i++) mNote(ctx, out, "sawtooth", arps[bar][0] - 24, s + i * 0.5 * b, 0.45 * b, 0.07, 500);
        for (let k = 0; k < 4; k++) mKick(ctx, out, s + k * b, 0.8);
        [1, 3].forEach(x => mSnare(ctx, out, s + x * b, 0.3));
      }
    } },
    { id: "techno", name: "Techno mínimo", tag: "Moderno · energía", bpm: 124, bars: 2, build(ctx, out, t0, b) {
      for (let bar = 0; bar < 2; bar++) {
        const s = t0 + bar * 4 * b;
        for (let k = 0; k < 4; k++) { mKick(ctx, out, s + k * b, 0.95); mHat(ctx, out, s + (k + 0.5) * b, 0.12); }
        [1, 3].forEach(x => mNoise(ctx, out, s + x * b, 0.18, "bandpass", 1200, 0.1));
        [0, 3, 6, 10, 13].forEach((p, i) => mNote(ctx, out, "square", i % 2 ? 72 : 69, s + p * 0.25 * b, 0.09, 0.03, 3000));
      }
    } },
    { id: "zen", name: "Zen", tag: "Spa · bienestar", bpm: 64, bars: 4, build(ctx, out, t0, b) {
      const pent = [72, 74, 76, 79, 81, 84], seq = [0, -1, 2, -1, 4, 3, -1, 1, 5, -1, 3, -1, 2, -1, 0, -1];
      seq.forEach((n, i) => { if (n < 0) return; const t = t0 + i * b; mNote(ctx, out, "sine", pent[n], t, 3, 0.06); mNote(ctx, out, "sine", pent[n] + 19, t, 1.2, 0.012); });
      mNote(ctx, out, "sine", 48, t0, 16 * b, 0.035, 0, 2); mNote(ctx, out, "sine", 55, t0, 16 * b, 0.025, 0, 2);
    } },
    { id: "chiptune", name: "8 bits", tag: "Videojuego retro", bpm: 140, bars: 2, build(ctx, out, t0, b) {
      const mel = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 83, 79, 76, 74], bass = [48, 48, 53, 55, 48, 48, 55, 43];
      mel.forEach((m, i) => mNote(ctx, out, "square", m, t0 + i * 0.5 * b, 0.45 * b, 0.035));
      bass.forEach((m, i) => mNote(ctx, out, "triangle", m, t0 + i * b, 0.9 * b, 0.12));
      for (let i = 0; i < 16; i++) mNoise(ctx, out, t0 + i * 0.5 * b, i % 4 === 2 ? 0.18 : 0.06, "highpass", i % 4 === 2 ? 2000 : 8000, 0.05);
    } }
  ];
  const loopDur = (L) => L.bars * 4 * (60 / L.bpm);
  const music = { id: null, gain: null, timer: 0 };
  function musicStop() {
    if (!music.id) return;
    const ctx = ac(), g = music.gain;
    if (ctx && g) { g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12); setTimeout(() => { try { g.disconnect(); } catch (_) {} }, 900); }
    clearTimeout(music.timer); music.id = null; music.gain = null;
    $$("[data-loop]").forEach(c => c.closest(".hcard").classList.remove("is-playing"));
    $$("[data-loop]").forEach(btn => btn.classList.remove("is-playing"));
  }
  function musicPlay(id) {
    const L = LOOPS.find(x => x.id === id), ctx = ac();
    if (!L || !ctx) return;
    musicStop();
    const g = ctx.createGain(); g.gain.value = 0.9; g.connect(ctx.destination);
    music.id = id; music.gain = g;
    const b = 60 / L.bpm, dur = loopDur(L);
    let t = ctx.currentTime + 0.08;
    (function sched() {
      if (music.gain !== g) return;
      L.build(ctx, g, t, b); t += dur;
      music.timer = setTimeout(sched, Math.max(0, t - ctx.currentTime - 0.5) * 1000);
    })();
    $$("[data-loop]").forEach(btn => { const on = btn.dataset.loop === id; btn.classList.toggle("is-playing", on); btn.closest(".hcard").classList.toggle("is-playing", on); });
  }
  function renderLoop(L) {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, dur = loopDur(L) * 2;
    const off = new O(1, Math.ceil(SR * (dur + 1)), SR), m = off.createGain(); m.gain.value = 0.8; m.connect(off.destination);
    L.build(off, m, 0, 60 / L.bpm); L.build(off, m, loopDur(L), 60 / L.bpm);
    return off.startRendering();
  }

  // --- Estado del panel (se recuerda) ---
  const hub = { font: null, scale: null, btn: null, bgs: null, cur: "original", mode: "dark", tab: "colores", icon: null, fx: null, snd: null, mus: null };
  try { Object.assign(hub, JSON.parse(localStorage.getItem("bf-hub") || "{}")); } catch (_) {}
  const saveHub = () => { try { localStorage.setItem("bf-hub", JSON.stringify(hub)); } catch (_) {} };
  const byId = (list, id) => list.find(x => x.id === id);

  function applyHubToMocks() {
    const f = byId(FONTS, hub.font), s = byId(SCALES, hub.scale);
    if (f) loadFonts();
    $$("[data-mock]").forEach(m => {
      if (f) { const st = fStack(f); m.style.setProperty("--m-display", st.d); m.style.setProperty("--m-body", st.b); m.style.setProperty("--m-dw", f.dw); m.style.setProperty("--m-ds", f.ds || "normal"); }
      else ["--m-display", "--m-body", "--m-dw", "--m-ds"].forEach(p => m.style.removeProperty(p));
      if (s) m.style.setProperty("--m-h", "min(" + (0.78 * Math.pow(s.r, 3)).toFixed(2) + "rem, 12vw)"); else m.style.removeProperty("--m-h");
      if (hub.btn) m.dataset.btn = hub.btn; else delete m.dataset.btn;
      if (hub.bgs) m.dataset.bgs = hub.bgs; else delete m.dataset.bgs;
    });
    const hm = $(".hub-mock"); if (hm) hm.dataset.mode = hub.mode;
    const mb = $("[data-hub-mode]"); if (mb) mb.textContent = tr(hub.mode === "dark" ? "lightV" : "darkV");
    if (fineHover) root.dataset.cur = hub.cur || "original";
    mkApply();
    comboText();
  }

  /* --- La web de ejemplo del panel también usa iconos, efectos, sonidos y música --- */
  const mk = { flex: [], cols: null, n: 0, mx: 0.5, my: 0.5 };
  const mkIcon = (id) => { const ic = ICONS.find(i => i[0] === id); return ic ? ICON_WRAP(ic[2]) : ""; };
  function mkApply() {
    const m = $(".hub-mock"); if (!m) return;
    const ico = hub.icon && ICONS.find(i => i[0] === hub.icon) ? hub.icon : null;
    const logo = $(".mock-nav b i", m);
    if (logo) { logo.innerHTML = ico ? mkIcon(ico) : ""; logo.classList.toggle("has-ico", !!ico); }
    const defs = [ico || "mensaje", "imagen", "rayo"];
    $$("[data-mk-ico]", m).forEach((el, k) => {
      const want = defs[k];
      if (el.dataset.ico !== want) { el.innerHTML = mkIcon(want); el.dataset.ico = want; if (k === 0) { el.classList.remove("is-pick"); void el.offsetWidth; } }
      if (k === 0) el.classList.toggle("is-pick", !!ico);
    });
    m.dataset.fx = hub.fx || "";
    if (hub.snd) m.dataset.snd = hub.snd; else delete m.dataset.snd;
    const h = $(".mock-hero h4", m);
    if (h) {
      const split = !!h.querySelector(".mk-line");
      if (hub.fx === "flex" && (!split || !mk.flex.length)) {
        h.innerHTML = (split ? $$(".mk-line", h).map(l => esc(l.textContent)) : h.innerHTML.split(/<br\s*\/?>/i)).map(l => '<span class="mk-line">' + l + "</span>").join("<br>");
        mk.flex = $$(".mk-line", h).map((el, i) => flexEngine(el, { base: 300, max: 900, radius: 1.5, ease: 0.12, phase: i * 1.7 }));
      } else if (hub.fx !== "flex" && split) { h.innerHTML = $$(".mk-line", h).map(l => esc(l.textContent)).join("<br>"); mk.flex = []; }
    }
    const site = $(".mock-site", m); if (site && hub.fx !== "scrolltone") site.style.backgroundColor = "";
    const em = $(".mock-btns em", m); if (em && hub.fx !== "magnet") { em.style.transform = ""; em.style.animation = ""; }
    const L = byId(LOOPS, hub.mus), S = SOUNDS.find(x => x.id === hub.snd);
    const tag = $("[data-mk-tag]", m);
    if (tag) { tag.hidden = !L && !S; tag.textContent = [L ? "♪ " + L.name : "", S ? "🔊 " + S.name : ""].filter(Boolean).join(" · "); }
    const mb = $("[data-mk-music]");
    if (mb) { mb.hidden = !L; if (L) mb.textContent = (music.id === L.id ? "■ " : "▶ ") + L.name; }
    mk.cols = null;
  }
  function mkColors(m) {
    if (mk.cols && mk.n++ % 40) return mk.cols;
    const cs = getComputedStyle(m), dark = (m.dataset.mode || "dark") === "dark", base = dark ? [12, 12, 13] : [255, 255, 255];
    const P = [1, 2, 3, 4].map(k => hex((cs.getPropertyValue("--p" + k) || "#888888").trim()));
    mk.cols = { P, tone: [P[0], P[1], P[2], P[1]].map((c, i) => mix(base, c, dark ? (i === 2 ? 0.22 : 0.34) : 0.22)), bg: dark ? "#0C0C0D" : "#FFFFFF" };
    return mk.cols;
  }
  tasks.push((t) => {
    if (!hub.fx || hub.fx === "magnet") return;
    const m = $(".hub-mock"); if (!m || !m.closest("dialog[open]")) return;
    if (hub.fx === "flex") { for (let i = 0; i < mk.flex.length; i++) mk.flex[i](t); return; }
    const C = mkColors(m);
    if (hub.fx === "scrolltone") {
      const site = $(".mock-site", m), f = ((t * 0.18) % 1) * C.tone.length, i = Math.floor(f);
      if (site) site.style.backgroundColor = rgbStr(mix(C.tone[i], C.tone[(i + 1) % C.tone.length], smooth(f - i)));
    } else if (hub.fx === "mesh") {
      const cv = $("[data-mk-live]", m); if (!cv || !cv.clientWidth) return;
      const W = cv.width = Math.max(1, Math.round(cv.clientWidth / 2)), H = cv.height = Math.max(1, Math.round(cv.clientHeight / 2)), x = cv.getContext("2d");
      const r = cv.getBoundingClientRect(), px0 = (pointer.x - r.left) / r.width, py0 = (pointer.y - r.top) / r.height;
      const live = fineHover && pointer.moved && t - pointer.last < 2 && px0 > 0 && px0 < 1 && py0 > 0 && py0 < 1;
      mk.mx += ((live ? px0 : 0.5 + Math.sin(t * 0.6) * 0.4) - mk.mx) * 0.05;
      mk.my += ((live ? py0 : 0.5 + Math.cos(t * 0.8) * 0.35) - mk.my) * 0.05;
      x.fillStyle = C.bg; x.fillRect(0, 0, W, H);
      [C.P[2], C.P[1], C.P[0]].forEach((c, i) => {
        const a = t * 0.3 * (1 + i * 0.3) + i * 2.1;
        const px = (0.5 + Math.cos(a) * 0.3) * W * 0.6 + mk.mx * W * 0.4, py = (0.5 + Math.sin(a * 1.3) * 0.3) * H * 0.6 + mk.my * H * 0.4;
        const g = x.createRadialGradient(px, py, 0, px, py, Math.max(W, H) * (0.45 + i * 0.08));
        g.addColorStop(0, rgbStr(c)); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      });
    }
  });
  function comboText() {
    const el = $("[data-hub-combo]"); if (!el) return;
    const T = THEMES[hubThemeIdx()] || { name: "Taller" };
    const nm = (list, id, def) => (byId(list, id) || { name: def }).name;
    el.innerHTML = "Paleta <b>" + esc(T.name) + "</b> · Letra <b>" + esc(nm(FONTS, hub.font, "de la casa")) + "</b> · Tamaño <b>" + esc(nm(SCALES, hub.scale, "de la casa")) +
      "</b> · Botón <b>" + esc(nm(BTNS, hub.btn, "de la casa")) + "</b> · Fondo <b>" + esc(nm(BGS, hub.bgs, "de la casa")) + "</b>" +
      (hub.icon && ICONS.find(i => i[0] === hub.icon) ? " · Icono <b>" + esc(ICONS.find(i => i[0] === hub.icon)[1]) + "</b>" : "") +
      (hub.fx && byId(FX, hub.fx) ? " · Efecto <b>" + esc(byId(FX, hub.fx).name) + "</b>" : "") +
      (hub.snd && byId(SOUNDS, hub.snd) ? " · Sonido <b>" + esc(byId(SOUNDS, hub.snd).name) + "</b>" : "") +
      (hub.mus && byId(LOOPS, hub.mus) ? " · Música <b>" + esc(byId(LOOPS, hub.mus).name) + "</b>" : "");
  }
  window.__bfHubCombo = comboText;

  function comboCSS() {
    const T = THEMES[hubThemeIdx()], f = byId(FONTS, hub.font), s = byId(SCALES, hub.scale), b = byId(BTNS, hub.btn), g = byId(BGS, hub.bgs);
    let out = "/* Mi combinación — Brito Factory */\n";
    if (f) out += "/* <link href=\"" + fontURL([f]) + "\" rel=\"stylesheet\"> */\n";
    out += ":root {\n" + T.colors.map((c, i) => "  --c" + (i + 1) + ": " + c + ";").join("\n") + "\n  --accent: var(--c3);\n";
    if (f) { const st = fStack(f); out += "  --font-display: " + st.d + ";\n  --font-body: " + st.b + ";\n"; }
    if (s) for (let i = 0; i <= 5; i++) out += "  --step-" + i + ": " + Math.pow(s.r, i).toFixed(3) + "rem;\n";
    out += "}\n";
    if (b) out += ".btn { padding: .8rem 1.5rem; font-weight: 600; " + b.css + " }\n";
    if (g) out += ".hero { " + g.css + " }\n";
    return out;
  }

  const PLAY_ICO = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>';
  const STOP_ICO = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.5" y="3.5" width="9" height="9" rx="1.5"/></svg>';
  const act = (attr, id, label, solid) => '<button type="button" class="mini' + (solid ? " mini-solid" : "") + '" ' + attr + '="' + id + '">' + label + "</button>";

  const HUB_TABS = [
    { id: "colores", name: "Colores", n: () => THEMES.length, render() {
      return '<div class="hgrid three">' + THEMES.map((t, i) => '<div class="hcard hpal' + (i === hubThemeIdx() ? " is-on" : "") + '" data-theme="' + i + '" role="button" tabindex="0">' +
        '<div class="hpal-bar">' + t.colors.map(c => '<i style="background:' + c + '"></i>').join("") + '</div><p class="hcard-name">' + esc(t.name) + '</p></div>').join("") + "</div>";
    } },
    { id: "tipografias", name: "Tipografías", n: () => FONTS.length, render() {
      loadFonts();
      return '<div class="hgrid">' + FONTS.map(f => { const st = fStack(f);
        return '<div class="hcard' + (hub.font === f.id ? " is-on" : "") + '"><p class="hcard-tag">' + esc(f.tag) + '</p>' +
          '<div class="font-sample"><span class="fs-big" style="font-family:' + esc(st.d) + ';font-weight:' + f.dw + ';font-style:' + (f.ds || "normal") + '">' + esc(f.name) + '</span>' +
          '<span class="fs-head" style="font-family:' + esc(st.d) + ';font-weight:' + f.dw + ';font-style:' + (f.ds || "normal") + '">Tu negocio, con tu estilo.</span>' +
          '<span class="fs-body" style="font-family:' + esc(st.b) + '">' + esc(f.d[0]) + " + " + esc(f.b[0]) + '. El texto largo se lee cómodo y el título tiene carácter.</span></div>' +
          '<div class="hcard-actions">' + act("data-hub-font", f.id, tr("try"), true) + act("data-hub-copyfont", f.id, tr("copyCss")) + "</div></div>"; }).join("") + "</div>";
    } },
    { id: "tamanos", name: "Tamaños", n: () => SCALES.length, render() {
      return '<div class="hgrid one">' + SCALES.map(s => '<div class="hcard' + (hub.scale === s.id ? " is-on" : "") + '"><p class="hcard-tag">' + esc(s.tag) + " · ×" + s.r + '</p><p class="hcard-name">' + esc(s.name) + "</p>" +
        '<div class="scale-ladder">' + [3, 2, 1, 0].map(k => '<span style="font-size:' + (12 * Math.pow(s.r, k)).toFixed(1) + 'px"><small>' + Math.round(16 * Math.pow(s.r, k)) + "px</small>" + ["Texto", "Subtítulo", "Título", "Portada"][k] + "</span>").join("") + "</div>" +
        '<div class="hcard-actions">' + act("data-hub-scale", s.id, tr("try"), true) + act("data-hub-copyscale", s.id, tr("copyCss")) + "</div></div>").join("") + "</div>";
    } },
    { id: "botones", name: "Botones", n: () => BTNS.length, render() {
      return '<div class="hgrid three">' + BTNS.map(b => '<div class="hcard' + (hub.btn === b.id ? " is-on" : "") + '"><div class="bs-stage"><span class="bs" data-btn="' + b.id + '">Reservar</span></div>' +
        '<p class="hcard-name">' + esc(b.name) + '</p><p class="hcard-tag">' + esc(b.tag) + "</p>" +
        '<div class="hcard-actions">' + act("data-hub-btn", b.id, tr("try"), true) + act("data-hub-copybtn", b.id, tr("copyCss")) + "</div></div>").join("") + "</div>";
    } },
    { id: "fondos", name: "Fondos", n: () => BGS.length, render() {
      return '<div class="hgrid three">' + BGS.map(g => '<div class="hcard' + (hub.bgs === g.id ? " is-on" : "") + '"><div class="bgt" data-bgs="' + g.id + '"></div>' +
        '<p class="hcard-name">' + esc(g.name) + '</p><p class="hcard-tag">' + esc(g.tag) + "</p>" +
        '<div class="hcard-actions">' + act("data-hub-bgs", g.id, tr("try"), true) + act("data-hub-copybgs", g.id, tr("copyCss")) + "</div></div>").join("") + "</div>";
    } },
    { id: "punteros", name: "Punteros", n: () => CURS.length, render() {
      return (fineHover ? '<p class="hub-note">Cada recuadro se mueve solo. Pasa el ratón para probarlo tú. "Usar en la web" lo deja puesto en toda la página.</p>'
                        : '<p class="hub-note">Así se mueve cada puntero en un ordenador. Copia su código para tu web.</p>') +
        '<div class="hgrid">' + CURS.map(c => '<div class="hcard' + (hub.cur === c.id ? " is-on" : "") + '"><div class="cur-pad" data-cur-try="' + c.id + '"><span class="pad-target">Botón</span></div>' +
        '<p class="hcard-name">' + esc(c.name) + '</p><p class="hcard-tag">' + esc(c.tag) + "</p>" +
        '<div class="hcard-actions">' + (fineHover ? act("data-hub-cur", c.id, tr("useSite"), true) : "") + act("data-hub-copycur", c.id, tr("copyCode")) + "</div></div>").join("") + "</div>";
    } },
    { id: "musica", name: "Música", n: () => LOOPS.length, render() {
      return '<p class="hub-note">Bucles creados en tu navegador, sin archivos. Escúchalos o descárgalos en .wav para tus vídeos, anuncios o juegos.</p><div class="hgrid">' +
        LOOPS.map(L => '<div class="hcard' + (music.id === L.id ? " is-playing" : "") + '"><div class="loop-head">' +
        '<button type="button" class="loop-play' + (music.id === L.id ? " is-playing" : "") + '" data-loop="' + L.id + '" aria-label="Escuchar ' + esc(L.name) + '">' + (music.id === L.id ? STOP_ICO : PLAY_ICO) + "</button>" +
        '<div class="loop-meta"><p class="hcard-name">' + esc(L.name) + '</p><p class="hcard-tag">' + esc(L.tag) + " · " + L.bpm + ' bpm</p></div></div>' +
        '<div class="loop-eq" aria-hidden="true">' + "<i></i>".repeat(18) + "</div>" +
        '<div class="hcard-actions">' + act("data-hub-mus", L.id, tr(hub.mus === L.id ? "inUse" : "useSite"), true) + act("data-dl-loop", L.id, tr("dlWav")) + "</div></div>").join("") + "</div>";
    } },
    { id: "sonidos", name: "Sonidos", n: () => SOUNDS.length, render: () => '<p class="hub-note">' + esc(tr("noteSnd")) + "</p>" + storeRender.sonidos(true) },
    { id: "iconos", name: "Iconos", n: () => ICONS.length, render: () => '<p class="hub-note">' + esc(tr("noteIco")) + "</p>" + storeRender.iconos(true) },
    { id: "efectos", name: "Efectos", n: () => FX.length, render: () => '<p class="hub-note">' + esc(tr("noteFx")) + "</p>" + storeRender.efectos(true) }
  ];

  function snippetCur(c) {
    if (c.id === "flecha") return "/* Flecha propia */\nhtml, html * {\n  cursor: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Cpath d='M3 2l9 23 3.2-9.6L25 12z' fill='%23C49A5A' stroke='%23111' stroke-width='1.6'/%3E%3C/svg%3E\") 3 2, auto;\n}";
    return '<div class="cur"></div>\n<style>\n  body { cursor: none; }\n  .cur { position: fixed; left: 0; top: 0; z-index: 9999; pointer-events: none; transform: translate(-50%, -50%); ' + c.css + ' }\n</style>\n<script>\n  var c = document.querySelector(".cur"), x = 0, y = 0, tx = 0, ty = 0;\n  addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; });\n  (function f() { x += (tx - x) * .2; y += (ty - y) * .2; c.style.left = x + "px"; c.style.top = y + "px"; requestAnimationFrame(f); })();\n<\/script>';
  }

  function initHub() {
    const dlg = $("[data-hub]"), tabsEl = $("[data-hub-tabs]"), pane = $("[data-hub-pane]");
    if (!dlg || typeof dlg.showModal !== "function") return;
    applyHubToMocks();

    tabsEl.innerHTML = HUB_TABS.map(t => '<button type="button" role="tab" class="tab" data-hub-tab="' + t.id + '">' + esc(tr("tab_" + t.id)) + " <sup>" + t.n() + "</sup></button>").join("");
    function showTab(id) {
      const T = byId(HUB_TABS, id) || HUB_TABS[0];
      hub.tab = T.id; saveHub();
      $$("[data-hub-tab]", tabsEl).forEach(b => { const on = b.dataset.hubTab === T.id; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", String(on)); });
      pane.innerHTML = T.render();
      mountDemos(pane);
      if (T.id === "sonidos") requestAnimationFrame(() => drawWaves(pane));
      if (T.id === "punteros") mountFakeCursors(pane);
      dlg.dataset.tab = T.id;
      dlg.dataset.preview = "on";
    }

    // Cada recuadro de puntero lleva un cursor falso que se mueve solo y "pasa" por un botón
    const ARROW = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 2l9 23 3.2-9.6L25 12z" fill="var(--acc)" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    function mountFakeCursors(scope) {
      $$("[data-cur-try]", scope).forEach((pad, i) => {
        const m = pad.dataset.curTry, fc = document.createElement("div");
        fc.className = "fc"; fc.dataset.m = m; fc.setAttribute("aria-hidden", "true");
        fc.innerHTML = "<span>" + (m === "flecha" ? ARROW : "") + "</span>";
        pad.appendChild(fc);
        const trail = [];
        if (m === "estela") for (let k = 0; k < 5; k++) { const d = document.createElement("i"); d.className = "fc-t"; d.style.opacity = String(0.5 - k * 0.08); d.style.scale = String(1 - k * 0.14); pad.appendChild(d); trail.push({ el: d, x: 0, y: 0 }); }
        const target = $(".pad-target", pad);
        let x = 0, y = 0;
        demoTasks.push((t) => {
          const W = pad.clientWidth, H = pad.clientHeight; if (!W) return;
          const tt = t * 0.8 + i * 1.3;
          const tx = W / 2 + Math.sin(tt) * W * 0.36, ty = H / 2 + Math.sin(tt * 1.9) * H * 0.3;
          const k = m === "anillo" ? 0.14 : m === "mancha" ? 0.08 : 0.3;
          x += (tx - x) * k; y += (ty - y) * k;
          fc.style.transform = "translate(" + x + "px," + y + "px)";
          const near = Math.hypot(tx - W / 2, ty - H / 2) < 34;
          fc.classList.toggle("is-hover", near); if (target) target.classList.toggle("is-near", near);
          let px = tx, py = ty;
          trail.forEach(p => { p.x += (px - p.x) * 0.35; p.y += (py - p.y) * 0.35; px = p.x; py = p.y; p.el.style.transform = "translate(" + p.x + "px," + p.y + "px)"; });
        });
      });
    }

    // Explora: Webs, Apps, Juegos… directos a la obra
    const EX_ICON = { hosteleria: "chispa", tienda: "capas", web: "app", app: "capas", juego: "mando", software: "terminal", imagen: "imagen", publicidad: "megafono" };
    const exGrid = $("[data-explore]");
    function renderExplore() {
      if (!exGrid) return;
      exGrid.innerHTML = (data.lines || []).map((l, i) => {
        const n = (data.works || []).filter(w => w.line === l.id && w.status !== "fabricando").length;
        const ic = ICONS.find(x => x[0] === EX_ICON[l.id]);
        return '<button type="button" class="ex-tile" data-ex="' + esc(l.id) + '" style="--d:' + (-i * 0.9) + 's">' + (ic ? ICON_WRAP(ic[2]) : "") +
          "<span><b>" + esc(lineName(l.id)) + "</b><br><small>" + (n ? n + " " + tr(n === 1 ? "job1" : "jobN") : tr("soon")) + "</small></span></button>";
      }).join("");
    }
    renderExplore();
    // Al cambiar de idioma: pestañas, accesos y contenido del panel
    window.__bfHubRefresh = function () {
      tabsEl.innerHTML = HUB_TABS.map(t => '<button type="button" role="tab" class="tab" data-hub-tab="' + t.id + '">' + esc(tr("tab_" + t.id)) + " <sup>" + t.n() + "</sup></button>").join("");
      renderExplore(); applyHubToMocks();
      if (dlg.open) showTab(hub.tab); else $$("[data-hub-tab]", tabsEl).forEach(b => b.classList.toggle("is-on", b.dataset.hubTab === hub.tab));
    };
    function goTo(id, line) {
      closeHub();
      setTimeout(() => {
        if (line) setFilter(line);
        const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 380);
    }
    dlg.addEventListener("click", (e) => {
      const ex = e.target.closest("[data-ex]"); if (ex) { goTo("obra", ex.dataset.ex); return; }
      const go = e.target.closest("[data-go]"); if (go) goTo(go.dataset.go, go.dataset.go === "obra" ? "all" : null);
    });
    tabsEl.addEventListener("click", (e) => { const b = e.target.closest("[data-hub-tab]"); if (b) { showTab(b.dataset.hubTab); b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); } });

    function rerender() { showTab(hub.tab); }
    function set(key, val, label) { hub[key] = val; saveHub(); applyHubToMocks(); rerender(); toast(label + " ✓"); ui("tic", 0.12); }

    pane.addEventListener("click", (e) => {
      const pal = e.target.closest(".hpal");
      if (pal && hubApplyTheme) { hubApplyTheme(+pal.dataset.theme); return; }
      const b = e.target.closest("button"); if (!b) return;
      const d = b.dataset;
      if (d.hubFont) set("font", d.hubFont, "Letra: " + byId(FONTS, d.hubFont).name);
      else if (d.hubCopyfont) { const f = byId(FONTS, d.hubCopyfont), st = fStack(f); copy('<link href="' + fontURL([f]) + '" rel="stylesheet">\n<style>\n  :root { --font-display: ' + st.d + "; --font-body: " + st.b + "; }\n  h1, h2, h3 { font-family: var(--font-display); }\n  body { font-family: var(--font-body); }\n</style>", "Tipografía copiada ✓"); }
      else if (d.hubScale) set("scale", d.hubScale, "Tamaño: " + byId(SCALES, d.hubScale).name);
      else if (d.hubCopyscale) { const s = byId(SCALES, d.hubCopyscale); let css = ":root {\n"; for (let i = 0; i <= 5; i++) css += "  --step-" + i + ": " + Math.pow(s.r, i).toFixed(3) + "rem;\n"; copy(css + "}\nh1 { font-size: var(--step-5); } h2 { font-size: var(--step-4); } h3 { font-size: var(--step-3); }", "Escala copiada ✓"); }
      else if (d.hubBtn) set("btn", d.hubBtn, "Botón: " + byId(BTNS, d.hubBtn).name);
      else if (d.hubCopybtn) { const x = byId(BTNS, d.hubCopybtn); copy(":root { --accent: " + THEMES[hubThemeIdx()].colors[2] + "; }\n.btn { display: inline-block; padding: .8rem 1.5rem; font-weight: 600; " + x.css + " }", "Botón copiado ✓"); }
      else if (d.hubBgs) set("bgs", d.hubBgs, "Fondo: " + byId(BGS, d.hubBgs).name);
      else if (d.hubCopybgs) { const g = byId(BGS, d.hubCopybgs), T = THEMES[hubThemeIdx()]; copy(":root { " + T.colors.map((c, i) => "--c" + (i + 1) + ": " + c + ";").join(" ") + " }\n.hero { " + g.css + " }", "Fondo copiado ✓"); }
      else if (d.hubCur) set("cur", d.hubCur, "Puntero: " + byId(CURS, d.hubCur).name);
      else if (d.hubCopycur) copy(snippetCur(byId(CURS, d.hubCopycur)), "Puntero copiado ✓");
      else if (d.hubIco) set("icon", hub.icon === d.hubIco ? null : d.hubIco, "Icono: " + ICONS.find(i => i[0] === d.hubIco)[1]);
      else if (d.hubFx) set("fx", hub.fx === d.hubFx ? null : d.hubFx, "Efecto: " + byId(FX, d.hubFx).name);
      else if (d.hubSnd) { set("snd", hub.snd === d.hubSnd ? null : d.hubSnd, "Sonido: " + byId(SOUNDS, d.hubSnd).name); if (hub.snd) playSound(hub.snd, 0.6); }
      else if (d.hubMus) { const on = hub.mus !== d.hubMus; set("mus", on ? d.hubMus : null, "Música: " + byId(LOOPS, d.hubMus).name); if (!on && music.id === d.hubMus) musicStop(); mkApply(); }
      else if (d.loop) { if (music.id === d.loop) musicStop(); else musicPlay(d.loop); rerenderLoops(); mkApply(); }
      else if (d.dlLoop) { const L = byId(LOOPS, d.dlLoop); toast("Preparando .wav…"); renderLoop(L).then(buf => download(toWav(buf), "bf-musica-" + L.id + ".wav")); }
      else storeClick(e);
    });
    function rerenderLoops() {
      $$("[data-loop]", pane).forEach(btn => { const on = btn.dataset.loop === music.id; btn.innerHTML = on ? STOP_ICO : PLAY_ICO; btn.classList.toggle("is-playing", on); btn.closest(".hcard").classList.toggle("is-playing", on); });
    }
    pane.addEventListener("keydown", (e) => { const pal = e.target.closest(".hpal"); if (pal && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); hubApplyTheme && hubApplyTheme(+pal.dataset.theme); } });
    // Probar puntero al pasar por su recuadro
    pane.addEventListener("pointerover", (e) => { const p = e.target.closest("[data-cur-try]"); if (p && fineHover) root.dataset.cur = p.dataset.curTry; });
    pane.addEventListener("pointerout", (e) => { const p = e.target.closest("[data-cur-try]"); if (p && fineHover && !p.contains(e.relatedTarget)) root.dataset.cur = hub.cur || "original"; });

    // La web de ejemplo responde: sonido al tocar, botón magnético y música
    const hm = $(".hub-mock");
    const MK_HIT = ".mock-site em, .mock-site u, .mock-cards div, .mock-feats span";
    if (hm) {
      let lastEl = null;
      hm.addEventListener("pointerover", (e) => {
        const el = e.target.closest(MK_HIT);
        if (el === lastEl) return; lastEl = el;
        if (el && hub.snd && e.pointerType === "mouse") playSound(hub.snd, 0.45);
      });
      hm.addEventListener("pointerdown", (e) => { const el = e.target.closest(MK_HIT); if (el && hub.snd && e.pointerType !== "mouse") playSound(hub.snd, 0.6); });
      const hero = $(".mock-hero", hm);
      if (hero) {
        hero.addEventListener("pointermove", (e) => {
          if (hub.fx !== "magnet" || e.pointerType === "touch") return;
          const em = $(".mock-btns em", hm); if (!em) return;
          const r = em.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
          const near = Math.hypot(dx, dy) < 140;
          em.style.animation = "none"; em.style.transition = near ? "transform .18s" : "transform .7s cubic-bezier(.16,1,.3,1)";
          em.style.transform = near ? "translate(" + dx * 0.3 + "px," + dy * 0.42 + "px)" : "";
        });
        hero.addEventListener("pointerleave", () => { const em = $(".mock-btns em", hm); if (em) { em.style.transition = "transform .7s cubic-bezier(.16,1,.3,1)"; em.style.transform = ""; setTimeout(() => { em.style.animation = ""; }, 700); } });
      }
    }
    const mkMus = $("[data-mk-music]");
    if (mkMus) mkMus.addEventListener("click", () => {
      if (!hub.mus) return;
      if (music.id === hub.mus) musicStop(); else musicPlay(hub.mus);
      mkApply(); if (hub.tab === "musica") rerenderLoops();
    });

    // Barra de la vista previa
    $("[data-hub-mode]") && $("[data-hub-mode]").addEventListener("click", () => { hub.mode = hub.mode === "dark" ? "light" : "dark"; saveHub(); applyHubToMocks(); });
    $("[data-hub-copy-combo]") && $("[data-hub-copy-combo]").addEventListener("click", () => copy(comboCSS(), "Combinación copiada ✓"));
    const eye = $("[data-hub-eye]"), prev = $("[data-hub-preview]");
    if (eye && prev) eye.addEventListener("click", () => { prev.hidden = !prev.hidden; eye.setAttribute("aria-pressed", String(!prev.hidden)); });
    $("[data-hub-want]") && $("[data-hub-want]").addEventListener("click", () => {
      const ta = $('[data-order] textarea[name="mensaje"]'), box = $('.order-lines input[value="una web"]');
      if (box) box.checked = true;
      if (ta) ta.value = "Me gusta esta combinación para mi web: " + ($("[data-hub-combo]") || {}).textContent + ". Mi negocio es…";
      closeHub();
      setTimeout(() => { const c = document.getElementById("contacto"); if (c) c.scrollIntoView({ behavior: "smooth" }); }, 400);
    });

    // Abrir / cerrar (con el botón Atrás del móvil)
    let fromHistory = false;
    function openHub(push) {
      cargarBook();
      if (!dlg.open) dlg.showModal();
      root.classList.add("is-locked"); adoptOverlays();
      showTab(hub.tab || "colores"); dlg.scrollTop = 0;
      if (push) history.pushState({ bfHub: 1 }, "", "#recursos");
      ui("barrido", 0.25);
    }
    function closeHub() { if (dlg.open) dlg.close(); }
    $$("[data-hub-open]").forEach(b => b.addEventListener("click", () => openHub(true)));
    $("[data-hub-close]").addEventListener("click", closeHub);
    dlg.addEventListener("close", () => {
      root.classList.remove("is-locked"); adoptOverlays(); musicStop();
      root.dataset.cur = (fineHover && hub.cur) || "original";
      if (!fromHistory && history.state && history.state.bfHub) history.back();
      fromHistory = false;
    });
    addEventListener("popstate", () => {
      if (location.hash === "#recursos") openHub(false);
      else if (dlg.open) { fromHistory = true; dlg.close(); }
    });
    if (location.hash === "#recursos") { history.replaceState(null, "", location.pathname + location.search); openHub(true); }
  }

  /* =============================================================
     13. IDIOMAS — Español · Português · English
     ============================================================= */
  function tr(k) { const D = (window.__I18N__ || {}).dict || {}; return (D[k] && (D[k][LANG] || D[k].es)) || k; }
  function firstText(el) { for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return n; return null; }
  function syncSoundChip() { $$("[data-sound-chip]").forEach(c => { c.textContent = tr(audio.on ? "soundOn" : "soundOff"); c.classList.toggle("is-on", audio.on); }); }

  function applyLang(l, silent) {
    const I = window.__I18N__; if (!I) return;
    LANG = ["es", "pt", "en"].includes(l) ? l : "pt";
    if (!silent) try { localStorage.setItem("bf-idioma", LANG); } catch (_) {}
    root.lang = LANG;
    const m = I.meta && I.meta[LANG];
    if (m) { document.title = m.title; const d = $('meta[name="description"]'); if (d) d.setAttribute("content", m.desc); }
    I.dom.forEach(([sel, mode, pt, en, es]) => {
      $$(sel).forEach(el => {
        if (el.__es === undefined) el.__es = mode === "h" ? el.innerHTML : mode === "f" ? ((firstText(el) || {}).textContent || "") : el.textContent;
        const v = LANG === "pt" ? pt : LANG === "en" ? en : es !== undefined ? es : el.__es;
        if (v == null) return;
        if (mode === "h") el.innerHTML = v;
        else if (mode === "f") { const n = firstText(el); if (n) n.textContent = v; }
        else el.textContent = v;
      });
    });
    // Líneas y filtros
    $$("[data-line-list] [data-line]").forEach(a => { const n = $(".ln-name", a), h = $(".ln-hint", a); if (n) n.textContent = lineName(a.dataset.line); if (h) h.textContent = tr("hint_" + a.dataset.line); });
    $$("[data-filter]").forEach(b => { if (b.dataset.filter !== "all") b.textContent = lineName(b.dataset.filter); });
    // Título del contacto (letras elásticas: se vuelven a partir)
    const CT = { es: ["¿Hacemos", "tu web?"], pt: ["Fazemos", "o teu site?"], en: ["Shall we build", "your site?"] }[LANG];
    const relabel = (sel, T) => {
      $$(sel + " .flex-line").forEach((el, i) => { if (T[i] && el.__txt !== T[i]) { el.textContent = T[i]; el.dataset.split = ""; el.__txt = T[i]; } });
      const serif = $(sel + " .hero-serif, " + sel + " .contact-serif"); if (serif) serif.textContent = T[T.length - 1];
      const h = $(sel); if (h) h.setAttribute("aria-label", T.join(" "));
    };
    relabel(".contact-title", CT);
    relabel(".hero-title", { es: ["Webs que", "traen clientes", "a tu negocio."], pt: ["Sites que", "trazem clientes", "ao teu negócio."], en: ["Websites that", "bring customers", "to your business."] }[LANG]);
    // Indicador lateral
    sections.forEach(s => { s.name = tr("sec_" + s.el.dataset.name); });
    const rn = $("[data-rail-name]"); if (rn && sections[tone.idx]) rn.textContent = sections[tone.idx].name;
    // Partes que pinta el código
    const grid = $("[data-works]"); if (grid && grid.querySelector(".card")) { grid.innerHTML = ""; mountWorks(); setFilter(lastFilter, true); }
    renderPacks();
    if (window.__bfHubRefresh) window.__bfHubRefresh();
    const th = THEMES[themeIdx]; $$("[data-theme-name]").forEach(el => el.textContent = th ? th.name : "Taller");
    syncSoundChip();
    // Selector
    const cur = $("[data-lang-current]"); if (cur) cur.textContent = LANG.toUpperCase();
    $$("[data-lang-menu] button").forEach(b => b.setAttribute("aria-checked", String(b.dataset.l === LANG)));
    if (!silent) { toast(tr("langT")); ui("tic", 0.12); }
  }

  /* ---------- PAQUETES + TESTIMONIOS ---------- */
  const PACK_LINE = { hosteleria: "hosteleria", tienda: "tienda", web: "una web" };
  function renderPacks() {
    const box = $("[data-packs]"); if (!box || !data.packages) return;
    box.innerHTML = data.packages.map((p, i) => {
      const t = p[LANG] || p.es, ex = p.example && data.works.find(w => w.id === p.example);
      const price = String(p.price || "").trim();
      const valor = !price ? "<small>" + esc(tr("packAsk")) + "</small>"
        : (p.fixo ? "" : "<small>" + esc(tr("packFrom")) + "</small> ") +
          (p.promo ? '<span class="pr-promo">' + esc(p.promo) + ' €</span> <span class="pr-normal">' + esc(price) + " €</span>" : esc(price) + " €");
      return '<article class="pack">' + (p.promo ? '<span class="pr-tag pr-promo">' + esc(tr("packPromo")) + "</span>" : "") +
        '<p class="pack-num">0' + (i + 1) + "</p>" +
        "<h3>" + esc(t.name) + "</h3>" +
        '<p class="pack-for">' + esc(t.for) + "</p>" +
        '<ul class="pack-list">' + t.items.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
        '<p class="pack-price">' + valor + "</p>" +
        '<div class="pack-acts"><button type="button" class="btn btn-solid" data-pack="' + esc(p.id) + '">' + esc(tr("packWant")) + "</button>" +
        (p.link ? '<a class="btn btn-ghost" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(tr("packDemo")) + "</a>"
          : ex ? '<button type="button" class="btn btn-ghost" data-pack-ex="' + esc(ex.id) + '">' + esc(tr("packSee")) + "</button>" : "") + "</div>" +
        "</article>";
    }).join("");
    const q = $("[data-quotes]"), T = (data.testimonials || []).filter(x => x && x.text);
    if (q) {
      q.hidden = !T.length;
      q.innerHTML = T.map(x => '<figure class="quote"><blockquote>“' + esc(x.text) + '”</blockquote><figcaption><b>' + esc(x.name || "") + "</b>" + (x.role ? " · " + esc(x.role) : "") + "</figcaption></figure>").join("");
    }
  }
  function initPacks() {
    const box = $("[data-packs]"); if (!box) return;
    renderPacks();
    box.addEventListener("click", (e) => {
      const ex = e.target.closest("[data-pack-ex]");
      if (ex) { openWorkById(ex.dataset.packEx); return; }
      const b = e.target.closest("[data-pack]"); if (!b) return;
      const p = data.packages.find(x => x.id === b.dataset.pack); if (!p) return;
      const t = p[LANG] || p.es, form = $("[data-order]");
      if (form) {
        $$(".order-lines input").forEach(i => { if (i.value === PACK_LINE[p.line]) i.checked = true; });
        if (form.mensaje && !form.mensaje.value.trim()) form.mensaje.value = tr("packMsg") + " «" + t.name + "». ";
        const note = $("[data-order-note]"); if (note) { note.textContent = tr("packPick"); note.classList.remove("is-warn"); }
      }
      const c = $("#contacto"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => { if (form && form.nombre) form.nombre.focus({ preventScroll: true }); }, 800);
      ui("tic", 0.15);
    });
  }

  function initLang() {
    const I = window.__I18N__; if (!I) return;
    const btn = $("[data-lang-btn]"), menu = $("[data-lang-menu]");
    if (btn && menu) {
      menu.innerHTML = I.langs.map(l => '<button type="button" role="menuitemradio" aria-checked="false" data-l="' + l.id + '">' + esc(l.name) + " <small>" + l.label + "</small></button>").join("");
      const close = () => { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
      btn.addEventListener("click", (e) => { e.stopPropagation(); const open = menu.hidden; menu.hidden = !open; btn.setAttribute("aria-expanded", String(open)); });
      menu.addEventListener("click", (e) => { const b = e.target.closest("[data-l]"); if (b) { applyLang(b.dataset.l); close(); } });
      document.addEventListener("click", (e) => { if (!e.target.closest("[data-lang]")) close(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    }
    $$("[data-sound-chip]").forEach(c => c.addEventListener("click", () => { const tg = $("[data-sound-toggle]"); if (tg) tg.click(); syncSoundChip(); }));
    applyLang(LANG, true);
  }

  /* =============================================================
     BOOT
     ============================================================= */
  const PASOS = { mountWorks, initTone, initThemes, colores: () => tone.poner && tone.poner(),
    // El fondo WebGL aparece con su fundido al acabar la entrada: compilarlo antes daría un tirón
    initField: () => window.__bfEntrada ? addEventListener("bf-entrada-fin", () => setTimeout(() => safe(initField, "initField"), 200), { once: true }) : initField(),
    initFlex, initCursor, initMagnetic, initNav,
    initAncla, initRail, initReveals, initPausa, initWorks, initSoundToggle, initOrder, initPacks, initHub, initLang, initCiclo };
  async function boot() {
    // Con la entrada en pantalla, se deja un respiro entre paso y paso para no congelarla
    const respiro = () => window.__bfEntrada && new Promise(ok => { const c = new MessageChannel(); requestAnimationFrame(() => { c.port1.onmessage = ok; c.port2.postMessage(0); }); });
    if (window.__bfEntrada) await respiro();
    let ultimoRespiro = performance.now();
    for (const n in PASOS) {
      safe(PASOS[n], n);
      if (window.__bfEntrada && performance.now() - ultimoRespiro > 10) { await respiro(); ultimoRespiro = performance.now(); }
    }
    requestAnimationFrame(loop);
    root.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

/* ---------- Botón flotante ---------- */
(function () {
  "use strict";
  const data = window.__BRAND__ || {}, $ = (q) => document.querySelector(q);
  const lang = () => (document.documentElement.lang || "es").slice(0, 2);

  // Botón flotante de presupuesto por WhatsApp (aparece al pasar la portada)
  const fl = $("[data-wa-float]"), hero = $(".hero"), contact = $("#contacto");
  const wa = ((data.contact || {}).whatsapp || "").replace(/\D/g, "");
  if (fl && hero) {
    const MSG = { es: "Hola Franco, vi tu portafolio y quiero una web para mi negocio: ", pt: "Olá Franco, vi o teu portefólio e quero um site para o meu negócio: ", en: "Hi Franco, I saw your portfolio and I want a website for my business: " };
    const LBL = { es: "Pedir presupuesto", pt: "Pedir orçamento", en: "Get a quote" };
    const sync = () => {
      const l = MSG[lang()] ? lang() : "es";
      if (wa) { fl.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(MSG[l]); fl.target = "_blank"; fl.rel = "noopener"; }
      fl.querySelector("span").textContent = LBL[l];
    };
    sync();
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    fl.hidden = false;
    let pastHero = false, atContact = false;
    const upd = () => { const on = pastHero && !atContact; fl.classList.toggle("is-on", on); fl.inert = !on; fl.setAttribute("aria-hidden", String(!on)); };
    upd();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.bottom < 0; upd(); }, { threshold: 0 }).observe(hero);
      if (contact) new IntersectionObserver(([e]) => { atContact = e.isIntersecting; upd(); }, { threshold: 0.05 }).observe(contact);
    }
  }
})();

/* ---------- Cinta de trabajos (scroll horizontal con arrastre) ---------- */
(function () {
  "use strict";
  const belt = document.querySelector("[data-belt]");
  if (!belt) return;
  const sticky = belt.querySelector(".belt-sticky"), grid = belt.querySelector("[data-works]");
  const nEl = belt.querySelector("[data-belt-n]"), tEl = belt.querySelector("[data-belt-t]"), bar = belt.querySelector("[data-belt-bar]"), hint = belt.querySelector("[data-belt-hint]");
  const rails = belt.querySelectorAll(".belt-rail");
  const reduce = matchMedia("not all").matches;
  const wide = matchMedia("(min-width: 768px)");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const HINT = { pin: { es: "Sigue bajando →", pt: "Continua a descer →", en: "Keep scrolling →" }, swipe: { es: "Desliza →", pt: "Desliza →", en: "Swipe →" } };
  let pin = false, dist = 0, cur = 0, target = 0, lastLeft = 0, vel = 0, raf = 0, visible = true;

  const cards = () => [...grid.querySelectorAll(".card:not(.is-out)")];
  const lang = () => (document.documentElement.lang || "es").slice(0, 2);
  const setHint = () => { if (hint) hint.textContent = (HINT[pin ? "pin" : "swipe"][lang()] || HINT.pin.es); };

  function measure() {
    pin = wide.matches && !reduce;
    belt.classList.toggle("is-pin", pin);
    belt.classList.toggle("is-live", !reduce);
    if (pin) {
      dist = Math.max(0, grid.scrollWidth - sticky.clientWidth);
      belt.style.setProperty("--belt-h", (sticky.offsetHeight + dist) + "px");
    } else {
      belt.style.removeProperty("--belt-h"); grid.style.removeProperty("--x");
    }
    if (tEl) tEl.textContent = String(cards().length).padStart(2, "0");
    setHint(); kick();
  }

  function frame() {
    raf = 0;
    const en3d = belt.classList.contains("is-3d"), list = en3d ? [] : cards();
    let speed = 0, progress = 0;
    if (pin) {
      const top = -belt.getBoundingClientRect().top;
      target = -clamp(top, 0, dist);
      const prev = cur;
      cur += (target - cur) * 0.11;            // inercia: la cinta "arrastra"
      if (Math.abs(target - cur) < 0.1) cur = target;
      grid.style.setProperty("--x", cur.toFixed(1) + "px");
      speed = (target - cur) * 0.06 + (cur - prev) * 0.02;
      progress = dist ? -cur / dist : 0;
      if (!en3d) rails.forEach((r) => r.style.setProperty("--rail-x", (cur * 1.4).toFixed(1) + "px"));
    } else {
      const left = grid.scrollLeft;
      vel += ((left - lastLeft) - vel) * 0.35; lastLeft = left;
      vel *= 0.9;
      speed = -vel * 0.12;
      const max = grid.scrollWidth - grid.clientWidth;
      progress = max > 0 ? left / max : 0;
      if (!en3d) rails.forEach((r) => r.style.setProperty("--rail-x", (-left * 1.4).toFixed(1) + "px"));
    }
    const skew = clamp(speed, -9, 9);
    if (!en3d) {
      grid.style.setProperty("--skew", skew.toFixed(2));
      grid.style.setProperty("--squash", Math.min(Math.abs(skew) * 0.006, 0.05).toFixed(3));
    }
    // Cada web reacciona según su distancia al centro de la pantalla
    const mid = innerWidth / 2; let best = 0, bestD = Infinity;
    list.forEach((c, i) => {
      const r = c.getBoundingClientRect(), d = (r.left + r.width / 2 - mid) / innerWidth;
      c.style.setProperty("--off", clamp(d, -1, 1).toFixed(3));
      c.style.setProperty("--far", clamp(Math.abs(d) * 1.4 - 0.35, 0, 1).toFixed(3));
      if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
    });
    if (nEl && !en3d) nEl.textContent = String(best + 1).padStart(2, "0");
    if (bar) bar.style.setProperty("--p", progress.toFixed(3));
    const moving = pin ? Math.abs(target - cur) > 0.1 : Math.abs(vel) > 0.05;
    if (moving && visible) kick();
  }
  function kick() { if (!raf && !window.__bfEntrada) raf = requestAnimationFrame(frame); }
  addEventListener("bf-entrada-fin", () => setTimeout(() => measure(), 400), { once: true });

  addEventListener("scroll", () => { if (visible && pin) kick(); }, { passive: true }); // en el teléfono la cinta va con el dedo, no con la página
  grid.addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", measure);
  wide.addEventListener("change", measure);
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(belt);
  if ("ResizeObserver" in window) new ResizeObserver(() => measure()).observe(grid);
  new MutationObserver(() => { measure(); }).observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  new MutationObserver(setHint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  // Al filtrar, vuelve al principio de la cinta
  document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    if (pin) { const y = belt.getBoundingClientRect().top + scrollY; if (scrollY > y) scrollTo({ top: y, behavior: "instant" }); cur = target = 0; }
    else grid.scrollTo({ left: 0 });
  }));
  measure();
  addEventListener("load", measure, { once: true });
})();
