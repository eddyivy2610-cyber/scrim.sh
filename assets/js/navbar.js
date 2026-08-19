/**
 * navbar.js — Reusable scrim.sh Navbar Component
 * ─────────────────────────────────────────────
 * Usage: add one line to any page's <head> or before </body>:
 *
 *   <div id="navbar-mount"></div>
 *   <script src="../assets/js/navbar.js"></script>  ← adjust path depth
 *
 * The script auto-detects the current page URL and marks the
 * correct nav link as "active".
 *
 * Configuration (optional — set before loading this script):
 *   window.NAV_ROOT = '../'   // path prefix to reach the site root
 *                             // defaults to '' (same folder as index.html)
 */

(function () {
  'use strict';

  /* ── resolve root-relative paths ── */
  const ROOT = (typeof window.NAV_ROOT !== 'undefined') ? window.NAV_ROOT : '../';

  /* ── nav link definitions ── */
  const NAV_LINKS = [
    {
      id: 'nav-home',
      href: ROOT + 'index.html',
      label: 'Home'
    },
    {
      id: 'nav-scrims',
      href: ROOT + 'pages/leaderboard.html',
      label: 'Scrims'
    },
    {
      id: 'nav-collection',
      href: ROOT + 'pages/projects.html',
      label: 'Collection'
    },
    {
      id: 'nav-about',
      href: ROOT + 'pages/about.html',
      label: 'About'
    },
    {
      id: 'nav-contact',
      href: ROOT + 'pages/contact.html',
      label: 'Contact'
    }
  ];

  /* ── build nav-link items HTML ── */
  const linksHTML = NAV_LINKS.map(link => `
    <li>
      <a href="${link.href}" id="${link.id}">
        ${link.label}
      </a>
    </li>`).join('');

  /* ── full navbar HTML ── */
  const HTML = `
  <header class="navbar" id="main-navbar">

    <div style="display: flex; align-items: center;">
      <a href="${ROOT}index.html" class="nav-logo" aria-label="scrim.sh home">
        <span class="logo-dev">scrim</span><span class="logo-board">.sh</span>
      </a>

      <div class="nav-socials" aria-label="Social channels">
        <a href="https://github.com" target="_blank" rel="noopener" class="icon-github" title="GitHub" aria-label="GitHub">
          <svg viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
        </a>
        <a href="https://instagram.com" target="_blank" rel="noopener" class="icon-instagram" title="Instagram" aria-label="Instagram">
          <svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
        </a>
        <a href="https://twitter.com" target="_blank" rel="noopener" class="icon-twitter" title="Twitter / X" aria-label="Twitter">
          <svg viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
        </a>
        <a href="https://facebook.com" target="_blank" rel="noopener" class="icon-facebook" title="Facebook" aria-label="Facebook">
          <svg viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
        </a>
      </div>
    </div>

    <nav class="nav-links" aria-label="Main navigation">
      <ul role="list">${linksHTML}</ul>
    </nav>

    <div class="nav-right">
      <a href="${ROOT}pages/login.html" class="nav-btn-login" id="nav-login">
        Log In
      </a>
      <a href="${ROOT}pages/signup.html" class="nav-btn-get-started" id="nav-get-started">
        Get Started
      </a>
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

  /* ── sign out handler if present ── */
  const logoutBtn = document.getElementById('dd-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      sessionStorage.clear();
      location.href = ROOT + 'pages/login.html';
    });
  }

})();
