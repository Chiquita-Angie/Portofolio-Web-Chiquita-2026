/* =========================================================
   Chiquita Angie — Portfolio
   Vanilla JS: nav behaviour, scroll reveal, collaborative
   cursor, marquee-safe motion, gpa bar, contact form.
   ========================================================= */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer:fine)').matches;

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky nav shadow ---------- */
  const topNav = document.getElementById('topNav');
  const onScrollNav = () => {
    if (!topNav) return;
    topNav.classList.toggle('is-scrolled', window.scrollY > 4);
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const mobileOverlay = document.getElementById('mobileOverlay');

  const closeMobileNav = () => {
    navToggle?.setAttribute('aria-expanded', 'false');
    mobileOverlay?.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  navToggle?.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    mobileOverlay?.classList.toggle('is-open', !isOpen);
    document.body.style.overflow = !isOpen ? 'hidden' : '';
  });

  mobileOverlay?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMobileNav));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) closeMobileNav();
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- GPA bar fill on view ---------- */
  const gpaFill = document.querySelector('.gpa-bar-fill');
  if (gpaFill) {
    if ('IntersectionObserver' in window) {
      const gpaIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-filled');
              gpaIo.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      gpaIo.observe(gpaFill);
    } else {
      gpaFill.classList.add('is-filled');
    }
  }

  /* ---------- Back to top ---------- */
  const backToTop = document.getElementById('backToTop');
  const onScrollTop = () => backToTop?.classList.toggle('is-visible', window.scrollY > 700);
  onScrollTop();
  window.addEventListener('scroll', onScrollTop, { passive: true });
  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll('main .section[id]');
  const navLinkMap = new Map();
  document.querySelectorAll('.nav-links a, .mobile-overlay nav a').forEach((a) => {
    const id = a.getAttribute('href')?.replace('#', '');
    if (!id) return;
    if (!navLinkMap.has(id)) navLinkMap.set(id, []);
    navLinkMap.get(id).push(a);
  });

  if ('IntersectionObserver' in window && sections.length) {
    const navIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const links = navLinkMap.get(entry.target.id);
          if (!links) return;
          links.forEach((a) => a.classList.toggle('is-active', entry.isIntersecting));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    sections.forEach((s) => navIo.observe(s));
  }

  /* ---------- Collaborative cursor (Figma-style multiplayer tag) ---------- */
  const cursorTag = document.getElementById('cursorTag');

  const cursorColors = {
    magenta: getCss('--color-accent-magenta'),
    navy: getCss('--color-block-navy'),
  };

  function getCss(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#000';
  }

  if (cursorTag && isFinePointer) {
    let targetX = -9999, targetY = -9999;
    let curX = -9999, curY = -9999;
    let activated = false;

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!activated) {
        activated = true;
        cursorTag.classList.add('is-active');
      }
    });

    window.addEventListener('mouseleave', () => cursorTag.classList.remove('is-active'));
    window.addEventListener('mouseenter', () => { if (activated) cursorTag.classList.add('is-active'); });

    const raf = () => {
      curX += (targetX - curX) * 0.18;
      curY += (targetY - curY) * 0.18;
      cursorTag.style.transform = `translate(${curX + 14}px, ${curY + 10}px)`;
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);

    // swap color per section via data-cursor attribute
    const cursorSections = document.querySelectorAll('[data-cursor]');
    if ('IntersectionObserver' in window && cursorSections.length) {
      const colorIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const key = entry.target.getAttribute('data-cursor');
              const color = cursorColors[key] || cursorColors.magenta;
              document.documentElement.style.setProperty('--cursor-color', color);
            }
          });
        },
        { rootMargin: '-50% 0px -50% 0px' }
      );
      cursorSections.forEach((s) => colorIo.observe(s));
    }

    // hide the fake cursor over interactive elements that need the real caret (inputs)
    document.querySelectorAll('input, textarea').forEach((el) => {
      el.addEventListener('mouseenter', () => cursorTag.classList.remove('is-active'));
      el.addEventListener('mouseleave', () => cursorTag.classList.add('is-active'));
    });
  } else if (cursorTag) {
    cursorTag.remove();
  }

  /* ---------- Contact form (mailto handoff, no backend) ---------- */
  const form = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('fName').value.trim();
    const email = document.getElementById('fEmail').value.trim();
    const message = document.getElementById('fMessage').value.trim();

    if (!name || !email || !message) {
      formNote.textContent = 'Isi semua kolom dulu, ya.';
      return;
    }

    const subject = encodeURIComponent(`Halo dari ${name} — via portofolio`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:chiquita.angierc@gmail.com?subject=${subject}&body=${body}`;
    formNote.textContent = 'Membuka aplikasi email kamu…';
  });
})();
