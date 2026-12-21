/* =============================================================
   Carrusel 3D de Trabajos en el móvil: cada web dentro de un
   teléfono. El del centro mira de frente y los demás se giran y se
   alejan; debajo, su reflejo, y detrás, una luz del color elegido.
   Lo mueve la cinta normal (invisible), así que el dedo, el imán y
   el toque son los del propio teléfono. Lo carga lib/carrusel3d.js.
   Imágenes: assets/img/<id>-3dm.webp (si falta, la de la tarjeta).
   ============================================================= */
const W = 2, H = 4.33, FONDO = .15, SUELO = -H / 2 - .1, PASO = 2.32;

export function start(THREE, onLost, { justo = false, alBajar = () => {} } = {}) {
  const NITIDEZ = [2.5, 2, 1.5]; let nivel = justo ? 1 : 0;
  const forzado = new URLSearchParams(location.search).get("3d") === "si";
  const belt = document.querySelector("[data-belt]"), sticky = belt.querySelector(".belt-sticky"), grid = belt.querySelector("[data-works]");
  const nEl = belt.querySelector("[data-belt-n]"), track = belt.querySelector(".belt-track");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: false }); }
  catch (e) { console.warn("[carrusel-movil] sin WebGL:", e); return null; }
  const host = document.createElement("div"); host.className = "belt-3d"; host.setAttribute("aria-hidden", "true");
  const cap = document.createElement("div"); cap.className = "belt-cap"; cap.setAttribute("aria-hidden", "true");
  cap.innerHTML = "<b></b><span></span>";
  sticky.prepend(host); track.after(cap);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, NITIDEZ[nivel]));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0, 0);
  host.appendChild(renderer.domElement);
  renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!stopped) onLost(); });
  const scene = new THREE.Scene(), espejo = new THREE.Group(), camera = new THREE.PerspectiveCamera(30, 1, .1, 60), D = 11;
  espejo.scale.y = -1; espejo.position.y = 2 * SUELO; scene.add(espejo);
  espejo.visible = false; // sin reflejo invertido debajo de los teléfonos (decisión de Franco, 21/12)

  /* ---------- el teléfono: una sola pieza, con canto metálico ---------- */
  const forma = (() => {
    const s = new THREE.Shape(), w = W / 2 - .04, h = H / 2 - .04, r = .29;
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2);
    s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
    return s;
  })();
  const geo = new THREE.ExtrudeGeometry(forma, { depth: FONDO - .08, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, curveSegments: 10 });
  geo.translate(0, 0, -FONDO / 2 + .04);
  const VS = `
    varying vec3 vP, vN, vW;
    void main() {
      vP = position; vN = normalize(mat3(modelMatrix) * normal);
      vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  const FS = `
    uniform sampler2D uMap; uniform float uAsp, uLejos, uGiro, uLuz; uniform vec3 uBg, uAcc;
    varying vec3 vP, vN, vW;
    float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
    void main() {
      vec3 n = normalize(vN), c;
      if (vP.z > ${(FONDO / 2 - .002).toFixed(4)}) {
        vec2 b = vec2(${(W / 2 - .085).toFixed(3)}, ${(H / 2 - .085).toFixed(3)});
        float d = rbox(vP.xy, b, .235), aa = fwidth(d) + .001;
        vec2 uv = vP.xy / (2.0 * b);
        float a = b.x / b.y;                                   // la imagen cubre la pantalla, pegada arriba
        if (a < uAsp) uv.x *= a / uAsp; else uv.y = .5 - (.5 - uv.y) * uAsp / a;
        c = mix(texture2D(uMap, uv + .5).rgb, vec3(.004), smoothstep(-aa, aa, d));
        float banda = vP.x * .55 + vP.y * .22 + uGiro * 2.6 - .95;
        c += .075 * smoothstep(.0, .5, banda) * smoothstep(1.25, .5, banda);
      } else {
        float l = .5 + .5 * dot(n, normalize(vec3(-.55, .75, .5)));
        c = mix(vec3(.018), vec3(.62, .61, .59), l * l * l);
        c = mix(c, uAcc, .22 * (1.0 - l));
      }
      c = mix(c, uBg, uLejos);
      float alfa = 1.0;
      #ifdef REFLEJO
        float y = (${SUELO.toFixed(3)} - vW.y) / .62;
        if (y < 0.0 || y > 1.0) discard;
        alfa = .42 * (1.0 - y) * (1.0 - y) * uLuz;
      #endif
      gl_FragColor = vec4(c, alfa);
      #include <colorspace_fragment>
    }`;
  const bg = new THREE.Color(), acc = new THREE.Color(), fichas = new Map();
  let cards = [];

  function textura(el) {
    const id = el.dataset.id; if (fichas.has(id)) return fichas.get(id);
    const cv = document.createElement("canvas"); cv.width = cv.height = 2;
    const tex = new THREE.Texture(cv); tex.needsUpdate = true; tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const info = { tex, asp: { value: W / H } }, otra = el.querySelector(".card-cover img")?.getAttribute("src");
    const img = new Image(); img.decoding = "async";
    const lista3d = () => { if (stopped) return; tex.dispose(); tex.image = img; info.asp.value = img.naturalWidth / img.naturalHeight; tex.needsUpdate = true; subir(tex); };
    const cargar = (src) => { img.src = src; return img.decode().then(lista3d); };
    cargar("assets/img/" + id + "-3dm.webp").catch(() => otra && cargar(otra)).catch(() => {});
    fichas.set(id, info); return info;
  }
  function rebuild() {
    cards.forEach(c => { scene.remove(c.a); espejo.remove(c.b); c.a.material.dispose(); c.b.material.dispose(); });
    cards = lista().map(el => {
      const f = textura(el), uniforms = { uMap: { value: f.tex }, uAsp: f.asp, uLejos: { value: 1 }, uGiro: { value: 0 }, uLuz: { value: 0 }, uBg: { value: bg }, uAcc: { value: acc } };
      const a = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms }));
      const b = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms, defines: { REFLEJO: 1 }, transparent: true, side: THREE.DoubleSide }));
      a.rotation.order = b.rotation.order = "YXZ"; b.renderOrder = -1;
      scene.add(a); espejo.add(b);
      return { el, a, b, u: uniforms };
    });
    capN = -1;
  }

  // Las imágenes suben a la tarjeta gráfica de una en una, antes de verse: así no hay tirón al llegar
  const cola = []; let subiendo = false;
  async function subir(tex) {
    cola.push(tex); if (subiendo) return; subiendo = true;
    while (cola.length && !stopped) {
      await new Promise(ok => requestAnimationFrame(() => setTimeout(ok, visible ? 0 : 160))); // si aún no se ve, sin prisa
      const x = cola.shift(); if (stopped) break;
      renderer.initTexture(x); medir = -12; kick();
    }
    subiendo = false;
  }

  /* ---------- luz de fondo con el color elegido ---------- */
  const luz = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uAcc: { value: acc }, uA: { value: 0 } },
    vertexShader: "varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 uAcc; uniform float uA; varying vec2 v;
      void main(){ float d = length(v), a = pow(max(0.0, 1.0 - d), 1.55);
        a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160.0 * step(d, 1.0);
        gl_FragColor = vec4(uAcc, clamp(a, 0.0, 1.0) * uA);
        #include <colorspace_fragment>
      }` }));
  luz.position.set(0, .1, -3.2); luz.scale.set(8.4, 8.4, 1); luz.renderOrder = -3; scene.add(luz);

  /* ---------- medidas ---------- */
  let vw = 0, vh = 0, paradas = [];
  function resize() {
    const w0 = vw, h0 = vh; vw = host.clientWidth; vh = host.clientHeight; if (!vw || !vh) return;
    if (vw !== w0 || vh !== h0) renderer.setSize(vw, vh, false);
    const g = grid.getBoundingClientRect(), h = host.getBoundingClientRect();
    const px = Math.min(g.height * .88, vw * 1.16) / H;        // píxeles por unidad
    belt.style.setProperty("--paso", (PASO * px).toFixed(1) + "px");
    camera.aspect = vw / vh; camera.fov = 2 * Math.atan(vh / px / 2 / D) * 180 / Math.PI;
    camera.position.set(0, .7, D); camera.lookAt(0, 0, 0);
    camera.setViewOffset(vw, vh, 0, vh / 2 - (g.top + g.height * .485 - h.top), vw, vh);
    camera.updateProjectionMatrix();
    const q = grid.getBoundingClientRect(), max = grid.scrollWidth - grid.clientWidth;
    paradas = cards.map(c => { const r = c.el.getBoundingClientRect(); return Math.min(max, Math.max(0, r.left - q.left + grid.scrollLeft + r.width / 2 - grid.clientWidth / 2)); });
  }
  // Posición de la cinta en "número de tarjeta" (2,5 = entre la 3.ª y la 4.ª)
  function cinta() {
    const x = grid.scrollLeft, P = paradas;
    for (let i = 1; i < P.length; i++) if (x <= P[i]) return i - 1 + Math.max(0, (x - P[i - 1]) / Math.max(1, P[i] - P[i - 1]));
    return Math.max(0, P.length - 1);
  }
  function colores() {
    const r = getComputedStyle(grid);
    try { bg.set(r.getPropertyValue("--bg").trim()); acc.set(r.getPropertyValue("--acc").trim()); } catch (_) {}
  }

  /* ---------- fluidez: dos tandas lentas seguidas y baja un punto la nitidez ---------- */
  let medir = -12, antes = 0, lentos = 0, malas = 0;
  function tirones(now) {
    const dt = now - antes; antes = now;
    if (dt > 400 || nivel >= NITIDEZ.length - 1 || ++medir <= 0) return false;
    if (dt > 42) lentos++;
    if (medir < 30) return false;
    malas = lentos > 12 ? malas + 1 : 0; medir = 0; lentos = 0;
    return malas > 1;
  }

  /* ---------- bucle (se para cuando todo está quieto) ---------- */
  let raf = 0, stopped = false, visible = false, intro = 0, pos = 0, inc = 0, capN = -1, colDirty = true, colUntil = 0;
  const kick = () => { if (!raf && visible && !stopped) raf = requestAnimationFrame(frame); };
  const suave = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  function frame(now) {
    raf = 0;
    if (tirones(now)) { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, NITIDEZ[++nivel])); malas = 0; medir = -12; alBajar(); }
    if (colDirty) { colores(); if (now > colUntil) colDirty = false; }
    const meta = cinta(), prev = pos;
    pos += (meta - pos) * .38; if (Math.abs(meta - pos) < 1e-4) pos = meta;
    const vel = pos - prev;
    inc += (Math.max(-1, Math.min(1, vel * 9)) - inc) * .14; if (Math.abs(inc) < .001 && !vel) inc = 0; // se inclinan con el impulso
    intro = Math.min(1, intro + .014);
    cards.forEach((c, i) => {
      const d = i - pos, m = Math.min(1, Math.abs(d)), s = Math.sign(d) * m * m * (3 - 2 * m);
      const e = suave(intro * 1.7 - Math.min(2, Math.abs(d)) * .3);
      const x = d * PASO - s * .12, z = -Math.abs(s) * 1.15 - Math.max(0, Math.abs(d) - 1) * .5, y = (1 - e) * -.9;
      const ry = -s * .62 - inc * .3 + (1 - e) * 1.5, rz = -inc * .05, ver = Math.abs(d) < 2.4;
      [c.a, c.b].forEach(o => { o.visible = ver; o.position.set(x, o === c.b ? Math.max(0, y) : y, z); o.rotation.set(0, ry, rz); });
      c.u.uLejos.value = Math.min(.8, Math.abs(s) * .42 + (1 - e) * .8); c.u.uGiro.value = -ry; c.u.uLuz.value = e;
    });
    luz.material.uniforms.uA.value = .92 * suave(intro * 1.4);
    const k = Math.round(pos);
    if (cards[k] && k !== capN) {
      capN = k;
      const el = cards[k].el;
      cap.firstChild.textContent = el.querySelector(".card-title")?.textContent || "";
      cap.lastChild.textContent = el.querySelector(".card-line")?.textContent || "";
      cap.classList.remove("is-new"); void cap.offsetWidth; cap.classList.add("is-new");
      if (nEl) nEl.textContent = String(k + 1).padStart(2, "0");
    }
    renderer.render(scene, camera);
    if (pos !== meta || inc || intro < 1 || colDirty) kick(); else antes = 0;
  }

  /* ---------- avisos: dedo, tamaño, color, filtro e idioma ---------- */
  grid.addEventListener("scroll", kick, { passive: true });
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; antes = 0; kick(); }, { threshold: .15 }); io.observe(sticky);
  const ro = new ResizeObserver(() => { resize(); kick(); }); ro.observe(sticky); ro.observe(host);
  const co = new MutationObserver(() => { colDirty = true; colUntil = performance.now() + 700; kick(); });
  co.observe(grid.closest("section") || document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
  function lista() { return [...grid.querySelectorAll(".card:not(.is-out)")]; }
  let pend = 0;
  const mo = new MutationObserver(() => {
    if (pend || stopped) return;
    pend = requestAnimationFrame(() => {
      pend = 0; if (stopped) return;
      const els = lista();
      if (els.length !== cards.length || els.some((el, i) => cards[i].el !== el)) { rebuild(); resize(); pos = cinta(); kick(); }
    });
  });
  mo.observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  belt.classList.add("is-3d", "is-3d-movil");
  colores(); rebuild(); resize(); resize(); // la segunda mide las paradas ya con el paso nuevo
  pos = cinta();
  try { renderer.compile(scene, camera); } catch (_) {}

  return {
    stop() {
      stopped = true; cancelAnimationFrame(raf); cancelAnimationFrame(pend);
      io.disconnect(); ro.disconnect(); co.disconnect(); mo.disconnect(); grid.removeEventListener("scroll", kick);
      belt.classList.remove("is-3d", "is-3d-movil"); belt.style.removeProperty("--paso");
      cards.forEach(c => { c.a.material.dispose(); c.b.material.dispose(); }); fichas.forEach(f => f.tex.dispose());
      geo.dispose(); luz.geometry.dispose(); luz.material.dispose(); renderer.dispose(); host.remove(); cap.remove();
    }
  };
}
