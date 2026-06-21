/* ===================================================================
   FERN & FOLD — script.js
   No build tools, no frameworks. Pure DOM + localStorage.

   IMPORTANT: Product data lives in this file as a plain JS array
   (PRODUCTS, below) — it is NOT fetched from a separate JSON file.
   That means this site works fine even if you just double-click
   index.html. (fetch() to a local .json file is what breaks with
   CORS errors when there's no server — we are deliberately avoiding
   that here.)
   =================================================================== */

/* ---------------------------------------------------------------
   1. PRODUCT DATA — edit this array to add/remove/change products.
   --------------------------------------------------------------- */
const PRODUCTS = [
  { id: 1, name: "Linen Wrap Dress", category: "Dresses", price: 2499, oldPrice: 3199, badge: "sale",
    img: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80" },
  { id: 2, name: "Satin Slip Dress", category: "Dresses", price: 3899, oldPrice: null, badge: "new",
    img: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=80" },
  { id: 3, name: "Tiered Midi Dress", category: "Dresses", price: 2899, oldPrice: null, badge: null,
    img: "https://images.unsplash.com/photo-1496217590455-aa63a8350eea?auto=format&fit=crop&w=600&q=80" },
  { id: 4, name: "Ribbed Knit Top", category: "Tops", price: 1299, oldPrice: null, badge: "bestseller",
    img: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=600&q=80" },
  { id: 5, name: "Oversized Cotton Shirt", category: "Tops", price: 1799, oldPrice: null, badge: null,
    img: "https://images.unsplash.com/photo-1551489186-cf8726f514f8?auto=format&fit=crop&w=600&q=80" },
  { id: 6, name: "Sage Wool Sweater", category: "Tops", price: 2199, oldPrice: 2799, badge: "sale",
    img: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80" },
  { id: 7, name: "Tailored Wide-Leg Trousers", category: "Bottoms", price: 2399, oldPrice: null, badge: null,
    img: "https://images.unsplash.com/photo-1551854838-212c50b4c184?auto=format&fit=crop&w=600&q=80" },
  { id: 8, name: "High-Rise Straight Jeans", category: "Bottoms", price: 2199, oldPrice: null, badge: "bestseller",
    img: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80" },
  { id: 9, name: "Structured Wool Blazer", category: "Outerwear", price: 4499, oldPrice: null, badge: "new",
    img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80" },
  { id: 10, name: "Quilted Field Jacket", category: "Outerwear", price: 3799, oldPrice: 4599, badge: "sale",
    img: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=600&q=80" },
  { id: 11, name: "Leather Crossbody Bag", category: "Accessories", price: 2999, oldPrice: null, badge: null,
    img: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80" },
  { id: 12, name: "Gold-Plated Hoop Earrings", category: "Accessories", price: 899, oldPrice: null, badge: "bestseller",
    img: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80" },
];

const CATEGORIES = ["Dresses", "Tops", "Bottoms", "Outerwear", "Accessories"];

/* ---------------------------------------------------------------
   2. STATE — cart + wishlist persist in localStorage.
   --------------------------------------------------------------- */
let cart = JSON.parse(localStorage.getItem("fernfold_cart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("fernfold_wishlist") || "[]");
let activeFilter = "All";
let searchTerm = "";

/* ---------------------------------------------------------------
   3. DOM REFERENCES
   --------------------------------------------------------------- */
const productGrid = document.getElementById("productGrid");
const categoryGrid = document.getElementById("categoryGrid");
const filterPills = document.getElementById("filterPills");
const noResults = document.getElementById("noResults");

const cartToggle = document.getElementById("cartToggle");
const cartDrawer = document.getElementById("cartDrawer");
const cartClose = document.getElementById("cartClose");
const overlay = document.getElementById("overlay");
const cartItemsEl = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartDrawerCount = document.getElementById("cartDrawerCount");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartEmptyShopBtn = document.getElementById("cartEmptyShopBtn");
const checkoutBtn = document.getElementById("checkoutBtn");

const checkoutOverlay = document.getElementById("checkoutOverlay");
const checkoutClose = document.getElementById("checkoutClose");
const checkoutStep1 = document.getElementById("checkoutStep1");
const checkoutStep2 = document.getElementById("checkoutStep2");
const checkoutSummary = document.getElementById("checkoutSummary");
const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const checkoutShipping = document.getElementById("checkoutShipping");
const checkoutTotal = document.getElementById("checkoutTotal");
const placeOrderTotal = document.getElementById("placeOrderTotal");
const checkoutForm = document.getElementById("checkoutForm");
const orderIdEl = document.getElementById("orderId");
const continueShoppingBtn = document.getElementById("continueShoppingBtn");

const searchToggle = document.getElementById("searchToggle");
const searchBar = document.getElementById("searchBar");
const searchInput = document.getElementById("searchInput");
const searchClose = document.getElementById("searchClose");

const hamburgerBtn = document.getElementById("hamburgerBtn");
const mainNav = document.getElementById("mainNav");

const siteHeader = document.getElementById("siteHeader");
const backToTop = document.getElementById("backToTop");
const toast = document.getElementById("toast");

const newsletterForm = document.getElementById("newsletterForm");

const FALLBACK_IMG = (seed) => `https://picsum.photos/seed/${seed}/600/750`;

/* ---------------------------------------------------------------
   4. RENDER: CATEGORY HIGHLIGHTS
   --------------------------------------------------------------- */
function renderCategories() {
  categoryGrid.innerHTML = CATEGORIES.map((cat) => {
    const sample = PRODUCTS.find((p) => p.category === cat);
    return `
      <button class="category-card" data-filter="${cat}">
        <img src="${sample.img}" alt="${cat}" loading="lazy"
             onerror="this.onerror=null;this.src='${FALLBACK_IMG(cat)}'">
        <span>${cat}</span>
      </button>`;
  }).join("");
}

/* ---------------------------------------------------------------
   5. RENDER: PRODUCT GRID (filtered by category + search)
   --------------------------------------------------------------- */
function renderProducts() {
  let list = PRODUCTS;

  if (activeFilter !== "All") {
    list = list.filter((p) => p.category === activeFilter);
  }
  if (searchTerm.trim() !== "") {
    list = list.filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }

  noResults.hidden = list.length !== 0;
  productGrid.hidden = list.length === 0;

  productGrid.innerHTML = list.map((p, i) => {
    const isWished = wishlist.includes(p.id);
    return `
      <div class="product-card" style="animation-delay:${i * 0.04}s">
        <div class="product-image-wrap">
          ${p.badge ? `<span class="badge ${p.badge}">${p.badge}</span>` : ""}
          <button class="wishlist-btn ${isWished ? "active" : ""}" data-id="${p.id}" aria-label="Toggle wishlist">
            <i class="fa-solid fa-heart"></i>
          </button>
          <img src="${p.img}" alt="${p.name}" loading="lazy"
               onerror="this.onerror=null;this.src='${FALLBACK_IMG(p.id)}'">
          <button class="quick-add" data-id="${p.id}">Add to Cart</button>
        </div>
        <span class="product-category">${p.category}</span>
        <span class="product-name">${p.name}</span>
        <span class="product-price">
          ₹${p.price.toLocaleString("en-IN")}
          ${p.oldPrice ? `<span class="old">₹${p.oldPrice.toLocaleString("en-IN")}</span>` : ""}
        </span>
      </div>`;
  }).join("");
}

/* Event delegation: handles clicks on dynamically-rendered cards */
productGrid.addEventListener("click", (e) => {
  const addBtn = e.target.closest(".quick-add");
  const wishBtn = e.target.closest(".wishlist-btn");
  if (addBtn) addToCart(Number(addBtn.dataset.id));
  if (wishBtn) toggleWishlist(Number(wishBtn.dataset.id));
});

categoryGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".category-card");
  if (!card) return;
  setFilter(card.dataset.filter);
  document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
});

filterPills.addEventListener("click", (e) => {
  const pill = e.target.closest(".pill");
  if (!pill) return;
  setFilter(pill.dataset.filter);
});

function setFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll(".pill").forEach((p) => {
    p.classList.toggle("active", p.dataset.filter === filter);
  });
  renderProducts();
}

/* ---------------------------------------------------------------
   6. SEARCH
   --------------------------------------------------------------- */
searchToggle.addEventListener("click", () => {
  searchBar.classList.toggle("open");
  if (searchBar.classList.contains("open")) searchInput.focus();
});
searchClose.addEventListener("click", () => {
  searchBar.classList.remove("open");
  searchInput.value = "";
  searchTerm = "";
  renderProducts();
});
searchInput.addEventListener("input", (e) => {
  searchTerm = e.target.value;
  renderProducts();
  document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
});

/* ---------------------------------------------------------------
   7. WISHLIST (lightweight, persisted, no separate page)
   --------------------------------------------------------------- */
function toggleWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter((w) => w !== id);
    showToast("Removed from wishlist");
  } else {
    wishlist.push(id);
    showToast("Added to wishlist");
  }
  localStorage.setItem("fernfold_wishlist", JSON.stringify(wishlist));
  renderProducts();
}

/* ---------------------------------------------------------------
   8. CART LOGIC
   --------------------------------------------------------------- */
function addToCart(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;
  const existing = cart.find((c) => c.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, category: product.category, price: product.price, img: product.img, qty: 1 });
  }
  saveCart();
  renderCart();
  showToast(`${product.name} added to bag`);
}

function removeFromCart(id) {
  cart = cart.filter((c) => c.id !== id);
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem("fernfold_cart", JSON.stringify(cart));
}

function getSubtotal() {
  return cart.reduce((sum, c) => sum + c.price * c.qty, 0);
}

function getTotalItems() {
  return cart.reduce((sum, c) => sum + c.qty, 0);
}

function renderCart() {
  const totalItems = getTotalItems();
  cartCount.textContent = totalItems;
  cartDrawerCount.textContent = `(${totalItems})`;
  cartDrawer.classList.toggle("is-empty", cart.length === 0);

  cartItemsEl.innerHTML = cart.map((c) => `
    <div class="cart-item">
      <img src="${c.img}" alt="${c.name}" onerror="this.onerror=null;this.src='${FALLBACK_IMG(c.id)}'">
      <div class="cart-item-info">
        <span class="cart-item-name">${c.name}</span>
        <span class="cart-item-cat">${c.category}</span>
        <div class="cart-item-bottom">
          <div class="qty-stepper">
            <button data-id="${c.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span>${c.qty}</span>
            <button data-id="${c.id}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
          <span class="cart-item-price">₹${(c.price * c.qty).toLocaleString("en-IN")}</span>
        </div>
      </div>
      <button class="remove-item" data-id="${c.id}" aria-label="Remove item"><i class="fa-solid fa-trash-can"></i></button>
    </div>
  `).join("");

  cartSubtotal.textContent = `₹${getSubtotal().toLocaleString("en-IN")}`;
}

cartItemsEl.addEventListener("click", (e) => {
  const stepBtn = e.target.closest(".qty-stepper button");
  const removeBtn = e.target.closest(".remove-item");
  if (stepBtn) changeQty(Number(stepBtn.dataset.id), Number(stepBtn.dataset.delta));
  if (removeBtn) removeFromCart(Number(removeBtn.dataset.id));
});

/* ---------------------------------------------------------------
   9. CART DRAWER OPEN/CLOSE
   --------------------------------------------------------------- */
function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("open");
  document.body.style.overflow = "";
}
cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
overlay.addEventListener("click", () => { closeCart(); closeCheckout(); });
cartEmptyShopBtn.addEventListener("click", closeCart);

/* ---------------------------------------------------------------
   10. CHECKOUT MODAL (demo only — no real payment)
   --------------------------------------------------------------- */
const SHIPPING_FLAT = 99;
const FREE_SHIPPING_THRESHOLD = 1999;

function openCheckout() {
  if (cart.length === 0) return;
  closeCart();

  checkoutStep1.hidden = false;
  checkoutStep2.hidden = true;

  checkoutSummary.innerHTML = cart.map((c) => `
    <div class="checkout-summary-row">
      <span>${c.name} × ${c.qty}</span>
      <span>₹${(c.price * c.qty).toLocaleString("en-IN")}</span>
    </div>`).join("");

  const subtotal = getSubtotal();
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FLAT;
  const total = subtotal + shipping;

  checkoutSubtotal.textContent = `₹${subtotal.toLocaleString("en-IN")}`;
  checkoutShipping.textContent = shipping === 0 ? "Free" : `₹${shipping}`;
  checkoutTotal.textContent = `₹${total.toLocaleString("en-IN")}`;
  placeOrderTotal.textContent = `₹${total.toLocaleString("en-IN")}`;

  checkoutOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCheckout() {
  checkoutOverlay.classList.remove("open");
  document.body.style.overflow = "";
}

checkoutBtn.addEventListener("click", openCheckout);
checkoutClose.addEventListener("click", closeCheckout);

checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const orderId = "FF" + Math.floor(100000 + Math.random() * 900000);
  orderIdEl.textContent = `Order #${orderId}`;

  checkoutStep1.hidden = true;
  checkoutStep2.hidden = false;

  cart = [];
  saveCart();
  renderCart();
  checkoutForm.reset();
});

continueShoppingBtn.addEventListener("click", closeCheckout);

/* ---------------------------------------------------------------
   11. COUNTDOWN TIMER
   Resets to "3 days from now" on every page load so the demo
   never shows an expired countdown, however far in the future
   someone views this portfolio piece.
   For a REAL store, replace this with a fixed end date, e.g.:
   const countdownTarget = new Date("2026-12-31T23:59:59").getTime();
   --------------------------------------------------------------- */
let countdownTarget = Date.now() + 3 * 24 * 60 * 60 * 1000;

function updateCountdown() {
  let diff = countdownTarget - Date.now();
  if (diff <= 0) {
    countdownTarget = Date.now() + 3 * 24 * 60 * 60 * 1000;
    diff = countdownTarget - Date.now();
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  document.getElementById("cdDays").textContent = String(days).padStart(2, "0");
  document.getElementById("cdHours").textContent = String(hours).padStart(2, "0");
  document.getElementById("cdMins").textContent = String(mins).padStart(2, "0");
  document.getElementById("cdSecs").textContent = String(secs).padStart(2, "0");
}

/* ---------------------------------------------------------------
   12. MOBILE MENU
   --------------------------------------------------------------- */
hamburgerBtn.addEventListener("click", () => {
  mainNav.classList.toggle("open");
});
mainNav.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => mainNav.classList.remove("open"));
});

/* ---------------------------------------------------------------
   13. STICKY HEADER + BACK TO TOP
   --------------------------------------------------------------- */
window.addEventListener("scroll", () => {
  const scrolled = window.scrollY > 20;
  siteHeader.classList.toggle("scrolled", scrolled);
  backToTop.classList.toggle("show", window.scrollY > 500);
});
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ---------------------------------------------------------------
   14. SCROLL REVEAL (static sections only — product cards use a
   simpler CSS entrance animation since they re-render on filter)
   --------------------------------------------------------------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in-view");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* ---------------------------------------------------------------
   15. NEWSLETTER (visual demo — no real email is sent)
   --------------------------------------------------------------- */
newsletterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  showToast("Subscribed! Check your inbox. (Demo)");
  newsletterForm.reset();
});

/* ---------------------------------------------------------------
   16. TOAST NOTIFICATIONS
   --------------------------------------------------------------- */
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

/* ---------------------------------------------------------------
   17. INIT
   --------------------------------------------------------------- */
renderCategories();
renderProducts();
renderCart();
updateCountdown();
setInterval(updateCountdown, 1000);