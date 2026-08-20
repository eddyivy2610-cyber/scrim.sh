/**
 * navbar.js — scrim.sh Header Navigation Component
 * ─────────────────────────────────────────────────────────────
 * Provides top navigation with active page auto-detection,
 * real-time notification bell dropdown, and user profile avatar menu.
 */

(function () {
  'use strict';

  /* ── resolve root-relative paths ── */
  const ROOT = (typeof window.NAV_ROOT !== 'undefined') ? window.NAV_ROOT : '../';

  /* ── nav link definitions ── */
  const NAV_LINKS = [
    { id: 'nav-home', href: ROOT + 'index.html', label: 'Home' },
    { id: 'nav-scrims', href: ROOT + 'pages/leaderboard.html', label: 'Scrims' },
    { id: 'nav-collection', href: ROOT + 'pages/projects.html', label: 'Collection' },
    { id: 'nav-about', href: ROOT + 'pages/about.html', label: 'About' },
    { id: 'nav-contact', href: ROOT + 'pages/contact.html', label: 'Contact' }
  ];

  /* ── build nav-link items HTML ── */
  const linksHTML = NAV_LINKS.map(link => `
    <li>
      <a href="${link.href}" id="${link.id}">
        ${link.label}
      </a>
    </li>`).join('');

  /* ── load stored user auth state ── */
  const token = localStorage.getItem('scrim_token') || sessionStorage.getItem('scrim_token') || '';
  const rawUser = localStorage.getItem('scrim_user') || sessionStorage.getItem('scrim_user');
  
  let currentUser = null;
  if (token && rawUser) {
    try {
      currentUser = JSON.parse(rawUser);
      if (currentUser.username) {
        currentUser.username = currentUser.username.replace(/^@/, '');
        if (currentUser.username.includes('@')) {
          currentUser.username = currentUser.username.split('@')[0];
        }
      }
    } catch(e) {}
  }

  const isLoggedIn = Boolean(currentUser && currentUser.username);

  /* ── Desktop Right & Mobile Drawer Content ── */
  const desktopRightHTML = isLoggedIn ? `
      <!-- 1. Notification Bell -->
      <div class="nav-dropdown-wrap" id="notif-wrap">
        <button class="nav-bell" id="nav-bell-btn" type="button" aria-label="View notifications">
          <svg viewBox="0 0 24 24">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span class="badge" id="notif-badge" style="display: none;">0</span>
        </button>

        <div class="nav-dropdown notif-dropdown" id="notif-dropdown" role="menu">
          <div class="notif-dropdown-header">
            <span class="notif-header-title">Notifications</span>
            <div style="display:flex; align-items:center; gap:8px;">
              <button type="button" class="notif-mark-read" id="notif-clear-btn" style="display: none;">Mark all read</button>
              <button type="button" class="notif-mobile-close" id="notif-close-btn" aria-label="Close notifications">✕</button>
            </div>
          </div>
          <div class="notif-list" id="notif-list"></div>
        </div>
      </div>

      <!-- 2. User Account Avatar Dropdown -->
      <div class="nav-dropdown-wrap" id="user-wrap">
        <button class="nav-user" id="nav-user-btn" type="button" aria-label="Account and Navigation Menu">
          <div class="nav-avatar">
            <img src="${currentUser.avatarUrl || 'https://api.dicebear.com/8.x/avataaars/svg?seed=' + currentUser.username}" id="nav-avatar-img" alt="${currentUser.username}" />
          </div>
          <div class="nav-user-info">
            <span class="nav-user-name" id="nav-user-name">@${currentUser.username}</span>
          </div>
          <div class="nav-chevron" id="nav-chevron">
            <svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </button>

        <div class="nav-dropdown" id="user-dropdown" role="menu">
          <div class="nav-dropdown-header">
            <div class="dd-user-name" id="dd-user-name">@${currentUser.username}</div>
            <div class="dd-user-xp" id="dd-user-xp">⚡ ${currentUser.totalXp || 0} XP Earned</div>
          </div>
          <div class="nav-dropdown-divider"></div>
          <a href="${ROOT}pages/projects.html" class="nav-dropdown-item">
            <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            My Collection
          </a>
          <a href="${ROOT}pages/upload.html" class="nav-dropdown-item">
            <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Upload Project
          </a>
          <a href="${ROOT}pages/create-contest.html" class="nav-dropdown-item">
            <svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            Create Contest
          </a>
          <a href="${ROOT}pages/leaderboard.html" class="nav-dropdown-item">
            <svg viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
            Leaderboard
          </a>
          <a href="${ROOT}pages/settings.html" class="nav-dropdown-item">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            Settings
          </a>
          <div class="nav-dropdown-divider"></div>
          <button type="button" class="nav-dropdown-item text-danger" id="nav-logout-btn">
            <svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Log Out
          </button>
        </div>
      </div>
  ` : `
      <a href="${ROOT}pages/login.html" class="nav-btn-login">Log In</a>
      <a href="${ROOT}pages/signup.html" class="nav-btn-get-started">Get Started</a>
  `;

  const drawerUserCardHTML = isLoggedIn ? `
    <div class="drawer-user-card">
      <div class="nav-avatar">
        <img src="${currentUser.avatarUrl || 'https://api.dicebear.com/8.x/avataaars/svg?seed=' + currentUser.username}" alt="${currentUser.username}" />
      </div>
      <div class="drawer-user-info">
        <span class="drawer-username">@${currentUser.username}</span>
        <span class="drawer-xp">⚡ ${currentUser.totalXp || 0} XP Earned</span>
      </div>
    </div>
  ` : `
    <div class="drawer-user-card">
      <div class="drawer-user-info">
        <span class="drawer-username">Welcome Developer</span>
        <span class="drawer-xp" style="color: var(--muted);">Join scrim.sh to compete & build</span>
      </div>
    </div>
  `;

  const drawerActionsHTML = isLoggedIn ? `
      <a href="${ROOT}pages/upload.html" class="drawer-action-btn primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Upload Project
      </a>
      <a href="${ROOT}pages/settings.html" class="drawer-action-btn secondary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        Account Settings
      </a>
      <button type="button" class="drawer-logout-btn" id="drawer-logout-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Log Out
      </button>
  ` : `
      <a href="${ROOT}pages/signup.html" class="drawer-action-btn primary">
        Get Started
      </a>
      <a href="${ROOT}pages/login.html" class="drawer-action-btn secondary">
        Log In
      </a>
  `;

  /* ── full navbar HTML ── */
  const HTML = `
  <header class="navbar" id="main-navbar">

    <!-- Left: Brand Logo -->
    <a href="${ROOT}index.html" class="nav-logo" aria-label="scrim.sh home">
      <span class="logo-dev">scrim</span><span class="logo-board">.sh</span>
    </a>

    <!-- Center: Main Navigation Links (Desktop) -->
    <nav class="nav-links" id="nav-links-wrap" aria-label="Main navigation">
      <ul role="list" id="nav-links-list">
        ${linksHTML}
        <div class="nav-indicator" id="nav-indicator"></div>
      </ul>
    </nav>

    <!-- Right: Desktop Auth Buttons / User Avatar -->
    <div class="nav-right">
      ${desktopRightHTML}
    </div>
  </header>

  <!-- ═══════════════ MOBILE SIDE DRAWER OVERLAY ═══════════════ -->
  <div class="mobile-drawer-backdrop" id="mobile-drawer-backdrop"></div>
  <aside class="mobile-nav-drawer" id="mobile-nav-drawer" aria-label="Mobile Navigation">
    <div class="drawer-header">
      <div class="drawer-brand">
        <span class="logo-dev">scrim</span><span class="logo-board">.sh</span>
      </div>
      <button type="button" class="drawer-close-btn" id="drawer-close-btn" aria-label="Close navigation drawer">✕</button>
    </div>

    ${drawerUserCardHTML}

    <nav class="drawer-nav-list">
      ${linksHTML}
    </nav>

    <div class="drawer-divider"></div>

    <div class="drawer-actions">
      ${drawerActionsHTML}
    </div>
  </aside>

  <!-- ═══════════════ REUSABLE AUTH REQUIRED MODAL ═══════════════ -->
  <div class="auth-modal-backdrop" id="auth-modal-backdrop" role="dialog" aria-modal="true" aria-hidden="true">
    <div class="auth-modal-card" id="auth-modal-card">
      <button class="auth-modal-close" id="auth-modal-close" type="button" aria-label="Close dialog">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <div class="auth-modal-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      </div>
      <h3 class="auth-modal-title" id="auth-modal-title">Sign In Required</h3>
      <p class="auth-modal-desc" id="auth-modal-desc">You need to be signed in to see more details.</p>
      <div class="auth-modal-actions">
        <a href="${ROOT}pages/login.html" class="auth-modal-btn primary" id="auth-modal-login-btn">
          <span>Log In</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </a>
        <a href="${ROOT}pages/signup.html" class="auth-modal-btn secondary" id="auth-modal-signup-btn">
          <span>Create Free Account</span>
        </a>
      </div>
    </div>
  </div>`;

  /* ── inject into mount point ── */
  const mount = document.getElementById('navbar-mount');
  if (!mount) {
    console.warn('[navbar.js] No #navbar-mount element found.');
    return;
  }
  mount.outerHTML = HTML;

  /* ── auto-highlight active link by URL ── */
  const currentPath = location.pathname.replace(/\\/g, '/').toLowerCase();
  const currentFile = currentPath.split('/').pop() || 'index.html';

  let activeId = 'nav-home';

  if (currentFile === '' || currentFile === 'index.html') {
    activeId = 'nav-home';
  } else if (currentFile === 'leaderboard.html' || currentFile === 'create-contest.html') {
    activeId = 'nav-scrims';
  } else if (currentFile === 'projects.html' || currentFile === 'upload.html') {
    activeId = 'nav-collection';
  } else if (currentFile === 'about.html') {
    activeId = 'nav-about';
  } else if (currentFile === 'contact.html') {
    activeId = 'nav-contact';
  }

  const activeLink = document.getElementById(activeId);
  if (activeLink) {
    document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
    activeLink.classList.add('active');
  }

  /* ── Dynamic Sliding Indicator Controller ── */
  const navList = document.getElementById('nav-links-list');
  const indicator = document.getElementById('nav-indicator');
  const navLinks = document.querySelectorAll('.nav-links a');

  function positionIndicator(target) {
    if (!target || !indicator || !navList) return;
    const listRect = navList.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    if (targetRect.width === 0) return;

    const left = targetRect.left - listRect.left + (targetRect.width - 26) / 2;
    const width = 26;

    indicator.style.transform = `translateX(${left}px)`;
    indicator.style.width = `${width}px`;
    indicator.style.opacity = '1';
  }

  // Initial positioning after layout calculation
  if (activeLink) {
    setTimeout(() => positionIndicator(activeLink), 40);
    window.addEventListener('load', () => positionIndicator(activeLink));
  }

  // Glide across links on mouse enter
  navLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      positionIndicator(link);
    });
  });

  // Snap back to active link when leaving navigation bar
  if (navList) {
    navList.addEventListener('mouseleave', () => {
      const currentActive = document.querySelector('.nav-links a.active') || activeLink;
      if (currentActive) positionIndicator(currentActive);
    });
  }

  // Recalculate on window resize
  window.addEventListener('resize', () => {
    const currentActive = document.querySelector('.nav-links a.active') || activeLink;
    if (currentActive) positionIndicator(currentActive);
  });

  /* ── Dropdowns Interaction Controllers ── */
  const userBtn = document.getElementById('nav-user-btn');
  const userDropdown = document.getElementById('user-dropdown');
  const chevron = document.getElementById('nav-chevron');

  const bellBtn = document.getElementById('nav-bell-btn');
  const notifDropdown = document.getElementById('notif-dropdown');
  const notifBadge = document.getElementById('notif-badge');
  const notifClearBtn = document.getElementById('notif-clear-btn');

  const drawer = document.getElementById('mobile-nav-drawer');
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  const drawerClose = document.getElementById('drawer-close-btn');
  const notifClose = document.getElementById('notif-close-btn');

  function openMobileDrawer() {
    if (drawer) drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (drawer) drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  const drawerLogoutBtn = document.getElementById('drawer-logout-btn');
  const navLogoutBtn = document.getElementById('nav-logout-btn');

  function performLogout() {
    if (window.ScrimAPI) {
      window.ScrimAPI.logout();
    } else {
      localStorage.removeItem('scrim_token');
      localStorage.removeItem('scrim_user');
      window.location.href = `${ROOT}index.html`;
    }
  }

  if (drawerLogoutBtn) drawerLogoutBtn.addEventListener('click', performLogout);
  if (navLogoutBtn) navLogoutBtn.addEventListener('click', performLogout);

  if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeMobileDrawer);

  // Toggle user dropdown (on mobile, triggers Mobile Overlay Side Drawer without any extra button!)
  if (userBtn) {
    userBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.innerWidth <= 768) {
        openMobileDrawer();
      } else if (userDropdown) {
        if (notifDropdown) notifDropdown.classList.remove('open');
        userDropdown.classList.toggle('open');
        if (chevron) chevron.classList.toggle('rotated');
      }
    });
  }

  // Toggle notification dropdown on desktop / navigate to notifications page on mobile!
  if (bellBtn) {
    bellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.innerWidth <= 768) {
        // Mobile users navigate directly to the dedicated Notifications page!
        window.location.href = `${ROOT}pages/notifications.html`;
      } else if (notifDropdown) {
        if (userDropdown) {
          userDropdown.classList.remove('open');
          if (chevron) chevron.classList.remove('rotated');
        }
        notifDropdown.classList.toggle('open');
      }
    });
  }

  if (notifClose && notifDropdown) {
    notifClose.addEventListener('click', () => {
      notifDropdown.classList.remove('open');
      if (backdrop) backdrop.classList.remove('open');
    });
  }

  /* ── Dynamic Notifications Renderer ── */
  function renderNavbarNotifications() {
    const listEl = document.getElementById('notif-list');
    const badgeEl = document.getElementById('notif-badge');
    const clearBtn = document.getElementById('notif-clear-btn');
    if (!listEl) return;

    let notifs = [];
    try {
      const stored = localStorage.getItem('scrim_notifications');
      if (!stored) {
        // First Scrim notification: Welcome invitation with interactive tour
        notifs = [
          {
            id: 'welcome_tour',
            icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
            iconStyle: 'color: var(--primary); background: rgba(108, 99, 255, 0.18);',
            msg: '<strong>Welcome to scrim.sh!</strong> Take an interactive 1-minute tour to explore the Arena.',
            time: 'Just now',
            unread: true,
            isTour: true
          }
        ];
        localStorage.setItem('scrim_notifications', JSON.stringify(notifs));
      } else {
        notifs = JSON.parse(stored);
      }
    } catch(e) {}

    if (notifs.length === 0) {
      if (badgeEl) badgeEl.style.display = 'none';
      if (clearBtn) clearBtn.style.display = 'none';
      listEl.innerHTML = `
        <div style="padding: 36px 16px; text-align: center; color: var(--muted); font-size: 0.8rem; display: flex; flex-direction: column; align-items: center; gap: 8px;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <span>No notifications yet</span>
        </div>
      `;
      return;
    }

    const unreadCount = notifs.filter(n => n.unread).length;
    if (badgeEl) {
      badgeEl.textContent = unreadCount;
      badgeEl.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
    if (clearBtn) {
      clearBtn.style.display = unreadCount > 0 ? 'inline-block' : 'none';
    }

    let html = '';
    notifs.forEach(n => {
      const clickHandler = n.isTour ? `onclick="if(window.startScrimTour) window.startScrimTour();"` : '';
      const href = n.isTour ? `javascript:void(0)` : (n.link || '#');
      html += `
        <a href="${href}" ${clickHandler} class="notif-item ${n.unread ? 'unread' : ''}">
          <div class="notif-icon-box" style="${n.iconStyle || ''}">${n.icon || ''}</div>
          <div class="notif-text-wrap">
            <p class="notif-msg">${n.msg || ''}</p>
            <span class="notif-time">${n.time || 'just now'}</span>
          </div>
        </a>
      `;
    });
    listEl.innerHTML = html;
  }

  /* ── Lazy Load Tour Assets ── */
  function injectTourAssets() {
    if (!document.getElementById('tour-css-link')) {
      const link = document.createElement('link');
      link.id = 'tour-css-link';
      link.rel = 'stylesheet';
      link.href = ROOT + 'assets/css/tour.css';
      document.head.appendChild(link);
    }
    if (!document.getElementById('tour-js-script')) {
      const script = document.createElement('script');
      script.id = 'tour-js-script';
      script.src = ROOT + 'assets/js/tour.js';
      document.body.appendChild(script);
    }
  }
  injectTourAssets();

  // Mark all notifications read
  if (notifClearBtn && notifBadge) {
    notifClearBtn.addEventListener('click', () => {
      try {
        const notifs = JSON.parse(localStorage.getItem('scrim_notifications') || '[]');
        notifs.forEach(n => n.unread = false);
        localStorage.setItem('scrim_notifications', JSON.stringify(notifs));
      } catch(e) {}
      document.querySelectorAll('.notif-item.unread').forEach(item => {
        item.classList.remove('unread');
      });
      notifBadge.style.display = 'none';
      notifClearBtn.style.display = 'none';
    });
  }

  renderNavbarNotifications();

  // Close dropdowns on outside click or Escape
  document.addEventListener('click', (e) => {
    if (userDropdown && !userDropdown.contains(e.target) && !userBtn.contains(e.target)) {
      userDropdown.classList.remove('open');
      if (chevron) chevron.classList.remove('rotated');
    }
    if (notifDropdown && !notifDropdown.contains(e.target) && !bellBtn.contains(e.target)) {
      notifDropdown.classList.remove('open');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (userDropdown) {
        userDropdown.classList.remove('open');
        if (chevron) chevron.classList.remove('rotated');
      }
      if (notifDropdown) notifDropdown.classList.remove('open');
      window.hideAuthModal();
    }
  });

  /* ── Auth Required Modal Controller ── */
  const authModalBackdrop = document.getElementById('auth-modal-backdrop');
  const authModalClose = document.getElementById('auth-modal-close');
  const authModalDesc = document.getElementById('auth-modal-desc');
  const authModalLoginBtn = document.getElementById('auth-modal-login-btn');
  const authModalSignupBtn = document.getElementById('auth-modal-signup-btn');

  function showAuthModal(customMessage, returnUrl) {
    if (!authModalBackdrop) return;
    const msg = customMessage || "You need to be signed in to see more details.";
    if (authModalDesc) authModalDesc.textContent = msg;

    const targetUrl = returnUrl || window.location.href;
    const loginHref = `${ROOT}pages/login.html?returnUrl=${encodeURIComponent(targetUrl)}`;
    const signupHref = `${ROOT}pages/signup.html?returnUrl=${encodeURIComponent(targetUrl)}`;

    if (authModalLoginBtn) authModalLoginBtn.href = loginHref;
    if (authModalSignupBtn) authModalSignupBtn.href = signupHref;

    authModalBackdrop.classList.add('open');
    authModalBackdrop.setAttribute('aria-hidden', 'false');
  }

  function hideAuthModal() {
    if (!authModalBackdrop) return;
    authModalBackdrop.classList.remove('open');
    authModalBackdrop.setAttribute('aria-hidden', 'true');
  }

  if (authModalClose) {
    authModalClose.addEventListener('click', hideAuthModal);
  }

  if (authModalBackdrop) {
    authModalBackdrop.addEventListener('click', (e) => {
      if (e.target === authModalBackdrop) hideAuthModal();
    });
  }

  // Expose global methods
  window.showAuthModal = showAuthModal;
  window.hideAuthModal = hideAuthModal;
  window.isUserLoggedIn = () => isLoggedIn;
  window.getCurrentUser = () => currentUser;

  /* ── Guest Navigation Interceptor for Restricted Items ── */
  if (!isLoggedIn) {
    // Intercept Collection link for guests
    const collectionLinks = document.querySelectorAll('#nav-collection, a[href*="projects.html"]');
    collectionLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        // If they're on another page, prompt modal
        const onProjectsPage = location.pathname.toLowerCase().includes('projects.html');
        if (!onProjectsPage) {
          e.preventDefault();
          showAuthModal("You need to be signed in to access developer collections, daily streaks, and unlocked badges.");
        }
      });
    });

    // Intercept Upload link in mobile drawer
    const uploadLinks = document.querySelectorAll('a[href*="upload.html"], a[href*="create-contest.html"]');
    uploadLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const isUploadPage = location.pathname.toLowerCase().includes('upload.html') || location.pathname.toLowerCase().includes('create-contest.html');
        if (!isUploadPage) {
          e.preventDefault();
          const isCreate = link.href.includes('create-contest');
          showAuthModal(isCreate 
            ? "You need to be signed in to create and host contest rounds." 
            : "You need to be signed in to upload projects and enter scrims."
          );
        }
      });
    });
  }

  /* ── Sign out handler ── */
  const logoutBtn = document.getElementById('dd-logout') || document.getElementById('nav-logout-btn') || document.getElementById('drawer-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      sessionStorage.removeItem('scrim_user');
      localStorage.removeItem('scrim_user');
      sessionStorage.removeItem('scrim_token');
      localStorage.removeItem('scrim_token');
      location.href = ROOT + 'pages/login.html';
    });
  }

  const drawerLogoutBtn = document.getElementById('drawer-logout-btn');
  if (drawerLogoutBtn && drawerLogoutBtn !== logoutBtn) {
    drawerLogoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      sessionStorage.removeItem('scrim_user');
      localStorage.removeItem('scrim_user');
      sessionStorage.removeItem('scrim_token');
      localStorage.removeItem('scrim_token');
      location.href = ROOT + 'pages/login.html';
    });
  }

})();
