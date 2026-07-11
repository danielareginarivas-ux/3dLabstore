document.addEventListener("DOMContentLoaded", () => {
  renderProducts();

  const form = document.getElementById("productForm");
  if (form) {
    form.addEventListener("submit", saveProductFromForm);
  }
});

function saveProductFromForm(e) {
  e.preventDefault();

  const products = getProducts();
  const id = document.getElementById("productId").value;

  const data = {
    id: id ? Number(id) : nextId(products),
    nome: document.getElementById("nome").value.trim(),
    categoria: document.getElementById("categoria").value.trim(),
    preco: Number(document.getElementById("preco").value),
    custo: Number(document.getElementById("custo").value),
    estoque: Number(document.getElementById("estoque").value),
    minimo: Number(document.getElementById("minimo").value),
    imagem: document.getElementById("imagem").value.trim()
  };

  if (!data.nome) {
    alert("Informe o nome do produto.");
    return;
  }

  const index = products.findIndex(p => Number(p.id) === Number(data.id));

  if (index >= 0) {
    products[index] = data; // edição
  } else {
    products.push(data); // novo cadastro
  }

  saveProducts(products);

  e.target.reset();
  document.getElementById("productId").value = "";

  renderProducts();
  updateSidebarLowStock();

  alert(index >= 0 ? "Produto atualizado com sucesso!" : "Produto cadastrado com sucesso!");
}

function renderProducts(products) {
  const tbody = document.getElementById("productsTableBody");
  if (!tbody) return;

  if (!products) {
    products = getProducts();
  }

  if (!products.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8">Nenhum produto cadastrado.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = products.map(p => `
    <tr>
      <td>${p.nome}</td>
      <td>${p.categoria}</td>
      <td>${currency(p.preco)}</td>
      <td>${currency(p.custo)}</td>
      <td>${p.estoque}</td>
      <td>${p.minimo}</td>
      <td>
        ${p.estoque <= p.minimo
          ? '<span class="tag low">Baixo</span>'
          : '<span class="tag ok">OK</span>'}
      </td>
      <td class="actions">
        <button class="btn-secondary" onclick="editProduct(${p.id})">Editar</button>
        <button class="btn-danger" onclick="removeProduct(${p.id})">Excluir</button>
      </td>
    </tr>
  `).join("");
}

function editProduct(id) {
  const p = getProducts().find(item => Number(item.id) === Number(id));
  if (!p) return;

  document.getElementById("productId").value = p.id;
  document.getElementById("nome").value = p.nome;
  document.getElementById("categoria").value = p.categoria;
  document.getElementById("preco").value = p.preco;
  document.getElementById("custo").value = p.custo;
  document.getElementById("estoque").value = p.estoque;
  document.getElementById("minimo").value = p.minimo;
  document.getElementById("imagem").value = p.imagem || "";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function removeProduct(id) {
  if (!confirm("Excluir este produto?")) return;

  const products = getProducts().filter(p => Number(p.id) !== Number(id));
  saveProducts(products);

  renderProducts();
  updateSidebarLowStock();
}

function filterProductsTable(termo) {
  const term = (termo || "").toLowerCase().trim();

  if (!term) {
    renderProducts();
    return;
  }

  const filtrados = getProducts().filter(p =>
    p.nome.toLowerCase().includes(term)
  );

  renderProducts(filtrados);
}
document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
    updateSidebarLowStock();
});
