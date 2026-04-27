/* ============================================================
   LES CLEFS FOOD DESIGN — script.js v11.0
   JavaScript limpio, comentado y organizado
   ============================================================ */
'use strict';

/* ── MENÚ HAMBURGUESA ─────────────────────────────────────── */
(function () {
  const toggle  = document.getElementById('menuToggle');
  const panel   = document.getElementById('navPanel');
  const overlay = document.getElementById('menuOverlay');
  if (!toggle || !panel || !overlay) return;

  // Cierra el panel lateral y restaura el scroll
  function closeMenu() {
    toggle.classList.remove('active');
    panel.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    toggle.setAttribute('aria-expanded', 'false');
  }

  // Alterna apertura / cierre al hacer clic en el ícono
  toggle.addEventListener('click', () => {
    if (panel.classList.contains('active')) { closeMenu(); return; }
    toggle.classList.add('active');
    panel.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden'; // Bloquea scroll de fondo
    toggle.setAttribute('aria-expanded', 'true');
  });

  // Cierra al hacer clic en el overlay oscuro
  overlay.addEventListener('click', closeMenu);

  // Cierra al navegar a cualquier sección
  panel.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  // Cierra con la tecla Escape
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
})();

/* ── HEADER: EFECTO AL HACER SCROLL ──────────────────────── */
(function () {
  const hdr = document.querySelector('header');
  if (!hdr) return;

  // Agrega / quita la clase 'scrolled' para comprimir el header
  const update = () => hdr.classList.toggle('scrolled', window.scrollY > 40);
  update();
  window.addEventListener('scroll', update, { passive: true });
})();

/* ── SMOOTH SCROLL: anclas internas ──────────────────────── */
// Desplazamiento suave compensando la altura del header fijo
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const id = this.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const hh = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--hh-sm') || '72',
      10
    );
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - hh - 16,
      behavior: 'smooth'
    });
  });
});

/* ── ACORDEÓN DE SERVICIOS ────────────────────────────────── */
// Solo un ítem abierto a la vez — cierra el anterior al abrir uno nuevo
document.querySelectorAll('.svc-header').forEach(hd => {
  hd.addEventListener('click', () => {
    const item   = hd.closest('.svc-item');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.svc-item.open').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

/* ── LIGHTBOX — Especialidades y Portafolio ──────────────── */
(function () {
  const lb    = document.getElementById('portfolioLightbox');
  const btnX  = document.getElementById('lbClose');
  const lbImg = document.getElementById('lbImg');
  const lbTit = document.getElementById('lbTitle');
  const lbTxt = document.getElementById('lbText');
  if (!lb) return;

  // Abre el lightbox: sirve para .portfolio-item y .esp-card
  function openLightbox(item) {
    const t  = item.dataset.title || '';
    const tx = item.dataset.text  || '';

    // Busca imagen: primero data-img, luego cualquier <img> dentro del ítem
    const innerImg = item.querySelector('img');
    // Usar .src (resuelto por el browser) garantiza URL absoluta correcta
    const rawSrc   = item.dataset.img !== undefined ? item.dataset.img : '';
    const imgSrc   = rawSrc || (innerImg ? innerImg.src : '');

    if (lbImg) {
      lbImg.src              = imgSrc;
      lbImg.alt              = t;
      lbImg.style.display    = imgSrc ? 'block' : 'none';
      lbImg.style.marginBottom = imgSrc ? '20px' : '0';
    }
    if (lbTit) lbTit.textContent = t;
    if (lbTxt) lbTxt.textContent = tx;

    lb.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  // Escucha clics en tarjetas de portafolio Y especialidades
  document.querySelectorAll('.portfolio-item, .esp-card').forEach(item => {
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => openLightbox(item));
  });

  // Cierra el lightbox
  function closeLb() {
    lb.classList.remove('active');
    document.body.style.overflow = '';
  }
  if (btnX) btnX.addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
})();

/* ── ANIMACIONES FADE-UP (scroll reveal) ─────────────────── */
(function () {
  // Respeta la preferencia de movimiento reducido del sistema
  const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Aplica fade-up con stagger a todas las tarjetas de grilla
  const CARDS = '.esp-card, .portfolio-item, .exp-card, .master-card, .prox-card';
  document.querySelectorAll(CARDS).forEach((el, i) => {
    el.classList.add('fade-up');
    if (!noMotion) {
      el.style.transitionDelay = (i % 4) * 0.08 + 's';
    }
  });

  // Sin animaciones: muestra todo de inmediato
  if (noMotion) {
    document.querySelectorAll('.fade-up').forEach(el => {
      el.style.opacity   = '1';
      el.style.transform = 'none';
    });
    return;
  }

  // IntersectionObserver: activa 'visible' al entrar al viewport
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        obs.unobserve(en.target); // Deja de observar una vez animado
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px 20px 0px' });

  document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));

  // Fallback: activa los elementos ya visibles al cargar la página
  requestAnimationFrame(() => {
    document.querySelectorAll('.fade-up:not(.visible)').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight + 50 && r.bottom > -50) {
        el.classList.add('visible');
        obs.unobserve(el);
      }
    });
  });
})();

/* ── LOG de versión ───────────────────────────────────────── */
console.log(
  '%c Les Clefs Food Design v11.0',
  'color:#C49A2A;font-size:16px;font-weight:700;background:#1A1A1A;padding:6px 14px;border-radius:6px;'
);