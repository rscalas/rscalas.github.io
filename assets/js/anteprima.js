// Anteprima dal vivo dei temi: sceglie la demo da ?tema=slug e la mostra come su computer, tablet o telefono.
(function () {
  'use strict';
  var ap = document.querySelector('[data-ap]');
  if (!ap) return;
  var temi = [];
  try { temi = JSON.parse(document.getElementById('temi-data').textContent); } catch (e) {}
  var q = new URLSearchParams(location.search);
  var tema = temi.filter(function (t) { return t.slug === q.get('tema'); })[0];
  if (!tema) { if (temi.length) tema = temi[0]; else { location.replace(ap.dataset.catalogo); return; } }

  var iframe = ap.querySelector('[data-ap-iframe]'), frame = ap.querySelector('[data-ap-frame]'), stage = ap.querySelector('[data-ap-stage]');
  var loader = ap.querySelector('[data-ap-loader]'), select = ap.querySelector('[data-ap-select]');
  var LARGH = { desktop: 0, tablet: 820, mobile: 390 }, ALT = { tablet: 1180, mobile: 844 };
  var device = q.get('vista') in LARGH ? q.get('vista') : (window.innerWidth < 700 ? 'mobile' : 'desktop');

  function aggiornaUrl() {
    var u = new URL(location.href);
    u.searchParams.set('tema', tema.slug);
    if (device !== 'desktop') u.searchParams.set('vista', device); else u.searchParams.delete('vista');
    history.replaceState(null, '', u);
  }
  function adatta() {
    var w = LARGH[device];
    ap.dataset.device = device;
    if (!w || window.innerWidth < 700) { frame.style.width = ''; frame.style.height = ''; frame.style.transform = ''; return; }
    var bordo = device === 'tablet' ? 24 : 20;
    var h = ALT[device], sw = stage.clientWidth - 40, sh = stage.clientHeight - 40;
    var s = Math.min(1, sw / (w + bordo), sh / (h + 36 + bordo));
    frame.style.width = (w + bordo) + 'px'; frame.style.height = (h + 36 + bordo) + 'px';
    frame.style.transform = 'translate(-50%, -50%) scale(' + s.toFixed(3) + ')';
  }
  function carica() {
    loader.hidden = false;
    iframe.src = tema.demo;
    document.title = 'Anteprima: ' + tema.nome + ' · ' + document.title.split(' · ').pop();
    select.value = tema.slug;
    ap.querySelector('[data-ap-dominio]').textContent = tema.dominio || tema.slug;
    ap.querySelector('[data-ap-nuova]').href = tema.demo;
    ap.querySelector('[data-ap-scheda]').href = tema.scheda;
    ap.querySelector('[data-ap-voglio]').href = ap.dataset.contatti + '?tema=' + encodeURIComponent(tema.slug) + '#contatti';
    aggiornaUrl();
  }
  iframe.addEventListener('load', function () { loader.hidden = true; });
  select.addEventListener('change', function () {
    tema = temi.filter(function (t) { return t.slug === select.value; })[0] || tema;
    carica();
  });
  ap.querySelectorAll('[data-device]').forEach(function (b) {
    b.addEventListener('click', function () {
      device = b.dataset.device;
      ap.querySelectorAll('[data-device]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      adatta(); aggiornaUrl();
    });
    b.setAttribute('aria-pressed', b.dataset.device === device);
  });
  // «Catalogo»: torna indietro se si arriva dal sito, altrimenti apre il catalogo
  ap.querySelector('[data-ap-back]').addEventListener('click', function (e) {
    if (document.referrer && document.referrer.indexOf(location.origin) === 0 && history.length > 1) { e.preventDefault(); history.back(); }
  });
  window.addEventListener('resize', adatta);
  adatta(); carica();
})();
