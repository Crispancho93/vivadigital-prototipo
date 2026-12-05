/* Tema y copy de cada marca aliada.
   El copy es provisional: cada marca debe validarlo antes de publicar. */
window.BRANDS = {
  logitech: {
    nombre: "Logitech",
    logo: "shared/img/brands/logitech-trim.png",
    bg: "#000000", fg: "#FFFFFF", muted: "#9AA3AD", accent: "#00B8FC", accentInk: "#000000",
    logoFilter: "brightness(0) invert(1)",
    wdth: 100, shape: "circle",
    titular: "Mouse, teclados y diademas Logitech G para tu setup",
    heroe: "diadema-alambrica-logitech-g635-negra",
    orden: ["Mouse", "Diademas", "Teclados", "Pad Mouse", "Cámaras Web", "Micrófonos"],
    promo: {
      titulo: "¿Qué mouse Logitech es para ti?",
      texto: "Cuéntanos qué juegas y cuánto quieres invertir. Te comparamos los modelos G305, G502, G903 y G Pro 2 por WhatsApp.",
      cta: "Pedir asesoría Logitech",
      mensaje: "Hola, quiero asesoría para elegir un producto Logitech."
    }
  },
  msi: {
    nombre: "MSI",
    logo: "shared/img/brands/msi-trim.png",
    bg: "#000000", fg: "#FFFFFF", muted: "#A0A0A0", accent: "#E60012", accentInk: "#FFFFFF",
    logoFilter: "brightness(0) invert(1)",
    wdth: 100, shape: "slant",
    titular: "Tarjetas gráficas y portátiles gamer MSI",
    heroe: "portatil-gamer-msi-cyborg-4060",
    orden: ["Tarjetas Gráficas", "Portátiles"],
    promo: {
      titulo: "Tu próxima RTX, sin adivinar",
      texto: "Dinos tu procesador, tu fuente y tu presupuesto. Te decimos qué tarjeta MSI aprovecha tu equipo.",
      cta: "Cotizar con MSI",
      mensaje: "Hola, quiero cotizar una tarjeta gráfica o portátil MSI."
    }
  },
  redragon: {
    nombre: "Redragon",
    logo: "shared/img/brands/redragon-trim.png",
    bg: "#FFFFFF", fg: "#000000", muted: "#5C6370", accent: "#D7000F", accentInk: "#FFFFFF",
    logoFilter: "none",
    wdth: 100, shape: "none",
    titular: "Teclados mecánicos, mouse y diademas Redragon",
    heroe: "teclado-mecanico-redragon-diti",
    orden: ["Teclados", "Diademas", "Mouse", "Micrófonos", "Pad Mouse"],
    promo: {
      titulo: "Arma tu primer setup gamer",
      texto: "Teclado, mouse y diadema Redragon en un solo pedido. Pídenos un combo armado a tu medida.",
      cta: "Armar combo Redragon",
      mensaje: "Hola, quiero armar un combo de periféricos Redragon."
    }
  },
  corsair: {
    nombre: "Corsair",
    logo: "shared/img/brands/corsair-trim.png",
    bg: "#000000", fg: "#FFFFFF", muted: "#A6A6A6", accent: "#FFDE00", accentInk: "#000000",
    logoFilter: "brightness(0) invert(1)",
    wdth: 100, shape: "square",
    titular: "Refrigeración, fuentes y cases Corsair para tu armado",
    heroe: "refrigeracion-liquida-corsair-h150-rgb-360mm-negra",
    orden: ["Refrigeración", "Fuentes de poder", "Cases", "Diademas", "Memoria RAM"],
    promo: {
      titulo: "¿Cuántos vatios necesitas?",
      texto: "Envíanos la lista de tu PC y te recomendamos la fuente y la refrigeración Corsair adecuadas.",
      cta: "Calcular con Corsair",
      mensaje: "Hola, quiero ayuda para elegir fuente o refrigeración Corsair."
    }
  },
  asus: {
    nombre: "Asus",
    logo: "shared/img/brands/asus-trim.png",
    bg: "#00205B", fg: "#FFFFFF", muted: "#A9B8D6", accent: "#4FD1FF", accentInk: "#00205B",
    logoFilter: "brightness(0) invert(1)",
    wdth: 100, shape: "rounded",
    titular: "Tarjetas gráficas, boards y portátiles Asus",
    heroe: "nvidia-5070ti",
    orden: ["Tarjetas Gráficas", "Portátiles", "Boards", "Monitores"],
    promo: {
      titulo: "Portátil Asus para estudiar o trabajar",
      texto: "Tenemos Vivobook con Ryzen 5 y Ryzen 7. Te ayudamos a escoger según lo que vas a usar.",
      cta: "Elegir mi Asus",
      mensaje: "Hola, quiero ayuda para elegir un producto Asus."
    }
  }
};
/* Producto héroe de la home: espacio patrocinado */
window.HOME_HERO = { slug: "gpu-nvidia-geforce-rtx5060ti-msi-gaming", marca: "msi" };
