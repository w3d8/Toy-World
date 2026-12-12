// ======================== Theme (light / dark) ========================
(function () {
  let theme = null;
  try { theme = localStorage.getItem('tw_theme'); } catch (e) {}
  if (!theme) theme = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
})();

function toggleTheme() {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('tw_theme', next); } catch (e) {}
  document.getElementById('theme-btn').textContent = next === 'dark' ? '☀️' : '🌙';
}

// ======================== Header, footer and cart ========================
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  const user = Auth.current();
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  const link = (href, label, key) => `<li><a href="${href}" class="${page === key ? 'active' : ''}">${label}</a></li>`;

  document.body.insertAdjacentHTML('afterbegin', `
    <header class="site-header">
      <div class="container nav">
        <a class="brand" href="home.html"><img src="images/Toy World Logo.webp" alt="Toy World logo"><span>Toy World</span></a>
        <ul class="nav-links" id="nav-links">
          ${link('home.html', 'Home', 'home')}
          ${link('index.html', 'Shop', 'shop')}
          ${link('faq.html', 'FAQ', 'faq')}
          ${link('contact.html', 'Contact', 'contact')}
        </ul>
        <div class="nav-actions">
          <button class="icon-btn" id="theme-btn" onclick="toggleTheme()" aria-label="Switch light or dark mode">${dark ? '☀️' : '🌙'}</button>
          ${user
            ? `<a class="user-btn" href="profile.html">👤 <span class="label">${user.username || 'Profile'}</span></a>`
            : `<a class="user-btn" href="logIn.html">👤 <span class="label">Login</span></a>`}
          <button class="cart-btn" onclick="toggleCart(true)" aria-label="Open cart">🛒 <span class="label">Cart</span><span class="count" id="cart-count">0</span></button>
          <button class="icon-btn menu-btn" onclick="document.getElementById('nav-links').classList.toggle('open')" aria-label="Menu">☰</button>
        </div>
      </div>
    </header>`);

  document.body.insertAdjacentHTML('beforeend', `
    <footer class="site-footer">© ${new Date().getFullYear()} Toy World · The world of toys for all ages 🎉</footer>
    <div class="overlay" id="overlay" onclick="toggleCart(false)"></div>
    <aside class="drawer" id="cart-drawer" aria-label="Shopping cart">
      <div class="drawer-head"><h2>Your Cart</h2><button class="icon-btn" onclick="toggleCart(false)" aria-label="Close cart">✕</button></div>
      <ul class="drawer-items" id="cart-items"></ul>
      <div class="drawer-foot">
        <div class="total"><span>Total</span><span id="total-price">0 SAR</span></div>
        <button class="btn btn-accent btn-block" onclick="checkout()">Checkout</button>
      </div>
    </aside>`);

  updateCart();
});
