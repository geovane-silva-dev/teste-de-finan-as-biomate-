const STORAGE_KEY = "estoque-facil-produtos";

const QUICK_MODELS = [
  { name: "Mouse Gamer", category: "Periféricos", quantity: 12, price: 149.9, minStock: 4 },
  { name: "Notebook i5", category: "Informática", quantity: 6, price: 3299, minStock: 2 },
  { name: "Cadeira Escritório", category: "Móveis", quantity: 3, price: 899.9, minStock: 3 }
];

const form = document.getElementById("productForm");
const table = document.getElementById("productTable");
const rowTemplate = document.getElementById("rowTemplate");
const searchInput = document.getElementById("search");
const clearStorageBtn = document.getElementById("clearStorageBtn");
const demoModeBtn = document.getElementById("demoModeBtn");
const quickModels = document.getElementById("quickModels");

const totalItemsEl = document.getElementById("totalItems");
const totalQuantityEl = document.getElementById("totalQuantity");
const stockValueEl = document.getElementById("stockValue");
const lowStockCountEl = document.getElementById("lowStockCount");

const previewName = document.getElementById("previewName");
const previewCategory = document.getElementById("previewCategory");
const previewQuantity = document.getElementById("previewQuantity");
const previewPrice = document.getElementById("previewPrice");
const previewTotal = document.getElementById("previewTotal");
const previewStatus = document.getElementById("previewStatus");

let products = loadProducts();
let searchTerm = "";

function loadProducts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function formatMoney(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(value);
}

function isLowStock(product) {
  return product.quantity <= product.minStock;
}

function statusLabel(product) {
  const low = isLowStock(product);
  return `<span class="${low ? "status-low" : "status-ok"}">${low ? "Baixo" : "OK"}</span>`;
}

function getFormProduct() {
  return {
    name: document.getElementById("name").value.trim(),
    category: document.getElementById("category").value.trim(),
    quantity: Number(document.getElementById("quantity").value || 0),
    price: Number(document.getElementById("price").value || 0),
    minStock: Number(document.getElementById("minStock").value || 0)
  };
}

function updatePreview() {
  const product = getFormProduct();
  const low = isLowStock(product);

  previewName.textContent = product.name || "Nome do produto";
  previewCategory.textContent = product.category || "Categoria";
  previewQuantity.textContent = String(product.quantity);
  previewPrice.textContent = formatMoney(product.price);
  previewTotal.textContent = formatMoney(product.quantity * product.price);
  previewStatus.textContent = low ? "Baixo" : "OK";
  previewStatus.className = low ? "status-low" : "status-ok";
}

function populateQuickModels() {
  quickModels.innerHTML = "";

  QUICK_MODELS.forEach((model) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "model-card";
    button.innerHTML = `
      <strong>${model.name}</strong>
      <span>${model.category}</span>
      <small>${model.quantity} un · ${formatMoney(model.price)}</small>
    `;

    button.addEventListener("click", () => {
      document.getElementById("name").value = model.name;
      document.getElementById("category").value = model.category;
      document.getElementById("quantity").value = model.quantity;
      document.getElementById("price").value = model.price;
      document.getElementById("minStock").value = model.minStock;
      updatePreview();
    });

    quickModels.appendChild(button);
  });
}

function loadDemoData() {
  products = QUICK_MODELS.map((item) => ({ ...item, id: crypto.randomUUID() }));
  saveProducts();
  renderTable();
}

function renderSummary() {
  const totalItems = products.length;
  const totalQuantity = products.reduce((acc, p) => acc + p.quantity, 0);
  const stockValue = products.reduce((acc, p) => acc + p.quantity * p.price, 0);
  const lowStock = products.filter((p) => isLowStock(p)).length;

  totalItemsEl.textContent = String(totalItems);
  totalQuantityEl.textContent = String(totalQuantity);
  stockValueEl.textContent = formatMoney(stockValue);
  lowStockCountEl.textContent = String(lowStock);
}

function renderTable() {
  table.innerHTML = "";

  const filtered = products.filter((product) => {
    const text = `${product.name} ${product.category}`.toLowerCase();
    return text.includes(searchTerm.toLowerCase());
  });

  if (filtered.length === 0) {
    table.innerHTML = `<tr><td colspan="7">Nenhum produto encontrado.</td></tr>`;
    renderSummary();
    return;
  }

  filtered.forEach((product) => {
    const row = rowTemplate.content.cloneNode(true);
    const tr = row.querySelector("tr");

    tr.dataset.id = product.id;
    tr.querySelector('[data-field="name"]').textContent = product.name;
    tr.querySelector('[data-field="category"]').textContent = product.category;
    tr.querySelector('[data-field="quantity"]').textContent = String(product.quantity);
    tr.querySelector('[data-field="price"]').textContent = formatMoney(product.price);
    tr.querySelector('[data-field="total"]').textContent = formatMoney(product.quantity * product.price);
    tr.querySelector('[data-field="status"]').innerHTML = statusLabel(product);

    table.appendChild(row);
  });

  renderSummary();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const base = getFormProduct();
  if (!base.name || !base.category) return;

  products.unshift({
    id: crypto.randomUUID(),
    ...base
  });

  saveProducts();
  form.reset();
  document.getElementById("minStock").value = 5;
  updatePreview();
  renderTable();
});

form.addEventListener("input", updatePreview);

table.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  if (!action) return;

  const row = event.target.closest("tr");
  if (!row) return;

  const product = products.find((p) => p.id === row.dataset.id);
  if (!product) return;

  if (action === "add") product.quantity += 1;
  if (action === "remove") product.quantity = Math.max(0, product.quantity - 1);
  if (action === "delete") products = products.filter((p) => p.id !== product.id);

  saveProducts();
  renderTable();
});

searchInput.addEventListener("input", (event) => {
  searchTerm = event.target.value;
  renderTable();
});

clearStorageBtn.addEventListener("click", () => {
  if (!confirm("Tem certeza que deseja limpar todos os dados?")) return;
  products = [];
  saveProducts();
  renderTable();
});

demoModeBtn.addEventListener("click", loadDemoData);

populateQuickModels();
updatePreview();
renderTable();
