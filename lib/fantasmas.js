/* =============================================================
   Punteros fantasma: flechas de colores que pasean por la página
   como si hubiera clientes mirando. Son solo decoración: no reciben
   clics, no pulsan nada de verdad y no representan visitas reales.
   Van en una capa pegada a la página (al hacer scroll se quedan en
   su sitio) y cada viaje lo mueve la tarjeta gráfica (WAAPI).
   No salen con "reducir movimiento" ni en el formulario.
   Para quitarlos: borra la línea de index.html. ?fantasmas=no para probar.
   ============================================================= */
(() => {
  "use strict";
  if (!document.body.animate || matchMedia("not all").matches ||
      new URLSearchParams(location.search).get("fantasmas") === "no") return;
  const DICE = {
    pt: ["reservar mesa", "ver o menu", "quanto custa?", "gosto deste", "quero um assim"],
    es: ["reservar mesa", "ver la carta", "¿cuánto cuesta?", "me gusta este", "quiero uno así"],
    en: ["book a table", "see the menu", "how much is it?", "I like this one", "I want one"]
  };
  const COLORES = ["#FF7C4F", "#5CC4FF", "#B9E07A"], SITIOS = "main :is(.btn, .card, .chip, .line-list a, .pack h3, .pal-card, .sec-title, .ia-caso, .steps li, summary)";
  const movil = innerWidth < 768, CUANTOS = movil ? 2 : 3;
  // En el móvil no se paran sobre los Trabajos: ahí están los teléfonos 3D y la etiqueta los taparía
  const obra = () => { const o = movil && document.getElementById("obra"); return o ? o.getBoundingClientRect() : null; };
  const azar = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.floor(Math.random() * l.length)];
  const lang = () => DICE[document.documentElement.lang.slice(0, 2)] || DICE.pt;
  const raton = { x: -999, y: -999 };
  addEventListener("pointermove", (e) => { raton.x = e.clientX; raton.y = e.clientY; }, { passive: true });

  const css = document.createElement("style");
  css.textContent = `
.fantasmas{position:absolute;left:0;top:0;width:0;height:0;z-index:40;pointer-events:none}
.fantasma{position:absolute;left:0;top:0;color:#141412;opacity:0;transition:opacity .5s;will-change:transform}
.fantasma.ve{opacity:1}
.fantasma svg{display:block;width:24px;height:24px;filter:drop-shadow(0 3px 5px rgba(0,0,0,.45))}
.fantasma span{position:absolute;left:19px;top:21px;padding:5px 10px;border-radius:4px 13px 13px 13px;background:var(--f);font:650 13px/1.2 var(--sans);white-space:nowrap;opacity:0;transform:scale(.7);transform-origin:0 0;transition:opacity .25s,transform .35s cubic-bezier(.2,1.5,.4,1)}
.fantasma.dice span{opacity:1;transform:none}
.fantasma i{position:absolute;left:-17px;top:-17px;width:40px;height:40px;border-radius:50%;border:2px solid var(--f);opacity:0}
@media(max-width:767px){.fantasma svg{width:20px;height:20px}.fantasma span{font-size:12px;padding:4px 8px;left:16px;top:18px}}`;
  document.head.append(css);
  const capa = document.createElement("div"); capa.className = "fantasmas"; capa.setAttribute("aria-hidden", "true");
  document.body.append(capa);

  // Solo se miden los sitios que están en pantalla, no toda la página
  const aLaVista = new Set(), vigilados = new WeakSet();
  const ojo = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? aLaVista.add(e.target) : aLaVista.delete(e.target)));
  const vigila = () => document.querySelectorAll(SITIOS).forEach(el => { if (!vigilados.has(el)) { vigilados.add(el); ojo.observe(el); } });
  // Un punto a la vista: casi siempre sobre algo interesante; nunca encima del ratón de la persona
  function destino(otros) {
    const W = document.documentElement.clientWidth, H = innerHeight;
    const zo = obra(), fuera = (x, y) => !zo || y < zo.top - 60 || y > zo.bottom || x > zo.right;
    vigila();
    const vistos = [...aLaVista].filter(el => el.isConnected).map(el => el.getBoundingClientRect())
      .filter(r => r.width && r.top > 70 && r.top < H - 60 && r.left > -20 && r.left < W - 60);
    for (let i = 0; i < 12; i++) {
      const r = vistos.length && Math.random() < .75 ? uno(vistos) : null;
      const x = r ? r.left + Math.min(r.width, W) * azar(.3, .8) : azar(.08, .85) * W;
      const y = r ? r.top + Math.min(r.height, H * .6) * azar(.4, .75) : azar(.15, .8) * H;
      const p = { x: Math.max(14, Math.min(W - 150, x)), y: Math.max(80, Math.min(H - 70, y)), r: !!r };
      if (!fuera(p.x, p.y)) continue;
      if (Math.hypot(p.x - raton.x, p.y - raton.y) > 150 && otros.every(o => Math.hypot(p.x - o.va.x, p.y + scrollY - o.va.y) > 150)) { p.y += scrollY; return p; }
    }
    return null;
  }
  const esperar = (ms) => new Promise(ok => setTimeout(ok, ms));
  const todos = [];
  // No molestan al rellenar el formulario, con un panel abierto ni en otra pestaña
  const quietos = () => {
    if (document.hidden || window.__bfEntrada || document.querySelector("dialog[open]") || document.activeElement?.matches?.("input, textarea")) return true;
    const c = document.getElementById("contacto"); return !!c && c.getBoundingClientRect().top < innerHeight * .6;
  };
  async function vive(g) {
    for (;;) {
      if (quietos()) { g.el.classList.remove("ve", "dice"); await esperar(900); continue; }
      const p = destino(todos.filter(o => o !== g));
      if (!p) { await esperar(700); continue; }
      g.va = p; // sitio reservado: otro no vendrá aquí
      const lejos = Math.abs(g.y - scrollY - innerHeight / 2) > innerHeight; // se quedó atrás con el scroll: entra por un lado
      if (lejos || !g.el.classList.contains("ve")) { g.x = Math.random() < .5 ? 4 : document.documentElement.clientWidth - 40; g.y = p.y + azar(-160, 160); }
      const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy), c = azar(-.22, .22), ms = Math.min(2300, 650 + d * azar(1.5, 2.3));
      const cx = g.x + dx / 2 - dy * c, cy = g.y + dy / 2 + dx * c, x0 = g.x, y0 = g.y, K = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, u = t * t * (3 - 2 * t), v = 1 - u;
        K.push({ transform: "translate(" + (v * v * x0 + 2 * v * u * cx + u * u * p.x).toFixed(1) + "px," + (v * v * y0 + 2 * v * u * cy + u * u * p.y).toFixed(1) + "px)" });
      }
      g.el.classList.add("ve");
      const a = g.el.animate(K, { duration: ms, fill: "forwards" });
      await Promise.race([a.finished.catch(() => {}), esperar(ms + 400)]);
      g.el.style.transform = K[24].transform; a.cancel(); g.x = p.x; g.y = p.y;
      await esperar(azar(150, 500));
      if (p.r && Math.random() < .55) g.el.lastChild.animate([{ opacity: .9, transform: "scale(.2)" }, { opacity: 0, transform: "scale(1.25)" }], { duration: 600, easing: "ease-out" });
      if (p.r && Math.random() < .5 && !capa.querySelector(".dice") && !quietos()) {
        g.el.children[1].textContent = uno(lang()); g.el.classList.add("dice");
        await esperar(azar(1500, 2300)); g.el.classList.remove("dice");
      }
      await esperar(azar(500, 1900));
    }
  }
  function empieza() {
    setInterval(() => { if (quietos()) todos.forEach(g => g.el.classList.remove("ve", "dice")); }, 500);
    COLORES.slice(0, CUANTOS).forEach((color, i) => setTimeout(() => {
      const el = document.createElement("div"); el.className = "fantasma"; el.style.setProperty("--f", color);
      el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 2l7 19 2.8-7.6L20.500 10.500z" fill="' + color + '" stroke="#141412" stroke-width="1.4" stroke-linejoin="round"/></svg><span></span><i></i>';
      capa.append(el); const g = { el, x: -99, y: -9999, va: { x: -999, y: -9999 } }; todos.push(g); vive(g);
    }, i * 1700));
  }
  if (window.__bfEntrada) addEventListener("bf-entrada-fin", () => setTimeout(empieza, 1500), { once: true });
  else setTimeout(empieza, 2500);
})();
