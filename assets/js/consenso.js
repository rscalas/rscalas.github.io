// Consenso ai cookie e caricamento di Google Analytics (solo dopo "Accetta").
// La scelta resta nella memoria locale del browser (chiave "consenso-cookie") per 6 mesi e non viene inviata al server.
(function () {
  'use strict';
  var banner = document.querySelector('[data-cookie-banner]');
  if (!banner) return;

  var ID = banner.getAttribute('data-ga-id') || '';
  var CHIAVE = 'consenso-cookie';
  var DURATA = 1000 * 60 * 60 * 24 * 182;            // circa 6 mesi
  var COOKIE_GA = 34128000;                          // 13 mesi, in secondi
  // Un ID di esempio (G-XXXXXXXXXX) mostra il banner ma non carica nulla da Google
  var valido = /^G-[A-Z0-9]{6,}$/.test(ID) && !/X{6}/.test(ID);

  var pannello = banner.querySelector('[data-cb-pannello]');
  var interruttore = banner.querySelector('[data-cb-analytics]');
  var btnApri = banner.querySelector('[data-cb-apri]');
  var btnSalva = banner.querySelector('[data-cb-salva]');
  var ultimoFuoco = null, caricato = false;

  function leggi() {
    try {
      var r = JSON.parse(localStorage.getItem(CHIAVE));
      if (r && r.v === 1 && Date.now() - r.t < DURATA) return r;
    } catch (e) {}
    return null;
  }
  function salva(analytics) {
    try { localStorage.setItem(CHIAVE, JSON.stringify({ v: 1, analytics: !!analytics, t: Date.now() })); } catch (e) {}
  }

  function carica() {
    if (caricato || !valido) return;
    caricato = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: COOKIE_GA });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }

  // Se l'utente revoca il consenso: ferma Analytics e cancella i cookie di Google
  function elimina() {
    if (valido) window['ga-disable-' + ID] = true;
    var host = location.hostname, parti = host.split('.'), domini = ['', host, '.' + host];
    if (parti.length > 2) domini.push('.' + parti.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].replace(/^\s+/, '');
      if (nome === '_ga' || nome.indexOf('_ga_') === 0 || nome === '_gid' || nome.indexOf('_gat') === 0) {
        domini.forEach(function (d) {
          document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  function pannelloAperto(aperto) {
    pannello.hidden = !aperto;
    btnApri.hidden = aperto;
    btnSalva.hidden = !aperto;
  }
  function mostra(conPannello) {
    var r = leggi();
    interruttore.checked = !!(r && r.analytics);
    pannelloAperto(!!conPannello);
    banner.hidden = false;
    if (conPannello) interruttore.focus();
  }
  function chiudi() {
    banner.hidden = true;
    if (ultimoFuoco && document.body.contains(ultimoFuoco)) { ultimoFuoco.focus(); }
    ultimoFuoco = null;
  }
  function applica(analytics) {
    salva(analytics);
    if (analytics) carica(); else elimina();
    chiudi();
  }

  document.addEventListener('click', function (e) {
    var pref = e.target.closest('[data-preferenze]');
    if (pref) { ultimoFuoco = pref; mostra(true); return; }
    var b = e.target.closest('[data-consenso]');
    if (!b || !banner.contains(b)) return;
    var azione = b.getAttribute('data-consenso');
    if (azione === 'accetta') applica(true);
    else if (azione === 'rifiuta' || azione === 'chiudi') applica(false);
    else if (azione === 'salva') applica(interruttore.checked);
    else if (azione === 'personalizza') { pannelloAperto(true); interruttore.focus(); }
  });

  var scelta = leggi();
  if (!scelta) mostra(false);
  else if (scelta.analytics) carica();
})();
