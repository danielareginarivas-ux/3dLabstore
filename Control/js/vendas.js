document.addEventListener("DOMContentLoaded", () => {
    loadProductsIntoSelect();
    renderSalesTable();
    updateSidebarLowStock();

    const form = document.getElementById("saleForm");
    const productSelect = document.getElementById("saleProduct");
    const qtyInput = document.getElementById("saleQty");

    // data de hoje como padrão
    const saleDate = document.getElementById("saleDate");
    if (saleDate) {
        saleDate.value = new Date().toISOString().split("T")[0];
    }

    if (form) {
        form.addEventListener("submit", saveSale);
    }

    if (productSelect) {
        productSelect.addEventListener("change", updateSaleSummary);
    }

    if (qtyInput) {
        qtyInput.addEventListener("input", updateSaleSummary);
    }
});

function loadProductsIntoSelect() {
    const select = document.getElementById("saleProduct");
    if (!select) return;

    const products = getProducts();

    if (!products.length) {
        select.innerHTML = `<option value="">Nenhum produto cadastrado</option>`;
        return;
    }

    select.innerHTML = `
        <option value="">Selecione um produto</option>
        ${products.map(product => `
            <option value="${product.id}">
                ${product.nome} (${product.estoque} em estoque)
            </option>
        `).join("")}
    `;
}

function updateSaleSummary() {
    const productId = Number(document.getElementById("saleProduct").value);
    const qty = Number(document.getElementById("saleQty").value) || 0;

    const products = getProducts();
    const product = products.find(p => Number(p.id) === productId);

    const summaryProduct = document.getElementById("summaryProduct");
    const summaryUnitPrice = document.getElementById("summaryUnitPrice");
    const summaryStock = document.getElementById("summaryStock");
    const summaryQty = document.getElementById("summaryQty");
    const summaryTotal = document.getElementById("summaryTotal");
    const summaryAfterSale = document.getElementById("summaryAfterSale");

    if (!product) {
        summaryProduct.textContent = "-";
        summaryUnitPrice.textContent = "R$ 0,00";
        summaryStock.textContent = "0";
        summaryQty.textContent = "0";
        summaryTotal.textContent = "R$ 0,00";
        summaryAfterSale.textContent = "0";
        return;
    }

    const total = qty * Number(product.preco);
    const afterSale = Number(product.estoque) - qty;

    summaryProduct.textContent = product.nome;
    summaryUnitPrice.textContent = currency(product.preco);
    summaryStock.textContent = product.estoque;
    summaryQty.textContent = qty;
    summaryTotal.textContent = currency(total);
    summaryAfterSale.textContent = afterSale >= 0 ? afterSale : "Estoque insuficiente";
}

function saveSale(e) {
    e.preventDefault();

    const productId = Number(document.getElementById("saleProduct").value);
    const quantity = Number(document.getElementById("saleQty").value);
    const client = document.getElementById("saleClient").value.trim();
    const payment = document.getElementById("salePayment").value;
    const date = document.getElementById("saleDate").value;
    const obs = document.getElementById("saleObs").value.trim();

    if (!productId) {
        alert("Selecione um produto.");
        return;
    }

    if (!quantity || quantity <= 0) {
        alert("Informe uma quantidade válida.");
        return;
    }

    const products = getProducts();
    const productIndex = products.findIndex(p => Number(p.id) === productId);

    if (productIndex < 0) {
        alert("Produto não encontrado.");
        return;
    }

    const product = products[productIndex];

    if (quantity > Number(product.estoque)) {
        alert(`Estoque insuficiente. Disponível: ${product.estoque}`);
        return;
    }

    // baixa no estoque
    products[productIndex].estoque = Number(product.estoque) - quantity;
    saveProducts(products);

    // salva a venda
    const sales = getSales();
    const saleData = {
        id: nextId(sales),
        produtoId: product.id,
        produtoNome: product.nome,
        quantidade: quantity,
        precoUnitario: Number(product.preco),
        total: Number(product.preco) * quantity,
        cliente: client || "-",
        pagamento: payment,
        data: date,
        observacao: obs
    };

    sales.push(saleData);
    saveSales(sales);

    alert("Venda registrada com sucesso!");

    // resetar formulário
    e.target.reset();
    document.getElementById("saleDate").value = new Date().toISOString().split("T")[0];

    // atualizar tudo
    loadProductsIntoSelect();
    renderSalesTable();
    updateSidebarLowStock();
    resetSaleSummary();
}

function renderSalesTable() {
    const tbody = document.getElementById("salesTableBody");
    if (!tbody) return;

    const sales = getSales();

    if (!sales.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8">Nenhuma venda registrada.</td>
            </tr>
        `;
        return;
    }

    // ordena por data mais recente
    const orderedSales = [...sales].sort((a, b) => new Date(b.data) - new Date(a.data));

    tbody.innerHTML = orderedSales.map(sale => `
        <tr>
            <td>${formatDateBR(sale.data)}</td>
            <td>${sale.produtoNome}</td>
            <td>${sale.cliente}</td>
            <td>${sale.quantidade}</td>
            <td>${currency(sale.precoUnitario)}</td>
            <td>${currency(sale.total)}</td>
            <td>${sale.pagamento}</td>
            <td class="table-actions">
                <button class="btn-delete" onclick="deleteSale(${sale.id})">Excluir</button>
            </td>
        </tr>
    `).join("");
}

function deleteSale(id) {
    const sales = getSales();
    const sale = sales.find(item => Number(item.id) === Number(id));

    if (!sale) return;

    if (!confirm("Deseja excluir esta venda? O estoque será devolvido.")) return;

    // devolve ao estoque
    const products = getProducts();
    const productIndex = products.findIndex(p => Number(p.id) === Number(sale.produtoId));

    if (productIndex >= 0) {
        products[productIndex].estoque = Number(products[productIndex].estoque) + Number(sale.quantidade);
        saveProducts(products);
    }

    // remove a venda
    const updatedSales = sales.filter(item => Number(item.id) !== Number(id));
    saveSales(updatedSales);

    renderSalesTable();
    loadProductsIntoSelect();
    updateSidebarLowStock();
    resetSaleSummary();
}

function resetSaleSummary() {
    document.getElementById("summaryProduct").textContent = "-";
    document.getElementById("summaryUnitPrice").textContent = "R$ 0,00";
    document.getElementById("summaryStock").textContent = "0";
    document.getElementById("summaryQty").textContent = "0";
    document.getElementById("summaryTotal").textContent = "R$ 0,00";
    document.getElementById("summaryAfterSale").textContent = "0";
}

function formatDateBR(dateString) {
    if (!dateString) return "-";
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
}
document.addEventListener("DOMContentLoaded", () => {
    renderSalesPage();
    updateSidebarLowStock();
});