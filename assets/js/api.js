/**
 * api.js — scrim.sh Frontend API Client & Notification System
 * ─────────────────────────────────────────────────────────────
 * Connects frontend pages to the Fastify + Drizzle backend API,
 * manages auth tokens, loading states, and toast notifications.
 */

(function (window) {
  'use strict';

  const API_BASE_URL = window.SCRIM_API_URL || 'http://localhost:4000/api';

  function getToken() {
    return localStorage.getItem('scrim_token') || sessionStorage.getItem('scrim_token') || '';
  }

  function setToken(token) {
    if (token) {
      localStorage.setItem('scrim_token', token);
      sessionStorage.setItem('scrim_token', token);
    } else {
      localStorage.removeItem('scrim_token');
      sessionStorage.removeItem('scrim_token');
    }
  }

  /* ── Toast Notification Helper ── */
  function showToast(message, type = 'info', duration = 3500) {
    let container = document.getElementById('scrim-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'scrim-toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `scrim-toast ${type}`;

    const iconMap = {
      success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>',
      error: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
      info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    toast.innerHTML = `${iconMap[type] || iconMap.info}<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = getToken();

    const headers = Object.assign(
      {
        'Content-Type': 'application/json',
      },
      options.headers || {}
    );

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = Object.assign({}, options, { headers });

    try {
      const response = await fetch(url, config);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errMsg = data.error || data.message || `Request failed (${response.status})`;
        throw new Error(errMsg);
      }

      return data;
    } catch (err) {
      console.warn(`[API] Error on ${endpoint}:`, err.message);
      throw err;
    }
  }

  const ScrimAPI = {
    baseUrl: API_BASE_URL,
    getToken,
    setToken,
    showToast,

    // Auth Endpoints
    async signup(payload) {
      const res = await request('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.token) setToken(res.token);
      if (res.user) {
        localStorage.setItem('scrim_user', JSON.stringify(res.user));
        sessionStorage.setItem('scrim_user', JSON.stringify(res.user));
      }
      showToast('Account created successfully!', 'success');
      return res;
    },

    async login(payload) {
      const res = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.token) setToken(res.token);
      if (res.user) {
        localStorage.setItem('scrim_user', JSON.stringify(res.user));
        sessionStorage.setItem('scrim_user', JSON.stringify(res.user));
      }
      showToast(`Welcome back, ${res.user?.username || 'Developer'}! ⚡`, 'success');
      return res;
    },

    async checkUsername(username) {
      return request(`/auth/check-username?username=${encodeURIComponent(username)}`);
    },

    async getMe() {
      return request('/auth/me');
    },

    // Projects Endpoints
    async getProjects(params = {}) {
      const query = new URLSearchParams(params).toString();
      return request(`/projects${query ? '?' + query : ''}`);
    },

    async getProject(id) {
      return request(`/projects/${id}`);
    },

    async createProject(payload) {
      const res = await request('/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      showToast('Project uploaded successfully! +XP awarded 🏆', 'success');
      return res;
    },

    async upvoteProject(id) {
      const res = await request(`/projects/${id}/upvote`, {
        method: 'POST',
      });
      showToast('Upvote recorded! 🔥', 'info');
      return res;
    },

    // Contests Endpoints
    async getContests() {
      return request('/contests');
    },

    async getStandings(slug) {
      return request(`/contests/${slug}/standings`);
    },

    async createContest(payload) {
      const res = await request('/contests', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      showToast('Scrim contest created successfully! ⚡', 'success');
      return res;
    },

    // Polls Endpoints
    async getActivePolls() {
      return request('/polls/active');
    },

    async votePoll(pollId, projectId) {
      const res = await request(`/polls/${pollId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ projectId }),
      });
      showToast('Vote submitted! 🗳️', 'success');
      return res;
    },
  };

  window.ScrimAPI = ScrimAPI;
})(window);
