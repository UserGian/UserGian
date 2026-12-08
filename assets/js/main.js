/* =========================================================
   ATHLOIRE — Interacciones
   Catálogo, filtros, bolsa de compra, menú móvil y animaciones.
   ========================================================= */

(function () {
  "use strict";

  // ---------- Catálogo ----------
  // Para usar fotografías reales, añade `image: "assets/img/archivo.jpg"` a cada producto.
  // Prendas de las fichas técnicas de Athloire. Los precios son provisionales.
  const G = "#1d2e28", C = "#f7efca", B = "#e4d6b6", W = "#f4f4f0", N = "#1b2a4a";
  const PRODUCTS = [
    { id: 1, name: "Polo Rayas Ciprés", line: "hombre", detail: "Manga larga · 100 % algodón Pima", price: 69, image: "polo-rayas-cipres", badge: "Nuevo", colors: [G, B] },
    { id: 2, name: "Sudadera Henley Athloire", line: "hombre", detail: "Logotipo bordado en arco", price: 79, image: "henley-athloire", colors: [C, G] },
    { id: 3, name: "Short Deportivo Ciprés", line: "hombre", detail: "Ribetes beige · Running y entreno", price: 45, image: "short-cipres", colors: [G, B] },
    { id: 4, name: "Short Club Crema", line: "hombre", detail: "Algodón Pima · Cordón con remates dorados", price: 49, image: "short-club-crema", colors: [C, G] },
    { id: 5, name: "Musculosa Arena", line: "hombre", detail: "Algodón, poliéster y viscosa", price: 35, image: "musculosa-arena", colors: [B] },
    { id: 6, name: "Pantalón Loire", line: "mujer", detail: "85 % algodón · 15 % elastano", price: 65, image: "pantalon-loire", badge: "Nuevo", colors: [C] },
    { id: 7, name: "Falda-short Club", line: "mujer", detail: "Con short interior · Ribetes ciprés", price: 55, image: "falda-short-club", colors: [C, G] },
    { id: 8, name: "Polo Ciprés", line: "mujer", detail: "100 % algodón Pima · Cuello de canalé", price: 55, image: "polo-cipres-mujer", colors: [G, C] },
    { id: 9, name: "Short Ribeteado Blanco", line: "mujer", detail: "90 % nylon reciclado · Secado rápido", price: 45, image: "short-blanco", colors: [W, G] },
  ];

  const LINE_NAMES = { hombre: "Hombre", mujer: "Mujer" };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const fmt = (n) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

  // ---------- Render de productos ----------
  const grid = $("#products");

  const img = (p, lazy = true) =>
    `<img src="assets/img/${p.image}.jpg" alt="${p.name}" width="900" height="1125"${lazy ? ' loading="lazy"' : ""}>`;

  function renderProducts(filter = "all") {
    const list = filter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.line === filter);
    grid.innerHTML = list
      .map(
        (p, i) => `
      <article class="product" style="animation-delay:${i * 60}ms">
        <div class="product__media">
          ${p.badge ? `<span class="product__badge">${p.badge}</span>` : ""}
          ${img(p)}
          <button class="product__add" data-add="${p.id}">Añadir a la bolsa</button>
        </div>
        <div class="product__info">
          <div>
            <h3 class="product__name">${p.name}</h3>
            <p class="product__meta">${LINE_NAMES[p.line]} · ${p.detail}</p>
            <div class="product__swatches" aria-label="Colores disponibles">
              ${p.colors.map((c) => `<span class="swatch" style="background:${c}"></span>`).join("")}
            </div>
          </div>
          <span class="product__price">${fmt(p.price)}</span>
        </div>
      </article>`
      )
      .join("");
  }

  function setFilter(filter) {
    $$(".filter").forEach((b) => {
      const active = b.dataset.filter === filter;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    renderProducts(filter);
  }

  $$(".filter").forEach((btn) => btn.addEventListener("click", () => setFilter(btn.dataset.filter)));
  $$("[data-filter-link]").forEach((a) =>
    a.addEventListener("click", () => setFilter(a.dataset.filterLink))
  );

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

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (btn) addToCart(Number(btn.dataset.add));
  });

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

  // ---------- Animación al aparecer ----------
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.15 }
    );
    $$(".reveal").forEach((el) => io.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  // ---------- Inicio ----------
  $("#year").textContent = new Date().getFullYear();
  renderProducts();
  renderCart();
})();
