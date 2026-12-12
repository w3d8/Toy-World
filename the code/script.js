// ======================== Products ========================
const products = {
  digital: [
    { id: 'd1', name: 'Kids Instant Print Camera', price: 149, image: 'images/1.jpg', description: 'Take photos and print them instantly on thermal paper.' },
    { id: 'd2', name: 'PlayStation 5 Console', price: 1999, image: 'images/2.jpg', description: 'Next-generation gaming console with a wireless controller.' }
  ],
  kid: [
    { id: 'k1', name: 'Wooden Shapes & Blocks Set', price: 89, image: 'images/3.jpg', description: 'Colorful wooden pieces that build shapes, colors and counting skills.' },
    { id: 'k2', name: 'Construction Trucks Set', price: 129, image: 'images/4.jpg', description: 'Six die-cast construction vehicles for imaginative play.' }
  ],
  motion: [
    { id: 'm1', name: 'Tennis Racket Set', price: 199, image: 'images/5.jpg', description: 'Two rackets and three balls for outdoor fun.' },
    { id: 'm2', name: 'Basketball Hoop', price: 249, image: 'images/6.jpg', description: 'Adjustable hoop with a ball, for indoor and outdoor play.' }
  ]
};

const categoryNames = { digital: 'Digital Toys', kid: 'Kid Toys', motion: 'Motion Toys' };

// ======================== Cart ========================
let cart = [];
try { cart = JSON.parse(localStorage.getItem('cart')) || []; } catch (e) { cart = []; }
let totalPrice = cartTotal();

function cartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function saveCart() {
  totalPrice = cartTotal();
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCart();
}

function showProducts(category) {
  const container = document.getElementById('products');
  container.innerHTML = '';
  document.querySelectorAll('.category-buttons button').forEach(b =>
    b.classList.toggle('selected', b.dataset.category === category));

  products[category].forEach((product, index) => {
    const card = document.createElement('div');
    card.className = 'product';
    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <h5 class="mt-2">${product.name}</h5>
      <p class="small">${product.description}</p>
      <p class="fw-bold">${product.price} SAR</p>
      <button class="btn btn-custom w-100" onclick="addToCart('${category}', ${index})">Add to Cart 🛒</button>
    `;
    container.appendChild(card);
  });
}

function addToCart(category, index) {
  const product = products[category][index];
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
  saveCart();
  showNotification(`${product.name} added to your cart`);
}

function changeQuantity(index, change) {
  cart[index].quantity += change;
  if (cart[index].quantity <= 0) cart.splice(index, 1);
  saveCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
}

function updateCart() {
  const list = document.getElementById('cart-items');
  if (!list) return;
  list.innerHTML = '';

  if (cart.length === 0) {
    list.innerHTML = '<li class="text-muted">Your cart is empty</li>';
  } else {
    cart.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'cart-item';
      li.innerHTML = `
        <div class="cart-item-info">
          <strong>${item.name}</strong>
          <span>${item.price} SAR × ${item.quantity}</span>
        </div>
        <div class="cart-item-actions">
          <button onclick="changeQuantity(${index}, -1)" aria-label="Decrease">−</button>
          <span>${item.quantity}</span>
          <button onclick="changeQuantity(${index}, 1)" aria-label="Increase">+</button>
          <button onclick="removeFromCart(${index})" aria-label="Remove">🗑️</button>
        </div>
      `;
      list.appendChild(li);
    });
  }

  document.getElementById('total-price').textContent = totalPrice.toFixed(2);
  document.getElementById('cart-count').textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function toggleCart() {
  document.getElementById('cart-sidebar').classList.toggle('open');
}

// ======================== Checkout ========================
function checkout() {
  if (cart.length === 0) {
    showNotification('Your cart is empty. Add some toys first!');
    return;
  }
  const user = Auth.current();
  if (!user) {
    showNotification('Please log in to complete your order');
    setTimeout(() => { location.href = 'logIn.html?next=index.html'; }, 1200);
    return;
  }
  if (!confirm(`Place your order for ${totalPrice.toFixed(2)} SAR?`)) return;

  const order = {
    number: 'TW' + Date.now().toString().slice(-6),
    date: new Date().toISOString(),
    items: cart.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
    total: totalPrice,
    status: 'Processing'
  };
  Auth.update({ orders: [order, ...(user.orders || [])] });

  cart = [];
  saveCart();
  toggleCart();
  showNotification(`Order #${order.number} placed successfully! 🎉`);
}

// ======================== Notifications ========================
function showNotification(message) {
  const note = document.createElement('div');
  note.className = 'notification';
  note.textContent = message;
  document.body.appendChild(note);
  setTimeout(() => {
    note.classList.add('fade-out');
    setTimeout(() => note.remove(), 500);
  }, 2200);
}

// ======================== Start ========================
document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.getElementById('cart-sidebar');
  if (sidebar) {
    const btn = document.createElement('button');
    btn.className = 'btn btn-success w-100 mt-3';
    btn.textContent = 'Checkout';
    btn.onclick = checkout;
    sidebar.appendChild(btn);
  }
  if (document.getElementById('products')) showProducts('digital');
  updateCart();
});
