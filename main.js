const apiURL = "https://striveschool-api.herokuapp.com/api/product/";
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OTAzNDNlNTQ3YmY1ZTAwMTUxYzk1MGYiLCJpYXQiOjE3NjIzNjc5MTYsImV4cCI6MTc2MzU3NzUxNn0.LBEVAqvpx_8kMp7QOEDChsHdBQ1DVeoBcf3LCxtp4fs";

const productList = document.getElementById('productList');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const clearCartBtn = document.getElementById('clearCart');
const searchInput = document.getElementById('searchInput');

let cart = [];
let allProducts = [];

async function loadProducts() {
  try {
    const res = await fetch(apiURL, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (!res.ok) throw new Error(`Errore HTTP: ${res.status}`);

    const products = await res.json();
    allProducts = products;
    displayProducts(products);
  } catch (err) {
    console.error("Errore nel caricamento:", err);
    productList.innerHTML = `<p class="text-center text-danger mt-5">Errore nel caricamento dei prodotti.<br>${err.message}</p>`;
  }
}

function displayProducts(products) {
  if (!Array.isArray(products) || products.length === 0) {
    productList.innerHTML = `<p class="text-center text-muted mt-5">Nessun prodotto trovato 😢</p>`;
    return;
  }

  let html = "";
  products.forEach(prod => {
    const { _id, name, description, imageUrl, price, brand } = prod;

    html += `
      <div class="col-12 col-sm-6 col-md-4 col-lg-3">
        <div class="product-card h-100" data-id="${_id}">
          <div class="product-img-wrapper">
            <img src="${imageUrl || 'https://via.placeholder.com/400x300?text=No+Image'}"
                 alt="${name || 'Prodotto'}" class="product-img">
          </div>
          <div class="product-body">
            <h6 class="product-name">${name || 'Prodotto senza nome'}</h6>
            <p class="product-brand">${brand || 'Senza brand'}</p>
            <p class="product-description">
              ${description ? description.substring(0, 60) + '...' : 'Nessuna descrizione disponibile'}
            </p>
            <div class="product-footer">
              <span class="product-price">€${price?.toFixed(2) || '0.00'}</span>
              <button class="btn-add add-to-cart"
                data-id="${_id}"
                data-name="${encodeURIComponent(name || 'Prodotto')}"
                data-price="${price || 0}">
                <i class="bi bi-cart-plus"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  productList.innerHTML = html;
}

productList.addEventListener("click", (e) => {
  const cartBtn = e.target.closest(".add-to-cart");
  const card = e.target.closest(".product-card");

  if (cartBtn) {
    e.stopPropagation();
    const id = cartBtn.dataset.id;
    const name = decodeURIComponent(cartBtn.dataset.name);
    const price = parseFloat(cartBtn.dataset.price);
    addToCart(id, name, price);
    return;
  }

  if (card) {
    const id = card.dataset.id;
    window.location.href = `product.html?id=${id}`; // ✅ percorso corretto (stessa cartella)
  }
});

searchInput.addEventListener('input', e => {
  const term = e.target.value.toLowerCase();
  const filtered = allProducts.filter(p =>
    p.name.toLowerCase().includes(term) ||
    p.brand.toLowerCase().includes(term) ||
    p.description.toLowerCase().includes(term)
  );
  displayProducts(filtered);
});

function addToCart(id, name, price) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty++;
  else cart.push({ id, name, price, qty: 1 });
  updateCart();
  showToast(`✅ ${name} aggiunto al carrello`);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

function updateCart() {
  cartItems.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="text-muted">Il carrello è vuoto.</p>';
  } else {
    cart.forEach(item => {
      total += item.price * item.qty;
      const div = document.createElement('div');
      div.classList.add('d-flex', 'justify-content-between', 'align-items-center', 'mb-2');
      div.innerHTML = `
        <div>
          <strong>${item.name}</strong><br>
          <small>€${item.price.toFixed(2)} × ${item.qty}</small>
        </div>
        <div>
          <button class="btn btn-sm btn-outline-secondary me-1" onclick="changeQty('${item.id}', -1)">−</button>
          <button class="btn btn-sm btn-outline-secondary me-1" onclick="changeQty('${item.id}', 1)">+</button>
          <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart('${item.id}')">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      `;
      cartItems.appendChild(div);
    });
  }

  cartCount.textContent = cart.reduce((a, b) => a + b.qty, 0);
  cartTotal.textContent = total.toFixed(2);
  localStorage.setItem("cart", JSON.stringify(cart));
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  updateCart();
}

clearCartBtn.addEventListener('click', () => {
  cart = [];
  updateCart();
  showToast('🗑️ Carrello svuotato');
});

function loadCart() {
  const saved = localStorage.getItem('cart');
  if (saved) {
    cart = JSON.parse(saved);
    updateCart();
  }
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '25px';
  toast.style.right = '25px';
  toast.style.padding = '10px 16px';
  toast.style.borderRadius = '8px';
  toast.style.background = '#00e5ff';
  toast.style.color = '#000';
  toast.style.fontWeight = '600';
  toast.style.boxShadow = '0 0 15px rgba(0,229,255,0.6)';
  toast.style.zIndex = '9999';
  toast.style.opacity = '0';
  toast.style.transition = 'all 0.3s ease';
  document.body.appendChild(toast);

  setTimeout(() => (toast.style.opacity = '1'), 100);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 400);
  }, 2000);
}

loadCart();
loadProducts();
