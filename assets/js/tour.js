/**
 * tour.js — Interactive Animated Tour Guide for scrim.sh
 * ─────────────────────────────────────────────────────────────
 * Provides a spotlight guided walkthrough highlighting core sections
 * with pure SVG outline vector icons (no emojis).
 */

(function () {
  'use strict';

  const TOUR_STEPS = [
    {
      targetId: 'nav-scrims',
      title: 'Competitive Scrims',
      iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>`,
      desc: 'Compete in live, time-boxed coding challenges. Submit builds to climb the ranked leaderboard, earn contest XP, and secure top podium positions.',
      route: 'pages/leaderboard.html'
    },
    {
      targetId: 'nav-collection',
      title: 'Developer Collection',
      iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
      desc: 'Showcase verified contest submissions and personal projects with live code inspector previews, community clicks score, and stack analytics.',
      route: 'pages/projects.html'
    },
    {
      targetId: 'user-wrap',
      title: 'Upload & Create Scrims',
      iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
      desc: 'Publish your GitHub repositories with live preview URLs into active scrims, or host custom coding competitions with AI-evaluated rubrics.',
      route: 'pages/upload.html'
    },
    {
      targetId: 'notif-wrap',
      title: 'Real-time Alerts & Activity',
      iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
      desc: 'Receive live notifications for new contest rounds, deadline reminders, verified XP milestones, and community upvotes.',
      route: null
    }
  ];

  let currentTourStep = 0;
  let backdropEl = null;
  let spotlightEl = null;
  let cardEl = null;
  let highlightedEl = null;

  function clearHighlight() {
    if (highlightedEl) {
      highlightedEl.classList.remove('tour-highlighted-el');
      highlightedEl = null;
    }
  }

  function initTourElements() {
    if (document.getElementById('tour-backdrop')) return;

    // 1. Backdrop
    backdropEl = document.createElement('div');
    backdropEl.id = 'tour-backdrop';
    backdropEl.className = 'tour-backdrop';
    document.body.appendChild(backdropEl);

    // 2. Spotlight Box
    spotlightEl = document.createElement('div');
    spotlightEl.id = 'tour-spotlight-box';
    spotlightEl.className = 'tour-spotlight-box';
    spotlightEl.style.display = 'none';
    document.body.appendChild(spotlightEl);

    // 3. Tour Card
    cardEl = document.createElement('div');
    cardEl.id = 'tour-card';
    cardEl.className = 'tour-card';
    document.body.appendChild(cardEl);

    backdropEl.addEventListener('click', endTour);
  }

  function renderStep(index) {
    if (index < 0 || index >= TOUR_STEPS.length) {
      endTour();
      return;
    }

    clearHighlight();

    currentTourStep = index;
    const step = TOUR_STEPS[index];
    const target = document.getElementById(step.targetId);

    // Spotlight geometry & crystal-clear elevation
    if (target) {
      highlightedEl = target;
      target.classList.add('tour-highlighted-el');

      const rect = target.getBoundingClientRect();
      const pad = 6;
      spotlightEl.style.display = 'block';
      spotlightEl.style.top = `${rect.top - pad}px`;
      spotlightEl.style.left = `${rect.left - pad}px`;
      spotlightEl.style.width = `${rect.width + pad * 2}px`;
      spotlightEl.style.height = `${rect.height + pad * 2}px`;
    } else {
      spotlightEl.style.display = 'none';
    }

    // Build Dots HTML
    const dotsHtml = TOUR_STEPS.map((_, i) => `
      <div class="tour-dot ${i === index ? 'active' : ''}"></div>
    `).join('');

    const isFirst = index === 0;
    const isLast = index === TOUR_STEPS.length - 1;

    cardEl.innerHTML = `
      <div class="tour-header">
        <span class="tour-step-badge">
          Step ${index + 1} of ${TOUR_STEPS.length}
        </span>
        <button type="button" class="tour-close-btn" onclick="window.endScrimTour()" aria-label="Close Tour">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <h3 class="tour-title">
        <span style="color: var(--primary); display: flex; align-items: center;">${step.iconSvg}</span>
        <span>${step.title}</span>
      </h3>
      <p class="tour-desc">${step.desc}</p>

      <div class="tour-footer">
        <div class="tour-dots">${dotsHtml}</div>
        <div class="tour-actions">
          <button type="button" class="tour-btn tour-btn-skip" onclick="window.endScrimTour()">Skip</button>
          ${!isFirst ? `<button type="button" class="tour-btn tour-btn-prev" onclick="window.prevScrimStep()">Back</button>` : ''}
          <button type="button" class="tour-btn tour-btn-next" onclick="window.nextScrimStep()">
            <span>${isLast ? 'Complete Tour' : 'Next'}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>
        </div>
      </div>
    `;

    // Position Card
    positionCard(target);

    backdropEl.classList.add('active');
    cardEl.classList.add('active');
  }

  function positionCard(target) {
    if (!target) {
      // Center card
      cardEl.style.top = '50%';
      cardEl.style.left = '50%';
      cardEl.style.transform = 'translate(-50%, -50%)';
      return;
    }

    const rect = target.getBoundingClientRect();
    const cardWidth = 360;
    const cardHeight = 220;
    const pad = 14;

    let top = rect.bottom + pad;
    let left = rect.left + rect.width / 2 - cardWidth / 2;

    // Bounds check
    if (left < 16) left = 16;
    if (left + cardWidth > window.innerWidth - 16) {
      left = window.innerWidth - cardWidth - 16;
    }

    if (top + cardHeight > window.innerHeight - 16) {
      top = rect.top - cardHeight - pad;
    }

    cardEl.style.top = `${top}px`;
    cardEl.style.left = `${left}px`;
    cardEl.style.transform = 'none';
  }

  function startTour() {
    initTourElements();
    renderStep(0);
  }

  function nextStep() {
    renderStep(currentTourStep + 1);
  }

  function prevStep() {
    renderStep(currentTourStep - 1);
  }

  function endTour() {
    clearHighlight();
    if (backdropEl) backdropEl.classList.remove('active');
    if (cardEl) cardEl.classList.remove('active');
    if (spotlightEl) spotlightEl.style.display = 'none';
    try {
      localStorage.setItem('scrim_tour_completed', 'true');
    } catch(e) {}
  }

  // Expose global methods
  window.startScrimTour = startTour;
  window.nextScrimStep = nextStep;
  window.prevScrimStep = prevStep;
  window.endScrimTour = endTour;

  // Window resize handler
  window.addEventListener('resize', () => {
    if (backdropEl && backdropEl.classList.contains('active')) {
      renderStep(currentTourStep);
    }
  });

  // Escape key handler
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdropEl && backdropEl.classList.contains('active')) {
      endTour();
    }
  });

})();
