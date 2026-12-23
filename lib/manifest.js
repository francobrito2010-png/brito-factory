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
      whatsapp: "351911185716",           // Portugal (+351)
      email: "",                          // ⚠ PON TU EMAIL
      instagram: "https://www.instagram.com/britofactory/"
    },

    /* ---------- LÍNEAS DE PRODUCCIÓN (categorías) ---------- */
    lines: [
      { id: "hosteleria", name: "Bares y restaurantes", hint: "Carta, reservas y fotos que abren el apetito." },
      { id: "tienda",     name: "Tiendas online",       hint: "Tu catálogo en internet y los pedidos en tu WhatsApp." }
    ],

    /* ---------- PAQUETES (sección "Para tu negocio") ----------
       price: ⚠ PON TU PRECIO "desde" en euros, solo el número (ej: 450).
              Si lo dejas vacío (""), se muestra "Precio a medida".
       example: id del proyecto que se abre al pulsar "Ver ejemplo".
       line: qué casilla se marca sola en el formulario de contacto. */
    packages: [
      { id: "entrada", line: "hosteleria", price: "150", fixo: true, link: "/pack-entrada/",
        es: { name: "Pack Entrada", for: "Para quien aún no quiere una web: lo básico para que te encuentren en Google y en el móvil.",
              items: ["Ficha de Google Maps optimizada", "Carta o menú digital con QR", "Botones de cómo llegar, Instagram y WhatsApp", "Un link único para reservas", "Fácil de poner en Google y en tu Instagram"] },
        pt: { name: "Pack Entrada", for: "Para quem ainda não quer um site: o básico para te encontrarem no Google e no telemóvel.",
              items: ["Ficha do Google Maps otimizada", "Carta ou menu digital com QR", "Botões de como chegar, Instagram e WhatsApp", "Um link único para reservas", "Fácil de pôr no Google e no teu Instagram"] },
        en: { name: "Starter Pack", for: "For businesses not ready for a website yet: the basics so people find you on Google and on their phone.",
              items: ["Optimised Google Maps listing", "Digital menu with a QR code", "Directions, Instagram and WhatsApp buttons", "One single link for bookings", "Easy to add to Google and your Instagram"] } },
      { id: "negocio", line: "web", price: "750", fixo: true, promo: "375", example: "blive",
        es: { name: "Web para tu negocio", for: "Bares, restaurantes, peluquerías, talleres, clínicas y negocios de barrio que hoy solo tienen Instagram o una ficha de Google.",
              items: ["Web con tus servicios o carta, fotos, opiniones y mapa", "Panel para cambiar textos y fotos tú mismo", "Reservas y contacto por WhatsApp con un toque", "Preparada para aparecer en Google", "En los idiomas de tus clientes"] },
        pt: { name: "Site para o teu negócio", for: "Bares, restaurantes, cabeleireiros, oficinas, clínicas e negócios de bairro que hoje só têm Instagram ou uma ficha no Google.",
              items: ["Site com os teus serviços ou menu, fotos, opiniões e mapa", "Painel para mudares textos e fotos tu mesmo", "Reservas e contacto por WhatsApp com um toque", "Preparado para aparecer no Google", "Nas línguas dos teus clientes"] },
        en: { name: "A website for your business", for: "Bars, restaurants, salons, garages, clinics and neighbourhood businesses that only have Instagram or a Google listing today.",
              items: ["Site with your services or menu, photos, reviews and map", "A panel to change texts and photos yourself", "Bookings and contact on WhatsApp in one tap", "Ready to show up on Google", "In your customers' languages"] } },
      { id: "tienda", line: "tienda", price: "", example: "shisha-store",
        es: { name: "Tienda online", for: "Tiendas que quieren vender por internet. El precio depende de los productos y de lo que necesites.",
              items: ["Catálogo con fotos, precios, categorías y filtros", "Carrito que te manda el pedido por WhatsApp", "Panel para subir productos y ver pedidos tú mismo", "Con tu propio dominio (tunegocio.pt)", "Perfecta en el móvil"] },
        pt: { name: "Loja online", for: "Lojas que querem vender pela internet. O preço depende dos produtos e do que precisares.",
              items: ["Catálogo com fotos, preços, categorias e filtros", "Carrinho que te envia a encomenda por WhatsApp", "Painel para pores produtos e veres encomendas tu mesmo", "Com o teu próprio domínio (oteunegocio.pt)", "Perfeita no telemóvel"] },
        en: { name: "Online shop", for: "Shops that want to sell online. The price depends on your products and what you need.",
              items: ["Catalogue with photos, prices, categories and filters", "Cart that sends you the order on WhatsApp", "A panel to add products and see orders yourself", "On your own domain (yourbusiness.pt)", "Perfect on mobile"] } }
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
    /* El carrusel de Trabajos enseña como mucho estas webs, en este orden (así el scroll no se alarga
       al añadir clientes). Todas salen siempre en «Ver todos los trabajos». */
    carrusel: { max: 11, primero: ["blive", "shisha-store", "albor", "bruma", "ritmo", "volea", "bikefactory", "nuvola", "cork", "a-minha-avo", "rikiki"] },
    works: [
      { id: "blive", line: "hosteleria", title: "B'Live Lounge Bar", year: "2026",
        did: ["Carta digital","QR de mesa","Panel de edición"],
        status: "entregado", client: "B'Live Lounge Bar · Lisboa",
        url: "https://blive-lounge-bar.bliveloungebar-web.workers.dev",
        image: "assets/img/blive-web-portada.webp",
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
      { id: "shisha-store", line: "tienda", title: "Shisha Store Amadora", year: "2026",
        did: ["Tienda online","Pedidos por WhatsApp","Panel de gestión"],
        status: "entregado", client: "Shisha Store · Venda Nova, Amadora",
        url: "https://shishastoreamadora.pt/",
        image: "assets/img/shisha-portada.webp",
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
      { id: "bikefactory", line: "tienda", title: "Bike Factory", year: "2026",
        did: ["Catálogo de 71 bicicletas", "Comparador", "Ficha técnica en iconos"],
        status: "concepto", client: "Demo propia · tienda de bicicletas multimarca",
        url: "https://francobrito2010-png.github.io/p1212/",
        image: "assets/img/bikefactory-web-portada.webp",
        summary: "Mi demo de web para tiendas de bicicletas: 71 bicicletas de 7 marcas, comparador, «encuentra la tuya», test-ride, taller, galería y fichas técnicas con iconos.",
        tags: ["Demo propia", "Tienda de bicicletas", "Catálogo", "Comparador"],
        post: {
          note: "Demo 100 % propia: tienda ficticia, creada para enseñar a tiendas de bicicletas lo que puedo hacer.",
          story: "Bike Factory es una tienda de bicicletas inventada para mostrar mi trabajo. La página principal sigue el camino de una compra, como un libro: elegir el tipo de bici, ver modelos, comparar, ofertas, opiniones y reservar la prueba.",
          built: [
            "Portada en 3D con la bici que se monta al hacer scroll y un relieve rojo animado de fondo.",
            "Catálogo de 71 bicicletas (Specialized, Scott, Cannondale, KTM, BH, Merida y Bulls), de 149 € a 12 299 €.",
            "Comparador de hasta 4 bicicletas con gráficos radar y «encuentra la mía» en 7 preguntas.",
            "Fichas técnicas con iconos y la ficha completa desplegable.",
            "Galería de ciclismo en acción con visor a pantalla completa.",
            "Test-ride, taller, consejos, blog y WhatsApp; rápida en el móvil."
          ]
        } },
      { id: "ritmo", line: "tienda", title: "Ritmo Factory", year: "2026",
        did: ["Cuatro colores en movimiento", "Zapatilla por dentro", "ES · PT"],
        status: "concepto", client: "Demo propia · zapatillas de running",
        url: "https://francobrito2010-png.github.io/ritmo-factory-demo/",
        image: "assets/img/ritmo-web-portada.webp",
        summary: "Mi demo de web para lanzar un producto: una zapatilla de running que cambia de color, se abre por capas y se compra en la misma página.",
        tags: ["Demo propia", "Producto", "Tienda", "Dos idiomas"],
        post: {
          note: "Demo 100 % propia: marca ficticia. El nombre, el precio y las medidas son inventados, las fotos están generadas y el pago es simulado.",
          story: "Ritmo Factory es una marca de zapatillas inventada para mostrar mi trabajo. Hay un solo producto y toda la web lo ilumina: se mira, se entiende por dentro y se compra sin salir de la página.",
          built: [
            "Portada oscura con las medidas dibujadas sobre la zapatilla.",
            "Cuatro colores: al elegir uno, la zapatilla sale corriendo y cambia la luz de toda la web.",
            "La zapatilla se abre en cinco capas al bajar por la página.",
            "Una lupa para ver de cerca la malla, la espuma, la placa y la suela.",
            "Una calculadora de ritmo con tu tiempo en 5 km, 10 km, media y maratón.",
            "Compra de ejemplo con talla, bolsa y pago; al final recibes tu dorsal."
          ]
        } },
      { id: "albor", line: "inmobiliaria", title: "Albor Factory", year: "2026",
        did: ["Buscador de casas", "Visita 3D", "ES · PT · EN"],
        status: "concepto", client: "Demo propia · inmobiliaria",
        url: "https://francobrito2010-png.github.io/albor-demo/",
        image: "assets/img/albor-web-portada.webp",
        summary: "Mi demo de web para inmobiliarias: buscas por zona, tipo y precio, ves cada casa por dentro, calculas la cuota y entras en una visita 3D.",
        tags: ["Demo propia", "Inmobiliaria", "Visita 3D", "Tres idiomas"],
        post: {
          note: "Demo 100 % propia: inmobiliaria inventada. Las casas y los precios son ejemplos y las fotos y la asesora están generadas con IA. La visita 3D es «Residence», de Gezin Studio (CC BY 4.0), puesta como ejemplo: en tu web irían las de tus casas.",
          story: "Albor Factory es una inmobiliaria inventada para mostrar mi trabajo. La web lleva de la mano a quien busca casa: encuentra, mira por dentro, hace números y pide la visita sin salir de la página.",
          built: [
            "Buscador por zona, tipo de casa y precio, con casas guardadas.",
            "Una página para cada casa, con fotos por dentro, datos y cuota aproximada.",
            "Visita 3D integrada que se abre con un toque desde cualquier página.",
            "Calculadora de cuota con entrada, años e interés.",
            "Apartado para quien quiere vender y formulario para pedir visita.",
            "En español, portugués e inglés, pensada también para el móvil."
          ]
        } },
      { id: "bruma", line: "deporte", title: "Bruma Factory", year: "2026",
        did: ["18 hoyos a escala", "Caddie que aconseja", "Tarjeta de golpes"],
        status: "concepto", client: "Demo propia · campo de golf",
        url: "https://francobrito2010-png.github.io/bruma-golf/",
        image: "assets/img/bruma-web-portada.webp",
        summary: "Mi demo de web para campos de golf: ves qué hoyos te faltan, mueves la bola por el campo y un caddie te dice qué palo jugar.",
        tags: ["Demo propia", "Golf", "Mapa interactivo", "Clubes"],
        post: {
          note: "Demo 100 % propia: campo inventado. Las fotos están generadas y las distancias y porcentajes del caddie son estimaciones.",
          story: "Bruma Factory es un campo de golf inventado para mostrar mi trabajo. La web acompaña a quien juega: enseña los hoyos que faltan, recomienda el palo de cada golpe y explica las reglas sin palabras raras.",
          built: [
            "Portada con la maqueta de un hoyo flotando delante del nombre.",
            "Mapa aéreo con los 18 hoyos y tarjeta de golpes que se guarda en el teléfono.",
            "Vista de cada hoyo a escala: arrastras la bola y cambia la distancia a la bandera.",
            "Un caddie que recomienda palo según tu nivel, el viento y el sitio donde está la bola.",
            "Guía de palos con los metros calculados para cada jugador.",
            "Qué hacer si la bola cae al agua, a la arena o se pierde, según las reglas oficiales."
          ]
        } },
      { id: "volea", line: "deporte", title: "Volea Factory", year: "2026",
        did: ["Reserva en tres toques", "Pistas de cerca", "ES · PT"],
        status: "concepto", client: "Demo propia · club de tenis y pádel",
        url: "https://francobrito2010-png.github.io/volea-demo/",
        image: "assets/img/volea-web-portada.webp",
        summary: "Mi demo de web para clubes de tenis y pádel: eliges deporte, día y hora, ves qué pistas quedan libres y reservas en tres toques.",
        tags: ["Demo propia", "Tenis y pádel", "Reservas", "Dos idiomas"],
        post: {
          note: "Demo 100 % propia: club ficticio. Los nombres, horarios y precios son inventados, las fotos están generadas y la reserva es simulada.",
          story: "Volea Factory es un club de tenis y pádel inventado para mostrar mi trabajo. La web va directa a lo que busca quien quiere jugar: qué pista hay libre, a qué hora y cuánto cuesta.",
          built: [
            "Portada con la próxima pista libre, para tenis o para pádel.",
            "Reserva de ejemplo en tres toques: deporte, día y hora, con las pistas libres marcadas con puntos.",
            "Un móvil que muestra tu partido y se confirma manteniendo pulsada la pelota.",
            "Las pistas vistas de cerca con una lupa que explica las medidas de cada zona.",
            "Clases con sus entrenadores, precios claros y preguntas frecuentes.",
            "En español y portugués, sin cookies y pensada también para el móvil."
          ]
        } },
      { id: "sushifactory", line: "hosteleria", title: "Sushi Factory", year: "2026",
        did: ["Vídeo de portada", "Carta con fotos", "Fondo en dos colores"],
        status: "boceto", client: "Demo propia · restaurante de sushi",
        url: "https://francobrito2010-png.github.io/sushi-factory-demo/",
        image: "assets/img/sushifactory-web-portada.webp",
        summary: "Mi demo de web para restaurantes de sushi: vídeo de portada, un fondo ilustrado que cambia de azul a rojo, carta con fotos y precios, carruseles automáticos y reservas por WhatsApp.",
        tags: ["Demo propia", "Restaurante", "Sushi", "Carta con fotos"],
        post: {
          note: "Demo 100 % propia: restaurante ficticio, creado para enseñar a restaurantes lo que puedo hacer. Los platos, precios y opiniones son de ejemplo.",
          story: "Sushi Factory es un restaurante de sushi de Lisboa inventado para mostrar mi trabajo. La web abre con un vídeo, deja ver un fondo ilustrado de carpas doradas y sigue con la carta, la bodega de sake, el chef y las reservas.",
          built: [
            "Vídeo de portada a pantalla completa y, al bajar, un fondo ilustrado que se mueve con el scroll y se puede cambiar de azul a rojo con un botón.",
            "Tipografía de pincel japonés en los títulos y un logo con sello rojo hecho a medida.",
            "Carrusel de platos y de opiniones que avanzan solos.",
            "Carta con fotos, descripción y precio por categorías, y una página con la carta completa de 56 platos para hacer scroll.",
            "Bodega de sake y whisky japonés, bebidas japonesas y la tarjeta del chef.",
            "Reservas y pedidos por WhatsApp, mapa de Lisboa y menú lateral; pensada primero para el móvil."
          ]
        } },
      { id: "mandala", line: "tienda", title: "Móveis Mandala", year: "2026",
        did: ["Catálogo de camas","Calculadora de pared","Visitas por WhatsApp"],
        status: "boceto", client: "Tienda de muebles · Odivelas",
        url: "https://francobrito2010-png.github.io/moveis-mandala-demo/",
        image: "assets/img/mandala-web-portada.webp",
        summary: "Propuesta de web para una tienda de muebles de Odivelas especializada en camas abatibles. Cada cama se ve de día y de noche, con una calculadora que dice qué modelo cabe en tu pared.",
        tags: ["Boceto", "Tienda", "Catálogo", "Calculadora"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la tienda.",
          story: "Móveis Mandala es una tienda de muebles de Odivelas, junto al metro, especializada en camas abatibles: camas que se recogen en la pared y de día son un mueble. También venden sofás cama, dormitorios, armarios y colchones. Una cama abatible cuesta entenderla en una foto, así que la web tenía que enseñar cómo funciona y ayudar a elegir el modelo que cabe en cada casa.",
          built: [
            "Portada con un interruptor Día / Noche: el mismo modelo, cerrado como mueble y abierto como cama.",
            "Colección con filtros (matrimonio, individual, vertical, horizontal); al pasar el ratón o tocar, cada cama se abre.",
            "\"¿Qué cama cabe en tu pared?\": metes el ancho de la pared y el alto del techo y te muestra los modelos que caben.",
            "\"Cómo funciona\" en tres pasos, con la misma habitación a las 08:00 y a las 23:00.",
            "Reels de instalaciones reales y una galería de casas de clientes.",
            "Presupuesto y visitas a la tienda por WhatsApp, con la opción de mandar una foto de la pared.",
            "Tienda con dirección y horario, preguntas frecuentes y mapa que solo se carga si el cliente lo acepta."
          ],
          changes: [
            { date: "14 nov 2026", text: "v1 — Primera propuesta: colección, cómo funciona, reels, galería, tienda y presupuesto." },
            { date: "15 nov 2026", text: "v1.1 — Menú con panel de información por sección y repaso de textos en el móvil." },
            { date: "5 dic 2026", text: "v1.2 — Bloque de contacto en el rojo de la marca y vista previa del enlace en WhatsApp." }
          ]
        } },
      { id: "ribeirada", oculto: true, line: "hosteleria", title: "Cervejaria da Ribeirada", year: "2026",
        did: ["Carta con precios","Reservas","PT · EN · ES"],
        status: "boceto", client: "Marisquería · Odivelas",
        url: "https://francobrito2010-png.github.io/cervejaria-ribeirada-demo/",
        image: "assets/img/ribeirada-web-portada.webp",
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
      { id: "a-minha-avo", line: "hosteleria", title: "A Minha Avó", year: "2026",
        did: ["Carta en carrusel","Reservas","PT · EN"],
        status: "boceto", client: "Restaurante vegano · Lisboa",
        url: "https://francobrito2010-png.github.io/a-minha-avo-demo/",
        image: "assets/img/avo-web-portada.webp",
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
      { id: "vitoria", line: "hosteleria", title: "Restaurante Vitória", year: "2026",
        did: ["Carta de 74 platos","Menú del día","PT · 中文 · EN"],
        status: "boceto", client: "Restaurante cantonés · Campo Pequeno, Lisboa",
        url: "https://vitoria-restaurante-lisboa.netlify.app/",
        image: "assets/img/vitoria-web-portada.webp",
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
      { id: "rikiki", line: "hosteleria", title: "RIKIKÍ", year: "2026",
        did: ["Carta en carrusel","Abierto / cerrado en vivo","PT · ES · EN"],
        status: "boceto", client: "Comida de calle venezolana · Saldanha, Lisboa",
        url: "https://rikiki-muestra-fb.netlify.app/",
        image: "assets/img/rikiki-web-portada.webp",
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
          ]      } },
      { id: "borala", line: "hosteleria", title: "Boralá Tapas & Petiscos", year: "2026",
        did: ["Carta como menú impreso","Reels dentro de la web","PT · EN · ES"],
        status: "boceto", client: "Tapas y petiscos · Aguçadoura, Póvoa de Varzim",
        url: "https://francobrito2010-png.github.io/p1216b/",
        image: "assets/img/borala-web-portada.webp",
        summary: "Propuesta de primera web para una casa de tapas junto al Camino de Santiago. Con la pareja en portada, su carta como un menú impreso, sus reels dentro de la web y reservas en dos toques.",
        tags: ["Boceto", "Restaurante", "PT · EN · ES", "Reservas"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la casa.",
          story: "Rafaela cocina y Hélder, «el Bora», habla: así llevan desde 2024 una casa de tapas en Aguçadoura donde paran los peregrinos del Camino. No tenían web. Esta tenía que ser como ellos: cálida, elegante y con su gracia.",
          built: [
            "Web en portugués, inglés y español, con el estado «abierto / cerrado».",
            "La carta en una sola hoja, como un menú impreso, que se amplía al tocarla.",
            "Un mini Instagram con seis reels suyos, con sonido y sin salir de la web.",
            "La historia de la pareja, su cartel de la calle y el menú de Navidad.",
            "Una sección para peregrinos y reseñas reales del Camino.",
            "Barra fija para llamar, reservar y ver cómo llegar."
          ]
        } },
      { id: "kokko", line: "hosteleria", title: "KOKKO", year: "2026",
        did: ["Carta como menú impreso","Reels dentro de la web","PT · EN"],
        status: "boceto", client: "Restaurante pan-asiático · Vila do Conde",
        url: "https://francobrito2010-png.github.io/p1216k/",
        image: "assets/img/kokko-web-portada.webp",
        summary: "Propuesta de web para un pan-asiático de Vila do Conde escondido tras una puerta secreta. Negro, dorado y rojo vino, con su carta real en PT y EN, sus reels dentro de la web y reservas en UMAI.",
        tags: ["Boceto", "Restaurante", "PT · EN", "Reservas"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la casa.",
          story: "KOKKO es un restaurante pan-asiático en Árvore, inspirado en los clubes clandestinos del Shanghái de los años 30 y en la leyenda de una mujer llamada Kokko. Su web actual eran dos botones. La nueva tenía que sentirse como entrar al local: oscura, cinematográfica y con sus propias fotos.",
          built: [
            "Portada con vídeo de la sala y una puerta que se abre al entrar.",
            "Su carta oficial en portugués e inglés, en hojas que se pasan con el dedo y se amplían al tocarlas.",
            "Un mini Instagram con seis reels suyos, con sonido y sin salir de la web.",
            "La leyenda de Kokko, galería, reseñas reales y tarjeta regalo.",
            "Barra fija para llamar, reservar en UMAI y ver cómo llegar.",
            "Horario con el estado «abierto ahora», mapa y menú a pantalla completa."
          ]
        } },
      { id: "cork", line: "hosteleria", title: "Cork Kitchen", year: "2026",
        did: ["Carta como menú impreso","Reels del chef dentro de la web","PT · ES · EN"],
        status: "boceto", client: "Cocina portuguesa contemporánea · Baixa, Lisboa",
        url: "https://francobrito2010-png.github.io/p1216c/",
        image: "assets/img/cork-web-portada.webp",
        summary: "Propuesta de primera web profesional para un restaurante de chef en la Baixa. Vino, crema y cobre, con la carta como un menú impreso, el chef contando su historia en sus reels y reservas en TheFork.",
        tags: ["Boceto", "Restaurante", "PT · ES · EN", "Reservas"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la casa.",
          story: "Cork Kitchen es el restaurante del chef João Lima en la Rua da Vitória: cocina portuguesa con acento brasileño bajo un techo de corcho. Solo tenían un Google Sites gratuito. La web tenía que parecerse a la sala: oscura, cálida y elegante, y en los tres idiomas de la Baixa.",
          built: [
            "Web en portugués, español e inglés, con el estado «abierto / cerrado».",
            "La carta entera en una sola hoja, como un menú impreso, en los tres idiomas.",
            "Un mini Instagram con seis reels del chef, con sonido y deslizando.",
            "La historia del chef contada con sus propias palabras.",
            "Galería, reseñas reales y mapa sin cookies.",
            "Barra fija para llamar, reservar en TheFork y ver cómo llegar."
          ]
        } },
      { id: "nuvola", line: "hosteleria", title: "Nuvola Pizzaria", year: "2026",
        did: ["Carta como menú impreso","Reels dentro de la web","PT · EN"],
        status: "boceto", client: "Pizza napolitana y vino · Campo de Ourique, Lisboa",
        url: "https://francobrito2010-png.github.io/p1216n/",
        image: "assets/img/nuvola-web-portada.webp",
        summary: "Propuesta de primera web para una pizzería napolitana de Campo de Ourique. Verde petróleo, crema y cobre, con toldo de trattoria, azulejo mayólica y pizzas como sellos de correos, sus reels dentro de la web y reservas en UMAI.",
        tags: ["Boceto", "Restaurante", "PT · EN", "Reservas"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la casa.",
          story: "Nuvola la abrieron tres amigos que se conocieron en el gimnasio: masa con semillas, 48 horas de fermentación, horno de cobre a la vista y vino. Tenían marca, carta y fotos preciosas, pero ninguna web. La nueva sale entera de lo que ya era suyo.",
          built: [
            "Portada con el pizzaiolo en vídeo, toldo de rayas y su logo en grande.",
            "Su carta oficial en una sola hoja, en portugués e inglés, que se amplía al tocarla.",
            "Un mini Instagram con seis reels de la casa, con sonido y deslizando.",
            "La historia de los socios, galería y reseñas reales.",
            "Barra fija para llamar, reservar en UMAI y ver cómo llegar.",
            "Horario con el estado «abierto ahora», mapa y menú a pantalla completa."
          ]
        } },
      { id: "taberna", line: "hosteleria", title: "A Taberna do Mar", year: "2026",
        did: ["Carta como menú impreso","Reels dentro de la web","PT · EN"],
        status: "boceto", client: "Taberna de pescado · Graça, Lisboa",
        url: "https://francobrito2010-png.github.io/p1216/",
        image: "assets/img/taberna-web-portada.webp",
        summary: "Propuesta de web para una taberna de la Graça que cruza el mar portugués con la técnica japonesa. Sobria, con la carta como un menú impreso, sus reels dentro de la web y reservas en TheFork.",
        tags: ["Boceto", "Restaurante", "PT · EN", "Reservas"],
        post: {
          note: "Propuesta no oficial, hecha para presentar a la casa.",
          story: "A Taberna do Mar es un local de 37 m² en la Graça, abierto en 2018 por Filipe Rodrigues y Hugo Gouveia: producto portugués, técnica japonesa y un nigiri de sardina asada como plato de la casa. La web tenía que ser tan cuidada como sus platos: sobria, elegante y en dos idiomas.",
          built: [
            "Web en portugués e inglés, con el estado «abierto / cerrado».",
            "La carta en una sola hoja, como un menú impreso, que se amplía al tocarla.",
            "Un mini Instagram con sus reels, que se ven sin salir de la web.",
            "Galería, historia de los dos socios y reseñas reales.",
            "Barra fija para llamar, reservar en TheFork y ver cómo llegar.",
            "Horario y mapa que solo carga si el visitante lo toca."
          ]
        } },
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
  // Trabajos con oculto: true no se muestran (se guardan para volver a ponerlos)
  window.__BRAND__.works = window.__BRAND__.works.filter(w => !w.oculto);
})();
