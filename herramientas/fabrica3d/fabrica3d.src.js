/* Fábrica 3D tipo juguete para la portada (móvil y ordenador). Se compila con herramientas/fabrica3d/monta.mjs a lib/fabrica3d.js
   Brazo 1 coloca la mitad de arriba de la web · brazo 2 imprime la de abajo · la cámara revisa ·
   Franco reacciona · lo descartado salta a la cinta de delante y vuelve al principio. */
import * as T3 from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { creaFranco } from "./franco3d.src.js";

const V = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z);
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { v = lim(v); return v * v * (3 - 2 * v); };
const tr = (t, a, b) => suave((t - a) / (b - a));
const rebote = v => { v = lim(v); return 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2; };
const camino = (t, ks) => {
  if (t <= ks[0][0]) return ks[0][1].clone();
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return ks[i - 1][1].clone().lerp(ks[i][1], tr(t, ks[i - 1][0], ks[i][0]));
  return ks[ks.length - 1][1].clone();
};

// Tono "neutral" de Khronos: la versión de Three.js que comparte la web (0.160) no lo trae
T3.ShaderChunk.tonemapping_pars_fragment = T3.ShaderChunk.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", `vec3 CustomToneMapping( vec3 color ) {
  color *= toneMappingExposure; float x = min( color.r, min( color.g, color.b ) ), o = x < .08 ? x - 6.25 * x * x : .04; color -= o;
  float p = max( color.r, max( color.g, color.b ) ); if ( p < .76 ) return color; float d = .24, q = 1. - d * d / ( p + d - .76 ); color *= q / p;
  return mix( color, vec3( q ), 1. - 1. / ( .15 * ( p - q ) + 1. ) ); }`);
const turno = () => new Promise(ok => setTimeout(ok)); // deja respirar a la página entre un paso y otro
// Junta en una sola malla las piezas rígidas que comparten material: mismo dibujo, muchas menos órdenes a la gráfica
const plana = (o, m, l) => o.children.forEach(c => { if (c.isInstancedMesh || c.isSprite || c.userData.suelto) return; c.updateMatrix(); const k = m.clone().multiply(c.matrix); if (c.isMesh) l.push([c, k]); else if (c.userData.fijo) plana(c, k, l); });
const funde = g => {
  const l = [], cajon = new Map(); plana(g, new T3.Matrix4(), l);
  l.forEach(([c, k]) => { const q = c.material.uuid + c.castShadow; cajon.has(q) || cajon.set(q, []); cajon.get(q).push([c, k]); });
  cajon.forEach(v => {
    if (v.length < 2) return;
    const geo = mergeGeometries(v.map(([c, k]) => { const x = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); for (const a in x.attributes) if (!/^(position|normal|uv)$/.test(a)) x.deleteAttribute(a); return x.applyMatrix4(k); }));
    const o = new T3.Mesh(geo, v[0][0].material); o.castShadow = o.receiveShadow = v[0][0].castShadow; g.add(o); v.forEach(([c]) => c.removeFromParent());
  }); return g;
};

async function monta(caja, base) {
  const R = new T3.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFShadowMap; R.shadowMap.autoUpdate = false; R.localClippingEnabled = true;
  R.toneMapping = T3.CustomToneMapping; R.toneMappingExposure = 1.05;
  let dpr = Math.min(2, devicePixelRatio || 1); R.setPixelRatio(dpr);
  caja.appendChild(R.domElement);
  await turno();
  const S = new T3.Scene(), C = new T3.PerspectiveCamera(20, 1.6, 1, 100);
  const pm = new T3.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); await turno();
  const sol = new T3.DirectionalLight("#fff3e2", 2.5); sol.position.set(-5, 11, 8); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 7, bottom: -6, near: 1, far: 30 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 5; S.add(sol);
  const contra = new T3.DirectionalLight("#ffffff", 2.3); contra.position.set(5, 7, -8); S.add(contra);
  const foco = new T3.PointLight("#ffffff", 0, 14, 1.6); foco.position.set(3, 3.6, 3.4); S.add(foco);

  // ---------- Materiales (los de marca siguen la paleta de la web) ----------
  const mat = (c, r = .38, m = 0) => new T3.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: .55 });
  const M_ = { acc: mat("#c49a5a", .34), osc: mat("#6d5531", .42), base: mat("#2a241c", .7), claro: mat("#ece7dd", .4), goma: mat("#1d1e23", .75), metal: mat("#c9ccd3", .24, .9), negro: mat("#101115", .3) };
  const E = (g, m, x = 0, y = 0, z = 0, s = true) => { const o = new T3.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = s; return o; };
  const caj = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, r > .15 && w < 3 ? 5 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  const cil = (r, h, n = 28, r2 = r) => new T3.CylinderGeometry(r2, r, h, n);
  const lienzo = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t; };
  const letras = col => lienzo(256, 128, (g, w, h) => { g.fillStyle = col; g.font = "900 92px Archivo, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BF", w / 2, h / 2 + 6); });

  // ---------- Escenario ----------
  S.add(E(caj(34, 1, 8.2, .22), M_.base, 0, -1.05, -.05), E(caj(34, .5, 1.7, .12), M_.base, 0, -.33, -2.75));
  const PASO = 3.4, mTira = mat("#3a3c45", .6), mm = new T3.Matrix4();
  const cinta = (z, y, an) => {
    S.add(E(caj(34, .5, an, .14), M_.osc, 0, y - .3, z), E(caj(34, .1, an - .3, .04), M_.goma, 0, y - .04, z));
    for (const l of [-1, 1]) S.add(E(caj(34, .2, .16, .07), M_.acc, 0, y + .02, z + l * (an / 2 - .06)));
    const n = 46, im = new T3.InstancedMesh(caj(.07, .03, an - .42, .012), mTira, n), p = PASO / 5; im.receiveShadow = true; im.frustumCulled = false; S.add(im);
    return d => { const o = ((d % p) + p) % p; for (let i = 0; i < n; i++) { mm.makeTranslation((i - n / 2) * p + o, y + .015, z); im.setMatrixAt(i, mm); } im.instanceMatrix.needsUpdate = true; };
  };
  const mueve1 = cinta(0, 0, 2.3), mueve2 = cinta(2.16, -.3, 1.42);
  for (let i = -5; i <= 5; i++) S.add(E(cil(.13, .05, 18).rotateX(Math.PI / 2), M_.metal, i * 1.7 + .85, -.27, 1.17));

  S.add(E(caj(34, 1.5, .3, .13), M_.base, 0, .45, -3.75), E(caj(34, .14, .36, .06), M_.osc, 0, 1.18, -3.75));
  for (let i = -5; i <= 5; i++) S.add(E(caj(.16, 1.3, .12, .05), M_.osc, i * 1.7 + .85, .45, -3.56));
  const led = new T3.MeshStandardMaterial({ envMapIntensity: .55, color: "#222", emissiveIntensity: 1.5 }); S.add(E(caj(34, .07, .06, .025), led, 0, -.5, 1.17, false), E(caj(34, .06, .05, .02), led, 0, .98, -3.58, false));

  // Soportes de los teléfonos: van con la cinta
  const TH = .64, normal = V(0, Math.sin(TH), Math.cos(TH)), arriba = V(0, Math.cos(TH), -Math.sin(TH));
  const molde = funde(new T3.Group().add(E(caj(1.15, .16, 1.5, .07), M_.acc, 0, .1, 0), E(caj(1.05, .22, .16, .06), M_.acc, 0, .24, .93))).children[0].geometry, tacon = caj(.5, .95, .2, .08).translate(0, .55, -.62);
  const soportes = [[molde, M_.acc], [tacon, M_.osc]].map(([g, m]) => { const im = new T3.InstancedMesh(g, m, 8); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; S.add(im); return im; });

  await turno();

  // ---------- Teléfonos ----------
  const W = 1.27, H = 2.68, CORTE = .54, cargaT = new T3.TextureLoader();
  const webs = ["blive", "shisha", "mandala", "bike"].map(n => { let ok; const p = new Promise(r => { ok = r; }), t = cargaT.load(base + n + ".webp", ok, undefined, ok); t.lista = p; t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; });
  const forma = (y0, y1, r0, r1) => { // trozo de pantalla con esquinas redondas
    const s = new T3.Shape(), a = -W / 2, b = W / 2, P = Math.PI;
    s.moveTo(a + r0, y0); s.lineTo(b - r0, y0); s.absarc(b - r0, y0 + r0, r0, -P / 2, 0); s.lineTo(b, y1 - r1); s.absarc(b - r1, y1 - r1, r1, 0, P / 2);
    s.lineTo(a + r1, y1); s.absarc(a + r1, y1 - r1, r1, P / 2, P); s.lineTo(a, y0 + r0); s.absarc(a + r0, y0 + r0, r0, P, P * 1.5); return s;
  };
  const conUV = (g, dy = 0) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / W + .5, (p.getY(i) + dy) / H + .5); return g; };
  const hTop = H * CORTE, yc = H / 2 - hTop, cTop = (yc + H / 2) / 2;
  const fTop = forma(-hTop / 2 + .004, hTop / 2, .015, .15), gTop = conUV(new T3.ShapeGeometry(fTop, 6), cTop), gTopC = new T3.ExtrudeGeometry(fTop, { depth: .07, bevelEnabled: false, curveSegments: 6 });
  const gBot = conUV(new T3.ShapeGeometry(forma(-H / 2, yc, .15, .015), 6)), gFondo = conUV(new T3.ShapeGeometry(forma(-H / 2, H / 2, .15, .15), 6)), gCuerpo = caj(1.42, 2.84, .2, .1), gMarco = caj(1.48, 2.9, .13, .065);
  const mFondo = mat("#e9e6df", .5), mHueco = new T3.MeshBasicMaterial({ transparent: true, map: lienzo(128, 256, (g, w, h) => {
    g.strokeStyle = "rgba(20,21,26,.35)"; g.lineWidth = 3; g.setLineDash([9, 8]); g.strokeRect(12, 14, w - 24, h * .48); g.fillStyle = "rgba(20,21,26,.12)"; for (const [y, k] of [[.6, .8], [.67, .6], [.74, .7]]) g.fillRect(14, h * y, (w - 28) * k, 9); }) });
  const pieza = tipo => { const g = new T3.Group(); g.add(E(gTopC, M_.claro), E(gTop, new T3.MeshBasicMaterial({ map: webs[tipo], toneMapped: false }), 0, 0, .073, false)); return g; };
  const tel = tipo => {
    const g = new T3.Group(), plano = new T3.Plane(V(0, 1, 0), 99), top = pieza(tipo);
    const luz = E(gFondo, new T3.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), 0, 0, .2, false);
    const hu = E(gFondo, mHueco, 0, 0, .107, false);
    const bot = E(gBot, new T3.MeshBasicMaterial({ map: webs[tipo], toneMapped: false, clippingPlanes: [plano] }), 0, 0, .112, false);
    g.add(E(gCuerpo, M_.negro), E(gMarco, M_.metal), E(gFondo, mFondo, 0, 0, .104), hu, top, bot, luz); S.add(g);
    return { g, hu, top, bot, luz, plano, tipo };
  };
  const libres = [[], [], [], []]; let tels = [], nT = 0;
  const crea = i => { // i: parada en la que aparece (solo >0 al empezar)
    const tipo = nT % 4, malo = tipo === 1 && i < 5; nT++;
    const p = libres[tipo].pop() || tel(tipo);
    Object.assign(p, { i, malo, vuelta: -1, repara: false, foto: i > 2, giro: malo && i > 2 ? 1 : 0, txt: i > 3 ? 1 : 0, ok: i > 4 });
    p.g.visible = true; tels.push(p);
  };

  // ---------- Brazos ----------
  const ABAJO = V(0, -1, 0);
  const brazo = (x, z, L1, L2, abre) => { // abre: cuánto se inclina el codo hacia un lado
    const HY = 1.12, g = new T3.Group(), yaw = new T3.Group(), h1 = new T3.Group(), h2 = new T3.Group(), man = new T3.Group(), hom = V(x, HY, z);
    g.position.set(x, 0, z); S.add(g, man, h1, h2); h1.position.copy(hom); g.add(E(cil(.44, .2, 36, .4), M_.osc, 0, .16, 0), E(cil(.36, .14, 36), M_.metal, 0, .3, 0), yaw);
    const junta = q => { const j = new T3.Group(); j.userData.fijo = true; [[q, .56, M_.osc], [q * .62, .6, M_.metal], [q * .28, .64, M_.acc]].forEach(([a, l, m]) => j.add(E(cil(a, l, 28).rotateX(Math.PI / 2), m))); return j; };
    const tramo = (L, w) => { const b = new T3.Group(); b.userData.fijo = true; b.add(E(caj(L + .1, w, .34, .16), M_.acc, L / 2, 0, 0), E(caj(L * .52, w * .36, .37, .05), M_.claro, L / 2, 0, 0), E(caj(L * .8, .07, .07, .03), M_.goma, L / 2, w / 2 + .05, .06)); return b; };
    yaw.add(E(caj(.56, .85, .6, .18), M_.acc, 0, .72, 0), E(caj(.3, .1, .64, .04), M_.osc, 0, .55, 0)); h1.add(tramo(L1, .42), junta(.32)); h2.add(tramo(L2, .32), junta(.26)); [yaw, h1, h2].forEach(funde);
    man.add(E(new T3.SphereGeometry(.2, 24, 16), M_.osc));
    const u = V(), v = V(), w = V(), cod = V(), bx = V(), by = V(), ba = new T3.Matrix4();
    const pon = (o, a, b) => { bx.subVectors(b, a).normalize(); by.crossVectors(w, bx).normalize(); o.position.copy(a); o.quaternion.setFromRotationMatrix(ba.makeBasis(bx, by, w)); };
    return { man, a(m, dir) { // m = muñeca, dir = hacia dónde apunta la herramienta
      u.subVectors(m, hom); const d = Math.min(u.length(), L1 + L2 - .02); u.normalize(); const m2 = hom.clone().addScaledVector(u, d);
      v.copy(ABAJO).negate().addScaledVector(u, -u.y).normalize(); w.crossVectors(u, v); v.applyAxisAngle(u, abre); w.applyAxisAngle(u, abre);
      const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); cod.copy(hom).addScaledVector(u, a).addScaledVector(v, h);
      pon(h1, hom, cod); pon(h2, cod, m2); yaw.rotation.y = Math.atan2(-(cod.z - z), cod.x - x); man.position.copy(m2); man.quaternion.setFromUnitVectors(ABAJO, dir);
    } };
  };
  await turno();
  const HERR = .58, HERB = .68, lleva = new T3.Group();
  const A = brazo(-2.2, -2.35, 2.45, 2.3, -.5), B = brazo(-1.2, -2.35, 2.45, 2.3, -.35);
  S.add(E(caj(2.3, .3, 1.15, .12), M_.osc, -1.7, .02, -2.35));
  A.man.add(E(cil(.1, .3, 16), M_.metal, 0, -.26, 0), E(caj(.9, .1, .34, .05), M_.osc, 0, -.42, 0), E(cil(.13, .12, 18, .07), M_.goma, -.33, -.52, 0), E(cil(.13, .12, 18, .07), M_.goma, .33, -.52, 0), lleva);
  const punta = new T3.MeshStandardMaterial({ envMapIntensity: .55, color: "#fff", emissive: "#ffb35c", emissiveIntensity: 0, roughness: .3 });
  B.man.add(E(caj(.36, .34, .36, .09), M_.acc, 0, -.26, 0), E(cil(.05, .24, 18, .15), M_.metal, 0, -.52, 0), E(new T3.SphereGeometry(.055, 12, 10), punta, 0, -.64, 0));
  lleva.position.y = -HERR - .073; lleva.rotation.x = -Math.PI / 2;
  const cargas = webs.map((_, i) => { const p = pieza(i); lleva.add(p); return p; });
  // Dispensador de piezas
  const DX = -5.15, DZ = -1.75, disp = new T3.Group(); disp.position.set(DX, -.08, DZ); S.add(disp);
  disp.add(E(caj(1.6, 1.15, 1.7, .16), M_.acc, 0, .55, 0), E(caj(1.4, .12, 1.5, .05), M_.goma, 0, 1.12, 0), E(new T3.PlaneGeometry(.9, .45), new T3.MeshBasicMaterial({ map: letras("#101115"), transparent: true }), 0, .52, .86, false));
  for (const y of [.18, .3]) disp.add(E(caj(.9, .05, .04, .02), M_.osc, 0, y, .86, false)); disp.add(E(caj(1.7, .12, 1.8, .05), M_.osc, 0, .98, 0), E(new T3.SphereGeometry(.06, 14, 10), led, .6, .8, .86, false), E(caj(1.12, .1, 1.2, .03), M_.claro, 0, 1.1, 0));
  const pila = webs.map((_, i) => { const p = pieza(i); p.rotation.x = -Math.PI / 2; p.scale.setScalar(.92); disp.add(p); return p; });

  // ---------- Cámara que revisa (un robot con ojo) ----------
  const CX = 3.4;
  S.add(E(cil(.42, .2, 30, .36), M_.osc, 5, .02, -2.3), E(cil(.13, 4.1, 20), M_.metal, 5, 2.05, -2.3), E(caj(1.9, .26, .28, .12), M_.acc, 4.2, 4.05, -2.3), E(caj(.28, .26, 1.5, .12), M_.acc, 3.4, 4.05, -1.65));
  const ojo = new T3.Group(); ojo.position.set(CX, 3.72, -.75); S.add(ojo);
  const iris = new T3.MeshStandardMaterial({ envMapIntensity: .55, color: "#c49a5a", emissiveIntensity: 1.2, roughness: .2 }), piloto = new T3.MeshStandardMaterial({ envMapIntensity: .55, color: "#333", emissiveIntensity: 0 });
  ojo.add(E(caj(1.35, .92, .85, .24), M_.acc), E(caj(.5, .2, .4, .08), M_.osc, -.3, .5, 0), E(cil(.4, .3, 32).rotateX(Math.PI / 2), M_.osc, 0, 0, .5), E(cil(.32, .32, 32).rotateX(Math.PI / 2), M_.negro, 0, 0, .52),
    E(new T3.TorusGeometry(.23, .045, 12, 32), iris, 0, 0, .69, false), E(new T3.SphereGeometry(.15, 20, 14), M_.negro, 0, 0, .63), E(new T3.SphereGeometry(.045, 10, 8), new T3.MeshBasicMaterial(), -.07, .08, .77, false), E(new T3.SphereGeometry(.08, 14, 10), piloto, .48, .26, .42, false));
  const haz = E(new T3.ConeGeometry(1, 1, 4, 1, true).rotateY(Math.PI / 4).translate(0, -.5, 0), new T3.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending }), 0, 0, 0, false);
  const risca = E(new T3.PlaneGeometry(1.5, .07), new T3.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), 0, 0, 0, false); S.add(haz, risca);

  const franco = creaFranco(T3, { E, caj, cil, mat, M_, letras }); franco.g.position.set(1.72, -.06, -2.2); franco.g.scale.setScalar(1.08); S.add(franco.g);

  await turno(); [S, ojo, disp, A.man, B.man, ...franco.grupos].forEach(funde); await turno();

  // ---------- Sello, avisos, confeti, chispas ----------
  const chapa = (col, f) => { const s = new T3.Sprite(new T3.SpriteMaterial({ transparent: true, depthTest: false, toneMapped: false, map: lienzo(160, 160, (g, w) => { const c = w / 2; for (const [q, r] of [["#fff", 76], [col, 66]]) { g.fillStyle = q; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); } g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 15; g.lineCap = g.lineJoin = "round"; g.translate(c, c); f(g); }) })); s.scale.setScalar(0); s.renderOrder = 9; S.add(s); return s; };
  const lin = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const sellos = [chapa("#2fb56f", g => lin(g, [-30, 2], [-9, 24], [32, -22])), chapa("#ef4f45", g => { lin(g, [-23, -23], [23, 23]); lin(g, [23, -23], [-23, 23]); })];
  const avisos = [chapa("#f0506e", g => { g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-62, -6, -30, -46, 0, -18); g.bezierCurveTo(30, -46, 62, -6, 0, 34); g.fill(); }),
    chapa("#3b82f6", g => { g.lineWidth = 9; g.strokeRect(-30, -24, 60, 54); lin(g, [-30, -6], [30, -6]); lin(g, [-14, -34], [-14, -18]); lin(g, [14, -34], [14, -18]); }),
    chapa("#2fb56f", g => { g.fillRect(-34, -30, 68, 48); g.beginPath(); g.moveTo(-14, 10); g.lineTo(-16, 38); g.lineTo(12, 14); g.fill(); })];
  const az = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); }, qq = new T3.Quaternion(), ee = new T3.Euler(), ve3 = V();
  const NC = 34, conf = new T3.InstancedMesh(new T3.BoxGeometry(.13, .08, .02), mat("#fff", .5), NC), NX = 16, chis = new T3.InstancedMesh(new T3.SphereGeometry(.035, 6, 5), new T3.MeshBasicMaterial({ color: "#ffd27a", toneMapped: false }), NX);
  for (let i = 0; i < NC; i++) conf.setColorAt(i, new T3.Color(["#f0506e", "#ffd166", "#3b82f6", "#2fb56f", "#ffffff"][i % 5]));
  conf.frustumCulled = chis.frustumCulled = false; S.add(conf, chis);

  // ---------- Paleta viva ----------
  const raiz = document.querySelector(".hero") || document.documentElement, acc = new T3.Color("#c49a5a"), obj = acc.clone(), hsl = {}; let prox = 0;
  const pinta = (ms, ya) => {
    if (ya || ms > prox) { prox = ms + 180; const c = getComputedStyle(raiz).getPropertyValue("--acc").trim(); if (c) obj.setStyle(c); }
    acc.lerp(obj, ya ? 1 : .09).getHSL(hsl); const s = Math.min(1, hsl.s * 1.12), l = lim(hsl.l, .42, .72);
    M_.acc.color.setHSL(hsl.h, s, l); M_.osc.color.setHSL(hsl.h, s * .75, l * .42); M_.base.color.setHSL(hsl.h, s * .42, .13); iris.color.copy(M_.acc.color);
  };

  // ---------- Línea ----------
  const DUR = 4.4, MV = 1.15, X = i => (i - 3) * PASO, CY = 1.36, dirP = normal.clone().negate();
  const punto = (x, u, v, w) => V(x + u, CY, 0).addScaledVector(arriba, v).addScaledVector(normal, w);
  const giro = (x, y, z) => new T3.Quaternion().setFromEuler(new T3.Euler(x, y, z)), qPie = giro(-TH, 0, 0), qTumb = giro(-1.08, 0, 0).multiply(giro(0, 0, Math.PI / 2));
  for (let i = 6; i >= 0; i--) crea(i);
  const paso = () => {
    let vuelve = false;
    tels = tels.filter(p => {
      if (p.vuelta >= 0) { if (++p.vuelta === 2) { p.vuelta = -1; p.i = 0; p.malo = false; p.repara = vuelve = true; } return true; }
      if (p.i === 4) { if (p.malo) { p.vuelta = 0; return true; } p.ok = true; }
      if (p.i === 2) p.foto = true; if (p.i === 3) p.txt = 1;
      if (++p.i > 6) { p.g.visible = false; libres[p.tipo].push(p); return false; }
      return true;
    });
    if (!vuelve) crea(0);
  };
  const en = i => tels.find(p => p.i === i && p.vuelta < 0);
  const VERDE = new T3.Color("#35e08a"), ROJO = new T3.Color("#ff4b3e"), BLANCO = new T3.Color("#fff"), tmp = new T3.Color();
  const dibuja = (t, tot, n) => {
    const mv = tr(t, 0, MV); mueve1((n + mv) * PASO); mueve2(-tot * 1.55);
    soportes.forEach(s => { for (let i = 0; i < 8; i++) s.setMatrixAt(i, mm.makeTranslation((i - 4 + mv) * PASO, 0, 0)); s.instanceMatrix.needsUpdate = true; });
    const a = en(2), b = en(3), c = en(4), d = en(5), rep = a && a.repara, torc = a && a.malo ? 1 : 0;

    // Brazo 1: coge la pieza y la coloca (o endereza la que volvió)
    const pz = punto(X(2) + torc * .06, 0, cTop, .11 + .073 + HERR), alto = punto(X(2), 0, cTop + .5, 1.7), cog = V(DX, 1.28 + HERR, DZ), sobre = V(DX + .1, 2.9, DZ + .2);
    const pA = rep ? camino(t, [[0, sobre], [1.1, alto], [1.7, pz], [2.5, pz], [3, alto], [DUR, sobre]]) : camino(t, [[0, sobre], [.45, cog], [.72, cog], [1.15, sobre], [1.7, alto], [2.15, pz], [2.4, pz], [2.85, alto], [DUR, sobre]]);
    const incl = rep ? tr(t, .5, 1.3) - tr(t, 3.1, DUR) : tr(t, 1, 1.7) - tr(t, 2.9, DUR); A.a(pA, ABAJO.clone().lerp(dirP, incl).normalize());
    A.man.rotateY(rep ? -.24 * (1 - tr(t, 1.8, 2.35)) * tr(t, 1.2, 1.6) : -.24 * torc * tr(t, 1.5, 2) * (1 - tr(t, 2.5, 2.9)));
    const nueva = a && !rep; cargas.forEach((p, i) => { p.visible = !!nueva && t > .58 && t < 2.3 && i === a.tipo; });
    pila.forEach((p, i) => { p.visible = !!nueva && t <= .58 && i === a.tipo; p.position.y = .75 + .41 * tr(t, 0, .4); });
    if (rep) a.giro = 1 - tr(t, 1.8, 2.35); else if (a) { a.foto = t >= 2.3; a.giro = torc; }

    // Brazo 2: imprime la mitad de abajo, de lado a lado
    const util = b && !b.repara, pr = lim((t - 1.5) / 1.5), yImp = yc - (yc + H / 2) * pr, lado = Math.asin(Math.sin(pr * Math.PI * 9)) / (Math.PI / 2), imp = util && pr > 0 && pr < 1;
    const rB = punto(X(3), -.2, .9, 1.9);
    const pB = !util ? rB.clone().add(V(0, Math.sin(tot * 2) * .06, 0)) : imp ? punto(X(3), lado * W * .42, yImp, .14 + HERB) : camino(t, t < 2 ? [[0, rB], [1.1, rB], [1.5, punto(X(3), 0, yc, .14 + HERB)]] : [[3, punto(X(3), 0, -H / 2, .14 + HERB)], [3.6, rB]]);
    B.a(pB, dirP); punta.emissiveIntensity = imp ? 3 : .15; if (util) b.txt = pr;
    for (let i = 0; i < NX; i++) { const k = (tot * 2.6 + i / NX) % 1, q = punto(X(3), lado * W * .42, yImp, .16), s = imp ? 1 - k : 0; mm.compose(q.add(V((az(i) - .5) * k * .9, k * .55 * az(i + 9) - k * k * .35, k * .45)), qq.identity(), ve3.set(s, s, s)); chis.setMatrixAt(i, mm); }
    chis.instanceMatrix.needsUpdate = true;

    // Cámara: mira, decide y se gira hacia nosotros
    const mira = c && t > 1.2 && t < 2.75, sc = tr(t, 1.3, 2) - tr(t, 2, 2.7), ver = c && t > 2.75, fz = ver ? tr(t, 2.75, 2.95) * (1 - tr(t, 3.9, DUR)) : 0, cv = c && c.malo ? ROJO : VERDE;
    const pun = punto(X(4), 0, H / 2 - H * sc, .2);
    ojo.position.y = 3.72 + Math.sin(tot * 1.6) * .04; ojo.lookAt(pun.clone().lerp(V(1.4, 3.4, 9), fz)); if (fz) c.malo ? ojo.rotateY(Math.sin(t * 20) * .22 * fz) : ojo.rotateX(Math.sin(t * 13) * .14 * fz);
    iris.emissive.copy(M_.acc.color).lerp(cv, fz); iris.emissiveIntensity = 1.1 + 2 * fz; piloto.emissive.copy(mira ? tmp.set("#ffd27a") : cv); piloto.emissiveIntensity = mira || fz ? 2.6 : 0;
    const op = mira ? Math.min(1, (t - 1.2) * 5, (2.75 - t) * 5) : 0; ojo.updateMatrixWorld(); const sal = ojo.localToWorld(V(0, 0, .75));
    haz.position.copy(sal); haz.quaternion.setFromUnitVectors(ABAJO, pun.clone().sub(sal).normalize()); haz.scale.set(.95, sal.distanceTo(pun), .16); haz.material.opacity = op * .15; haz.material.color.copy(M_.acc.color).lerp(BLANCO, .4);
    risca.position.copy(pun); risca.quaternion.copy(qPie); risca.material.opacity = op;
    foco.color.copy(cv); foco.intensity = fz * 40; led.emissive.copy(M_.acc.color).lerp(cv, fz); led.emissiveIntensity = 1.3 + 1.6 * fz; M_.base.emissive.copy(cv); M_.base.emissiveIntensity = fz * .1;
    sellos.forEach((s, k) => { s.scale.setScalar(fz && (c.malo ? k : !k) ? 1.25 * Math.max(0, rebote((t - 2.75) / .45)) * (1 - tr(t, 4.1, DUR)) : 0); s.position.set(X(4) + 1.05, 2.75, 1.2); });

    // Confeti y clientes que llegan cuando la web pasa
    const bien = ver && !c.malo, kc = bien ? (t - 2.8) / 1.6 : -1;
    for (let i = 0; i < NC; i++) { const an = az(i) * 6.28, v = 1.1 + az(i + 50) * 1.5, s = kc > 0 && kc < 1 ? 1 - kc * kc : 0; qq.setFromEuler(ee.set(tot * 6 + i, tot * 4 + i * 2, i)); mm.compose(V(X(4) + Math.cos(an) * v * kc * 1.2, 2.5 + (2.3 + az(i + 99) * 1.4) * kc - 4.4 * kc * kc, .9 + Math.sin(an) * v * kc), qq, ve3.set(s, s, s)); conf.setMatrixAt(i, mm); }
    conf.instanceMatrix.needsUpdate = true;
    avisos.forEach((s, i) => { const sigue = !bien && d && t < 1.9, k = bien || sigue ? (t + (sigue ? DUR : 0) - 3.15 - i * .22) / 2.4 : -1; s.scale.setScalar(k > 0 && k < 1 ? .72 * lim(rebote(k * 5)) * (1 - tr(k, .8, 1)) : 0); s.position.set(X(4) + (sigue ? PASO * mv : 0) + [-.95, 0, .7][i], 2.5 + k * 1.3 + [0, .35, .1][i], 1); });

    // Teléfonos
    tels.forEach(p => {
      const g = p.g; let s = 1;
      if (p.vuelta >= 0) { const q = p.vuelta * DUR + t, f = tr(q, 0, 1); g.position.set(X(4) - (X(4) + 11) * lim((q - .95) / (2 * DUR - 1.1)), CY + (.16 - CY) * f + Math.sin(f * Math.PI) * 1.15, 2.16 * f); g.quaternion.slerpQuaternions(qPie, qTumb, f); s = 1 - .36 * f; }
      else { g.position.set(p.i ? X(p.i) - PASO * (1 - mv) : X(0), CY, 0); g.quaternion.copy(qPie); const fr = t - MV; g.rotateZ(fr < 0 ? Math.sin(t / MV * Math.PI) * .05 : -.05 * Math.exp(-4.5 * fr) * Math.sin(17 * fr)); if (p.i === 4 && fz) p.malo ? g.position.x += Math.sin(t * 34) * .05 * fz : g.position.y += Math.abs(Math.sin((t - 2.75) * 7)) * .14 * fz; }
      g.scale.setScalar(s); const hund = p.ok ? 1 : p.i === 4 && bien ? tr(t, 2.75, 3) : 0;
      p.top.visible = !!p.foto; p.top.position.set(p.giro * .06, cTop - p.giro * .05, .115 - hund * .07); p.top.rotation.z = p.giro * -.24;
      p.hu.visible = p.txt < 1; p.bot.visible = p.txt > 0; if (p.txt < 1) { p.plano.normal.copy(arriba); p.plano.constant = -arriba.dot(punto(0, 0, yImp, 0)); } else { p.plano.normal.set(0, 1, 0); p.plano.constant = 99; }
      p.luz.material.color.copy(cv); p.luz.material.opacity = p.i === 4 && p.vuelta < 0 ? fz * .3 * (p.malo ? .6 + .4 * Math.sin(t * 20) : 1 - tr(t, 3, 3.5)) : 0;
    });
    franco.mueve({ t: t - 2.75, tot, fe: bien ? fz : 0, fm: ver && c.malo ? fz : 0, mira: t > 1 ? 1 : lim(t * 2 - 1, -1, 1), luz: tmp.copy(M_.acc.color).lerp(cv, fz), fz });
  };

  // ---------- Encuadre y reloj ----------
  let w = 0, h = 0;
  const mide = () => { const r = caja.getBoundingClientRect(); if (!r.width || !r.height) return; w = r.width; h = r.height; R.setSize(w, h, false); C.aspect = w / h;
    const tg = Math.tan(C.fov * Math.PI / 360), pc = innerWidth > 959, dist = Math.max((pc ? 5.95 : 5.45) / tg / C.aspect, 3.4 / tg), ob = V(pc ? .22 : -.1, 1.42, .2); C.position.copy(ob).add(V(.015, .5, 1).normalize().multiplyScalar(dist)); C.lookAt(ob); C.updateProjectionMatrix(); };
  new ResizeObserver(mide).observe(caja); mide();
  let tot = 0, n = 0, ant = 0, ve = false, lista = false, id = 0, lentos = 0, nivel = 0, par = 0; pinta(0, true);
  const avanza = () => { while (Math.floor(tot / DUR) > n) { n++; paso(); } };
  // Si el teléfono va justo: primero menos nitidez y, si hace falta, 30 imágenes por segundo
  const alivia = () => { lentos = 0; nivel++; if (dpr > 1) { dpr = Math.max(1, dpr - .5); R.setPixelRatio(dpr); mide(); } };
  const cuadro = ms => {
    id = requestAnimationFrame(cuadro); par++; if (nivel > 2 && par % 2) return;
    const dt = ant ? (ms - ant) / 1000 : 0; ant = ms; tot += Math.min(.05, dt);
    if (nivel < 3 && dt < 1) { if (dt > .024) { if (++lentos > 24) alivia(); } else if (lentos > 0) lentos -= .5; }
    avanza(); pinta(ms); dibuja(tot - n * DUR, tot, n); if (!w) return;
    R.shadowMap.needsUpdate = par % 2 === 0 || nivel > 2; R.render(S, C);
  };
  const arranca = () => { const va = lista && ve && !document.hidden; if (va && !id) { ant = 0; id = requestAnimationFrame(cuadro); } else if (!va && id) { cancelAnimationFrame(id); id = 0; } };
  new IntersectionObserver(([e]) => { ve = e.isIntersecting; arranca(); }).observe(caja); document.addEventListener("visibilitychange", arranca);
  // Todo se prepara a escondidas (texturas y sombreadores) y solo entonces aparece
  dibuja(0, 0, 0); await turno();
  await Promise.all(webs.map(t => t.lista)); for (const t of webs) { R.initTexture(t); await turno(); }
  await R.compileAsync(S, C); await turno();
  R.shadowMap.needsUpdate = true; R.render(S, C); await turno();
  lista = true; caja.classList.add("lista"); arranca();
  // Para revisar un instante concreto en las pruebas
  window.__fabrica = { ir(s) { ve = false; arranca(); R.shadowMap.needsUpdate = true; while (tot < s) { tot = Math.min(s, tot + .1); avanza(); dibuja(tot - n * DUR, tot, n); } pinta(0, true); const a = performance.now(); for (let k = 0; k < 40; k++) dibuja(tot - n * DUR, tot, n); const b = performance.now(); R.render(S, C); return { t: +(tot - n * DUR).toFixed(2), js: +((b - a) / 40).toFixed(2), render: +(performance.now() - b).toFixed(1), tri: R.info.render.triangles, calls: R.info.render.calls }; }, sigue() { ve = true; arranca(); } };
}

const copy = document.querySelector(".hero-copy"), foot = copy && copy.querySelector(".hero-foot");
const empieza = () => { if (foot && matchMedia("(max-width: 539px), (min-width: 960px)").matches) {
  const caja = document.createElement("div"); caja.className = "linha linha3d"; caja.setAttribute("aria-hidden", "true"); copy.insertBefore(caja, foot);
  monta(caja, "lib/fabrica3d/").catch(e => { caja.remove(); console.warn("fabrica3d", e); }).finally(() => { window.__bfFabricaLista && window.__bfFabricaLista(); });
} };
if (window.__bfEntrada) addEventListener("bf-entrada-fin", empieza, { once: true }); else empieza();
