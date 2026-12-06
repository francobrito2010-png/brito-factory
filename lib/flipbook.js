/* =============================================================
   BFBook — revista que pasa página como un libro (3D, sin librerías)
   Uso:  BFBook(elemento, ["<p>Portada</p>", "<p>Página 2</p>", ...], { auto: false })
   · Toca la mitad derecha (o desliza a la izquierda) → página siguiente.
   · Toca la mitad izquierda (o desliza a la derecha) → página anterior.
   · Flechas del teclado cuando el libro tiene el foco.
   Brito Factory · Franco Brito
   ============================================================= */
(function () {
  "use strict";
  var CSS =
    ".bfb{position:relative;display:grid;place-items:center;outline:none;user-select:none;-webkit-user-select:none;touch-action:pan-y;cursor:pointer}" +
    ".bfb-book{position:relative;width:calc(var(--pw)*2);height:var(--ph);perspective:calc(var(--pw)*5);transition:transform .8s cubic-bezier(.6,.05,.25,1)}" +
    ".bfb-book.at-start{transform:translateX(calc(var(--pw)*-.5))}" +
    ".bfb-book.at-end{transform:translateX(calc(var(--pw)*.5))}" +
    ".bfb-leaf{position:absolute;left:50%;top:0;width:50%;height:100%;transform-origin:0 50%;transform-style:preserve-3d;transition:transform var(--spd) cubic-bezier(.55,.05,.25,1)}" +
    ".bfb-leaf.is-flipped{transform:rotateY(-180deg)}" +
    ".bfb-face{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;container-type:inline-size;background:#F4EFE6;color:#1A1713;border-radius:0 6px 6px 0}" +
    ".bfb-book::before{content:'';position:absolute;top:2%;bottom:0;left:0;right:0;border-radius:6px;box-shadow:0 24px 50px -16px rgba(0,0,0,.7);transition:left .8s cubic-bezier(.6,.05,.25,1),right .8s cubic-bezier(.6,.05,.25,1)}" +
    ".bfb-book.at-start::before{left:50%}.bfb-book.at-end::before{right:50%}" +
    ".bfb-back{transform:rotateY(180deg);border-radius:6px 0 0 6px}" +
    ".bfb-face::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.22),rgba(0,0,0,.05) 7%,transparent 14%)}" +
    ".bfb-back::after{background:linear-gradient(270deg,rgba(0,0,0,.22),rgba(0,0,0,.05) 7%,transparent 14%)}" +
    ".bfb-shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.45),rgba(0,0,0,0));opacity:0;z-index:2}" +
    ".bfb-back .bfb-shade{background:linear-gradient(270deg,rgba(0,0,0,.45),rgba(0,0,0,0))}" +
    ".bfb-leaf.is-turning .bfb-shade{animation:bfb-dim var(--spd) ease-in-out}" +
    "@keyframes bfb-dim{50%{opacity:1}}" +
    ".bfb-face>.bfb-in{position:absolute;inset:0}" +
    ".bfb-book.is-single{width:var(--pw)}" +
    ".bfb-book.is-single .bfb-leaf{left:0;width:100%;transition:transform var(--spd) cubic-bezier(.55,.05,.25,1),opacity 0s}" +
    ".bfb-book.is-single .bfb-leaf.is-flipped{opacity:0;transition:transform var(--spd) cubic-bezier(.55,.05,.25,1),opacity .25s ease calc(var(--spd)*.85)}" +
    ".bfb-book.is-single .bfb-face{border-radius:6px}.bfb-book.is-single .bfb-back{background:#E9E1D3}" +
    "@media (prefers-reduced-motion:reduce){.bfb-leaf,.bfb-book{transition-duration:.01s!important}}";

  function injectCSS() {
    if (document.getElementById("bfb-css")) return;
    var s = document.createElement("style"); s.id = "bfb-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function BFBook(root, pages, o) {
    o = o || {}; injectCSS();
    var SPD = o.speed || 900, ratio = o.ratio || 0.72;
    // Pantalla vertical (móvil): una página cada vez, más grande. Horizontal: doble página.
    var single = o.single != null ? !!o.single : root.clientWidth < root.clientHeight * 1.1;
    if (!single && pages.length % 2) pages = pages.concat([""]);
    root.classList.add("bfb"); root.tabIndex = 0; root.innerHTML = "";
    root.setAttribute("role", "region"); root.setAttribute("aria-label", o.label || "Revista");
    var book = document.createElement("div"); book.className = "bfb-book" + (single ? " is-single" : ""); root.appendChild(book);
    book.style.setProperty("--spd", SPD + "ms");
    var n = single ? pages.length : pages.length / 2, last = single ? n - 1 : n;
    var leaves = [], cur = 0, timers = [], auto = null, pausedUntil = 0, busy = 0;

    for (var i = 0; i < n; i++) {
      var leaf = document.createElement("div"); leaf.className = "bfb-leaf";
      var front = single ? pages[i] : pages[2 * i], back = single ? "" : pages[2 * i + 1];
      leaf.innerHTML = '<div class="bfb-face bfb-front"><div class="bfb-in">' + front + '</div><i class="bfb-shade"></i></div>' +
        '<div class="bfb-face bfb-back"><div class="bfb-in">' + back + '</div><i class="bfb-shade"></i></div>';
      book.appendChild(leaf); leaves.push(leaf);
    }

    function size() {
      var W = root.clientWidth, H = root.clientHeight; if (!W || !H) return;
      var ph = Math.min(H * (o.fill || 0.9), (W * 0.96) / (single ? 1 : 2) / ratio), pw = ph * ratio;
      book.style.setProperty("--pw", pw + "px"); book.style.setProperty("--ph", ph + "px");
    }
    function label() { return single ? (cur + 1) + " / " + n : (cur === 0 ? "1" : cur === n ? String(2 * n) : (2 * cur) + "–" + (2 * cur + 1)) + " / " + 2 * n; }
    function changed() { book.classList.toggle("at-start", !single && cur === 0); book.classList.toggle("at-end", !single && cur === n); if (o.onchange) o.onchange(cur, n, label()); }
    function layout() {
      leaves.forEach(function (l, i) {
        var f = i < cur; l.classList.toggle("is-flipped", f);
        if (!l.classList.contains("is-turning")) l.style.zIndex = f ? i + 1 : 2 * n - i;
      });
      changed();
    }
    function turn(l, flip) {
      l.classList.add("is-turning"); l.style.zIndex = 3 * n; busy++;
      l.classList.toggle("is-flipped", flip);
      timers.push(setTimeout(function () { l.classList.remove("is-turning"); busy--; layout(); }, SPD));
    }
    function next() { if (cur >= last) return false; turn(leaves[cur], true); cur++; changed(); return true; }
    function prev() { if (cur <= 0) return false; cur--; turn(leaves[cur], false); changed(); return true; }
    function go(k) {
      var step = function () { if (cur === k) return; (k > cur ? next : prev)(); timers.push(setTimeout(step, 140)); };
      step();
    }
    function pause() { pausedUntil = Date.now() + 7000; }

    var sx = null, sy = null;
    root.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; });
    root.addEventListener("pointerup", function (e) {
      if (sx == null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null; pause();
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { (dx < 0 ? next : prev)(); return; }
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) return;
      var r = book.getBoundingClientRect(), mid = r.left + r.width / 2;
      if (single) { (e.clientX >= r.left + r.width * 0.35 ? next : prev)(); return; }
      if (cur === 0) next(); else if (cur === n) prev(); else (e.clientX >= mid ? next : prev)();
    });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { pause(); next(); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { pause(); prev(); e.preventDefault(); }
    });
    if (o.auto) {
      root.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") pausedUntil = Infinity; });
      root.addEventListener("pointerleave", function () { pausedUntil = Date.now() + 1500; });
      auto = setInterval(function () {
        if (Date.now() < pausedUntil || busy || document.hidden) return;
        if (!next()) go(0);
      }, o.every || 2600);
    }
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null;
    if (ro) ro.observe(root); else addEventListener("resize", size);
    size(); layout();
    return {
      next: function () { pause(); return next(); }, prev: function () { pause(); return prev(); }, go: go,
      get page() { return cur; }, get leaves() { return n; },
      destroy: function () { clearInterval(auto); timers.forEach(clearTimeout); if (ro) ro.disconnect(); root.innerHTML = ""; }
    };
  }
  window.BFBook = BFBook;
})();
