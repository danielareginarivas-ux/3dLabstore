document.addEventListener("DOMContentLoaded", () => {
    renderDashboard();
    renderLatestSales();
    renderFinancialChart();
    renderDailySalesChart();
    renderTopProducts();
    renderDashboardLowStock();
    updateSidebarLowStock();
    renderProductsCarousel();
    setupProductsCarousel();
    setupQuickActions();
    renderReminders();
    setupReminders();

    const periodSelect = document.getElementById("salesPeriodSelect");
    if (periodSelect) {
        periodSelect.addEventListener("change", renderDailySalesChart);
    }
});

/* =========================
   DASHBOARD CARDS
========================= */
function renderDashboard() {
    const products = getProducts();
    const sales = getSales();
    const costs = getCosts();

    const totalProducts = products.length;
    const totalStock = products.reduce((sum, product) => sum + Number(product.estoque || 0), 0);
    const totalSales = sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
    const totalCosts = costs.reduce((sum, cost) => sum + Number(cost.valor || 0), 0);
    const profit = totalSales - totalCosts;

    const productsEl = document.getElementById("dashboardProducts");
    const stockEl = document.getElementById("dashboardStock");
    const salesEl = document.getElementById("dashboardSales");
    const costsEl = document.getElementById("dashboardCosts");
    const profitEl = document.getElementById("dashboardProfit");

    if (productsEl) productsEl.textContent = totalProducts;
    if (stockEl) stockEl.textContent = totalStock;
    if (salesEl) salesEl.textContent = currency(totalSales);
    if (costsEl) costsEl.textContent = currency(totalCosts);
    if (profitEl) profitEl.textContent = currency(profit);
}

/* =========================
   ÚLTIMAS VENDAS
========================= */
function renderLatestSales() {
    const tbody = document.getElementById("latestSalesTable");
    if (!tbody) return;

    const sales = getSales();

    if (!sales.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">Nenhuma venda registrada.</td>
            </tr>
        `;
        return;
    }

    const latestSales = [...sales]
        .sort((a, b) => new Date(b.data) - new Date(a.data))
        .slice(0, 5);

    tbody.innerHTML = latestSales.map(sale => `
        <tr>
            <td>${formatDateBR(sale.data)}</td>
            <td>${sale.cliente || "-"}</td>
            <td>${sale.produtoNome}</td>
            <td>${sale.quantidade}</td>
            <td>${currency(sale.total)}</td>
        </tr>
    `).join("");
}

/* =========================
   GRÁFICO FINANCEIRO REAL
========================= */
function renderFinancialChart() {
    const chart = document.getElementById("financialChart");
    if (!chart) return;

    const sales = getSales();
    const costs = getCosts();

    const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
    const currentYear = new Date().getFullYear();

    const monthlyData = months.map((month, index) => {
        const salesTotal = sales
            .filter(sale => {
                const d = new Date(sale.data);
                return d.getMonth() === index && d.getFullYear() === currentYear;
            })
            .reduce((sum, sale) => sum + Number(sale.total || 0), 0);

        const costsTotal = costs
            .filter(cost => {
                const d = new Date(cost.data);
                return d.getMonth() === index && d.getFullYear() === currentYear;
            })
            .reduce((sum, cost) => sum + Number(cost.valor || 0), 0);

        return {
            month,
            sales: salesTotal,
            costs: costsTotal,
            profit: salesTotal - costsTotal
        };
    });

    const maxValue = Math.max(
        ...monthlyData.flatMap(item => [item.sales, item.costs, item.profit]),
        1
    );

    chart.innerHTML = monthlyData.map(item => `
        <div class="month">
            <div class="bars">
                <span class="bar sales" style="height:${(item.sales / maxValue) * 140}px"></span>
                <span class="bar costs" style="height:${(item.costs / maxValue) * 140}px"></span>
                <span class="bar profit" style="height:${(Math.max(item.profit, 0) / maxValue) * 140}px"></span>
            </div>
            <small>${item.month}</small>
        </div>
    `).join("");
}

/* =========================
   HELPERS
========================= */
function formatDateBR(dateString) {
    if (!dateString) return "-";
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
}
function renderDailySalesChart() {
    const chart = document.getElementById("dailySalesChart");
    const select = document.getElementById("salesPeriodSelect");
    if (!chart) return;

    const sales = getSales();
    const period = select ? select.value : "7";

    let labels = [];
    let values = [];

    const today = new Date();

    if (period === "7" || period === "30") {
        const days = Number(period);

        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(today.getDate() - i);

            const dateKey = formatDateKey(d);
            const label = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;

            labels.push(label);

            const dayTotal = sales
                .filter(sale => sale.data === dateKey)
                .reduce((sum, sale) => sum + Number(sale.total || 0), 0);

            values.push(dayTotal);
        }
    } else {
        const year = today.getFullYear();
        const month = today.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const d = new Date(year, month, day);
            const dateKey = formatDateKey(d);
            const label = `${String(day).padStart(2, "0")}/${String(month + 1).padStart(2, "0")}`;

            labels.push(label);

            const dayTotal = sales
                .filter(sale => sale.data === dateKey)
                .reduce((sum, sale) => sum + Number(sale.total || 0), 0);

            values.push(dayTotal);
        }
    }

    const maxValue = Math.max(...values, 1);

    chart.innerHTML = `
        <div class="daily-chart-bars">
            ${values.map((value, index) => {
                const height = (value / maxValue) * 220;
                return `
                    <div class="day-column">
                        <div class="day-bar-wrap">
                            <span class="day-value">${value > 0 ? currency(value) : ""}</span>
                            <div class="day-bar" style="height:${height}px"></div>
                        </div>
                        <small>${labels[index]}</small>
                    </div>
                `;
            }).join("")}
        </div>
    `;
}
function renderTopProducts() {
    const container = document.getElementById("topProductsList");
    if (!container) return;

    const sales = getSales();

    if (!sales.length) {
        container.innerHTML = `<p class="empty-box">Nenhuma venda registrada ainda.</p>`;
        return;
    }

    const grouped = {};

    sales.forEach(sale => {
        const name = sale.produtoNome || "Produto";
        const qty = Number(sale.quantidade || 0);

        if (!grouped[name]) {
            grouped[name] = 0;
        }

        grouped[name] += qty;
    });

    const products = Object.entries(grouped)
        .map(([nome, quantidade]) => ({ nome, quantidade }))
        .sort((a, b) => b.quantidade - a.quantidade);

    const totalSold = products.reduce((sum, item) => sum + item.quantidade, 0) || 1;
    const topProducts = products.slice(0, 6);

    container.innerHTML = topProducts.map((product, index) => {
        const percent = ((product.quantidade / totalSold) * 100).toFixed(1);

        return `
            <div class="top-product-item">
                <div class="top-product-info">
                    <span class="top-product-rank">${index + 1}º</span>
                    <div>
                        <strong>${product.nome}</strong>
                        <small>${product.quantidade} vendidos</small>
                    </div>
                </div>

                <div class="top-product-progress">
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${percent}%"></div>
                    </div>
                    <span>${percent}%</span>
                </div>
            </div>
        `;
    }).join("");
}
function renderDashboardLowStock() {
    const tbody = document.getElementById("dashboardLowStockTable");
    if (!tbody) return;

    const products = getProducts();
    const lowStock = products.filter(product => Number(product.estoque) <= Number(product.minimo));

    if (!lowStock.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4">Nenhum produto com estoque baixo.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = lowStock.map(product => `
        <tr>
            <td>${product.nome}</td>
            <td class="danger">${product.estoque}</td>
            <td>${product.minimo}</td>
            <td><i class="bi bi-exclamation-triangle-fill danger"></i></td>
        </tr>
    `).join("");
}
function formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
function setupQuickActions() {
    console.log("Setup Quick Actions executou");

    const btnQuickProduct = document.getElementById("btnQuickProduct");
    const btnQuickSale = document.getElementById("btnQuickSale");
    const btnQuickCost = document.getElementById("btnQuickCost");
    const btnQuickStock = document.getElementById("btnQuickStock");
    const btnQuickRestock = document.getElementById("btnQuickRestock");
    const btnQuickReports = document.getElementById("btnQuickReports");

    if (btnQuickProduct) {
        btnQuickProduct.addEventListener("click", () => {
            window.location.href = "produtos.html";
        });
    }

    if (btnQuickSale) {
        btnQuickSale.addEventListener("click", () => {
            window.location.href = "vendas.html";
        });
    }

    if (btnQuickCost) {
        btnQuickCost.addEventListener("click", () => {
            window.location.href = "custos.html";
        });
    }

    if (btnQuickStock) {
        btnQuickStock.addEventListener("click", () => {
            window.location.href = "estoque.html";
        });
    }

    if (btnQuickRestock) {
        btnQuickRestock.addEventListener("click", () => {
            window.location.href = "estoque.html";
        });
    }

   if (btnQuickReports){
    btnQuickReports.addEventListener("click",()=>{
        window.location.href = "relatorios.html";
    });
}
}
function renderProductsCarousel() {
    const track = document.getElementById("productsCarouselTrack");
    if (!track) return;

    const produtos = getProducts();

    const produtosComImagem = produtos.filter(
        produto => produto.imagem && produto.imagem.trim() !== ""
    );

    if (!produtosComImagem.length) {
        track.innerHTML = `
            <div class="empty-slide">
                Nenhuma imagem de produto cadastrada
            </div>
        `;
        return;
    }

    track.innerHTML = produtosComImagem.map(produto => `
        <div class="product-slide">
            <img src="${produto.imagem}" alt="${produto.nome}">
        </div>
    `).join("");
}
function setupProductsCarousel() {

    const track = document.getElementById("productsCarouselTrack");
    const prev = document.getElementById("carouselPrev");
    const next = document.getElementById("carouselNext");

    if (!track || !prev || !next) return;

    prev.addEventListener("click", () => {
        track.scrollBy({
            left: -240,
            behavior: "smooth"
        });
    });

    next.addEventListener("click", () => {
        track.scrollBy({
            left: 240,
            behavior: "smooth"
        });
    });

}

/* =========================
   LEMBRETES
========================= */
const REMINDERS_STORAGE_KEY = "reminders";
const REMINDER_COLORS = ["green", "yellow", "red"];

function getReminders() {
    const saved = localStorage.getItem(REMINDERS_STORAGE_KEY);

    if (saved) {
        return JSON.parse(saved);
    }

    const defaults = [
        { texto: "Comprar filamento branco", cor: "green" },
        { texto: "Fazer postagem do chaveiro NFC", cor: "yellow" },
        { texto: "Entregar pedido da Maria", cor: "red" }
    ];

    saveReminders(defaults);
    return defaults;
}

function saveReminders(reminders) {
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
}

function renderReminders() {
    const container = document.getElementById("remindersList");
    if (!container) return;

    const reminders = getReminders();

    if (!reminders.length) {
        container.innerHTML = `<p class="empty-box">Nenhum lembrete cadastrado.</p>`;
        return;
    }

    container.innerHTML = reminders.map((reminder, index) => `
        <div class="reminder-item ${reminder.cor}" data-index="${index}">
            <span class="dot"></span>
            <span>${reminder.texto}</span>
            <button class="delete-reminder" data-index="${index}">
                <i class="bi bi-trash"></i>
            </button>
        </div>
    `).join("");
}

function setupReminders() {
    const btnAdd = document.getElementById("btnAddReminder");
    const container = document.getElementById("remindersList");

    if (btnAdd) {
        btnAdd.addEventListener("click", () => {
            const texto = prompt("Digite o novo lembrete:");
            if (!texto || !texto.trim()) return;

            const reminders = getReminders();
            const cor = REMINDER_COLORS[reminders.length % REMINDER_COLORS.length];

            reminders.push({ texto: texto.trim(), cor });
            saveReminders(reminders);
            renderReminders();
        });
    }

    if (container) {
        container.addEventListener("click", (event) => {
            const btn = event.target.closest(".delete-reminder");
            if (!btn) return;

            const index = Number(btn.dataset.index);
            const reminders = getReminders();

            reminders.splice(index, 1);
            saveReminders(reminders);
            renderReminders();
        });
    }
}

