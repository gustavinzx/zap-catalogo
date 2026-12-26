const CART_STORAGE_KEY = "zap_catalogo_cart_v1";

const state = {
  config: null,
  activeCategory: "all",
  searchQuery: "",
  cart: loadCart(),
};

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
}

function formatMoney(value) {
  const currency = state.config?.store?.currency || "R$";
  return `${currency} ${Number(value).toFixed(2).replace(".", ",")}`;
}

function getCartItemsDetailed() {
  if (!state.config) return [];
  const productMap = new Map(state.config.products.map((p) => [p.id, p]));
  return Object.entries(state.cart)
    .filter(([id, qty]) => qty > 0 && productMap.has(id))
    .map(([id, qty]) => ({ product: productMap.get(id), qty }));
}

function getSubtotal() {
  return getCartItemsDetailed().reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );
}

function updateQty(productId, delta) {
  const next = (state.cart[productId] || 0) + delta;
  if (next <= 0) {
    delete state.cart[productId];
  } else {
    state.cart[productId] = next;
  }
  saveCart();
  renderProducts();
  renderCartBar();
  if (!document.getElementById("cart-modal").classList.contains("hidden")) {
    renderCartModal();
  }
}

function applyThemeAndStoreHeader() {
  const { store } = state.config;
  document.title = `${store.name} — Cardápio Digital`;

  if (store.primaryColor) {
    document.documentElement.style.setProperty("--primary", store.primaryColor);
  }
  if (store.accentColor) {
    document.documentElement.style.setProperty("--accent", store.accentColor);
  }

  document.getElementById("store-name").textContent = store.name;
  document.getElementById("store-tagline").textContent = store.tagline || "";

  const statusEl = document.getElementById("store-status");
  const statusTextEl = document.getElementById("store-status-text");
  if (statusTextEl) {
    statusTextEl.textContent = store.isOpen ? "Aberto" : "Fechado";
  } else {
    statusEl.textContent = store.isOpen ? "Aberto" : "Fechado";
  }
  statusEl.classList.toggle("closed", !store.isOpen);

  document.getElementById("store-time").textContent = `⏱️ ${store.estimatedTime}`;
  document.getElementById("store-min").textContent = `🛒 Mín: ${formatMoney(store.minOrder)}`;
  document.getElementById("store-fee").textContent = `🛵 Entrega: ${formatMoney(store.deliveryFee)}`;
}

function renderCategories() {
  const container = document.getElementById("category-tabs");
  const categories = [{ id: "all", name: "Todos" }, ...state.config.categories];

  container.innerHTML = "";
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tab-btn ${state.activeCategory === cat.id ? "active" : ""}`;
    btn.textContent = cat.name;
    btn.addEventListener("click", () => {
      state.activeCategory = cat.id;
      renderCategories();
      renderProducts();
    });
    container.appendChild(btn);
  });
}

function renderProducts() {
  const container = document.getElementById("product-list");
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = state.config.products.filter((p) => {
    const matchesCat = state.activeCategory === "all" || p.categoryId === state.activeCategory;
    const matchesQuery =
      !query ||
      p.name.toLowerCase().includes(query) ||
      (p.description && p.description.toLowerCase().includes(query));
    return matchesCat && matchesQuery;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<p class="empty-state">Nenhum item encontrado.</p>`;
    return;
  }

  container.innerHTML = "";
  filtered.forEach((product) => {
    const qty = state.cart[product.id] || 0;
    const card = document.createElement("article");
    card.className = "product-card";

    const mediaEl = document.createElement("div");
    mediaEl.className = "product-card__emoji";
    if (product.image) {
      const img = document.createElement("img");
      img.className = "product-card__img";
      img.src = product.image;
      img.alt = product.name;
      img.loading = "lazy";
      img.onerror = () => {
        mediaEl.textContent = product.emoji || "🍽️";
      };
      mediaEl.appendChild(img);
    } else {
      mediaEl.setAttribute("aria-hidden", "true");
      mediaEl.textContent = product.emoji || "🍽️";
    }

    card.innerHTML = `
      <div class="product-card__info">
        <div class="product-card__title-row">
          <h3 class="product-card__name"></h3>
          ${product.badge ? `<span class="product-badge"></span>` : ""}
        </div>
        <p class="product-card__desc"></p>
        <div class="product-card__bottom">
          <span class="product-card__price">${formatMoney(product.price)}</span>
          <div class="product-card__action"></div>
        </div>
      </div>
    `;
    card.prepend(mediaEl);

    card.querySelector(".product-card__name").textContent = product.name;
    if (product.badge) {
      card.querySelector(".product-badge").textContent = product.badge;
    }
    card.querySelector(".product-card__desc").textContent = product.description || "";

    const actionEl = card.querySelector(".product-card__action");
    if (qty === 0) {
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "add-btn";
      addBtn.textContent = "Adicionar";
      addBtn.addEventListener("click", () => updateQty(product.id, 1));
      actionEl.appendChild(addBtn);
    } else {
      const control = document.createElement("div");
      control.className = "qty-control";
      control.innerHTML = `
        <button type="button" aria-label="Diminuir">-</button>
        <span>${qty}</span>
        <button type="button" aria-label="Aumentar">+</button>
      `;
      const [decBtn, , incBtn] = control.children;
      decBtn.addEventListener("click", () => updateQty(product.id, -1));
      incBtn.addEventListener("click", () => updateQty(product.id, 1));
      actionEl.appendChild(control);
    }

    container.appendChild(card);
  });
}

function renderCartBar() {
  const items = getCartItemsDetailed();
  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = getSubtotal();

  const bar = document.getElementById("cart-bar");
  if (totalCount === 0) {
    bar.classList.add("hidden");
    return;
  }

  bar.classList.remove("hidden");
  document.getElementById("cart-count").textContent = totalCount;
  document.getElementById("cart-total-preview").textContent = formatMoney(subtotal);
}

function getSelectedDeliveryType() {
  const checked = document.querySelector('input[name="deliveryType"]:checked');
  return checked ? checked.value : "entrega";
}

function renderCartModal() {
  const items = getCartItemsDetailed();
  const listEl = document.getElementById("cart-items");

  if (items.length === 0) {
    closeCartModal();
    return;
  }

  listEl.innerHTML = "";
  items.forEach(({ product, qty }) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <div class="cart-item__title"></div>
        <div class="cart-item__sub">${formatMoney(product.price)} cada</div>
      </div>
      <div class="qty-control">
        <button type="button" aria-label="Diminuir">-</button>
        <span>${qty}</span>
        <button type="button" aria-label="Aumentar">+</button>
      </div>
    `;
    row.querySelector(".cart-item__title").textContent = product.name;
    const [decBtn, , incBtn] = row.querySelector(".qty-control").children;
    decBtn.addEventListener("click", () => updateQty(product.id, -1));
    incBtn.addEventListener("click", () => updateQty(product.id, 1));
    listEl.appendChild(row);
  });

  const subtotal = getSubtotal();
  const isDelivery = getSelectedDeliveryType() === "entrega";
  const fee = isDelivery ? state.config.store.deliveryFee : 0;
  const total = subtotal + fee;

  document.getElementById("address-group").classList.toggle("hidden", !isDelivery);
  document.getElementById("customer-address").required = isDelivery;
  document.getElementById("summary-fee-row").classList.toggle("hidden", !isDelivery);

  document.getElementById("summary-subtotal").textContent = formatMoney(subtotal);
  document.getElementById("summary-fee").textContent = formatMoney(fee);
  document.getElementById("summary-total").textContent = formatMoney(total);

  const minOrder = state.config.store.minOrder || 0;
  const warningEl = document.getElementById("min-order-warning");
  const submitBtn = document.getElementById("submit-order-btn");

  if (subtotal < minOrder) {
    warningEl.textContent = `Pedido mínimo de ${formatMoney(minOrder)}. Falta ${formatMoney(minOrder - subtotal)}.`;
    warningEl.classList.remove("hidden");
    submitBtn.disabled = true;
  } else {
    warningEl.classList.add("hidden");
    submitBtn.disabled = false;
  }
}

function openCartModal() {
  renderCartModal();
  document.getElementById("cart-modal").classList.remove("hidden");
}

function closeCartModal() {
  document.getElementById("cart-modal").classList.add("hidden");
}

function buildWhatsAppMessage() {
  const items = getCartItemsDetailed();
  const name = document.getElementById("customer-name").value.trim();
  const deliveryType = getSelectedDeliveryType();
  const address = document.getElementById("customer-address").value.trim();
  const payment = document.getElementById("payment-method").value;
  const change = document.getElementById("cash-change").value.trim();
  const notes = document.getElementById("order-notes").value.trim();

  const subtotal = getSubtotal();
  const fee = deliveryType === "entrega" ? state.config.store.deliveryFee : 0;
  const total = subtotal + fee;

  const lines = [
    `*Novo pedido — ${state.config.store.name}*`,
    "",
    "*Itens:*",
    ...items.map(
      ({ product, qty }) => `• ${qty}x ${product.name} (${formatMoney(product.price * qty)})`
    ),
    "",
    `Subtotal: ${formatMoney(subtotal)}`,
  ];

  if (deliveryType === "entrega") {
    lines.push(`Taxa de entrega: ${formatMoney(fee)}`);
  }
  lines.push(`*Total: ${formatMoney(total)}*`);
  lines.push("");
  lines.push(`*Cliente:* ${name}`);
  lines.push(`*Tipo:* ${deliveryType === "entrega" ? "Entrega" : "Retirada no local"}`);
  if (deliveryType === "entrega") {
    lines.push(`*Endereço:* ${address}`);
  }
  lines.push(`*Pagamento:* ${payment}`);
  if (payment === "Dinheiro" && change) {
    lines.push(`*Troco para:* ${change}`);
  }
  if (notes) {
    lines.push(`*Obs.:* ${notes}`);
  }

  return lines.join("\n");
}

function bindEvents() {
  document.getElementById("search-input").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderProducts();
  });

  document.getElementById("open-cart-btn").addEventListener("click", openCartModal);
  document.getElementById("close-cart-btn").addEventListener("click", closeCartModal);
  document.getElementById("close-modal-backdrop").addEventListener("click", closeCartModal);
  document.getElementById("clear-cart-btn").addEventListener("click", () => {
    state.cart = {};
    saveCart();
    renderProducts();
    renderCartBar();
    closeCartModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCartModal();
  });

  document.querySelectorAll('input[name="deliveryType"]').forEach((radio) => {
    radio.addEventListener("change", renderCartModal);
  });

  document.getElementById("payment-method").addEventListener("change", (e) => {
    const showChange = e.target.value === "Dinheiro";
    document.getElementById("change-group").classList.toggle("hidden", !showChange);
  });

  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const message = buildWhatsAppMessage();
    const phone = state.config.store.whatsapp.replace(/\D/g, "");
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener");
  });
}

function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseProductsFromCsv(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return null;

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const products = [];
  const categoryMap = new Map();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx] ?? "";
    });

    const available = (row.available ?? "sim").toLowerCase();
    if (["nao", "não", "false", "0", "off"].includes(available)) continue;
    if (!row.name) continue;

    const catName = row.category || "Geral";
    const catId = catName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-");

    if (!categoryMap.has(catId)) {
      categoryMap.set(catId, { id: catId, name: catName });
    }

    const price = Number.parseFloat(String(row.price || "0").replace(",", ".")) || 0;
    products.push({
      id: row.id || `item-${i}`,
      categoryId: catId,
      name: row.name,
      description: row.description || "",
      price,
      badge: row.badge || "",
      image: row.image || "",
      emoji: row.emoji || "🍽️",
    });
  }

  return {
    categories: Array.from(categoryMap.values()),
    products,
  };
}

async function loadSheetDataIfConfigured() {
  const url = state.config?.store?.sheetCsvUrl;
  if (!url) return;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Falha ao buscar planilha");
    const csvText = await res.text();
    const parsed = parseProductsFromCsv(csvText);
    if (parsed && parsed.products.length > 0) {
      state.config.categories = parsed.categories;
      state.config.products = parsed.products;
    }
  } catch (err) {
    console.warn("Usando produtos locais do config.json (erro na planilha):", err);
  }
}

async function init() {
  try {
    const response = await fetch("./config.json");
    if (!response.ok) throw new Error("Falha ao carregar config.json");
    state.config = await response.json();

    await loadSheetDataIfConfigured();
    applyThemeAndStoreHeader();
    renderCategories();
    renderProducts();
    renderCartBar();
    bindEvents();
  } catch (err) {
    document.getElementById("product-list").innerHTML =
      `<p class="empty-state">Erro ao carregar o cardápio. Rode em um servidor local (ex.: npx serve .).</p>`;
    console.error(err);
  }
}

init();
