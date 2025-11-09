const apiURL = "https://striveschool-api.herokuapp.com/api/product/";
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OTAzNDNlNTQ3YmY1ZTAwMTUxYzk1MGYiLCJpYXQiOjE3NjIzNjc5MTYsImV4cCI6MTc2MzU3NzUxNn0.LBEVAqvpx_8kMp7QOEDChsHdBQ1DVeoBcf3LCxtp4fs";

const container = document.getElementById("productContainer");
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

async function loadProduct() {
  try {
    const res = await fetch(apiURL + id, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("❌ Prodotto non trovato");
    const product = await res.json();

    container.innerHTML = `
      <div class="product-container">
        <img src="${product.imageUrl || 'https://via.placeholder.com/600x400?text=Nessuna+Immagine'}"
             alt="${product.name}"
             class="product-image">
        <div class="product-info">
          <h2>${product.name}</h2>
          <h6 class="text-accent mb-3">${product.brand}</h6>
          <p>${product.description || "Nessuna descrizione disponibile"}</p>
          <div class="product-price">€${product.price?.toFixed(2) || "0.00"}</div>
          <button class="btn-add-cart" id="addToCartBtn">
            <i class="bi bi-cart-plus me-2"></i>Aggiungi al carrello
          </button>
        </div>
      </div>
    `;

    document.getElementById("addToCartBtn").addEventListener("click", () => {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];
      const existing = cart.find(i => i.id === id);

      if (existing) existing.qty++;
      else cart.push({
        id,
        name: product.name,
        price: product.price,
        qty: 1
      });

      localStorage.setItem("cart", JSON.stringify(cart));

      showToast(`✅ ${product.name} aggiunto al carrello`);
    });

  } catch (err) {
    container.innerHTML = `<p class="text-center text-danger mt-5">${err.message}</p>`;
  }
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '25px';
  toast.style.right = '25px';
  toast.style.padding = '12px 18px';
  toast.style.borderRadius = '8px';
  toast.style.background = '#00e5ff';
  toast.style.color = '#000';
  toast.style.fontWeight = '600';
  toast.style.boxShadow = '0 0 15px rgba(0,229,255,0.7)';
  toast.style.zIndex = '9999';
  toast.style.opacity = '0';
  toast.style.transition = 'all 0.3s ease';
  document.body.appendChild(toast);

  setTimeout(() => (toast.style.opacity = '1'), 50);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 400);
  }, 2000);
}

loadProduct();
