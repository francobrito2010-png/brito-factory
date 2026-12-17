/* =============================================================
   Chat del portafolio. Aquí NO hay claves: la web habla con un
   servicio propio en Cloudflare, que es quien pregunta a la IA.
   Para quitarlo: borra las líneas de chat en index.html.
   ============================================================= */
(() => {
  "use strict";
  const SERVICIO = document.currentScript.dataset.servicio || "";
  if (!SERVICIO || !window.fetch) return;
  const T = {
    pt: { tit: "Pergunta o que quiseres", sub: "Responde uma IA, a qualquer hora", abre: "Abrir o chat", cierra: "Fechar o chat", escribe: "Escreve a tua dúvida", envia: "Enviar",
      hola: "Olá! Sou a IA da Brito Factory. Conta-me a tua dúvida sobre ter um site para o teu negócio.",
      ideas: ["Quanto custa um site?", "Vejo o site antes de pagar?", "Já tenho site, dá para melhorar?"], tuyo: "Posso ter um chat como este?",
      wa: "Falar com o Franco no WhatsApp", nota: "É uma IA e pode enganar-se. Não escrevas dados pessoais.", priv: "Privacidade",
      ritmo: "Vais muito depressa para mim. Espera um minuto e volta a perguntar.", cupo: "Hoje já respondi a tudo o que podia. O Franco responde-te no WhatsApp, no botão aqui em baixo.", ia: "Não consegui responder agora. Tenta outra vez ou fala com o Franco no WhatsApp.", msg: "Olá Franco, vim do chat do teu site e quero saber mais: " },
    es: { tit: "Pregunta lo que quieras", sub: "Responde una IA, a cualquier hora", abre: "Abrir el chat", cierra: "Cerrar el chat", escribe: "Escribe tu duda", envia: "Enviar",
      hola: "¡Hola! Soy la IA de Brito Factory. Cuéntame tu duda sobre tener una web para tu negocio.",
      ideas: ["¿Cuánto cuesta una web?", "¿Veo la web antes de pagar?", "Ya tengo web, ¿se puede mejorar?"], tuyo: "¿Puedo tener un chat como este?",
      wa: "Hablar con Franco por WhatsApp", nota: "Es una IA y puede equivocarse. No escribas datos personales.", priv: "Privacidad",
      ritmo: "Vas muy rápido para mí. Espera un minuto y vuelve a preguntar.", cupo: "Hoy ya he respondido todo lo que podía. Franco te contesta por WhatsApp, en el botón de aquí abajo.", ia: "Ahora no he podido responder. Prueba otra vez o habla con Franco por WhatsApp.", msg: "Hola Franco, vengo del chat de tu web y quiero saber más: " },
    en: { tit: "Ask me anything", sub: "An AI answers, any time of day", abre: "Open chat", cierra: "Close chat", escribe: "Type your question", envia: "Send",
      hola: "Hi! I'm the Brito Factory AI. What would you like to know about getting a website for your business?",
      ideas: ["How much is a website?", "Do I see it before paying?", "Can you improve my current site?"], tuyo: "Can I have a chat like this?",
      wa: "Talk to Franco on WhatsApp", nota: "It's an AI and can make mistakes. Don't share personal data.", priv: "Privacy",
      ritmo: "You're a bit fast for me. Wait a minute and ask again.", cupo: "I've answered all I can today. Franco will reply on WhatsApp, using the button below.", ia: "I couldn't answer just now. Try again or talk to Franco on WhatsApp.", msg: "Hi Franco, I came from the chat on your site and want to know more: " }
  };
  // Respuestas ya escritas para las preguntas sugeridas (mismo orden que los botones): salen al momento y no gastan IA
  const FIJAS = {
    pt: ["O preço quem to dá é o Franco, porque depende do que o teu negócio precisa. Escreve-lhe no WhatsApp, no botão aqui em baixo: ele mostra-te uma demo feita para ti e explica-te as opções e os preços. Não te preocupes, só pagas se gostares.", "Sim. O Franco faz primeiro uma amostra a sério, pensada para o teu negócio. Se gostares, avançam; se não, não pagas nada.", "Dá, sim. O Franco renova o teu site para ficar mais rápido, mais bonito e pensado para que te escrevam, reservem ou comprem. O que é que te incomoda mais no que tens agora?", "Podes. Um chat assim responde às dúvidas dos teus clientes a qualquer hora e em várias línguas, com a informação do teu negócio: ementa, horários, serviços ou produtos. Depois encaminha-os para o teu WhatsApp. Que perguntas te fazem mais vezes?"],
    es: ["El precio te lo da Franco, porque depende de lo que necesite tu negocio. Escríbele por WhatsApp, en el botón de aquí abajo: te enseña una demo hecha para ti y te explica las opciones y los precios. No te preocupes, solo pagas si te gusta.", "Sí. Franco hace primero una muestra real, pensada para tu negocio. Si te gusta, seguís adelante; si no, no pagas nada.", "Claro. Franco renueva tu web para que sea más rápida, más bonita y pensada para que te escriban, reserven o compren. ¿Qué es lo que más te molesta de la que tienes ahora?", "Sí. Un chat así responde las dudas de tus clientes a cualquier hora y en varios idiomas, con la información de tu negocio: carta, horarios, servicios o productos. Después los lleva a tu WhatsApp. ¿Qué te preguntan más a menudo?"],
    en: ["Franco gives you the price himself, because it depends on what your business needs. Message him on WhatsApp with the button below: he'll show you a demo made for you and explain the options and prices. Don't worry, you only pay if you like it.", "Yes. Franco first makes a real sample designed for your business. If you like it, you go ahead; if not, you pay nothing.", "Yes. Franco can refresh your site so it's faster, better-looking and built to get people to message, book or buy. What bothers you most about your current one?", "You can. A chat like this answers your customers' questions at any hour and in several languages, using your business information: menu, opening hours, services or products. Then it points them to your WhatsApp. What do people ask you most?"]
  };
  const llano = (x) => x.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
  const fija = (x) => { for (const k in T) { const i = [...T[k].ideas, T[k].tuyo].findIndex(y => llano(y) === llano(x)); if (i >= 0) return FIJAS[k][i]; } return ""; };
  const lengua = () => (document.documentElement.lang || "pt").slice(0, 2);
  const t = () => T[lengua()] || T.pt;
  const raton = matchMedia("(hover: hover)");
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const caja = document.createElement("div"); caja.className = "bfc";
  caja.innerHTML = '<section class="bfc-panel" id="bfc-panel" role="dialog" aria-labelledby="bfc-tit"><div class="bfc-cab"><div><b id="bfc-tit"></b><span data-sub></span></div><button type="button" data-cierra>' + X + '</button></div>' +
    '<div class="bfc-hilo" role="log" aria-live="polite" tabindex="0" aria-labelledby="bfc-tit"></div>' +
    '<form class="bfc-form"><input type="text" maxlength="500" autocomplete="off" enterkeyhint="send"><button type="submit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
    '<div class="bfc-pie"><a class="bfc-wa" target="_blank" rel="noopener"></a><span><span data-nota></span> <a data-priv href="privacidad.html"></a></span></div></section>' +
    '<button type="button" class="bfc-abre" aria-controls="bfc-panel" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" stroke-width="2.6" stroke-linecap="round"/></svg></button>';
  const $ = (q) => caja.querySelector(q);
  const abre = $(".bfc-abre"), hilo = $(".bfc-hilo"), form = $("form"), campo = $("input"), manda = $("form button"), wa = $(".bfc-wa");
  const tel = ((window.__BRAND__ || {}).contact || {}).whatsapp || "";
  let charla = [], ocupado = false;

  const burbuja = (clase, texto) => { const p = document.createElement("p"); p.className = "bfc-m " + clase; p.textContent = texto; hilo.append(p); hilo.scrollTop = hilo.scrollHeight; return p; };
  const enlace = () => {
    const u = charla.filter(m => m.de === "persona").pop();
    if (tel) wa.href = "https://wa.me/" + tel + "?text=" + encodeURIComponent(t().msg + (u ? u.texto : ""));
    else { wa.href = "#contacto"; wa.removeAttribute("target"); }
  };
  function inicio() {
    hilo.textContent = ""; burbuja("ia", t().hola);
    const d = document.createElement("div"); d.className = "bfc-ideas";
    [...t().ideas, t().tuyo].forEach((x, i, l) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = x;
      if (i === l.length - 1) b.className = "tuyo";
      b.onclick = () => preguntar(x); d.append(b);
    });
    hilo.append(d); hilo.scrollTop = 0;
  }
  function textos() {
    const x = t();
    $("#bfc-tit").textContent = x.tit; $("[data-sub]").textContent = x.sub; $("[data-nota]").textContent = x.nota; $("[data-priv]").textContent = x.priv; wa.textContent = x.wa;
    $("[data-cierra]").setAttribute("aria-label", x.cierra); campo.placeholder = x.escribe; campo.setAttribute("aria-label", x.escribe); manda.setAttribute("aria-label", x.envia);
    abre.setAttribute("aria-label", caja.classList.contains("abierto") ? x.cierra : x.abre);
    enlace(); if (!charla.length && !ocupado) inicio();
  }
  function abrir(si) {
    caja.classList.toggle("abierto", si); abre.setAttribute("aria-expanded", String(si)); abre.setAttribute("aria-label", si ? t().cierra : t().abre);
    if (!si) { abre.focus({ preventScroll: true }); return; }
    // En el móvil no se abre el teclado solo: taparía las preguntas sugeridas
    (raton.matches ? campo : hilo).focus({ preventScroll: true });
  }
  async function preguntar(texto) {
    texto = texto.trim(); if (!texto || ocupado) return;
    ocupado = true; manda.disabled = true; $(".bfc-ideas")?.remove(); campo.value = "";
    burbuja("yo", texto); charla.push({ de: "persona", texto }); enlace();
    const p = burbuja("ia piensa", ""); p.innerHTML = "<i></i><i></i><i></i>";
    let fallo = "ia", dice = fija(texto);
    const corta = new AbortController(), reloj = setTimeout(() => corta.abort(), 32000);
    if (dice) await new Promise(ok => setTimeout(ok, 600));
    else try {
      const r = await fetch(SERVICIO, { method: "POST", headers: { "content-type": "application/json" }, signal: corta.signal, referrerPolicy: "no-referrer", credentials: "omit",
        body: JSON.stringify({ idioma: lengua(), mensajes: charla.slice(-7) }) });
      const d = await r.json(); if (r.ok && d.texto) dice = String(d.texto); else fallo = d.error;
    } catch (_) {}
    clearTimeout(reloj); p.remove();
    if (dice) { burbuja("ia", dice); charla.push({ de: "ia", texto: dice }); }
    else { charla.pop(); burbuja("ia", t()[fallo === "ritmo" || fallo === "cupo" ? fallo : "ia"]); }
    ocupado = false; manda.disabled = false;
    if (raton.matches && caja.classList.contains("abierto")) campo.focus({ preventScroll: true });
  }
  abre.onclick = () => abrir(!caja.classList.contains("abierto"));
  $("[data-cierra]").onclick = () => abrir(false);
  caja.addEventListener("keydown", (e) => { if (e.key === "Escape") abrir(false); });
  form.onsubmit = (e) => { e.preventDefault(); preguntar(campo.value); };
  // Con el teclado del móvil abierto, el chat ocupa justo el hueco que queda a la vista
  const vv = window.visualViewport;
  if (vv) {
    const mide = () => {
      caja.style.setProperty("--bfc-alto", vv.height + "px"); caja.style.setProperty("--bfc-arriba", vv.offsetTop + "px");
      caja.classList.toggle("teclado", !raton.matches && document.activeElement === campo && vv.height < 560);
    };
    vv.addEventListener("resize", mide); vv.addEventListener("scroll", mide); campo.addEventListener("blur", () => setTimeout(mide, 80)); mide();
  }
  new MutationObserver(textos).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  const pon = () => { document.body.append(caja); document.documentElement.classList.add("con-chat"); textos(); };
  if (window.__bfEntrada) addEventListener("bf-entrada-fin", pon, { once: true }); else pon();
})();
