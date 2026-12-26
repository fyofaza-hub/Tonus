(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* -------------------------------------------------
     1. Sticky Header Surface Separation on Scroll
     ------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 28);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* -------------------------------------------------
     2. Subtle Hero Photo Parallax (rAF)
     ------------------------------------------------- */
  const heroImg = document.getElementById('heroParallaxImg');
  let parallaxTicking = false;

  const updateParallax = () => {
    parallaxTicking = false;
    if (!heroImg || prefersReducedMotion.matches) return;
    const scrollY = window.scrollY;
    const viewportH = window.innerHeight || 800;
    if (scrollY > viewportH * 1.2) return;
    const offset = Math.min(scrollY * 0.14, 72);
    heroImg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (prefersReducedMotion.matches || parallaxTicking) return;
      parallaxTicking = true;
      window.requestAnimationFrame(updateParallax);
    },
    { passive: true }
  );

  /* -------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const setDrawerOpen = (isOpen) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    mobileDrawer.hidden = !isOpen;
    document.body.classList.toggle('no-scroll', isOpen);
    if (isOpen && header) {
      header.classList.add('is-scrolled');
    } else {
      updateHeaderState();
    }
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  /* -------------------------------------------------
     4. Gentle Scroll Reveal (Progressive Enhancement)
     ------------------------------------------------- */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReducedMotion.matches && 'IntersectionObserver' in window && revealEls.length > 0) {
    document.documentElement.classList.add('js-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* -------------------------------------------------
     5. Lightbox for Gallery & Photo Previews
     ------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  const galleryTriggers = Array.from(document.querySelectorAll('[data-gallery-index]'));
  const galleryItems = galleryTriggers.map((btn) => ({
    src: btn.getAttribute('data-lightbox-src') || '',
    caption: btn.getAttribute('data-lightbox-caption') || '',
    alt: btn.querySelector('img')?.getAttribute('alt') || ''
  }));

  let activeList = galleryItems;
  let activeIndex = 0;
  let lastTrigger = null;

  const renderLightbox = () => {
    if (!lightboxImg || !lightboxCaption || !lightboxCounter) return;
    const item = activeList[activeIndex];
    if (!item) return;

    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt || item.caption;
    lightboxCaption.textContent = item.caption;

    const showNav = activeList.length > 1;
    lightboxCounter.textContent = showNav ? `${activeIndex + 1} / ${activeList.length}` : '';
    if (lightboxPrev) lightboxPrev.hidden = !showNav;
    if (lightboxNext) lightboxNext.hidden = !showNav;
  };

  const openLightbox = (list, index, triggerEl) => {
    if (!lightbox) return;
    activeList = list;
    activeIndex = index;
    lastTrigger = triggerEl || null;
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    if (lightboxClose) lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  const stepLightbox = (delta) => {
    if (activeList.length <= 1) return;
    activeIndex = (activeIndex + delta + activeList.length) % activeList.length;
    renderLightbox();
  };

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-lightbox-src') || '';
      const caption = btn.getAttribute('data-lightbox-caption') || '';
      const alt = btn.querySelector('img')?.getAttribute('alt') || '';
      const galleryIndexAttr = btn.getAttribute('data-gallery-index');

      if (galleryIndexAttr !== null) {
        const idx = Number.parseInt(galleryIndexAttr, 10);
        openLightbox(galleryItems, Number.isNaN(idx) ? 0 : idx, btn);
        return;
      }

      const matchingIndex = galleryItems.findIndex((item) => item.src === src);
      if (matchingIndex !== -1) {
        openLightbox(galleryItems, matchingIndex, btn);
      } else {
        openLightbox([{ src, caption, alt }], 0, btn);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (mobileDrawer && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }
    } else if (lightbox && !lightbox.hidden) {
      if (event.key === 'ArrowLeft') stepLightbox(-1);
      if (event.key === 'ArrowRight') stepLightbox(1);
    }
  });

  /* Touch swipe inside Lightbox */
  let touchStartX = 0;
  if (lightbox) {
    lightbox.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      },
      { passive: true }
    );

    lightbox.addEventListener(
      'touchend',
      (e) => {
        if (e.changedTouches.length !== 1) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 48) {
          stepLightbox(deltaX > 0 ? -1 : 1);
        }
      },
      { passive: true }
    );
  }
})();
