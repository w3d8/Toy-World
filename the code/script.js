// ======================== Products ========================
const products = [
  { id: 'd1', category: 'digital', name: 'Kids Instant Print Camera', price: 149, image: 'images/1.jpg', fit: 'cover', description: 'Take photos and print them instantly on thermal paper.' },
  { id: 'd2', category: 'digital', name: 'PlayStation 5 Console', price: 1999, image: 'images/2.jpg', fit: 'contain', description: 'Next-generation gaming console with a wireless controller.' },
  { id: 'k1', category: 'kid', name: 'Wooden Shapes & Blocks Set', price: 89, image: 'images/3.jpg', fit: 'cover', description: 'Colorful wooden pieces that build shapes, colors and counting skills.' },
  { id: 'k2', category: 'kid', name: 'Construction Trucks Set', price: 129, image: 'images/4.jpg', fit: 'contain', description: 'Six die-cast construction vehicles for imaginative play.' },
  { id: 'm1', category: 'motion', name: 'Tennis Racket Set', price: 199, image: 'images/5.jpg', fit: 'cover', description: 'Two rackets and three balls for outdoor fun.' },
  { id: 'm2', category: 'motion', name: 'Basketball Hoop', price: 249, image: 'images/6.jpg', fit: 'cover', description: 'Adjustable hoop with a ball, for indoor and outdoor play.' }
];

const categoryNames = { digital: 'Digital', kid: 'Kids', motion: 'Motion' };

function formatPrice(n) {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' SAR';
}

function productCard(p) {
  return `
    <article class="card">
      <div class="img"><img src="${p.image}" alt="${p.name}" class="${p.fit === 'contain' ? 'contain' : ''}"></div>
      <span class="tag">${categoryNames[p.category]}</span>
      <h3>${p.name}</h3>
      <p>${p.description}</p>
      <div class="row">
        <span class="price">${formatPrice(p.price)}</span>
        <button class="btn btn-primary btn-sm" onclick="addToCart('${p.id}')">+ Add</button>
      </div>
    </article>`;
}

function renderProducts(targetId, category) {
  const list = category && category !== 'all' ? products.filter(p => p.category === category) : products;
  document.getElementById(targetId).innerHTML = list.map(productCard).join('');
}

// ======================== Cart ========================
let cart = [];
try { cart = JSON.parse(localStorage.getItem('cart')) || []; } catch (e) { cart = []; }

function cartTotal() { return cart.reduce((sum, item) => sum + item.price * item.quantity, 0); }
function cartCount() { return cart.reduce((sum, item) => sum + item.quantity, 0); }

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCart();
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, name: product.name, price: product.price, image: product.image, quantity: 1 });
  saveCart();
  showToast(`${product.name} added to your cart 🛒`);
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
  const count = document.getElementById('cart-count');
  if (count) count.textContent = cartCount();

  const list = document.getElementById('cart-items');
  if (!list) return;
  if (cart.length === 0) {
    list.innerHTML = '<li class="empty">Your cart is empty.<br>Add some toys! 🧸</li>';
  } else {
    list.innerHTML = cart.map((item, i) => `
      <li class="cart-item">
        <img src="${item.image}" alt="">
        <div class="info"><strong>${item.name}</strong><span>${formatPrice(item.price)}</span></div>
        <div class="qty">
          <button onclick="changeQuantity(${i}, -1)" aria-label="Decrease">−</button>
          <span>${item.quantity}</span>
          <button onclick="changeQuantity(${i}, 1)" aria-label="Increase">+</button>
          <button onclick="removeFromCart(${i})" aria-label="Remove">🗑️</button>
        </div>
      </li>`).join('');
  }
  document.getElementById('total-price').textContent = formatPrice(cartTotal());
}

function toggleCart(open) {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('overlay');
  const show = open === undefined ? !drawer.classList.contains('open') : open;
  drawer.classList.toggle('open', show);
  overlay.classList.toggle('open', show);
}

// ======================== Checkout ========================
function checkout() {
  if (cart.length === 0) { showToast('Your cart is empty. Add some toys first!'); return; }
  const user = Auth.current();
  if (!user) {
    showToast('Please log in to complete your order');
    const page = location.pathname.split('/').pop() || 'index.html';
    setTimeout(() => { location.href = 'logIn.html?next=' + encodeURIComponent(page); }, 1100);
    return;
  }
  if (!confirm(`Place your order for ${formatPrice(cartTotal())}?`)) return;

  const order = {
    number: 'TW' + Date.now().toString().slice(-6),
    date: new Date().toISOString(),
    items: cart.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
    total: cartTotal(),
    status: 'Processing'
  };
  Auth.update({ orders: [order, ...(user.orders || [])] });
  cart = [];
  saveCart();
  toggleCart(false);
  showToast(`Order #${order.number} placed successfully! 🎉`);
}

// ======================== Toast ========================
function showToast(message) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => { toast.classList.add('hide'); setTimeout(() => toast.remove(), 400); }, 2200);
}
