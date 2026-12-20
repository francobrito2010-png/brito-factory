/* Envuelve el texto de los botones negros en <span class="brilho"> para que la luz cruce las letras.
   Vuelve a hacerlo si otro código cambia el texto (idiomas, paquetes...). */
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const envolver = () => {
    document.querySelectorAll(".btn-solid, .btn-ghost, .pr-cta, .chip[data-filter], .wa-float > span").forEach(b => {
      if (b.matches(".wa-float > span")) { b.classList.add("brilho"); return; }
      [...b.childNodes].forEach(n => {
        if (n.nodeType === 1 && n.tagName === "SPAN" && !n.children.length && !n.classList.contains("brilho")) { n.classList.add("brilho"); return; }
        if (n.nodeType !== 3 || !n.textContent.trim()) return;
        const s = document.createElement("span"); s.className = "brilho";
        s.style.animationDelay = (-Math.random() * 2.4).toFixed(2) + "s";
        b.replaceChild(s, n); s.appendChild(n);
      });
    });
  };
  // Botón flotante: la matriz de puntos ámbar en lugar del icono
  const leds = () => {
    const fl = document.querySelector(".wa-float"); if (!fl || fl.querySelector(".leds")) return;
    const box = document.createElement("i"); box.className = "leds"; box.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 25; i++) box.appendChild(document.createElement("b"));
    const ico = fl.querySelector("svg"); ico ? fl.replaceChild(box, ico) : fl.prepend(box);
    const p = [...box.children];
    const F = [[12], [6,7,8,11,13,16,17,18], [0,1,2,3,4,5,9,10,14,15,19,20,21,22,23,24], [2,7,10,11,12,13,14,17,22], [0,6,12,18,24], [4,8,12,16,20], [6,8,12,16,18]];
    let k = 0;
    const pinta = () => { const f = F[k++ % F.length]; p.forEach((d, i) => d.classList.toggle("on", f.includes(i))); };
    pinta();
    if (!quieto) setInterval(() => { if (!document.hidden && fl.classList.contains("is-on")) pinta(); }, 280);
  };
  let pend = 0;
  const go = () => { pend = 0; envolver(); };
  const ini = () => {
    leds(); envolver();
    new MutationObserver(() => { if (!pend) pend = requestAnimationFrame(go); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ini) : ini();
})();
