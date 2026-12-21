/* =============================================================
   Carrusel 3D de Trabajos.
   Las webs van colocadas por dentro de un cilindro alrededor de la
   cámara; las tarjetas se ondulan según la velocidad y debajo hay
   un suelo con cuadrícula.
   · Ordenador: el cilindro gira al hacer scroll.
   · Móvil (lib/carrusel-movil.js): teléfonos 3D que se mueven con el dedo. La cinta
     normal sigue encima, invisible, y recibe el gesto y el toque.
     Sale en todos los teléfonos: si va justo baja la nitidez (y lo recuerda
     30 días), pero los teléfonos 3D no se quitan.
   Para probar en el móvil: ?3d=si lo fuerza, ?3d=no lo quita.
   Si no hay WebGL o con "reducir movimiento" queda la cinta normal.
   ============================================================= */
const belt = document.querySelector("[data-belt]");
const mqPC = matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
// Ordenador = ratón y 768 px o más (con el zoom de Windows al 125-150 % un portátil mide menos de 1024).
// Todo lo que no es ordenador con ratón (teléfonos, tumbadas, tabletas) ve el carrusel 3D del móvil
const mqMovil = matchMedia("not all and (min-width: 768px) and (hover: hover) and (pointer: fine)");
// «Reducir movimiento» del teléfono se ignora a propósito: todos ven la web completa (decisión de Franco, 17/12)
const reduce = matchMedia("not all");
const forzado = new URLSearchParams(location.search).get("3d"), CLAVE = "bf-3d-movil-no";
let glDead = false, caidas = 0;

const movilApto = forzado !== "no";
// Todos los teléfonos empiezan con la máxima nitidez; solo si en ese momento da tirones se baja un poco
const movilJusto = false;
try { localStorage.removeItem(CLAVE); } catch (_) {}

/* Mientras gira el logo de la entrada se descarga todo el 3D (Three.js, el carrusel y las fotos de las
   primeras webs). La entrada espera a que esté (como mucho unos 3 s): así al bajar ya está montado. */
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
if (belt && !reduce.matches && forzado !== "no") {
  const tipo = mqPC.matches ? "pc" : mqMovil.matches ? "movil" : "";
  if (tipo) {
    const link = (href, rel, as) => new Promise(ok => {
      const l = document.createElement("link"); l.rel = rel; if (as) l.as = as; l.href = href;
      l.onload = l.onerror = ok; document.head.append(l);
    });
    const foto = (src) => new Promise(ok => { const i = new Image(); i.decoding = "async"; i.onload = () => i.decode().catch(() => {}).then(ok); i.onerror = ok; i.src = src; });
    const D = window.__BRAND__ || {}, C = D.carrusel || {};
    const ids = [...(C.primero || []), ...(D.works || []).map(w => w.id)].filter((x, i, a) => a.indexOf(x) === i).slice(0, C.max || 7);
    window.__bfPrecarga = Promise.all([
      link(THREE_URL, "modulepreload"),
      tipo === "movil" ? link(new URL("./carrusel-movil.js" + new URL(import.meta.url).search, import.meta.url).href, "modulepreload") : 0,
      ...ids.map(id => foto("assets/img/" + id + (tipo === "movil" ? "-3dm" : "-3d") + ".webp")),
    ]);
  }
}

if (belt) {
  let api = null, modo = "", loading = false, cerca = false;
  const want = () => glDead || reduce.matches ? "" : !cerca ? "" : mqPC.matches ? "pc" : mqMovil.matches && movilApto ? "movil" : "";
  const parar = () => { if (api) api.stop(); api = null; modo = ""; };
  const sync = async () => {
    const m = want();
    if (api && modo !== m) parar();
    if (!m || api || loading) return;
    loading = true;
    try {
      const THREE = await import(THREE_URL);
      const ahora = want();
      if (ahora) {
        const abrir = ahora === "movil" ? (await import("./carrusel-movil.js" + new URL(import.meta.url).search)).start : start;
        api = abrir(THREE, () => {
          // El teléfono puede quitarle la gráfica a la página (al cambiar de app, por ejemplo): se vuelve a montar
          glDead = true; parar();
          if (ahora === "movil" && ++caidas < 3) setTimeout(() => { glDead = false; sync(); }, 700);
        }, { justo: movilJusto });
        modo = ahora; if (!api) glDead = true;
      }
    } catch (e) { console.warn("[carrusel3d] sin 3D:", e); glDead = true; }
    loading = false;
    if (want() !== modo) sync();
  };
  // Si el 3D no puede montarse, se enseña la cinta normal (nunca un hueco vacío)
  const sinEspera = () => document.documentElement.classList.remove("bf-3d-espera");
  const vigila = setInterval(() => { if (belt.classList.contains("is-3d")) { clearInterval(vigila); sinEspera(); } else if (glDead && !api) { clearInterval(vigila); sinEspera(); } }, 200);
  setTimeout(() => { if (!belt.classList.contains("is-3d")) sinEspera(); }, 10000);
  [mqPC, mqMovil, reduce].forEach(q => q.addEventListener("change", sync));
  // No se descarga nada hasta que la sección está cerca
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cerca = true; near.disconnect(); sync(); } }, { rootMargin: "1600px 0px" });
  const mirar = () => { near.observe(belt); sync(); };
  // Todo se descargó durante la entrada: al terminar se monta el 3D enseguida, sin esperar a que la sección esté cerca
  if (window.__bfEntrada) addEventListener("bf-entrada-fin", async () => { await window.__bfFabrica; cerca = true; mirar(); }, { once: true });
  else mirar();
}

function start(THREE, onLost) {
  const sticky = belt.querySelector(".belt-sticky"), grid = belt.querySelector("[data-works]");
  const nEl = belt.querySelector("[data-belt-n]");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" }); }
  catch (e) { console.warn("[carrusel3d] sin WebGL:", e); return null; }
  renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onLost(); });
  const host = document.createElement("div"); host.className = "belt-3d"; host.setAttribute("aria-hidden", "true");
  sticky.prepend(host);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 200);
  const R = 10, W = 4.8, H = 3.0, GAP = .5, STEP = (W + GAP) / R;
  const aniso = renderer.capabilities.getMaxAnisotropy();

  /* ---------- tarjetas ---------- */
  const VS = `
    uniform float uAngle, uR, uWave, uTime, uIntro;
    varying vec2 vUv; varying float vA;
    void main() {
      vUv = uv;
      float x = position.x, y = position.y;
      float a = uAngle + x / uR;
      float w = uWave;
      float t = uTime;
      // ondulación tipo tela: bordes que suben y bajan, y una curva hacia la cámara
      y += w * (.16 * sin(x * 1.15 + t * 1.6 + uAngle * 2.0) + .05 * y * sin(x * 1.9 - t));
      float r = uR - w * .55 * cos(x * .9 + t * 1.2) - (1.0 - uIntro) * 4.0;
      y += (1.0 - uIntro) * -1.6;
      vA = a;
      gl_Position = projectionMatrix * viewMatrix * vec4(sin(a) * r, y, -cos(a) * r, 1.0);
    }`;
  const FS = `
    uniform sampler2D uMap; uniform float uHover, uIntro, uAsp; uniform vec3 uBg;
    varying vec2 vUv; varying float vA;
    float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
    void main() {
      vec2 p = (vUv - .5) * vec2(uAsp, 1.0);
      float d = rbox(p, vec2(uAsp, 1.0) * .5, .035);
      float edge = 1.0 - smoothstep(-.002, .002, d);
      if (edge <= 0.0) discard;
      vec3 c = texture2D(uMap, vUv).rgb;
      float side = smoothstep(.18, .95, abs(vA));
      c = mix(c, uBg, side * .72);
      c *= 1.0 + uHover * .08;
      gl_FragColor = vec4(mix(uBg, c, uIntro), 1.0);
      #include <colorspace_fragment>
    }`;
  const geo = new THREE.PlaneGeometry(W, H, 64, 24);
  let cards = []; // { id, mesh, mat }
  const texCache = new Map();
  // Las imágenes suben a la tarjeta gráfica de una en una, antes de verse: así no hay tirón al llegar
  const cola = []; let subiendo = false;
  async function subir(tex) {
    cola.push(tex); if (subiendo) return; subiendo = true;
    while (cola.length && !stopped) {
      await new Promise(ok => requestAnimationFrame(() => setTimeout(ok, 0)));
      const x = cola.shift(); if (stopped) break;
      renderer.initTexture(x); kick();
    }
    subiendo = false;
  }
  const bgCol = new THREE.Color(), fgCol = new THREE.Color();

  function cardTexture(el) {
    const id = el.dataset.id, title = el.querySelector(".card-title")?.textContent || "", line = el.querySelector(".card-line")?.textContent || "";
    const key = id + "|" + title + "|" + line;
    if (texCache.has(key)) return texCache.get(key);
    const cv = document.createElement("canvas"); cv.width = 1600; cv.height = 1000;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#111"; ctx.fillRect(0, 0, 1600, 1000);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = aniso;
    const fallback = el.querySelector(".card-cover img")?.getAttribute("src");
    const img = new Image(); img.decoding = "async";
    const paint = () => {
      if (img.naturalWidth) {
        const s = Math.max(1600 / img.naturalWidth, 1000 / img.naturalHeight);
        ctx.drawImage(img, (1600 - img.naturalWidth * s) / 2, 0, img.naturalWidth * s, img.naturalHeight * s);
      }
      const g = ctx.createLinearGradient(0, 520, 0, 1000); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.55, "rgba(0,0,0,.72)"); g.addColorStop(1, "rgba(0,0,0,.9)");
      ctx.fillStyle = g; ctx.fillRect(0, 520, 1600, 480);
      const cs = getComputedStyle(document.documentElement);
      const disp = getComputedStyle(el.querySelector(".card-title") || el).fontFamily;
      ctx.fillStyle = "#fff"; ctx.textBaseline = "alphabetic";
      ctx.font = `600 64px ${disp}`; ctx.fillText(title, 60, 920);
      ctx.font = `500 26px ${cs.getPropertyValue("--mono") || "monospace"}`; ctx.globalAlpha = .75;
      ctx.fillText(line.toUpperCase(), 62, 860); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(1520, 905, 30, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.fill();
      ctx.fillStyle = "#111"; ctx.font = "600 30px sans-serif"; ctx.textAlign = "center"; ctx.fillText("↗", 1520, 916); ctx.textAlign = "left";
      tex.needsUpdate = true; subir(tex);
    };
    img.onload = () => img.decode().catch(() => {}).then(() => { if (!stopped) paint(); }); img.onerror = () => { if (fallback && img.src.indexOf(fallback) < 0) img.src = fallback; else paint(); };
    img.src = "assets/img/" + id + "-3d.webp";
    texCache.set(key, tex);
    return tex;
  }

  function rebuild() {
    cards.forEach(c => { scene.remove(c.mesh); c.mat.dispose(); });
    cards = [...grid.querySelectorAll(".card:not(.is-out)")].map((el) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide,
        uniforms: { uMap: { value: cardTexture(el) }, uAngle: { value: 0 }, uR: { value: R }, uWave: { value: 0 }, uTime: { value: 0 },
          uHover: { value: 0 }, uIntro: { value: 0 }, uAsp: { value: W / H }, uBg: { value: bgCol } }
      });
      const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
      return { id: el.dataset.id, el, mesh, mat, hover: 0 };
    });
  }

  /* ---------- suelo con cuadrícula ---------- */
  const floorMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uFg: { value: fgCol }, uRot: { value: 0 }, uIntro: { value: 0 } },
    vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform vec3 uFg; uniform float uRot, uIntro; varying vec3 vP;
      void main(){
        float c = cos(uRot), s = sin(uRot);
        vec2 p = mat2(c, -s, s, c) * vP.xz / 1.3;
        vec2 g = abs(fract(p - .5) - .5) / fwidth(p);
        float line = 1.0 - min(min(g.x, g.y), 1.0);
        float dist = length(vP.xz);
        float fade = smoothstep(34.0, 6.0, dist) * smoothstep(1.5, 5.0, dist);
        gl_FragColor = vec4(uFg, line * fade * .3 * uIntro);
      }`
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90, 1, 1), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 - 1.05; floor.frustumCulled = false;
  scene.add(floor);

  /* ---------- medidas ---------- */
  let vw = 1, vh = 1;
  function resize() {
    vw = sticky.clientWidth; vh = sticky.clientHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    // la tarjeta central ocupa el alto del hueco que deja la cinta normal
    const gr = grid.getBoundingClientRect(), sr = sticky.getBoundingClientRect();
    const target = Math.min(Math.max(gr.height * .8, vh * .32), vh * .46, (vw * .44) * H / W);
    camera.position.set(0, .7, 0); camera.rotation.set(-.07, 0, 0);
    camera.fov = 2 * Math.atan((H / 2) / R * (vh / target)) * 180 / Math.PI;
    const cy = (gr.top + gr.height / 2) - sr.top;               // centro de la cinta en pantalla
    camera.setViewOffset(vw, vh, 0, vh / 2 - cy, vw, vh);
    camera.updateProjectionMatrix();
  }
  let colKey = "";
  function readColors() {
    const sec = belt.closest("section") || document.body, s = getComputedStyle(sec);
    const v = (s.getPropertyValue("--bg") || getComputedStyle(document.documentElement).getPropertyValue("--bg")).trim();
    const bg = s.backgroundColor && s.backgroundColor !== "rgba(0, 0, 0, 0)" ? s.backgroundColor : (v || "#111");
    const key = bg + "|" + s.color; if (key === colKey) return; colKey = key;
    try { bgCol.set(bg); } catch (e) { bgCol.set("#111"); }
    fgCol.set(s.color || "#eee");
    kick();
    renderer.setClearColor(bgCol, 1);
  }

  /* ---------- puntero: qué tarjeta está debajo ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = -1, rot = 0, rotT = 0;
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const d = ray.ray.direction, hz = Math.hypot(d.x, d.z);
    const a = Math.atan2(d.x, -d.z), y = ray.ray.origin.y + R * d.y / hz;
    if (Math.abs(y) > H / 2) return -1;
    for (let i = 0; i < cards.length; i++) if (Math.abs(a - (i * STEP - rot)) < W / (2 * R)) return i;
    return -1;
  }
  const onMove = (e) => { const h = pick(e); if (h !== hovered) { hovered = h; host.classList.toggle("is-hover", h >= 0); kick(); } };
  const onLeave = () => { hovered = -1; host.classList.remove("is-hover"); kick(); };
  const onClick = (e) => { const i = pick(e); if (i >= 0 && cards[i].el.isConnected) cards[i].el.click(); };
  host.addEventListener("pointermove", onMove); host.addEventListener("pointerleave", onLeave); host.addEventListener("click", onClick);
  // Teclado: al enfocar una web (Tab) se ve la cinta normal (CSS) y la página baja hasta ella
  const onFocus = (e) => {
    const el = e.target.closest?.(".card"); if (!el) return;
    const i = cards.findIndex(c => c.el === el); if (i < 0 || cards.length < 2) return;
    const top = belt.getBoundingClientRect().top + scrollY, len = belt.offsetHeight - sticky.offsetHeight;
    scrollTo({ top: top + len * (i / (cards.length - 1)), behavior: "smooth" });
  };
  grid.addEventListener("focusin", onFocus);

  /* ---------- bucle (se para solo cuando todo está quieto) ---------- */
  let raf = 0, visible = false, stopped = false, t0 = performance.now(), intro = 0, introOn = false, wave = .18, frameN = 0, lastN = "";
  function kick() { if (!raf && visible && !stopped) raf = requestAnimationFrame(frame); }
  function progress() {
    const len = belt.offsetHeight - sticky.offsetHeight;
    return len > 0 ? Math.min(1, Math.max(0, -belt.getBoundingClientRect().top / len)) : 0;
  }
  function frame(now) {
    raf = 0;
    const t = (now - t0) / 1000;
    if (frameN++ % 30 === 0 || colDirty) readColors();
    if (now > colUntil) colDirty = false;
    const n = cards.length;
    rotT = progress() * Math.max(0, n - 1) * STEP;
    const prev = rot; rot += (rotT - rot) * .085;
    if (Math.abs(rotT - rot) < 1e-4) rot = rotT;
    const vel = rot - prev;
    wave += (Math.min(1.4, .18 + Math.abs(vel) * 14) - wave) * .08;
    if (introOn) intro = Math.min(1, intro + .016);
    const ease = 1 - Math.pow(1 - intro, 3);
    let settling = false;
    cards.forEach((c, i) => {
      const goal = i === hovered ? 1 : 0;
      c.hover += (goal - c.hover) * .12; if (Math.abs(goal - c.hover) > .002) settling = true;
      // Con más de 11 webs la fila da la vuelta al cilindro y las últimas caerían encima de las primeras: solo se dibujan las de delante
      c.mesh.visible = Math.abs(i * STEP - rot) < 1.9;
      const u = c.mat.uniforms;
      u.uAngle.value = i * STEP - rot; u.uWave.value = wave; u.uTime.value = t; u.uHover.value = c.hover;
      u.uIntro.value = Math.min(1, Math.max(0, ease * 1.35 - Math.abs(i * STEP - rot) * .25));
    });
    floorMat.uniforms.uRot.value = rot * .35; floorMat.uniforms.uIntro.value = ease;
    const label = n ? String(Math.min(n, Math.round(rot / STEP) + 1)).padStart(2, "0") : "";
    if (nEl && label && label !== lastN) { nEl.textContent = label; lastN = label; }
    renderer.render(scene, camera);
    const busy = rot !== rotT || Math.abs(wave - .18) > .004 || (introOn && intro < 1) || settling || colDirty;
    if (busy) kick();
  }
  // Al cambiar la paleta, main.js va cambiando --bg/--fg en la sección: se repinta aunque no haya scroll
  let colDirty = false, colUntil = 0;
  const co = new MutationObserver(() => { colDirty = true; colUntil = performance.now() + 700; kick(); });
  co.observe(belt.closest("section") || document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
  const onScroll = () => kick();
  addEventListener("scroll", onScroll, { passive: true });
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { introOn = true; kick(); }
  }, { threshold: .05 });
  io.observe(sticky);

  const ro = new ResizeObserver(() => { resize(); kick(); }); ro.observe(sticky);
  // Si cambian las tarjetas (filtro o idioma: main.js las vuelve a crear), se rehace el carrusel
  const list = () => [...grid.querySelectorAll(".card:not(.is-out)")];
  const sign = (els) => els.map(el => el.dataset.id + (el.querySelector(".card-title")?.textContent || "") + (el.querySelector(".card-line")?.textContent || "")).join("|");
  let sig = "", pend = 0;
  const mo = new MutationObserver(() => {
    if (pend || stopped) return;
    pend = requestAnimationFrame(() => {
      pend = 0; if (stopped) return;
      const els = list(), now = sign(els);
      if (now !== sig || els.some((el, i) => !cards[i] || cards[i].el !== el)) { sig = now; rebuild(); resize(); kick(); }
    });
  });
  mo.observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  readColors(); rebuild(); resize();
  sig = sign(list());
  belt.classList.add("is-3d");
  try { renderer.compile(scene, camera); } catch (_) {}

  return {
    stop() {
      stopped = true;
      belt.classList.remove("is-3d");
      cancelAnimationFrame(raf); cancelAnimationFrame(pend); raf = pend = 0; visible = false;
      io.disconnect(); ro.disconnect(); mo.disconnect(); co.disconnect(); removeEventListener("scroll", onScroll);
      host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave); host.removeEventListener("click", onClick);
      grid.removeEventListener("focusin", onFocus);
      cards.forEach(c => c.mat.dispose()); texCache.forEach(t => t.dispose()); geo.dispose(); floorMat.dispose(); floor.geometry.dispose();
      renderer.dispose(); host.remove();
    }
  };
}
