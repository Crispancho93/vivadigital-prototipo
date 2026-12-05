/* Prototipo 6 · "El estándar de la categoría"
   La tienda gamer convencional (menú por departamento, banner de oferta, categorías con foto, cuadrícula),
   ejecutada con acabado de tienda oficial. Datos reales de shared/data.js; carrito simulado de shared/cart.js. */
(() => {
  "use strict";
  const V = window.VIVA, BR = window.BRANDS || {};
  const SHARED = "shared/";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nf = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
  const money = n => nf.format(n);
  const fold = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);
  const WA = V.whatsapp;
  const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  // el visor de artefactos puede bloquear history: nunca dejar que eso rompa la página
  const safeHistory = (url) => { try { history.replaceState(null, "", url); } catch { /* sin history */ } };

  /* ---------- iconos (un solo trazo, 2 px) ---------- */
  const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    search: I('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    chat: I('<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20z"/>'),
    arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
    filter: I('<path d="M4 6h16M7 12h10M10 18h4"/>'),
    home: I('<path d="M4 11.5 12 5l8 6.5V20h-5v-5h-6v5H4z"/>'),
    lines: I('<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="1.6" fill="currentColor"/><circle cx="14" cy="12" r="1.6" fill="currentColor"/><circle cx="10" cy="17" r="1.6" fill="currentColor"/>'),
    pin: I('<path d="M12 21s-6.5-6.1-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    shield: I('<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/><path d="m9 12 2 2 4-4"/>'),
    truck: I('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>'),
    wrench: I('<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17v3h3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.6-.6-.6-2.6z"/>'),
  };

  /* ---------- departamentos (mismos datos que P5; aquí se presentan como menú clásico) ---------- */
  const LINES = [
    { id: "c", letra: "C", nombre: "Componentes", nota: "En el orden en que se arma un PC",
      cats: ["tarjetas-graficas", "procesadores", "boards", "memoria-ram", "almacenamiento", "fuentes-de-poder", "refrigeracion", "cases"] },
    { id: "p", letra: "P", nombre: "Periféricos", nota: "Todo lo que tocas, oyes y usas para transmitir",
      cats: ["mouse", "teclados", "diademas", "microfonos", "camaras-web", "parlantes", "pad-mouse", "capturadoras", "simulacion"] },
    { id: "e", letra: "E", nombre: "Equipos", nota: "Listos para conectar y jugar",
      cats: ["pcs", "portatiles", "monitores", "combos", "sillas-gamer"] },
  ];
  const CAT_NAME = { "tarjetas-graficas": "Tarjetas gráficas", procesadores: "Procesadores", boards: "Boards", "memoria-ram": "Memoria RAM",
    almacenamiento: "Almacenamiento", "fuentes-de-poder": "Fuentes de poder", refrigeracion: "Refrigeración", cases: "Cases",
    mouse: "Mouse", teclados: "Teclados", diademas: "Diademas", microfonos: "Micrófonos", "camaras-web": "Cámaras web", parlantes: "Parlantes",
    "pad-mouse": "Pad mouse", capturadoras: "Capturadoras", simulacion: "Simulación", pcs: "PCs completos", portatiles: "Portátiles",
    monitores: "Monitores", combos: "Combos", "sillas-gamer": "Sillas gamer" };
  const LINE_OF = {};
  LINES.forEach(l => l.cats.forEach(c => { LINE_OF[c] = l; }));
  const PARTNERS = ["logitech", "msi", "redragon", "corsair", "asus"];

  /* ---------- capa editorial sobre los datos ---------- */
  const fixName = s => String(s || "")
    .replace(/[®™]/g, "").replace(/\bREGRADON\b/gi, "Redragon").replace(/\bmonitor samsung\b/i, "Monitor Samsung")
    .replace(/\s+\/\s+/g, " · ").replace(/\s{2,}/g, " ").trim();
  const PRODUCTS = V.products.map((p, i) => {
    const nombre = fixName(p.nombre);
    // marca corregida cuando el nombre la contradice (p. ej. monitores Samsung cargados como Asus o LG)
    const marca = /samsung/i.test(p.nombre) ? "Samsung" : p.marca;
    const specs = (p.specs || [])
      .map(([k, v]) => [String(k).replace(/\s*-\s*$/, "").trim(), String(v).replace(/\s*-\s*$/, "").trim()])
      .filter(([k, v]) => k && v && v !== "-" && k.length <= 34 && v.length <= 90 && !/especificaciones/i.test(k));
    // precio con las cifras repetidas por el scrape (p. ej. 790000790000 → 790000)
    let precio = p.precio;
    const ds = String(precio || "");
    if (precio > 50e6 && ds.length % 2 === 0 && ds.slice(0, ds.length / 2) === ds.slice(ds.length / 2)) precio = +ds.slice(0, ds.length / 2);
    // se corrige en memoria el objeto original para que el carrito compartido vea lo mismo (los datos en disco no cambian)
    Object.assign(p, { nombre, precio });
    return { ...p, i, nombre, marca, precio, line: LINE_OF[p.categoriaSlug] || LINES[1], specsLimpias: specs.slice(0, 10),
      search: fold(`${nombre} ${marca} ${p.categoria} ${CAT_NAME[p.categoriaSlug] || ""}`) };
  });
  const BY = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));
  const inCat = slug => PRODUCTS.filter(p => p.categoriaSlug === slug);
  const inLine = l => PRODUCTS.filter(p => p.line === l);
  const ofBrand = b => PRODUCTS.filter(p => (p.marcas || []).includes(b) && p.marca !== "Samsung");

  /* ---------- piezas ---------- */
  // Un solo patrón de imagen (el publicador lo reescribe a un archivo por foto).
  const imgTag = (path, alt, sizes, eager) => `<img src="${SHARED}${path}-480.webp" srcset="${SHARED}${path}-480.webp 480w, ${SHARED}${path}-960.webp 960w" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const priceHtml = (p, cls = "") => p.precio
    ? `<span class="price ${cls}"><span class="sr-only">Precio: </span>${money(p.precio)}</span>`
    : `<span class="price is-order ${cls}">Bajo pedido</span>`;
  const waProduct = p => waLink(p.precio
    ? `Hola, quiero hacer un pedido del producto: ${p.nombre} (${money(p.precio)}) ${p.url}`
    : `Hola, quiero cotizar este producto bajo pedido: ${p.nombre} ${p.url}`);
  const productUrl = p => `producto.html?p=${encodeURIComponent(p.slug)}`;
  Object.assign(ICON, {
    chev: I('<path d="m6 9 6 6 6-6"/>'),
    left: I('<path d="m15 6-6 6 6 6"/>'),
    right: I('<path d="m9 6 6 6-6 6"/>'),
    grid: I('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
    gift: I('<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13"/><path d="M12 7c-1.5-3-5-3-5-1s3 1 5 1zm0 0c1.5-3 5-3 5-1s-3 1-5 1z"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7c-1.5 0-2.9-.4-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.4-.3z"/></svg>',
    minus: I('<path d="M5 12h14"/>'),
  });
  const nProd = n => `${n} ${n === 1 ? "producto" : "productos"}`;
  const catImg = c => (inCat(c).find(p => p.precio) || inCat(c)[0])?.imgs[0];
  const deptOf = id => LINES.find(l => l.id === id);
  const waAdvice = waLink("Hola, quiero asesoría para mi compra en Viva Digital.");

  /* ---------- tarjeta de producto (la de toda tienda, bien hecha) ---------- */
  function card(p) {
    const tag = p.promo ? `<span class="tag tag-gift">${ICON.gift}Incluye obsequio</span>`
      : p.stock && p.stock <= 2 ? `<span class="tag">${p.stock === 1 ? "Última unidad" : "Últimas unidades"}</span>` : "";
    return `
      <article class="card">
        <a class="card-media" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">${p.imgs[0] ? imgTag(p.imgs[0], "", "(min-width: 1200px) 22vw, (min-width: 700px) 30vw, 50vw") : ""}${tag}</a>
        <div class="card-body">
          <h3 class="card-name"><a href="${productUrl(p)}">${esc(p.nombre)}</a></h3>
          <p class="card-meta">${esc(p.marca)}</p>
          <div class="card-buy">
            ${priceHtml(p)}
            ${p.precio
              ? `<button class="btn btn-primary btn-sm" type="button" data-cart-add="${esc(p.slug)}">${window.Cart?.icon || ""}<span>Agregar al carrito</span></button>`
              : `<a class="btn btn-outline btn-sm" href="${waProduct(p)}" target="_blank" rel="noopener">${ICON.chat}<span>Cotizar</span></a>`}
          </div>
        </div>
      </article>`;
  }

  /* ---------- menú por departamento: nunca las 22 categorías juntas ---------- */
  function deptPanel(l) {
    const pick = inLine(l).find(p => p.precio && p.promo) || inLine(l).find(p => p.precio);
    return `
      <div class="mega-cats">
        ${l.cats.map(c => `<a class="mega-cat" href="catalogo.html?linea=${l.id}&amp;cat=${c}">
          <span class="mega-img">${catImg(c) ? imgTag(catImg(c), "", "72px") : ""}</span>
          <span>${CAT_NAME[c]}<small>${nProd(inCat(c).length)}</small></span></a>`).join("")}
      </div>
      <div class="mega-side">
        <a class="mega-all" href="catalogo.html?linea=${l.id}">Ver todo ${l.nombre} ${ICON.right}</a>
        ${pick ? `<a class="mega-pick" href="${productUrl(pick)}"><span class="mega-pick-img">${imgTag(pick.imgs[0], "", "160px")}</span>
          <span class="mega-pick-name">${esc(pick.nombre)}</span>${priceHtml(pick)}</a>` : ""}
      </div>`;
  }
  function brandsPanel() {
    return `<div class="mega-brands">${PARTNERS.map(b => { const B = BR[b];
      return `<a class="mega-brand" href="marca.html?m=${b}" style="--bbg:${B.bg}"><img src="${SHARED}img/brands/${b}-trim.png" alt="${esc(B.nombre)}" style="filter:${B.logoFilter || "none"}"><small>${nProd(ofBrand(b).length)}</small></a>`; }).join("")}</div>`;
  }

  function header() {
    const here = document.body.dataset.page;
    const el = $("#top");
    el.innerHTML = `
      <div class="facts-bar"><ul>
        <li>${ICON.shield}Tienda oficial AMD</li>
        <li>${ICON.truck}Envíos a todo Colombia</li>
        <li>${ICON.wrench}Servicio técnico en C.C. Monterrey</li>
      </ul></div>
      <div class="bar">
        <a class="logo" href="index.html" aria-label="Viva Digital, inicio"><img src="${SHARED}img/viva-logo-trim.png" alt="" width="989" height="321"></a>
        <nav class="mainnav" aria-label="Principal">
          ${LINES.map(l => `<button type="button" class="nav-btn" aria-expanded="false" aria-controls="mega" data-mega="${l.id}">${l.nombre}${ICON.chev}</button>`).join("")}
          <button type="button" class="nav-btn" aria-expanded="false" aria-controls="mega" data-mega="marcas">Marcas${ICON.chev}</button>
          <a class="nav-btn nav-setup" href="setup.html" ${here === "setup" ? 'aria-current="page"' : ""}>Arma tu setup</a>
        </nav>
        <button class="search" type="button" data-search-open aria-label="Buscar productos (atajo: tecla /)">${ICON.search}<span>Buscar productos</span><kbd>/</kbd></button>
        <a class="advice" href="${waAdvice}" target="_blank" rel="noopener">${ICON.chat}<span>Asesoría</span></a>
        ${window.Cart ? window.Cart.buttonHtml() : ""}
        <a class="wa-icon" href="${waAdvice}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${ICON.wa}</a>
      </div>
      <div class="mega" id="mega" hidden></div>`;
    const mega = $("#mega"), btns = $$(".nav-btn", el);
    let openId = "", hoverT = 0;
    const show = id => {
      openId = id;
      btns.forEach(b => b.setAttribute("aria-expanded", b.dataset.mega === id));
      if (!id) { mega.hidden = true; return; }
      mega.innerHTML = `<div class="mega-in">${id === "marcas" ? brandsPanel() : deptPanel(deptOf(id))}</div>`;
      mega.hidden = false;
    };
    btns.forEach(b => {
      b.addEventListener("click", () => show(openId === b.dataset.mega ? "" : b.dataset.mega));
      b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { clearTimeout(hoverT); hoverT = setTimeout(() => show(b.dataset.mega), 120); } });
    });
    el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { clearTimeout(hoverT); hoverT = setTimeout(() => show(""), 220); } });
    el.addEventListener("pointerenter", () => clearTimeout(hoverT));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && openId) { const b = btns.find(x => x.dataset.mega === openId); show(""); b?.focus(); } });
    document.addEventListener("click", e => { if (openId && !el.contains(e.target)) show(""); });

    // celular: barra inferior + panel de categorías por departamento (sin hamburguesa ni acordeón)
    const dock = document.createElement("nav");
    dock.className = "dock"; dock.setAttribute("aria-label", "Accesos");
    dock.innerHTML = `
      <a href="index.html" ${here === "home" ? 'aria-current="page"' : ""}>${ICON.home}<span>Inicio</span></a>
      <a href="catalogo.html" ${here === "catalogo" ? 'aria-current="page"' : ""}>${ICON.grid}<span>Productos</span></a>
      <button type="button" data-search-open>${ICON.search}<span>Buscar</span></button>
      <a href="${waAdvice}" target="_blank" rel="noopener">${ICON.chat}<span>Asesoría</span></a>`;
    document.body.append(dock);
    const cats = document.createElement("dialog");
    cats.className = "cats"; cats.setAttribute("aria-labelledby", "cats-t");
    let tab = "c";
    const drawCats = () => {
      cats.innerHTML = `
        <div class="cats-head"><h2 id="cats-t">Categorías</h2><button class="icon-btn" type="button" data-close aria-label="Cerrar">${ICON.close}</button></div>
        <div class="seg" role="tablist" aria-label="Departamentos">
          ${[...LINES.map(l => [l.id, l.nombre]), ["marcas", "Marcas"]].map(([id, n]) => `<button type="button" role="tab" aria-selected="${tab === id}" data-tab="${id}">${n}</button>`).join("")}
        </div>
        <div class="cats-body" role="tabpanel">${tab === "marcas" ? brandsPanel() : deptPanel(deptOf(tab))}</div>`;
    };
    document.body.append(cats);
    document.addEventListener("click", e => {
      if (e.target.closest("[data-cats-open]")) { drawCats(); cats.showModal(); }
      const t = e.target.closest("[data-tab]"); if (t && cats.contains(t)) { tab = t.dataset.tab; drawCats(); cats.querySelector(`[data-tab="${tab}"]`).focus(); }
      if (e.target.closest("[data-close]") && cats.contains(e.target)) cats.close();
    });
  }

  function footer() {
    const el = $("#foot");
    el.innerHTML = `
      <div class="foot-cols">
        <div class="foot-brand">
          <img src="${SHARED}img/viva-logo-trim.png" alt="Viva Digital" width="989" height="321">
          <p>Tienda de computación gamer y de alto rendimiento en Medellín, con asesoría y servicio técnico propio.</p>
          <address>${ICON.pin}<span>C.C. Monterrey, Local 002<br>Medellín, Antioquia</span></address>
          <a class="btn btn-wa" href="${waAdvice}" target="_blank" rel="noopener">${ICON.chat}<span>Escríbenos por WhatsApp</span></a>
        </div>
        ${LINES.map(l => `<nav class="foot-col" aria-label="${l.nombre}"><h2>${l.nombre}</h2><ul>${l.cats.slice(0, 6).map(c => `<li><a href="catalogo.html?linea=${l.id}&amp;cat=${c}">${CAT_NAME[c]}</a></li>`).join("")}<li><a href="catalogo.html?linea=${l.id}">Ver todo</a></li></ul></nav>`).join("")}
        <nav class="foot-col" aria-label="Ayuda"><h2>Ayuda</h2><ul>
          <li><a href="${waAdvice}" target="_blank" rel="noopener">Asesoría por WhatsApp</a></li>
          <li><a href="catalogo.html?disp=pedido">Productos bajo pedido</a></li>
          <li><a href="mailto:contactovivadigital@gmail.com">contactovivadigital@<wbr>gmail.com</a></li>
        </ul></nav>
      </div>
      <div class="foot-legal">
        <p>© SYG Performance SAS · Viva Digital</p>
        <p>Prototipo de diseño. Productos y precios tomados de vivadigital.com.co el 29 de noviembre de 2026; el carrito y el pago son una simulación.</p>
      </div>`;
  }

  /* ---------- búsqueda instantánea ---------- */
  function search() {
    const dlg = document.createElement("dialog");
    dlg.className = "finder"; dlg.setAttribute("aria-label", "Buscar productos");
    dlg.innerHTML = `
      <form class="finder-bar" role="search" action="catalogo.html">
        ${ICON.search}<label class="sr-only" for="q">Buscar</label>
        <input id="q" name="q" type="search" autocomplete="off" placeholder="Busca por producto, marca o categoría" enterkeyhint="search">
        <button class="icon-btn" type="button" data-close aria-label="Cerrar búsqueda">${ICON.close}</button>
      </form>
      <div class="finder-out" aria-live="polite"></div>`;
    document.body.append(dlg);
    const input = $("input", dlg), out = $(".finder-out", dlg);
    const popular = ["tarjetas-graficas", "portatiles", "monitores", "teclados", "mouse", "diademas"];
    const render = () => {
      const raw = input.value.trim(), q = fold(raw);
      if (q.length < 2) {
        out.innerHTML = `<h2 class="finder-t">Categorías populares</h2><div class="finder-chips">${popular.map(c => `<a href="catalogo.html?cat=${c}">${CAT_NAME[c]}</a>`).join("")}</div>`;
        return;
      }
      const hits = PRODUCTS.filter(p => q.split(/\s+/).every(w => p.search.includes(w)));
      out.innerHTML = hits.length ? `
        <h2 class="finder-t">${hits.length} ${hits.length === 1 ? "producto" : "productos"}</h2>
        <ul class="finder-list">${hits.slice(0, 8).map(p => `<li><a href="${productUrl(p)}"><span class="finder-img">${p.imgs[0] ? imgTag(p.imgs[0], "", "56px") : ""}</span>
          <span class="finder-name">${esc(p.nombre)}<small>${esc(CAT_NAME[p.categoriaSlug] || p.categoria)} · ${esc(p.marca)}</small></span>${priceHtml(p, "price-s")}</a></li>`).join("")}</ul>
        ${hits.length > 8 ? `<a class="link-more" href="catalogo.html?q=${encodeURIComponent(raw)}">Ver los ${hits.length} resultados ${ICON.right}</a>` : ""}`
        : `<p class="finder-empty">No encontramos “${esc(raw)}”. Revisa cómo lo escribiste o pregúntanos: muchos productos los traemos bajo pedido.</p>
           <a class="btn btn-wa" href="${waLink(`Hola, ¿tienen ${raw}?`)}" target="_blank" rel="noopener">${ICON.chat}<span>Preguntar por WhatsApp</span></a>`;
    };
    input.addEventListener("input", render);
    const openIt = () => { render(); dlg.showModal(); input.focus(); };
    document.addEventListener("click", e => {
      if (e.target.closest("[data-search-open]")) openIt();
      if (e.target.closest("[data-close]") && dlg.contains(e.target)) dlg.close();
    });
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    document.addEventListener("keydown", e => {
      const t = e.target instanceof Element ? e.target : null;
      if (e.key === "/" && !t?.closest("input, textarea, select, [contenteditable]") && !dlg.open) { e.preventDefault(); openIt(); }
    });
  }

  /* ---------- home ---------- */
  function home() {
    // banner con la diagramación de la propuesta 4 y la fotografía de campaña de la propuesta 6
    const lineup = ["amd-ryzen-5-9600x", "amd-ryzen-9700x", "amd-ryzen-7-9800-x3d"].map(s => BY[s]).filter(p => p?.precio);
    const from = Math.min(...lineup.map(p => p.precio));
    const HERO = "assets/hero/";
    const nPedido = PRODUCTS.filter(p => !p.precio).length;
    $("#hero").innerHTML = `
      <a class="camp-stage" href="catalogo.html?linea=c&amp;cat=procesadores" aria-label="Ver la promoción Ryzen 9000 con cooler de regalo">
        <img class="cut cut-cooler" src="${HERO}hyper-212.webp" alt="" width="508" height="660">
        <img class="cut cut-5" src="${HERO}ryzen-5-9600x.webp" alt="" width="618" height="715">
        <img class="cut cut-7" src="${HERO}ryzen-7-9700x.webp" alt="" width="564" height="653">
        <img class="cut cut-x3d" src="${HERO}ryzen-7-9800x3d.webp" alt="" width="550" height="631" fetchpriority="high">
        <span class="camp-tag">${ICON.gift}<span>Ryzen 9000 con cooler de regalo · desde ${money(from)}</span></span>
      </a>
      <div class="camp-copy">
        <h1>Tu próximo setup, al precio de hoy.</h1>
        <p class="camp-sub">Tarjetas gráficas, portátiles y periféricos en Medellín. Lo eliges aquí y lo pides por WhatsApp; si no lo tenemos, lo traemos.</p>
        <ul class="camp-facts">
          <li><strong>${PRODUCTS.length}</strong><span>productos</span></li>
          <li><strong>${PARTNERS.length}</strong><span>marcas aliadas</span></li>
          <li><strong>${nPedido}</strong><span>bajo pedido</span></li>
        </ul>
        <div class="camp-actions">
          <a class="btn btn-light btn-lg btn-glow rgb" href="catalogo.html">Productos</a>
          <a class="btn btn-primary btn-lg" href="${waLink("Hola, vengo de la página de Viva Digital y tengo una pregunta.")}" target="_blank" rel="noopener">Pregúntanos</a>
        </div>
      </div>`;

    setupPreview($("#setups"));

    // destacados con pestañas por departamento (contenido en el sitio, sin carrusel)
    const featured = V.featured.map(s => BY[s]).filter(Boolean);
    const pool = id => {
      if (id === "todo") return [...featured, ...PRODUCTS.filter(p => p.precio && !featured.includes(p))].slice(0, 8);
      const l = deptOf(id);
      return [...featured.filter(p => p.line === l), ...inLine(l).filter(p => p.precio && !featured.includes(p))].slice(0, 8);
    };
    const tabs = $("#feat-tabs"), grid = $("#feat-grid");
    const drawFeat = id => {
      $$("[role=tab]", tabs).forEach(t => { const on = t.dataset.ft === id; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
      grid.innerHTML = pool(id).map(card).join("");
    };
    tabs.innerHTML = [["todo", "Todo"], ...LINES.map(l => [l.id, l.nombre])].map(([id, n]) => `<button type="button" role="tab" data-ft="${id}" aria-controls="feat-grid">${n}</button>`).join("");
    tabs.addEventListener("click", e => { const t = e.target.closest("[data-ft]"); if (t) drawFeat(t.dataset.ft); });
    tabs.addEventListener("keydown", e => {
      const all = $$("[role=tab]", tabs), k = all.findIndex(t => t.getAttribute("aria-selected") === "true"), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { const n = all[(k + d + all.length) % all.length]; drawFeat(n.dataset.ft); n.focus(); }
    });
    drawFeat("todo");

    const pc = BY["pc-completo-gamer-ryzen-5600gt"] || inCat("pcs")[0];
    $("#build").innerHTML = `
      <div class="build-copy">
        <h2>Arma tu PC con un asesor de la tienda</h2>
        <p>Cuéntanos qué juegas y cuánto quieres invertir. Te proponemos las piezas que funcionan juntas, dentro de tu presupuesto.</p>
        <div class="build-actions">
          <a class="btn btn-wa btn-lg" href="${waLink("Hola, quiero armar un PC con asesoría de Viva Digital.")}" target="_blank" rel="noopener">${ICON.chat}<span>Armar mi PC por WhatsApp</span></a>
          <a class="btn btn-ghost btn-lg" href="catalogo.html?linea=e&amp;cat=pcs">Ver PCs completos</a>
        </div>
      </div>
      <div class="build-img">${pc ? imgTag(pc.imgs[0], "", "(min-width: 900px) 40vw, 90vw") : ""}</div>`;

    // marcas aliadas con el diseño de la propuesta 3: aro con los colores de la marca, nombre y conteo
    $("#brands").innerHTML = PARTNERS.map(b => { const B = BR[b];
      return `<a class="story" href="marca.html?m=${b}" style="--r1:${B.accent};--r2:${B.bg === "#000000" ? "#FFFFFF" : B.bg};--sb:${B.bg}">
        <span class="story-ring"><span><img src="${SHARED}img/brands/${b}-trim.png" alt="" loading="lazy" style="filter:${B.logoFilter || "none"}"></span></span>
        <span class="story-text">${esc(B.nombre)}<small>${nProd(ofBrand(b).length)}</small></span></a>`; }).join("");
  }

  /* ---------- catálogo ---------- */
  const PER = 24;   // múltiplo de 2, 3 y 4: la última fila nunca queda con huecos
  const PRICE_RANGES = [["", "Cualquier precio"], ["0-500000", "Hasta $ 500.000"], ["500000-2000000", "$ 500.000 a $ 2.000.000"], ["2000000-5000000", "$ 2.000.000 a $ 5.000.000"], ["5000000-", "Más de $ 5.000.000"]];
  function catalog() {
    const st = { linea: params.get("linea") || "", cat: params.get("cat") || "", marca: params.get("marca") || "", q: params.get("q") || "",
      disp: params.get("disp") || "", precio: params.get("precio") || "", orden: params.get("orden") || "", pag: +params.get("pag") || 1 };
    // parámetros de la URL que no existen: se descartan y se avisa, en vez de romper la página
    let notice = "";
    if (st.cat && !CAT_NAME[st.cat]) { notice = `La categoría “${esc(st.cat)}” no existe. Te mostramos todo el catálogo.`; st.cat = ""; }
    if (st.linea && !deptOf(st.linea)) { notice = notice || `La sección “${esc(st.linea)}” no existe. Te mostramos todo el catálogo.`; st.linea = ""; }
    if (st.cat) st.linea = LINE_OF[st.cat].id;
    if (!["", "ya", "pedido"].includes(st.disp)) st.disp = "";
    if (!["", "menor", "mayor"].includes(st.orden)) st.orden = "";
    if (!PRICE_RANGES.some(r => r[0] === st.precio)) st.precio = "";
    if (!Number.isFinite(st.pag)) st.pag = 1;
    const base = () => PRODUCTS.filter(p => (!st.linea || p.line.id === st.linea) && (!st.cat || p.categoriaSlug === st.cat) && (!st.q || fold(st.q).split(/\s+/).every(w => p.search.includes(w))));
    const inRange = p => { if (!st.precio) return true; if (!p.precio) return false; const [a, b] = st.precio.split("-").map(Number); return p.precio >= (a || 0) && (!b || p.precio <= b); };
    const byDisp = p => !st.disp || (st.disp === "ya" ? !!p.precio : !p.precio);
    const byBrand = p => !st.marca || fold(p.marca) === fold(st.marca);
    const sort = list => { const l = [...list];
      if (st.orden === "menor") l.sort((a, b) => (a.precio || 9e12) - (b.precio || 9e12));
      else if (st.orden === "mayor") l.sort((a, b) => (b.precio || -1) - (a.precio || -1));
      else l.sort((a, b) => (!!b.precio - !!a.precio) || a.i - b.i);
      return l; };
    const url = () => { const u = new URLSearchParams(); Object.entries(st).forEach(([k, v]) => { if (v && !(k === "pag" && v === 1)) u.set(k, v); }); return `catalogo.html${u.toString() ? "?" + u : ""}`; };
    const form = $("#filters"), grid = $("#grid"), pager = $("#pager");

    function renderHead() {
      const l = deptOf(st.linea);
      const title = st.q ? `Resultados para “${esc(st.q)}”` : st.cat ? CAT_NAME[st.cat] : "Productos";
      $("#crumbs").innerHTML = `<ol>
        <li><a href="index.html">Inicio</a></li>
        ${l ? `<li><a href="catalogo.html?linea=${l.id}" ${!st.cat ? 'aria-current="page"' : ""}>${l.nombre}</a></li>` : `<li><a href="catalogo.html" aria-current="page">Catálogo</a></li>`}
        ${st.cat ? `<li><a href="catalogo.html?linea=${l.id}&amp;cat=${st.cat}" aria-current="page">${CAT_NAME[st.cat]}</a></li>` : ""}
      </ol>`;
      $("#cat-title").innerHTML = title;
      let n = $("#notice");
      if (!n) { n = document.createElement("p"); n.id = "notice"; n.className = "notice"; n.setAttribute("role", "status"); $(".page-head").append(n); }
      n.innerHTML = notice; n.hidden = !notice;
      document.title = `${$("#cat-title").textContent} · Viva Digital`;
    }
    function renderForm() {
      const l = deptOf(st.linea);
      const b = base();
      const forBrands = b.filter(p => byDisp(p) && inRange(p));
      const brands = Object.entries(forBrands.reduce((m, p) => (m[p.marca] = (m[p.marca] || 0) + 1, m), {})).sort((x, y) => y[1] - x[1]);
      if (st.marca && !brands.some(([m]) => fold(m) === fold(st.marca))) brands.unshift([st.marca, 0]);
      const forDisp = b.filter(p => byBrand(p) && inRange(p)), ya = forDisp.filter(p => p.precio).length;
      const opt = (name, v, label, n) => `<label class="choice"><input type="radio" name="${name}" value="${esc(v)}" ${st[name] === v || (!st[name] && !v) ? "checked" : ""}><span>${label}</span>${n !== undefined ? `<small>${n}</small>` : ""}</label>`;
      form.innerHTML = `
        <fieldset><legend>${l ? `Categorías de ${l.nombre}` : "Departamentos"}</legend>
          <ul class="cat-list">${l
            ? `<li><a href="catalogo.html?linea=${l.id}" ${!st.cat ? 'aria-current="page"' : ""}>Todo ${l.nombre}<small>${inLine(l).length}</small></a></li>` + l.cats.map(c => `<li><a href="catalogo.html?linea=${l.id}&amp;cat=${c}" ${st.cat === c ? 'aria-current="page"' : ""}>${CAT_NAME[c]}<small>${inCat(c).length}</small></a></li>`).join("")
            : LINES.map(x => `<li><a href="catalogo.html?linea=${x.id}">${x.nombre}<small>${inLine(x).length}</small></a></li>`).join("")}</ul>
          ${l ? `<a class="link-more" href="catalogo.html">Ver otros departamentos</a>` : ""}
        </fieldset>
        <fieldset><legend>Disponibilidad</legend>${opt("disp", "", "Todo", forDisp.length)}${opt("disp", "ya", "Con precio, compra inmediata", ya)}${opt("disp", "pedido", "Bajo pedido", forDisp.length - ya)}</fieldset>
        <fieldset><legend>Precio</legend>${PRICE_RANGES.map(([v, t]) => opt("precio", v, t)).join("")}</fieldset>
        <fieldset><legend>Marca</legend>${opt("marca", "", "Todas", forBrands.length)}${brands.slice(0, 10).map(([m, n]) => opt("marca", m, esc(m), n)).join("")}</fieldset>`;
    }
    function renderGrid() {
      const list = sort(base().filter(p => byDisp(p) && byBrand(p) && inRange(p)));
      const pages = Math.max(1, Math.ceil(list.length / PER));
      st.pag = Math.min(Math.max(1, st.pag), pages);
      const slice = list.slice((st.pag - 1) * PER, st.pag * PER);
      const active = [st.marca && st.marca, st.disp && (st.disp === "ya" ? "Con precio" : "Bajo pedido"), st.precio && PRICE_RANGES.find(r => r[0] === st.precio)?.[1]].filter(Boolean);
      $("#count").innerHTML = `${list.length} ${list.length === 1 ? "producto" : "productos"}`;
      $("#active").innerHTML = active.length ? active.map(a => `<span class="chip">${esc(a)}</span>`).join("") + `<button class="link" type="button" data-clear>Quitar filtros</button>` : "";
      $("#filter-n").textContent = active.length ? `(${active.length})` : "";
      $("#orden").value = st.orden;
      grid.innerHTML = slice.length ? slice.map(card).join("") : `
        <div class="empty"><h2>${st.q ? `No encontramos “${esc(st.q)}”` : "No hay productos con estos filtros"}</h2>
          <p>${st.q ? "Revisa cómo lo escribiste, prueba con menos palabras" : "Quita algún filtro"} o pregúntanos: muchos productos los traemos bajo pedido aunque no estén en la tienda en línea.</p>
          <div class="empty-actions"><button class="btn btn-primary" type="button" data-clear>${st.q ? "Borrar búsqueda y filtros" : "Quitar filtros"}</button>
          <a class="btn btn-wa" href="${waLink(`Hola, busco ${st.q || CAT_NAME[st.cat] || "un producto"}.`)}" target="_blank" rel="noopener">${ICON.chat}<span>Preguntar por WhatsApp</span></a></div></div>`;
      // paginación compacta en una sola fila: flechas, la página actual con sus vecinas y los extremos
      const win = [...new Set([1, st.pag - 1, st.pag, st.pag + 1, pages])].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b);
      const nums = win.flatMap((n, k) => (k && n - win[k - 1] > 1 ? ["…", n] : [n]));
      pager.innerHTML = pages > 1 ? `
        <p class="pg-info">Página <strong>${st.pag}</strong> de ${pages}</p>
        <div class="pg-row">
          <a class="pg pg-arrow ${st.pag === 1 ? "is-off" : ""}" ${st.pag === 1 ? 'aria-disabled="true"' : `href="#" data-pag="${st.pag - 1}"`} aria-label="Página anterior">${ICON.left}</a>
          <ol>${nums.map(n => n === "…" ? `<li class="pg-gap" aria-hidden="true">…</li>` : `<li><a class="pg-n" href="#" data-pag="${n}" ${n === st.pag ? 'aria-current="page"' : ""} aria-label="Página ${n}">${n}</a></li>`).join("")}</ol>
          <a class="pg pg-arrow ${st.pag === pages ? "is-off" : ""}" ${st.pag === pages ? 'aria-disabled="true"' : `href="#" data-pag="${st.pag + 1}"`} aria-label="Página siguiente">${ICON.right}</a>
        </div>` : "";
    }
    const redraw = () => { renderForm(); renderGrid(); safeHistory(url()); };
    form.addEventListener("change", e => { const n = e.target.name; st[n] = e.target.value; st.pag = 1; redraw(); form.querySelector(`input[name="${n}"]:checked`)?.focus({ preventScroll: true }); });
    $("#orden").addEventListener("change", e => { st.orden = e.target.value; st.pag = 1; renderGrid(); safeHistory(url()); });
    document.addEventListener("click", e => {
      if (e.target.closest("[data-clear]")) { st.marca = ""; st.disp = ""; st.precio = ""; st.q = ""; st.pag = 1; notice = ""; renderHead(); redraw(); }
      const pg = e.target.closest("[data-pag]");
      if (pg) { e.preventDefault(); st.pag = +pg.dataset.pag; renderGrid(); safeHistory(url()); $("#cat-title").scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" }); }
    });
    const sheet = $("#filter-sheet"), slot = $("#filter-slot"), home = form.parentElement;
    $("#filter-open").addEventListener("click", () => { slot.append(form); sheet.showModal(); });
    sheet.addEventListener("close", () => home.append(form));
    sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest("[data-close]")) sheet.close(); });
    renderHead(); redraw();
  }

  /* ---------- ficha ---------- */
  function product() {
    const p = BY[params.get("p") || location.hash.replace(/^#p=/, "")];
    const root = $("#product");
    if (!p) {
      root.innerHTML = `<div class="empty"><h1>No encontramos ese producto</h1><p>El enlace puede estar incompleto. Búscalo o vuelve al catálogo.</p>
        <div class="empty-actions"><button class="btn btn-primary" type="button" data-search-open>Buscar un producto</button><a class="btn btn-ghost" href="catalogo.html">Ir al catálogo</a></div></div>`;
      return;
    }
    const l = p.line, imgs = p.imgs.slice(0, 6);
    document.title = `${p.nombre} · Viva Digital`;
    const partner = PARTNERS.find(b => (p.marcas || []).includes(b) && p.marca !== "Samsung");
    const near = list => list.filter(x => x !== p).sort((a, b) => (!!b.precio - !!a.precio) || Math.abs((a.precio || 0) - (p.precio || 0)) - Math.abs((b.precio || 0) - (p.precio || 0)));
    const rel = [...near(inCat(p.categoriaSlug)), ...near(inLine(l).filter(x => x.categoriaSlug !== p.categoriaSlug))].slice(0, 4);
    const hasSpecs = p.specsLimpias.length > 0;
    root.innerHTML = `
      <nav class="crumbs" aria-label="Ruta"><ol>
        <li><a href="index.html">Inicio</a></li><li><a href="catalogo.html?linea=${l.id}">${l.nombre}</a></li>
        <li><a href="catalogo.html?linea=${l.id}&amp;cat=${p.categoriaSlug}">${CAT_NAME[p.categoriaSlug]}</a></li>
      </ol></nav>
      <div class="pdp">
        <div class="gallery">
          <figure class="g-main">${imgTag(imgs[0], p.nombre, "(min-width: 900px) 50vw, 100vw", true)}</figure>
          ${imgs.length > 1 ? `<div class="g-thumbs" role="group" aria-label="Fotos del producto">${imgs.map((im, k) => `<button type="button" class="g-thumb" data-img="${k}" aria-pressed="${k === 0}" aria-label="Foto ${k + 1} de ${imgs.length}">${imgTag(im, "", "88px")}</button>`).join("")}</div>` : ""}
        </div>
        <div class="buy">
          <h1>${esc(p.nombre)}</h1>
          <p class="buy-brand">${partner ? `Marca <a href="marca.html?m=${partner}">${esc(p.marca)}</a>` : `Marca ${esc(p.marca)}`} · ${CAT_NAME[p.categoriaSlug]}</p>
          ${p.precio ? `<p class="buy-price">${money(p.precio)}</p>` : `<p class="buy-price is-order">Bajo pedido</p><p class="buy-note">Lo traemos por encargo. Escríbenos y te confirmamos precio y tiempo de entrega.</p>`}
          ${p.promo ? `<p class="buy-gift">${ICON.gift}<span><strong>Incluye obsequio.</strong> ${esc(p.promo)}</span></p>` : ""}
          ${p.stock ? `<p class="buy-stock">${p.stock === 1 ? "Queda 1 unidad disponible" : `${p.stock} unidades disponibles`}</p>` : ""}
          <div class="buy-row">
            ${p.precio ? `
              <div class="pqty" role="group" aria-label="Cantidad"><button type="button" data-q="-1" aria-label="Quitar una">${ICON.minus}</button><output id="qty" aria-live="polite">1</output><button type="button" data-q="1" aria-label="Agregar una">${ICON.plus}</button></div>
              <button class="btn btn-primary btn-lg grow" type="button" id="add">${window.Cart?.icon || ""}<span>Agregar al carrito</span></button>` : ""}
            <a class="btn ${p.precio ? "btn-outline" : "btn-wa grow"} btn-lg" href="${waProduct(p)}" target="_blank" rel="noopener">${ICON.chat}<span>${p.precio ? "Pedir por WhatsApp" : "Cotizar por WhatsApp"}</span></a>
          </div>
          <ul class="trust">
            <li>${ICON.shield}<span><strong>Garantía</strong>de Viva y del proveedor</span></li>
            <li>${ICON.truck}<span><strong>Envíos</strong>a todo Colombia</span></li>
            <li>${ICON.pin}<span><strong>Retiro</strong>en C.C. Monterrey, Local 002</span></li>
          </ul>
          <section class="details">
        <div class="tabs" role="tablist" aria-label="Información del producto">
          <button type="button" role="tab" id="t-desc" aria-controls="p-desc" aria-selected="true">Descripción</button>
          <button type="button" role="tab" id="t-spec" aria-controls="p-spec" aria-selected="false" tabindex="-1">Especificaciones</button>
        </div>
        <div class="tab-panel" role="tabpanel" id="p-desc" aria-labelledby="t-desc">
          <p>${esc(p.resumen || `${p.nombre}, de ${p.marca}. Pídenos la ficha técnica completa por WhatsApp.`)}</p>
        </div>
        <div class="tab-panel" role="tabpanel" id="p-spec" aria-labelledby="t-spec" hidden>
          ${hasSpecs ? `<dl class="specs">${p.specsLimpias.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
            : `<p>No tenemos la ficha técnica publicada. <a href="${waLink(`Hola, ¿me envían la ficha técnica de ${p.nombre}? ${p.url}`)}" target="_blank" rel="noopener">Pídela por WhatsApp</a>.</p>`}
        </div>
      </section>
        </div>
      </div>

      ${rel.length ? `<section class="block"><div class="block-head"><h2>También te puede interesar</h2></div><div class="grid grid-4">${rel.map(card).join("")}</div></section>` : ""}`;
    // galería
    root.addEventListener("click", e => {
      const t = e.target.closest("[data-img]");
      if (t) { $(".g-main", root).innerHTML = imgTag(imgs[+t.dataset.img], p.nombre, "(min-width: 900px) 50vw, 100vw", true); $$(".g-thumb", root).forEach(b => b.setAttribute("aria-pressed", b === t)); }
      const tab = e.target.closest("[role=tab]");
      if (tab && root.contains(tab)) {
        $$("[role=tab]", root).forEach(b => { const on = b === tab; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; $("#" + b.getAttribute("aria-controls")).hidden = !on; });
      }
    });
    let qty = 1;
    root.addEventListener("click", e => {
      const q = e.target.closest("[data-q]");
      if (q) { qty = Math.min(10, Math.max(1, qty + +q.dataset.q)); $("#qty").textContent = qty; }
      if (e.target.closest("#add")) window.Cart?.add(p.slug, qty);
    });
    const bar = $("#buybar");
    bar.innerHTML = `${priceHtml(p, "price-m")}${p.precio
      ? `<button class="btn btn-primary" type="button" data-cart-add="${esc(p.slug)}">${window.Cart?.icon || ""}<span>Agregar al carrito</span></button>`
      : `<a class="btn btn-wa" href="${waProduct(p)}" target="_blank" rel="noopener">${ICON.chat}<span>Cotizar</span></a>`}`;
    bar.hidden = false;
  }

  /* ---------- tienda de marca ---------- */
  function brand() {
    const b = PARTNERS.includes(params.get("m")) ? params.get("m") : "logitech";
    const B = BR[b], ps = ofBrand(b), priced = ps.filter(p => p.precio);
    document.title = `${B.nombre} · Viva Digital`;
    const s = document.body.style;
    s.setProperty("--bbg", B.bg); s.setProperty("--bfg", B.fg); s.setProperty("--bc", B.accent); s.setProperty("--bink", B.accentInk); s.setProperty("--bmuted", B.muted);
    // toda la página toma la identidad de la marca: fondo, texto, acento y botones con sus colores
    const th = $("#brand").style;
    const light = /^#(f|e)/i.test(B.bg);
    th.setProperty("--bg", B.bg); th.setProperty("--text", B.fg); th.setProperty("--muted", B.muted);
    th.setProperty("--surface", `color-mix(in srgb, ${B.bg} ${light ? 94 : 90}%, ${B.fg})`);
    th.setProperty("--surface-2", `color-mix(in srgb, ${B.bg} ${light ? 88 : 84}%, ${B.fg})`);
    th.setProperty("--border", `color-mix(in srgb, ${B.bg} ${light ? 82 : 76}%, ${B.fg})`);
    th.setProperty("--accent", B.accent); th.setProperty("--accent-hi", B.accent); th.setProperty("--accent-ink", B.accentInk);
    th.setProperty("--accent-soft", B.accent);
    $("#brand").dataset.light = light;
    const cats = [...new Set(ps.map(p => p.categoriaSlug))];
    const hero = BY[B.heroe]?.precio ? BY[B.heroe] : priced[0] || ps[0];
    let cur = "";
    const SHOW = 12;
    $("#brand").innerHTML = `
      <nav class="crumbs" aria-label="Ruta"><ol><li><a href="index.html">Inicio</a></li><li><a href="index.html#marcas">Marcas</a></li><li><a href="marca.html?m=${b}" aria-current="page">${esc(B.nombre)}</a></li></ol></nav>
      <section class="bhero">
        <div class="bhero-copy">
          <img class="bhero-logo" src="${SHARED}img/brands/${b}-trim.png" alt="${esc(B.nombre)}" style="filter:${B.logoFilter || "none"}">
          <h1>${esc(B.titular)}</h1>
          <p class="bhero-meta">${nProd(ps.length)}${priced.length ? ` · desde ${money(Math.min(...priced.map(p => p.precio)))}` : ""}</p>
          <div class="hero-actions">
            ${hero.precio ? `<button class="btn btn-brand btn-lg" type="button" data-cart-add="${esc(hero.slug)}">${window.Cart?.icon || ""}<span>Agregar al carrito</span></button>` : ""}
            <a class="btn btn-ghost btn-lg" href="#bgrid-t">Ver productos</a>
          </div>
        </div>
        <a class="bhero-media" href="${productUrl(hero)}"><span class="bhero-img">${imgTag(hero.imgs[0], "", "(min-width: 900px) 34vw, 90vw", true)}</span>
          <span class="bhero-cap">${esc(hero.nombre)} ${priceHtml(hero)}</span></a>
      </section>
      <section class="block" aria-labelledby="bgrid-t">
        <div class="block-head"><h2 id="bgrid-t">Productos ${esc(B.nombre)}</h2></div>
        <div class="pills" role="group" aria-label="Filtrar por categoría">
          <button type="button" data-st="" aria-pressed="true">Todo <small>${ps.length}</small></button>
          ${cats.map(c => `<button type="button" data-st="${c}" aria-pressed="false">${CAT_NAME[c]} <small>${ps.filter(p => p.categoriaSlug === c).length}</small></button>`).join("")}
        </div>
        <div class="grid" id="bgrid"></div>
        <p class="more" id="bmore"></p>
      </section>
      <section class="bpromo">
        <div><h2>${esc(B.promo?.titulo || `Asesoría ${B.nombre}`)}</h2><p>${esc(B.promo?.texto || "")}</p><p class="note">Espacio de la marca aliada. Texto provisional, sujeto a validación de ${esc(B.nombre)}.</p></div>
        <a class="btn btn-wa btn-lg" href="${waLink(B.promo?.mensaje || `Hola, quiero asesoría ${B.nombre}.`)}" target="_blank" rel="noopener">${ICON.chat}<span>${esc(B.promo?.cta || "Pedir asesoría")}</span></a>
      </section>
      <section class="block"><div class="block-head"><h2>Otras marcas aliadas</h2></div>
        <div class="brands brands-4">${PARTNERS.filter(x => x !== b).map(x => { const O = BR[x]; return `<a class="brand" href="marca.html?m=${x}" style="--bbg:${O.bg}"><span class="brand-logo"><img src="${SHARED}img/brands/${x}-trim.png" alt="${esc(O.nombre)}" style="filter:${O.logoFilter || "none"}"></span><span class="brand-info"><strong>${nProd(ofBrand(x).length)}</strong>Ver tienda</span></a>`; }).join("")}</div>
      </section>`;
    const draw = () => {
      const list = ps.filter(p => !cur || p.categoriaSlug === cur).sort((a, z) => (!!z.precio - !!a.precio) || a.i - z.i);
      $("#bgrid").innerHTML = list.slice(0, SHOW).map(card).join("");
      $("#bmore").innerHTML = list.length > SHOW ? `<a class="btn btn-outline" href="catalogo.html?marca=${encodeURIComponent(B.nombre)}${cur ? `&amp;cat=${cur}` : ""}">Ver los ${nProd(list.length)}</a>` : "";
      $$(".pills button").forEach(x => x.setAttribute("aria-pressed", x.dataset.st === cur));
    };
    $(".pills").addEventListener("click", e => { const x = e.target.closest("[data-st]"); if (x) { cur = x.dataset.st; draw(); } });
    draw();
  }


  /* ---------- fotos que llenan su panel ----------
     Las fotos del catálogo traen ~20-25 % de margen blanco propio. Al cargar, se mide dónde está el producto
     (lienzo de 64 px) y se amplía para que ocupe su panel con un margen fino. El archivo no cambia. */
  const FIT_SEL = ".hero-media img, .hero-side-img img, .card-media img, .cat-img img, .build-img img, .bhero-img img, .g-main img, .mega-img img, .mega-pick-img img, .finder-img img";
  const boxes = new Map();   // src -> [x0, y0, x1, y1] en fracción de la imagen
  function contentBox(img) {
    const key = img.currentSrc || img.src;
    if (boxes.has(key)) return boxes.get(key);
    let box = null;
    try {
      const N = 64, c = document.createElement("canvas"); c.width = c.height = N;
      const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, N, N);
      const px = g.getImageData(0, 0, N, N).data;
      // solo fotos de producto sobre blanco: si el borde no es mayormente blanco (foto de ambiente), no se amplía
      const white = i => px[i + 3] > 20 && px[i] > 235 && px[i + 1] > 235 && px[i + 2] > 235;
      let edge = 0, wEdge = 0;
      for (let k = 0; k < N; k++) for (const [x, y] of [[k, 0], [k, N - 1], [0, k], [N - 1, k]]) { edge++; if (white((y * N + x) * 4)) wEdge++; }
      if (wEdge / edge < .6) { boxes.set(key, null); return null; }
      let x0 = N, y0 = N, x1 = -1, y1 = -1;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = (y * N + x) * 4;
        if (px[i + 3] > 20 && (255 - px[i] > 16 || 255 - px[i + 1] > 16 || 255 - px[i + 2] > 16)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 >= x0) box = [x0 / N, y0 / N, (x1 + 1) / N, (y1 + 1) / N];
    } catch { /* imagen de otro origen: se deja como está */ }
    boxes.set(key, box);
    return box;
  }
  function fitPhoto(img) {
    if (!img.complete || !img.naturalWidth) return;
    const b = contentBox(img); if (!b) return;
    const W = img.clientWidth, H = img.clientHeight; if (!W || !H) return;
    const k = Math.min(W / img.naturalWidth, H / img.naturalHeight), rw = img.naturalWidth * k, rh = img.naturalHeight * k;
    const ox = (W - rw) / 2, oy = (H - rh) / 2;
    const cw = (b[2] - b[0]) * rw, ch = (b[3] - b[1]) * rh;
    const s = Math.min(W * .96 / cw, H * .96 / ch, 1.6);
    if (s <= 1.02) { img.style.transform = ""; return; }
    const cx = ox + (b[0] + b[2]) / 2 * rw, cy = oy + (b[1] + b[3]) / 2 * rh;
    img.style.transformOrigin = "0 0";
    img.style.transform = `translate(${(W / 2 - s * cx).toFixed(1)}px, ${(H / 2 - s * cy).toFixed(1)}px) scale(${s.toFixed(3)})`;
  }
  const fitRO = "ResizeObserver" in window ? new ResizeObserver(es => es.forEach(e => fitPhoto(e.target))) : null;
  function watchPhoto(img) {
    if (img.dataset.fit) return; img.dataset.fit = "1";
    if (img.complete) fitPhoto(img); else img.addEventListener("load", () => fitPhoto(img), { once: true });
    fitRO?.observe(img);
  }
  function photos() {
    const scan = root => { if (root.nodeType !== 1) return; if (root.matches?.(FIT_SEL)) watchPhoto(root); root.querySelectorAll?.(FIT_SEL).forEach(watchPhoto); };
    scan(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scan))).observe(document.body, { childList: true, subtree: true });
  }


  /* ---------- arma tu setup (el armador de la propuesta 4, general: cualquier marca) ----------
     La escena es la navegación: eliges un producto por objeto y ves el total. En el celular la escena
     funciona como una cámara que hace zoom de objeto en objeto (deslizar o tocar las flechas). */
  const SC = window.SCENE;
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const COMP_CATS = LINES[0].cats;
  const DESK_VB = [0, 60, 800, 540], MOB_RATIO = 4 / 3, OVERVIEW_M = [70, 70, 700, 525];
  const mqDesk = matchMedia("(min-width: 1000px)");
  const scoreP = p => (p.precio ? 2 : 0) + (p.fichaCompleta ? 1 : 0);
  function frameFor(svg, c, pad = 1.9, min = 230) {
    const g = svg.querySelector(`.obj[data-cat="${c}"]`); if (!g) return null;
    const bb = g.getBBox();
    let w = Math.max(bb.width * pad, min), h = Math.max(bb.height * pad, min / MOB_RATIO);
    if (w / h > MOB_RATIO) h = w / MOB_RATIO; else w = h * MOB_RATIO;
    return [bb.x + bb.width / 2 - w / 2, bb.y + bb.height / 2 - h / 2, w, h];
  }
  function tween(svg, to) {
    const from = (svg.getAttribute("viewBox") || DESK_VB.join(" ")).split(/\s+/).map(Number);
    cancelAnimationFrame(svg._raf);
    if (reduced()) { svg.setAttribute("viewBox", to.join(" ")); return; }
    const t0 = performance.now(), dur = 650, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const step = now => { const k = ease(Math.min(1, (now - t0) / dur)); svg.setAttribute("viewBox", from.map((f, i) => f + (to[i] - f) * k).join(" ")); if (k < 1) svg._raf = requestAnimationFrame(step); };
    svg._raf = requestAnimationFrame(step);
  }
  function setup() {
    const root = $("#setup");
    const pool = PRODUCTS;
    const count = c => pool.filter(p => p.categoriaSlug === c).length;
    const insideCount = COMP_CATS.reduce((a, c) => a + count(c), 0);
    const avail = c => c === "__inside" ? insideCount > 0 : count(c) > 0;
    const label = c => c === "__inside" ? "Componentes" : (SC.spots.desk.concat(SC.spots.inside).find(x => x.cat === c)?.label || CAT_NAME[c] || c);
    const KEY = "viva-setup-p6";
    const mem = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* en memoria */ } } };
    let picks = mem.get();
    Object.keys(picks).forEach(k => { if (!BY[picks[k]]) delete picks[k]; });

    root.innerHTML = `
      <div class="stage" data-view="desk">
        <div class="scene-box">
          <div class="layer layer-desk">${SC.desk}<div class="spots" data-for="desk"></div></div>
          <div class="layer layer-inside" inert>${SC.inside}<div class="spots" data-for="inside"></div></div>
          <button class="back" type="button" hidden>${ICON.left}Volver al escritorio</button>
        </div>
        <div class="cam-nav">
          <button class="cam-btn" type="button" data-step="-1" aria-label="Objeto anterior">${ICON.left}</button>
          <p class="cam-label" aria-live="polite"></p>
          <button class="cam-btn" type="button" data-step="1" aria-label="Objeto siguiente">${ICON.right}</button>
        </div>
      </div>
      <div class="objbar"><div class="objs" role="toolbar" aria-label="Objetos del setup"></div></div>
      <section class="tray" aria-label="Productos">
        <div class="tray-head"><div><h2 class="tray-title"></h2><p class="tray-sub"></p></div><a class="tray-all link-more" href="catalogo.html"></a></div>
        <div class="tray-rail" aria-live="polite"></div>
        <button type="button" class="tray-more" hidden></button>
      </section>`;
    const stage = $(".stage", root), bar = $(".objs", root), back = $(".back", stage), camLabel = $(".cam-label", stage);
    const svgs = { desk: $(".layer-desk .scene-svg", stage), inside: $(".layer-inside .scene-svg", stage) };
    stage.style.setProperty("--ox", SC.towerOrigin.x + "%"); stage.style.setProperty("--oy", SC.towerOrigin.y + "%");
    for (const v of ["desk", "inside"]) {
      $(`.spots[data-for=${v}]`, stage).innerHTML = SC.spots[v].map(x => {
        const { left, top } = SC.pct(x), on = avail(x.cat), n = x.cat === "__inside" ? insideCount : count(x.cat);
        return `<button type="button" class="spot ${left > 85 || x.label === "Pad mouse" ? "label-left" : ""}" data-cat="${x.cat}" style="left:${left}%;top:${top}%" ${on ? "" : "disabled"}
          aria-label="${esc(x.label)}${on ? `, ${nProd(n)}` : ", sin productos"}" aria-pressed="false"><span class="spot-dot"></span><span class="spot-label">${esc(x.label)}</span></button>`;
      }).join("");
      svgs[v].querySelectorAll(".obj").forEach(o => o.classList.toggle("is-off", !avail(o.dataset.cat)));
    }
    let view = "desk", cat = null;
    const stops = () => [null, ...SC.spots[view].filter(x => avail(x.cat)).map(x => x.cat)];
    const camera = () => { const svg = svgs[view]; if (mqDesk.matches) { cancelAnimationFrame(svg._raf); svg.setAttribute("viewBox", DESK_VB.join(" ")); return; } tween(svg, (cat && frameFor(svg, cat)) || OVERVIEW_M); };
    const thumbs = {};
    const thumbFor = (v, c) => {
      const key = v + c; if (thumbs[key]) return thumbs[key];
      const svg = svgs[v], f = frameFor(svg, c, 1.2, 70); if (!f) return "";
      const clone = svg.cloneNode(true);
      clone.setAttribute("viewBox", f.join(" ")); clone.setAttribute("class", "obj-svg");
      clone.querySelectorAll(".obj").forEach(o => { if (o.dataset.cat !== c) o.setAttribute("opacity", ".25"); o.classList.remove("is-active", "is-picked", "is-off"); });
      clone.querySelectorAll(".glow-blob").forEach(g => g.remove());
      return (thumbs[key] = clone.outerHTML);
    };
    const drawBar = () => {
      bar.innerHTML = SC.spots[view].filter(x => avail(x.cat)).map(x => `
        <button type="button" class="obj-btn ${picks[x.cat] ? "is-picked" : ""}" data-cat="${x.cat}" aria-pressed="${cat === x.cat}">
          <span class="obj-img" aria-hidden="true">${thumbFor(view, x.cat)}${picks[x.cat] ? `<span class="obj-ok">${CHECK}</span>` : ""}</span>
          <span class="obj-name">${x.cat === "__inside" ? "Componentes" : esc(x.label)}</span>
        </button>`).join("");
    };
    const trayCard = p => {
      const on = picks[p.categoriaSlug] === p.slug;
      return `<div class="tcard">
        <a class="tcard-media" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">${p.imgs[0] ? imgTag(p.imgs[0], "", "(min-width: 1000px) 200px, 45vw") : ""}</a>
        <a class="tcard-name" href="${productUrl(p)}">${esc(p.nombre)}</a>
        <span class="tcard-meta">${esc(p.marca)}</span>
        ${priceHtml(p)}
        <button type="button" class="add ${on ? "is-on" : ""}" data-add="${p.slug}" aria-pressed="${on}">${on ? `${CHECK}En tu setup` : `${ICON.plus}Agregar`}</button></div>`;
    };
    const subFor = c => picks[c] ? `Elegiste: ${BY[picks[c]].nombre}` : `${count(c)} ${count(c) === 1 ? "opción" : "opciones"} de todas las marcas. Agrega una a tu setup.`;
    const PAGE_N = () => mqDesk.matches ? 12 : 4;
    let shownList = [];
    const drawMore = n => { const more = $(".tray-more", root), rest = Math.min(shownList.length, 24) - n; more.hidden = rest <= 0; more.textContent = `Ver ${Math.min(rest, 4)} más`; };
    const drawTray = () => {
      let list, title, sub, link;
      if (cat) { list = pool.filter(p => p.categoriaSlug === cat); title = label(cat); sub = subFor(cat); link = `catalogo.html?cat=${cat}`; }
      else if (view === "inside") { list = pool.filter(p => COMP_CATS.includes(p.categoriaSlug)); title = "Componentes"; sub = "Elige una pieza del PC para ver sus opciones."; link = "catalogo.html?linea=c"; }
      else { list = V.featured.map(x => BY[x]).filter(Boolean); title = "Arma tu setup"; sub = "Recorre el escritorio y agrega un producto por objeto, de la marca que quieras. Al final lo compras todo junto."; link = "catalogo.html"; }
      if (cat || view === "inside") list = list.sort((x, y) => scoreP(y) - scoreP(x) || (y.precio || 0) - (x.precio || 0));
      shownList = list;
      const shown = list.slice(0, PAGE_N());
      $(".tray-title", root).textContent = title;
      $(".tray-sub", root).textContent = sub;
      const all = $(".tray-all", root); all.href = link; all.textContent = list.length > shown.length ? `Ver los ${list.length}` : "Ver en el catálogo";
      const rail = $(".tray-rail", root);
      rail.innerHTML = shown.map(trayCard).join("") || `<p class="note">Aún no hay productos aquí. Escríbenos y lo conseguimos.</p>`;
      drawMore(shown.length);
      if (!reduced()) { rail.classList.remove("swap"); void rail.offsetWidth; rail.classList.add("swap"); }
    };
    const mark = () => {
      stage.querySelectorAll(".spot").forEach(x => { const on = x.dataset.cat === cat; x.classList.toggle("is-active", on); x.classList.toggle("is-picked", !!picks[x.dataset.cat]); x.setAttribute("aria-pressed", on); });
      stage.querySelectorAll(".obj").forEach(o => { o.classList.toggle("is-active", o.dataset.cat === cat); o.classList.toggle("is-picked", !!picks[o.dataset.cat]); });
      stage.classList.toggle("has-active", !!cat);
      bar.querySelectorAll(".obj-btn").forEach(c => c.setAttribute("aria-pressed", c.dataset.cat === cat));
      const st = stops(), i = st.indexOf(cat);
      camLabel.innerHTML = cat
        ? `<strong>${esc(label(cat))}</strong><span>${picks[cat] ? `${CHECK}Elegido` : `${i} de ${st.length - 1}`}</span>`
        : `<strong>${view === "inside" ? "Tu PC por dentro" : "Tu setup"}</strong><span>Desliza o toca las flechas</span>`;
      stage.querySelector('[data-step="-1"]').disabled = i <= 0;
      stage.querySelector('[data-step="1"]').disabled = i >= st.length - 1;
    };
    const setView = v => {
      view = v; cat = null; stage.dataset.view = v;
      $(".layer-desk", stage).inert = v !== "desk"; $(".layer-inside", stage).inert = v !== "inside";
      back.hidden = v !== "inside";
      drawBar(); mark(); drawTray(); camera();
    };
    const select = c => {
      if (c === "__inside") return setView("inside");
      if (c && COMP_CATS.includes(c) && view !== "inside") setView("inside");
      cat = c || null; mark(); drawTray(); camera();
    };
    const step = d => { const st = stops(), i = st.indexOf(cat); const n = st[Math.max(0, Math.min(st.length - 1, i + d))]; if (n !== cat) select(n); };
    stage.addEventListener("click", e => {
      if (stage._swiped) { stage._swiped = false; return; }
      const sb = e.target.closest("[data-step]"); if (sb) { step(+sb.dataset.step); return; }
      if (e.target.closest(".back")) { setView("desk"); return; }
      const sp = e.target.closest(".spot"); if (sp) { select(cat === sp.dataset.cat ? null : sp.dataset.cat); return; }
      const o = e.target.closest(".obj"); if (o && !o.classList.contains("is-off")) select(cat === o.dataset.cat ? null : o.dataset.cat);
    });
    let x0 = null, y0 = null;
    stage.addEventListener("pointerdown", e => { x0 = e.clientX; y0 = e.clientY; stage.classList.add("touched"); });
    stage.addEventListener("pointerup", e => {
      if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { stage._swiped = true; step(dx < 0 ? 1 : -1); setTimeout(() => { stage._swiped = false; }, 60); }
    });
    bar.addEventListener("click", e => { const c = e.target.closest(".obj-btn"); if (c) select(cat === c.dataset.cat ? null : c.dataset.cat); });
    document.addEventListener("keydown", e => {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape" && view === "inside") setView("desk");
      if (e.target === document.body && (e.key === "ArrowRight" || e.key === "ArrowLeft")) step(e.key === "ArrowRight" ? 1 : -1);
    });
    mqDesk.addEventListener("change", () => { camera(); drawTray(); });

    /* ---- total del setup + resumen ---- */
    const sum = document.createElement("div"); sum.className = "build-bar"; sum.hidden = true; document.body.append(sum);
    const dlg = document.createElement("dialog"); dlg.className = "summary"; dlg.setAttribute("aria-labelledby", "sum-title"); document.body.append(dlg);
    const totals = () => { const items = Object.entries(picks).map(([c, x]) => ({ c, p: BY[x] })); const priced = items.filter(i => i.p.precio); return { items, total: priced.reduce((a, i) => a + i.p.precio, 0), pending: items.length - priced.length }; };
    const waSetup = () => { const { items, total, pending } = totals();
      return waLink(`Hola, quiero pedir este setup:\n${items.map(({ c, p }) => `- ${label(c)}: ${p.nombre} (${p.precio ? money(p.precio) : "bajo pedido"}) ${p.url}`).join("\n")}\nTotal: ${money(total)}${pending ? ` + ${pending} bajo pedido por cotizar` : ""}`); };
    const drawSum = () => {
      const { items, total, pending } = totals();
      sum.hidden = !items.length; document.body.classList.toggle("has-build", !!items.length);
      sum.innerHTML = `
        <button type="button" class="bb-open" data-summary aria-haspopup="dialog">
          <span class="bb-thumbs">${items.slice(0, 4).map(({ p }) => `<span>${imgTag(p.imgs[0], "", "40px")}</span>`).join("")}</span>
          <span class="bb-text"><small>Tu setup, ${nProd(items.length)}</small><strong>${money(total)}${pending ? " + bajo pedido" : ""}</strong></span>
        </button>
        <button type="button" class="btn btn-primary" data-buy-setup>${window.Cart?.icon || ""}<span>Comprar setup</span></button>`;
      dlg.innerHTML = `
        <div class="sum-head"><h2 id="sum-title">Tu setup</h2><button class="icon-btn" type="button" data-close aria-label="Cerrar">${ICON.close}</button></div>
        <ul class="sum-list">${items.map(({ c, p }) => `
          <li><span class="sum-img">${imgTag(p.imgs[0], "", "64px")}</span>
            <span class="sum-name"><small>${esc(label(c))}</small>${esc(p.nombre)}</span>
            ${priceHtml(p)}
            <button class="icon-btn" type="button" data-remove="${c}" aria-label="Quitar ${esc(p.nombre)}">${ICON.close}</button></li>`).join("")}</ul>
        <div class="sum-foot">
          <p class="sum-total"><span>Total</span><strong>${money(total)}</strong></p>
          ${pending ? `<p class="note">Más ${pending} bajo pedido: te confirmamos el precio por WhatsApp.</p>` : ""}
          <button class="btn btn-primary btn-block btn-lg" type="button" data-buy-setup>${window.Cart?.icon || ""}<span>Comprar este setup</span></button>
          <a class="btn btn-wa btn-block" href="${waSetup()}" target="_blank" rel="noopener">${ICON.chat}<span>Prefiero pedirlo por WhatsApp</span></a>
          <button class="btn btn-ghost btn-block" type="button" data-clear-setup>Vaciar setup</button>
        </div>`;
    };
    const refreshAdds = () => root.querySelectorAll("[data-add]").forEach(btn => {
      const on = picks[BY[btn.dataset.add].categoriaSlug] === btn.dataset.add;
      btn.classList.toggle("is-on", on); btn.setAttribute("aria-pressed", on);
      btn.innerHTML = on ? `${CHECK}En tu setup` : `${ICON.plus}Agregar`;
    });
    const changed = () => { mem.set(picks); drawSum(); drawBar(); mark(); refreshAdds(); if (cat) $(".tray-sub", root).textContent = subFor(cat); };
    root.addEventListener("click", e => {
      if (e.target.closest(".tray-more")) { const rail = $(".tray-rail", root), n = rail.children.length; rail.insertAdjacentHTML("beforeend", shownList.slice(n, Math.min(n + 4, 24)).map(trayCard).join("")); drawMore(rail.children.length); return; }
      const a = e.target.closest("[data-add]"); if (!a) return;
      const p = BY[a.dataset.add], c = p.categoriaSlug;
      if (picks[c] === p.slug) delete picks[c]; else picks[c] = p.slug;
      changed();
      if (picks[c] && !reduced()) { sum.classList.remove("bump"); void sum.offsetWidth; sum.classList.add("bump"); }
    });
    document.addEventListener("click", e => {
      if (e.target.closest("[data-summary]")) dlg.showModal();
      const r = e.target.closest("[data-remove]"); if (r) { delete picks[r.dataset.remove]; changed(); if (!Object.keys(picks).length) dlg.close(); }
      if (e.target.closest("[data-clear-setup]")) { picks = {}; changed(); dlg.close(); }
      if (e.target.closest("[data-buy-setup]")) { Object.values(picks).forEach(x => window.Cart?.ensure(x)); if (dlg.open) dlg.close(); window.Cart?.open(); }
    });
    dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
    drawSum();
    // entrada directa a un objeto desde la home: setup.html#monitores
    const want = decodeURIComponent(location.hash.slice(1));
    if (want === "componentes" || (COMP_CATS.includes(want) && avail(want))) { setView("inside"); if (want !== "componentes") select(want); }
    else { setView("desk"); if (want && avail(want)) select(want); }
  }

  /* vista previa viva en la home: la misma escena, cada objeto lleva al armador ya encuadrado en él */
  function setupPreview(el) {
    if (!el || !SC) return;
    el.innerHTML = `
      <a class="sp-scene rgb" href="setup.html" aria-label="Abrir el armador de setup">${SC.desk}</a>
      <div class="sp-copy">
        <h2 id="setups-t">Arma tu setup</h2>
        <p>Recorre un escritorio, elige un producto por objeto, de cualquier marca, y te damos el total. Lo compras todo junto o lo pides por WhatsApp.</p>
        <a class="btn btn-primary btn-lg" href="setup.html">Empezar a armar</a>
      </div>`;
    el.querySelectorAll(".obj").forEach(o => { const c = o.dataset.cat; o.addEventListener("click", ev => { ev.preventDefault(); location.href = `setup.html#${c === "__inside" ? "componentes" : c}`; }); });
  }

  function start() {
    header(); footer(); search();
    ({ home, catalogo: catalog, producto: product, marca: brand, setup }[document.body.dataset.page] || (() => {}))();
    window.Cart?.init({ key: "viva-cart-p6", img: imgTag });
    photos();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
