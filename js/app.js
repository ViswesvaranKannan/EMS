/**
 * app.js — Main Application Entry & Router
 */

const NAV_CONFIGS = {
  admin:   ADMIN_NAV,
  faculty: FACULTY_NAV,
  student: STUDENT_NAV,
  warden:  WARDEN_NAV,
};

const LOGIN_CREDENTIALS = {
  'admin@ems.edu':   { password: 'admin123',   role: 'admin' },
  'faculty@ems.edu': { password: 'faculty123', role: 'faculty' },
  'student@ems.edu': { password: 'student123', role: 'student' },
  'warden@ems.edu':  { password: 'warden123',  role: 'warden' },
};

const ROLE_LABELS = {
  admin:   { title:'Administrator',  name:'System Admin' },
  faculty: { title:'Faculty Member', name:'Dr. Alan Turing' },
  student: { title:'Student',        name:'Alice Johnson' },
  warden:  { title:'Hostel Warden',  name:'Warden Office' },
};

/* ─── Navigate (public) ─── */
async function navigate(page) {
  AppState.setPage(page);
  await renderCurrentPage(AppState.get().role, page);
  // Update active state in sidebar
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.getAttribute('onclick')?.includes(`'${page}'`));
  });
  // Close sidebar on mobile
  if (window.innerWidth <= 1024) {
    document.getElementById('sidebar')?.classList.remove('open');
  }
}
window.navigate = navigate;

/* ─── Render page content ─── */
async function renderCurrentPage(role, page) {
  const pc = document.getElementById('page-content');
  if (!pc) return;

  // Refresh data
  const data = await api.getData();
  AppState.setData(data);

  let html = '';
  try {
    switch(role) {
      case 'admin':   html = await renderAdminPage(page); break;
      case 'faculty': html = await renderFacultyPage(page); break;
      case 'student': html = await renderStudentPage(page); break;
      case 'warden':  html = await renderWardenPage(page); break;
    }
  } catch(err) {
    console.error('Page render error:', err);
    html = `<div class="empty-state"><div class="empty-icon bg-danger-light"><i class="ph ph-warning"></i></div><h3>Something went wrong</h3><p>${err.message}</p></div>`;
  }

  pc.innerHTML = html;

  // Execute any inline scripts
  pc.querySelectorAll('script').forEach(s => {
    try { new Function(s.textContent)(); } catch(e) { console.warn('Inline script error:', e); }
  });
}
window.renderCurrentPage = renderCurrentPage;

/* ─── Render Login Screen ─── */
function renderLoginScreen() {
  document.getElementById('app').innerHTML = `
    <div class="login-screen">
      <div class="login-bg-grid"></div>
      <div class="login-glow-1"></div>
      <div class="login-glow-2"></div>
      <div class="login-container">
        <div class="login-card">
          <div class="login-logo"><i class="ph ph-graduation-cap"></i></div>
          <h1 class="login-title">EMS Portal</h1>
          <p class="login-subtitle">Educational Management System — Sign in to your dashboard</p>
          
          <form id="login-form" onsubmit="handleLoginSubmit(event)">
            <div class="form-group">
              <label class="form-label" style="color:rgba(255,255,255,0.7)">Email Address</label>
              <input type="email" id="login-email" class="form-input" placeholder="e.g. admin@ems.edu" required 
                style="background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.1);color:white">
            </div>
            <div class="form-group">
              <label class="form-label" style="color:rgba(255,255,255,0.7)">Password</label>
              <input type="password" id="login-password" class="form-input" placeholder="••••••••" required
                style="background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.1);color:white">
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;margin-top:0.5rem;height:44px">
              Sign In
            </button>
          </form>

          <div class="login-divider"><span>OR QUICK SELECT ROLE</span></div>
          
          <div class="roles-grid" style="grid-template-columns: repeat(4, 1fr); gap: 8px;">
            <button class="role-btn" onclick="quickLogin('admin')" title="Login as Admin" style="padding: 0.75rem 0.5rem;">
              <i class="ph ph-shield-check" style="font-size: 1.25rem;"></i>
              <span style="font-size: 0.65rem;">Admin</span>
            </button>
            <button class="role-btn" onclick="quickLogin('faculty')" title="Login as Faculty" style="padding: 0.75rem 0.5rem;">
              <i class="ph ph-chalkboard-teacher" style="font-size: 1.25rem;"></i>
              <span style="font-size: 0.65rem;">Faculty</span>
            </button>
            <button class="role-btn" onclick="quickLogin('student')" title="Login as Student" style="padding: 0.75rem 0.5rem;">
              <i class="ph ph-student" style="font-size: 1.25rem;"></i>
              <span style="font-size: 0.65rem;">Student</span>
            </button>
            <button class="role-btn" onclick="quickLogin('warden')" title="Login as Warden" style="padding: 0.75rem 0.5rem;">
              <i class="ph ph-house" style="font-size: 1.25rem;"></i>
              <span style="font-size: 0.65rem;">Warden</span>
            </button>
          </div>
          <p style="color:rgba(148,163,184,0.5);font-size:0.75rem;text-align:center;margin-top:1.5rem">
            Default password is <strong>role123</strong> (e.g. admin123)
          </p>
        </div>
      </div>
    </div>
  `;
}

/* ─── Login Logic ─── */
async function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const submitBtn = e.target.querySelector('button[type="submit"]');

  const creds = LOGIN_CREDENTIALS[email];
  if (creds && creds.password === password) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph ph-spinner-gap" style="animation:spin 0.7s linear infinite"></i> Authenticating...';
    
    setTimeout(() => {
      loginAs(creds.role);
    }, 800);
  } else {
    Toast.error('Invalid email or password');
  }
}
window.handleLoginSubmit = handleLoginSubmit;

function quickLogin(role) {
  const email = `${role}@ems.edu`;
  document.getElementById('login-email').value = email;
  document.getElementById('login-password').value = `${role}123`;
  document.getElementById('login-form').dispatchEvent(new Event('submit'));
}
window.quickLogin = quickLogin;

/* ─── Init Session for Role ─── */
async function loginAs(role) {
  AppState.setRole(role);

  // Show loading
  document.getElementById('app').innerHTML = `
    <div style="height:100vh;display:flex;align-items:center;justify-content:center;background:var(--bg-main)">
      <div style="text-align:center">
        <div style="width:48px;height:48px;border:3px solid var(--border);border-top-color:var(--primary);border-radius:50%;animation:spin 0.7s linear infinite;margin:0 auto 1rem"></div>
        <p>Loading ${ROLE_LABELS[role].title}...</p>
      </div>
    </div>`;

  // Init API
  await api.init();

  renderApp(role);
}
window.loginAs = loginAs;

/* ─── Render Main App Layout ─── */
function renderApp(role) {
  const { currentPage, darkMode } = AppState.get();
  const nav = NAV_CONFIGS[role] || [];
  const roleLabel = ROLE_LABELS[role];

  document.getElementById('app').innerHTML = `
    <!-- Sidebar overlay (mobile) -->
    <div class="sidebar-overlay" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:199" onclick="document.getElementById('sidebar').classList.remove('open');this.style.display='none'"></div>

    <div class="layout">
      <!-- Sidebar -->
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
          <div class="sidebar-logo"><i class="ph ph-graduation-cap"></i></div>
          <div>
            <div class="sidebar-brand">EMS<span> Portal</span></div>
          </div>
        </div>

        <div class="sidebar-section-label">Navigation</div>
        <nav class="sidebar-nav" id="sidebar-nav">
          ${nav.map(item => `
            <button class="nav-item ${item.id === currentPage ? 'active':''}" onclick="navigate('${item.id}')">
              <i class="ph ${item.icon}"></i>${item.label}
            </button>
          `).join('')}
        </nav>

        <div class="sidebar-footer">
          <div class="sidebar-user">
            <div class="avatar">${roleLabel.name.charAt(0)}</div>
            <div>
              <div class="sidebar-user-name">${roleLabel.name}</div>
              <div class="sidebar-user-role">${roleLabel.title}</div>
            </div>
          </div>
          <button class="btn-logout" onclick="handleLogout()">
            <i class="ph ph-sign-out"></i> Sign Out
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="main-content">
        <!-- Topbar -->
        <header class="topbar">
          <div class="topbar-left">
            <button class="topbar-action" id="menu-btn" onclick="toggleSidebar()" style="display:none">
              <i class="ph ph-list" style="font-size:1.25rem"></i>
            </button>
            <div class="search-wrap">
              <i class="ph ph-magnifying-glass"></i>
              <input class="search-input" type="text" placeholder="Search EMS..." oninput="handleSearch(this.value)" />
            </div>
          </div>
          <div class="topbar-right">
            <button class="topbar-action" onclick="AppState.toggleDark()" title="Toggle dark mode">
              <i class="ph ${darkMode?'ph-sun':'ph-moon'}"></i>
            </button>
            <button class="topbar-action" onclick="showNotifications()" title="Notifications">
              <i class="ph ph-bell"></i>
              <div class="notif-dot"></div>
            </button>
            <div class="topbar-divider"></div>
            <div class="topbar-profile" onclick="showProfileMenu()">
              <div class="avatar">${roleLabel.name.charAt(0)}</div>
              <div class="topbar-profile-info" id="profile-info">
                <div class="topbar-profile-name">${roleLabel.name}</div>
                <div class="topbar-profile-role">${roleLabel.title}</div>
              </div>
              <i class="ph ph-caret-down" style="font-size:0.875rem;color:var(--text-muted)"></i>
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <div class="page-content" id="page-content">
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:60vh;gap:1rem">
            <div style="width:40px;height:40px;border:3px solid var(--border);border-top-color:var(--primary);border-radius:50%;animation:spin 0.7s linear infinite"></div>
            <p>Loading...</p>
          </div>
        </div>
      </main>
    </div>
  `;

  // Responsive handling
  const menuBtn = document.getElementById('menu-btn');
  if (window.innerWidth <= 1024 && menuBtn) menuBtn.style.display = 'flex';

  // Load initial page
  renderCurrentPage(role, currentPage);
}

/* ─── Logout ─── */
function handleLogout() {
  AppState.logout();
  renderLoginScreen();
}
window.handleLogout = handleLogout;

/* ─── Toggle Sidebar ─── */
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  if (sidebar) {
    sidebar.classList.toggle('open');
    if (overlay) overlay.style.display = sidebar.classList.contains('open') ? 'block' : 'none';
  }
}
window.toggleSidebar = toggleSidebar;

/* ─── Search ─── */
let _searchTimeout;
function handleSearch(query) {
  clearTimeout(_searchTimeout);
  _searchTimeout = setTimeout(() => {
    if (query.trim()) {
      Toast.info(`Searching for "${query}"…`);
    }
  }, 500);
}
window.handleSearch = handleSearch;

/* ─── Notifications ─── */
function showNotifications() {
  Modal.open({
    title: 'Notifications',
    size: 'sm',
    content: `
      ${[
        { icon:'ph-exam', color:'var(--danger)', text:'Mid-term exams on Oct 15', time:'2h ago' },
        { icon:'ph-currency-inr', color:'var(--warning)', text:'Fee payment deadline: Oct 20', time:'1d ago' },
        { icon:'ph-calendar-check', color:'var(--success)', text:'Attendance report generated', time:'2d ago' },
      ].map(n=>`
        <div style="display:flex;gap:0.875rem;padding:0.875rem 0;border-bottom:1px solid var(--border-subtle)">
          <div style="width:36px;height:36px;border-radius:var(--radius-md);background:var(--bg-main);display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;color:${n.color}"><i class="ph ${n.icon}"></i></div>
          <div>
            <div style="font-size:0.875rem;font-weight:500;margin-bottom:0.125rem">${n.text}</div>
            <div style="font-size:0.75rem;color:var(--text-muted)">${n.time}</div>
          </div>
        </div>
      `).join('')}
    `,
    footer: `<button class="btn btn-outline" onclick="Modal.close()">Dismiss All</button>`
  });
}
window.showNotifications = showNotifications;

/* ─── Profile Menu ─── */
function showProfileMenu() {
  const { role } = AppState.get();
  const label = ROLE_LABELS[role];
  Modal.open({
    title: 'Profile',
    size: 'sm',
    content: `
      <div style="text-align:center;padding:1rem 0 1.5rem">
        <div class="avatar lg" style="width:56px;height:56px;font-size:1.25rem;margin:0 auto 0.875rem">${label.name.charAt(0)}</div>
        <div style="font-weight:700;font-size:1.125rem">${label.name}</div>
        <div style="color:var(--text-muted);font-size:0.875rem">${label.title}</div>
      </div>
    `,
    footer: `<button class="btn btn-outline" onclick="Modal.close()">Close</button><button class="btn btn-danger" onclick="Modal.close();handleLogout()"><i class="ph ph-sign-out"></i> Logout</button>`
  });
}
window.showProfileMenu = showProfileMenu;

/* ─── Resize handler ─── */
window.addEventListener('resize', () => {
  const menuBtn = document.getElementById('menu-btn');
  if (menuBtn) menuBtn.style.display = window.innerWidth <= 1024 ? 'flex' : 'none';
  if (window.innerWidth > 1024) {
    document.getElementById('sidebar')?.classList.remove('open');
    const overlay = document.querySelector('.sidebar-overlay');
    if (overlay) overlay.style.display = 'none';
  }
});

/* ─── Init ─── */
window.addEventListener('DOMContentLoaded', () => {
  renderLoginScreen();
});
