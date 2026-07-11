const STORAGE_KEYS = {
  products: "labstore_products",
  sales: "labstore_sales"
};

function getProducts() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.products)) || [];
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
}

function getSales() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.sales)) || [];
}

function saveSales(sales) {
  localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(sales));
}

function nextId(list) {
  return list.length ? Math.max(...list.map(i => Number(i.id))) + 1 : 1;
}

function currency(v) {
  return Number(v || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}
function nextId(list) {
    if (!list.length) return 1;
    return Math.max(...list.map(item => Number(item.id) || 0)) + 1;
}

function getLowStockProducts() {
  return getProducts().filter(p => Number(p.estoque) <= Number(p.minimo));
}

function updateSidebarLowStock() {
  const wrap = document.getElementById("sidebarLowStock");
  if (!wrap) return;

  const low = getLowStockProducts();

  if (!low.length) {
    wrap.innerHTML = `<div class="empty-state">Nenhum item com estoque baixo.</div>`;
    return;
  }

  wrap.innerHTML = low.slice(0, 5).map(p => `
    <div class="low-stock-item">
      <strong>${p.nome}</strong>
      <small>${p.estoque} un. restantes</small>
    </div>
  `).join("");
}

const COSTS_KEY = "3dlab_costs";

function getCosts() {
    return JSON.parse(localStorage.getItem(COSTS_KEY)) || [];
}

function saveCosts(costs) {
    localStorage.setItem(COSTS_KEY, JSON.stringify(costs));
}
function updateSidebarLowStock() {
    const container = document.getElementById("sidebarLowStock");
    if (!container) return;

    const products = getProducts();

    const lowStock = products.filter(product =>
        Number(product.estoque || 0) <= Number(product.minimo || 0)
    );

    if (!lowStock.length) {
        container.innerHTML = `
            <div class="alerta">
                <strong>Tudo certo</strong>
                <small>Nenhum item com estoque baixo</small>
            </div>
        `;
        return;
    }

    container.innerHTML = lowStock.map(product => `
        <div class="alerta">
            <strong>${product.nome}</strong>
            <small>${product.estoque} unidade(s) em estoque</small>
        </div>
    `).join("");
}