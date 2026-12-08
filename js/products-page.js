// Products page functionality
// Search, filter, cart/reservation

let currentCart = [];

document.addEventListener('DOMContentLoaded', function() {
  // Load cart
  currentCart = getCart();
  
  // Render products
  renderProducts();
  
  // Render cart
  renderCart();
  
  // Search and filter
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  
  if (searchInput) {
    searchInput.addEventListener('input', renderProducts);
  }
  
  if (categoryFilter) {
    categoryFilter.addEventListener('change', renderProducts);
  }
  
  // Reserve button
  const reserveBtn = document.getElementById('reserveBtn');
  if (reserveBtn) {
    reserveBtn.addEventListener('click', function() {
      if (currentCart.length > 0) {
        window.location.href = 'contact.html';
      }
    });
  }
});

function renderProducts() {
  const productsGrid = document.getElementById('productsGrid');
  if (!productsGrid) return;
  
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
  const category = categoryFilter ? categoryFilter.value : 'all';
  
  // Filter products
  let filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm);
    const matchesCategory = category === 'all' || product.category === category;
    return matchesSearch && matchesCategory;
  });
  
  // Clear grid
  productsGrid.innerHTML = '';
  
  if (filteredProducts.length === 0) {
    productsGrid.innerHTML = '<p style="color: #cccccc; grid-column: 1/-1; text-align: center;">No products found</p>';
    return;
  }
  
  // Render products
  filteredProducts.forEach(product => {
    const productCard = document.createElement('div');
    productCard.className = 'product-card';
    const stockStatus = getStockStatus(product.quantity);
    const isOutOfStock = product.quantity <= 0;
    const imageUrl = product.image || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80';

    productCard.innerHTML = `
      <div class="product-image">
        <img src="${imageUrl}" alt="${escapeHtml(product.name)}" onerror="this.src='https://placehold.co/400x300/1a1a1a/ff6a00?text=${encodeURIComponent(product.name.substring(0, 20))}'">
      </div>
      <div class="product-info">
        <h3 class="product-name">${escapeHtml(product.name)}</h3>
        <p class="product-category">${escapeHtml(product.category)}</p>
        <p class="product-price">₱${formatPrice(product.price)}</p>
        <span class="stock-badge ${stockStatus.class}">${stockStatus.text}</span>
        <div class="product-brands">
          <small>Fits: ${product.compatibleBrands.join(', ')}</small>
        </div>
        <button type="button" class="add-to-cart" data-product-id="${product.id}" ${isOutOfStock ? 'disabled' : ''}>
          ${isOutOfStock ? 'Out of Stock' : 'Add to Reserve'}
        </button>
      </div>
    `;

    productsGrid.appendChild(productCard);
  });
  
  // Add event listeners to add to cart buttons
  const addToCartBtns = document.querySelectorAll('.add-to-cart');
  addToCartBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      const productId = parseInt(this.getAttribute('data-product-id'));
      addToCart(productId);
    });
  });
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product || product.quantity <= 0) return;
  
  // Check if already in cart
  const existingItem = currentCart.find(item => item.id === productId);
  if (existingItem) {
    // Check stock
    if (existingItem.quantity + 1 > product.quantity) {
      alert('Not enough stock available');
      return;
    }
    existingItem.quantity += 1;
  } else {
    currentCart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      maxQuantity: product.quantity
    });
  }
  
  saveCart(currentCart);
  renderCart();
}

function renderCart() {
  const cartItemsDiv = document.getElementById('cartItems');
  const cartItemCount = document.getElementById('cartItemCount');
  const cartTotal = document.getElementById('cartTotal');
  const reserveBtn = document.getElementById('reserveBtn');
  
  if (!cartItemsDiv) return;
  
  if (currentCart.length === 0) {
    cartItemsDiv.innerHTML = '<p style="color: #cccccc;">Your cart is empty</p>';
    if (cartItemCount) cartItemCount.textContent = '0';
    if (cartTotal) cartTotal.textContent = '0.00';
    if (reserveBtn) reserveBtn.disabled = true;
    return;
  }
  
  cartItemsDiv.innerHTML = '';
  let total = 0;
  let itemCount = 0;
  
  currentCart.forEach((item, index) => {
    total += item.price * item.quantity;
    itemCount += item.quantity;
    
    const cartItemDiv = document.createElement('div');
    cartItemDiv.className = 'cart-item';
    cartItemDiv.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-name">${escapeHtml(item.name)}</div>
        <div class="cart-item-details">₱${formatPrice(item.price)} each</div>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn" data-index="${index}" data-action="decrease">-</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" data-index="${index}" data-action="increase">+</button>
      </div>
      <div class="cart-item-total">₱${formatPrice(item.price * item.quantity)}</div>
    `;
    cartItemsDiv.appendChild(cartItemDiv);
  });
  
  // Add event listeners to quantity buttons
  const qtyBtns = document.querySelectorAll('.qty-btn');
  qtyBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      const index = parseInt(this.getAttribute('data-index'));
      const action = this.getAttribute('data-action');
      updateCartQuantity(index, action);
    });
  });
  
  if (cartItemCount) cartItemCount.textContent = itemCount;
  if (cartTotal) cartTotal.textContent = formatPrice(total);
  if (reserveBtn) reserveBtn.disabled = false;
}

function updateCartQuantity(index, action) {
  const item = currentCart[index];
  const product = products.find(p => p.id === item.id);
  
  if (action === 'increase') {
    if (product && item.quantity < product.quantity) {
      item.quantity += 1;
    } else {
      alert('Not enough stock available');
      return;
    }
  } else if (action === 'decrease') {
    item.quantity -= 1;
    if (item.quantity <= 0) {
      currentCart.splice(index, 1);
    }
  }
  
  saveCart(currentCart);
  renderCart();
}
