const apiURL = "https://striveschool-api.herokuapp.com/api/product/";
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OTAzNDNlNTQ3YmY1ZTAwMTUxYzk1MGYiLCJpYXQiOjE3NjIzNjc5MTYsImV4cCI6MTc2MzU3NzUxNn0.LBEVAqvpx_8kMp7QOEDChsHdBQ1DVeoBcf3LCxtp4fs";

const productForm = document.getElementById('productForm');
const productTable = document.querySelector('#productTable tbody');
const resetFormBtn = document.getElementById('resetForm');

let editingId = null;

async function loadProducts() {
  try {
    const res = await fetch(apiURL, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Errore nel caricamento prodotti');
    const products = await res.json();
    displayProducts(products);
  } catch (err) {
    console.error(err);
    productTable.innerHTML = `
      <tr>
        <td colspan="4" class="text-danger text-center">
          ${err.message}
        </td>
      </tr>`;
  }
}

function displayProducts(products) {
  productTable.innerHTML = '';
  products.forEach(prod => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${prod.name}</td>
      <td>${prod.brand}</td>
      <td>€${prod.price.toFixed(2)}</td>
      <td>
        <button class="btn btn-sm btn-outline-info me-2" onclick="editProduct('${prod._id}')">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct('${prod._id}')">
          <i class="bi bi-trash"></i>
        </button>
      </td>`;
    productTable.appendChild(tr);
  });
}

productForm.addEventListener('submit', async e => {
  e.preventDefault();

  const newProduct = {
    name: document.getElementById('name').value.trim(),
    description: document.getElementById('description').value.trim(),
    brand: document.getElementById('brand').value.trim(),
    imageUrl: document.getElementById('imageUrl').value.trim(),
    price: parseFloat(document.getElementById('price').value)
  };

  try {
    const method = editingId ? 'PUT' : 'POST';
    const endpoint = editingId ? `${apiURL}${editingId}` : apiURL;

    const res = await fetch(endpoint, {
      method,
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newProduct)
    });

    if (!res.ok) throw new Error('Errore nel salvataggio del prodotto');

    showToast(editingId ? 'Prodotto aggiornato con successo!' : 'Nuovo prodotto aggiunto 🎉');
    productForm.reset();
    editingId = null;
    loadProducts();

  } catch (err) {
    showToast('❌ ' + err.message, true);
  }
});

async function editProduct(id) {
  try {
    const res = await fetch(apiURL + id, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const prod = await res.json();

    document.getElementById('name').value = prod.name;
    document.getElementById('description').value = prod.description;
    document.getElementById('brand').value = prod.brand;
    document.getElementById('price').value = prod.price;
    document.getElementById('imageUrl').value = prod.imageUrl;

    editingId = id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('✏️ Modalità modifica attiva');
  } catch (err) {
    showToast('Errore nel caricamento del prodotto', true);
  }
}

async function deleteProduct(id) {
  if (!confirm("Sei sicuro di voler eliminare questo prodotto?")) return;
  try {
    const res = await fetch(apiURL + id, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Errore durante l\'eliminazione');
    showToast('🗑️ Prodotto eliminato');
    loadProducts();
  } catch (err) {
    showToast('❌ ' + err.message, true);
  }
}

resetFormBtn.addEventListener('click', () => {
  productForm.reset();
  editingId = null;
  showToast('Modulo ripristinato');
});

function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '30px';
  toast.style.right = '30px';
  toast.style.padding = '12px 18px';
  toast.style.borderRadius = '8px';
  toast.style.zIndex = '9999';
  toast.style.fontWeight = '500';
  toast.style.color = '#000';
  toast.style.background = isError ? '#ff4d4f' : '#00e5ff';
  toast.style.boxShadow = '0 0 20px rgba(0, 229, 255, 0.7)';
  toast.style.transition = 'all 0.3s ease';
  toast.style.opacity = '0';
  document.body.appendChild(toast);

  setTimeout(() => toast.style.opacity = '1', 50);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 400);
  }, 2300);
}

loadProducts();
