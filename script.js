/* ==========================================================================
   CSA30203 Individual E-Portfolio: Interactive Logic
   Wan Khairul Hakim bin Wan Kaswadi (KIM)
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Scroll Progress Bar Fallback
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar && !CSS.supports('animation-timeline', 'scroll()')) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     2. Sticky Navbar Shadow, Mobile Drawer & Active Link Scroll-Spy
     ------------------------------------------------------------------------ */
  const navbar = document.querySelector('.navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinksEl = document.getElementById('navLinks');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const handleScroll = () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 18);
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (menuToggle && navLinksEl) {
    const setOpen = (open) => {
      navLinksEl.classList.toggle('open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };

    menuToggle.addEventListener('click', () => {
      setOpen(!navLinksEl.classList.contains('open'));
    });

    navAnchors.forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navLinksEl.classList.contains('open')) {
        setOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && navLinksEl.classList.contains('open')) {
        setOpen(false);
      }
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const spy = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (!visible[0]?.target?.id) return;
        const activeId = visible[0].target.id;
        navAnchors.forEach((a) => {
          const isMatch = a.getAttribute('href') === `#${activeId}`;
          a.classList.toggle('active', isMatch);
          if (isMatch) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0.05, 0.2, 0.45] }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Staggered Scroll Reveals
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal, .reveal-right'));
  if (revealEls.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));

      // Ensure anchor jumps reveal target section immediately
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', () => {
          const id = anchor.getAttribute('href').slice(1);
          const section = id ? document.getElementById(id)?.closest('section') : null;
          if (section) {
            section.querySelectorAll('.reveal, .reveal-right').forEach((el) => {
              el.classList.add('is-visible');
              revealObserver.unobserve(el);
            });
          }
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Inline Citation Jump & Highlight
     ------------------------------------------------------------------------ */
  let highlightTimer = null;
  document.querySelectorAll('a.cite-link[href^="#ref-"]').forEach((link) => {
    link.addEventListener('click', () => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;

      document.querySelectorAll('.ref-item.is-highlighted').forEach((el) => {
        el.classList.remove('is-highlighted');
      });
      window.clearTimeout(highlightTimer);
      target.classList.add('is-highlighted');
      highlightTimer = window.setTimeout(() => {
        target.classList.remove('is-highlighted');
      }, 2600);
    });
  });

  /* ------------------------------------------------------------------------
     5. Evidence Lightbox Modal (<dialog closedby="any"> + Prev/Next)
     ------------------------------------------------------------------------ */
  const dialog = document.getElementById('evidenceDialog');
  const modalTitle = document.getElementById('modalTitle');
  const modalCounter = document.getElementById('modalCounter');
  const modalImg = document.getElementById('modalImg');
  const modalCaption = document.getElementById('modalCaption');
  const modalPdfLink = document.getElementById('modalPdfLink');
  const prevBtn = document.getElementById('modalPrev');
  const nextBtn = document.getElementById('modalNext');
  const cards = Array.from(document.querySelectorAll('.evidence-card'));

  let activeIndex = 0;

  const renderModal = (index) => {
    if (!cards.length || !dialog) return;
    activeIndex = (index + cards.length) % cards.length;
    const card = cards[activeIndex];
    const img = card.querySelector('.evidence-thumb img');
    const title = card.dataset.title || card.querySelector('h3')?.textContent || 'Evidence';
    const caption = card.dataset.caption || '';
    const pdf = card.dataset.pdf || '';

    if (modalTitle) modalTitle.textContent = title;
    if (modalCounter) modalCounter.textContent = `${activeIndex + 1} / ${cards.length}`;
    if (modalCaption) modalCaption.textContent = caption;

    if (modalImg && img) {
      modalImg.src = img.currentSrc || img.src;
      modalImg.alt = img.alt || title;
    }

    if (modalPdfLink) {
      if (pdf) {
        modalPdfLink.href = pdf;
        modalPdfLink.hidden = false;
      } else {
        modalPdfLink.hidden = true;
        modalPdfLink.removeAttribute('href');
      }
    }
  };

  if (dialog && cards.length > 0) {
    // Fallback for browsers without native dialog closedby="any" (e.g., Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!inside) dialog.close();
      });
    }

    cards.forEach((card, index) => {
      card.querySelectorAll('[data-open-modal]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
          renderModal(index);
          dialog.showModal();
        });
      });

      const thumb = card.querySelector('.evidence-thumb');
      if (thumb) {
        thumb.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            renderModal(index);
            dialog.showModal();
          }
        });
      }
    });

    if (prevBtn) prevBtn.addEventListener('click', () => renderModal(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderModal(activeIndex + 1));

    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') renderModal(activeIndex - 1);
      if (event.key === 'ArrowRight') renderModal(activeIndex + 1);
    });
  }
})();
