import { closeProjectModal, hasMultipleSlides, isModalOpen, moveSlide } from './modal.js';

function bindModalCloseEvents() {
  const modal = document.getElementById('project-modal');
  const closeButton = document.getElementById('modal-close');

  if (closeButton) {
    closeButton.addEventListener('click', closeProjectModal);
  }

  if (modal) {
    modal.addEventListener('click', (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.dataset.closeModal === 'true') {
        closeProjectModal();
      }
    });
  }
}

function bindKeyboardEvents() {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeProjectModal();
      return;
    }

    if (!isModalOpen() || !hasMultipleSlides()) return;

    if (event.key === 'ArrowLeft') {
      moveSlide(-1);
    }

    if (event.key === 'ArrowRight') {
      moveSlide(1);
    }
  });
}

function bindMobileMenuEvents() {
  const menuButton = document.getElementById('menu-btn');
  const siteNav = document.getElementById('site-nav');

  if (!menuButton || !siteNav) return;

  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    siteNav.classList.toggle('open');
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
    });
  });
}

function bindBackToTop() {
  const button = document.getElementById('back-to-top');
  if (!button) return;

  const SHOW_AFTER = 480;
  let ticking = false;

  const update = () => {
    button.classList.toggle('visible', window.scrollY > SHOW_AFTER);
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );

  button.addEventListener('click', () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  update();
}

export function attachGlobalEvents() {
  bindModalCloseEvents();
  bindKeyboardEvents();
  bindMobileMenuEvents();
  bindBackToTop();
}
