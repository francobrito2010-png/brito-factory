/* =============================================================
   BRITO FACTORY — datos de la web
   Todo lo que quieras cambiar (textos, proyectos, contacto,
   recursos) está aquí. No hace falta tocar nada más.
   ============================================================= */
(function () {
  "use strict";

  window.__BRAND__ = {
    name: "Brito Factory",
    owner: "Franco Brito",

    /* ---------- CONTACTO (⚠ cambia los marcadores) ---------- */
    contact: {
      // Solo números, con prefijo de país, sin + ni espacios. Ej: "351912345678"
      whatsapp: "",                       // ⚠ PON TU NÚMERO
      email: "",                          // ⚠ PON TU EMAIL
      instagram: "https://instagram.com/" // ⚠ COMPLETA TU USUARIO
    },

    /* ---------- LÍNEAS DE PRODUCCIÓN (categorías) ---------- */
    lines: [
      { id: "web",        name: "Webs",        hint: "Páginas que venden mientras duermes." },
      { id: "app",        name: "Apps",        hint: "Herramientas que caben en el bolsillo." },
      { id: "juego",      name: "Juegos",      hint: "Pequeños mundos jugables en el navegador." },
      { id: "software",   name: "Software",    hint: "Sistemas internos, paneles, automatizaciones." },
      { id: "imagen",     name: "Imágenes",    hint: "Visuales generados y dirigidos con criterio." },
      { id: "publicidad", name: "Publicidad",  hint: "Piezas para anuncios, redes y campañas." }
    ],

    /* ---------- PAQUETES (sección "Para tu negocio") ----------
       price: ⚠ PON TU PRECIO "desde" en euros, solo el número (ej: 450).
              Si lo dejas vacío (""), se muestra "Precio a medida".
       example: id del proyecto que se abre al pulsar "Ver ejemplo".
       line: qué casilla se marca sola en el formulario de contacto. */
    packages: [
      { id: "web-local", line: "web", price: "", example: "blive",
        es: { name: "Web para tu local", for: "Bares, restaurantes y lounges que quieren dejar Wix o Instagram como única web.",
              items: ["Web de una página: portada, carta, galería, reservas y mapa", "Panel para cambiar textos, fotos y cartas tú mismo", "Reservas directas por WhatsApp", "QR para las mesas, listo para imprimir", "En los idiomas de tus clientes"] },
        pt: { name: "Site para o teu espaço", for: "Bares, restaurantes e lounges que querem deixar de depender do Wix ou só do Instagram.",
              items: ["Site de uma página: capa, menu, galeria, reservas e mapa", "Painel para mudares textos, fotos e menus tu mesmo", "Reservas diretas por WhatsApp", "QR para as mesas, pronto a imprimir", "Nas línguas dos teus clientes"] },
        en: { name: "A website for your venue", for: "Bars, restaurants and lounges ready to move beyond Wix or Instagram alone.",
              items: ["One-page site: cover, menu, gallery, bookings and map", "A panel to change texts, photos and menus yourself", "Direct bookings on WhatsApp", "Table QR codes, ready to print", "In your customers' languages"] } },
      { id: "carta-qr", line: "app", price: "", example: "mesa-lista",
        es: { name: "Carta QR con pedidos", for: "Locales con mesas que quieren que el cliente pida y pague sin esperar.",
              items: ["Carta digital con fotos, alérgenos e idiomas", "El cliente pide desde la mesa con el móvil", "Los pedidos llegan al instante a barra y cocina", "Llamar al camarero y pedir la cuenta con un toque", "Panel con ventas del día y mapa de mesas"] },
        pt: { name: "Menu QR com pedidos", for: "Espaços com mesas que querem que o cliente peça sem esperar.",
              items: ["Menu digital com fotos, alergénios e línguas", "O cliente pede da mesa com o telemóvel", "Os pedidos chegam logo ao balcão e à cozinha", "Chamar o empregado e pedir a conta com um toque", "Painel com vendas do dia e mapa de mesas"] },
        en: { name: "QR menu with ordering", for: "Venues with tables that want guests to order without waiting.",
              items: ["Digital menu with photos, allergens and languages", "Guests order from the table on their phone", "Orders reach the bar and kitchen instantly", "Call the waiter or ask for the bill in one tap", "Dashboard with daily sales and a table map"] } },
      { id: "stock", line: "software", price: "", example: "bar-os-lume",
        es: { name: "Control de stock del equipo", for: "Bares que pierden dinero por botellas que faltan o compras a ojo.",
              items: ["Stock por categorías con mínimos y avisos", "Escáner de códigos con la cámara del móvil", "Lista de compras que se arma sola", "Cada empleado entra con su PIN", "Recetario y manual del equipo"] },
        pt: { name: "Controlo de stock da equipa", for: "Bares que perdem dinheiro com garrafas em falta ou compras a olho.",
              items: ["Stock por categorias com mínimos e alertas", "Leitor de códigos com a câmara do telemóvel", "Lista de compras que se faz sozinha", "Cada funcionário entra com o seu PIN", "Receitas e manual da equipa"] },
        en: { name: "Team stock control", for: "Bars losing money on missing bottles or guesswork ordering.",
              items: ["Stock by category with minimums and alerts", "Barcode scanning with the phone camera", "A shopping list that builds itself", "Each staff member logs in with their own PIN", "Recipe book and team manual"] } },
      { id: "imagen", line: "imagen", price: "", example: "lume-campana",
        es: { name: "Fotos y redes", for: "Locales con buena comida y fotos que no le hacen justicia.",
              items: ["Serie de fotos de tu carta con un mismo estilo", "Post y story listos para Instagram", "Banner animado para pantallas o anuncios", "Textos en español, portugués e inglés"] },
        pt: { name: "Fotos e redes", for: "Espaços com boa comida e fotos que não lhe fazem justiça.",
              items: ["Série de fotos do teu menu com o mesmo estilo", "Post e story prontos para o Instagram", "Banner animado para ecrãs ou anúncios", "Textos em português, espanhol e inglês"] },
        en: { name: "Photos and social", for: "Venues with great food and photos that don't do it justice.",
              items: ["A photo series of your menu in one consistent style", "Post and story ready for Instagram", "Animated banner for screens or ads", "Copy in English, Portuguese and Spanish"] } }
    ],

    /* ---------- TESTIMONIOS ----------
       ⚠ Solo frases REALES de clientes, con su permiso.
       Mientras esté vacío, no se muestra nada. Ejemplo:
       { text: "La frase del cliente", name: "Nombre", role: "Dueño de B'Live Lounge Bar", work: "blive" } */
    testimonials: [],

    /* ---------- OBRA ----------
       status:  "entregado" | "boceto" | "muestra" | "fabricando"
       image:   portada (assets/img/xxx.webp). Si no hay, se genera
                una portada abstracta automáticamente.
       gallery: más imágenes que se ven dentro de la ficha (opcional)
       url:     enlace al proyecto en vivo (opcional)
       ⚠ Solo proyectos reales. Los "fabricando" son huecos para
         rellenar con tu próximo trabajo. */
    works: [
      { id: "blive", line: "web", title: "B'Live Lounge Bar", year: "2026",
        status: "entregado", client: "B'Live Lounge Bar · Lisboa",
        url: "https://blive-lounge-bar.bliveloungebar-web.workers.dev",
        image: "assets/img/blive-web-portada.webp",
        gallery: [
          { src: "assets/img/blive-web-portada.webp", alt: "Portada de la web de B'Live en el ordenador" },
          { src: "assets/img/blive-sala.webp", alt: "Sala de B'Live con luces de neón" },
          { src: "assets/img/blive-noche.webp", alt: "Noche en B'Live" },
          { src: "assets/img/blive-cocktail.webp", alt: "Cóctel de autor en B'Live" },
          { src: "assets/img/blive-shisha.webp", alt: "Shisha premium en B'Live" }
        ],
        summary: "Web para un lounge bar de cócteles de autor y shishas premium. Carta digital, QR en las mesas y un panel para que el propio bar edite su contenido.",
        tags: ["Web", "Carta digital", "QR de mesa", "Panel de edición"],
        post: {
          story: "B'Live es un lounge bar de Lisboa: cócteles de autor, shishas premium y una sala de neón pensada para alargar la noche. Venían de una web en Wix. La nueva tenía que estar a la altura del local y dejar que el propio bar cambiara la carta y las fotos sin depender de nadie.",
          built: [
            "Web de una sola página con vídeo de portada, carta, galería, reservas y mapa.",
            "Panel de edición propio: el bar cambia textos, fotos, vídeo y cartas en PDF sin tocar el diseño.",
            "Galería y cartas dinámicas: se añaden, se quitan y se reordenan desde el panel.",
            "QR para las mesas y tarjetas de bienvenida, listos para imprimir.",
            "Reservas directas por WhatsApp.",
            "Manual para el cliente y guía para conectar su propio dominio."
          ],
          changes: [
            { date: "7 sep 2026", text: "Primera versión publicada: web + panel de edición." },
            { date: "7 sep 2026", text: "Galería y carta dinámicas, con vista ampliada de cada imagen antes de cambiarla." },
            { date: "9 sep 2026", text: "Recuperación de contraseña en el panel y correos en portugués." },
            { date: "22 sep 2026", text: "El bar puede cambiar el color de acento de la web desde el panel." },
            { date: "12 oct 2026", text: "Aviso de cookies (RGPD) y mapa que solo carga si el visitante acepta." },
            { date: "20 oct 2026", text: "Portada más limpia, carta antes que galería y los QR antiguos reaprovechados." },
            { date: "21 oct 2026", text: "Sección de reservas con imagen de condiciones, editable desde el panel." }
          ]
        } },
      { id: "shisha-store", line: "web", title: "Shisha Store Amadora", year: "2026",
        status: "entregado", client: "Shisha Store · Venda Nova, Amadora",
        url: "https://shishastoreamadora.pt/",
        image: "assets/img/shisha-portada.webp",
        gallery: [
          { src: "assets/img/shisha-portada.webp", alt: "Portada de la tienda online de Shisha Store con el carrusel de novedades" },
          { src: "assets/img/shisha-catalogo.webp", alt: "Catálogo de shishas con filtros por marca, estilo y tamaño" },
          { src: "assets/img/shisha-essencias.webp", alt: "Sección de esencias con elección de tamaño" },
          { src: "assets/img/shisha-movil.webp", alt: "La tienda en el móvil" },
          { src: "assets/img/shisha-loja.webp", alt: "Página de la tienda física con horario y mapa" }
        ],
        summary: "Tienda online para una tienda de shishas de Amadora: catálogo con filtros, esencias, carrito con pedido por WhatsApp y un panel para que el dueño y su equipo lo gestionen todo.",
        tags: ["Tienda online", "Panel de gestión", "Pedidos por WhatsApp", "Móvil"],
        post: {
          story: "Shisha Store es una tienda física en Venda Nova (Amadora): shishas, esencias, carbón y accesorios, y representante oficial de Adalya en Portugal. Vendían por Instagram y en la tienda. Necesitaban una web donde el cliente viera todo el catálogo, reservara y lo recogiera en la tienda, y que ellos mismos pudieran actualizar sin depender de nadie.",
          built: [
            "Tienda online con su dominio propio: portada con carrusel, categorías, novedades, packs y tienda física con horario y mapa.",
            "Catálogo de 30 shishas con filtros por marca, estilo y tamaño, colores por modelo y favoritos.",
            "Sección de esencias con elección de tamaño y precio «bajo consulta».",
            "Carrito que envía el pedido por WhatsApp, con el total calculado en el servidor y protección anti-spam.",
            "Panel de gestión: productos, pedidos, portada, preguntas frecuentes y datos de la tienda. Acceso del dueño y de su equipo con permisos distintos.",
            "Botón de emergencia para ocultar las esencias de golpe en todas las pantallas abiertas.",
            "Verificación de edad (+18), opiniones de clientes, términos y privacidad, y copias de seguridad semanales automáticas.",
            "Manual para el equipo y aviso automático antes de que caduque el dominio."
          ],
          changes: [
            { date: "7 nov 2026", text: "Primera propuesta de tienda online." },
            { date: "10 nov 2026", text: "Panel de gestión: productos, pedidos, packs y datos de la tienda." },
            { date: "11 nov 2026", text: "Lanzamiento: base de datos real, acceso con contraseña, SEO y páginas legales." },
            { date: "11 nov 2026", text: "Pedidos con nombre y teléfono, colores por shisha y opiniones de clientes." },
            { date: "13 nov 2026", text: "Cabeceras de seguridad y copia de seguridad semanal cifrada." },
            { date: "19 nov 2026", text: "Botón de emergencia para las esencias y la tienda siempre en su última versión." },
            { date: "20 nov 2026", text: "Accesos separados para el dueño y para el equipo." },
            { date: "30 nov 2026", text: "Recuperar y cambiar la contraseña del dueño desde el panel; menú del panel mejorado en el móvil." }
          ]
        } },
      { id: "ribeirada", line: "web", title: "Cervejaria da Ribeirada", year: "2026",
        status: "boceto", client: "Marisquería · Odivelas",
        url: "https://francobrito2010-png.github.io/cervejaria-ribeirada-demo/",
        image: "assets/img/ribeirada-web-portada.webp",
        gallery: [
          { src: "assets/img/ribeirada-web-portada.webp", alt: "Portada de la web de la Ribeirada con el vídeo del marisco" },
          { src: "assets/img/ribeirada-web-carta.webp", alt: "Sección Menu da Ribeirada con la hoja de platos del día" },
          { src: "assets/img/ribeirada-viveiro.webp", alt: "Vivero de marisco de la Ribeirada" },
          { src: "assets/img/ribeirada-web-ordenador.webp", alt: "Boceto de la web en ordenador" },
          { src: "assets/img/ribeirada-web-movil.webp", alt: "Boceto de la web en móvil con la mascota tiburón" },
          { src: "assets/img/ribeirada-carabineiro.webp", alt: "Carabinero" },
          { src: "assets/img/ribeirada-marisco.webp", alt: "Marisco cocido" },
          { src: "assets/img/ribeirada-mascote.webp", alt: "Mascota tiburón de la Ribeirada" }
        ],
        summary: "Propuesta de web para una marisquería de Odivelas con vivero propio desde 2001. Carta por idiomas, reservas con mensaje listo y una mascota tiburón que da la bienvenida.",
        tags: ["Boceto", "Restaurante", "PT · EN · ES", "Reservas"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la casa. Algunos precios están por confirmar.",
          story: "La Cervejaria da Ribeirada es una marisquería de Odivelas que lleva desde 2001 sirviendo marisco vivo de su propio vivero: carabinero, bogavante azul, centolla, buey de mar. Cocina portuguesa de olla y bodega climatizada. Tiene 4,2 estrellas y 1.747 reseñas en Google, pero su web oficial estaba caída: quien la buscaba no encontraba ni la carta ni cómo reservar.",
          built: [
            "Web en portugués, inglés y español, con modo oscuro y claro.",
            "Vídeo de portada: el nombre Ribeirada se sumerge en el mar y aparecen los tiburones del logo.",
            "\"Menú da Ribeirada\": la carta en una sola hoja A4 con zoom, y otra hoja con los platos del día reales.",
            "Fondo marino en acuarela (tiburones, pulpos, cangrejos) a juego con el logo.",
            "\"Histórias da Casa\": 10 vídeos cortos sacados de sus reels, en un visor estilo Instagram.",
            "Una mascota tiburón de peluche que se asoma junto a la carta y saluda en tres idiomas.",
            "Reservas con mensaje listo, reseñas de Google, preguntas frecuentes y mapa."
          ],
          changes: [
            { date: "18 nov 2026", text: "v1 — Primera propuesta: vivero, carta con precios, historia, galería, reseñas y reservas." },
            { date: "18 nov 2026", text: "v1.3 — \"Carta do Mar\" con tiburón blanco, olas y burbujas." },
            { date: "18 nov 2026", text: "v2.0 — Rediseño completo estilo marisquería clásica premium: azul marino, piedra y blanco." },
            { date: "28 nov 2026", text: "v2.3 — Fondo marino en acuarela con efecto de profundidad al hacer scroll." },
            { date: "28 nov 2026", text: "v2.5 — Hoja de \"Pratos do Dia\" con los platos y precios reales de la casa." },
            { date: "28 nov 2026", text: "v2.9 — \"Histórias da Casa\": vídeos cortos de sus reels." },
            { date: "28 nov 2026", text: "v3.0 — Llega la mascota: el tiburón de peluche que da la bienvenida." }
          ]
        } },
      { id: "a-minha-avo", line: "web", title: "A Minha Avó", year: "2026",
        status: "boceto", client: "Restaurante vegano · Lisboa",
        url: "https://francobrito2010-png.github.io/a-minha-avo-demo/",
        image: "assets/img/avo-web-portada.webp",
        gallery: [
          { src: "assets/img/avo-web-portada.webp", alt: "Portada de la web de A Minha Avó en el ordenador, con el bitoque con «ovo»" },
          { src: "assets/img/avo-web-movil.webp", alt: "La web de A Minha Avó en el móvil, con la barra para llamar, llegar y reservar" }
        ],
        summary: "Propuesta de web para un restaurante de comida tradicional portuguesa 100 % vegetal en Lisboa. La carta original de la casa, sus reels, reseñas y reservas, en portugués e inglés.",
        tags: ["Boceto", "Restaurante", "PT · EN", "Reservas"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la casa.",
          story: "A Minha Avó cocina los clásicos portugueses sin animales: bitoque con «ovo», francesinha, croquetes y bolo de bolacha. Empezó en 2022 como takeaway y hoy es un restaurante en el centro de Lisboa, con 4,6 estrellas y 1.127 reseñas en Google y 9,5 en TheFork. Aun así no tenía web: quien la buscaba acababa en un Linktree.",
          built: [
            "Web en portugués e inglés, con el estado «abierto / cerrado» según su horario real.",
            "Carrusel con los clásicos de la casa y sus precios.",
            "La carta original de la Avó en un visor de 9 páginas, o en texto si se prefiere leer.",
            "Galería con filtros (platos, dulces, la casa, el equipo, los «pequenos amigos»).",
            "Sus reels y los de clientes que los etiquetaron, dentro de la web.",
            "Reseñas de Google, prensa, sección de Navidad, preguntas frecuentes y mapa que solo carga si el visitante acepta.",
            "En el móvil, una barra fija para llamar, llegar y reservar."
          ]
        } },
      { id: "vitoria", line: "web", title: "Restaurante Vitória", year: "2026",
        status: "boceto", client: "Restaurante cantonés · Campo Pequeno, Lisboa",
        url: "https://vitoria-restaurante-lisboa.netlify.app/",
        image: "assets/img/vitoria-web-portada.webp",
        gallery: [
          { src: "assets/img/vitoria-web-portada.webp", alt: "Portada de la web del Vitória con el vídeo del wok" },
          { src: "assets/img/vitoria-web-movil.webp", alt: "La web del Vitória en el móvil, con selector de idioma PT, chino e inglés" }
        ],
        summary: "Propuesta de web para un restaurante cantonés estilo Hong Kong en Campo Pequeno. Pato à Pequim, la historia del chef y la carta completa en portugués, chino e inglés.",
        tags: ["Boceto", "Restaurante", "PT · 中文 · EN", "Reservas"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la casa. Algunas fotos y el vídeo de portada son provisionales.",
          story: "El Vitória es una casa cantonesa en Campo Pequeno: pato à Pequim, dim sum al vapor y una cocina con paredes de cristal donde se ve trabajar al chef Zhu Yao. Abrió en octubre de 2025 y tiene 4,5 estrellas en Google. Su nombre es un homenaje a la mujer del chef y al Victoria Peak de Hong Kong.",
          built: [
            "Web en portugués, chino e inglés: el idioma elegido cambia también la carta y se queda guardado.",
            "Vídeo de portada con el wok y el vapor, en calidad distinta para ordenador y móvil.",
            "Sección del plato de la casa, el pato à Pequim, con botón para reservarlo.",
            "Homenaje al chef con su historia en una línea del tiempo.",
            "La carta completa de 74 platos, como en papel, y el menú del día con sus precios.",
            "Reservas con el mismo sistema que usa el restaurante en Google, WhatsApp para grupos, reseñas, Instagram y mapa."
          ]
        } },
      { id: "rikiki", line: "web", title: "RIKIKÍ", year: "2026",
        status: "boceto", client: "Comida de calle venezolana · Saldanha, Lisboa",
        url: "https://rikiki-muestra-fb.netlify.app/",
        image: "assets/img/rikiki-web-portada.webp",
        gallery: [
          { src: "assets/img/rikiki-web-portada.webp", alt: "Portada de la web de RIKIKÍ con la arepa Reina Pepiada" },
          { src: "assets/img/rikiki-web-movil.webp", alt: "La web de RIKIKÍ en el móvil" }
        ],
        summary: "Propuesta de web para un local de arepas y cachapas en Saldanha. Colorida, con música, la carta de arepas en carrusel y el local abierto o cerrado en tiempo real.",
        tags: ["Boceto", "Restaurante", "PT · ES · EN", "Carta"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la casa.",
          story: "RIKIKÍ es un rincón de Venezuela en Saldanha: arepas, cachapas y empanadas hechas al momento, para comer allí, llevar o pedir a domicilio. La web tenía que oler a comida de calle: colores vivos, la arepa más pedida en grande y todo pensado para el móvil.",
          built: [
            "Web en portugués, español e inglés.",
            "«Escoge tu arepa»: carrusel con las arepas de la casa, y otro con las cachapas.",
            "Combos de la casa, la carta completa y su Instagram.",
            "Música de fondo con botón para silenciarla.",
            "Estado «abierto / cerrado» según el horario y cómo llegar."
          ]
        } },
      { id: "w02", line: "web", title: "Tienda dropshipping", year: "2026",
        status: "muestra", url: "", image: "",
        summary: "Tienda online lista para vender producto de dropshipping.",
        tags: ["E-commerce", "Shopify"] },
      { id: "mesa-lista", line: "app", title: "Mesa Lista", year: "2026",
        status: "concepto", client: "Casa Lume · bar ficticio",
        url: "apps/mesa-lista/?mesa=7",
        image: "assets/img/mesa-lista-portada.svg",
        summary: "App de pedidos en mesa por QR: el cliente ve la carta, pide, sigue su pedido en vivo y paga la cuenta dividida. Sin descargar nada.",
        tags: ["App", "QR en la mesa", "PT · ES · EN", "Se instala"],
        post: {
          story: "Casa Lume es un bar inventado para enseñar lo que puedo construirle a un bar real. Cada mesa tiene su QR: al escanearlo se abre la carta de esa mesa, sin registrarse ni descargar nada, y el pedido va directo a la cocina.",
          built: [
            "Carta con fotos, alérgenos y lo más pedido, en portugués, español e inglés.",
            "Pedido con notas (\"sin hielo\", \"sin cilantro\") que llega a la cocina al instante.",
            "Seguimiento en vivo: Recibido → Preparando → Listo → En la mesa.",
            "Botón para llamar al camarero desde la mesa.",
            "Cuenta dividida entre amigos, con propina y pago con MB WAY, tarjeta o Apple/Google Pay (en la demo no se cobra nada).",
            "Se instala en el móvil como una app y sigue funcionando sin conexión.",
            "Conectada en tiempo real con Painel Lume, el software del bar."
          ]
        } },
      { id: "neon-lisboa", line: "juego", title: "Neón Lisboa", year: "2026",
        status: "propio", client: "Juego para móvil",
        url: "juegos/neon-lisboa/",
        image: "assets/img/neon-lisboa-portada.webp",
        gallery: [
          { src: "assets/img/neon-lisboa-portada.webp", alt: "Neón Lisboa: letrero de neón sobre el skyline de Lisboa" },
          { src: "assets/img/neon-lisboa-juego.webp", alt: "Partida de Neón Lisboa en el Bairro Alto" }
        ],
        summary: "Un rompe-bloques de neón por la noche de Lisboa. Cada barrio es un nivel: rompes sus letreros y la ciudad se va encendiendo contigo.",
        tags: ["Juego", "Móvil", "ES · PT · EN"],
        post: {
          story: "Un rompe-bloques de neón por la noche de Lisboa. Cada barrio es un nivel: rompes sus letreros y azulejos, y el barrio se va encendiendo, ventana a ventana, hasta que su nombre brilla en neón.",
          built: [
            "6 barrios: Bairro Alto, Alfama, Chiado, Baixa, Belém y el Puente 25 de Abril.",
            "Ladrillos de neón, azulejos que necesitan dos golpes, oro con premio y metal que no se rompe.",
            "La ciudad se enciende contigo: ventanas, el letrero del barrio y fuegos al terminar.",
            "Poderes: Eléctrico (pala ancha), Pastéis ×3 (tres bolas), Calma, Imán y vida extra.",
            "Cada golpe suena en una escala musical: los combos hacen melodía.",
            "Un dato real de cada barrio al iluminarlo.",
            "Todo dibujado y sonando en el navegador, en español, portugués e inglés."
          ]
        } },
      { id: "cocktail-merge", line: "juego", title: "Cocktail Merge", year: "2026",
        status: "propio", client: "Juego para móvil",
        url: "juegos/cocktail-merge/", cta: "Jugar ahora",
        image: "assets/img/cocktail-merge-juego.webp",
        summary: "Un juego de fusionar frutas dentro de una copa de cóctel. Dos iguales se juntan y crecen, hasta llegar al Cóctel Dorado.",
        tags: ["Juego", "Móvil", "ES · PT · EN"],
        post: {
          story: "Un juego para jugar con una mano, en cualquier momento. Sueltas frutas en una copa de cóctel; cuando dos iguales se tocan, se fusionan en una más grande. Si la copa se llena, se acaba la partida.",
          built: [
            "11 frutas con cara y personalidad, de la cereza al Cóctel Dorado.",
            "Física real: las frutas ruedan, chocan y se apilan.",
            "Monedas, misiones diarias y premio por volver cada día.",
            "4 temas de bar para desbloquear: Lounge, Neón, Tiki y VIP Dorado.",
            "Poderes: explotar una fruta o agitar la copa.",
            "En español, portugués e inglés, con sonidos creados en el navegador.",
            "Se juega con el dedo en el móvil o con ratón y teclado en el ordenador."
          ]
        } },
      { id: "bar-os-lume", line: "software", title: "Casa Lume Bar OS", year: "2026",
        status: "concepto", client: "Casa Lume · bar ficticio",
        url: "software/bar-os-lume/",
        image: "assets/img/bar-os-lume-portada.svg",
        summary: "El sistema interno del bar: stock con escáner, compras, recetario de cócteles, manual del equipo y acceso por PIN para el dueño y cada empleado.",
        tags: ["Software", "Stock", "Escáner", "Equipo con PIN"],
        post: {
          story: "Es la versión de demostración de un sistema que ya funciona cada noche en un bar real de Lisboa, con otro nombre y datos inventados. El dueño entra como administrador y cada empleado con su propio PIN; todo se ve igual en todos los móviles del equipo. Para probarlo: Admin con PIN 123456, o Carlos con 1111.",
          built: [
            "Acceso por persona: administrador y empleados, cada uno con su PIN.",
            "Stock por categorías (gin, whisky, vinos, cervezas…) con mínimos y avisos de lo que falta.",
            "Escáner de códigos de barras con la cámara del móvil para sumar o restar botellas.",
            "Lista de compras que se arma sola con lo que está por debajo del mínimo.",
            "Recetario de cócteles y manual del equipo (apertura, cierre, servicio).",
            "Inventario en PDF listo para imprimir o enviar.",
            "En español, portugués e inglés. En la versión real, todo se sincroniza en vivo entre los móviles."
          ]
        } },
      { id: "painel-lume", line: "software", title: "Painel Lume", year: "2026",
        status: "concepto", client: "Casa Lume · bar ficticio",
        url: "software/painel-lume/",
        image: "assets/img/painel-lume-portada.svg",
        summary: "El panel del bar: ventas del día, mapa de mesas, cocina en vivo y stock. Conectado a la app de las mesas.",
        tags: ["Software", "Panel", "Tiempo real", "Móvil y ordenador"],
        post: {
          story: "La otra mitad de Mesa Lista: lo que ve el bar. Cuando un cliente pide desde su mesa, el ticket aparece en la cocina con un aviso; cuando la cocina lo marca listo, el móvil del cliente se actualiza solo. Los números son de ejemplo.",
          built: [
            "Ventas del día con gráfico por horas, ticket medio y comparación con la semana pasada.",
            "Mapa de la sala: mesas libres, ocupadas, que piden la cuenta o llaman al camarero.",
            "Cocina en columnas (recibido, preparando, listo); los pedidos de la app llegan con aviso sonoro.",
            "Stock con alertas y botón para pedir al proveedor.",
            "Se adapta a móvil, tablet y ordenador, en portugués, español e inglés.",
            "Pruébalo: abre la app de la mesa 7 en otra pestaña, haz un pedido y míralo llegar aquí."
          ]
        } },
      { id: "lume-carta", line: "imagen", title: "Casa Lume · Carta", year: "2026",
        status: "concepto", client: "Casa Lume · bar ficticio",
        image: "assets/img/lume-cocktail-ginja.webp",
        gallery: [
          { src: "assets/img/lume-cocktail-ginja.webp", alt: "Ginja Spritz en copa de cristal tallado, con dos guindas" },
          { src: "assets/img/lume-cocktail-maracuja.webp", alt: "Maracujá Sour con espuma y medio maracuyá" },
          { src: "assets/img/lume-petisco-sardinhas.webp", alt: "Tosta de sardinas a la brasa con pimiento asado" },
          { src: "assets/img/lume-petisco-polvo.webp", alt: "Ensalada de pulpo en cuenco de cerámica azul y blanca" },
          { src: "assets/img/lume-sobremesa-nata.webp", alt: "Dos pastéis de nata con una copa de oporto tawny" },
          { src: "assets/img/lume-barra.webp", alt: "La barra de Casa Lume de noche, con azulejos y botellas iluminadas" },
          { src: "assets/img/lume-terraza-atardecer.webp", alt: "Amigos brindando en la terraza al atardecer, con el puente 25 de Abril al fondo" }
        ],
        summary: "Serie de fotos de producto para la carta de Casa Lume: cócteles, petiscos, postre y el propio local con una misma luz, como hechas por un mismo fotógrafo.",
        tags: ["Imágenes", "Carta", "Producto", "Generadas con IA"],
        post: {
          story: "Un bar necesita fotos que den ganas de pedir. Esta serie se generó con inteligencia artificial y se dirigió como una sesión de fotos real: primero se fijó el estilo (luz, fondo, color, cámara) y después se pidió cada plato dentro de ese estilo, para que toda la carta se vea de la misma casa. Se usan en la app Mesa Lista.",
          built: [
            "Dirección de arte: negro profundo, luz ámbar lateral y un contraluz rojo, como un neón fuera de cuadro.",
            "Escenario común: barra de piedra oscura, detalles de latón y azulejo portugués desenfocado al fondo.",
            "Detalles reales para que no parezcan de plástico: gotas de condensación, sal en escamas, piel crujiente.",
            "Sin textos ni logos, listas para la carta digital, redes y anuncios.",
            "Además del producto, el local: la barra de noche y la terraza al atardecer sobre el Tajo.",
            "Optimizadas para web: cargan rápido sin perder calidad."
          ]
        } },
      { id: "lume-campana", line: "publicidad", title: "Casa Lume · Campaña", year: "2026",
        status: "concepto", client: "Casa Lume · bar ficticio",
        url: "publicidad/casa-lume/",
        image: "assets/img/lume-campana-portada.webp",
        summary: "Campaña de lanzamiento para redes: un post de Instagram, una story animada y un banner en bucle para pantallas y anuncios.",
        tags: ["Publicidad", "Instagram", "Story", "Banner animado"],
        post: {
          story: "Con las fotos de la carta ya hechas, el siguiente paso es venderlas. Cada pieza tiene un trabajo distinto: el post vende un producto con precio, la story empuja una oferta con fecha y hora, y el banner cuenta el ambiente del bar en doce segundos. Todo con la misma luz, la misma letra y el mismo rojo.",
          built: [
            "Post de Instagram 4:5: titular corto, producto a la vista y precio en una pastilla roja.",
            "Story 9:16 animada: el texto entra por partes en la zona oscura de arriba y la acción queda abajo, donde va el pulgar.",
            "Banner 16:9 en bucle de 12 segundos: barra, petiscos y terraza, con textos que entran y salen.",
            "Copys en español, portugués e inglés, pensados para leerse en tres segundos.",
            "Hecho con código, no con vídeo: pesa muy poco y se adapta a cualquier tamaño.",
            "Ábrelo en el móvil: las tres piezas se ven por pestañas."
          ]
        } }
    ],

    /* ---------- COLORES DE LA WEB ----------
       Cada paleta: 4 colores, del más profundo al más claro.
       La web entera (fondos, acentos, fondo vivo) se recolorea
       con la paleta elegida en el carrusel. Añade o quita las
       que quieras: aparecen solas en el carrusel y en el almacén.
       "Taller" es el color original de la casa. */
    themes: [
      { id: "taller",     name: "Taller",     colors: ["#1B1A17", "#3B2A1A", "#C49A5A", "#ECE7DD"], original: true },
      { id: "viola",      name: "Viola",      colors: ["#721E9A", "#C756BD", "#FFC870", "#FFE3B3"] },
      { id: "blush",      name: "Blush",      colors: ["#9D1242", "#C74459", "#FF7C4F", "#FFD08E"] },
      { id: "oceano",     name: "Océano",     colors: ["#0B2A5B", "#1F6FB2", "#5CC4FF", "#CDEEFF"] },
      { id: "neon",       name: "Neón",       colors: ["#3A0CA3", "#C21DC2", "#24D6E8", "#D9FBFF"] },
      { id: "ambar",      name: "Ámbar",      colors: ["#7A3B00", "#C46A12", "#F2A93B", "#FFE2A8"] },
      { id: "pradera",    name: "Pradera",    colors: ["#30B155", "#79CE67", "#C2DD6C", "#FFE3B3"] },
      { id: "cobre",      name: "Cobre",      colors: ["#5A2318", "#A4482B", "#E08A5A", "#F7D4BE"] },
      { id: "medianoche", name: "Medianoche", colors: ["#141E46", "#3B4A9C", "#8C9BE8", "#E3E7FF"] },
      { id: "bosque",     name: "Bosque",     colors: ["#1F3B2C", "#3E7B5A", "#A9C97E", "#EEF3D2"] },
      { id: "coral",      name: "Coral",      colors: ["#B8325A", "#F0645A", "#FFA37A", "#FFE1CF"] },
      { id: "grafito",    name: "Grafito",    colors: ["#2B2D31", "#5B6068", "#A7ADB6", "#ECEEF1"] }
    ]
  };
})();
