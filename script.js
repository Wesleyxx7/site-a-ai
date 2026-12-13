const WHATSAPP_NUMBER = "5598999999999"; // Troque pelo WhatsApp da loja, com código do país e DDD.

const products = {
  popular: [
    { id: "acai330", name: "Açaí cremoso (330 ml)", price: 14.99, emoji: "🍧", photo: "f484b0ffdc0ba20338a73a07161fde8b.webp", description: "Serve 1 pessoa · bem cremoso", kind: "acai" },
    { id: "acai400", name: "Açaí cremoso (400 ml)", price: 18, emoji: "🍧", photo: "4bb98748e1d964ea1b7a933504bb27df.webp", description: "Uma dose extra de felicidade", kind: "acai" },
    { id: "hotdog", name: "Cachorro-quente", price: 19.99, emoji: "🌭", description: "Clássico e caprichado", kind: "regular", art: "hotdog" },
    { id: "acai550", name: "Açaí cremoso (550 ml)", price: 25, emoji: "🍧", description: "Para aproveitar sem pressa", kind: "acai" }
  ],
  acai: [
    { id: "acai330", name: "Açaí cremoso (330 ml)", price: 14.99, emoji: "🍧", photo: "f484b0ffdc0ba20338a73a07161fde8b.webp", description: "330 ml · serve 1 pessoa", kind: "acai" },
    { id: "acai400", name: "Açaí cremoso (400 ml)", price: 18, emoji: "🍧", photo: "4bb98748e1d964ea1b7a933504bb27df.webp", description: "400 ml · bebida gelada", kind: "acai" },
    { id: "acai550", name: "Açaí cremoso (550 ml)", price: 25, emoji: "🍧", photo: "6a9a53e7f20d2bfccf19fd4a0f0cdebe.webp", description: "550 ml · bebida gelada", kind: "acai" },
    { id: "acai770", name: "Açaí cremoso (770 ml)", price: 27, emoji: "🍧", photo: "a3f07baa9f16a7217b6b6c8bd8bfed93.webp", description: "770 ml · para dividir ou não", kind: "acai" }
  ],
  drinks: [
    { id: "coca", name: "Coca-Cola lata", price: 6, emoji: "🥤", description: "Lata geladinha", kind: "regular", art: "drink" },
    { id: "cocazero", name: "Coca Zero lata", price: 6, emoji: "🥤", description: "Lata geladinha", kind: "regular", art: "drink" },
    { id: "fanta", name: "Fanta lata", price: 6, emoji: "🥤", description: "Lata geladinha", kind: "regular", art: "drink" },
    { id: "fanta1l", name: "Fanta 1 L", price: 9, emoji: "🥤", description: "Para compartilhar", kind: "regular", art: "drink" }
  ]
};

const combo = { id: "combo", name: "Combo do Coroa", price: 39.98, emoji: "🌭🍧🥤", detail: "Cachorro-quente + açaí 330 ml + Coca-Cola lata" };
const addons = [
  { name: "Leite em pó", price: 2 },
  { name: "Leite condensado", price: 2 },
  { name: "Granola", price: 2 },
  { name: "Paçoca", price: 2 },
  { name: "Banana", price: 2 },
  { name: "Morango", price: 3 }
];
const cart = [];
let selectedAcai = null;
const money = value => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function renderProducts(list, targetId) {
  const target = document.getElementById(targetId);
  target.innerHTML = list.map(product => `
    <article class="product-card">
      <div class="product-art ${product.art || ""} ${product.photo ? "has-photo" : ""}">${product.photo ? `<img class="product-photo" src="${product.photo}" alt="${product.name}" loading="lazy" />` : `<span class="product-emoji" aria-hidden="true">${product.emoji}</span>`}</div>
      <div class="product-body">
        <h4 class="product-name">${product.name}</h4>
        <p class="product-description">${product.description}</p>
        <div class="product-bottom"><span class="product-price">${money(product.price)}</span>
          <button class="add-button" type="button" aria-label="Adicionar ${product.name}" data-product="${product.id}">+</button>
        </div>
      </div>
    </article>`).join("");
}

renderProducts(products.popular, "popular-products");
renderProducts(products.acai, "acai-products");
renderProducts(products.drinks, "drink-products");

document.addEventListener("click", event => {
  const button = event.target.closest("[data-product]");
  if (!button) return;
  const product = [...products.popular, ...products.acai, ...products.drinks].find(item => item.id === button.dataset.product);
  if (!product) return;
  if (product.kind === "acai") openAcaiCustomizer(product);
  else addToCart({ ...product, detail: "" });
});

document.querySelector("[data-add='combo']").addEventListener("click", () => addToCart(combo));

function openAcaiCustomizer(product) {
  selectedAcai = product;
  document.getElementById("dialog-title").textContent = product.name;
  document.getElementById("addon-list").innerHTML = addons.map((addon, index) => `
    <div class="addon-row"><label><input type="checkbox" value="${index}" /><span>${addon.name}</span></label><span class="addon-price">+ ${money(addon.price)}</span></div>`).join("");
  updateDialogPrice();
  document.getElementById("addon-list").onchange = updateDialogPrice;
  document.getElementById("customize-dialog").showModal();
}

function updateDialogPrice() {
  const checked = [...document.querySelectorAll("#addon-list input:checked")];
  const extras = checked.reduce((sum, input) => sum + addons[Number(input.value)].price, 0);
  document.getElementById("dialog-price").textContent = money(selectedAcai.price + extras);
}

document.getElementById("confirm-add").addEventListener("click", () => {
  if (!selectedAcai) return;
  const selected = [...document.querySelectorAll("#addon-list input:checked")].map(input => addons[Number(input.value)]);
  const detail = selected.length ? selected.map(addon => addon.name).join(", ") : "Sem adicionais";
  const price = selectedAcai.price + selected.reduce((sum, addon) => sum + addon.price, 0);
  addToCart({ ...selectedAcai, price, detail });
  document.getElementById("customize-dialog").close();
});

function addToCart(product) {
  const key = `${product.id}|${product.detail || ""}`;
  const existing = cart.find(item => item.key === key);
  if (existing) existing.quantity++;
  else cart.push({ ...product, key, quantity: 1 });
  renderCart();
}

function renderCart() {
  const itemsElement = document.getElementById("cart-items");
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("cart-count").textContent = `${count} ${count === 1 ? "item" : "itens"}`;
  document.getElementById("floating-count").textContent = count;
  document.getElementById("cart-total").textContent = money(total);
  if (!cart.length) {
    itemsElement.innerHTML = '<div class="empty-cart"><span>🛍️</span><b>Seu carrinho está vazio</b><small>Adicione uma delícia do cardápio para começar.</small></div>';
    return;
  }
  itemsElement.innerHTML = cart.map(item => `
    <div class="cart-line"><div class="cart-line-name">${item.name}<span class="cart-line-detail">${item.detail || ""}</span></div>
      <span class="cart-line-price">${money(item.price * item.quantity)}</span>
      <div class="quantity-control"><button type="button" data-change="-1" data-key="${encodeURIComponent(item.key)}" aria-label="Remover um">−</button><span>${item.quantity}</span><button type="button" data-change="1" data-key="${encodeURIComponent(item.key)}" aria-label="Adicionar um">+</button></div>
    </div>`).join("");
}

document.getElementById("cart-items").addEventListener("click", event => {
  const button = event.target.closest("[data-change]");
  if (!button) return;
  const item = cart.find(entry => entry.key === decodeURIComponent(button.dataset.key));
  if (!item) return;
  item.quantity += Number(button.dataset.change);
  if (item.quantity <= 0) cart.splice(cart.indexOf(item), 1);
  renderCart();
});

document.getElementById("clear-cart").addEventListener("click", () => {
  cart.length = 0;
  renderCart();
});

const orderType = document.getElementById("order-type");
function updateAddressField() {
  const isDelivery = orderType.value === "Entrega";
  document.getElementById("address-field").hidden = !isDelivery;
  document.getElementById("customer-address").required = isDelivery;
}
orderType.addEventListener("change", updateAddressField);
updateAddressField();

document.getElementById("order-form").addEventListener("submit", event => {
  event.preventDefault();
  if (!cart.length) {
    alert("Adicione pelo menos um item ao seu pedido.");
    document.getElementById("cardapio").scrollIntoView({ behavior: "smooth" });
    return;
  }
  const name = document.getElementById("customer-name").value.trim();
  const type = orderType.value;
  const address = document.getElementById("customer-address").value.trim();
  const day = document.getElementById("order-day").value;
  const time = document.getElementById("order-time").value;
  const notes = document.getElementById("order-notes").value.trim();
  const lines = cart.map(item => `• ${item.quantity}x ${item.name}${item.detail ? ` (${item.detail})` : ""} — ${money(item.price * item.quantity)}`);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const message = [
    "Olá, Coroa Açaí! Quero fazer um pedido 👑",
    "",
    "*Meu pedido:*",
    ...lines,
    `*Total: ${money(total)}*`,
    "",
    `*Nome:* ${name}`,
    `*Modalidade:* ${type}`,
    ...(type === "Entrega" ? [`*Endereço:* ${address}`] : []),
    `*Agendamento:* ${day} às ${time}`,
    ...(notes ? [`*Observações:* ${notes}`] : [])
  ].join("\n");
  const phone = WHATSAPP_NUMBER.replace(/\D/g, "");
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});

document.getElementById("copy-prompt").addEventListener("click", async () => {
  const prompt = document.getElementById("site-prompt").value;
  const feedback = document.getElementById("copy-feedback");
  try {
    await navigator.clipboard.writeText(prompt);
    feedback.textContent = "Prompt copiado!";
  } catch {
    const textarea = document.getElementById("site-prompt");
    textarea.select();
    document.execCommand("copy");
    feedback.textContent = "Prompt copiado!";
  }
  setTimeout(() => { feedback.textContent = ""; }, 2500);
});

renderCart();
