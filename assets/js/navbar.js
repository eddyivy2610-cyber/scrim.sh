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

  /* ── load stored user or fallback ── */
  let currentUser = {
    name: 'Alex Johnson',
    username: 'alexj',
    avatarUrl: 'https://api.dicebear.com/8.x/avataaars/svg?seed=AlexJ&backgroundColor=6C63FF',
    totalXp: 350
  };

  try {
    const raw = sessionStorage.getItem('scrim_user') || localStorage.getItem('scrim_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      currentUser = Object.assign({}, currentUser, parsed);
    }
  } catch (e) {}

  // Ensure username is strictly a handle (never an email)
  if (currentUser.username) {
    currentUser.username = currentUser.username.replace(/^@/, '');
    if (currentUser.username.includes('@')) {
      currentUser.username = currentUser.username.split('@')[0];
    }
  }

  /* ── full navbar HTML ── */
  const HTML = `
  <header class="navbar" id="main-navbar">

    <!-- Left: Brand Logo -->
    <a href="${ROOT}index.html" class="nav-logo" aria-label="scrim.sh home">
      <span class="logo-dev">scrim</span><span class="logo-board">.sh</span>
    </a>

    <!-- Center: Main Navigation Links -->
    <button class="nav-toggle-btn" id="nav-toggle-btn" type="button" aria-label="Toggle Navigation Menu">
      <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="3" y1="6" x2="21" y2="6"/>
        <line x1="3" y1="12" x2="21" y2="12"/>
        <line x1="3" y1="18" x2="21" y2="18"/>
      </svg>
    </button>

    <nav class="nav-links" id="nav-links-wrap" aria-label="Main navigation">
      <ul role="list" id="nav-links-list">
        ${linksHTML}
        <div class="nav-indicator" id="nav-indicator"></div>
      </ul>
    </nav>

    <!-- Right: Notification Bell + User Account Avatar -->
    <div class="nav-right">

      <!-- 1. Notification Bell -->
      <div class="nav-dropdown-wrap" id="notif-wrap">
        <button class="nav-bell" id="nav-bell-btn" type="button" aria-label="View notifications" aria-expanded="false">
          <svg viewBox="0 0 24 24">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span class="badge" id="notif-badge" style="display: none;">0</span>
        </button>

        <div class="nav-dropdown notif-dropdown" id="notif-dropdown" role="menu">
          <div class="notif-dropdown-header">
            <span class="notif-header-title">Notifications</span>
            <button type="button" class="notif-mark-read" id="notif-clear-btn" style="display: none;">Mark all read</button>
          </div>
          <div class="notif-list" id="notif-list">
            <!-- Dynamically populated or empty state -->
          </div>
        </div>
      </div>

      <!-- 2. User Account Avatar Dropdown -->
      <div class="nav-dropdown-wrap" id="user-wrap">
        <button class="nav-user" id="nav-user-btn" type="button" aria-haspopup="true" aria-expanded="false">
          <div class="nav-avatar">
            <img src="${currentUser.avatarUrl}" id="nav-avatar-img" alt="${currentUser.username}" />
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
          <div class="nav-dropdown-divider"></div>
          <a href="${ROOT}pages/login.html" class="nav-dropdown-item danger" id="dd-logout">
            <svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Log Out
          </a>
        </div>
      </div>

    </div>
  </header>`;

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

  const toggleBtn = document.getElementById('nav-toggle-btn');
  const navWrap = document.getElementById('nav-links-wrap');

  if (toggleBtn && navWrap) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navWrap.classList.toggle('mobile-open');
    });
  }

  // Toggle user dropdown
  if (userBtn && userDropdown) {
    userBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (notifDropdown) notifDropdown.classList.remove('open');
      userDropdown.classList.toggle('open');
      if (chevron) chevron.classList.toggle('rotated');
    });
  }

  // Toggle notification dropdown
  if (bellBtn && notifDropdown) {
    bellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (userDropdown) {
        userDropdown.classList.remove('open');
        if (chevron) chevron.classList.remove('rotated');
      }
      notifDropdown.classList.toggle('open');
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
    }
  });

  /* ── Sign out handler ── */
  const logoutBtn = document.getElementById('dd-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      sessionStorage.removeItem('scrim_user');
      localStorage.removeItem('scrim_user');
      location.href = ROOT + 'pages/login.html';
    });
  }

})();
