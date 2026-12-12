// ======================== Accounts (saved in this browser) ========================
// The live demo has no server, so accounts, orders and profile data are kept in localStorage.
// The PHP + MySQL version in this folder stores them in the database instead.

const Auth = {
  users() {
    try { return JSON.parse(localStorage.getItem('tw_users')) || []; } catch (e) { return []; }
  },
  saveUsers(list) { localStorage.setItem('tw_users', JSON.stringify(list)); },

  current() {
    const email = localStorage.getItem('tw_current');
    return this.users().find(u => u.email === email) || null;
  },

  update(changes) {
    const list = this.users();
    const i = list.findIndex(u => u.email === localStorage.getItem('tw_current'));
    if (i === -1) return null;
    list[i] = Object.assign(list[i], changes);
    this.saveUsers(list);
    return list[i];
  },

  async hash(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  },

  async register(username, email, password, phone) {
    email = email.toLowerCase();
    const list = this.users();
    if (list.some(u => u.email === email)) return 'An account with this email already exists.';
    list.push({
      username, email, phone,
      password: await this.hash(password),
      wallet: 50, orders: [], cards: [], picture: '',
      createdAt: new Date().toISOString()
    });
    this.saveUsers(list);
    localStorage.setItem('tw_current', email);
    return '';
  },

  async login(email, password) {
    email = email.toLowerCase();
    const user = this.users().find(u => u.email === email);
    if (!user || user.password !== await this.hash(password)) return 'Incorrect email or password.';
    localStorage.setItem('tw_current', email);
    return '';
  },

  logout() { localStorage.removeItem('tw_current'); },

  // Send visitors who are not signed in to the login page, then bring them back.
  requireLogin() {
    if (!this.current()) {
      const page = location.pathname.split('/').pop() || 'home.html';
      location.href = 'logIn.html?next=' + encodeURIComponent(page);
      return false;
    }
    return true;
  }
};

// Show "Login" or "Logout" in the navigation bar.
document.addEventListener('DOMContentLoaded', () => {
  const link = document.getElementById('authLink');
  if (!link) return;
  if (Auth.current()) {
    link.textContent = 'Logout 🔑';
    link.href = 'logout.html';
  } else {
    link.textContent = 'Login 🔑';
    link.href = 'logIn.html';
  }
});
