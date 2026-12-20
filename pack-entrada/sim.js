/* Demo: en vez de salir a WhatsApp, Google Maps o Instagram,
   abre una pantalla simulada dentro del propio teléfono.
   Con un cliente real se quita este archivo y los enlaces funcionan normal. */
(function () {
  var NOME = "Tasca da Lua", IMG = location.pathname.indexOf("/carta") > -1 || location.pathname.indexOf("/link") > -1 ? "../img/" : "img/";

  var css = document.createElement("style");
  css.textContent = [
    ".sim{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;font:15px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#111;background:#fff;transform:translateX(100%);transition:transform .38s cubic-bezier(.16,1,.3,1)}",
    ".sim.on{transform:none}",
    ".sim-top{display:flex;align-items:center;gap:10px;padding:12px 12px 10px;flex:none}",
    ".sim-volta{border:0;background:none;font-size:28px;line-height:1;cursor:pointer;color:inherit;padding:0 6px 0 0}",
    ".sim-av{width:38px;height:38px;border-radius:50%;background:#1d3b6e center/cover;flex:none}",
    ".sim-top b{display:block;font-size:16px}.sim-top small{opacity:.8;font-size:12px}",
    ".sim-corpo{flex:1;overflow:auto;position:relative}",
    ".sim-nota{position:absolute;left:50%;transform:translateX(-50%);bottom:10px;background:rgba(0,0,0,.72);color:#fff;font-size:11px;padding:4px 10px;border-radius:99px;white-space:nowrap;z-index:3}",
    /* WhatsApp */
    ".wa .sim-top{background:#075e54;color:#fff}",
    ".wa .sim-corpo{background:#efe7dd;padding:14px 10px 70px;display:flex;flex-direction:column;gap:6px}",
    ".bol{max-width:82%;padding:7px 10px 6px;border-radius:10px;font-size:14px;box-shadow:0 1px 1px rgba(0,0,0,.08);animation:simIn .3s}",
    ".bol small{display:block;text-align:right;font-size:10px;color:#667;margin-top:2px}",
    ".bol.eu{align-self:flex-end;background:#d9fdd3;border-top-right-radius:2px}",
    ".bol.ele{align-self:flex-start;background:#fff;border-top-left-radius:2px}",
    ".dia{align-self:center;background:#fff;font-size:11px;color:#556;padding:3px 10px;border-radius:8px;margin-bottom:6px}",
    ".escr{align-self:flex-start;background:#fff;border-radius:10px;padding:10px 12px;display:flex;gap:4px}",
    ".escr i{width:7px;height:7px;border-radius:50%;background:#99a;animation:simPt 1s infinite}.escr i:nth-child(2){animation-delay:.15s}.escr i:nth-child(3){animation-delay:.3s}",
    ".wa-bar{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;padding:8px;background:#efe7dd}",
    ".wa-bar div{flex:1;background:#fff;border-radius:22px;padding:10px 14px;font-size:14px;color:#111;min-height:42px}",
    ".wa-bar button{width:44px;height:44px;border-radius:50%;border:0;background:#00a884;color:#fff;font-size:18px;cursor:pointer;flex:none}",
    ".wa-bar button:disabled{opacity:.4}",
    /* Mapa */
    ".mapa{position:relative;height:62%;background:#e8eae6;overflow:hidden}",
    ".mapa svg{position:absolute;inset:0;width:100%;height:100%}",
    ".mapa-busca{position:absolute;top:10px;left:10px;right:10px;background:#fff;border-radius:24px;padding:10px 14px;font-size:14px;box-shadow:0 2px 6px rgba(0,0,0,.2);display:flex;gap:8px;align-items:center;z-index:2}",
    ".mapa-busca button{border:0;background:none;font-size:22px;cursor:pointer;line-height:1}",
    ".mapa-info{padding:14px 16px}",
    ".mapa-info h3{font-size:20px;font-weight:500}",
    ".mapa-info .r{color:#5f6368;font-size:13px}.mapa-info .r b{color:#e37400}",
    ".modos{display:flex;gap:8px;margin:12px 0}",
    ".modos span{flex:1;text-align:center;border:1px solid #dadce0;border-radius:99px;padding:6px 0;font-size:13px;cursor:pointer}",
    ".modos span.on{background:#e8f0fe;border-color:#1a73e8;color:#1a73e8;font-weight:600}",
    ".mapa-bt{display:block;width:100%;border:0;border-radius:99px;background:#1a73e8;color:#fff;font-size:15px;font-weight:600;padding:12px;cursor:pointer}",
    ".rota{stroke-dasharray:6 900;animation:simRota 2.2s ease-out forwards}",
    ".nav-on .mapa-busca{background:#0b8043;color:#fff}",
    /* Instagram */
    ".ig .sim-top{border-bottom:1px solid #eee}",
    ".ig-cab{display:flex;align-items:center;gap:18px;padding:14px 16px 6px}",
    ".ig-cab .sim-av{width:78px;height:78px;border:3px solid #fff;box-shadow:0 0 0 2px #e1306c}",
    ".ig-num{flex:1;display:flex;justify-content:space-around;text-align:center;font-size:12px}.ig-num b{display:block;font-size:16px}",
    ".ig-bio{padding:4px 16px 10px;font-size:13px}.ig-bio a{color:#00376b;font-weight:600;cursor:pointer}",
    ".ig-bts{display:flex;gap:6px;padding:0 16px 12px}.ig-bts span{flex:1;text-align:center;background:#efefef;border-radius:8px;padding:7px 0;font-size:13px;font-weight:600;cursor:pointer}",
    ".ig-bts span.seg{background:#0095f6;color:#fff}",
    ".ig-dest{display:flex;gap:14px;padding:0 16px 12px;overflow:auto}.ig-dest div{text-align:center;font-size:11px;flex:none}.ig-dest i{display:block;width:58px;height:58px;border-radius:50%;border:1px solid #ddd;background:#eee center/cover;margin-bottom:3px}",
    ".ig-grelha{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}.ig-grelha i{aspect-ratio:1;background:#ddd center/cover;cursor:pointer}",
    ".ig-post{position:absolute;inset:0;background:#fff;z-index:4;display:none;flex-direction:column}.ig-post.on{display:flex}",
    ".ig-post img{width:100%;aspect-ratio:1;object-fit:cover}.ig-post p{padding:10px 14px;font-size:13px}",
    /* Avaliação */
    ".av .sim-top{border-bottom:1px solid #eee}",
    ".av .sim-corpo{padding:18px 18px}",
    ".estr{display:flex;justify-content:center;gap:8px;margin:18px 0}",
    ".estr button{border:0;background:none;font-size:38px;color:#dadce0;cursor:pointer;transition:transform .15s,color .15s}",
    ".estr button.on{color:#fbbc04;transform:scale(1.08)}",
    ".av textarea{width:100%;height:110px;border:1px solid #dadce0;border-radius:8px;padding:10px;font:inherit;resize:none}",
    ".av .ok{text-align:center;padding-top:40px}.av .ok div{font-size:54px}",
    ".no-fone .sim-top{padding-top:40px}.no-fone .mapa-busca{top:40px}.no-fone .ig-post .sim-top{padding-top:40px}",
    "@keyframes simIn{from{opacity:0;transform:translateY(6px)}}",
    "@keyframes simPt{50%{opacity:.3;transform:translateY(-3px)}}",
    "@keyframes simRota{to{stroke-dasharray:900 0}}"
  ].join("");
  document.head.appendChild(css);
  if (window.self !== window.top) document.documentElement.classList.add("no-fone");  // dentro do telemóvel de exemplo: deixar espaço para o "notch"

  function hora() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }

  function abre(cls, topo, corpo) {
    var s = el('<div class="sim ' + cls + '"><div class="sim-top"><button class="sim-volta" aria-label="Voltar">‹</button>' + topo + '</div><div class="sim-corpo">' + corpo + '</div></div>');
    document.body.appendChild(s);
    requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.add("on"); }); });
    s.querySelector(".sim-volta").onclick = function () { fecha(s); };
    return s;
  }
  function fecha(s) { s.classList.remove("on"); setTimeout(function () { s.remove(); }, 400); }

  /* ---------- WhatsApp ---------- */
  var CONVERSAS = {
    reserva: { msg: "Olá! Queria reservar uma mesa para 2 pessoas, hoje às 20h. 🙂",
      resp: ["Olá! Temos mesa sim 😊", "Fica reservada para 2 pessoas às 20h, em nome de quem?"] },
    pedido: { msg: "Olá! Queria encomendar para levar: 1 Bacalhau à Brás e 2 pastéis de nata.",
      resp: ["Olá! Recebido 👍", "Fica pronto daqui a 20 minutos. Total: 20,90 €. Até já!"] }
  };
  function whatsapp(tipo) {
    var c = CONVERSAS[tipo] || CONVERSAS.reserva;
    var s = abre("wa", '<span class="sim-av" style="background-image:url(' + IMG + 'sala.jpg)"></span><span><b>' + NOME + '</b><small>online</small></span>',
      '<span class="dia">HOJE</span><div class="bol ele">Bem-vindo à ' + NOME + '! 🌙 Responderemos em breve.<small>' + hora() + '</small></div>' +
      '<div class="wa-bar"><div></div><button disabled>➤</button></div><span class="sim-nota">Simulação · no cliente real abre o WhatsApp</span>');
    var corpo = s.querySelector(".sim-corpo"), campo = s.querySelector(".wa-bar div"), bt = s.querySelector(".wa-bar button"), i = 0;
    s.querySelector(".sim-nota").style.bottom = "64px";
    var t = setInterval(function () {               // a mensagem aparece já escrita, letra a letra
      campo.textContent = c.msg.slice(0, ++i);
      if (i >= c.msg.length) { clearInterval(t); bt.disabled = false; }
    }, 22);
    bt.onclick = function () {
      bt.disabled = true; campo.textContent = "";
      corpo.insertBefore(el('<div class="bol eu">' + c.msg + '<small>' + hora() + ' ✓✓</small></div>'), s.querySelector(".wa-bar"));
      var escr = el('<div class="escr"><i></i><i></i><i></i></div>');
      setTimeout(function () { corpo.insertBefore(escr, s.querySelector(".wa-bar")); corpo.scrollTop = 9999; }, 700);
      c.resp.forEach(function (r, k) {
        setTimeout(function () {
          corpo.insertBefore(el('<div class="bol ele">' + r + '<small>' + hora() + '</small></div>'), escr);
          if (k === c.resp.length - 1) escr.remove();
          corpo.scrollTop = 9999;
        }, 2000 + k * 1300);
      });
    };
  }

  /* ---------- Google Maps ---------- */
  function mapa() {
    var s = abre("mp", "", "");
    s.querySelector(".sim-top").remove();
    s.querySelector(".sim-corpo").innerHTML =
      '<div class="mapa"><div class="mapa-busca"><button class="sim-volta2">‹</button><span>Largo da Graça, Lisboa</span></div>' +
      '<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="300" height="300" fill="#eef0eb"/>' +
      '<path d="M0 230 Q80 210 150 240 T300 225 V300 H0Z" fill="#aadaff"/>' +   // rio Tejo
      '<rect x="20" y="40" width="70" height="50" rx="4" fill="#d4ecc8"/><rect x="200" y="30" width="80" height="60" rx="4" fill="#d4ecc8"/>' +
      '<g stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"><path d="M0 120 H300"/><path d="M120 0 V230"/><path d="M40 200 L260 60"/><path d="M200 0 Q190 120 240 220"/></g>' +
      '<path d="M0 160 Q120 150 300 175" stroke="#f9c74f" stroke-width="5" fill="none"/>' +   // elétrico 28
      '<text x="12" y="153" font-size="9" fill="#b07d00" font-family="sans-serif">Elétrico 28</text>' +
      '<path class="rota" d="M60 250 L60 200 L120 170 L120 120 L190 100" stroke="#1a73e8" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="60" cy="250" r="7" fill="#1a73e8" stroke="#fff" stroke-width="3"/>' +
      '<g transform="translate(190 100)"><path d="M0 0 C-14 -16 -14 -34 0 -34 C14 -34 14 -16 0 0Z" fill="#ea4335"/><circle cy="-24" r="5" fill="#fff"/></g>' +
      '<text x="70" y="262" font-size="9" fill="#1a73e8" font-family="sans-serif" font-weight="bold">Está aqui</text>' +
      '</svg></div>' +
      '<div class="mapa-info"><h3>' + NOME + '</h3><p class="r"><b>4,8 ★★★★★</b> (126) · Restaurante português</p>' +
      '<div class="modos"><span class="on" data-t="12 min · 850 m">🚶 12 min</span><span data-t="5 min · 2,1 km">🚗 5 min</span><span data-t="9 min · elétrico 28">🚋 9 min</span></div>' +
      '<p class="r" id="sim-tempo" style="margin-bottom:12px">12 min · 850 m · rota mais rápida</p>' +
      '<button class="mapa-bt">Iniciar</button></div><span class="sim-nota">Simulação · no cliente real abre o Google Maps</span>';
    s.querySelector(".sim-volta2").onclick = function () { fecha(s); };
    var modos = s.querySelectorAll(".modos span");
    modos.forEach(function (m) { m.onclick = function () {
      modos.forEach(function (x) { x.classList.remove("on"); }); m.classList.add("on");
      s.querySelector("#sim-tempo").textContent = m.dataset.t + " · rota mais rápida";
      var r = s.querySelector(".rota"); r.style.animation = "none"; r.getBBox(); r.style.animation = "";
    }; });
    s.querySelector(".mapa-bt").onclick = function () {
      s.classList.add("nav-on");
      s.querySelector(".mapa-busca span").textContent = "↑ Siga 200 m pela Rua da Voz do Operário";
      this.textContent = "A navegar…"; this.style.background = "#0b8043";
    };
  }

  /* ---------- Instagram ---------- */
  var POSTS = [["polvo", "Polvo à lagareiro, o prato do dia 🐙"], ["nata", "Pastéis de nata acabados de sair do forno ☕"], ["bacalhau", "O mais pedido da casa: bacalhau à Brás"],
    ["sala", "A nossa sala ao fim da tarde 🌙"], ["sardinhas", "Já há sardinhas! 🐟"], ["caldo", "Dias frios pedem caldo verde"],
    ["bifana", "Bifana da casa com mostarda"], ["nata", "Dois é sempre melhor que um"], ["polvo", "Sexta-feira = polvo"]];
  function instagram() {
    var grelha = POSTS.map(function (p, k) { return '<i data-k="' + k + '" style="background-image:url(' + IMG + p[0] + '.jpg)"></i>'; }).join("");
    var s = abre("ig", '<b style="flex:1">tascadalua.lx</b><span style="font-size:20px">⋯</span>',
      '<div class="ig-cab"><span class="sim-av" style="background-image:url(' + IMG + 'sala.jpg)"></span><div class="ig-num"><span><b>148</b>publicações</span><span><b>3 214</b>seguidores</span><span><b>212</b>a seguir</span></div></div>' +
      '<div class="ig-bio"><b>' + NOME + ' 🌙</b><br>Cozinha portuguesa caseira na Graça<br>Terça a domingo · Reservas por WhatsApp 👇<br><a class="ig-link">🔗 Reservas e ementa</a></div>' +
      '<div class="ig-bts"><span class="seg">Seguir</span><span class="msg">Mensagem</span><span class="rsv">Reservar</span></div>' +
      '<div class="ig-dest"><div><i style="background-image:url(' + IMG + 'polvo.jpg)"></i>Ementa</div><div><i style="background-image:url(' + IMG + 'sala.jpg)"></i>A casa</div><div><i style="background-image:url(' + IMG + 'nata.jpg)"></i>Doces</div><div><i style="background-image:url(' + IMG + 'sardinhas.jpg)"></i>Santos</div></div>' +
      '<div class="ig-grelha">' + grelha + '</div>' +
      '<div class="ig-post"><div class="sim-top"><button class="sim-volta pv">‹</button><b>Publicações</b></div><img alt=""><p></p></div>' +
      '<span class="sim-nota" style="position:sticky;display:table;margin:10px auto;transform:none;left:auto">Simulação · no cliente real abre o Instagram</span>');
    var seg = s.querySelector(".seg");
    seg.onclick = function () { var on = seg.textContent === "Seguir"; seg.textContent = on ? "A seguir" : "Seguir"; seg.style.background = on ? "#efefef" : ""; seg.style.color = on ? "#111" : ""; };
    s.querySelector(".msg").onclick = s.querySelector(".rsv").onclick = function () { whatsapp("reserva"); };
    s.querySelector(".ig-link").onclick = function () { fecha(s); };
    var post = s.querySelector(".ig-post");
    s.querySelectorAll(".ig-grelha i").forEach(function (g) { g.onclick = function () {
      var p = POSTS[g.dataset.k]; post.querySelector("img").src = IMG + p[0] + ".jpg";
      post.querySelector("p").innerHTML = "♡ &nbsp;💬 &nbsp;➤<br><b>tascadalua.lx</b> " + p[1]; post.classList.add("on");
    }; });
    post.querySelector(".pv").onclick = function () { post.classList.remove("on"); };
  }

  /* ---------- Avaliação no Google ---------- */
  function avaliacao() {
    var s = abre("av", '<span class="sim-av" style="background-image:url(' + IMG + 'sala.jpg)"></span><span><b>' + NOME + '</b><small>Avaliar no Google</small></span>',
      '<p style="text-align:center;color:#5f6368;font-size:14px">A sua avaliação será pública</p>' +
      '<div class="estr">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-n="' + n + '">★</button>'; }).join("") + '</div>' +
      '<textarea placeholder="Partilhe detalhes da sua experiência neste local"></textarea>' +
      '<button class="mapa-bt" style="margin-top:14px" disabled>Publicar</button>' +
      '<span class="sim-nota">Simulação · no cliente real abre o Google</span>');
    var bts = s.querySelectorAll(".estr button"), pub = s.querySelector(".mapa-bt");
    bts.forEach(function (b) { b.onclick = function () {
      bts.forEach(function (x) { x.classList.toggle("on", +x.dataset.n <= +b.dataset.n); });
      pub.disabled = false;
      var ta = s.querySelector("textarea"); if (!ta.value && +b.dataset.n >= 4) ta.value = "Comida caseira deliciosa e atendimento simpático. O bacalhau à Brás é obrigatório!";
    }; });
    pub.onclick = function () { s.querySelector(".sim-corpo").innerHTML = '<div class="ok"><div>🎉</div><h3>Obrigado!</h3><p style="color:#5f6368;margin-top:6px">A sua avaliação ajuda outras pessoas a encontrar a ' + NOME + '.</p></div>'; };
  }

  var ACOES = { "wa-reserva": function () { whatsapp("reserva"); }, "wa-pedido": function () { whatsapp("pedido"); }, maps: mapa, ig: instagram, review: avaliacao };
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-sim]");
    if (!a || !ACOES[a.dataset.sim]) return;
    e.preventDefault();
    ACOES[a.dataset.sim]();
  });
})();
