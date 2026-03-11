const STORAGE_KEY = "estoque-facil-produtos";

const form = document.getElementById("productForm");
const table = document.getElementById("productTable");
const rowTemplate = document.getElementById("rowTemplate");
const searchInput = document.getElementById("search");
const clearStorageBtn = document.getElementById("clearStorageBtn");

const totalItemsEl = document.getElementById("totalItems");
const totalQuantityEl = document.getElementById("totalQuantity");
const stockValueEl = document.getElementById("stockValue");
const lowStockCountEl = document.getElementById("lowStockCount");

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

function statusLabel(product) {
  const low = product.quantity <= product.minStock;
  return `<span class="${low ? "status-low" : "status-ok"}">${low ? "Baixo" : "OK"}</span>`;
}

function renderSummary() {
  const totalItems = products.length;
  const totalQuantity = products.reduce((acc, p) => acc + p.quantity, 0);
  const stockValue = products.reduce((acc, p) => acc + p.quantity * p.price, 0);
  const lowStock = products.filter((p) => p.quantity <= p.minStock).length;

  totalItemsEl.textContent = totalItems;
  totalQuantityEl.textContent = totalQuantity;
  stockValueEl.textContent = formatMoney(stockValue);
  lowStockCountEl.textContent = lowStock;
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
    tr.querySelector('[data-field="quantity"]').textContent = product.quantity;
    tr.querySelector('[data-field="price"]').textContent = formatMoney(product.price);
    tr.querySelector('[data-field="total"]').textContent = formatMoney(product.quantity * product.price);
    tr.querySelector('[data-field="status"]').innerHTML = statusLabel(product);

    table.appendChild(row);
  });

  renderSummary();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const product = {
    id: crypto.randomUUID(),
    name: document.getElementById("name").value.trim(),
    category: document.getElementById("category").value.trim(),
    quantity: Number(document.getElementById("quantity").value),
    price: Number(document.getElementById("price").value),
    minStock: Number(document.getElementById("minStock").value)
  };

  products.unshift(product);
  saveProducts();
  form.reset();
  document.getElementById("minStock").value = 5;
  renderTable();
});

table.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  if (!action) return;

  const row = event.target.closest("tr");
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

renderTable();
