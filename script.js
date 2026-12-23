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

  /* ---------- Stiker sertifikat: hitung naik + confetti ---------- */
  const certSticker = document.getElementById('certSticker');
  const certCount = document.getElementById('certCount');

  const throwConfetti = () => {
    if (reduceMotion || !certSticker?.animate) return;
    const card = certSticker.parentElement;
    const colors = ['#062C80', '#4FB9FC', '#F2C94C', '#FF8A65', '#6FCF97'];
    const x = certSticker.offsetLeft + certSticker.offsetWidth / 2;
    const y = certSticker.offsetTop + certSticker.offsetHeight / 2;
    // Di layar kecil, sebaran dibatasi supaya tidak keluar dari kartu
    const spread = Math.min(card.offsetWidth * 0.6, 420);
    for (let i = 0; i < 36; i += 1) {
      const bit = document.createElement('span');
      bit.className = 'confetti';
      bit.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
      card.appendChild(bit);
      const dx = Math.max(-spread, Math.min(card.offsetWidth - x - 16, (Math.random() - 0.7) * spread * 1.4));
      const up = -40 - Math.random() * 90;
      const spin = (Math.random() - 0.5) * 1080;
      bit.animate(
        [
          { transform: 'translate(0,0) rotate(0)', opacity: 1 },
          { transform: `translate(${dx * 0.6}px,${up}px) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.35, easing: 'ease-in' },
          { transform: `translate(${dx}px,${160 + Math.random() * 160}px) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: 1400 + Math.random() * 900, easing: 'ease-out' }
      ).onfinish = () => bit.remove();
    }
  };

  certSticker?.addEventListener('click', throwConfetti);

  if (certSticker && certCount && 'IntersectionObserver' in window && !reduceMotion) {
    const total = Number(certCount.textContent);
    const certIo = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        certIo.disconnect();
        let n = 0;
        const tick = setInterval(() => {
          n += 1;
          certCount.textContent = n;
          if (n >= total) {
            clearInterval(tick);
            throwConfetti();
          }
        }, 80);
      },
      { threshold: 1 }
    );
    certIo.observe(certSticker);
  }

  /* ---------- Garis progres scroll + garis timeline ---------- */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressBar);
  const timeline = document.querySelector('.timeline');

  const clamp01 = (n) => Math.min(1, Math.max(0, n));
  const onScrollProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? clamp01(window.scrollY / max) : 0})`;
    if (timeline) {
      const box = timeline.getBoundingClientRect();
      timeline.style.setProperty('--timeline-progress', clamp01((window.innerHeight * 0.6 - box.top) / box.height));
    }
  };
  onScrollProgress();
  window.addEventListener('scroll', onScrollProgress, { passive: true });
  window.addEventListener('resize', onScrollProgress);

  /* ---------- Hero: nama naik halus per baris, foto terbuka dari bawah ---------- */
  const smooth = 'cubic-bezier(.16,1,.3,1)';
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle?.animate && !reduceMotion) {
    [...heroTitle.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim())
      .forEach((node, i) => {
        const mask = document.createElement('span');
        const line = document.createElement('span');
        mask.className = 'title-mask';
        line.className = 'title-line';
        line.textContent = node.textContent.trim();
        mask.append(line);
        node.replaceWith(mask);
        line.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], {
          duration: 1200, delay: 150 + i * 140, easing: smooth, fill: 'backwards',
        });
      });
    document.querySelector('.hero-frame-wrap')?.animate(
      [{ clipPath: 'inset(100% 0 0 0 round 16px)' }, { clipPath: 'inset(-40px -40px -40px -40px round 16px)' }],
      { duration: 1400, delay: 250, easing: smooth, fill: 'backwards' }
    );
    document.querySelector('.frame-photo img')?.animate(
      [{ transform: 'scale(1.25)' }, { transform: 'none' }],
      { duration: 2000, delay: 250, easing: smooth, fill: 'backwards' }
    );
  }

  /* ---------- Judul bagian: kata menebal mengikuti scroll ---------- */
  const scrubTitles = [];
  if (!reduceMotion) {
    document.querySelectorAll('.section-title, .block-title').forEach((title) => {
      const words = title.textContent.trim().split(/\s+/);
      title.textContent = '';
      const spans = words.map((text, i) => {
        const span = document.createElement('span');
        span.className = 'scrub-word';
        span.textContent = text;
        if (i > 0) title.append(' ');
        title.append(span);
        return span;
      });
      scrubTitles.push({ title, spans });
    });
    const updateTitles = () => {
      const vh = window.innerHeight;
      scrubTitles.forEach(({ title, spans }) => {
        const progress = clamp01((vh * 0.92 - title.getBoundingClientRect().top) / (vh * 0.42));
        spans.forEach((span, i) => {
          span.style.opacity = 0.15 + 0.85 * clamp01((progress * (spans.length + 3) - i) / 3);
        });
      });
    };
    updateTitles();
    window.addEventListener('scroll', updateTitles, { passive: true });
    window.addEventListener('resize', updateTitles);
  }

  /* ---------- Kartu fakta & organisasi muncul bergiliran ---------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const groupIo = new IntersectionObserver(
      (entries) => {
        // Kartu yang muncul bersamaan diberi jeda; di HP tiap kartu jalan sendiri
        entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
          groupIo.unobserve(target);
          target.animate?.([{ opacity: 0, translate: '0 60px' }, { opacity: 1, translate: '0 0' }], {
            duration: 1000, delay: i * 130, easing: smooth, fill: 'backwards',
          });
          target.querySelector('a:has(> img)')?.animate(
            [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }],
            { duration: 1200, delay: 200 + i * 130, easing: smooth, fill: 'backwards' }
          );
        });
      },
      { threshold: 0.05 }
    );
    document.querySelectorAll('.fact-card, .org-card, .contact-row').forEach((el) => groupIo.observe(el));
  }

  /* ---------- Cahaya biru mengikuti mouse di kartu ---------- */
  if (isFinePointer) {
    document.querySelectorAll('.timeline-card, .org-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - box.left}px`);
        card.style.setProperty('--my', `${e.clientY - box.top}px`);
      });
    });
  }

  /* ---------- Teks berjalan ikut cepat saat halaman di-scroll ---------- */
  const marquee = document.querySelector('.marquee-track')?.getAnimations?.()[0];
  if (marquee && !reduceMotion) {
    let lastY = window.scrollY;
    let slowDown;
    window.addEventListener('scroll', () => {
      const speed = Math.min(6, 1 + Math.abs(window.scrollY - lastY) / 12);
      lastY = window.scrollY;
      marquee.playbackRate = Math.max(marquee.playbackRate * 0.9, speed);
      clearTimeout(slowDown);
      slowDown = setTimeout(() => { marquee.playbackRate = 1; }, 180);
    }, { passive: true });
  }

  /* ---------- Foto miring mengikuti mouse ---------- */
  const photoFrame = document.getElementById('photoFrame');
  if (photoFrame && isFinePointer && !reduceMotion) {
    const wrap = photoFrame.parentElement;
    wrap.addEventListener('mousemove', (e) => {
      const box = wrap.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      photoFrame.style.transform = `perspective(900px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) scale(1.02)`;
    });
    wrap.addEventListener('mouseleave', () => { photoFrame.style.transform = ''; });
  }

  /* ---------- Chip skill & sertifikat muncul satu per satu ---------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const chipIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          chipIo.unobserve(entry.target);
          [...entry.target.children].forEach((chip, i) => {
            chip.animate?.(
              [{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }],
              { duration: 700, delay: i * 40, easing: smooth, fill: 'backwards' }
            );
          });
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('.chip-list').forEach((list) => chipIo.observe(list));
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
    let handMode = false;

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
      const follow = handMode ? 0.6 : 0.18;
      curX += (targetX - curX) * follow;
      curY += (targetY - curY) * follow;
      cursorTag.style.transform = handMode
        ? `translate(${curX - 24}px, ${curY - 23}px)`
        : `translate(${curX + 14}px, ${curY + 10}px)`;
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);

    // panah berubah jadi tangan saat menyentuh karakter
    const cursorLabel = cursorTag.querySelector('.cursor-label');
    const labelText = cursorLabel.textContent;
    let hovered = null, pressed = false;
    const syncHand = () => {
      handMode = Boolean(hovered || pressed);
      cursorTag.classList.toggle('is-hand', handMode);
      cursorTag.classList.toggle('is-grabbing', pressed);
      document.documentElement.classList.toggle('has-hand', handMode);
      cursorLabel.textContent = !hovered ? labelText : hovered.classList.contains('chubby-full') && !reduceMotion ? 'Tarik aku!' : 'Klik aku!';
    };
    document.querySelectorAll('.chubby').forEach((c) => {
      c.addEventListener('pointerenter', () => { hovered = c; syncHand(); });
      c.addEventListener('pointerleave', () => { hovered = null; syncHand(); });
      c.addEventListener('pointerdown', () => { pressed = true; syncHand(); });
    });
    ['pointerup', 'pointercancel'].forEach((n) => window.addEventListener(n, () => {
      if (pressed) { pressed = false; syncHand(); }
    }));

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

  /* ---------- Karakter chubby: bisa disapa, ditarik, dan dilempar ---------- */
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const pointer = { x: 0, y: 0, at: -1e9 };
  const trackPointer = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = performance.now(); };
  window.addEventListener('pointermove', trackPointer, { passive: true });
  window.addEventListener('pointerdown', trackPointer, { passive: true });

  document.querySelectorAll('.chubby').forEach((el) => {
    const full = el.classList.contains('chubby-full');
    const bubble = el.querySelector('.chubby-bubble');
    const part = {};
    el.querySelectorAll('[data-p]').forEach((n) => { part[n.dataset.p] = n; });

    // tiap bagian tubuh punya pegas sendiri, jadi geraknya menyusul badan
    const spring = (k, c) => ({ v: 0, d: 0, k, c });
    const joints = {
      rot: spring(90, 9), squash: spring(260, 13), head: spring(70, 8), hair: spring(45, 5), bow: spring(120, 6),
      armL: spring(60, 6), armR: spring(60, 7), legL: spring(80, 7), legR: spring(70, 6.5),
      ex: spring(160, 22), ey: spring(160, 22)
    };
    const step = (s, target, dt) => { s.d += ((target - s.v) * s.k - s.d * s.c) * dt; s.v += s.d * dt; };
    const turn = (n, a, x, y) => n && n.setAttribute('transform', `rotate(${a.toFixed(2)} ${x} ${y})`);

    let mode = 'idle', x = 0, y = 0, vx = 0, vy = 0, t = rand(0, 9);
    let until = 0, blinkAt = 1, act = '', actEnd = 0, nextAct = 1.2, nextTalk = 5, glanceX = 0, glanceY = 0;
    let grab = null, dragged = false, samples = [], bubbleW = 0, last = 0, running = false, frame = 0;

    const mood = (m) => { if (el.dataset.mood !== m) el.dataset.mood = m; };
    const say = (text) => { if (bubble) { bubble.textContent = text; bubbleW = bubble.offsetWidth; } };
    // celoteh: [teks, gerakan]
    const lines = [
      ['Aku bisa bikin web Laravel, lho!', 'flex'],
      ['Lagi santai nih sekarang~', 'santai'],
      ['11 sertifikat Dicoding, selesai!', 'hop'],
      ['Desain di Figma? Aku bisa!', 'flex'],
      ['Coba tarik, terus lempar aku!', 'wave'],
      ['React sama Node.js juga bisa!', 'flex'],
      ['Istirahat bentar, ya…', 'santai'],
      ['Just Friends itu proyek timku, lho!', 'hop'],
      ['Aku yang desain aplikasi BosBis!', 'flex'],
      ['Bikin REST API? Bisa dong!', 'flex'],
      ['Connect.in juga udah online!', 'hop'],
      ['Makasih udah mampir!', 'wave'],
      ['Yuk, ngobrol lewat email!', 'wave']
    ];
    let lineIndex = 0;
    const talk = (power) => {
      const [text, move] = lines[lineIndex++ % lines.length];
      say(text);
      nextTalk = t + 5.5; act = move; actEnd = t + 2.6; nextAct = actEnd + rand(1.5, 3);
      if (reduceMotion) return;
      if (move === 'hop' || power) { hop(power || 430); mood(move === 'santai' ? '' : 'happy'); }
    };
    const hop = (power) => { joints.squash.d += 3; vy = -power; mode = 'hop'; };

    const update = (dt) => {
      t += dt;
      const r = el.getBoundingClientRect();
      const homeLeft = r.left - x, homeTop = r.top - y;
      const minX = -homeLeft, maxX = document.documentElement.clientWidth - homeLeft - r.width;
      const minY = Math.min(0, 108 - homeTop);
      const px = vx, py = vy;
      let rot = 0, armL = 4, armR = -4, legL = 0, legR = 0, head = Math.sin(t * 0.9) * 2.5 + Math.sin(t * 0.37) * 2, squash = Math.sin(t * 2.3) * 0.014;

      if (mode === 'held') {
        const nx = clamp(pointer.x - grab.x, minX, maxX), ny = clamp(pointer.y - grab.y, minY, 0);
        const f = 1 - Math.exp(-dt * 22);
        vx = ((nx - x) * f) / dt; vy = ((ny - y) * f) / dt;
        x += vx * dt; y += vy * dt;
        rot = clamp(vx * 0.035, -50, 50) + Math.sin(t * 5) * 3;
        const kick = Math.sin(t * 13) * 16;
        armL = 62 + kick; armR = -62 + kick * 0.8; legL = 12 + kick; legR = -12 + Math.sin(t * 13 + 2) * 16;
        squash = -clamp(Math.abs(vy) / 9000, 0, 0.16) - 0.03;
      } else if (mode === 'fly' || mode === 'hop') {
        vy += 2300 * dt; x += vx * dt; y += vy * dt;
        if (x < minX || x > maxX) { x = clamp(x, minX, maxX); vx *= -0.62; joints.rot.d *= -0.6; joints.squash.d += 2; }
        if (y < minY) { y = minY; vy = Math.abs(vy) * 0.4; }
        armL = 110 + Math.sin(t * 22) * 22; armR = -110 + Math.sin(t * 20) * 22;
        legL = 20 + Math.sin(t * 16) * 14; legR = -20 + Math.sin(t * 15) * 14;
        if (y >= 0 && vy > 0) {
          y = 0;
          joints.squash.d += clamp(vy / 190, 1, 7);
          if (mode === 'fly' && vy > 380) { vy *= -0.42; vx *= 0.66; }
          else {
            const tumble = mode === 'fly';
            vx = 0; vy = 0; joints.rot.v -= Math.round(joints.rot.v / 360) * 360;
            if (tumble) { mode = 'dizzy'; until = t + 1.5; mood('dizzy'); say('Aduh, pusing…'); }
            else { mode = 'idle'; until = t + 1; }
          }
        }
      } else if (mode === 'dizzy') {
        head = Math.sin(t * 7) * 11; rot = Math.sin(t * 3.5) * 4; squash = 0.07; armL = 16; armR = -16;
        if (t > until) { mode = 'walk'; mood(''); say('Balik dulu, ya.'); }
      } else if (mode === 'walk') {
        const go = clamp(-x, -115 * dt, 115 * dt);
        x += go;
        const s = Math.sin(t * 11);
        rot = s * 4 - Math.sign(x) * 3; legL = s * 24; legR = -s * 24; armL = 10 - s * 20; armR = -10 - s * 20;
        squash = Math.abs(s) * 0.03; glanceX = -Math.sign(x) * 5; glanceY = 0;
        if (Math.abs(x) < 1) { x = 0; mode = 'idle'; nextAct = t + 0.4; nextTalk = t + 4; say('Hai, salam kenal!'); }
      } else {
        // diam: berdiri santai, sesekali melakukan sesuatu secara acak
        rot = Math.sin(t * 0.8) * 1.3;
        armL += Math.sin(t * 1.5) * 3; armR += Math.sin(t * 1.3 + 1) * 3;
        if (full && t > nextTalk) talk();
        else if (t > nextAct) {
          const acts = full ? ['wave', 'wave', 'look', 'tilt', 'hop'] : ['look', 'tilt'];
          act = nextAct < 2 && full ? 'wave' : acts[Math.floor(Math.random() * acts.length)];
          actEnd = t + rand(1.5, 2.2); nextAct = actEnd + rand(1.4, 3.6);
          glanceX = rand(-5, 5); glanceY = rand(-2, 3);
          if (act === 'hop') hop(330);
        }
        if (t < actEnd) {
          if (act === 'wave') { armR = -112 + Math.sin(t * 11) * 17; head += 6; rot -= 2; }
          if (act === 'tilt') head += 11;
          if (act === 'flex') { armL = 118 + Math.sin(t * 9) * 9; armR = -118 - Math.sin(t * 9) * 9; squash -= 0.03; }
          if (act === 'santai') { head = 7 + Math.sin(t * 1.6) * 6; armL = 8; armR = -8; squash += 0.035; }
        }
        if (mode === 'idle' && t > until) mood(t < actEnd && (act === 'wave' || act === 'flex') ? 'happy' : '');
      }

      const J = joints;
      if (mode === 'fly') { J.rot.d *= Math.exp(-dt * 0.5); J.rot.v += J.rot.d * dt; } else step(J.rot, rot, dt);
      const ax = clamp((vx - px) / dt, -9000, 9000), sway = clamp(-vx * 0.02 - ax * 0.002, -26, 26);
      step(J.squash, squash, dt); J.squash.v = clamp(J.squash.v, -0.24, 0.3);
      step(J.head, head + sway * 0.5, dt);
      step(J.hair, J.head.v * 0.5 + sway * 0.6, dt);
      step(J.bow, J.head.d * -0.12 + sway, dt);
      step(J.armL, armL + sway, dt); step(J.armR, armR + sway, dt);
      step(J.legL, legL + sway, dt); step(J.legR, legR + sway, dt);

      // mata: ke kursor kalau baru bergerak, kalau tidak melirik sendiri
      let ex = glanceX, ey = glanceY;
      if (performance.now() - pointer.at < 2500 && mode !== 'walk') {
        const dx = pointer.x - (r.left + r.width / 2), dy = pointer.y - (r.top + r.height * 0.4), d = Math.hypot(dx, dy) || 1;
        const reach = Math.min(d / 35, 6); ex = (dx / d) * reach; ey = (dy / d) * reach * 0.7;
      }
      step(J.ex, ex, dt); step(J.ey, ey, dt);
      if (t > blinkAt + 0.13) blinkAt = t + (Math.random() < 0.2 ? 0.12 : rand(1.6, 5));
      const lid = t > blinkAt || (mode === 'idle' && act === 'santai' && t < actEnd) ? 0.1 : 1;

      const q = J.squash.v;
      if (full) {
        el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
        part.rig.setAttribute('transform', `translate(121 279) scale(${(1 + q * 0.8).toFixed(3)} ${(1 - q).toFixed(3)}) translate(-121 -279) rotate(${J.rot.v.toFixed(2)} 121 ${mode === 'fly' || mode === 'held' ? 150 : 279})`);
        const lift = clamp(1 + y / 420, 0, 1);
        part.shadow.setAttribute('transform', `translate(121 ${(279 - (y * 240) / r.width).toFixed(1)}) scale(${(0.4 + lift * 0.6).toFixed(2)}) translate(-121 -279)`);
        part.shadow.setAttribute('opacity', (0.15 * lift).toFixed(3));
        if (bubble) {
          const mid = r.left + r.width / 2, edge = bubbleW / 2 + 10;
          bubble.style.setProperty('--bx', `${(clamp(mid, edge, document.documentElement.clientWidth - edge) - mid).toFixed(1)}px`);
        }
      }
      turn(part.head, J.head.v, 122, 158); turn(part.hair, J.head.v * 0.8 + J.hair.v * 0.35, 122, 120);
      turn(part.bow, J.bow.v, 170, 50);
      turn(part.armL, J.armL.v, 86, 182); turn(part.armR, J.armR.v, 156, 182);
      turn(part.legL, J.legL.v, 105, 228); turn(part.legR, J.legR.v, 138, 228);
      part.eyes.setAttribute('transform', `translate(${J.ex.v.toFixed(2)} ${J.ey.v.toFixed(2)})`);
      part.blink.setAttribute('transform', `translate(0 119) scale(1 ${lid}) translate(0 -119)`);
      part.brows.setAttribute('transform', `translate(${(J.ex.v * 0.4).toFixed(2)} ${mode === 'held' || mode === 'fly' ? -5 : (J.ey.v * 0.4).toFixed(2)})`);
    };

    const loop = (now) => {
      if (!running) return;
      let left = Math.min((now - last) / 1000, 0.05); last = now;
      while (left > 0.0005) { const dt = Math.min(left, 1 / 60); update(dt); left -= dt; }
      frame = requestAnimationFrame(loop);
    };
    const setVisible = (on) => {
      el.classList.toggle('is-in', on);
      if (on && !running && !reduceMotion) {
        running = true; last = performance.now(); say(bubble ? bubble.textContent : '');
        if (full && mode === 'idle') { y = -70; mode = 'hop'; vy = 0; }
        cancelAnimationFrame(frame); frame = requestAnimationFrame(loop);
      } else if (!on && mode !== 'held' && mode !== 'fly') running = false;
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => setVisible(es[es.length - 1].isIntersecting), { threshold: 0.05 }).observe(full ? el.parentElement.querySelector('.contact-info') || el : el);
      if (full) new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) setVisible(true); }).observe(el);
    } else setVisible(true);

    if (full && !reduceMotion) {
      el.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        const r = el.getBoundingClientRect();
        grab = { x: e.clientX - x, y: e.clientY - y, sx: e.clientX, sy: e.clientY, id: e.pointerId };
        dragged = false; samples = [];
        if (r.width) try { el.setPointerCapture(e.pointerId); } catch (_) { /* pointer sudah lepas */ }
      });
      window.addEventListener('pointermove', (e) => {
        if (!grab || e.pointerId !== grab.id) return;
        if (!dragged && Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) > 6) {
          dragged = true; mode = 'held'; joints.rot.v %= 360;
          el.classList.add('is-held'); mood('held'); say('Eh, mau dibawa ke mana?');
        }
        const now = performance.now();
        samples.push([now, e.clientX, e.clientY]);
        samples = samples.filter((p) => now - p[0] < 100);
      }, { passive: true });
      const release = (e) => {
        if (!grab || e.pointerId !== grab.id) return;
        grab = null; el.classList.remove('is-held');
        if (!dragged) return;
        const now = performance.now(), a = samples[0], b = samples[samples.length - 1];
        const recent = b && now - b[0] < 80 && b[0] - a[0] > 8;
        vx = recent ? clamp(((b[1] - a[1]) / (b[0] - a[0])) * 1000, -2200, 2200) : 0;
        vy = recent ? clamp(((b[2] - a[2]) / (b[0] - a[0])) * 1000, -2200, 1500) : 0;
        const hard = Math.hypot(vx, vy) > 350 || y < -90;
        joints.rot.d = clamp(vx * 0.4, -620, 620);
        mode = hard ? 'fly' : 'hop'; mood(hard ? 'fly' : ''); say(hard ? 'Waaaa!' : 'Hehe, makasih.');
        if (!hard) setTimeout(() => { if (mode === 'idle' && !grab) mode = 'walk'; }, 900);
      };
      window.addEventListener('pointerup', release);
      window.addEventListener('pointercancel', release);
    }

    // diklik: melompat kecil, lalu ganti sapaan
    el.addEventListener('click', () => {
      if (dragged) { dragged = false; return; }
      if (full) {
        if (mode !== 'idle' && !reduceMotion) return;
        talk(560);
      } else if (!reduceMotion) {
        el.querySelector('svg').animate([
          { transform: 'none' }, { transform: 'translateY(88%)', offset: 0.35 }, { transform: 'translateY(88%)', offset: 0.6 }, { transform: 'none' }
        ], { duration: 1100, easing: 'cubic-bezier(.4,0,.2,1)' });
      }
    });
  });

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
