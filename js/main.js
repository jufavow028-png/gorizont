/* ═══════════════════════════════════════════════
   ЖК «Горизонт» · интерактив
   ═══════════════════════════════════════════════ */
(function () {
  'use strict';

  const $  = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

  /* ── Навигация: фон при скролле + прогресс ── */
  const nav = $('#nav');
  const progress = $('.scroll-progress');

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = h > 0 ? (y / h) * 100 + '%' : '0';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Мобильное меню ── */
  const burger = $('#burger');
  const menu = $('#mobileMenu');

  function toggleMenu(open) {
    const isOpen = open ?? !menu.classList.contains('is-open');
    menu.classList.toggle('is-open', isOpen);
    burger.classList.toggle('is-open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    menu.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }
  burger.addEventListener('click', () => toggleMenu());
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ── Появление секций (IntersectionObserver) ── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  $$('[data-reveal], .timeline__item').forEach(el => io.observe(el));

  /* ── Счётчики в герое ── */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1600;
    let start = null;

    function step(ts) {
      if (start === null) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      const val = target * eased;
      el.textContent = prefix + val.toFixed(decimals).replace('.', ',') + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = prefix + target.toFixed(decimals).replace('.', ',') + suffix;
    }
    requestAnimationFrame(step);
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const statsIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        if (reduceMotion) {
          const t = parseFloat(e.target.dataset.count);
          const d = parseInt(e.target.dataset.decimals || '0', 10);
          e.target.textContent = (e.target.dataset.prefix || '') + t.toFixed(d).replace('.', ',') + (e.target.dataset.suffix || '');
        } else {
          animateCount(e.target);
        }
        statsIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.6 });
  $$('.stat__num').forEach(el => statsIO.observe(el));

  /* ── Фильтр планировок ── */
  const tabs = $$('.plans__tab');
  const plans = $$('#plansGrid .plan');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const filter = tab.dataset.filter;
      plans.forEach(p => {
        const match = filter === 'all' || p.dataset.type === filter;
        p.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ── Лёгкий параллакс солнца в герое ── */
  const sun = $('.hero__sun');
  if (sun && !reduceMotion) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight) {
        sun.style.transform = `translateX(-50%) translateY(${y * 0.18}px)`;
      }
    }, { passive: true });
  }

  /* ── Маска телефона ── */
  const phone = $('#phone');
  if (phone) {
    phone.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.startsWith('8')) v = '7' + v.slice(1);
      if (!v.startsWith('7')) v = '7' + v;
      v = v.slice(0, 11);
      let out = '+7';
      if (v.length > 1) out += ' (' + v.slice(1, 4);
      if (v.length >= 4) out += ') ' + v.slice(4, 7);
      if (v.length >= 7) out += '-' + v.slice(7, 9);
      if (v.length >= 9) out += '-' + v.slice(9, 11);
      e.target.value = out;
    });
  }

  /* ── Отправка формы ── */
  const form = $('#leadForm');
  const success = $('#leadSuccess');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#name');
      const tel = $('#phone');
      let ok = true;

      [name, tel].forEach(f => f.classList.remove('is-error'));
      if (!name.value.trim()) { name.classList.add('is-error'); ok = false; }
      if (tel.value.replace(/\D/g, '').length < 11) { tel.classList.add('is-error'); ok = false; }
      if (!ok) return;

      // Демо: здесь была бы отправка на сервер / CRM
      form.querySelector('button').disabled = true;
      success.hidden = false;
      success.textContent = 'Спасибо, ' + name.value.trim() + '! Заявка принята — менеджер свяжется с вами в ближайшее время.';
      form.reset();
      setTimeout(() => { form.querySelector('button').disabled = false; }, 4000);
    });
  }

  /* ═══════════════════════════════════════════
     ░░ ЖИВАЯ АТМОСФЕРА ░░
     ═══════════════════════════════════════════ */

  /* ── Кинематографичный вход героя ── */
  const hero = $('.hero');
  if (hero) {
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-loaded')));
  }

  /* ── Частицы рассвета (canvas) ── */
  const canvas = $('#heroParticles');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let w, h, particles, raf;
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * DPR; canvas.height = h * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const count = Math.round(Math.min(90, (w * h) / 16000));
      particles = Array.from({ length: count }, makeParticle);
    }
    function makeParticle() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.8 + 0.4,
        vy: -(Math.random() * 0.35 + 0.08),
        vx: (Math.random() - 0.5) * 0.25,
        a: Math.random() * 0.6 + 0.1,
        tw: Math.random() * 0.02 + 0.005,
        p: Math.random() * Math.PI * 2
      };
    }
    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const o of particles) {
        o.y += o.vy; o.x += o.vx; o.p += o.tw;
        if (o.y < -10) { o.y = h + 10; o.x = Math.random() * w; }
        if (o.x < -10) o.x = w + 10; else if (o.x > w + 10) o.x = -10;
        const alpha = o.a * (0.6 + 0.4 * Math.sin(o.p));
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 200, 130, ${alpha})`;
        ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(245, 178, 94, 0.8)';
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    }
    resize(); tick();
    window.addEventListener('resize', resize);
    // экономим ресурсы, когда герой вне экрана
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!raf) tick(); }
      else { cancelAnimationFrame(raf); raf = null; }
    }, { threshold: 0 }).observe(canvas);
  }

  /* ── Курсор-подсветка ── */
  const glow = $('#cursorGlow');
  if (glow && window.matchMedia('(hover: hover)').matches && !reduceMotion) {
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2, cx = gx, cy = gy;
    window.addEventListener('mousemove', (e) => {
      gx = e.clientX; gy = e.clientY;
      glow.classList.add('is-active');
    });
    document.addEventListener('mouseleave', () => glow.classList.remove('is-active'));
    (function loop() {
      cx += (gx - cx) * 0.12; cy += (gy - cy) * 0.12;
      glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ── 3D-наклон карточек + блик ── */
  if (window.matchMedia('(hover: hover)').matches && !reduceMotion) {
    $$('.plan').forEach(card => {
      card.classList.add('tilt');
      const glare = document.createElement('span');
      glare.className = 'tilt__glare';
      card.appendChild(glare);

      const MAX = 7;
      card.addEventListener('mouseenter', () => { card.style.transition = 'transform .1s ease-out'; });
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * MAX;
        const ry = (px - 0.5) * MAX;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
        glare.style.setProperty('--gx', px * 100 + '%');
        glare.style.setProperty('--gy', py * 100 + '%');
      });
      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform .5s cubic-bezier(0.22,1,0.36,1)';
        card.style.transform = '';
      });
    });
  }

  /* ── Магнитные кнопки ── */
  if (window.matchMedia('(hover: hover)').matches && !reduceMotion) {
    $$('.btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const mx = e.clientX - r.left - r.width / 2;
        const my = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${mx * 0.25}px, ${my * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ── Самопрорисовка планировок (SVG) ── */
  $$('#plansGrid .plan svg [class^="pl-"]').forEach(el => el.setAttribute('pathLength', '1'));
  const drawIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-drawn'); drawIO.unobserve(e.target); }
    });
  }, { threshold: 0.4 });
  $$('#plansGrid .plan').forEach(p => drawIO.observe(p));

})();
