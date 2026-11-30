/* =============================================================
   BRITO FACTORY — main.js
   Fondo orgánico (WebGL) · letras elásticas · color por scroll ·
   obra filtrable · almacén (iconos, sonidos, efectos, paletas)
   ============================================================= */
(function () {
  "use strict";

  const data = window.__BRAND__ || {};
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
  let time = 0;
  function loop(ts) {
    time = ts / 1000;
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

    function target() {
      const y = scrollY + innerHeight * 0.55;
      let i = 0;
      for (let k = 0; k < sections.length; k++) {
        const r = sections[k].el.getBoundingClientRect();
        if (r.top + scrollY <= y) i = k;
      }
      const s = sections[i], n = sections[i + 1] || s;
      const r = s.el.getBoundingClientRect();
      const p = clamp((y - (r.top + scrollY)) / r.height, 0, 1);
      const t = smooth(clamp((p - 0.62) / 0.38, 0, 1));
      tone.tBg = mix(s.bg, n.bg, t); tone.tFg = mix(s.fg, n.fg, t); tone.tAcc = mix(s.acc, n.acc, t);
      tone.idx = t > 0.5 ? Math.min(i + 1, sections.length - 1) : i;
    }
    tone.retarget = target;
    target();
    tone.bg = tone.tBg.slice(); tone.fg = tone.tFg.slice(); tone.acc = tone.tAcc.slice();
    addEventListener("scroll", target, { passive: true });
    addEventListener("resize", target);

    let last = "";
    tasks.push(() => {
      const k = 0.09;
      tone.bg = mix(tone.bg, tone.tBg, k); tone.fg = mix(tone.fg, tone.tFg, k); tone.acc = mix(tone.acc, tone.tAcc, k);
      tone.acc2 = mix(tone.acc2, tone.tAcc2, 0.05);
      const key = tone.bg.concat(tone.fg, tone.acc).map(v => Math.round(v)).join();
      if (key === last) return;
      last = key;
      root.style.setProperty("--bg", rgbStr(tone.bg));
      root.style.setProperty("--fg", rgbStr(tone.fg));
      root.style.setProperty("--acc", rgbStr(tone.acc));
      if (meta) meta.setAttribute("content", rgbStr(tone.bg));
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

    const SCALE = 0.5;
    function size() {
      const w = Math.max(2, Math.round(innerWidth * SCALE)), h = Math.max(2, Math.round(innerHeight * SCALE));
      cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(U.uRes, w, h);
    }
    size(); addEventListener("resize", size);

    const m = { x: 0.5, y: 0.5, amt: 0 };
    tasks.push((t) => {
      const active = pointer.moved && (t - pointer.last) < 1.6;
      m.x += (pointer.x / innerWidth - m.x) * 0.045;
      m.y += ((1 - pointer.y / innerHeight) - m.y) * 0.045;
      m.amt += ((active ? 1 : 0.25) - m.amt) * 0.02;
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
    for (const c of txt) {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = c === " " ? " " : c;
      el.appendChild(s);
    }
  }

  function flexEngine(el, opts) {
    splitChars(el);
    const base = +(el.dataset.base || opts.base || 220), max = +(el.dataset.max || opts.max || 880);
    const chars = $$(".ch", el).map(s => ({ s, t: 0, intro: 0 }));
    const state = { visible: true, born: null };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(es => es.forEach(e => state.visible = e.isIntersecting), { threshold: 0 }).observe(el);
    }
    return function (t) {
      if (!state.visible) return;
      if (state.born === null) state.born = t;
      const fs = parseFloat(getComputedStyle(el).fontSize) || 100;
      const R = fs * (opts.radius || 1.05);
      // Puntero real, o uno "fantasma" que respira si no hay ratón
      let px = pointer.x, py = pointer.y;
      const idle = !fineHover || !pointer.moved || (t - pointer.last) > 2.8;
      const box = el.getBoundingClientRect();
      if (idle) {
        px = box.left + box.width * (0.5 + 0.5 * Math.sin(t * 0.45 + (opts.phase || 0)));
        py = box.top + box.height * 0.5;
      }
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        const r = c.s.getBoundingClientRect();
        const d = Math.hypot(r.left + r.width / 2 - px, (r.top + r.height / 2 - py) * 1.25);
        let target = smooth(clamp(1 - d / R, 0, 1)) * (idle ? 0.55 : 1);
        c.t += (target - c.t) * (opts.ease || 0.1);
        // entrada: las letras nacen finas y van ganando cuerpo
        c.intro = clamp((t - state.born - i * 0.06) / 1.1, 0, 1);
        const intro = 1 - Math.pow(1 - c.intro, 3);
        const w = 100 + (base - 100) * intro + (max - base) * c.t;
        const wd = 100 + 22 * c.t;
        c.s.style.fontVariationSettings = '"wght" ' + w.toFixed(1) + ', "wdth" ' + wd.toFixed(1);
      }
    };
  }

  function initFlex() {
    $$("[data-flex]").forEach((el, i) => tasks.push(flexEngine(el, { phase: i * 1.7 })));
  }

  /* =============================================================
     4. CURSOR + MAGNÉTICO
     ============================================================= */
  function initCursor() {
    if (!fineHover) return;
    const cur = $("[data-cursor]");
    if (!cur) return;
    let x = -100, y = -100, ready = false;
    addEventListener("pointermove", (e) => {
      if (!ready) { ready = true; x = e.clientX; y = e.clientY; cur.classList.add("is-ready"); }
      const tgt = e.target;
      cur.classList.toggle("is-hover", !!(tgt.closest && tgt.closest("a, button, label, [data-magnetic], .swatch")));
      cur.classList.toggle("is-text", !!(tgt.closest && tgt.closest(".hero-title, .contact-title")));
    }, { passive: true });
    document.addEventListener("pointerleave", () => cur.classList.remove("is-ready"));
    document.addEventListener("pointerenter", () => ready && cur.classList.add("is-ready"));
    tasks.push(() => {
      x += (pointer.x - x) * 0.22; y += (pointer.y - y) * 0.22;
      cur.style.transform = "translate3d(" + x + "px," + y + "px,0)";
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

  function initRail() {
    const num = $("[data-rail-num]"), name = $("[data-rail-name]"), fill = $("[data-rail-fill]");
    if (!num || !sections.length) return;
    let shown = -1;
    tasks.push(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      fill.style.transform = "scaleY(" + (max > 0 ? scrollY / max : 0).toFixed(4) + ")";
      if (tone.idx !== shown) {
        shown = tone.idx;
        num.textContent = String(shown + 1).padStart(2, "0");
        name.textContent = sections[shown].name;
      }
    });
  }

  function initReveals() {
    const els = $$("[data-reveal]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    root.classList.add("js-reveal");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-revealed"); io.unobserve(e.target); }
    }), { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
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
  function toast(msg) {
    const t = $("[data-toast]");
    if (!t) return;
    t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 1900);
  }
  function copy(text, msg) {
    const done = () => { toast(msg || "Copiado ✓"); ui("pop", 0.35); };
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
    web:        ["#C49A5A", "#3B2A1A", "#0F0F0E"],
    app:        ["#8C98A6", "#1F262E", "#0E1013"],
    juego:      ["#A4533F", "#2A1512", "#0F0D0C"],
    software:   ["#6E8B79", "#18221C", "#0D100E"],
    imagen:     ["#C2B192", "#3A3326", "#141412"],
    publicidad: ["#CC7A4C", "#3A1F12", "#100C0A"]
  };
  const STATUS = { entregado: "Entregado", boceto: "Boceto", muestra: "Muestra", fabricando: "En fabricación" };
  const lineName = (id) => ((data.lines || []).find(l => l.id === id) || {}).name || id;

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

  function mountWorks() {
    const grid = $("[data-works]");
    if (!grid || !data.works || grid.querySelector(".card")) return;
    grid.innerHTML = data.works.map(w => {
      const slot = w.status === "fabricando";
      return '<button type="button" class="card' + (slot ? " is-slot" : "") + '" data-id="' + esc(w.id) + '" data-line="' + esc(w.line) + '" style="view-transition-name:vt-' + esc(w.id) + '">' +
        '<div class="card-cover"><span class="card-status" data-s="' + esc(w.status) + '">' + esc(STATUS[w.status] || "") + "</span>" + artHTML(w) + "</div>" +
        '<div class="card-meta"><h3 class="card-title">' + esc(w.title) + '</h3><span class="card-line">' + esc(lineName(w.line)) + " · " + esc(w.year) + "</span></div>" +
        (w.post ? '<span class="card-read">Leer la historia <i aria-hidden="true">→</i></span>' : "") +
        "</button>";
    }).join("");
  }

  function setFilter(f) {
    const chips = $$("[data-filter]");
    chips.forEach(c => c.classList.toggle("is-on", c.dataset.filter === f));
    vt(() => $$(".card").forEach(c => c.classList.toggle("is-out", f !== "all" && c.dataset.line !== f)));
  }

  function initWorks() {
    $$("[data-filter]").forEach(c => c.addEventListener("click", () => setFilter(c.dataset.filter)));
    $$("[data-line]", $("[data-line-list]")).forEach(a => a.addEventListener("click", () => setFilter(a.dataset.line)));

    const sheet = $("[data-sheet]");
    if (!sheet || typeof sheet.showModal !== "function") return;
    $("[data-works]").addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      if (card) openWork(card.dataset.id, true);
    });

    // Página completa del proyecto. "push" = añade un paso al historial
    // para que el botón Atrás del móvil la cierre (y el enlace se pueda compartir).
    let closingFromHistory = false;
    function openWork(id, push) {
      const w = data.works.find(x => x.id === id);
      if (!w) return;
      const visitTop = $("[data-sheet-topvisit]");
      if (visitTop) { visitTop.hidden = !w.url; if (w.url) visitTop.href = w.url; }
      const tt = $("[data-sheet-toptitle]"); if (tt) tt.textContent = w.title;
      const cover = $("[data-sheet-cover]");
      cover.innerHTML = artHTML(w);
      const gal = $("[data-sheet-gallery]");
      if (gal) {
        const g = w.gallery || [];
        gal.innerHTML = g.length > 1 ? g.map((im, i) =>
          '<button type="button" class="thumb' + (i === 0 ? " is-on" : "") + '" data-src="' + esc(im.src) + '" data-alt="' + esc(im.alt || w.title) + '" aria-label="Ver imagen ' + (i + 1) + '">' +
          '<img src="' + esc(im.src) + '" alt="" loading="lazy" decoding="async"></button>').join("") : "";
        gal.hidden = g.length < 2;
      }
      $("[data-sheet-meta]").textContent = (w.client ? w.client + " · " : "") + lineName(w.line) + " · " + w.year + " · " + (STATUS[w.status] || "");
      $("[data-sheet-title]").textContent = w.title;
      $("[data-sheet-summary]").textContent = w.summary || "";
      $("[data-sheet-tags]").innerHTML = (w.tags || []).map(t => "<li>" + esc(t) + "</li>").join("");
      const acts = [];
      if (w.url) acts.push('<a class="btn btn-solid" href="' + esc(w.url) + '" target="_blank" rel="noopener">Visitar la web ↗</a>');
      acts.push('<a class="btn btn-ghost" href="#contacto" data-want="' + esc(w.line) + '">Quiero algo así</a>');
      $("[data-sheet-actions]").innerHTML = acts.join("");

      const post = $("[data-sheet-post]"), p = w.post;
      if (post) {
        post.innerHTML = !p ? "" :
          (p.note ? '<p class="post-note">' + esc(p.note) + "</p>" : "") +
          (p.story ? '<section class="post-block"><h4>La casa</h4><p>' + esc(p.story) + "</p></section>" : "") +
          (p.built && p.built.length ? '<section class="post-block"><h4>Qué hice</h4><ul class="post-list">' + p.built.map(b => "<li>" + esc(b) + "</li>").join("") + "</ul></section>" : "") +
          (p.changes && p.changes.length ? '<section class="post-block"><h4>Cambios integrados</h4><ol class="post-log">' + p.changes.map(c => "<li><time>" + esc(c.date) + "</time><span>" + esc(c.text) + "</span></li>").join("") + "</ol></section>" : "") +
          (w.url ? '<div class="post-end"><p>¿Quieres verla funcionando?</p><a class="btn btn-solid btn-big" href="' + esc(w.url) + '" target="_blank" rel="noopener">Visitar ' + esc(w.title) + " ↗</a></div>" : "");
      }
      sheet.classList.toggle("is-post", !!p);
      sheet.classList.remove("is-scrolled");
      if (!sheet.open) sheet.showModal();
      root.classList.add("is-locked");
      sheet.scrollTop = 0;
      const back = $("[data-sheet-close]"); if (back) back.focus({ preventScroll: true });
      if (push) history.pushState({ bfWork: id }, "", "#proyecto-" + id);
      ui("barrido", 0.25);
    }

    function closeWork() { if (sheet.open) sheet.close(); }

    sheet.addEventListener("close", () => {
      root.classList.remove("is-locked");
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
      const th = e.target.closest(".thumb");
      if (th) {
        $$(".thumb", sheet).forEach(t => t.classList.toggle("is-on", t === th));
        const img = $("[data-sheet-cover] img");
        if (img) {
          img.style.transition = "opacity .25s"; img.style.opacity = "0";
          setTimeout(() => { img.src = th.dataset.src; img.alt = th.dataset.alt; img.onload = () => (img.style.opacity = "1"); }, 200);
        }
        sheet.scrollTo({ top: 0, behavior: "smooth" });
      }
      const want = e.target.closest("[data-want]");
      if (want) {
        e.preventDefault();
        const map = { web: "una web", app: "una app", juego: "un juego", software: "software a medida", imagen: "imágenes", publicidad: "publicidad" };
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
      ].join("\n") }
  ];

  const PLAY_SVG = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>';

  const storeRender = {
    iconos() {
      return '<div class="store-grid icons">' + ICONS.map(([id, name, body]) =>
        '<div class="item icon-tile"><div class="glyph">' + ICON_WRAP(body) + "</div>" +
        '<div><p class="item-name">' + esc(name) + '</p><div class="item-actions">' +
        '<button type="button" class="mini" data-copy-icon="' + id + '">Copiar</button>' +
        '<button type="button" class="mini" data-dl-icon="' + id + '">.svg</button></div></div></div>').join("") + "</div>";
    },
    sonidos() {
      return '<div class="store-grid sounds">' + SOUNDS.map(s =>
        '<div class="item sound-row"><button type="button" class="play" data-play="' + s.id + '" aria-label="Escuchar ' + esc(s.name) + '">' + PLAY_SVG + "</button>" +
        '<div class="sound-info"><p class="sound-title">' + esc(s.name) + '</p><canvas class="wave" data-wave="' + s.id + '" aria-hidden="true"></canvas><p class="item-name">' + esc(s.use) + "</p></div>" +
        '<button type="button" class="mini" data-dl-sound="' + s.id + '">.wav</button></div>').join("") + "</div>";
    },
    efectos() {
      return '<div class="store-grid effects">' + FX.map(f =>
        '<div class="item effect-row"><div class="effect-stage" data-stage="' + f.id + '">' + f.stage + "</div>" +
        '<div class="effect-copy"><h3>' + esc(f.name) + "</h3><p>" + esc(f.desc) + '</p><div class="item-actions" style="margin-top:1rem">' +
        '<button type="button" class="mini" data-copy-fx="' + f.id + '">Copiar código</button>' +
        '<button type="button" class="mini" data-dl-fx="' + f.id + '">.html</button></div></div></div>').join("") + "</div>";
    },
    paletas() {
      return '<div class="store-grid palettes">' + (data.themes || data.palettes || []).map((p, i) =>
        '<div class="item palette-row"><div class="swatches">' + p.colors.map((c, j) => {
          const light = hex(c).reduce((a, b) => a + b, 0) > 400;
          return '<button type="button" class="swatch" data-copy-hex="' + c + '" style="background:' + c + ";color:" + (light ? "#141412" : "#ECE7DD") + '" aria-label="Copiar ' + c + '"><span>' + c + "</span></button>";
        }).join("") + '</div><div class="palette-head"><p class="item-name">' + esc(p.name) + '</p><button type="button" class="mini" data-copy-pal="' + i + '">Copiar CSS</button></div></div>').join("") + "</div>";
    }
  };

  let demoTasks = [];
  function mountDemos(panel) {
    demoTasks = [];
    $$("[data-demo-flex]", panel).forEach(el => demoTasks.push(flexEngine(el, { base: 220, max: 900, radius: 1.3, ease: 0.12 })));
    $$("[data-demo-magnet]", panel).forEach(el => magnetize(el, 0.32));
    $$("[data-demo-mesh]", panel).forEach(cv => {
      const x = cv.getContext("2d"), cols = ["#C49A5A", "#3B2A1A", "#2B3138"];
      let mx = 0.5, my = 0.5;
      cv.parentElement.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; });
      demoTasks.push((t) => {
        const W = cv.width = cv.clientWidth / 2, H = cv.height = cv.clientHeight / 2;
        if (!W || !H) return;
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
      let target = 0, cur = 0;
      el.parentElement.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); target = clamp((e.clientX - r.left) / r.width, 0, 1); });
      const label = el.parentElement.querySelector(".demo-gradient-label");
      demoTasks.push(() => {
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

  function initStore() {
    const panel = $("[data-store]"), tabs = $$("[data-tab]");
    if (!panel || !tabs.length) return;
    const counts = { iconos: ICONS.length, sonidos: SOUNDS.length, efectos: FX.length, paletas: (data.themes || data.palettes || []).length };
    $$("[data-count]").forEach(s => s.textContent = counts[s.dataset.count] || "");

    function show(name) {
      tabs.forEach(t => { const on = t.dataset.tab === name; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", String(on)); });
      vt(() => { panel.innerHTML = storeRender[name](); mountDemos(panel); if (name === "sonidos") requestAnimationFrame(() => drawWaves(panel)); });
    }
    tabs.forEach(t => t.addEventListener("click", () => show(t.dataset.tab)));
    show("iconos");

    tasks.push((t) => { for (let i = 0; i < demoTasks.length; i++) demoTasks[i](t); });

    panel.addEventListener("click", (e) => {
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
      } else if (d.copyFx) copy(FX.find(f => f.id === d.copyFx).code, "Código copiado ✓");
      else if (d.dlFx) {
        const f = FX.find(x => x.id === d.dlFx);
        const html = "<!doctype html>\n<html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>" + f.name + " — Brito Factory</title></head>\n<body style=\"margin:0;min-height:100vh;display:grid;place-items:center;background:#E8E3D8\">\n" + f.code + "\n</body></html>";
        download(new Blob([html], { type: "text/html" }), "bf-" + f.id + ".html");
      } else if (d.copyHex) copy(d.copyHex, d.copyHex + " copiado ✓");
      else if (d.copyPal) {
        const p = (data.themes || data.palettes)[+d.copyPal];
        copy(":root {\n" + p.colors.map((c, i) => "  --color-" + (i + 1) + ": " + c + ";").join("\n") + "\n}", "Paleta copiada ✓");
      }
    });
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
      const que = fd.getAll("que");
      if (!nombre || !msg) {
        note.textContent = "Dime tu nombre y en qué estás pensando."; note.classList.add("is-warn");
        ui("error", 0.4);
        (nombre ? form.mensaje : form.nombre).focus();
        return;
      }
      note.classList.remove("is-warn");
      const text = "Hola Franco, soy " + nombre + "." + (que.length ? " Necesito " + que.join(", ") + "." : "") + "\n\n" + msg;
      if (c.whatsapp) {
        window.open("https://wa.me/" + c.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(text), "_blank", "noopener");
      } else if (c.email) {
        location.href = "mailto:" + c.email + "?subject=" + encodeURIComponent("Encargo — " + nombre) + "&body=" + encodeURIComponent(text);
      } else {
        copy(text, "Mensaje copiado ✓");
        note.textContent = "Aún no hay WhatsApp configurado: tu mensaje está copiado, pégalo por Instagram.";
        return;
      }
      ui("exito", 0.4);
      note.textContent = "Perfecto. Te respondo en persona, pronto.";
    });
  }

  /* =============================================================
     11. COLORES DE LA CASA — carrusel de paletas que recolorea todo
     ============================================================= */
  const THEMES = data.themes || [];
  let themeIdx = 0;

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
    const t = THEMES[themeIdx];
    if (t.original) {
      sections.forEach(s => { s.bg = s.orig.bg; s.fg = s.orig.fg; s.acc = s.orig.acc; });
      tone.tAcc2 = hex(t.colors[1]);
    } else {
      const r = themeRoles(t);
      sections.forEach(s => { const c = r[s.role] || r.base; s.bg = c.bg; s.fg = c.fg; s.acc = c.acc; });
      tone.tAcc2 = r.acc2;
    }
    if (tone.retarget) tone.retarget();
    try { localStorage.setItem("bf-theme", t.id); } catch (_) {}

    // Interfaz: nombre, punto del menú, tarjeta activa
    $$("[data-theme-name]").forEach(el => el.textContent = t.name);
    const mock = $("[data-mock]");
    if (mock) t.colors.forEach((c, k) => mock.style.setProperty("--p" + (k + 1), c));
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
    if (!(opts && opts.silent)) { toast("Color: " + t.name); ui("tic", 0.12); }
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
    if (prev) prev.addEventListener("click", () => applyTheme(themeIdx - 1));
    if (next) next.addEventListener("click", () => applyTheme(themeIdx + 1));
    if (cyc) cyc.addEventListener("click", () => applyTheme(themeIdx + 1));

    let saved = 0;
    try { const id = localStorage.getItem("bf-theme"); const k = THEMES.findIndex(t => t.id === id); if (k > 0) saved = k; } catch (_) {}
    applyTheme(saved, { silent: true });
    if (track && saved) requestAnimationFrame(() => { const c = $$(".pal-card", track)[saved]; if (c) track.scrollLeft = c.offsetLeft - (track.clientWidth - c.clientWidth) / 2; });
  }

  /* =============================================================
     BOOT
     ============================================================= */
  function boot() {
    safe(mountWorks, "mountWorks");
    safe(initTone, "initTone");
    safe(initThemes, "initThemes");
    safe(initField, "initField");
    safe(initFlex, "initFlex");
    safe(initCursor, "initCursor");
    safe(initMagnetic, "initMagnetic");
    safe(initNav, "initNav");
    safe(initRail, "initRail");
    safe(initReveals, "initReveals");
    safe(initWorks, "initWorks");
    safe(initStore, "initStore");
    safe(initSoundToggle, "initSoundToggle");
    safe(initOrder, "initOrder");
    requestAnimationFrame(loop);
    root.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
