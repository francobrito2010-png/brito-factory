/* =============================================================
   CASA LUME — datos compartidos (app "Mesa Lista" + "Painel Lume")
   Casa Lume es un bar ficticio: concepto de Brito Factory.
   ============================================================= */
(function () {
  "use strict";
  const IMG = "../../assets/img/";
  const CARTA = [
    { cat: "cocktails", items: [
      { id: "ginja", name: "Ginja Spritz", price: 9.5, img: IMG + "lume-cocktail-ginja.webp", hue: 350, tags: ["top"], al: ["sulfitos"],
        d: { es: "Ginjinha de Óbidos, espumoso y un toque de cereza ácida.", pt: "Ginjinha de Óbidos, espumante e um toque de ginja ácida.", en: "Óbidos ginjinha, sparkling wine and a hint of sour cherry." } },
      { id: "maracuja", name: "Maracujá Sour", price: 10, img: IMG + "lume-cocktail-maracuja.webp", hue: 40, tags: [], al: ["huevo"],
        d: { es: "Maracuyá fresco, pisco, lima y espuma sedosa.", pt: "Maracujá fresco, pisco, lima e espuma sedosa.", en: "Fresh passion fruit, pisco, lime and silky foam." } },
      { id: "negroni", name: "Negroni Lume", price: 11, hue: 15, tags: ["new"], al: [],
        d: { es: "Nuestro negroni ahumado con madera de olivo.", pt: "O nosso negroni fumado com madeira de oliveira.", en: "Our negroni smoked with olive wood." } },
      { id: "mule", name: "Tejo Mule", price: 9.5, hue: 175, tags: [], al: [],
        d: { es: "Vodka, jengibre, pepino y lima, muy frío.", pt: "Vodka, gengibre, pepino e lima, bem gelado.", en: "Vodka, ginger, cucumber and lime, ice cold." } }
    ] },
    { cat: "petiscos", items: [
      { id: "sardinha", name: "Tosta de Sardinha", price: 8.5, img: IMG + "lume-petisco-sardinhas.webp", hue: 28, tags: ["top"], al: ["gluten", "pescado"],
        d: { es: "Sardinas a la brasa sobre pan de masa madre y pimiento asado.", pt: "Sardinhas na brasa sobre pão de massa-mãe e pimento assado.", en: "Chargrilled sardines on sourdough with roasted pepper." } },
      { id: "polvo", name: "Salada de Polvo", price: 12, img: IMG + "lume-petisco-polvo.webp", hue: 0, tags: [], al: ["moluscos"],
        d: { es: "Pulpo, cilantro, cebolla morada y buen aceite.", pt: "Polvo, coentros, cebola roxa e bom azeite.", en: "Octopus, coriander, red onion and good olive oil." } },
      { id: "picapau", name: "Pica-Pau", price: 11, hue: 20, tags: [], al: ["sulfitos"],
        d: { es: "Taquitos de ternera con ajo, cerveza y encurtidos.", pt: "Pedaços de novilho com alho, cerveja e pickles.", en: "Beef bites with garlic, beer and pickles." } },
      { id: "queijo", name: "Queijo da Serra", price: 9, hue: 45, tags: ["veg"], al: ["lacteos"],
        d: { es: "Queso de oveja cremoso con miel y nueces.", pt: "Queijo de ovelha amanteigado com mel e nozes.", en: "Creamy sheep's cheese with honey and walnuts." } }
    ] },
    { cat: "doces", items: [
      { id: "nata", name: "Pastéis de Nata ×2", price: 4.5, img: IMG + "lume-sobremesa-nata.webp", hue: 38, tags: ["top", "veg"], al: ["gluten", "huevo", "lacteos"],
        d: { es: "Recién horneados, con canela. Pídelos con un oporto.", pt: "Acabados de sair do forno, com canela. Peça com um porto.", en: "Fresh from the oven, with cinnamon. Try them with a port." } },
      { id: "mousse", name: "Mousse de Chocolate", price: 6, hue: 18, tags: ["veg"], al: ["huevo", "lacteos"],
        d: { es: "Chocolate negro y flor de sal.", pt: "Chocolate negro e flor de sal.", en: "Dark chocolate and sea salt flakes." } }
    ] },
    { cat: "semalcool", items: [
      { id: "limonada", name: "Limonada de Hortelã", price: 4.5, hue: 110, tags: ["veg"], al: [],
        d: { es: "Limón, hierbabuena y un toque de miel.", pt: "Limão, hortelã e um toque de mel.", en: "Lemon, mint and a touch of honey." } },
      { id: "kombucha", name: "Kombucha de Laranja", price: 5, hue: 30, tags: ["veg", "new"], al: [],
        d: { es: "Fermentada en casa con naranja del Algarve.", pt: "Fermentada na casa com laranja do Algarve.", en: "House-brewed with Algarve orange." } }
    ] }
  ];
  const ALL = {}; CARTA.forEach(c => c.items.forEach(i => (ALL[i.id] = i)));

  // --- Pedidos compartidos entre la app y el panel (mismo navegador) ---
  const KEY = "casa-lume-v1";
  const ch = ("BroadcastChannel" in window) ? new BroadcastChannel("casa-lume") : null;
  const listeners = [];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { orders: [], calls: [], seq: 100 }; } catch (e) { return { orders: [], calls: [], seq: 100 }; } }
  function save(db, silent) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} if (!silent && ch) ch.postMessage("sync"); listeners.forEach(f => f(db)); }
  function onChange(f) { listeners.push(f); }
  if (ch) ch.onmessage = () => { const db = load(); listeners.forEach(f => f(db)); };
  addEventListener("storage", (e) => { if (e.key === KEY) { const db = load(); listeners.forEach(f => f(db)); } });

  function lang() {
    let l = ""; try { l = new URLSearchParams(location.search).get("lang") || localStorage.getItem("bf-lang") || ""; } catch (e) {}
    l = (l || navigator.language || "pt").slice(0, 2); return ["es", "pt", "en"].includes(l) ? l : "pt";
  }
  const euro = (n, l) => new Intl.NumberFormat(l === "en" ? "en-IE" : l === "es" ? "es-ES" : "pt-PT", { style: "currency", currency: "EUR" }).format(n);

  // Logo (llama + arco de azulejo)
  const LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF5A1F"/><stop offset="1" stop-color="#FFC56B"/></linearGradient></defs><path d="M6 36V18a14 14 0 0 1 28 0v18" fill="none" stroke="#F4E9DA" stroke-width="2"/><path d="M20 31c-4.6 0-7-3-7-6.4 0-4 3.4-5.6 4.2-9.6 2.6 2 3.2 4.4 2.8 6.4 1.4-.8 2.4-2.4 2.6-4.2 2.4 2 4.4 4.6 4.4 7.6C27 28 24.6 31 20 31z" fill="url(#lg)"/></svg>';

  window.LUME = { CARTA, ALL, load, save, onChange, lang, euro, LOGO };
})();
