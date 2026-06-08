// ================= script.js =================

// ========== DATA & STATE ==========
let products = [];
let cart = [];
let currentTransaction = null;
let currentPage = 'kasir';
let editingProductId = null;

// ========== LOAD DATA FROM LOCALSTORAGE ==========
function loadData() {
  // Load products
  const savedProducts = localStorage.getItem('products');
  if (savedProducts) {
    products = JSON.parse(savedProducts);
  } else {
    // Default products
    products = [
      { id: 1, name: 'Chitato Beef BBQ 68gr', category: 'Keripik', price: 10000, stock: 50 },
      { id: 2, name: 'Oreo Vanilla 137gr', category: 'Biskuit', price: 12000, stock: 45 },
      { id: 3, name: 'Indomie Goreng 85gr', category: 'Mie Instan', price: 3500, stock: 100 },
      { id: 4, name: 'Aqua 220ml', category: 'Minuman', price: 3000, stock: 80 },
      { id: 5, name: 'Silverqueen Chunky Bar 100gr', category: 'Permen & Coklat', price: 18000, stock: 30 },
      { id: 6, name: 'Keripik Singkong Pedas 250gr', category: 'Snack Lokal', price: 15000, stock: 25 }
    ];
    saveProducts();
  }
  
  // Load cart
  const savedCart = localStorage.getItem('currentCart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
}

function saveProducts() {
  localStorage.setItem('products', JSON.stringify(products));
}

function saveCart() {
  localStorage.setItem('currentCart', JSON.stringify(cart));
}

// ========== NAVIGATION ==========
const navItems = document.querySelectorAll('.nav-item');
const pages = {
  kasir: document.getElementById('pageKasir'),
  produk: document.getElementById('pageProduk'),
  riwayat: document.getElementById('pageRiwayat')
};

function switchPage(pageName) {
  // Hide all pages
  Object.values(pages).forEach(page => page.style.display = 'none');
  
  // Remove active class from all nav items
  navItems.forEach(item => item.classList.remove('active'));
  
  // Show selected page
  pages[pageName].style.display = 'block';
  
  // Add active class to selected nav
  document.querySelector(`[data-page="${pageName}"]`).classList.add('active');
  
  // Update page title
  const titles = {
    kasir: 'Transaksi Baru',
    produk: 'Manajemen Produk',
    riwayat: 'Riwayat Transaksi'
  };
  document.getElementById('pageTitle').textContent = titles[pageName];
  
  currentPage = pageName;
  
  // Render page content
  if (pageName === 'produk') {
    renderProductTable();
  } else if (pageName === 'riwayat') {
    renderHistory();
  }
}

navItems.forEach(item => {
  item.addEventListener('click', () => {
    const page = item.dataset.page;
    switchPage(page);
  });
});

// ========== KASIR PAGE - PRODUCTS ==========
const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchProduct');

function renderProducts(filter = '') {
  productGrid.innerHTML = '';
  
  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(filter.toLowerCase())
  );
  
  filteredProducts.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card product-card-text';
    card.innerHTML = `
      <div class="product-name">${product.name}</div>
      <div class="product-price">Rp ${formatNumber(product.price)}</div>
      ${product.stock < 10 ? '<div class="product-stock-low">Stok: ' + product.stock + '</div>' : ''}
    `;
    card.onclick = () => addToCart(product);
    productGrid.appendChild(card);
  });
  
  if (filteredProducts.length === 0) {
    productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999; padding: 40px;">Produk tidak ditemukan</p>';
  }
}

searchInput.addEventListener('input', (e) => {
  renderProducts(e.target.value);
});

// ========== KASIR PAGE - CART ==========
const cartList = document.getElementById('cartList');
const cartEmpty = document.getElementById('cartEmpty');
const cartTotal = document.getElementById('cartTotal');
const subtotal = document.getElementById('subtotal');
const payButton = document.getElementById('payButton');
const clearCartBtn = document.getElementById('clearCart');

function addToCart(product) {
  const currentQty = cart.find(item => item.id === product.id)?.qty || 0;
  if (currentQty >= product.stock) {
    alert(`Stok ${product.name} tidak mencukupi!`);
    return;
  }
  
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  
  saveCart();
  renderCart();
  flashButton(payButton);
}

function updateQty(productId, change) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  
  const newQty = item.qty + change;
  const product = products.find(p => p.id === productId);
  
  if (newQty <= 0) {
    removeFromCart(productId);
  } else if (newQty <= product.stock) {
    item.qty = newQty;
    saveCart();
    renderCart();
  } else {
    alert(`Stok ${product.name} tidak mencukupi!`);
  }
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  renderCart();
}

function clearCart() {
  if (cart.length === 0) return;
  
  if (confirm('Hapus semua item dari keranjang?')) {
    cart = [];
    saveCart();
    renderCart();
  }
}

function renderCart() {
  cartList.innerHTML = '';
  
  if (cart.length === 0) {
    cartEmpty.style.display = 'block';
    cartList.style.display = 'none';
    payButton.disabled = true;
    clearCartBtn.disabled = true;
  } else {
    cartEmpty.style.display = 'none';
    cartList.style.display = 'flex';
    payButton.disabled = false;
    clearCartBtn.disabled = false;
    
    cart.forEach(item => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">Rp ${formatNumber(item.price)}</div>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
          <span class="qty-display">${item.qty}</span>
          <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
          <span class="item-total">Rp ${formatNumber(item.price * item.qty)}</span>
          <button class="delete-btn" onclick="removeFromCart(${item.id})">🗑</button>
        </div>
      `;
      cartList.appendChild(row);
    });
  }
  
  updateCartTotal();
}

function updateCartTotal() {
  const total = calculateTotal();
  cartTotal.textContent = `Rp ${formatNumber(total)}`;
  subtotal.textContent = `Rp ${formatNumber(total)}`;
}

function calculateTotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

clearCartBtn.onclick = clearCart;

// ========== PAYMENT ==========
const paymentModal = document.getElementById('paymentModal');
const closeModalBtn = document.getElementById('closeModal');
const payMethods = document.querySelectorAll('.pay-method');
const cashSection = document.getElementById('cashSection');
const nonCashSection = document.getElementById('nonCashSection');
const nonCashLabel = document.getElementById('nonCashLabel');
const cashInput = document.getElementById('cashInput');
const changeText = document.getElementById('changeText');
const confirmPay = document.getElementById('confirmPay');
const cancelPay = document.getElementById('cancelPay');
const modalTotal = document.getElementById('modalTotal');
const quickBtns = document.querySelectorAll('.quick-btn');

let selectedMethod = null;

payButton.onclick = openPaymentModal;
closeModalBtn.onclick = closePaymentModal;
cancelPay.onclick = closePaymentModal;

function openPaymentModal() {
  if (cart.length === 0) return;
  
  const total = calculateTotal();
  modalTotal.textContent = `Rp ${formatNumber(total)}`;
  
  selectedMethod = null;
  payMethods.forEach(btn => btn.classList.remove('active'));
  cashSection.style.display = 'none';
  nonCashSection.style.display = 'none';
  cashInput.value = '';
  changeText.textContent = '';
  confirmPay.disabled = true;
  
  paymentModal.classList.add('show');
}

function closePaymentModal() {
  paymentModal.classList.remove('show');
}

payMethods.forEach(btn => {
  btn.onclick = () => selectPaymentMethod(btn.dataset.method, btn);
});

function selectPaymentMethod(method, button) {
  payMethods.forEach(btn => btn.classList.remove('active'));
  button.classList.add('active');
  selectedMethod = method;
  
  cashSection.style.display = 'none';
  nonCashSection.style.display = 'none';
  confirmPay.disabled = false;
  
  if (method === 'cash') {
    cashSection.style.display = 'block';
    cashInput.focus();
    confirmPay.disabled = true;
  } else {
    nonCashSection.style.display = 'block';
    nonCashLabel.textContent = 'QRIS';
  }
}

cashInput.oninput = calculateChange;

function calculateChange() {
  const total = calculateTotal();
  const paid = Number(cashInput.value) || 0;
  
  if (paid === 0) {
    changeText.textContent = '';
    confirmPay.disabled = true;
    return;
  }
  
  if (paid < total) {
    changeText.textContent = '❌ Nominal tidak mencukupi';
    changeText.style.color = '#ff4444';
    changeText.style.background = '#ffe0e0';
    confirmPay.disabled = true;
  } else {
    const change = paid - total;
    changeText.textContent = `✅ Kembalian: Rp ${formatNumber(change)}`;
    changeText.style.color = '#00aa00';
    changeText.style.background = '#e0ffe0';
    confirmPay.disabled = false;
  }
}

quickBtns.forEach(btn => {
  btn.onclick = () => {
    const amount = btn.dataset.amount;
    if (amount === 'exact') {
      const total = calculateTotal();
      cashInput.value = total;
    } else {
      cashInput.value = amount;
    }
    calculateChange();
  };
});

confirmPay.onclick = processPayment;

function processPayment() {
  if (!selectedMethod) {
    alert('Pilih metode pembayaran terlebih dahulu');
    return;
  }
  
  if (selectedMethod === 'cash') {
    const total = calculateTotal();
    const paid = Number(cashInput.value) || 0;
    
    if (paid < total) {
      alert('Nominal uang tidak mencukupi!');
      return;
    }
  }
  
  // Create transaction
  currentTransaction = {
    id: 'TRX' + Date.now(),
    date: new Date().toISOString(),
    items: [...cart],
    total: calculateTotal(),
    paymentMethod: selectedMethod,
    cashPaid: selectedMethod === 'cash' ? Number(cashInput.value) : null,
    change: selectedMethod === 'cash' ? Number(cashInput.value) - calculateTotal() : 0
  };
  
  // Update stock
  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    if (product) {
      product.stock -= item.qty;
    }
  });
  saveProducts();
  
  // Save transaction
  saveTransaction(currentTransaction);
  
  // Print receipt
  printReceipt(currentTransaction);
  
  // Clear cart
  cart = [];
  saveCart();
  renderCart();
  renderProducts(); // Update stock display
  
  closePaymentModal();
  showSuccessMessage();
}

function saveTransaction(transaction) {
  let history = JSON.parse(localStorage.getItem('transactionHistory') || '[]');
  history.unshift(transaction);
  
  if (history.length > 100) {
    history = history.slice(0, 100);
  }
  
  localStorage.setItem('transactionHistory', JSON.stringify(history));
}

paymentModal.onclick = (e) => {
  if (e.target === paymentModal) {
    closePaymentModal();
  }
};

// ========== PRODUCT MANAGEMENT ==========
const addProductBtn = document.getElementById('addProductBtn');
const productModal = document.getElementById('productModal');
const closeProductModal = document.getElementById('closeProductModal');
const cancelProductForm = document.getElementById('cancelProductForm');
const productForm = document.getElementById('productForm');
const searchProductManage = document.getElementById('searchProductManage');
const categoryFilter = document.getElementById('categoryFilter');
const stockFilter = document.getElementById('stockFilter');

addProductBtn.onclick = () => {
  editingProductId = null;
  document.getElementById('productModalTitle').textContent = 'Tambah Produk';
  productForm.reset();
  productModal.classList.add('show');
};

closeProductModal.onclick = () => productModal.classList.remove('show');
cancelProductForm.onclick = () => productModal.classList.remove('show');

productForm.onsubmit = (e) => {
  e.preventDefault();
  
  const formData = {
    id: editingProductId || Date.now(),
    name: document.getElementById('productName').value,
    category: document.getElementById('productCategory').value,
    price: Number(document.getElementById('productPrice').value),
    stock: Number(document.getElementById('productStock').value)
  };
  
  if (editingProductId) {
    // Update
    const index = products.findIndex(p => p.id === editingProductId);
    products[index] = formData;
  } else {
    // Add new
    products.push(formData);
  }
  
  saveProducts();
  renderProductTable();
  renderProducts(); // Update kasir page
  productModal.classList.remove('show');
  
  alert(editingProductId ? 'Produk berhasil diupdate!' : 'Produk berhasil ditambahkan!');
};

function editProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  editingProductId = id;
  document.getElementById('productModalTitle').textContent = 'Edit Produk';
  document.getElementById('productId').value = product.id;
  document.getElementById('productName').value = product.name;
  document.getElementById('productCategory').value = product.category;
  document.getElementById('productPrice').value = product.price;
  document.getElementById('productStock').value = product.stock;
  
  productModal.classList.add('show');
}

function deleteProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  if (confirm(`Hapus produk "${product.name}"?`)) {
    products = products.filter(p => p.id !== id);
    saveProducts();
    renderProductTable();
    renderProducts();
    alert('Produk berhasil dihapus!');
  }
}

function renderProductTable() {
  const tbody = document.getElementById('productTableBody');
  tbody.innerHTML = '';
  
  let filtered = [...products];
  
  // Apply filters
  const searchTerm = searchProductManage.value.toLowerCase();
  const category = categoryFilter.value;
  const stock = stockFilter.value;
  
  if (searchTerm) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(searchTerm)
    );
  }
  
  if (category) {
    filtered = filtered.filter(p => p.category === category);
  }
  
  if (stock === 'low') {
    filtered = filtered.filter(p => p.stock > 0 && p.stock < 10);
  } else if (stock === 'out') {
    filtered = filtered.filter(p => p.stock === 0);
  }
  
  filtered.forEach(product => {
    const tr = document.createElement('tr');
    
    let stockBadge = '';
    if (product.stock === 0) {
      stockBadge = '<span class="badge badge-danger">Habis</span>';
    } else if (product.stock < 10) {
      stockBadge = '<span class="badge badge-warning">Menipis</span>';
    } else {
      stockBadge = '<span class="badge badge-success">Tersedia</span>';
    }
    
    tr.innerHTML = `
      <td><strong>${product.name}</strong></td>
      <td><span class="badge badge-info">${product.category}</span></td>
      <td>Rp ${formatNumber(product.price)}</td>
      <td>${product.stock} ${stockBadge}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-icon btn-edit" onclick="editProduct(${product.id})">✏️ Edit</button>
          <button class="btn-icon btn-delete" onclick="deleteProduct(${product.id})">🗑️ Hapus</button>
        </div>
      </td>
    `;
    
    tbody.appendChild(tr);
  });
  
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px; color: #999;">Tidak ada produk</td></tr>';
  }
}

searchProductManage.addEventListener('input', renderProductTable);
categoryFilter.addEventListener('change', renderProductTable);
stockFilter.addEventListener('change', renderProductTable);

// ========== TRANSACTION HISTORY ==========
const dateFilter = document.getElementById('dateFilter');
const paymentFilter = document.getElementById('paymentFilter');
const clearFilters = document.getElementById('clearFilters');
const transactionModal = document.getElementById('transactionModal');
const closeTransactionModal = document.getElementById('closeTransactionModal');
const closeTransactionBtn = document.getElementById('closeTransactionBtn');
const reprintBtn = document.getElementById('reprintBtn');

let selectedTransaction = null;

closeTransactionModal.onclick = () => transactionModal.classList.remove('show');
closeTransactionBtn.onclick = () => transactionModal.classList.remove('show');

clearFilters.onclick = () => {
  dateFilter.value = '';
  paymentFilter.value = '';
  document.getElementById('statsDateLabel').textContent = 'Transaksi Hari Ini';
  renderHistory();
};

// Clear all data button
const clearAllDataBtn = document.getElementById('clearAllData');
clearAllDataBtn.onclick = () => {
  const confirmation = confirm(
    '⚠️ PERHATIAN!\n\n' +
    'Ini akan menghapus SEMUA DATA:\n' +
    '• Semua produk\n' +
    '• Semua riwayat transaksi\n' +
    '• Keranjang belanja\n\n' +
    'Data yang sudah dihapus TIDAK BISA dikembalikan!\n\n' +
    'Apakah Anda yakin?'
  );
  
  if (confirmation) {
    const doubleConfirm = confirm(
      '🚨 KONFIRMASI TERAKHIR!\n\n' +
      'Yakin mau hapus semua data?\n' +
      'Ketik OK untuk melanjutkan.'
    );
    
    if (doubleConfirm) {
      // Clear all localStorage
      localStorage.clear();
      
      alert('✅ Semua data berhasil dihapus!\n\nHalaman akan di-refresh.');
      
      // Reload page
      location.reload();
    }
  }
};

reprintBtn.onclick = () => {
  if (selectedTransaction) {
    printReceipt(selectedTransaction);
    alert('Struk sedang dicetak ulang...');
  }
};

function renderHistory() {
  const history = JSON.parse(localStorage.getItem('transactionHistory') || '[]');
  const tbody = document.getElementById('historyTableBody');
  const emptyState = document.getElementById('emptyHistory');
  const statsDateLabel = document.getElementById('statsDateLabel');
  
  tbody.innerHTML = '';
  
  let filtered = [...history];
  
  // Apply filters
  const selectedDate = dateFilter.value;
  const selectedPayment = paymentFilter.value;
  
  // Determine which date to calculate stats for
  let statsDate;
  let statsDateStr;
  
  if (selectedDate) {
    // Use filtered date
    statsDate = selectedDate;
    const dateObj = new Date(selectedDate + 'T00:00:00');
    statsDateStr = dateObj.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
    statsDateLabel.textContent = `Transaksi ${statsDateStr}`;
    
    filtered = filtered.filter(t => {
      const txDate = new Date(t.date).toISOString().split('T')[0];
      return txDate === selectedDate;
    });
  } else {
    // Use today
    const today = new Date();
    statsDate = today.toISOString().split('T')[0];
    statsDateLabel.textContent = 'Transaksi Hari Ini';
    
    filtered = filtered.filter(t => {
      const txDate = new Date(t.date).toISOString().split('T')[0];
      return txDate === statsDate;
    });
  }
  
  // Apply payment filter
  if (selectedPayment) {
    filtered = filtered.filter(t => t.paymentMethod === selectedPayment);
  }
  
  // Calculate stats for the date (before payment filter)
  const statsTransactions = history.filter(t => {
    const txDate = new Date(t.date).toISOString().split('T')[0];
    return txDate === statsDate;
  });
  
  document.getElementById('todayCount').textContent = statsTransactions.length;
  document.getElementById('todayTotal').textContent = 'Rp ' + formatNumber(
    statsTransactions.reduce((sum, t) => sum + t.total, 0)
  );
  
  if (filtered.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  
  emptyState.style.display = 'none';
  
  filtered.forEach(transaction => {
    const tr = document.createElement('tr');
    
    const date = new Date(transaction.date);
    const dateStr = date.toLocaleDateString('id-ID');
    const timeStr = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    
    const itemCount = transaction.items.reduce((sum, item) => sum + item.qty, 0);
    
    let paymentBadge = '';
    if (transaction.paymentMethod === 'cash') {
      paymentBadge = '<span class="badge badge-success">Tunai</span>';
    } else {
      paymentBadge = '<span class="badge badge-info">QRIS</span>';
    }
    
    tr.innerHTML = `
      <td><strong>${transaction.id}</strong></td>
      <td>${dateStr} ${timeStr}</td>
      <td>${itemCount} item</td>
      <td><strong>Rp ${formatNumber(transaction.total)}</strong></td>
      <td>${paymentBadge}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-icon btn-view" onclick="viewTransaction('${transaction.id}')">👁️ Detail</button>
        </div>
      </td>
    `;
    
    tbody.appendChild(tr);
  });
}

function viewTransaction(id) {
  const history = JSON.parse(localStorage.getItem('transactionHistory') || '[]');
  const transaction = history.find(t => t.id === id);
  
  if (!transaction) return;
  
  selectedTransaction = transaction;
  
  const date = new Date(transaction.date);
  const dateStr = date.toLocaleDateString('id-ID');
  const timeStr = date.toLocaleTimeString('id-ID');
  
  let itemsHTML = '';
  transaction.items.forEach(item => {
    itemsHTML += `
      <div class="item-row">
        <span>${item.name} x${item.qty}</span>
        <span>Rp ${formatNumber(item.price * item.qty)}</span>
      </div>
    `;
  });
  
  const detail = document.getElementById('transactionDetail');
  detail.innerHTML = `
    <div class="detail-row">
      <span class="detail-label">No. Transaksi</span>
      <span class="detail-value">${transaction.id}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Tanggal</span>
      <span class="detail-value">${dateStr} ${timeStr}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Metode Pembayaran</span>
      <span class="detail-value">${transaction.paymentMethod.toUpperCase()}</span>
    </div>
    
    <div class="items-list">
      <strong style="display: block; margin-bottom: 12px;">Items:</strong>
      ${itemsHTML}
    </div>
    
    <div class="detail-row" style="font-size: 16px;">
      <span class="detail-label"><strong>Total</strong></span>
      <span class="detail-value"><strong>Rp ${formatNumber(transaction.total)}</strong></span>
    </div>
    
    ${transaction.paymentMethod === 'cash' ? `
      <div class="detail-row">
        <span class="detail-label">Tunai</span>
        <span class="detail-value">Rp ${formatNumber(transaction.cashPaid)}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Kembalian</span>
        <span class="detail-value">Rp ${formatNumber(transaction.change)}</span>
      </div>
    ` : ''}
  `;
  
  transactionModal.classList.add('show');
}

dateFilter.addEventListener('change', renderHistory);
paymentFilter.addEventListener('change', renderHistory);

// ========== PRINT RECEIPT ==========
function printReceipt(transaction) {
  const receipt = generateReceiptHTML(transaction);
  printWithBrowser(receipt);
}

function generateReceiptHTML(transaction) {
  const now = new Date(transaction.date);
  const dateStr = now.toLocaleDateString('id-ID');
  const timeStr = now.toLocaleTimeString('id-ID');
  
  let itemsHTML = '';
  transaction.items.forEach(item => {
    itemsHTML += `
      <tr>
        <td>${item.name}</td>
        <td style="text-align: center">${item.qty}</td>
        <td style="text-align: right">Rp ${formatNumber(item.price)}</td>
        <td style="text-align: right">Rp ${formatNumber(item.price * item.qty)}</td>
      </tr>
    `;
  });
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Struk - ${transaction.id}</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 0;
        }
        body {
          font-family: 'Courier New', monospace;
          font-size: 12px;
          width: 80mm;
          padding: 5mm;
          margin: 0;
        }
        .header {
          text-align: center;
          border-bottom: 1px dashed #000;
          padding-bottom: 10px;
          margin-bottom: 10px;
        }
        .header h2 {
          margin: 5px 0;
          font-size: 18px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th, td {
          padding: 4px 2px;
          font-size: 11px;
        }
        th {
          border-bottom: 1px solid #000;
          text-align: left;
        }
        .totals {
          border-top: 1px dashed #000;
          margin-top: 10px;
          padding-top: 10px;
        }
        .totals .row {
          display: flex;
          justify-content: space-between;
          margin: 5px 0;
        }
        .totals .grand-total {
          font-size: 14px;
          font-weight: bold;
          border-top: 1px solid #000;
          padding-top: 5px;
          margin-top: 5px;
        }
        .footer {
          text-align: center;
          margin-top: 15px;
          padding-top: 10px;
          border-top: 1px dashed #000;
          font-size: 11px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h2>TOKO SERBA ADA</h2>
        <div>Jl. Raya No. 123, Jakarta</div>
        <div>Telp: 021-12345678</div>
      </div>
      
      <div style="margin: 10px 0; font-size: 11px;">
        <div>No: ${transaction.id}</div>
        <div>Tanggal: ${dateStr} ${timeStr}</div>
        <div>Kasir: Admin</div>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th style="text-align: center">Qty</th>
            <th style="text-align: right">Harga</th>
            <th style="text-align: right">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHTML}
        </tbody>
      </table>
      
      <div class="totals">
        <div class="row">
          <span>Subtotal:</span>
          <span>Rp ${formatNumber(transaction.total)}</span>
        </div>
        <div class="row grand-total">
          <span>TOTAL:</span>
          <span>Rp ${formatNumber(transaction.total)}</span>
        </div>
        ${transaction.paymentMethod === 'cash' ? `
          <div class="row" style="margin-top: 10px;">
            <span>Tunai:</span>
            <span>Rp ${formatNumber(transaction.cashPaid)}</span>
          </div>
          <div class="row">
            <span>Kembalian:</span>
            <span>Rp ${formatNumber(transaction.change)}</span>
          </div>
        ` : `
          <div class="row" style="margin-top: 10px;">
            <span>Metode:</span>
            <span>${transaction.paymentMethod.toUpperCase()}</span>
          </div>
        `}
      </div>
      
      <div class="footer">
        <div>Terima kasih atas kunjungan Anda</div>
        <div>Barang yang sudah dibeli tidak dapat ditukar</div>
      </div>
    </body>
    </html>
  `;
}

function printWithBrowser(receiptHTML) {
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  printWindow.document.write(receiptHTML);
  printWindow.document.close();
  
  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
    
    setTimeout(() => {
      printWindow.close();
    }, 100);
  };
}

// ========== UTILITY FUNCTIONS ==========
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function updateTime() {
  const now = new Date();
  document.getElementById('time').textContent = now.toLocaleTimeString('id-ID', { 
    hour: '2-digit', 
    minute: '2-digit',
    second: '2-digit'
  });
}

function updateDate() {
  const now = new Date();
  document.getElementById('dateDisplay').textContent = now.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function flashButton(button) {
  button.style.transform = 'scale(1.05)';
  setTimeout(() => {
    button.style.transform = 'scale(1)';
  }, 200);
}

function showSuccessMessage() {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
  `;
  
  overlay.innerHTML = `
    <div style="background: #fff; padding: 40px; border-radius: 16px; text-align: center; max-width: 400px;">
      <div style="font-size: 64px; margin-bottom: 20px;">✅</div>
      <h2 style="margin: 0 0 10px 0;">Transaksi Berhasil!</h2>
      <p style="color: #666; margin: 0;">Struk sedang dicetak...</p>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  setTimeout(() => {
    overlay.remove();
  }, 2000);
}

// ========== INITIALIZE ==========
function init() {
  loadData();
  renderProducts();
  renderCart();
  updateTime();
  updateDate();
  setInterval(updateTime, 1000);
}

init();

// Expose functions to global scope
window.updateQty = updateQty;
window.removeFromCart = removeFromCart;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.viewTransaction = viewTransaction;