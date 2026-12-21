const { catalog, catalogById, sections } = window.RestoCatalog;

const formatPrice = (price) =>
  `Rp ${new Intl.NumberFormat("id-ID").format(price)},-`;

const menuSectionsEl = document.querySelector("#menu-sections");
const bundlingGridEl = document.querySelector("#bundling-grid");
const cartItemsEl = document.querySelector("#cart-items");
const cartEmptyEl = document.querySelector("#cart-empty");
const cartFooterEl = document.querySelector("#cart-footer");
const cartQtyBadgeEl = document.querySelector("#cart-qty-badge");
const cartTotalEl = document.querySelector("#cart-total");
// const cartItemsInputEl = document.querySelector("#cart-items-input");
// const cartTotalInputEl = document.querySelector("#cart-total-input");

const bundleModalEl = document.querySelector("#bundle-detail-modal");
const menuModalEl = document.querySelector("#menu-detail-modal");

// =====================================================
// Render katalog
// =====================================================
function createStar(className) {
  const template = document.querySelector("#star-template");
  const svg = template.content.firstElementChild.cloneNode(true);
  svg.setAttribute("class", className);
  return svg;
}

function renderStars(container, item, partialClass) {
  container.replaceChildren();

  for (let i = 0; i < item.fullStars; i++) {
    container.append(createStar("starfull"));
  }

  if (item.partialStar) {
    const partial = document.createElement("span");
    partial.className = `${partialClass} ${item.partialStar}`;
    partial.append(createStar("starempty"), createStar("starpartial"));
    container.append(partial);
  }
}

function setCardActions(root, item) {
  root.querySelectorAll("[data-action]").forEach((button) => {
    button.dataset.id = String(item.id);
    button.setAttribute(
      "aria-label",
      button.dataset.action === "add"
        ? `Tambah ${item.name} ke keranjang`
        : `Lihat detail ${item.name}`,
    );
  });
}

function createMenuCard(item) {
  const fragment = document
    .querySelector("#menu-card-template")
    .content.cloneNode(true);

  const img = fragment.querySelector("img");
  img.src = item.img;
  img.alt = item.name;

  fragment.querySelector("h3").textContent = item.name;
  fragment.querySelector(".current-price").textContent = formatPrice(
    item.price,
  );

  setCardActions(fragment, item);
  return fragment;
}

function createBundleCard(item) {
  const fragment = document
    .querySelector("#bundle-card-template")
    .content.cloneNode(true);

  const img = fragment.querySelector("img");
  img.src = item.img;
  img.alt = item.name;

  fragment.querySelector("h3").textContent = item.name;
  fragment.querySelector(".current-price").textContent = formatPrice(
    item.price,
  );
  fragment.querySelector(".originalPrice").textContent = formatPrice(
    item.originalPrice,
  );

  renderStars(fragment.querySelector(".bundling-stars"), item, "star-part");
  setCardActions(fragment, item);
  return fragment;
}

function renderMenuSections() {
  sections.forEach((section) => {
    const categoryEl = document.createElement("div");
    categoryEl.className = "menu-category";

    const titleEl = document.createElement("h3");
    titleEl.className =
      "h3 fw-bold d-inline-block border-bottom border-2 border-primary pt-4 pb-1 mb-3";
    titleEl.textContent = section.title;

    const introEl = document.createElement("p");
    introEl.className = "menu-intro mb-4";
    introEl.textContent = section.intro;

    const rowEl = document.createElement("div");
    rowEl.className =
      "row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-3 justify-content-center text-center";

    catalog
      .filter((item) => item.category === section.id)
      .forEach((item) => rowEl.append(createMenuCard(item)));

    categoryEl.append(titleEl, introEl, rowEl);
    menuSectionsEl.append(categoryEl);
  });
}

function renderBundling() {
  catalog
    .filter((item) => item.category === "bundling")
    .forEach((item) => bundlingGridEl.append(createBundleCard(item)));
}

// =====================================================
// Keranjang
// =====================================================
const cart = {
  items: [],
  qty: 0,
  totalHarga: 0,

  add(item) {
    const existing = this.items.find((entry) => entry.id === item.id);

    if (!existing) {
      this.items.push({
        ...item,
        qty: 1,
        totalHarga: item.price,
      });
    } else {
      existing.qty += 1;
      existing.totalHarga = existing.price * existing.qty;
    }

    recalculateCart();
    renderCart();
  },

  remove(id) {
    const index = this.items.findIndex((entry) => entry.id === id);
    if (index === -1) return;

    const existing = this.items[index];

    if (existing.qty === 1) {
      this.items.splice(index, 1);
    } else {
      existing.qty -= 1;
      existing.totalHarga = existing.price * existing.qty;
    }

    recalculateCart();
    renderCart();
  },
};

function recalculateCart() {
  cart.qty = cart.items.reduce((total, item) => total + item.qty, 0);
  cart.totalHarga = cart.items.reduce(
    (total, item) => total + item.totalHarga,
    0,
  );
}

function createCartItem(item) {
  const fragment = document
    .querySelector("#cart-item-template")
    .content.cloneNode(true);

  const img = fragment.querySelector("img");
  img.src = item.img;
  img.alt = item.name;

  fragment.querySelector(".cart-item-name").textContent = item.name;
  fragment.querySelector(".cart-item-unit-price").textContent = formatPrice(
    item.price,
  );
  fragment.querySelector(".cart-item-qty").textContent = String(item.qty);
  fragment.querySelector(".cart-item-subtotal").textContent = formatPrice(
    item.totalHarga,
  );

  fragment.querySelectorAll("[data-action]").forEach((button) => {
    button.dataset.id = String(item.id);
  });

  return fragment;
}

function renderCart() {
  cartItemsEl.replaceChildren();
  cart.items.forEach((item) => cartItemsEl.append(createCartItem(item)));

  const isEmpty = cart.items.length === 0;

  cartEmptyEl.hidden = !isEmpty;
  cartFooterEl.hidden = isEmpty;
  cartQtyBadgeEl.hidden = cart.qty === 0;
  cartQtyBadgeEl.textContent = String(cart.qty);

  cartTotalEl.textContent = formatPrice(cart.totalHarga);
  // cartItemsInputEl.value = JSON.stringify(cart.items);
  // cartTotalInputEl.value = JSON.stringify(cart.totalHarga);

  updateCheckoutButton();
  window.refreshSearchHighlights?.();
}

// =====================================================
// Modal detail
// =====================================================
let activeDetail = null;

function openDetail(item) {
  const isBundle = item.category === "bundling";
  const modalEl = isBundle ? bundleModalEl : menuModalEl;

  activeDetail = item;

  const img = modalEl.querySelector(".detail-modal-img");
  img.src = item.img;
  img.alt = item.name;

  modalEl.querySelector(".detail-modal-title").textContent = item.name;
  modalEl.querySelector(".detail-modal-description").textContent =
    item.description || "";
  modalEl.querySelector(".current-price").textContent = formatPrice(item.price);

  if (isBundle) {
    modalEl.querySelector(".originalPrice").textContent = formatPrice(
      item.originalPrice,
    );
    renderStars(
      modalEl.querySelector(".bundling-stars"),
      item,
      "modal-star-part",
    );
  }

  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function setupDetailModal(modalEl) {
  const addButton = modalEl.querySelector(".detail-add-to-cart");
  addButton.addEventListener("click", () => {
    if (!activeDetail) return;
    cart.add(activeDetail);
    bootstrap.Modal.getOrCreateInstance(modalEl).hide();
  });
}

// =====================================================
// Event listener katalog & keranjang
// =====================================================
function handleCatalogClick(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const item = catalogById.get(Number(button.dataset.id));
  if (!item) return;

  event.preventDefault();

  if (button.dataset.action === "add") {
    cart.add(item);
  } else if (button.dataset.action === "detail") {
    openDetail(item);
  }
}

menuSectionsEl.addEventListener("click", handleCatalogClick);
bundlingGridEl.addEventListener("click", handleCatalogClick);

cartItemsEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  event.preventDefault();
  const id = Number(button.dataset.id);

  if (button.dataset.action === "increment") {
    const item = catalogById.get(id);
    if (item) cart.add(item);
  } else if (button.dataset.action === "decrement") {
    cart.remove(id);
  }
});

// =====================================================
// Validasi & checkout
// =====================================================
const checkoutForm = document.querySelector("#checkoutForm");
const checkoutButton = document.querySelector("#checkoutButton");

function updateCheckoutButton() {
  const isValid = cart.items.length > 0 && checkoutForm.checkValidity();
  checkoutButton.disabled = !isValid;
  checkoutButton.classList.toggle("disabled", !isValid);
}

checkoutForm.addEventListener("input", updateCheckoutButton);

checkoutForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!checkoutForm.checkValidity() || cart.items.length === 0) return;

  const formData = new FormData(checkoutForm);
  const data = new URLSearchParams(formData);

  data.set(
    "items",
    JSON.stringify(cart.items.map(({ id, qty }) => ({ id, qty }))),
  );

  try {
    const response = await fetch("/api/place-order", {
      method: "POST",
      body: data,
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.token) {
      throw new Error(result.error || "Gagal membuat token pembayaran");
    }

    window.snap.pay(result.token, {
      onSuccess: (res) => console.log(res),
      onPending: (res) => console.log(res),
      onError: (res) => console.error(res),
      onClose: () => console.log("Snap ditutup"),
    });
  } catch (error) {
    console.error(error.message);
  }
});

// =====================================================
// Inisialisasi
// =====================================================
renderMenuSections();
renderBundling();
if (typeof feather !== "undefined") feather.replace();

setupDetailModal(bundleModalEl);
setupDetailModal(menuModalEl);
renderCart();
