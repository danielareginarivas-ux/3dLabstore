document.addEventListener("DOMContentLoaded", () => {
    setupPerfil();
    setupBusca();
    setupNotificacoes();
});

/* =========================
   PERFIL (troca nome/avatar)
========================= */

// Edite os nomes e caminhos das fotos dos 2 perfis aqui:
const PERFIS = [
    { nome: "Daniela", avatar: "img/dany.png" },
    { nome: "Eduardo", avatar: "img/eduardo.png" }
];

function getPerfilAtivoIndex() {
    return Number(localStorage.getItem("perfilAtivoIndex") || 0);
}

function renderPerfil() {
    const perfil = PERFIS[getPerfilAtivoIndex()] || PERFIS[0];
    const nomeEl = document.getElementById("usuarioNome");
    const avatarEl = document.getElementById("usuarioAvatar");

    if (nomeEl) nomeEl.textContent = perfil.nome;
    if (avatarEl) avatarEl.src = perfil.avatar;
}

function setupPerfil() {
    renderPerfil();

    const usuario = document.querySelector(".usuario");
    if (!usuario) return;

    usuario.style.cursor = "pointer";
    usuario.title = "Clique para trocar de perfil";

    usuario.addEventListener("click", () => {
        const proximo = (getPerfilAtivoIndex() + 1) % PERFIS.length;
        localStorage.setItem("perfilAtivoIndex", proximo);
        renderPerfil();
    });
}

/* =========================
   BUSCA (barra superior -> produtos)
========================= */

function setupBusca() {
    const input = document.getElementById("topSearchInput");
    if (!input) return;

    // Se chegou nessa página vindo de uma busca (?busca=algo), aplica o filtro
    const params = new URLSearchParams(window.location.search);
    const termoUrl = params.get("busca");

    if (termoUrl && typeof filterProductsTable === "function") {
        input.value = termoUrl;
        filterProductsTable(termoUrl);
    }

    input.addEventListener("keypress", (event) => {
        if (event.key !== "Enter") return;

        const termo = input.value.trim();

        if (typeof filterProductsTable === "function") {
            // já estamos na página de produtos: filtra na hora
            filterProductsTable(termo);
        } else {
            // qualquer outra página: manda pra produtos.html com o termo
            window.location.href = "produtos.html?busca=" + encodeURIComponent(termo);
        }
    });
}

/* =========================
   NOTIFICAÇÕES (sino - estoque baixo)
========================= */

function setupNotificacoes() {
    const bellIcon = document.querySelector(".icon-btn .bi-bell");
    const bellBtn = bellIcon ? bellIcon.closest("button") : null;

    if (!bellBtn || typeof getProducts !== "function") return;

    bellBtn.style.position = "relative";

    const badge = document.createElement("span");
    badge.className = "notif-badge";
    bellBtn.appendChild(badge);

    const dropdown = document.createElement("div");
    dropdown.className = "notif-dropdown";
    dropdown.style.display = "none";
    document.body.appendChild(dropdown);

    function renderNotificacoes() {
        const produtos = getProducts();
        const baixos = produtos.filter(
            produto => Number(produto.estoque) <= Number(produto.minimo)
        );

        badge.textContent = baixos.length;
        badge.style.display = baixos.length ? "flex" : "none";

        dropdown.innerHTML = baixos.length
            ? baixos.map(produto => `
                <div class="notif-item">
                    <i class="bi bi-exclamation-triangle-fill danger"></i>
                    <span>${produto.nome} — estoque ${produto.estoque}/${produto.minimo}</span>
                </div>
            `).join("")
            : `<div class="notif-item">Nenhum alerta no momento.</div>`;
    }

    function posicionarDropdown() {
        const rect = bellBtn.getBoundingClientRect();
        dropdown.style.top = (rect.bottom + window.scrollY + 10) + "px";
        dropdown.style.left = (rect.right + window.scrollX - 280) + "px";
    }

    bellBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        renderNotificacoes();
        posicionarDropdown();
        dropdown.style.display = dropdown.style.display === "none" ? "block" : "none";
    });

    document.addEventListener("click", () => {
        dropdown.style.display = "none";
    });

    renderNotificacoes();
}