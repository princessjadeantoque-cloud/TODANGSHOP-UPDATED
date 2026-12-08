// Shared JavaScript for TODANG SHOP
// Navbar toggle, footer year, helpers

// Mobile navbar toggle
document.addEventListener('DOMContentLoaded', function() {
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function() {
      navMenu.classList.toggle('active');
    });
    
    // Close menu when clicking on a link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', function() {
        navMenu.classList.remove('active');
      });
    });
  }
  
  // Set current year in footer
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});

// Helper functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatPrice(price) {
  return Number(price).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function getStockStatus(quantity) {
  if (quantity <= 0) {
    return { text: 'Out of Stock', class: 'stock-out' };
  } else if (quantity <= 5) {
    return { text: 'Low Stock', class: 'stock-low' };
  } else {
    return { text: 'In Stock', class: 'stock-in' };
  }
}

// LocalStorage helpers
function getCart() {
  try {
    const cart = localStorage.getItem('todang_cart');
    return cart ? JSON.parse(cart) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem('todang_cart', JSON.stringify(cart));
  } catch (e) {
    // Ignore localStorage errors
  }
}

function getOrders() {
  try {
    const orders = localStorage.getItem('todang_orders');
    return orders ? JSON.parse(orders) : [];
  } catch (e) {
    return [];
  }
}

function saveOrder(order) {
  try {
    const orders = getOrders();
    orders.push(order);
    localStorage.setItem('todang_orders', JSON.stringify(orders));
  } catch (e) {
    // Ignore localStorage errors
  }
}
