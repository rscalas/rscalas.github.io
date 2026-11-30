// Script del sito: menu, comparsa delle sezioni, filtri del catalogo e del blog, modulo di contatto.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu su telefono
  var btn = document.querySelector('.nav-toggle'), menu = document.getElementById('menu');
  if (btn && menu) {
    var chiudi = function () { menu.classList.remove('is-open'); btn.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', function () {
      var aperto = menu.classList.toggle('is-open');
      btn.classList.toggle('is-open', aperto); btn.setAttribute('aria-expanded', aperto);
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', chiudi); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudi(); });
  }

  // Bordo della testata dopo lo scroll e voce di menu della sezione visibile
  var nav = document.querySelector('[data-nav]');
  var voci = {};
  document.querySelectorAll('.nav-links a[href*="#"]').forEach(function (a) { voci[a.getAttribute('href').split('#')[1]] = a; });
  var onScroll = function () {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 10);
    if (window.scrollY < 300) Object.keys(voci).forEach(function (k) { voci[k].classList.remove('is-active'); });
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if ('IntersectionObserver' in window && Object.keys(voci).length) {
    var spia = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || !voci[e.target.id]) return;
        Object.keys(voci).forEach(function (k) { voci[k].classList.toggle('is-active', k === e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(voci).forEach(function (id) { var s = document.getElementById(id); if (s) spia.observe(s); });
  }

  // Comparsa delle sezioni allo scroll
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px 8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }
})();

// Blog: filtro degli articoli per categoria (senza JavaScript si vedono tutti)
(function () {
  var box = document.querySelector('[data-filtri]');
  var griglia = document.querySelector('[data-griglia]');
  if (!box || !griglia) return;
  var vuoto = document.querySelector('[data-vuoto]');
  var card = griglia.querySelectorAll('[data-categoria]');
  box.hidden = false;
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filtro]');
    if (!b) return;
    var scelta = b.getAttribute('data-filtro'), visibili = 0;
    box.querySelectorAll('[data-filtro]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    card.forEach(function (c) {
      var ok = !scelta || c.getAttribute('data-categoria') === scelta;
      c.hidden = !ok;
      if (ok) { visibili++; c.classList.add('is-visible'); }
    });
        if (vuoto) vuoto.hidden = visibili > 0;
  });
})();

// Catalogo temi: filtro per settore e ricerca (senza JavaScript si vedono tutti)
(function () {
  var griglia = document.querySelector('[data-catalogo]');
  if (!griglia) return;
  var filtri = document.querySelector('[data-filtri-temi]');
  var cerca = document.querySelector('[data-cerca-temi]');
  var vuoto = document.querySelector('[data-catalogo-vuoto]');
  var card = griglia.querySelectorAll('[data-categoria]');
  var scelta = '', testo = '';
  var applica = function () {
    var visibili = 0;
    card.forEach(function (c) {
      var ok = (!scelta || c.getAttribute('data-categoria') === scelta) && (!testo || c.getAttribute('data-nome').indexOf(testo) > -1);
      c.hidden = !ok;
      if (ok) { visibili++; c.classList.add('is-visible'); }
    });
    if (vuoto) vuoto.hidden = visibili > 0;
  };
  if (filtri && filtri.querySelectorAll('[data-filtro]').length > 2) {
    filtri.hidden = false;
    filtri.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filtro]');
      if (!b) return;
      scelta = b.getAttribute('data-filtro');
      filtri.querySelectorAll('[data-filtro]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      applica();
    });
  }
  if (cerca) {
    cerca.hidden = false;
    cerca.querySelector('input').addEventListener('input', function (e) { testo = e.target.value.trim().toLowerCase(); applica(); });
  }
})();

// Modulo di contatto: tema già scelto da ?tema=… e invio con il programma di posta se manca un servizio esterno
(function () {
  var form = document.querySelector('[data-contatto]');
  if (!form) return;
  var sel = form.querySelector('[data-tema-scelto]');
  var tema = new URLSearchParams(location.search).get('tema');
  if (sel && tema && sel.querySelector('option[value="' + tema.replace(/[^a-z0-9-]/g, '') + '"]')) sel.value = tema;
  var email = form.getAttribute('data-mailto');
  if (!email) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var scelto = sel && sel.value ? sel.options[sel.selectedIndex].text : 'da definire';
    var corpo = 'Nome: ' + form.nome.value + '\nEmail: ' + form.email.value + '\nTema: ' + scelto + '\n\n' + form.messaggio.value;
    location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Richiesta sito – ' + scelto) + '&body=' + encodeURIComponent(corpo);
  });
})();

// Effetto «magnetico» sui pulsanti e profondità della vetrina al movimento del mouse
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('[data-magnetic]').forEach(function (b) {
    b.addEventListener('pointermove', function (ev) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--tx', ((ev.clientX - r.left - r.width / 2) * .25).toFixed(1) + 'px');
      b.style.setProperty('--ty', ((ev.clientY - r.top - r.height / 2) * .35).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', function () { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
  });
  var v = document.querySelector('[data-vetrina]');
  if (v) {
    v.querySelectorAll('[data-depth]').forEach(function (s) { s.style.setProperty('--depth', s.getAttribute('data-depth')); });
    var zona = v.closest('section') || v;
    zona.addEventListener('pointermove', function (ev) {
      var r = zona.getBoundingClientRect();
      v.style.setProperty('--mx', ((ev.clientX - r.left) / r.width - .5).toFixed(3));
      v.style.setProperty('--my', ((ev.clientY - r.top) / r.height - .5).toFixed(3));
    });
    zona.addEventListener('pointerleave', function () { v.style.setProperty('--mx', 0); v.style.setProperty('--my', 0); });
  }
})();
