document.addEventListener("DOMContentLoaded", () => {
    renderStockPage();

    const searchInput = document.getElementById("searchStock");
    if (searchInput) {
        searchInput.addEventListener("input", filterStockTable);
    }
});

function renderStockPage() {
    const products = getProducts();

    renderStockCards(products);
    renderStockTable(products);
    updateSidebarLowStock();
}

function renderStockCards(products) {
    const totalProdutos = products.length;
    const totalItens = products.reduce((sum, product) => sum + Number(product.estoque), 0);
    const lowStockCount = products.filter(product => Number(product.estoque) <= Number(product.minimo)).length;

    document.getElementById("totalProdutos").textContent = totalProdutos;
    document.getElementById("totalItensEstoque").textContent = totalItens;
    document.getElementById("produtosBaixoEstoque").textContent = lowStockCount;
}

function renderStockTable(products) {
    const tbody = document.getElementById("stockTableBody");
    if (!tbody) return;

    if (!products.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">Nenhum produto cadastrado.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = products.map(product => `
        <tr>
            <td>${product.nome}</td>
            <td>${product.categoria}</td>
            <td>${currency(product.preco)}</td>
            <td>${product.estoque}</td>
            <td>${product.minimo}</td>
            <td>
                ${Number(product.estoque) <= Number(product.minimo)
                    ? '<span class="status-badge low">Baixo estoque</span>'
                    : '<span class="status-badge ok">Normal</span>'}
            </td>
        </tr>
    `).join("");
}

function filterStockTable() {
    const term = document.getElementById("searchStock").value.toLowerCase().trim();
    const products = getProducts();

    const filtered = products.filter(product =>
        product.nome.toLowerCase().includes(term) ||
        product.categoria.toLowerCase().includes(term)
    );

    renderStockTable(filtered);
}
document.addEventListener("DOMContentLoaded", () => {
    renderStockPage();
    updateSidebarLowStock();
});