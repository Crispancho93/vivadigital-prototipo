/* Carrito y pago SIMULADO, compartido por los 4 prototipos.
   - No se cobra nada ni se envía ningún pedido: es una demostración del flujo.
   - No se escribe ningún dato de pago: las tarjetas son de prueba y se eligen, no se digitan.
   - Solo el carrito se guarda en el navegador (localStorage, con respaldo en memoria).
   Uso:  Cart.init({ key: "viva-cart-p1", img: (path, alt, sizes) => "<img …>" })
   Marcado que activa el módulo:
     [data-cart-open]        abre el carrito (el botón del encabezado)
     [data-cart-count]       recibe el número de unidades
     [data-cart-add="slug"]  agrega un producto con precio                                         */
(() => {
  "use strict";
  const V = window.VIVA;
  if (!V) return;
  const BY = Object.fromEntries(V.products.map(p => [p.slug, p]));
  const nf = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
  const money = n => nf.format(n);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Valores de ejemplo para el prototipo (no son condiciones reales del negocio)
  const SHIP_FEE = 12000, FREE_FROM = 500000, MAX_QTY = 10;

  const I = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const ICON = {
    cart: I('<path d="M3 4h2.2l2 11h10.4l1.9-8H6.2"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>'),
    close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
    back: I('<path d="m15 6-6 6 6 6"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    minus: I('<path d="M5 12h14"/>'),
    check: I('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    chat: I('<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20z"/>'),
    lock: I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  };

  let opts = { key: "viva-cart", img: () => "" };
  let items = [];                       // [{ slug, qty }]
  let dlg = null, toastEl = null, toastT = 0;
  const flow = {
    step: "cart",                       // cart | delivery | payment | processing | done
    delivery: { metodo: "domicilio", nombre: "Cliente de prueba", tel: "300 000 0000", ciudad: "Medellín", dir: "Calle 10 # 40-20, El Poblado" },
    pay: { metodo: "tarjeta-ok", banco: "Banco de ejemplo A" },
    errors: {}, payError: "", order: null,
  };

  /* ---------- estado ---------- */
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(opts.key)) || []; } catch { return []; } },
    set(v) { try { localStorage.setItem(opts.key, JSON.stringify(v)); } catch { /* sin almacenamiento: queda en memoria */ } },
  };
  const valid = () => items.filter(i => BY[i.slug]?.precio);
  const count = () => valid().reduce((a, i) => a + i.qty, 0);
  const subtotal = () => valid().reduce((a, i) => a + BY[i.slug].precio * i.qty, 0);
  const shipping = () => (flow.delivery.metodo === "domicilio" && subtotal() > 0 && subtotal() < FREE_FROM) ? SHIP_FEE : 0;
  const total = () => subtotal() + shipping();
  const maxQty = p => Math.min(MAX_QTY, p.stock || MAX_QTY);

  function changed() {
    store.set(items);
    document.querySelectorAll("[data-cart-count]").forEach(el => { const n = count(); el.textContent = n; el.hidden = !n; });
    document.querySelectorAll("[data-cart-open]").forEach(b => b.setAttribute("aria-label", `Carrito, ${count()} ${count() === 1 ? "producto" : "productos"}`));
    document.dispatchEvent(new CustomEvent("cart:change", { detail: { count: count(), total: subtotal() } }));
    if (dlg?.open) render();
  }
  function add(slug, qty = 1, o = {}) {
    const p = BY[slug]; if (!p?.precio) return false;
    const it = items.find(i => i.slug === slug);
    if (it) it.qty = Math.min(maxQty(p), it.qty + qty); else items.push({ slug, qty: Math.min(maxQty(p), qty) });
    changed();
    if (!o.silent) toast(`Agregado: ${p.nombre}`);
    document.querySelectorAll(".cart-badge").forEach(b => { if (reduced()) return; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });
    return true;
  }
  // deja el producto en el carrito sin sumar unidades si ya estaba (para "Comprar setup")
  function ensure(slug) { const p = BY[slug]; if (!p?.precio) return false; if (!items.some(i => i.slug === slug)) items.push({ slug, qty: 1 }); changed(); return true; }
  function setQty(slug, q) {
    const p = BY[slug], it = items.find(i => i.slug === slug); if (!it || !p) return;
    if (q <= 0) items = items.filter(i => i.slug !== slug); else it.qty = Math.min(maxQty(p), q);
    changed();
  }
  const clear = () => { items = []; changed(); };

  /* ---------- aviso al agregar ---------- */
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "cart-toast"; toastEl.setAttribute("role", "status"); toastEl.hidden = true;
      document.body.append(toastEl);
      toastEl.addEventListener("click", e => { if (e.target.closest("[data-toast-open]")) { toastEl.hidden = true; open(); } });
    }
    toastEl.innerHTML = `<span class="cart-toast-text">${esc(text)}</span><button type="button" data-toast-open>Ver carrito</button>`;
    toastEl.hidden = false;
    toastEl.classList.remove("in"); void toastEl.offsetWidth; toastEl.classList.add("in");
    clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 4200);
  }

  /* ---------- WhatsApp (alternativa al pago) ---------- */
  function waText() {
    const lines = valid().map(i => { const p = BY[i.slug]; return `- ${p.nombre} x${i.qty} (${money(p.precio * i.qty)}) ${p.url}`; });
    return `https://wa.me/${V.whatsapp}?text=${encodeURIComponent(`Hola, quiero pedir:\n${lines.join("\n")}\nSubtotal: ${money(subtotal())}`)}`;
  }

  /* ---------- diálogo ---------- */
  const STEPS = [["cart", "Carrito"], ["delivery", "Entrega"], ["payment", "Pago"]];
  const stepIndex = s => ({ cart: 0, delivery: 1, payment: 2, processing: 2, done: 3 }[s]);

  function ensureDialog() {
    if (dlg) return dlg;
    dlg = document.createElement("dialog");
    dlg.className = "cart"; dlg.setAttribute("aria-labelledby", "cart-title");
    document.body.append(dlg);
    dlg.addEventListener("click", onClick);
    dlg.addEventListener("input", onInput);
    dlg.addEventListener("change", onChange);
    dlg.addEventListener("cancel", e => { if (flow.step === "processing") e.preventDefault(); });
    dlg.addEventListener("close", () => { document.documentElement.style.overflow = ""; if (flow.step === "done" || flow.step === "processing") { flow.step = "cart"; flow.order = null; } });
    return dlg;
  }
  function open(step) {
    document.querySelectorAll("dialog.sheet[open]").forEach(d => d.close());
    ensureDialog();
    if (step) flow.step = step;
    else if (flow.step === "done" || flow.step === "processing") flow.step = "cart";
    if (!count() && flow.step !== "done") flow.step = "cart";
    render();
    if (!dlg.open) dlg.showModal();
    document.documentElement.style.overflow = "hidden";
    focusTitle();
  }
  const close = () => { if (dlg?.open && flow.step !== "processing") dlg.close(); };
  const focusTitle = () => dlg.querySelector("#cart-title")?.focus({ preventScroll: true });
  const go = step => { flow.step = step; flow.errors = {}; render(); focusTitle(); dlg.querySelector(".cart-body")?.scrollTo(0, 0); };

  function head(title, showBack) {
    const idx = stepIndex(flow.step);
    return `
      <div class="cart-head">
        ${showBack ? `<button class="icon-btn" type="button" data-back aria-label="Volver">${ICON.back}</button>` : ""}
        <h2 id="cart-title" tabindex="-1">${esc(title)}</h2>
        <button class="icon-btn" type="button" data-close aria-label="Cerrar carrito" ${flow.step === "processing" ? "disabled" : ""}>${ICON.close}</button>
      </div>
      ${idx <= 2 ? `<ol class="cart-steps" aria-label="Pasos de la compra">${STEPS.map(([, label], i) => `
        <li class="${i < idx ? "is-done" : i === idx ? "is-now" : ""}" ${i === idx ? 'aria-current="step"' : ""}><span class="cart-step-n">${i < idx ? ICON.check : i + 1}</span>${label}</li>`).join("")}</ol>` : ""}`;
  }
  const sim = `<p class="cart-sim"><span>${ICON.lock}</span><span><strong>Modo de prueba.</strong> No se cobra nada ni se envía ningún pedido. No escribas datos de pago reales.</span></p>`;

  function lineHtml({ slug, qty }) {
    const p = BY[slug];
    return `
      <li class="cart-item">
        <span class="cart-img">${opts.img(p.imgs[0], "", "64px")}</span>
        <span class="cart-info">
          <span class="cart-name">${esc(p.nombre)}</span>
          <span class="cart-unit">${money(p.precio)} c/u</span>
          <span class="qty" role="group" aria-label="Cantidad de ${esc(p.nombre)}">
            <button type="button" data-qty="${slug}" data-d="-1" aria-label="Quitar una unidad">${ICON.minus}</button>
            <output aria-live="polite">${qty}</output>
            <button type="button" data-qty="${slug}" data-d="1" aria-label="Agregar una unidad" ${qty >= maxQty(p) ? "disabled" : ""}>${ICON.plus}</button>
          </span>
        </span>
        <span class="cart-side"><strong class="cart-money">${money(p.precio * qty)}</strong><button type="button" class="cart-link" data-remove="${slug}">Quitar</button></span>
      </li>`;
  }
  function summary(showShip) {
    const sub = subtotal(), ship = shipping();
    return `
      <div class="cart-lines">
        <p class="cart-line"><span>Subtotal (${count()} ${count() === 1 ? "producto" : "productos"})</span><span class="cart-money">${money(sub)}</span></p>
        ${showShip ? `<p class="cart-line"><span>Envío</span><span class="cart-money">${flow.delivery.metodo === "tienda" ? "Recoges en tienda" : ship ? money(ship) : "Gratis"}</span></p>
        <p class="cart-line cart-total"><span>Total</span><span class="cart-money">${money(total())}</span></p>` : ""}
      </div>`;
  }

  function viewCart() {
    const list = valid();
    if (!list.length) return `${head("Tu carrito", false)}
      <div class="cart-body cart-empty"><p class="cart-empty-t">Aún no hay nada aquí</p>
        <p>Agrega un producto desde su ficha y vuelve para pagarlo. Los productos bajo pedido se consultan por WhatsApp.</p>
        <a class="cart-cta" href="catalogo.html">Ver el catálogo</a></div>`;
    const sub = subtotal(), left = Math.max(0, FREE_FROM - sub), pct = Math.min(100, Math.round(sub / FREE_FROM * 100));
    return `${head("Tu carrito", false)}
      <div class="cart-body">
        <ul class="cart-list">${list.map(lineHtml).join("")}</ul>
        <div class="cart-free"><p>${left ? `Te faltan <strong>${money(left)}</strong> para envío gratis en Medellín.` : "Tienes envío gratis en Medellín."}</p><div class="meter" role="presentation"><i style="--w:${pct}%"></i></div></div>
      </div>
      <div class="cart-foot">${summary(false)}
        <button class="cart-cta" type="button" data-go="delivery">Ir a pagar</button>
        <a class="cart-alt" href="${waText()}" target="_blank" rel="noopener">${ICON.chat}Prefiero pedir por WhatsApp</a>
      </div>`;
  }
  function field(id, label, value, attrs = "", hint = "") {
    const err = flow.errors[id];
    return `<div class="field"><label for="cf-${id}">${label}</label>
      <input id="cf-${id}" name="${id}" value="${esc(value)}" ${attrs} ${err ? `aria-invalid="true" aria-describedby="cf-${id}-e"` : ""}>
      ${err ? `<p class="field-err" id="cf-${id}-e">${esc(err)}</p>` : hint ? `<p class="field-hint">${hint}</p>` : ""}</div>`;
  }
  function viewDelivery() {
    const d = flow.delivery, dom = d.metodo === "domicilio";
    return `${head("¿Cómo lo recibes?", true)}
      <div class="cart-body">
        <fieldset class="opts"><legend class="sr-only">Método de entrega</legend>
          <label class="opt"><input type="radio" name="metodo" value="domicilio" ${dom ? "checked" : ""}>
            <span><strong>Domicilio en Medellín</strong><small>1 a 2 días hábiles. ${money(SHIP_FEE)}, gratis desde ${money(FREE_FROM)}.</small></span></label>
          <label class="opt"><input type="radio" name="metodo" value="tienda" ${!dom ? "checked" : ""}>
            <span><strong>Recoger en tienda</strong><small>Sin costo. Te avisamos cuando esté listo.</small></span></label>
        </fieldset>
        <p class="field-hint">Datos de ejemplo ya escritos, puedes cambiarlos. No se envían a ningún lado.</p>
        ${field("nombre", "Nombre completo", d.nombre, 'autocomplete="off"')}
        ${field("tel", "Celular", d.tel, 'inputmode="tel" autocomplete="off"')}
        ${dom ? field("dir", "Dirección en Medellín", d.dir, 'autocomplete="off"') : ""}
        <p class="cart-note">Valores de envío y tiempos de ejemplo para el prototipo.</p>
      </div>
      <div class="cart-foot">${summary(true)}<button class="cart-cta" type="button" data-go="payment">Continuar al pago</button></div>`;
  }
  function viewPayment() {
    const p = flow.pay, ok = flow.payError;
    const opt = (v, title, sub, extra = "") => `<label class="opt"><input type="radio" name="pay" value="${v}" ${p.metodo === v ? "checked" : ""}><span><strong>${title}</strong><small>${sub}</small>${extra}</span></label>`;
    return `${head("Elige cómo pagar", true)}
      <div class="cart-body">
        ${sim}
        ${ok ? `<p class="cart-error" role="alert">${esc(ok)}</p>` : ""}
        <fieldset class="opts"><legend class="sr-only">Método de pago</legend>
          ${opt("tarjeta-ok", "Tarjeta de prueba aprobada", "Visa terminada en 4242. El pago se aprueba.")}
          ${opt("tarjeta-no", "Tarjeta de prueba rechazada", "Terminada en 0002. Sirve para ver cómo se muestra un error.")}
          ${opt("pse", "PSE, débito desde tu banco", "Simulado. Elige un banco de ejemplo.",
              `<select class="select" name="banco" aria-label="Banco de ejemplo">${["Banco de ejemplo A", "Banco de ejemplo B", "Banco de ejemplo C"].map(b => `<option ${p.banco === b ? "selected" : ""}>${b}</option>`).join("")}</select>`)}
          ${opt("nequi", "Nequi", "Simulado. Se aprueba al instante, sin abrir la app.")}
        </fieldset>
      </div>
      <div class="cart-foot">${summary(true)}<button class="cart-cta" type="button" data-pay>Pagar ${money(total())}</button></div>`;
  }
  function viewProcessing() {
    return `${head("Procesando el pago", false)}
      <div class="cart-body cart-wait"><span class="spinner" aria-hidden="true"></span><p>Estamos confirmando tu pago de prueba. No cierres esta ventana.</p></div>`;
  }
  function viewDone() {
    const o = flow.order;
    return `${head("Pedido recibido", false)}
      <div class="cart-body cart-done">
        <svg class="done-check" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="m19 33 9 9 18-20"/></svg>
        <p class="done-lead">Pago aprobado en modo de prueba</p>
        <p class="done-num">${esc(o.num)}</p>
        <p class="cart-note">Este es un pedido simulado: no se hizo ningún cobro y la tienda no recibió nada.</p>
        <ul class="done-list">${o.lines.map(l => `<li><span>${esc(l.nombre)} <small>x${l.qty}</small></span><span class="cart-money">${money(l.total)}</span></li>`).join("")}</ul>
        <div class="cart-lines">
          <p class="cart-line"><span>Envío</span><span class="cart-money">${o.ship ? money(o.ship) : o.tienda ? "Recoges en tienda" : "Gratis"}</span></p>
          <p class="cart-line cart-total"><span>Total pagado</span><span class="cart-money">${money(o.total)}</span></p>
          <p class="cart-line"><span>Pagaste con</span><span>${esc(o.metodo)}</span></p>
          <p class="cart-line"><span>Entrega</span><span>${esc(o.entrega)}</span></p>
        </div>
      </div>
      <div class="cart-foot"><button class="cart-cta" type="button" data-close>Seguir comprando</button></div>`;
  }
  function render() {
    const v = { cart: viewCart, delivery: viewDelivery, payment: viewPayment, processing: viewProcessing, done: viewDone }[flow.step]();
    dlg.innerHTML = v;
  }

  /* ---------- eventos ---------- */
  function validateDelivery() {
    const d = flow.delivery, e = {};
    if ((d.nombre || "").trim().length < 3) e.nombre = "Escribe tu nombre completo.";
    if ((d.tel || "").replace(/\D/g, "").length < 7) e.tel = "Escribe un celular de al menos 7 dígitos.";
    if (d.metodo === "domicilio" && (d.dir || "").trim().length < 5) e.dir = "Escribe la dirección de entrega.";
    flow.errors = e;
    return !Object.keys(e).length;
  }
  function pay() {
    flow.payError = ""; flow.step = "processing"; render(); focusTitle();
    const snap = valid().map(i => ({ nombre: BY[i.slug].nombre, qty: i.qty, total: BY[i.slug].precio * i.qty }));
    const ship = shipping(), tot = total(), tienda = flow.delivery.metodo === "tienda";
    const label = { "tarjeta-ok": "Visa de prueba 4242", "pse": `PSE, ${flow.pay.banco}`, "nequi": "Nequi (simulado)" }[flow.pay.metodo];
    setTimeout(() => {
      if (!dlg?.open) { flow.step = "payment"; return; }
      if (flow.pay.metodo === "tarjeta-no") {
        flow.payError = "El banco rechazó la tarjeta de prueba terminada en 0002. Elige otra tarjeta o método e inténtalo de nuevo.";
        go("payment"); return;
      }
      flow.order = { num: "VD-" + String(Date.now()).slice(-6), lines: snap, ship, total: tot, tienda, metodo: label,
        entrega: tienda ? "Recoger en tienda" : `Domicilio, ${flow.delivery.dir}` };
      items = []; changed();
      go("done");
    }, reduced() ? 600 : 1800);
  }
  function onClick(e) {
    const t = e.target;
    if (t === dlg || t.closest("[data-close]")) { close(); return; }
    if (t.closest("[data-back]")) { go(flow.step === "payment" ? "delivery" : "cart"); return; }
    const q = t.closest("[data-qty]"); if (q) { const it = items.find(i => i.slug === q.dataset.qty); if (it) setQty(it.slug, it.qty + +q.dataset.d); return; }
    const r = t.closest("[data-remove]"); if (r) { setQty(r.dataset.remove, 0); return; }
    const g = t.closest("[data-go]");
    if (g) {
      if (g.dataset.go === "payment" && !validateDelivery()) { render(); dlg.querySelector("[aria-invalid=true]")?.focus(); return; }
      go(g.dataset.go); return;
    }
    if (t.closest("[data-pay]")) pay();
  }
  function onInput(e) {
    const t = e.target;
    if (t.matches("input[name=nombre],input[name=tel],input[name=dir]")) flow.delivery[t.name] = t.value;
  }
  function onChange(e) {
    const t = e.target;
    if (t.name === "metodo") { flow.delivery.metodo = t.value; flow.errors = {}; render(); dlg.querySelector('input[name="metodo"]:checked')?.focus(); }
    if (t.name === "pay") { flow.pay.metodo = t.value; flow.payError = ""; render(); dlg.querySelector('input[name="pay"]:checked')?.focus(); }
    if (t.name === "banco") { flow.pay.banco = t.value; flow.pay.metodo = "pse"; render(); dlg.querySelector('input[name="pay"]:checked')?.focus(); }
  }

  /* ---------- arranque ---------- */
  function init(o = {}) {
    opts = { ...opts, ...o };
    items = store.get().filter(i => i && BY[i.slug] && i.qty > 0);
    changed();
    document.addEventListener("click", e => {
      const a = e.target.closest("[data-cart-add]");
      if (a) {
        e.preventDefault();
        const done = add(a.dataset.cartAdd);
        // dentro de una ventana (la ficha) el aviso queda tapado: el botón mismo confirma y lleva al carrito
        if (done && a.closest("dialog")) {
          a.removeAttribute("data-cart-add"); a.setAttribute("data-cart-open", "");
          a.classList.add("is-added"); a.innerHTML = `${ICON.check}Agregado, ver carrito`;
        }
        return;
      }
      if (e.target.closest("[data-cart-open]")) { e.preventDefault(); open(); }
    });
    addEventListener("storage", ev => { if (ev.key === opts.key) { items = store.get().filter(i => i && BY[i.slug] && i.qty > 0); changed(); } });
  }
  const buttonHtml = (cls = "icon-btn") => `<button class="${cls} cart-btn" type="button" data-cart-open aria-haspopup="dialog" aria-label="Carrito">${ICON.cart}<span class="cart-badge" data-cart-count hidden>0</span></button>`;

  window.Cart = { init, add, ensure, open, close, clear, count, subtotal, buttonHtml, icon: ICON.cart, money };
})();
