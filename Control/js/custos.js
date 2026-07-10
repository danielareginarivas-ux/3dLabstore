document.addEventListener("DOMContentLoaded", () => {
    const costForm = document.getElementById("costForm");
    const costDate = document.getElementById("costDate");

    if (costDate) {
        costDate.value = new Date().toISOString().split("T")[0];
    }

    if (costForm) {
        costForm.addEventListener("submit", saveCost);
    }

    renderCostsPage();
    updateSidebarLowStock();
});

function renderCostsPage() {
    const costs = getCosts();
    const sales = getSales();

    renderCostCards(costs, sales);
    renderCostSummary(costs, sales);
    renderCostsTable(costs);
}

function saveCost(e) {
    e.preventDefault();

    const description = document.getElementById("costDescription").value.trim();
    const category = document.getElementById("costCategory").value;
    const type = document.getElementById("costType").value;
    const value = Number(document.getElementById("costValue").value);
    const date = document.getElementById("costDate").value;
    const recurring = document.getElementById("costRecurring").value;
    const obs = document.getElementById("costObs").value.trim();

    if (!description || !category || !type || !value || value <= 0 || !date) {
        alert("Preencha todos os campos obrigatórios corretamente.");
        return;
    }

    const costs = getCosts();

    const costData = {
        id: nextId(costs),
        descricao: description,
        categoria: category,
        tipo: type,
        valor: value,
        data: date,
        recorrente: recurring === "sim",
        observacao: obs
    };

    costs.push(costData);
    saveCosts(costs);

    alert("Custo registrado com sucesso!");

    e.target.reset();
    document.getElementById("costDate").value = new Date().toISOString().split("T")[0];

    renderCostsPage();
}

function renderCostCards(costs, sales) {
    const fixedCosts = costs
        .filter(cost => cost.tipo === "Fixo")
        .reduce((sum, cost) => sum + Number(cost.valor), 0);

    const variableCosts = costs
        .filter(cost => cost.tipo === "Variável")
        .reduce((sum, cost) => sum + Number(cost.valor), 0);

    const totalCosts = fixedCosts + variableCosts;
    const totalSales = sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
    const estimatedProfit = totalSales - totalCosts;

    document.getElementById("fixedCostsValue").textContent = currency(fixedCosts);
    document.getElementById("variableCostsValue").textContent = currency(variableCosts);
    document.getElementById("totalCostsValue").textContent = currency(totalCosts);
    document.getElementById("estimatedProfitValue").textContent = currency(estimatedProfit);
}

function renderCostSummary(costs, sales) {
    const fixedCosts = costs
        .filter(cost => cost.tipo === "Fixo")
        .reduce((sum, cost) => sum + Number(cost.valor), 0);

    const variableCosts = costs
        .filter(cost => cost.tipo === "Variável")
        .reduce((sum, cost) => sum + Number(cost.valor), 0);

    const totalCosts = fixedCosts + variableCosts;
    const totalSales = sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
    const estimatedProfit = totalSales - totalCosts;

    document.getElementById("summaryFixed").textContent = currency(fixedCosts);
    document.getElementById("summaryVariable").textContent = currency(variableCosts);
    document.getElementById("summaryTotalCosts").textContent = currency(totalCosts);
    document.getElementById("summarySales").textContent = currency(totalSales);
    document.getElementById("summaryProfit").textContent = currency(estimatedProfit);
}

function renderCostsTable(costs) {
    const tbody = document.getElementById("costTableBody");
    if (!tbody) return;

    if (!costs.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8">Nenhum custo registrado.</td>
            </tr>
        `;
        return;
    }

    const orderedCosts = [...costs].sort((a, b) => new Date(b.data) - new Date(a.data));

    tbody.innerHTML = orderedCosts.map(cost => `
        <tr>
            <td>${formatDateBR(cost.data)}</td>
            <td>${cost.descricao}</td>
            <td>${cost.categoria}</td>
            <td>
                ${cost.tipo === "Fixo"
                    ? '<span class="status-badge fixed">Fixo</span>'
                    : '<span class="status-badge variable">Variável</span>'}
            </td>
            <td>${currency(cost.valor)}</td>
            <td>${cost.recorrente ? "Sim" : "Não"}</td>
            <td>${cost.observacao || "-"}</td>
            <td class="table-actions">
                <button class="btn-delete" onclick="deleteCost(${cost.id})">Excluir</button>
            </td>
        </tr>
    `).join("");
}

function deleteCost(id) {
    if (!confirm("Deseja excluir este custo?")) return;

    const costs = getCosts();
    const updatedCosts = costs.filter(cost => Number(cost.id) !== Number(id));
    saveCosts(updatedCosts);

    renderCostsPage();
}

function formatDateBR(dateString) {
    if (!dateString) return "-";
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
}