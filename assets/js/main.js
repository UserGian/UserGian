/* =========================================================
   ATHLOIRE — Interacciones
   Catálogo, filtros, bolsa de compra, menú móvil y animaciones.
   ========================================================= */

(function () {
  "use strict";

  // ---------- Catálogo ----------
  // Prendas de las fichas técnicas de Athloire. Los precios son provisionales.
  const G = "#1d2e28", C = "#f7efca";
  const PRODUCTS = [
    { id: 1, name: "Polo Rayas Ciprés", line: "hombre", cat: "polos", detail: "Manga larga · ATHLOIRE bordado", price: 69, image: "p-polo-rayas", alt: "d-cuello-polo", badge: "Nuevo", colors: [G, C] },
    { id: 2, name: "Short Club Crema", line: "hombre", cat: "shorts", detail: "Cordón trenzado con remates dorados", price: 49, image: "p-short-club", alt: "d-cordon", badge: "Nuevo", colors: [C, G] },
    { id: 3, name: "Polo ATH", line: "hombre", cat: "polos", detail: "Manga larga · Tapeta verde ciprés", price: 65, image: "p-polo-ath", colors: [C, G] },
    { id: 4, name: "Polo Diplomático", line: "hombre", cat: "polos", detail: "Rayas finas · ATH bordado en dorado", price: 69, image: "p-polo-diplomatico", colors: [C] },
    { id: 5, name: "Sudadera Athloire", line: "hombre", cat: "sudaderas", detail: "Logotipo bordado en arco", price: 79, image: "p-henley", colors: [C, G] },
    { id: 6, name: "Polo de Punto Athloire", line: "hombre", cat: "polos", detail: "Cuello verde con ribete crema", price: 85, image: "p-polo-punto", badge: "Nuevo", colors: [C, G] },
    { id: 7, name: "Pantalón Loire", line: "mujer", cat: "pantalones", detail: "85 % algodón · 15 % elastano", price: 65, image: "p-pantalon-loire", badge: "Nuevo", colors: [C] },
    { id: 8, name: "Falda Club", line: "mujer", cat: "faldas", detail: "Cintura a rayas · Ribetes ciprés", price: 55, image: "p-falda-club", badge: "Nuevo", colors: [C, G] },
    { id: 9, name: "Skort Athloire", line: "mujer", cat: "faldas", detail: "Short interior · Bordado de hojas", price: 59, image: "p-skort-athloire", colors: [C, G] },
    { id: 10, name: "Short ATH", line: "mujer", cat: "shorts", detail: "Cintura verde con ATH en dorado", price: 45, image: "p-short-ath", alt: "d-cintura-ath", colors: [C, G] },
    { id: 11, name: "Top Deportivo Club", line: "mujer", cat: "tops", detail: "Ribetes y banda verde ciprés", price: 42, image: "p-top-deportivo", badge: "Nuevo", colors: [C, G] },
    { id: 12, name: "Musculosa Athloire", line: "mujer", cat: "tops", detail: "Tejido acanalado · Ribete ciprés", price: 39, image: "p-musculosa", colors: [C, G] },
  ];
  // Orden del carrusel de novedades
  const NEW_IN = [8, 1, 7, 6, 11, 2, 9, 4];
  const FREE_SHIPPING = 80;

  const LINE_NAMES = { hombre: "Hombre", mujer: "Mujer" };
  const CAT_NAMES = { polos: "Polos", shorts: "Shorts", faldas: "Faldas y skorts", tops: "Tops y musculosas", pantalones: "Pantalones", sudaderas: "Sudaderas" };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const fmt = (n) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

  // ---------- Render de productos ----------
  const grid = $("#products");
  const rail = $("#rail");

  const img = (p, lazy = true) =>
    `<img src="assets/img/${p.image}.jpg" alt="${p.name}" width="800" height="1000"${lazy ? ' loading="lazy"' : ""}>`;

  const card = (p, i = 0) => `
      <article class="product" style="animation-delay:${i * 50}ms">
        <div class="product__media">
          ${p.badge ? `<span class="product__badge">${p.badge}</span>` : ""}
          ${img(p)}
          ${p.alt ? `<img class="product__alt" src="assets/img/${p.alt}.jpg" alt="" loading="lazy" aria-hidden="true">` : ""}
          <button class="product__add" data-add="${p.id}" aria-label="Añadir ${p.name} a la bolsa">Añadir a la bolsa</button>
        </div>
        <div class="product__info">
          <div class="product__row">
            <h3 class="product__name">${p.name}</h3>
            <span class="product__price">${fmt(p.price)}</span>
          </div>
          <p class="product__meta">${LINE_NAMES[p.line]} · ${p.detail}</p>
          <div class="product__swatches" aria-label="${p.colors.length} colores">
            ${p.colors.map((c) => `<span class="swatch" style="background:${c}"></span>`).join("")}
          </div>
        </div>
      </article>`;

  const state = { line: "all", cat: "all" };

  function renderProducts() {
    const list = PRODUCTS.filter(
      (p) => (state.line === "all" || p.line === state.line) && (state.cat === "all" || p.cat === state.cat)
    );
    grid.innerHTML = list.length
      ? list.map(card).join("")
      : `<p class="products__empty">No hay prendas en esta selección todavía.</p>`;
    const parts = [];
    if (state.cat !== "all") parts.push(CAT_NAMES[state.cat]);
    if (state.line !== "all") parts.push(LINE_NAMES[state.line]);
    $("#shop-title").textContent = parts.length ? parts.join(" · ") : "Toda la colección";
    $("#shop-count").textContent = `${list.length} ${list.length === 1 ? "prenda" : "prendas"}`;
  }

  function setFilter(next) {
    Object.assign(state, next);
    $$("[data-filter-line]").forEach((b) => {
      const active = b.dataset.filterLine === state.line;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    $("#cat-select").value = state.cat;
    renderProducts();
  }

  $$("[data-filter-line]").forEach((btn) =>
    btn.addEventListener("click", () => setFilter({ line: btn.dataset.filterLine }))
  );
  $("#cat-select").addEventListener("change", (e) => setFilter({ cat: e.target.value }));

  // ---------- Menú desplegable ----------
  const megaItems = $$("[data-mega]");
  let megaTimer;
  function closeMega() {
    megaItems.forEach((m) => {
      m.classList.remove("is-open");
      $(".nav__link", m).setAttribute("aria-expanded", "false");
    });
  }
  function openMega(item) {
    clearTimeout(megaTimer);
    megaItems.forEach((m) => m !== item && m.classList.remove("is-open"));
    item.classList.add("is-open");
    $(".nav__link", item).setAttribute("aria-expanded", "true");
  }
  megaItems.forEach((item) => {
    item.addEventListener("mouseenter", () => openMega(item));
    item.addEventListener("mouseleave", () => { megaTimer = setTimeout(closeMega, 150); });
    item.addEventListener("focusin", () => openMega(item));
    item.addEventListener("focusout", (e) => { if (!item.contains(e.relatedTarget)) closeMega(); });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMega(); });

  // Enlaces del menú, portada y categorías que abren la tienda ya filtrada
  $$("a[data-line], a[data-cat]").forEach((a) =>
    a.addEventListener("click", () => {
      setFilter({ line: a.dataset.line || "all", cat: a.dataset.cat || "all" });
      closeMega();
    })
  );

  // ---------- Carrusel de novedades ----------
  rail.innerHTML = NEW_IN.map((id) => card(PRODUCTS.find((p) => p.id === id))).join("");
  const prev = $('[data-rail="prev"]'), next = $('[data-rail="next"]');
  const step = () => (rail.firstElementChild ? rail.firstElementChild.offsetWidth + 20 : 300);
  prev.addEventListener("click", () => rail.scrollBy({ left: -step() }));
  next.addEventListener("click", () => rail.scrollBy({ left: step() }));
  function railButtons() {
    prev.disabled = rail.scrollLeft < 4;
    next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 4;
  }
  rail.addEventListener("scroll", railButtons, { passive: true });
  window.addEventListener("resize", railButtons);
  railButtons();

  // ---------- Anuncios rotativos ----------
  const notes = $$("#announcement p");
  let noteIdx = 0;
  if (notes.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => {
      notes[noteIdx].classList.remove("is-active");
      noteIdx = (noteIdx + 1) % notes.length;
      notes[noteIdx].classList.add("is-active");
    }, 4500);
  }

  // ---------- Bolsa de compra ----------
  const STORAGE_KEY = "athloire-cart";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch (_) { cart = []; }
  cart = Array.isArray(cart) ? cart.filter((i) => PRODUCTS.some((p) => p.id === i.id)) : [];

  const cartEl = $("#cart");
  const overlay = $("#overlay");
  const itemsEl = $("#cart-items");
  const emptyEl = $("#cart-empty");
  const totalEl = $("#cart-total");
  const countEl = $("#cart-count");

  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (_) {}
  }

  function renderCart() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const total = cart.reduce((s, i) => s + i.qty * PRODUCTS.find((p) => p.id === i.id).price, 0);
    countEl.textContent = count;
    const missing = Math.max(0, FREE_SHIPPING - total);
    $("#cart-ship p").textContent = missing
      ? `Te faltan ${fmt(missing)} para el envío gratuito.`
      : "Tu pedido tiene envío gratuito.";
    $("#cart-ship span").style.width = `${Math.min(100, (total / FREE_SHIPPING) * 100)}%`;
    totalEl.textContent = fmt(total);
    emptyEl.hidden = cart.length > 0;
    $("#checkout").disabled = cart.length === 0;

    itemsEl.innerHTML = cart
      .map((item) => {
        const p = PRODUCTS.find((x) => x.id === item.id);
        return `
        <li class="cart-item">
          <div class="cart-item__thumb">${img(p)}</div>
          <div>
            <p class="cart-item__name">${p.name}</p>
            <p class="cart-item__meta">${LINE_NAMES[p.line]} · ${fmt(p.price)}</p>
            <div class="qty">
              <button data-dec="${p.id}" aria-label="Restar una unidad">−</button>
              <span>${item.qty}</span>
              <button data-inc="${p.id}" aria-label="Añadir una unidad">+</button>
            </div>
          </div>
          <button class="cart-item__remove" data-remove="${p.id}">Quitar</button>
        </li>`;
      })
      .join("");
    saveCart();
  }

  function addToCart(id) {
    const item = cart.find((i) => i.id === id);
    item ? item.qty++ : cart.push({ id, qty: 1 });
    renderCart();
    countEl.classList.add("bump");
    setTimeout(() => countEl.classList.remove("bump"), 400);
    toast(`${PRODUCTS.find((p) => p.id === id).name} añadido a la bolsa`);
  }

  function changeQty(id, delta) {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
    renderCart();
  }

  let lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("is-visible"));
    cartEl.classList.add("is-open");
    cartEl.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $("#cart-close").focus();
  }

  function closeCart() {
    overlay.classList.remove("is-visible");
    cartEl.classList.remove("is-open");
    cartEl.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(() => (overlay.hidden = true), 400);
    if (lastFocus) lastFocus.focus();
  }

  [grid, rail].forEach((el) =>
    el.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add]");
      if (btn) addToCart(Number(btn.dataset.add));
    })
  );

  itemsEl.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.inc) changeQty(Number(t.dataset.inc), 1);
    if (t.dataset.dec) changeQty(Number(t.dataset.dec), -1);
    if (t.dataset.remove) changeQty(Number(t.dataset.remove), -Infinity);
  });

  $("#cart-open").addEventListener("click", openCart);
  $("#cart-close").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cartEl.classList.contains("is-open")) closeCart();
  });

  $("#checkout").addEventListener("click", () => {
    toast("Pasarela de pago próximamente");
  });

  // ---------- Toast ----------
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
  }

  // ---------- Menú móvil ----------
  const burger = $("#burger");
  const mobileNav = $("#mobile-nav");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", String(!open));
    mobileNav.classList.toggle("is-open", !open);
  });
  $$("a", mobileNav).forEach((a) =>
    a.addEventListener("click", () => {
      burger.setAttribute("aria-expanded", "false");
      mobileNav.classList.remove("is-open");
    })
  );

  // ---------- Cabecera al hacer scroll ----------
  const header = $("#header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Newsletter ----------
  $("#newsletter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#email");
    const msg = $("#newsletter-msg");
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    msg.textContent = ok
      ? "Gracias por unirte al club Athloire."
      : "Por favor, introduce un correo electrónico válido.";
    if (ok) input.value = "";
  });

  // ---------- Inicio ----------
  $("#year").textContent = new Date().getFullYear();
  renderProducts();
  renderCart();
})();
