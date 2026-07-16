/**
 * CDA × IA — Mini MOOC
 * Application principale — JavaScript natif ES6
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'cda-ia-progress';

  /** @type {Object} État de l'application */
  let state = {
    completedModules: [],
    quizScores: {},
    favorites: [],
    darkMode: false,
    readingMode: false,
    checklistChecked: [],
    startedModules: []
  };

  /** Références DOM */
  const DOM = {};

  /* ============================================
     UTILITAIRES
     ============================================ */

  /** Échappe le HTML pour éviter les injections XSS */
  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /** Charge l'état depuis localStorage */
  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        state = { ...state, ...parsed };
      }
    } catch (e) {
      console.warn('Impossible de charger la progression:', e);
    }
    applyTheme();
    applyReadingMode();
  }

  /** Sauvegarde l'état dans localStorage */
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Impossible de sauvegarder la progression:', e);
    }
  }

  /** Retourne le module par son ID */
  function getModule(id) {
    return COURSE.modules.find(m => m.id === id);
  }

  /** Calcule le pourcentage de progression global */
  function getProgressPercent() {
    return Math.round((state.completedModules.length / COURSE.modules.length) * 100);
  }

  /** Calcule le temps restant estimé */
  function getRemainingTime() {
    const remaining = COURSE.modules
      .filter(m => !state.completedModules.includes(m.id))
      .reduce((sum, m) => sum + m.duration, 0);
    if (remaining === 0) return '0 min';
    const hours = Math.floor(remaining / 60);
    const mins = remaining % 60;
    return hours > 0 ? `${hours}h${mins > 0 ? mins + 'min' : ''}` : `${mins} min`;
  }

  /** Compte les badges obtenus */
  function getEarnedBadges() {
    const earned = [];
    if (state.completedModules.length >= 1) earned.push('first-module');
    if (Object.values(state.quizScores).some(s => s === 5)) earned.push('quiz-master');
    if (state.completedModules.length >= 8) earned.push('halfway');
    if (state.completedModules.includes(2) && state.completedModules.includes(10)) earned.push('ai-expert');
    if ([7, 8, 15].every(id => state.completedModules.includes(id))) earned.push('career-ready');
    if (state.completedModules.length === 16) earned.push('completionist');
    return earned;
  }

  /** Vérifie si un module est complété */
  function isModuleCompleted(id) {
    return state.completedModules.includes(id);
  }

  /** Vérifie si un module est en cours */
  function isModuleInProgress(id) {
    return state.startedModules.includes(id) && !isModuleCompleted(id);
  }

  /** Vérifie si un module est favori */
  function isFavorite(id) {
    return state.favorites.includes(id);
  }

  /** Marque un module comme commencé */
  function markModuleStarted(id) {
    if (!state.startedModules.includes(id)) {
      state.startedModules.push(id);
      saveState();
    }
  }

  /** Marque un module comme complété */
  function markModuleCompleted(id) {
    if (!state.completedModules.includes(id)) {
      state.completedModules.push(id);
      saveState();
      updateProgressUI();
      checkBadges();
    }
  }

  /** Bascule le favori d'un module */
  function toggleFavorite(id) {
    const idx = state.favorites.indexOf(id);
    if (idx >= 0) state.favorites.splice(idx, 1);
    else state.favorites.push(id);
    saveState();
    renderSidebar();
  }

  /* ============================================
     THÈME & MODE LECTURE
     ============================================ */

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');
  }

  function toggleDarkMode() {
    state.darkMode = !state.darkMode;
    applyTheme();
    saveState();
  }

  function applyReadingMode() {
    document.body.classList.toggle('reading-mode', state.readingMode);
  }

  function toggleReadingMode() {
    state.readingMode = !state.readingMode;
    applyReadingMode();
    saveState();
  }

  /* ============================================
     ROUTEUR (hash-based)
     ============================================ */

  function navigate(hash) {
    if (!hash || hash === '#') hash = '#home';
    window.location.hash = hash;
  }

  function handleRoute() {
    const hash = window.location.hash || '#home';
    const content = DOM.content;

    if (hash === '#home') {
      renderHome();
    } else if (hash === '#glossary') {
      renderGlossary();
    } else if (hash === '#faq') {
      renderFAQ();
    } else if (hash === '#resources') {
      renderResources();
    } else if (hash === '#marche') {
      renderMarche();
    } else if (hash === '#certification') {
      renderCertification();
    } else if (hash.startsWith('#module-')) {
      const id = parseInt(hash.replace('#module-', ''), 10);
      if (getModule(id)) {
        markModuleStarted(id);
        renderModule(id);
      } else {
        navigate('#home');
        return;
      }
    } else {
      navigate('#home');
      return;
    }

    renderBreadcrumb(hash);
    renderSidebar();
    updateProgressUI();
    updatePager(hash);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ============================================
     RENDU — COMPOSANTS
     ============================================ */

  function renderBreadcrumb(hash) {
    const crumbs = [{ label: 'Accueil', href: '#home' }];

    if (hash.startsWith('#module-')) {
      const id = parseInt(hash.replace('#module-', ''), 10);
      const mod = getModule(id);
      if (mod) crumbs.push({ label: `Module ${id} — ${mod.title}`, href: hash });
    } else if (hash === '#glossary') {
      crumbs.push({ label: 'Glossaire', href: hash });
    } else if (hash === '#faq') {
      crumbs.push({ label: 'FAQ', href: hash });
    } else if (hash === '#resources') {
      crumbs.push({ label: 'Ressources', href: hash });
    } else if (hash === '#marche') {
      crumbs.push({ label: 'Marché réel (sources)', href: hash });
    } else if (hash === '#certification') {
      crumbs.push({ label: 'Certification', href: hash });
    }

    DOM.breadcrumb.innerHTML = crumbs.map((c, i) => {
      const sep = i > 0 ? '<span class="breadcrumb__sep" aria-hidden="true">›</span>' : '';
      const isLast = i === crumbs.length - 1;
      return `${sep}${isLast ? `<span aria-current="page">${escapeHtml(c.label)}</span>` : `<a href="${c.href}">${escapeHtml(c.label)}</a>`}`;
    }).join('');
  }

  function renderSidebar() {
    const filter = DOM.moduleFilter.value;
    const hash = window.location.hash || '#home';

    const links = COURSE.modules.filter(mod => {
      if (filter === 'completed') return isModuleCompleted(mod.id);
      if (filter === 'in-progress') return isModuleInProgress(mod.id);
      if (filter === 'favorites') return isFavorite(mod.id);
      if (filter === 'not-started') return !state.startedModules.includes(mod.id);
      return true;
    });

    DOM.sidebarNav.innerHTML = links.map(mod => {
      const completed = isModuleCompleted(mod.id);
      const active = hash === `#module-${mod.id}`;
      const fav = isFavorite(mod.id);
      const status = completed ? '✓' : (isModuleInProgress(mod.id) ? '◔' : '');
      return `
        <a href="#module-${mod.id}" class="sidebar__link${active ? ' active' : ''}${completed ? ' completed' : ''}${fav ? ' is-favorite' : ''}" data-id="${mod.id}">
          <span class="sidebar__link__num">${mod.id}</span>
          <span class="sidebar__link__text">${escapeHtml(mod.title)}</span>
          <span class="sidebar__link__fav" aria-hidden="true">${fav ? '★' : '☆'}</span>
          <span class="sidebar__link__status">${status}</span>
        </a>`;
    }).join('');

    // Liens bonus
    DOM.sidebarNav.innerHTML += `
      <div style="padding:0.75rem 1.25rem 0.25rem;font-size:0.7rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);">Bonus</div>
      <a href="#marche" class="sidebar__link${hash === '#marche' ? ' active' : ''}">📊 Marché réel</a>
      <a href="#glossary" class="sidebar__link${hash === '#glossary' ? ' active' : ''}">📖 Glossaire</a>
      <a href="#faq" class="sidebar__link${hash === '#faq' ? ' active' : ''}">❓ FAQ</a>
      <a href="#resources" class="sidebar__link${hash === '#resources' ? ' active' : ''}">🔗 Ressources</a>
      <a href="#certification" class="sidebar__link${hash === '#certification' ? ' active' : ''}">🏆 Certification</a>
    `;
  }

  function updateProgressUI() {
    const percent = getProgressPercent();
    DOM.progressFill.style.width = percent + '%';
    DOM.progressBar.setAttribute('aria-valuenow', percent);
    DOM.statProgress.textContent = percent + '%';
    DOM.statRemaining.textContent = getRemainingTime();
    DOM.statBadges.textContent = getEarnedBadges().length;
  }

  function checkBadges() {
    updateProgressUI();
  }

  /* ============================================
     RENDU — PAGE D'ACCUEIL
     ============================================ */

  function renderHome() {
    const m = COURSE.meta;
    const earnedBadges = getEarnedBadges();
    const hasMarket = typeof MARKET !== 'undefined';

    DOM.content.innerHTML = `
      <section class="hero">
        <div class="hero__content">
          <span class="hero__badge">Mini MOOC 2026-2030 · Sources Apec / RNCP</span>
          <h1 class="hero__title">${escapeHtml(m.title)}<br>${escapeHtml(m.subtitle)}</h1>
          <p class="hero__subtitle">${escapeHtml(m.objective)}</p>
          <div class="hero__meta">
            <div class="hero__meta-item">
              <div class="hero__meta-label">Durée estimée</div>
              <div class="hero__meta-value">${escapeHtml(m.estimatedTime)}</div>
            </div>
            <div class="hero__meta-item">
              <div class="hero__meta-label">Modules</div>
              <div class="hero__meta-value">${m.moduleCount}</div>
            </div>
            <div class="hero__meta-item">
              <div class="hero__meta-label">Niveau</div>
              <div class="hero__meta-value">${escapeHtml(m.level)}</div>
            </div>
            <div class="hero__meta-item">
              <div class="hero__meta-label">Titre officiel</div>
              <div class="hero__meta-value" style="font-size:0.95rem;">RNCP37873</div>
            </div>
          </div>
          ${hasMarket ? `
          <div class="hero__meta" style="margin-top:0.75rem;">
            <div class="hero__meta-item">
              <div class="hero__meta-label">Cadres IT 2026 (Apec)</div>
              <div class="hero__meta-value">61 160</div>
            </div>
            <div class="hero__meta-item">
              <div class="hero__meta-label">Cadres totaux 2026</div>
              <div class="hero__meta-value">305 800</div>
            </div>
            <div class="hero__meta-item">
              <div class="hero__meta-label">Canada NOC</div>
              <div class="hero__meta-value">21232</div>
            </div>
            <div class="hero__meta-item">
              <div class="hero__meta-label">Validité RNCP</div>
              <div class="hero__meta-value" style="font-size:0.95rem;">18/12/2028</div>
            </div>
          </div>` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:0.5rem;">
            <a href="#module-1" class="btn btn--primary">Commencer le cours →</a>
            <a href="#marche" class="btn btn--ghost">📊 Marché réel (sources)</a>
          </div>
        </div>
      </section>

      <blockquote class="quote">
        « ${escapeHtml(m.quote.text)} »
        <div class="quote__author">— ${escapeHtml(m.quote.author)}</div>
      </blockquote>

      <section class="section">
        <h2 class="section__title">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          Table des matières
        </h2>
        <div class="toc-grid">
          <a href="#marche" class="toc-card">
            <span class="toc-card__num">★</span>
            <div>
              <div class="toc-card__title">Marché réel — chiffres &amp; recruteurs</div>
              <div class="toc-card__meta">Apec · RNCP · Job Bank · EURES</div>
            </div>
          </a>
          ${COURSE.modules.map(mod => `
            <a href="#module-${mod.id}" class="toc-card${isModuleCompleted(mod.id) ? ' completed' : ''}">
              <span class="toc-card__num">${mod.id}</span>
              <div>
                <div class="toc-card__title">${escapeHtml(mod.title)}</div>
                <div class="toc-card__meta">${mod.duration} min${isModuleCompleted(mod.id) ? ' · Terminé ✓' : ''}</div>
              </div>
            </a>
          `).join('')}
        </div>
      </section>

      <section class="section">
        <h2 class="section__title">🏅 Badges</h2>
        <div class="badges-grid">
          ${COURSE.badges.map(b => `
            <span class="badge${earnedBadges.includes(b.id) ? ' badge--earned' : ''}">
              <span class="badge__icon">${b.icon}</span>
              ${escapeHtml(b.name)}
            </span>
          `).join('')}
        </div>
      </section>

      <section class="section">
        <h2 class="section__title">✅ Checklist finale</h2>
        <ul class="checklist" id="final-checklist">
          ${COURSE.finalChecklist.map((item, i) => `
            <li>
              <input type="checkbox" id="check-${i}" data-index="${i}"${state.checklistChecked.includes(i) ? ' checked' : ''}>
              <label for="check-${i}">${escapeHtml(item)}</label>
            </li>
          `).join('')}
        </ul>
      </section>
    `;

    bindChecklistEvents();
  }

  function bindChecklistEvents() {
    document.querySelectorAll('#final-checklist input').forEach(cb => {
      cb.addEventListener('change', () => {
        const idx = parseInt(cb.dataset.index, 10);
        if (cb.checked) {
          if (!state.checklistChecked.includes(idx)) state.checklistChecked.push(idx);
        } else {
          state.checklistChecked = state.checklistChecked.filter(i => i !== idx);
        }
        saveState();
      });
    });
  }

  /* ============================================
     RENDU — MODULE
     ============================================ */

  function getModuleIllustration(id) {
    const colors = ['#6B5B95', '#463F3A', '#4a7c59', '#8B7355', '#4a6b8a'];
    const c = colors[(id - 1) % colors.length];
    return `<svg viewBox="0 0 400 200" width="100%" max-width="400" aria-hidden="true">
      <defs><linearGradient id="grad${id}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${c};stop-opacity:0.8"/>
        <stop offset="100%" style="stop-color:#F4F3EE;stop-opacity:0.3"/>
      </linearGradient></defs>
      <rect width="400" height="200" rx="12" fill="url(#grad${id})"/>
      <circle cx="200" cy="80" r="40" fill="none" stroke="#fff" stroke-width="2" opacity="0.6"/>
      <rect x="120" y="130" width="160" height="8" rx="4" fill="#fff" opacity="0.4"/>
      <rect x="140" y="150" width="120" height="6" rx="3" fill="#fff" opacity="0.3"/>
      <text x="200" y="88" text-anchor="middle" fill="#fff" font-size="24" font-weight="bold" opacity="0.9">${id}</text>
    </svg>`;
  }

  function renderSection(section, modId) {
    switch (section.type) {
      case 'text':
        return `<div class="section"><h3 class="section__title">${escapeHtml(section.title)}</h3>${section.content}</div>`;

      case 'cards':
        return `<div class="section"><h3 class="section__title">${escapeHtml(section.title)}</h3>
          <div class="cards-grid">
            ${section.items.map((card, ci) => `
              <div class="card card--interactive" data-card="${modId}-${ci}" tabindex="0" role="button" aria-label="Carte interactive : ${escapeHtml(card.title)}">
                <div class="card__front">
                  <div class="card__icon">${card.icon}</div>
                  <div class="card__title">${escapeHtml(card.title)}</div>
                  <div class="card__text">${escapeHtml(card.text)}</div>
                </div>
                <div class="card__back">
                  <div class="card__title">${escapeHtml(card.title)}</div>
                  <div class="card__text">${escapeHtml(card.back || card.text)}</div>
                </div>
              </div>
            `).join('')}
          </div></div>`;

      case 'timeline':
        return `<div class="section"><h3 class="section__title">${escapeHtml(section.title)}</h3>
          <div class="timeline">
            ${section.items.map(item => `
              <div class="timeline__item">
                <div class="timeline__year">${escapeHtml(item.year)}</div>
                <div class="timeline__text">${escapeHtml(item.text)}</div>
              </div>
            `).join('')}
          </div></div>`;

      case 'infographic':
        return `<div class="section"><h3 class="section__title">${escapeHtml(section.title)}</h3>
          <div class="infographic">
            ${section.items.map(item => `
              <div class="infographic__item">
                <div class="infographic__value">${escapeHtml(item.value)}</div>
                <div class="infographic__label">${escapeHtml(item.label)}</div>
              </div>
            `).join('')}
          </div></div>`;

      case 'accordion':
        return `<div class="section"><h3 class="section__title">${escapeHtml(section.title)}</h3>
          <div class="accordion">
            ${section.items.map((item, ai) => `
              <div class="accordion__item">
                <button class="accordion__trigger" aria-expanded="false" aria-controls="acc-${modId}-${ai}" id="acc-btn-${modId}-${ai}">
                  ${escapeHtml(item.question)}
                  <svg class="accordion__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div class="accordion__panel" id="acc-${modId}-${ai}" aria-hidden="true" role="region" aria-labelledby="acc-btn-${modId}-${ai}">
                  <div class="accordion__content">${escapeHtml(item.answer)}</div>
                </div>
              </div>
            `).join('')}
          </div></div>`;

      case 'skills':
        return `<div class="section"><h3 class="section__title">${escapeHtml(section.title)}</h3>
          <div class="skills-radar">
            ${section.items.map(item => `
              <div class="skill-pillar">
                <div class="skill-pillar__icon">${item.icon}</div>
                <div class="skill-pillar__name">${escapeHtml(item.name)}</div>
                <div class="skill-pillar__desc">${escapeHtml(item.desc)}</div>
              </div>
            `).join('')}
          </div></div>`;

      default:
        return '';
    }
  }

  function renderBoxes(boxes) {
    const typeMap = {
      retenir: 'retenir', conseil: 'conseil', erreur: 'erreur', ia: 'ia', pratique: 'pratique'
    };
    return boxes.map(box => `
      <div class="box box--${typeMap[box.type] || 'retenir'}">
        <div class="box__title">${escapeHtml(box.title)}</div>
        <div>${box.content.includes('<') ? box.content : escapeHtml(box.content)}</div>
      </div>
    `).join('');
  }

  function renderQuiz(mod) {
    const savedScore = state.quizScores[mod.id];
    return `
      <section class="quiz" id="quiz-section">
        <div class="quiz__header">
          <h3 class="section__title" style="margin:0;border:none;padding:0;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            Quiz — ${escapeHtml(mod.title)}
          </h3>
          <span class="quiz__score" id="quiz-score-display">${savedScore !== undefined ? `Score : ${savedScore}/5` : 'Score : —/5'}</span>
        </div>
        ${mod.quiz.map((q, qi) => `
          <div class="quiz__question" data-question="${qi}">
            <div class="quiz__question-num">Question ${qi + 1} / 5</div>
            <div class="quiz__question-text">${escapeHtml(q.question)}</div>
            <ul class="quiz__options" role="list">
              ${q.options.map((opt, oi) => `
                <li class="quiz__option" data-question="${qi}" data-option="${oi}" role="button" tabindex="0">
                  <span>${escapeHtml(opt)}</span>
                </li>
              `).join('')}
            </ul>
            <div class="quiz__explanation" id="explanation-${mod.id}-${qi}">${escapeHtml(q.explanation)}</div>
          </div>
        `).join('')}
        <div class="quiz__progress"><div class="quiz__progress-fill" id="quiz-progress-fill" style="width:0%"></div></div>
      </section>
    `;
  }

  function renderModule(id) {
    const mod = getModule(id);
    if (!mod) return;

    const fav = isFavorite(id);
    const completed = isModuleCompleted(id);

    DOM.content.innerHTML = `
      <div class="module-banner">
        <div class="module-banner__bg" style="background:linear-gradient(135deg, ${mod.bannerColor}, ${mod.bannerColor}88);"></div>
        <div class="module-banner__content">
          <div class="module-banner__num">Module ${mod.id} / ${COURSE.modules.length}</div>
          <h1 class="module-banner__title">${escapeHtml(mod.title)}</h1>
          <div class="module-banner__duration">⏱ ${mod.duration} minutes</div>
        </div>
      </div>

      <div style="display:flex;gap:0.5rem;margin-bottom:1.5rem;flex-wrap:wrap;">
        <button class="btn btn--secondary" id="fav-btn" style="font-size:0.85rem;padding:0.5rem 1rem;">
          ${fav ? '★ Retirer des favoris' : '☆ Ajouter aux favoris'}
        </button>
        <button class="btn btn--secondary" id="complete-btn" style="font-size:0.85rem;padding:0.5rem 1rem;"${completed ? ' disabled' : ''}>
          ${completed ? '✓ Module terminé' : 'Marquer comme terminé'}
        </button>
      </div>

      <div class="illustration">${getModuleIllustration(id)}</div>

      <section class="section">
        <h2 class="section__title">Introduction</h2>
        ${mod.intro}
      </section>

      <section class="section">
        <h2 class="section__title">Objectifs</h2>
        <ul class="objectives-list">
          ${mod.objectives.map(obj => `<li>${escapeHtml(obj)}</li>`).join('')}
        </ul>
      </section>

      ${mod.sections.map(s => renderSection(s, id)).join('')}

      ${renderBoxes(mod.boxes)}

      ${renderQuiz(mod)}

      <section class="section">
        <h2 class="section__title">Résumé</h2>
        ${mod.summary}
      </section>
    `;

    bindModuleEvents(id);
  }

  function bindModuleEvents(modId) {
    // Favoris
    const favBtn = document.getElementById('fav-btn');
    if (favBtn) {
      favBtn.addEventListener('click', () => {
        toggleFavorite(modId);
        renderModule(modId);
        renderSidebar();
      });
    }

    // Marquer terminé
    const completeBtn = document.getElementById('complete-btn');
    if (completeBtn) {
      completeBtn.addEventListener('click', () => {
        markModuleCompleted(modId);
        renderModule(modId);
        renderSidebar();
      });
    }

    // Cartes interactives (flip)
    document.querySelectorAll('.card--interactive').forEach(card => {
      const flip = () => card.classList.toggle('flipped');
      card.addEventListener('click', flip);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
      });
    });

    // Accordéons
    document.querySelectorAll('.accordion__trigger').forEach(btn => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panel = document.getElementById(btn.getAttribute('aria-controls'));
        btn.setAttribute('aria-expanded', !expanded);
        panel.setAttribute('aria-hidden', expanded);
      });
    });

    // Quiz
    bindQuizEvents(modId);
  }

  function bindQuizEvents(modId) {
    const mod = getModule(modId);
    const answered = new Set();
    let score = 0;

    document.querySelectorAll('.quiz__option').forEach(opt => {
      opt.addEventListener('click', () => handleQuizAnswer(opt, mod, answered));
      opt.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleQuizAnswer(opt, mod, answered); }
      });
    });

    function handleQuizAnswer(opt, mod, answered) {
      const qi = parseInt(opt.dataset.question, 10);
      const oi = parseInt(opt.dataset.option, 10);
      if (answered.has(qi)) return;

      answered.add(qi);
      const q = mod.quiz[qi];
      const questionEl = opt.closest('.quiz__question');
      const options = questionEl.querySelectorAll('.quiz__option');

      options.forEach(o => o.classList.add('disabled'));
      if (oi === q.correct) {
        opt.classList.add('correct');
        score++;
      } else {
        opt.classList.add('incorrect');
        options[q.correct].classList.add('correct');
      }

      document.getElementById(`explanation-${modId}-${qi}`).classList.add('visible');

      // Mise à jour score et progression quiz
      const answeredCount = answered.size;
      document.getElementById('quiz-score-display').textContent = `Score : ${score}/${answeredCount}`;
      document.getElementById('quiz-progress-fill').style.width = (answeredCount / mod.quiz.length * 100) + '%';

      if (answeredCount === mod.quiz.length) {
        state.quizScores[modId] = score;
        saveState();
        document.getElementById('quiz-score-display').textContent = `Score final : ${score}/5`;
        if (score >= 3) markModuleCompleted(modId);
        updateProgressUI();
      }
    }
  }

  function renderModuleNav(id) {
    // Remplacé par le pager fixe (updatePager)
  }

  /* ============================================
     PAGER — page par page (Précédent / Suivant)
     ============================================ */

  /** Ordre linéaire des pages du cours */
  function getPageFlow() {
    const pages = [
      { hash: '#home', label: 'Accueil' },
      { hash: '#marche', label: 'Marché réel (sources)' }
    ];
    COURSE.modules.forEach(m => {
      pages.push({ hash: `#module-${m.id}`, label: `Module ${m.id} — ${m.title}` });
    });
    pages.push({ hash: '#certification', label: 'Certification' });
    return pages;
  }

  function getCurrentPageIndex(hash) {
    const flow = getPageFlow();
    const h = hash || '#home';
    const idx = flow.findIndex(p => p.hash === h);
    if (idx < 0) {
      if (h === '#glossary' || h === '#faq' || h === '#resources') return -1;
    }
    return idx;
  }

  function updatePager(hash) {
    const flow = getPageFlow();
    const idx = getCurrentPageIndex(hash);
    const labelEl = document.getElementById('pager-label');
    const countEl = document.getElementById('pager-count');
    const btnPrev = document.getElementById('btn-prev-page');
    const btnNext = document.getElementById('btn-next-page');

    if (!btnPrev || !btnNext) return;

    if (idx < 0) {
      // Page bonus (glossaire, FAQ, ressources)
      labelEl.textContent = hash === '#glossary' ? 'Glossaire'
        : hash === '#faq' ? 'FAQ'
        : hash === '#resources' ? 'Ressources' : 'Page';
      countEl.textContent = '—';
      btnPrev.disabled = false;
      btnNext.disabled = false;
      btnPrev.onclick = () => navigate('#home');
      btnNext.onclick = () => navigate('#marche');
      return;
    }

    const page = flow[idx];
    labelEl.textContent = page.label;
    countEl.textContent = `${idx + 1} / ${flow.length}`;

    btnPrev.disabled = idx === 0;
    btnNext.disabled = idx === flow.length - 1;

    btnPrev.onclick = () => {
      if (idx > 0) navigate(flow[idx - 1].hash);
    };
    btnNext.onclick = () => {
      if (idx < flow.length - 1) navigate(flow[idx + 1].hash);
    };
  }

  function goPrevPage() {
    document.getElementById('btn-prev-page')?.click();
  }

  function goNextPage() {
    document.getElementById('btn-next-page')?.click();
  }

  /* ============================================
     RENDU — PAGES BONUS
     ============================================ */

  function renderGlossary() {
    DOM.content.innerHTML = `
      <section class="section">
        <h1 class="section__title">📖 Glossaire</h1>
        <p>Définitions des termes clés utilisés dans ce cours.</p>
        <dl class="glossary-grid">
          ${COURSE.glossary.map(g => `
            <div class="glossary-term">
              <dt>${escapeHtml(g.term)}</dt>
              <dd>${escapeHtml(g.definition)}</dd>
            </div>
          `).join('')}
        </dl>
      </section>
    `;
  }

  function renderFAQ() {
    DOM.content.innerHTML = `
      <section class="section">
        <h1 class="section__title">❓ FAQ</h1>
        <div class="accordion faq-list">
          ${COURSE.faq.map((item, i) => `
            <div class="accordion__item">
              <button class="accordion__trigger" aria-expanded="false" aria-controls="faq-${i}" id="faq-btn-${i}">
                ${escapeHtml(item.question)}
                <svg class="accordion__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div class="accordion__panel" id="faq-${i}" aria-hidden="true" role="region" aria-labelledby="faq-btn-${i}">
                <div class="accordion__content">${escapeHtml(item.answer)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
    bindAccordionEvents();
  }

  function renderResources() {
    const list = (typeof MARKET !== 'undefined' && MARKET.resources) ? MARKET.resources : COURSE.resources;
    DOM.content.innerHTML = `
      <section class="section">
        <h1 class="section__title">🔗 Ressources vérifiées</h1>
        <p class="box box--conseil">Liens officiels et plateformes réelles (FR / EU / CA). Mis à jour : ${typeof MARKET !== 'undefined' ? MARKET.meta.updated : '—'}.</p>
        <ul class="resources-list">
          ${list.map(r => `
            <li>
              <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.title)}</a>
              <div style="color:var(--text-secondary);font-size:0.85rem;margin-top:0.2rem;">
                ${escapeHtml(r.region || '')} · ${escapeHtml(r.type || r.description || '')}
              </div>
            </li>
          `).join('')}
        </ul>
        <p style="margin-top:1.5rem;"><a href="#marche" class="btn btn--primary">Voir le marché réel &amp; la roadmap →</a></p>
      </section>
    `;
  }

  /** Page Marché réel — chiffres, recruteurs, roadmap sourcés */
  function renderMarche() {
    if (typeof MARKET === 'undefined') {
      DOM.content.innerHTML = '<p>Données marché indisponibles.</p>';
      return;
    }
    const c = MARKET.certification;
    DOM.content.innerHTML = `
      <section class="section">
        <h1 class="section__title">📊 Marché réel — sources vérifiables</h1>
        <div class="box box--ia">
          <div class="box__title">À propos de ces données</div>
          <p>${escapeHtml(MARKET.meta.disclaimer)}</p>
          <p style="margin-top:0.5rem;font-size:0.85rem;">Collecte : ${escapeHtml(MARKET.meta.updated)}</p>
        </div>

        <h2 class="section__title">Titre CDA officiel</h2>
        <div class="card" style="margin-bottom:1.25rem;">
          <div class="card__title">${escapeHtml(c.title)}</div>
          <p class="card__text"><strong>${escapeHtml(c.code)}</strong> — ${escapeHtml(c.level)}</p>
          <p class="card__text">Certificateur : ${escapeHtml(c.certificateur)} · Valide jusqu’au ${escapeHtml(c.validUntil)}</p>
          <p style="margin-top:0.75rem;"><a href="${escapeHtml(c.url)}" target="_blank" rel="noopener">Fiche France Compétences →</a></p>
        </div>
        <div class="cards-grid">
          ${c.blocks.map(b => `
            <div class="card">
              <div class="card__title">${escapeHtml(b.id)} — ${escapeHtml(b.title)}</div>
              <div class="card__text">${escapeHtml(b.focus)}</div>
            </div>
          `).join('')}
        </div>

        <h2 class="section__title">France — chiffres Apec 2026</h2>
        <div class="infographic">
          ${MARKET.france.figures.map(f => `
            <div class="infographic__item">
              <div class="infographic__value" style="font-size:1.15rem;">${escapeHtml(f.value)}</div>
              <div class="infographic__label">${escapeHtml(f.label)}</div>
            </div>
          `).join('')}
        </div>
        ${MARKET.france.figures.map(f => `
          <div class="box box--retenir">
            <div class="box__title">${escapeHtml(f.value)}</div>
            <p><strong>${escapeHtml(f.label)}</strong> — ${escapeHtml(f.detail)}</p>
            <p style="font-size:0.8rem;margin-top:0.35rem;">Source : <a href="${escapeHtml(f.url)}" target="_blank" rel="noopener">${escapeHtml(f.source)}</a></p>
          </div>
        `).join('')}
        <div class="box box--pratique">
          <div class="box__title">Salaires (indicatif)</div>
          <p>${escapeHtml(MARKET.france.salariesNote)}</p>
        </div>

        <h2 class="section__title">Europe</h2>
        ${MARKET.europe.figures.map(f => `
          <div class="box box--conseil">
            <div class="box__title">${escapeHtml(f.value)}</div>
            <p>${escapeHtml(f.label)} — ${escapeHtml(f.detail)}</p>
            <p style="font-size:0.8rem;"><a href="${escapeHtml(f.url)}" target="_blank" rel="noopener">${escapeHtml(f.source)}</a></p>
          </div>
        `).join('')}
        <div class="cards-grid">
          ${MARKET.europe.hubs.map(h => `
            <div class="card">
              <div class="card__title">${escapeHtml(h.city)}</div>
              <div class="card__text">${escapeHtml(h.note)}</div>
            </div>
          `).join('')}
        </div>

        <h2 class="section__title">Canada</h2>
        ${MARKET.canada.figures.map(f => `
          <div class="box box--retenir">
            <div class="box__title">${escapeHtml(f.value)}</div>
            <p><strong>${escapeHtml(f.label)}</strong> — ${escapeHtml(f.detail)}</p>
            <p style="font-size:0.8rem;"><a href="${escapeHtml(f.url)}" target="_blank" rel="noopener">${escapeHtml(f.source)}</a></p>
          </div>
        `).join('')}
        <div class="box box--erreur">
          <div class="box__title">Honnêteté sur le Canada</div>
          <p>${escapeHtml(MARKET.canada.note)}</p>
          <p style="margin-top:0.5rem;">Compétences souvent citées : ${MARKET.canada.skillsInDemand.map(escapeHtml).join(', ')}</p>
        </div>

        <h2 class="section__title">Recruteurs &amp; plateformes réels</h2>
        <h3 style="margin:1rem 0 0.5rem;font-size:1rem;">France — job boards</h3>
        <div class="cards-grid">
          ${MARKET.recruiters.france.map(r => `
            <div class="card">
              <div class="card__title"><a href="${escapeHtml(r.url)}" target="_blank" rel="noopener">${escapeHtml(r.name)}</a></div>
              <div class="card__text">${escapeHtml(r.type)} — ${escapeHtml(r.note)}</div>
            </div>
          `).join('')}
        </div>
        <h3 style="margin:1.25rem 0 0.5rem;font-size:1rem;">Grandes ESN (exemples)</h3>
        <div class="cards-grid">
          ${MARKET.recruiters.esn.map(r => `
            <div class="card">
              <div class="card__title"><a href="${escapeHtml(r.url)}" target="_blank" rel="noopener">${escapeHtml(r.name)}</a></div>
              <div class="card__text">${escapeHtml(r.note)}</div>
            </div>
          `).join('')}
        </div>
        <h3 style="margin:1.25rem 0 0.5rem;font-size:1rem;">Europe</h3>
        <div class="cards-grid">
          ${MARKET.recruiters.europe.map(r => `
            <div class="card">
              <div class="card__title"><a href="${escapeHtml(r.url)}" target="_blank" rel="noopener">${escapeHtml(r.name)}</a></div>
              <div class="card__text">${escapeHtml(r.note)}</div>
            </div>
          `).join('')}
        </div>
        <h3 style="margin:1.25rem 0 0.5rem;font-size:1rem;">Canada</h3>
        <div class="cards-grid">
          ${MARKET.recruiters.canada.map(r => `
            <div class="card">
              <div class="card__title"><a href="${escapeHtml(r.url)}" target="_blank" rel="noopener">${escapeHtml(r.name)}</a></div>
              <div class="card__text">${escapeHtml(r.note)}</div>
            </div>
          `).join('')}
        </div>

        <h2 class="section__title">Roadmap réelle (RNCP + marché)</h2>
        <div class="timeline" style="padding-left:2rem;">
          ${MARKET.roadmap.map(phase => `
            <div class="timeline__item">
              <div class="timeline__year">${escapeHtml(phase.phase)}</div>
              <strong>${escapeHtml(phase.title)}</strong>
              <ul style="margin-top:0.4rem;padding-left:1.1rem;color:var(--text-secondary);font-size:0.9rem;">
                ${phase.items.map(i => `<li>${escapeHtml(i)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderCertification() {
    const allDone = state.completedModules.length === 16;
    const earnedBadges = getEarnedBadges();

    DOM.content.innerHTML = `
      <section class="section">
        ${allDone ? `
          <div class="certification">
            <div style="font-size:3rem;margin-bottom:1rem;">🏆</div>
            <h1 class="certification__title">${escapeHtml(COURSE.certification.title)}</h1>
            <p class="certification__text">${escapeHtml(COURSE.certification.description)}</p>
            <p style="opacity:0.8;font-size:0.9rem;">Date : ${new Date().toLocaleDateString('fr-FR')}</p>
            <button class="btn btn--ghost" onclick="window.print()" style="margin-top:1rem;">Imprimer le certificat</button>
          </div>
        ` : `
          <div class="box box--conseil">
            <div class="box__title">Certification verrouillée</div>
            <p>Complétez les 16 modules pour débloquer votre certificat. Progression actuelle : ${getProgressPercent()}% (${state.completedModules.length}/16 modules).</p>
            <a href="#module-${state.completedModules.length + 1 || 1}" class="btn btn--primary" style="margin-top:1rem;display:inline-flex;">Continuer le cours →</a>
          </div>
        `}

        <h2 class="section__title" style="margin-top:2rem;">Vos badges</h2>
        <div class="badges-grid">
          ${COURSE.badges.map(b => `
            <span class="badge${earnedBadges.includes(b.id) ? ' badge--earned' : ''}">
              <span class="badge__icon">${b.icon}</span>
              ${escapeHtml(b.name)} — <small>${escapeHtml(b.description)}</small>
            </span>
          `).join('')}
        </div>
      </section>
    `;
  }

  function bindAccordionEvents() {
    document.querySelectorAll('.accordion__trigger').forEach(btn => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panel = document.getElementById(btn.getAttribute('aria-controls'));
        btn.setAttribute('aria-expanded', !expanded);
        panel.setAttribute('aria-hidden', expanded);
      });
    });
  }

  /* ============================================
     RECHERCHE
     ============================================ */

  function handleSearch(query) {
    const results = DOM.searchResults;
    if (!query || query.length < 2) {
      results.hidden = true;
      return;
    }

    const q = query.toLowerCase();
    const matches = [];

    COURSE.modules.forEach(mod => {
      const searchable = [mod.title, mod.intro, ...mod.objectives, mod.summary].join(' ').toLowerCase();
      if (searchable.includes(q) || mod.title.toLowerCase().includes(q)) {
        matches.push({ type: 'module', id: mod.id, title: mod.title, excerpt: mod.title });
      }
      mod.sections.forEach(s => {
        const text = JSON.stringify(s).toLowerCase();
        if (text.includes(q)) {
          matches.push({ type: 'section', id: mod.id, title: mod.title, excerpt: s.title || mod.title });
        }
      });
    });

    // Glossaire
    COURSE.glossary.forEach(g => {
      if (g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q)) {
        matches.push({ type: 'glossary', title: g.term, excerpt: g.definition.substring(0, 80) + '…' });
      }
    });

    if (matches.length === 0) {
      results.innerHTML = '<div class="search-result-item">Aucun résultat</div>';
    } else {
      results.innerHTML = matches.slice(0, 8).map(m => {
        const href = m.type === 'glossary' ? '#glossary' : `#module-${m.id}`;
        return `<a href="${href}" class="search-result-item" role="option">
          <strong>${escapeHtml(m.title)}</strong>
          <div class="search-result-item__module">${escapeHtml(m.excerpt)}</div>
        </a>`;
      }).join('');
    }
    results.hidden = false;
  }

  /* ============================================
     SIDEBAR MOBILE
     ============================================ */

  function openSidebar() {
    DOM.sidebar.classList.add('open');
    DOM.sidebarOverlay.hidden = false;
    DOM.sidebarToggle.setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    DOM.sidebar.classList.remove('open');
    DOM.sidebarOverlay.hidden = true;
    DOM.sidebarToggle.setAttribute('aria-expanded', 'false');
  }

  /* ============================================
     INITIALISATION
     ============================================ */

  function cacheDOM() {
    DOM.content = document.getElementById('content');
    DOM.breadcrumb = document.getElementById('breadcrumb');
    DOM.sidebarNav = document.getElementById('sidebar-nav');
    DOM.moduleNav = document.getElementById('module-nav'); // legacy, peut être null
    DOM.progressFill = document.getElementById('global-progress-fill');
    DOM.progressBar = document.querySelector('.progress-bar');
    DOM.statProgress = document.getElementById('stat-progress');
    DOM.statRemaining = document.getElementById('stat-remaining');
    DOM.statBadges = document.getElementById('stat-badges');
    DOM.sidebar = document.getElementById('sidebar');
    DOM.sidebarOverlay = document.getElementById('sidebar-overlay');
    DOM.sidebarToggle = document.getElementById('sidebar-toggle');
    DOM.moduleFilter = document.getElementById('module-filter');
    DOM.searchInput = document.getElementById('search-input');
    DOM.searchResults = document.getElementById('search-results');
    DOM.backToTop = document.getElementById('back-to-top');
  }

  function bindGlobalEvents() {
    window.addEventListener('hashchange', handleRoute);

    DOM.sidebarToggle.addEventListener('click', () => {
      DOM.sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
    });
    DOM.sidebarOverlay.addEventListener('click', closeSidebar);

    DOM.moduleFilter.addEventListener('change', renderSidebar);

    DOM.searchInput.addEventListener('input', e => handleSearch(e.target.value));
    DOM.searchInput.addEventListener('blur', () => {
      setTimeout(() => { DOM.searchResults.hidden = true; }, 200);
    });

    document.getElementById('dark-mode-btn').addEventListener('click', toggleDarkMode);
    document.getElementById('reading-mode-btn').addEventListener('click', toggleReadingMode);
    document.getElementById('print-btn').addEventListener('click', () => window.print());

    DOM.sidebarNav.addEventListener('click', e => {
      if (e.target.closest('a') && window.innerWidth <= 900) closeSidebar();
    });

    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        DOM.backToTop.hidden = false;
        DOM.backToTop.classList.add('visible');
      } else {
        DOM.backToTop.classList.remove('visible');
        DOM.backToTop.hidden = true;
      }
    });
    DOM.backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Clavier : page par page
    document.addEventListener('keydown', e => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'Escape') {
        closeSidebar();
        DOM.searchResults.hidden = true;
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNextPage();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrevPage();
      }
    });
  }

  function init() {
    cacheDOM();
    loadState();
    bindGlobalEvents();
    handleRoute();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
