// app.js — Main Application Controller & UI

// ===================== TOAST =====================
function showToast(msg, type='success') {
  let c = document.getElementById('toast-container');
  if (!c) { c = document.createElement('div'); c.id='toast-container'; document.body.appendChild(c); }
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

// ===================== MODAL =====================
function openModal(html, onClose) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `<div class="modal">${html}</div>`;
  overlay.addEventListener('click', e => { if (e.target === overlay) { overlay.remove(); onClose && onClose(); } });
  document.body.appendChild(overlay);
  return overlay;
}
function closeModal() {
  document.querySelector('.modal-overlay')?.remove();
}

// ===================== ROUTER =====================
let currentPage = 'dashboard';
let currentRole = null; // 'pharmacist' | 'customer'

function navigate(page) {
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.page === page);
  });
  const title = {
    dashboard: '🏠 Dashboard', inventory: '💊 Inventory', billing: '🧾 Billing',
    reports: '📊 Reports', users: '👥 User Management', alerts: '🔔 Alerts',
    customer: '📋 Customer Prescription'
  }[page] || page;
  document.querySelector('.topbar-title').textContent = title;
  renderPage(page);
}

function renderPage(page) {
  const content = document.getElementById('page-content');
  content.innerHTML = '';
  switch(page) {
    case 'dashboard': renderDashboard(content); break;
    case 'inventory': renderInventory(content); break;
    case 'billing': renderBilling(content); break;
    case 'reports': renderReports(content); break;
    case 'users': renderUsers(content); break;
    case 'alerts': renderAlerts(content); break;
    case 'customer': renderCustomerPage(content); break;
    default: content.innerHTML = '<div class="empty-state"><div class="empty-icon">🚧</div>Page not found</div>';
  }
}

// ===================== SIDEBAR =====================
function renderSidebar() {
  const user = Auth.getUser();
  const alerts = Inventory.getAlerts();
  const alertCount = alerts.expired.length + alerts.lowStock.length + alerts.expiringSoon.length;

  const pharmacistNav = `
    <div class="nav-section">Main</div>
    <button class="nav-item" data-page="dashboard"><span class="nav-icon">🏠</span>Dashboard</button>
    <button class="nav-item" data-page="inventory"><span class="nav-icon">💊</span>Inventory</button>
    <button class="nav-item" data-page="billing"><span class="nav-icon">🧾</span>Billing / POS</button>
    <div class="nav-section">Analysis</div>
    <button class="nav-item" data-page="reports"><span class="nav-icon">📊</span>Reports</button>
    <button class="nav-item" data-page="alerts"><span class="nav-icon">🔔</span>Alerts ${alertCount ? `<span class="alert-badge">${alertCount}</span>` : ''}</button>
    <div class="nav-section">Administration</div>
    <button class="nav-item" data-page="users"><span class="nav-icon">👥</span>User Management</button>
  `;

  document.getElementById('sidebar').innerHTML = `
    <div class="sidebar-header">
      <div class="logo">💊 PharmaMS<span>Pharmacy Management System</span></div>
    </div>
    <div class="sidebar-user">
      <div class="username">👤 ${user.name}</div>
      <div class="role-badge">PHARMACIST</div>
    </div>
    <nav class="sidebar-nav">${pharmacistNav}</nav>
    <div class="sidebar-footer">
      <button class="btn-logout" id="btn-logout">⬅ Logout</button>
    </div>
  `;

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.page));
  });
  document.getElementById('btn-logout').addEventListener('click', () => {
    Auth.logout();
    renderLoginPage();
  });
}

// ===================== TOPBAR =====================
function renderTopbar() {
  const alerts = Inventory.getAlerts();
  const alertCount = alerts.expired.length + alerts.lowStock.length + alerts.expiringSoon.length;
  const today = new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  document.getElementById('topbar').innerHTML = `
    <div class="topbar-title">🏠 Dashboard</div>
    <div class="topbar-right">
      📅 ${today}
      ${alertCount ? `<span class="alert-badge" style="cursor:pointer" id="topbar-alert">⚠️ ${alertCount} Alert${alertCount>1?'s':''}</span>` : ''}
    </div>
  `;
  document.getElementById('topbar-alert')?.addEventListener('click', () => navigate('alerts'));
}

// ===================== MAIN APP SHELL =====================
function renderApp() {
  document.getElementById('app').innerHTML = `
    <div id="main-app">
      <aside id="sidebar"></aside>
      <div id="content">
        <div id="topbar" class="topbar"></div>
        <div class="page-content" id="page-content"></div>
      </div>
    </div>
  `;
  renderSidebar();
  renderTopbar();
  navigate('dashboard');
}

// ===================== LOGIN PAGE =====================
function renderLoginPage() {
  document.getElementById('app').innerHTML = `
    <div id="login-page">
      <div class="login-box">
        <div class="login-logo">
          <div class="logo-icon">💊</div>
          <h2>Pharmacy Management System</h2>
          <p>Secure Healthcare Operations</p>
        </div>
        <div class="login-tabs">
          <button class="login-tab active" id="tab-pharmacist">Pharmacist</button>
          <button class="login-tab" id="tab-customer">Customer</button>
        </div>
        <div id="login-form-area">
          ${pharmacistLoginForm()}
        </div>
      </div>
    </div>
  `;
  document.getElementById('tab-pharmacist').addEventListener('click', () => {
    document.getElementById('tab-pharmacist').classList.add('active');
    document.getElementById('tab-customer').classList.remove('active');
    document.getElementById('login-form-area').innerHTML = pharmacistLoginForm();
    bindPharmacistLogin();
  });
  document.getElementById('tab-customer').addEventListener('click', () => {
    document.getElementById('tab-customer').classList.add('active');
    document.getElementById('tab-pharmacist').classList.remove('active');
    document.getElementById('login-form-area').innerHTML = customerLoginForm();
    bindCustomerLogin();
  });
  bindPharmacistLogin();
}

function pharmacistLoginForm() {
  return `
    <div class="form-group"><label>Username</label><input type="text" id="ph-username" placeholder="Enter username" autocomplete="username"/></div>
    <div class="form-group"><label>Password</label><input type="password" id="ph-password" placeholder="Enter password" autocomplete="current-password"/></div>
    <button class="btn-primary" id="btn-phlogin">Login as Pharmacist</button>
    <div class="login-error" id="login-error"></div>
    <div style="margin-top:14px;font-size:0.82rem;color:#888;text-align:center;">Demo: admin / admin123 &nbsp;|&nbsp; priya / priya123</div>
  `;
}

function customerLoginForm() {
  return `
    <div class="form-group"><label>Your Name</label><input type="text" id="cust-name" placeholder="Enter your name"/></div>
    <div class="form-group"><label>Phone Number</label><input type="text" id="cust-phone" placeholder="Enter phone number"/></div>
    <button class="btn-primary" id="btn-custlogin">Continue as Customer</button>
    <div class="login-error" id="cust-error"></div>
  `;
}

function bindPharmacistLogin() {
  const btn = document.getElementById('btn-phlogin');
  if (!btn) return;
  const doLogin = () => {
    const u = document.getElementById('ph-username').value.trim();
    const p = document.getElementById('ph-password').value.trim();
    const res = Auth.login(u, p);
    if (!res.ok) { document.getElementById('login-error').textContent = res.error; return; }
    currentRole = 'pharmacist';
    renderApp();
  };
  btn.addEventListener('click', doLogin);
  document.getElementById('ph-password').addEventListener('keydown', e => { if(e.key==='Enter') doLogin(); });
}

function bindCustomerLogin() {
  const btn = document.getElementById('btn-custlogin');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const name = document.getElementById('cust-name').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    if (!name) { document.getElementById('cust-error').textContent = 'Please enter your name.'; return; }
    currentRole = 'customer';
    DB.set('customerSession', { name, phone });
    renderCustomerPortal();
  });
}

// ===================== CUSTOMER PORTAL =====================
function renderCustomerPortal() {
  const cust = DB.get('customerSession');
  document.getElementById('app').innerHTML = `
    <div id="main-app">
      <div id="content" style="margin-left:0">
        <div class="topbar">
          <div class="topbar-title">💊 Customer Prescription Portal</div>
          <div class="topbar-right">
            👤 ${cust.name}
            <button class="btn btn-outline btn-sm" id="cust-back">⬅ Back</button>
          </div>
        </div>
        <div class="page-content" id="cust-page-content"></div>
      </div>
    </div>
  `;
  document.getElementById('cust-back').addEventListener('click', () => renderLoginPage());
  renderCustomerPage(document.getElementById('cust-page-content'));
}

// ===================== DASHBOARD =====================
function renderDashboard(el) {
  const stats = Billing.getTodayStats();
  const meds = Inventory.getAll();
  const alerts = Inventory.getAlerts();
  const recentSales = Billing.getAllSales().slice(-6).reverse();

  el.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon">🧾</div><div><div class="stat-value">${stats.count}</div><div class="stat-label">Today's Sales</div></div></div>
      <div class="stat-card info"><div class="stat-icon">💰</div><div><div class="stat-value">₹${stats.revenue}</div><div class="stat-label">Today's Revenue</div></div></div>
      <div class="stat-card"><div class="stat-icon">💊</div><div><div class="stat-value">${meds.length}</div><div class="stat-label">Total Medicines</div></div></div>
      <div class="stat-card warning"><div class="stat-icon">⚠️</div><div><div class="stat-value">${alerts.lowStock.length}</div><div class="stat-label">Low Stock Items</div></div></div>
      <div class="stat-card danger"><div class="stat-icon">🚫</div><div><div class="stat-value">${alerts.expired.length}</div><div class="stat-label">Expired Medicines</div></div></div>
      <div class="stat-card warning"><div class="stat-icon">⏰</div><div><div class="stat-value">${alerts.expiringSoon.length}</div><div class="stat-label">Expiring Soon</div></div></div>
    </div>

    <div class="dashboard-grid">
      <div class="card">
        <div class="card-title">📦 Recent Sales</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th></tr></thead>
            <tbody>
              ${recentSales.length ? recentSales.map(s => `
                <tr>
                  <td><strong>#${s.id.toString().padStart(4,'0')}</strong></td>
                  <td>${s.customerName}</td>
                  <td>${s.date}</td>
                  <td><strong>₹${s.total.toFixed(2)}</strong></td>
                  <td><span class="badge badge-info">${s.paymentMethod}</span></td>
                </tr>
              `).join('') : '<tr><td colspan="5" class="empty-state">No sales today</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title">🔔 Alert Summary</div>
        ${alerts.expired.length ? `<div class="alert alert-danger">🚫 <strong>${alerts.expired.length}</strong> expired medicine(s) – remove from shelves!</div>` : ''}
        ${alerts.lowStock.length ? `<div class="alert alert-warning">⚠️ <strong>${alerts.lowStock.length}</strong> medicine(s) below minimum stock</div>` : ''}
        ${alerts.expiringSoon.length ? `<div class="alert alert-warning">⏰ <strong>${alerts.expiringSoon.length}</strong> medicine(s) expiring within 30 days</div>` : ''}
        ${alerts.outOfStock.length ? `<div class="alert alert-danger">📭 <strong>${alerts.outOfStock.length}</strong> medicine(s) out of stock</div>` : ''}
        ${!alerts.expired.length && !alerts.lowStock.length && !alerts.expiringSoon.length ? '<div class="alert alert-success">✅ All inventory is healthy!</div>' : ''}
        <button class="btn btn-outline mt-10" onclick="navigate('alerts')">View All Alerts →</button>
      </div>
    </div>
  `;
}

// ===================== INVENTORY =====================
let invSearch = '', invCategory = 'all', invStatus = '';

function renderInventory(el) {
  const categories = Inventory.getCategories();
  const meds = Inventory.search(invSearch, invCategory, invStatus);

  el.innerHTML = `
    <div class="card">
      <div class="toolbar">
        <div class="toolbar-search"><input type="text" id="inv-search" placeholder="🔍 Search medicines..." value="${invSearch}"/></div>
        <select id="inv-cat" style="padding:9px 12px;border:1.5px solid var(--border);border-radius:8px;font-size:0.9rem">
          <option value="all">All Categories</option>
          ${categories.map(c => `<option value="${c}" ${invCategory===c?'selected':''}>${c}</option>`).join('')}
        </select>
        <select id="inv-status" style="padding:9px 12px;border:1.5px solid var(--border);border-radius:8px;font-size:0.9rem">
          <option value="">All Status</option>
          <option value="low" ${invStatus==='low'?'selected':''}>Low Stock</option>
          <option value="out" ${invStatus==='out'?'selected':''}>Out of Stock</option>
          <option value="expired" ${invStatus==='expired'?'selected':''}>Expired</option>
          <option value="expiring" ${invStatus==='expiring'?'selected':''}>Expiring Soon</option>
        </select>
        <button class="btn btn-green" id="btn-add-med">➕ Add Medicine</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Medicine Name</th><th>Category</th><th>Batch</th><th>Expiry</th><th>MRP</th><th>Purchase</th><th>Stock</th><th>Min Stock</th><th>GST%</th><th>Rack</th><th>Actions</th></tr></thead>
          <tbody>
            ${meds.length ? meds.map(m => {
              const expired = Inventory.isExpired(m);
              const expSoon = !expired && Inventory.isExpiringSoon(m);
              const low = Inventory.isLowStock(m);
              const out = Inventory.isOutOfStock(m);
              return `
                <tr class="${expired?'expired-row':''}">
                  <td>#${m.id}</td>
                  <td><strong>${m.name}</strong></td>
                  <td><span class="badge badge-info">${m.category}</span></td>
                  <td>${m.batch}</td>
                  <td>
                    ${m.expiry}
                    ${expired ? '<span class="badge badge-danger">EXPIRED</span>' : ''}
                    ${expSoon ? '<span class="badge badge-warning">Expiring Soon</span>' : ''}
                  </td>
                  <td><strong>₹${m.mrp.toFixed(2)}</strong></td>
                  <td>₹${m.purchasePrice.toFixed(2)}</td>
                  <td class="${out?'stock-low':low?'color-warning':'stock-ok'}">
                    ${out ? '⛔ 0' : m.stock}
                    ${low && !out ? ' ⚠️' : ''}
                  </td>
                  <td>${m.minStock}</td>
                  <td>${m.gst}%</td>
                  <td>${m.rack || '-'}</td>
                  <td>
                    <button class="btn btn-sm btn-outline" onclick="openEditMed(${m.id})">✏️</button>
                    <button class="btn btn-sm btn-orange" onclick="openStockUpdate(${m.id})">📦</button>
                    <button class="btn btn-sm btn-red" onclick="deleteMed(${m.id})">🗑️</button>
                  </td>
                </tr>`;
            }).join('') : '<tr><td colspan="12" class="empty-state">No medicines found</td></tr>'}
          </tbody>
        </table>
      </div>
      <div style="margin-top:10px;font-size:0.85rem;color:var(--text-muted)">Showing ${meds.length} medicine(s)</div>
    </div>
  `;

  document.getElementById('inv-search').addEventListener('input', e => { invSearch = e.target.value; renderPage('inventory'); });
  document.getElementById('inv-cat').addEventListener('change', e => { invCategory = e.target.value; renderPage('inventory'); });
  document.getElementById('inv-status').addEventListener('change', e => { invStatus = e.target.value; renderPage('inventory'); });
  document.getElementById('btn-add-med').addEventListener('click', () => openAddMed());
}

window.openAddMed = function() {
  const cats = Inventory.getCategories();
  const html = `
    <div class="modal-title">➕ Add New Medicine</div>
    <div class="form-row">
      <div class="form-group"><label>Medicine Name*</label><input type="text" id="m-name" placeholder="e.g. Amoxicillin 500mg"/></div>
      <div class="form-group"><label>Category*</label><select id="m-cat">${cats.map(c=>`<option>${c}</option>`).join('')}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Batch Number*</label><input type="text" id="m-batch"/></div>
      <div class="form-group"><label>Expiry Date*</label><input type="date" id="m-expiry"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>MRP (₹)*</label><input type="number" id="m-mrp" step="0.01" min="0"/></div>
      <div class="form-group"><label>Purchase Price (₹)*</label><input type="number" id="m-pp" step="0.01" min="0"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Stock Quantity*</label><input type="number" id="m-stock" min="0"/></div>
      <div class="form-group"><label>Min Stock (Alert)</label><input type="number" id="m-min" value="10" min="1"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>GST %</label><select id="m-gst"><option value="0">0%</option><option value="5">5%</option><option value="12" selected>12%</option><option value="18">18%</option></select></div>
      <div class="form-group"><label>Rack Location</label><input type="text" id="m-rack" placeholder="e.g. A1"/></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-gray" onclick="closeModal()">Cancel</button>
      <button class="btn btn-green" id="btn-save-med">Save Medicine</button>
    </div>
  `;
  openModal(html);
  document.getElementById('btn-save-med').addEventListener('click', () => {
    const data = {
      name: document.getElementById('m-name').value,
      category: document.getElementById('m-cat').value,
      batch: document.getElementById('m-batch').value,
      expiry: document.getElementById('m-expiry').value,
      mrp: document.getElementById('m-mrp').value,
      purchasePrice: document.getElementById('m-pp').value,
      stock: document.getElementById('m-stock').value,
      minStock: document.getElementById('m-min').value,
      gst: document.getElementById('m-gst').value,
      rack: document.getElementById('m-rack').value,
    };
    if (!data.name || !data.batch || !data.expiry || !data.mrp || !data.stock) { showToast('Please fill all required fields.','error'); return; }
    const res = Inventory.add(data);
    if (res.ok) { showToast('Medicine added!'); closeModal(); renderPage('inventory'); renderSidebar(); }
  });
};

window.openEditMed = function(id) {
  const m = Inventory.getById(id);
  if (!m) return;
  const cats = Inventory.getCategories();
  const html = `
    <div class="modal-title">✏️ Edit Medicine</div>
    <div class="form-row">
      <div class="form-group"><label>Medicine Name*</label><input type="text" id="m-name" value="${m.name}"/></div>
      <div class="form-group"><label>Category*</label><select id="m-cat">${cats.map(c=>`<option ${c===m.category?'selected':''}>${c}</option>`).join('')}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Batch Number*</label><input type="text" id="m-batch" value="${m.batch}"/></div>
      <div class="form-group"><label>Expiry Date*</label><input type="date" id="m-expiry" value="${m.expiry}"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>MRP (₹)*</label><input type="number" id="m-mrp" value="${m.mrp}" step="0.01"/></div>
      <div class="form-group"><label>Purchase Price (₹)*</label><input type="number" id="m-pp" value="${m.purchasePrice}" step="0.01"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Stock Quantity*</label><input type="number" id="m-stock" value="${m.stock}"/></div>
      <div class="form-group"><label>Min Stock (Alert)</label><input type="number" id="m-min" value="${m.minStock}"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>GST %</label><select id="m-gst"><option value="0" ${m.gst==0?'selected':''}>0%</option><option value="5" ${m.gst==5?'selected':''}>5%</option><option value="12" ${m.gst==12?'selected':''}>12%</option><option value="18" ${m.gst==18?'selected':''}>18%</option></select></div>
      <div class="form-group"><label>Rack Location</label><input type="text" id="m-rack" value="${m.rack||''}"/></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-gray" onclick="closeModal()">Cancel</button>
      <button class="btn btn-green" id="btn-update-med">Update</button>
    </div>
  `;
  openModal(html);
  document.getElementById('btn-update-med').addEventListener('click', () => {
    const data = { name: document.getElementById('m-name').value, category: document.getElementById('m-cat').value, batch: document.getElementById('m-batch').value, expiry: document.getElementById('m-expiry').value, mrp: document.getElementById('m-mrp').value, purchasePrice: document.getElementById('m-pp').value, stock: document.getElementById('m-stock').value, minStock: document.getElementById('m-min').value, gst: document.getElementById('m-gst').value, rack: document.getElementById('m-rack').value };
    Inventory.update(id, data); showToast('Medicine updated!'); closeModal(); renderPage('inventory');
  });
};

window.openStockUpdate = function(id) {
  const m = Inventory.getById(id);
  if (!m) return;
  const html = `
    <div class="modal-title">📦 Update Stock — ${m.name}</div>
    <div class="alert alert-info">Current Stock: <strong>${m.stock} units</strong></div>
    <div class="form-group"><label>Add / Remove Units</label><input type="number" id="stock-delta" placeholder="Enter positive to add, negative to remove" /></div>
    <div class="modal-actions">
      <button class="btn btn-gray" onclick="closeModal()">Cancel</button>
      <button class="btn btn-green" id="btn-stock-update">Update Stock</button>
    </div>
  `;
  openModal(html);
  document.getElementById('btn-stock-update').addEventListener('click', () => {
    const delta = parseInt(document.getElementById('stock-delta').value);
    if (isNaN(delta)) { showToast('Enter a valid number.','error'); return; }
    Inventory.updateStock(id, delta);
    showToast(`Stock updated! New stock: ${m.stock + delta}`);
    closeModal(); renderPage('inventory'); renderSidebar();
  });
};

window.deleteMed = function(id) {
  const m = Inventory.getById(id);
  if (!m) return;
  if (!confirm(`Delete "${m.name}"? This cannot be undone.`)) return;
  const res = Inventory.remove(id);
  if (res.ok) { showToast('Medicine deleted.'); renderPage('inventory'); }
  else showToast(res.error, 'error');
};

// ===================== BILLING =====================
let cart = [];
let billingSearch = '';

function renderBilling(el) {
  const meds = Inventory.getAll().filter(m => !Inventory.isExpired(m) && m.stock > 0);

  el.innerHTML = `
    <div class="billing-grid">
      <div>
        <div class="card">
          <div class="card-title">🔍 Search & Add Medicine</div>
          <div class="toolbar">
            <div class="toolbar-search"><input type="text" id="bill-search" placeholder="Search medicine by name or category..." value="${billingSearch}"/></div>
          </div>
          <div class="table-wrap" id="bill-med-list">
            ${renderBillingMedList(meds, billingSearch)}
          </div>
        </div>
        <div class="card">
          <div class="card-title">🛒 Cart</div>
          <div class="table-wrap">
            <table class="cart-table">
              <thead><tr><th>Medicine</th><th>Unit Price</th><th>GST</th><th>Qty</th><th>Total</th><th></th></tr></thead>
              <tbody id="cart-tbody">
                ${renderCartRows()}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div>
        <div class="card">
          <div class="card-title">💳 Checkout</div>
          <div class="form-group"><label>Customer Name</label><input type="text" id="bill-cust" placeholder="Walk-in Customer" value="Walk-in Customer"/></div>
          <div class="form-group"><label>Discount %</label>
            <select id="bill-disc">
              <option value="0">No Discount</option>
              <option value="5">5%</option>
              <option value="10">10%</option>
            </select>
          </div>
          <div class="form-group"><label>Payment Method</label>
            <select id="bill-pay">
              <option>Cash</option><option>Card</option><option>UPI</option>
            </select>
          </div>
          <hr class="section-divider"/>
          <div class="bill-summary" id="bill-summary">
            ${renderBillSummary()}
          </div>
          <div class="mt-10" style="display:flex;gap:10px;flex-direction:column">
            <button class="btn btn-green" id="btn-finalize" style="width:100%;justify-content:center;padding:14px;font-size:1.1rem">✅ Complete Sale</button>
            <button class="btn btn-gray" id="btn-clear-cart" style="width:100%;justify-content:center">🗑️ Clear Cart</button>
          </div>
        </div>
      </div>
    </div>
    <div id="receipt-area"></div>
  `;

  document.getElementById('bill-search').addEventListener('input', e => {
    billingSearch = e.target.value;
    const meds2 = Inventory.getAll().filter(m => !Inventory.isExpired(m) && m.stock > 0);
    document.getElementById('bill-med-list').innerHTML = renderBillingMedList(meds2, billingSearch);
  });

  document.getElementById('bill-disc').addEventListener('change', () => {
    document.getElementById('bill-summary').innerHTML = renderBillSummary();
  });

  document.getElementById('btn-clear-cart').addEventListener('click', () => {
    cart = []; renderPage('billing');
  });

  document.getElementById('btn-finalize').addEventListener('click', () => {
    if (!cart.length) { showToast('Cart is empty!', 'error'); return; }
    const discount = parseInt(document.getElementById('bill-disc').value);
    const payMethod = document.getElementById('bill-pay').value;
    const custName = document.getElementById('bill-cust').value.trim() || 'Walk-in Customer';
    const res = Billing.createSale(cart, discount, payMethod, custName);
    if (!res.ok) { showToast(res.error, 'error'); return; }
    showToast('Sale completed! 🎉');
    cart = [];
    // Show receipt
    const receiptArea = document.getElementById('receipt-area');
    receiptArea.innerHTML = `
      <div class="card">
        <div class="card-title">🧾 Receipt</div>
        <div class="receipt-box"><pre>${Billing.generateReceiptText(res.sale)}</pre></div>
        <div class="mt-10 flex flex-end gap-10">
          <button class="btn btn-green" onclick="window.print()">🖨️ Print Receipt</button>
          <button class="btn btn-gray" onclick="navigate('billing')">New Sale</button>
        </div>
      </div>
    `;
    renderSidebar();
    renderTopbar();
  });
}

function renderBillingMedList(meds, search) {
  let filtered = meds;
  if (search) {
    const q = search.toLowerCase();
    filtered = meds.filter(m => m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q));
  }
  if (!filtered.length) return '<div class="empty-state">No medicines found</div>';
  return `<table>
    <thead><tr><th>Name</th><th>Category</th><th>MRP</th><th>Stock</th><th>GST</th><th></th></tr></thead>
    <tbody>
      ${filtered.slice(0,20).map(m => `
        <tr>
          <td><strong>${m.name}</strong><br><small style="color:var(--text-muted)">${m.batch}</small></td>
          <td>${m.category}</td>
          <td>₹${m.mrp.toFixed(2)}</td>
          <td class="${Inventory.isLowStock(m)?'color-warning':''}"><strong>${m.stock}</strong></td>
          <td>${m.gst}%</td>
          <td><button class="btn btn-sm btn-accent" onclick="addToCart(${m.id})">+ Add</button></td>
        </tr>
      `).join('')}
    </tbody>
  </table>`;
}

window.addToCart = function(medicineId) {
  const m = Inventory.getById(medicineId);
  if (!m) return;
  if (Inventory.isExpired(m)) { showToast('Medicine is expired!', 'error'); return; }
  const existing = cart.find(c => c.medicineId === medicineId);
  if (existing) {
    if (existing.qty >= m.stock) { showToast('Not enough stock!', 'error'); return; }
    existing.qty++;
  } else {
    if (m.stock < 1) { showToast('Out of stock!', 'error'); return; }
    cart.push({ medicineId: m.id, medicineName: m.name, qty: 1 });
  }
  document.getElementById('cart-tbody').innerHTML = renderCartRows();
  document.getElementById('bill-summary').innerHTML = renderBillSummary();
};

function renderCartRows() {
  if (!cart.length) return '<tr><td colspan="6" class="empty-state">No items in cart</td></tr>';
  return cart.map((item, idx) => {
    const m = Inventory.getById(item.medicineId);
    if (!m) return '';
    const gstAmt = +(m.mrp * item.qty * m.gst / 100).toFixed(2);
    const lineTotal = +(m.mrp * item.qty + gstAmt).toFixed(2);
    return `<tr>
      <td><strong>${item.medicineName}</strong></td>
      <td>₹${m.mrp.toFixed(2)}</td>
      <td>${m.gst}%</td>
      <td><input type="number" class="cart-qty" value="${item.qty}" min="1" max="${m.stock}" onchange="updateCartQty(${idx}, this.value)"/></td>
      <td><strong>₹${lineTotal.toFixed(2)}</strong></td>
      <td><button class="btn btn-sm btn-red" onclick="removeFromCart(${idx})">✕</button></td>
    </tr>`;
  }).join('');
}

window.updateCartQty = function(idx, val) {
  const qty = parseInt(val);
  if (isNaN(qty) || qty < 1) return;
  const item = cart[idx];
  const m = Inventory.getById(item.medicineId);
  if (qty > m.stock) { showToast('Not enough stock!', 'error'); return; }
  item.qty = qty;
  document.getElementById('cart-tbody').innerHTML = renderCartRows();
  document.getElementById('bill-summary').innerHTML = renderBillSummary();
};

window.removeFromCart = function(idx) {
  cart.splice(idx, 1);
  document.getElementById('cart-tbody').innerHTML = renderCartRows();
  document.getElementById('bill-summary').innerHTML = renderBillSummary();
};

function renderBillSummary() {
  let subtotal = 0, totalGst = 0;
  cart.forEach(item => {
    const m = Inventory.getById(item.medicineId);
    if (m) {
      subtotal += m.mrp * item.qty;
      totalGst += m.mrp * item.qty * m.gst / 100;
    }
  });
  const discEl = document.getElementById('bill-disc');
  const discount = discEl ? parseInt(discEl.value) : 0;
  const discAmt = +(subtotal * discount / 100).toFixed(2);
  const total = +(subtotal + totalGst - discAmt).toFixed(2);
  return `
    <div class="bill-summary-row"><span>Subtotal</span><span>₹${subtotal.toFixed(2)}</span></div>
    <div class="bill-summary-row"><span>GST</span><span>₹${totalGst.toFixed(2)}</span></div>
    ${discount ? `<div class="bill-summary-row" style="color:var(--danger)"><span>Discount (${discount}%)</span><span>- ₹${discAmt.toFixed(2)}</span></div>` : ''}
    <div class="bill-summary-row total"><span>TOTAL</span><span>₹${total.toFixed(2)}</span></div>
  `;
}

// ===================== REPORTS =====================
let reportFrom = '', reportTo = '';

function renderReports(el) {
  const today = new Date().toISOString().split('T')[0];
  const monthAgo = new Date(); monthAgo.setDate(monthAgo.getDate()-29);
  const defaultFrom = reportFrom || monthAgo.toISOString().split('T')[0];
  const defaultTo = reportTo || today;

  const data = Reports.salesSummary(defaultFrom, defaultTo);
  const inv = Reports.inventoryReport();

  el.innerHTML = `
    <div class="card">
      <div class="card-title">📊 Sales Reports</div>
      <div class="date-range">
        <div class="form-group"><label>From</label><input type="date" id="r-from" value="${defaultFrom}" max="${today}"/></div>
        <div class="form-group"><label>To</label><input type="date" id="r-to" value="${defaultTo}" max="${today}"/></div>
        <button class="btn btn-green" id="btn-gen-report">Generate Report</button>
      </div>

      <div class="report-summary-grid" id="report-stats">
        ${renderReportStats(data)}
      </div>
    </div>

    <div class="card">
      <div class="card-title">🏆 Top Selling Medicines</div>
      <div class="table-wrap" id="top-meds-table">
        ${renderTopMedsTable(data.topMedicines)}
      </div>
    </div>

    <div class="card">
      <div class="card-title">💰 Payment Method Breakdown</div>
      <div id="pay-breakdown">
        ${renderPayBreakdown(data.byPayment)}
      </div>
    </div>

    <div class="card">
      <div class="card-title">📅 Daily Sales</div>
      <div class="table-wrap" id="daily-table">
        ${renderDailyTable(data.byDay)}
      </div>
    </div>

    <div class="card">
      <div class="card-title">📦 Inventory Valuation</div>
      <div class="report-summary-grid">
        <div class="report-stat"><div class="val">${inv.totalMedicines}</div><div class="lbl">Total Medicines</div></div>
        <div class="report-stat"><div class="val">₹${inv.totalValue.toFixed(2)}</div><div class="lbl">Purchase Value</div></div>
        <div class="report-stat"><div class="val">₹${inv.retailValue.toFixed(2)}</div><div class="lbl">Retail Value (MRP)</div></div>
        <div class="report-stat" style="color:var(--accent)"><div class="val">₹${(inv.retailValue - inv.totalValue).toFixed(2)}</div><div class="lbl">Potential Profit</div></div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">📋 Full Sales Log</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Items</th><th>Subtotal</th><th>GST</th><th>Discount</th><th>Total</th><th>Payment</th></tr></thead>
          <tbody>
            ${data.sales.slice().reverse().slice(0,50).map(s => `
              <tr>
                <td><strong>#${s.id.toString().padStart(4,'0')}</strong></td>
                <td>${s.date}</td>
                <td>${s.customerName}</td>
                <td>${s.items.length} item(s)</td>
                <td>₹${s.subtotal.toFixed(2)}</td>
                <td>₹${(s.totalGst||0).toFixed(2)}</td>
                <td>${s.discount ? s.discount+'%' : '-'}</td>
                <td><strong>₹${s.total.toFixed(2)}</strong></td>
                <td><span class="badge badge-info">${s.paymentMethod}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btn-gen-report').addEventListener('click', () => {
    reportFrom = document.getElementById('r-from').value;
    reportTo = document.getElementById('r-to').value;
    if (reportFrom > reportTo) { showToast('From date cannot be after To date', 'error'); return; }
    const d = Reports.salesSummary(reportFrom, reportTo);
    document.getElementById('report-stats').innerHTML = renderReportStats(d);
    document.getElementById('top-meds-table').innerHTML = renderTopMedsTable(d.topMedicines);
    document.getElementById('pay-breakdown').innerHTML = renderPayBreakdown(d.byPayment);
    document.getElementById('daily-table').innerHTML = renderDailyTable(d.byDay);
  });
}

function renderReportStats(d) {
  return `
    <div class="report-stat"><div class="val">${d.count}</div><div class="lbl">Total Bills</div></div>
    <div class="report-stat"><div class="val">₹${d.total.toFixed(2)}</div><div class="lbl">Total Revenue</div></div>
    <div class="report-stat"><div class="val">₹${d.gst.toFixed(2)}</div><div class="lbl">GST Collected</div></div>
    <div class="report-stat"><div class="val">₹${d.discount.toFixed(2)}</div><div class="lbl">Discounts Given</div></div>
    <div class="report-stat"><div class="val">₹${d.count ? (d.total/d.count).toFixed(2) : '0.00'}</div><div class="lbl">Avg. Bill Value</div></div>
  `;
}

function renderTopMedsTable(meds) {
  if (!meds.length) return '<div class="empty-state">No data</div>';
  return `<table>
    <thead><tr><th>#</th><th>Medicine</th><th>Qty Sold</th><th>Revenue</th></tr></thead>
    <tbody>${meds.map((m,i) => `<tr><td>${i+1}</td><td><strong>${m.name}</strong></td><td>${m.qty}</td><td>₹${m.revenue.toFixed(2)}</td></tr>`).join('')}</tbody>
  </table>`;
}

function renderPayBreakdown(byPayment) {
  const total = Object.values(byPayment).reduce((s,v) => s+v, 0);
  return Object.entries(byPayment).map(([method, amt]) => `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:10px">
      <span style="width:80px;font-weight:700">${method}</span>
      <div style="flex:1;background:#eee;border-radius:20px;height:18px;overflow:hidden">
        <div style="height:100%;background:var(--primary);border-radius:20px;width:${total ? (amt/total*100).toFixed(0) : 0}%"></div>
      </div>
      <span style="width:110px;text-align:right;font-weight:600">₹${amt.toFixed(2)} (${total ? (amt/total*100).toFixed(1) : 0}%)</span>
    </div>
  `).join('') || '<div class="empty-state">No payment data</div>';
}

function renderDailyTable(days) {
  if (!days.length) return '<div class="empty-state">No sales data for this period</div>';
  return `<table>
    <thead><tr><th>Date</th><th>Bills</th><th>Revenue</th></tr></thead>
    <tbody>${days.map(d => `<tr><td>${d.date}</td><td>${d.count}</td><td><strong>₹${d.total.toFixed(2)}</strong></td></tr>`).join('')}</tbody>
  </table>`;
}

// ===================== ALERTS =====================
function renderAlerts(el) {
  const alerts = Inventory.getAlerts();
  const expiry30 = Reports.expiryReport(30);

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🚫 Expired Medicines (${alerts.expired.length})</div>
      ${alerts.expired.length ? `
        <div class="alert alert-danger">⚠️ These medicines must NOT be dispensed. Remove from shelves immediately.</div>
        <div class="table-wrap"><table>
          <thead><tr><th>Medicine</th><th>Category</th><th>Batch</th><th>Expiry</th><th>Stock</th><th>Action</th></tr></thead>
          <tbody>${alerts.expired.map(m => `
            <tr class="expired-row">
              <td><strong>${m.name}</strong></td><td>${m.category}</td><td>${m.batch}</td>
              <td class="color-danger"><strong>${m.expiry}</strong></td><td>${m.stock}</td>
              <td><button class="btn btn-sm btn-outline" onclick="openEditMed(${m.id})">Update</button></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      ` : '<div class="alert alert-success">✅ No expired medicines!</div>'}
    </div>

    <div class="card">
      <div class="card-title">⏰ Expiring Within 30 Days (${alerts.expiringSoon.length})</div>
      ${expiry30.filter(m => !Inventory.isExpired(m)).length ? `
        <div class="table-wrap"><table>
          <thead><tr><th>Medicine</th><th>Batch</th><th>Expiry</th><th>Days Left</th><th>Stock</th></tr></thead>
          <tbody>${expiry30.filter(m => !Inventory.isExpired(m)).map(m => {
            const days = Math.ceil((new Date(m.expiry)-new Date())/(1000*60*60*24));
            return `<tr>
              <td><strong>${m.name}</strong></td><td>${m.batch}</td>
              <td>${m.expiry}</td>
              <td><span class="badge ${days<=7?'badge-danger':'badge-warning'}">${days} days</span></td>
              <td>${m.stock}</td>
            </tr>`;
          }).join('')}
          </tbody>
        </table></div>
      ` : '<div class="alert alert-success">✅ No medicines expiring in the next 30 days!</div>'}
    </div>

    <div class="card">
      <div class="card-title">⚠️ Low Stock Medicines (${alerts.lowStock.length})</div>
      ${alerts.lowStock.length ? `
        <div class="table-wrap"><table>
          <thead><tr><th>Medicine</th><th>Category</th><th>Current Stock</th><th>Min Stock</th><th>Action</th></tr></thead>
          <tbody>${alerts.lowStock.map(m => `
            <tr>
              <td><strong>${m.name}</strong></td><td>${m.category}</td>
              <td class="stock-low"><strong>${m.stock}</strong></td><td>${m.minStock}</td>
              <td><button class="btn btn-sm btn-orange" onclick="openStockUpdate(${m.id})">📦 Restock</button></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      ` : '<div class="alert alert-success">✅ All medicines are adequately stocked!</div>'}
    </div>

    <div class="card">
      <div class="card-title">📭 Out of Stock (${alerts.outOfStock.length})</div>
      ${alerts.outOfStock.length ? `
        <div class="table-wrap"><table>
          <thead><tr><th>Medicine</th><th>Category</th><th>Rack</th><th>Action</th></tr></thead>
          <tbody>${alerts.outOfStock.map(m => `
            <tr>
              <td><strong>${m.name}</strong></td><td>${m.category}</td><td>${m.rack||'-'}</td>
              <td><button class="btn btn-sm btn-orange" onclick="openStockUpdate(${m.id})">📦 Add Stock</button></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      ` : '<div class="alert alert-success">✅ All medicines are in stock!</div>'}
    </div>
  `;
}

// ===================== USERS =====================
function renderUsers(el) {
  const users = Auth.getUsers();
  el.innerHTML = `
    <div class="card">
      <div class="card-title">👥 Pharmacist Accounts</div>
      <div class="toolbar" style="justify-content:flex-end">
        <button class="btn btn-green" id="btn-add-user">➕ Add Pharmacist</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td>#${u.id}</td>
                <td><strong>${u.name}</strong></td>
                <td>${u.username}</td>
                <td>${u.email||'-'}</td>
                <td><span class="badge badge-success">PHARMACIST</span></td>
                <td>
                  <button class="btn btn-sm btn-outline" onclick="openChangePassword(${u.id})">🔑 Password</button>
                  <button class="btn btn-sm btn-red" onclick="deleteUser(${u.id})">🗑️</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btn-add-user').addEventListener('click', () => {
    const html = `
      <div class="modal-title">➕ Add Pharmacist Account</div>
      <div class="form-group"><label>Full Name*</label><input type="text" id="u-name"/></div>
      <div class="form-group"><label>Username*</label><input type="text" id="u-username"/></div>
      <div class="form-group"><label>Email</label><input type="email" id="u-email"/></div>
      <div class="form-group"><label>Password*</label><input type="password" id="u-pass"/></div>
      <div class="modal-actions">
        <button class="btn btn-gray" onclick="closeModal()">Cancel</button>
        <button class="btn btn-green" id="btn-save-user">Create Account</button>
      </div>
    `;
    openModal(html);
    document.getElementById('btn-save-user').addEventListener('click', () => {
      const data = { name: document.getElementById('u-name').value, username: document.getElementById('u-username').value, email: document.getElementById('u-email').value, password: document.getElementById('u-pass').value };
      if (!data.name || !data.username || !data.password) { showToast('Fill all required fields.','error'); return; }
      const res = Auth.addUser(data);
      if (res.ok) { showToast('Account created!'); closeModal(); renderPage('users'); }
      else showToast(res.error, 'error');
    });
  });
}

window.deleteUser = function(id) {
  if (!confirm('Delete this user account?')) return;
  const res = Auth.deleteUser(id);
  if (res.ok) { showToast('User deleted.'); renderPage('users'); }
  else showToast(res.error, 'error');
};

window.openChangePassword = function(id) {
  const html = `
    <div class="modal-title">🔑 Change Password</div>
    <div class="form-group"><label>New Password*</label><input type="password" id="new-pass"/></div>
    <div class="form-group"><label>Confirm Password*</label><input type="password" id="conf-pass"/></div>
    <div class="modal-actions">
      <button class="btn btn-gray" onclick="closeModal()">Cancel</button>
      <button class="btn btn-green" id="btn-save-pass">Update Password</button>
    </div>
  `;
  openModal(html);
  document.getElementById('btn-save-pass').addEventListener('click', () => {
    const np = document.getElementById('new-pass').value;
    const cp = document.getElementById('conf-pass').value;
    if (np !== cp) { showToast('Passwords do not match.','error'); return; }
    if (np.length < 4) { showToast('Password too short.','error'); return; }
    Auth.changePassword(id, np); showToast('Password updated!'); closeModal();
  });
};

// ===================== CUSTOMER PAGE =====================
let prescriptionItems = [];
let prescriptionVerified = false;
let billData = null;

function renderCustomerPage(el) {
  const cust = currentRole === 'customer' ? DB.get('customerSession') : { name: 'Customer', phone: '' };
  const meds = Inventory.getAll().filter(m => !Inventory.isExpired(m) && m.stock > 0);
  prescriptionItems = prescriptionItems.length ? prescriptionItems : [{ medicineId: '', qty: 1 }];

  el.innerHTML = `
    <div class="card" style="max-width:760px;margin:0 auto">
      <div class="card-title">📋 Enter Your Prescription</div>
      <div class="alert alert-info" style="margin-bottom:18px">
        👤 Patient: <strong>${cust.name}</strong> ${cust.phone ? `| 📞 ${cust.phone}` : ''}
      </div>

      <div class="prescription-builder" id="pres-builder">
        <div style="font-weight:700;margin-bottom:12px;color:var(--primary)">💊 Add Medicines from Prescription</div>
        <div id="pres-items">
          ${prescriptionItems.map((item, idx) => renderPresItem(item, idx, meds)).join('')}
        </div>
        <button class="btn btn-outline btn-sm" id="btn-add-pres-item" style="margin-top:8px">➕ Add Another Medicine</button>
      </div>

      <div class="flex gap-10" style="margin-bottom:18px">
        <button class="btn btn-green" id="btn-verify-pres" style="flex:1;justify-content:center;padding:12px">🔍 Verify Prescription & Check Stock</button>
      </div>

      <div id="pres-result"></div>
    </div>
  `;

  el.querySelectorAll('.pres-medicine-select').forEach((sel, idx) => {
    sel.addEventListener('change', e => { prescriptionItems[idx].medicineId = parseInt(e.target.value)||''; });
  });
  el.querySelectorAll('.pres-qty').forEach((inp, idx) => {
    inp.addEventListener('change', e => { prescriptionItems[idx].qty = parseInt(e.target.value)||1; });
  });

  document.getElementById('btn-add-pres-item').addEventListener('click', () => {
    prescriptionItems.push({ medicineId: '', qty: 1 });
    prescriptionVerified = false;
    billData = null;
    document.getElementById('pres-items').innerHTML = prescriptionItems.map((item, idx) => renderPresItem(item, idx, meds)).join('');
    document.getElementById('pres-result').innerHTML = '';
    el.querySelectorAll('.pres-medicine-select').forEach((sel, idx) => {
      sel.addEventListener('change', e => { prescriptionItems[idx].medicineId = parseInt(e.target.value)||''; });
    });
    el.querySelectorAll('.pres-qty').forEach((inp, idx) => {
      inp.addEventListener('change', e => { prescriptionItems[idx].qty = parseInt(e.target.value)||1; });
    });
  });

  document.getElementById('btn-verify-pres').addEventListener('click', () => {
    // Read current values from DOM
    el.querySelectorAll('.pres-medicine-select').forEach((sel, idx) => {
      prescriptionItems[idx].medicineId = parseInt(sel.value)||'';
    });
    el.querySelectorAll('.pres-qty').forEach((inp, idx) => {
      prescriptionItems[idx].qty = parseInt(inp.value)||1;
    });

    const validItems = prescriptionItems.filter(i => i.medicineId);
    if (!validItems.length) { showToast('Please select at least one medicine.', 'error'); return; }

    const results = Customer.verifyPrescription(validItems);
    const bill = Customer.calculateBill(results);
    billData = { results, bill, custName: cust.name };
    prescriptionVerified = true;

    const hasErrors = results.some(r => !r.ok);
    const billable = results.filter(r => r.ok);

    document.getElementById('pres-result').innerHTML = `
      <div class="card" style="margin-top:0;border:2px solid ${hasErrors?'var(--warning)':'var(--accent)'}">
        <div class="card-title">🔍 Verification Results</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Medicine</th><th>Requested</th><th>Available</th><th>Unit Price</th><th>GST</th><th>Status</th></tr></thead>
            <tbody>
              ${results.map(r => `
                <tr>
                  <td><strong>${r.med ? r.med.name : 'Unknown'}</strong></td>
                  <td>${r.qty}</td>
                  <td>${r.med ? r.med.stock : '-'}</td>
                  <td>${r.med ? '₹'+r.med.mrp.toFixed(2) : '-'}</td>
                  <td>${r.med ? r.med.gst+'%' : '-'}</td>
                  <td><span class="badge ${r.ok?'badge-success':'badge-danger'}">${r.ok ? '✅ Available' : '❌ '+r.reason}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${hasErrors ? `<div class="alert alert-warning mt-10">⚠️ Some medicines are unavailable. Only available medicines will be billed.</div>` : ''}

        ${billable.length ? `
          <hr class="section-divider"/>
          <div class="pay-section">
            <div class="pay-lbl">Total Amount to Pay</div>
            <div class="pay-total">₹${bill.total.toFixed(2)}</div>
            <div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:16px">Subtotal: ₹${bill.subtotal.toFixed(2)} + GST: ₹${bill.totalGst.toFixed(2)}</div>
            <div style="font-weight:700;margin-bottom:10px">Select Payment Method:</div>
            <div class="pay-methods">
              <button class="pay-method-btn selected" id="pay-cash" onclick="selectPayMethod(this,'Cash')">💵 Cash</button>
              <button class="pay-method-btn" id="pay-card" onclick="selectPayMethod(this,'Card')">💳 Card</button>
              <button class="pay-method-btn" id="pay-upi" onclick="selectPayMethod(this,'UPI')">📱 UPI</button>
            </div>
            <button class="btn btn-green" id="btn-pay-now" style="padding:14px 40px;font-size:1.1rem">✅ Pay Now & Confirm</button>
          </div>
        ` : `<div class="alert alert-danger mt-10">❌ No medicines available to bill.</div>`}
      </div>
    `;

    document.getElementById('btn-pay-now')?.addEventListener('click', () => {
      const payMethod = document.querySelector('.pay-method-btn.selected')?.textContent.trim().replace(/[^a-zA-Z]/g,'') || 'Cash';
      const validItems2 = results.filter(r => r.ok);
      const res = Customer.processPrescriptionSale(validItems2, cust.name, payMethod);
      if (!res.ok) { showToast(res.error, 'error'); return; }
      prescriptionItems = [{ medicineId: '', qty: 1 }];
      prescriptionVerified = false;
      billData = null;
      showToast('Payment successful! Thank you. 💊', 'success');

      document.getElementById('pres-result').innerHTML = `
        <div class="card" style="border:2px solid var(--accent)">
          <div class="card-title" style="color:var(--accent)">✅ Payment Successful!</div>
          <div class="receipt-box">
            <pre>${Billing.generateReceiptText(res.sale)}</pre>
          </div>
          <div class="mt-10 flex flex-end gap-10">
            <button class="btn btn-green" onclick="window.print()">🖨️ Print Receipt</button>
            <button class="btn btn-outline" onclick="prescriptionItems=[{medicineId:'',qty:1}];billData=null;prescriptionVerified=false;renderPage('customer')">🔄 New Prescription</button>
          </div>
        </div>
      `;
    });
  });
}

function renderPresItem(item, idx, meds) {
  return `
    <div class="prescription-item" id="pres-item-${idx}">
      <div class="form-group" style="flex:1;margin-bottom:0">
        <label>Medicine ${idx+1}</label>
        <select class="pres-medicine-select">
          <option value="">-- Select Medicine --</option>
          ${meds.map(m => `<option value="${m.id}" ${m.id===item.medicineId?'selected':''}>${m.name} (${m.category}) — ₹${m.mrp.toFixed(2)} | Stock: ${m.stock}</option>`).join('')}
        </select>
      </div>
      <div class="form-group" style="width:90px;margin-bottom:0">
        <label>Qty</label>
        <input type="number" class="pres-qty" value="${item.qty}" min="1" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:8px;text-align:center"/>
      </div>
      ${idx > 0 ? `<button class="btn btn-sm btn-red" style="margin-top:20px" onclick="removePresItem(${idx})">✕</button>` : '<div style="width:32px"></div>'}
    </div>
  `;
}

window.removePresItem = function(idx) {
  prescriptionItems.splice(idx, 1);
  const meds = Inventory.getAll().filter(m => !Inventory.isExpired(m) && m.stock > 0);
  document.getElementById('pres-items').innerHTML = prescriptionItems.map((item, i) => renderPresItem(item, i, meds)).join('');
  document.getElementById('pres-result').innerHTML = '';
  document.querySelectorAll('.pres-medicine-select').forEach((sel, i) => {
    sel.addEventListener('change', e => { prescriptionItems[i].medicineId = parseInt(e.target.value)||''; });
  });
};

window.selectPayMethod = function(btn, method) {
  document.querySelectorAll('.pay-method-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
};

// ===================== INIT =====================
document.addEventListener('DOMContentLoaded', () => {
  DB.init();

  if (Auth.restoreSession()) {
    currentRole = 'pharmacist';
    renderApp();
  } else {
    renderLoginPage();
  }
});
