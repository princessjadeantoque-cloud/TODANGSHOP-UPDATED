// Contact page functionality
// Form validation and success message

document.addEventListener('DOMContentLoaded', function() {
  const reservationForm = document.getElementById('reservationForm');
  const orderItemsDisplay = document.getElementById('orderItemsDisplay');
  
  // Display cart items in form
  const cart = getCart();
  if (orderItemsDisplay) {
    if (cart.length === 0) {
      orderItemsDisplay.innerHTML = '<p style="color: #cccccc;">No items in cart. <a href="products.html" style="color: #ff6a00;">Go to Products</a></p>';
    } else {
      orderItemsDisplay.innerHTML = '';
      cart.forEach(item => {
        const itemLine = document.createElement('div');
        itemLine.className = 'order-item-line';
        itemLine.textContent = `• ${item.name} x ${item.quantity} = ₱${formatPrice(item.price * item.quantity)}`;
        orderItemsDisplay.appendChild(itemLine);
      });
    }
  }
  
  // Set minimum date to today
  const pickupDateInput = document.getElementById('pickupDate');
  if (pickupDateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    pickupDateInput.min = `${yyyy}-${mm}-${dd}`;
  }
  
  // Form submission
  if (reservationForm) {
    reservationForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      // Clear previous errors
      const errorElements = document.querySelectorAll('.error-message');
      errorElements.forEach(el => {
        el.textContent = '';
      });
      
      const formSuccess = document.getElementById('formSuccess');
      if (formSuccess) {
        formSuccess.style.display = 'none';
      }
      
      // Get form values
      const fullName = document.getElementById('fullName').value.trim();
      const mobile = document.getElementById('mobile').value.trim();
      const motorcycle = document.getElementById('motorcycle').value.trim();
      const pickupDate = document.getElementById('pickupDate').value;
      const pickupTime = document.getElementById('pickupTime').value;
      const notes = document.getElementById('notes').value.trim();
      
      let isValid = true;
      
      // Validate full name
      if (fullName === '') {
        document.getElementById('errorFullName').textContent = 'Full name is required';
        isValid = false;
      }
      
      // Validate mobile number (PH format 09XXXXXXXXX)
      const mobileRegex = /^09\d{9}$/;
      if (mobile === '') {
        document.getElementById('errorMobile').textContent = 'Mobile number is required';
        isValid = false;
      } else if (!mobileRegex.test(mobile)) {
        document.getElementById('errorMobile').textContent = 'Please enter a valid PH mobile number (09XXXXXXXXX)';
        isValid = false;
      }
      
      // Validate motorcycle
      if (motorcycle === '') {
        document.getElementById('errorMotorcycle').textContent = 'Motorcycle brand/model is required';
        isValid = false;
      }
      
      // Validate cart items
      const currentCart = getCart();
      if (currentCart.length === 0) {
        document.getElementById('errorItems').textContent = 'Please add items to cart first';
        isValid = false;
      }
      
      // Validate pickup date
      if (pickupDate === '') {
        document.getElementById('errorPickupDate').textContent = 'Pickup date is required';
        isValid = false;
      } else {
        const selectedDate = new Date(pickupDate + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate < today) {
          document.getElementById('errorPickupDate').textContent = 'Please select a future date';
          isValid = false;
        }
      }
      
      // Validate pickup time
      if (pickupTime === '') {
        document.getElementById('errorPickupTime').textContent = 'Pickup time is required';
        isValid = false;
      }
      
      if (isValid) {
        // Generate order code
        const orderCode = 'TS-' + String(Math.floor(Math.random() * 10000)).padStart(4, '0');
        
        // Calculate total
        let total = 0;
        currentCart.forEach(item => {
          total += item.price * item.quantity;
        });
        
        // Save order
        const order = {
          orderCode: orderCode,
          fullName: fullName,
          mobile: mobile,
          motorcycle: motorcycle,
          items: currentCart,
          total: total,
          pickupDate: pickupDate,
          pickupTime: pickupTime,
          notes: notes,
          dateCreated: new Date().toISOString()
        };
        
        saveOrder(order);
        
        // Clear cart
        localStorage.removeItem('todang_cart');
        
        // Show success message
        if (formSuccess) {
          formSuccess.innerHTML = `
            ✅ Reservation submitted successfully!<br>
            <strong>Order Code: ${orderCode}</strong><br>
            Please present this code when picking up your order.
          `;
          formSuccess.style.display = 'block';
        }
        
        // Reset form
        reservationForm.reset();
        document.getElementById('orderItemsDisplay').innerHTML = '<p style="color: #cccccc;">No items in cart. <a href="products.html" style="color: #ff6a00;">Go to Products</a></p>';
        
        // Scroll to success message
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }
});
