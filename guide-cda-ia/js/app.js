/**
 * CDA × IA — Guide interactif
 * Style slide · barre de progression · sommaire · animations
 */
(function () {
  'use strict';

  const CIRCUMFERENCE = 2 * Math.PI * 20; // r=20 → ~125.66

  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  let current = 0;
  let isAnimating = false;

  const progressFill = document.getElementById('progress-fill');
  const progressRail = document.getElementById('progress-rail');
  const progressSteps = document.getElementById('progress-steps');
  const progressPercent = document.getElementById('progress-percent');
  const progressRing = document.getElementById('progress-ring');
  const navRingNum = document.getElementById('nav-ring-num');
  const counter = document.getElementById('slide-counter');
  const slideTitle = document.getElementById('slide-title');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnToc = document.getElementById('btn-toc');
  const btnTocClose = document.getElementById('btn-toc-close');
  const btnHome = document.getElementById('btn-home');
  const tocPanel = document.getElementById('toc-panel');
  const tocBackdrop = document.getElementById('toc-backdrop');
  const tocNav = document.getElementById('toc-nav');
  const dotsContainer = document.getElementById('nav-dots');

  /* --- Construction UI --- */
  function buildToc() {
    tocNav.innerHTML = slides.map((slide, i) => {
      const title = slide.dataset.title || `Slide ${i + 1}`;
      return `<button class="toc__link" type="button" data-index="${i}">
        <span class="toc__num">${String(i + 1).padStart(2, '0')}</span>
        <span>${title}</span>
      </button>`;
    }).join('');

    tocNav.querySelectorAll('.toc__link').forEach(btn => {
      btn.addEventListener('click', () => {
        goTo(Number(btn.dataset.index));
        closeToc();
      });
    });
  }

  function buildDots() {
    dotsContainer.innerHTML = slides.map((_, i) =>
      `<button class="nav__dot" type="button" role="tab"
        aria-label="Aller à la slide ${i + 1}" data-index="${i}"></button>`
    ).join('');

    dotsContainer.querySelectorAll('.nav__dot').forEach(dot => {
      dot.addEventListener('click', () => goTo(Number(dot.dataset.index)));
    });
  }

  function buildProgressSteps() {
    progressSteps.innerHTML = slides.map((_, i) =>
      `<span class="progress-rail__step" data-index="${i}"></span>`
    ).join('');
  }

  /* --- Navigation --- */
  function goTo(index) {
    if (index < 0 || index >= total || index === current || isAnimating) return;

    isAnimating = true;
    const prevSlide = slides[current];
    const nextSlide = slides[index];
    const goingForward = index > current;

    // Reset animations on next slide so they replay
    resetSlideAnimations(nextSlide);

    prevSlide.classList.remove('is-active', 'is-enter-back');
    prevSlide.classList.add(goingForward ? 'is-exit' : 'is-exit-back');

    if (!goingForward) {
      nextSlide.classList.add('is-enter-back');
    }

    // Force reflow then activate
    void nextSlide.offsetWidth;
    nextSlide.classList.add('is-active');
    nextSlide.classList.remove('is-enter-back');

    current = index;
    updateUI();

    window.setTimeout(() => {
      prevSlide.classList.remove('is-exit', 'is-exit-back');
      isAnimating = false;
      nextSlide.querySelector('.slide__inner')?.scrollTo({ top: 0 });
    }, 560);
  }

  /** Relance les reveals / cascades à chaque entrée de slide */
  function resetSlideAnimations(slide) {
    const animated = slide.querySelectorAll('.reveal, .myth-grid > *, .market-grid > *, .tools-grid > *, .hex-grid > *, .law-grid > *, .error-list > *, .qualities > *, .project-stack > *, .skill-pills > *, .timeline > *, .hero-stats > *');
    animated.forEach(el => {
      el.style.animation = 'none';
      el.style.transition = 'none';
    });
    void slide.offsetWidth;
    animated.forEach(el => {
      el.style.animation = '';
      el.style.transition = '';
    });
  }

  function flash(el) {
    if (!el) return;
    el.classList.remove('is-updating');
    void el.offsetWidth;
    el.classList.add('is-updating');
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function updateUI() {
    const percent = Math.round(((current + 1) / total) * 100);

    // Barre haute
    progressFill.style.width = percent + '%';
    progressRail.setAttribute('aria-valuenow', percent);

    // Segments déjà parcourus
    progressSteps.querySelectorAll('.progress-rail__step').forEach((step, i) => {
      step.classList.toggle('is-done', i < current);
    });

    // Topbar
    progressPercent.textContent = percent + '%';
    counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    slideTitle.textContent = slides[current].dataset.title || `Slide ${current + 1}`;
    flash(progressPercent);
    flash(counter);
    flash(slideTitle);

    // Anneau circulaire (bas)
    const offset = CIRCUMFERENCE - (CIRCUMFERENCE * (current + 1)) / total;
    progressRing.style.strokeDashoffset = String(offset);
    navRingNum.textContent = String(current + 1);
    flash(navRingNum);

    // Boutons
    btnPrev.disabled = current === 0;
    const isLast = current === total - 1;
    btnNext.disabled = isLast;
    btnNext.innerHTML = isLast
      ? '<span class="nav__btn-label">Fin</span>'
      : '<span class="nav__btn-label">Suivant</span> <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

    // Dots
    dotsContainer.querySelectorAll('.nav__dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      dot.classList.toggle('is-done', i < current);
      dot.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });

    // Sommaire
    tocNav.querySelectorAll('.toc__link').forEach((link, i) => {
      link.classList.toggle('is-current', i === current);
    });

    history.replaceState(null, '', `#slide-${current + 1}`);
  }

  /* --- Sommaire --- */
  function openToc() {
    tocPanel.hidden = false;
    tocBackdrop.hidden = false;
    requestAnimationFrame(() => tocPanel.classList.add('is-open'));
    btnToc.setAttribute('aria-expanded', 'true');
  }

  function closeToc() {
    tocPanel.classList.remove('is-open');
    btnToc.setAttribute('aria-expanded', 'false');
    window.setTimeout(() => {
      tocPanel.hidden = true;
      tocBackdrop.hidden = true;
    }, 350);
  }

  /* --- Events --- */
  function bindEvents() {
    btnNext.addEventListener('click', next);
    btnPrev.addEventListener('click', prev);
    btnHome.addEventListener('click', () => goTo(0));
    btnToc.addEventListener('click', () => {
      tocPanel.classList.contains('is-open') ? closeToc() : openToc();
    });
    btnTocClose.addEventListener('click', closeToc);
    tocBackdrop.addEventListener('click', closeToc);

    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo(total - 1);
      } else if (e.key === 'Escape') {
        closeToc();
      }
    });

    let wheelLock = false;
    document.addEventListener('wheel', (e) => {
      if (wheelLock || tocPanel.classList.contains('is-open')) return;
      const activeInner = slides[current].querySelector('.slide__inner');
      if (activeInner && activeInner.scrollHeight > activeInner.clientHeight + 8) {
        const atTop = activeInner.scrollTop <= 0;
        const atBottom = activeInner.scrollTop + activeInner.clientHeight >= activeInner.scrollHeight - 4;
        if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
      }
      if (Math.abs(e.deltaY) < 30) return;
      wheelLock = true;
      e.deltaY > 0 ? next() : prev();
      window.setTimeout(() => { wheelLock = false; }, 700);
    }, { passive: true });

    let touchStartY = 0;
    document.addEventListener('touchstart', (e) => {
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
      const diff = touchStartY - e.changedTouches[0].screenY;
      if (Math.abs(diff) < 60) return;
      diff > 0 ? next() : prev();
    }, { passive: true });
  }

  function initFromHash() {
    const match = location.hash.match(/slide-(\d+)/);
    if (match) {
      const idx = Number(match[1]) - 1;
      if (idx >= 0 && idx < total) {
        slides[0].classList.remove('is-active');
        slides[idx].classList.add('is-active');
        current = idx;
      }
    }
  }

  function init() {
    if (progressRing) {
      progressRing.style.strokeDasharray = String(CIRCUMFERENCE);
    }
    buildToc();
    buildDots();
    buildProgressSteps();
    initFromHash();
    updateUI();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
