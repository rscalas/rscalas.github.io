(function () {
  /* ── Menu mobile ─────────────────────────────────────────── */
  var btn = document.querySelector('.burger');
  if (btn) {
    btn.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open);
    });
  }

  /* ── Orari in tempo reale ────────────────────────────────── */
  var dataEl = document.getElementById('orari-data');
  var orari = {};
  try { orari = JSON.parse(dataEl.textContent) || {}; } catch (e) {}
  var KEYS = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
  var NOMI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var SOON = 30; // minuti

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(m) { if (m % 1440 === 0 && m > 0) return 'mezzanotte'; m = m % 1440; return Math.floor(m / 60) + ':' + pad(m % 60); }
  function toMin(s) { var p = s.trim().split(':'); return (+p[0]) * 60 + (+p[1]); }
  function iso(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }

  // Data e ora correnti nel fuso dello Studio (indipendente dal fuso del visitatore)
  function nowInZone() {
    var fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: orari.fuso || 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    });
    var p = {};
    fmt.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { date: new Date(Date.UTC(+p.year, +p.month - 1, +p.day)), min: (+p.hour % 24) * 60 + (+p.minute) };
  }

  function isClosure(d) {
    var s = iso(d);
    return (orari.chiusure || []).some(function (c) {
      var r = String(c).split('..');
      return r.length === 2 ? (s >= r[0].trim() && s <= r[1].trim()) : s === r[0].trim();
    });
  }
  var SEDI = orari.sedi || [];

  function slotsFor(d, idx) {
    if (isClosure(d)) return [];
    var list = [];
    (idx === 'all' ? SEDI : [SEDI[idx]]).forEach(function (sede) {
      if (!sede) return;
      ((sede.settimana || {})[KEYS[d.getUTCDay()]] || []).forEach(function (f) {
        var p = f.split('-'); list.push([toMin(p[0]), toMin(p[1])]);
      });
    });
    list.sort(function (a, b) { return a[0] - b[0]; });
    // unisce fasce sovrapposte (vista "tutte le sedi")
    var out = [];
    list.forEach(function (s) { var l = out[out.length - 1]; if (l && s[0] <= l[1]) l[1] = Math.max(l[1], s[1]); else out.push(s.slice()); });
    return out;
  }

  function compute(idx) {
    var now = nowInZone(), today = now.date, cur = now.min;
    var slots = slotsFor(today, idx);
    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      if (cur >= s[0] && cur < s[1]) {
        var left = s[1] - cur;
        if (left <= SOON) return { state: 'soon', text: 'Chiude tra ' + left + ' min' };
        return { state: 'open', text: (s[1] % 1440 === 0 ? 'Aperto ora · fino a mezzanotte' : 'Aperto ora · fino alle ' + hhmm(s[1])) };
      }
    }
    var later = slots.filter(function (s) { return s[0] > cur; })[0];
    if (later) {
      var pausa = slots.some(function (s) { return s[1] <= cur; });
      return { state: 'closed', text: (pausa ? 'Pausa · riapre alle ' : 'Chiuso · apre alle ') + hhmm(later[0]) };
    }
    var prefix = isClosure(today) ? 'Chiuso per festività' : 'Chiuso';
    for (var k = 1; k <= 60; k++) {
      var d = new Date(today.getTime() + k * 864e5);
      var sl = slotsFor(d, idx);
      if (sl.length) {
        var quando = k === 1 ? 'domani' : k < 7 ? NOMI[d.getUTCDay()] : 'il ' + d.getUTCDate() + ' ' + MESI[d.getUTCMonth()];
        return { state: 'closed', text: prefix + ' · riapre ' + quando + ' alle ' + hhmm(sl[0][0]) };
      }
    }
    return { state: 'closed', text: prefix };
  }

  function render() {
    if (!SEDI.length) return;
    var cache = {};
    document.querySelectorAll('[data-open-status]').forEach(function (el) {
      var idx = el.getAttribute('data-sede') || 'all';
      if (idx !== 'all') idx = +idx;
      var st = cache[idx] || (cache[idx] = compute(idx));
      el.classList.remove('is-open', 'is-soon', 'is-closed');
      el.classList.add('is-' + st.state);
      el.querySelector('.open-status__text').textContent = st.text;
    });
    var key = KEYS[nowInZone().date.getUTCDay()];
    document.querySelectorAll('.hours tr').forEach(function (tr) {
      tr.classList.toggle('is-today', tr.getAttribute('data-day') === key);
    });
  }
  render();
  setInterval(render, 30000);

  /* ── Mappa con consenso ──────────────────────────────────── */
  document.querySelectorAll('[data-map-load]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.map__consent');
      var f = document.createElement('iframe');
      f.src = box.getAttribute('data-map-src');
      f.title = 'Mappa della sede';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      box.replaceWith(f);
    });
  });


  /* ── Menu di navigazione: chiudi al clic ─────────────────── */
  document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { document.body.classList.remove('nav-open'); if (btn) btn.setAttribute('aria-expanded', false); }); });

  /* ── Momenti della giornata: evidenzia quello in corso ───── */
  function markMoments() {
    var cur = nowInZone().min;
    document.querySelectorAll('[data-from]').forEach(function (el) {
      var on = cur >= toMin(el.dataset.from) && cur < toMin(el.dataset.to);
      el.classList.toggle('is-now', on);
    });
  }
  markMoments(); setInterval(markMoments, 60000);

  /* ── Menu: filtri, ricerca, categoria attiva, tavolo ─────── */
  var search = document.querySelector('[data-search]');
  var filterBtns = document.querySelectorAll('[data-filter]');
  function applyMenu() {
    var q = search ? search.value.trim().toLowerCase() : '';
    var act = Array.prototype.filter.call(filterBtns, function (b) { return b.getAttribute('aria-pressed') === 'true'; }).map(function (b) { return b.dataset.filter; });
    var any = 0;
    document.querySelectorAll('[data-cat]').forEach(function (cat) {
      var shown = 0;
      cat.querySelectorAll('.item').forEach(function (it) {
        var tags = (it.dataset.tags || '').split(' ');
        var okF = act.every(function (f) { return f === 'veg' ? (tags.indexOf('veg') > -1 || tags.indexOf('vegan') > -1) : tags.indexOf(f) > -1; });
        var okQ = !q || it.dataset.name.indexOf(q) > -1;
        it.hidden = !(okF && okQ); if (!it.hidden) shown++;
      });
      cat.hidden = shown === 0; any += shown;
      var link = document.querySelector('[data-cat-link="' + cat.id + '"]'); if (link) link.hidden = shown === 0;
    });
    var empty = document.querySelector('[data-empty]'); if (empty) empty.hidden = any > 0;
  }
  if (search) search.addEventListener('input', applyMenu);
  filterBtns.forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); applyMenu(); }); });
  var reset = document.querySelector('[data-reset]');
  if (reset) reset.addEventListener('click', function () { search.value = ''; filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); applyMenu(); });

  var catLinks = document.querySelectorAll('[data-cat-link]');
  if (catLinks.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        catLinks.forEach(function (l) {
          var on = l.dataset.catLink === e.target.id;
          l.classList.toggle('is-active', on);
          if (on && l.parentNode.scrollTo) l.parentNode.scrollTo({ left: l.offsetLeft - 16, behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('[data-cat]').forEach(function (c) { spy.observe(c); });
  }
  var params = new URLSearchParams(window.location.search);
  var tableEl = document.querySelector('[data-table]');
  if (tableEl && /^\d{1,3}$/.test(params.get('tavolo') || '')) { tableEl.querySelector('span').textContent = params.get('tavolo'); tableEl.hidden = false; }

  /* ── Codici QR (libreria locale qrcode-generator, MIT) ───── */
  function menuUrl(base, path) {
    var origin = base && base.length ? base.replace(/\/$/, '') : window.location.origin;
    return origin + path;
  }
  function qrSvg(text, cell) {
    var q = qrcode(0, 'M'); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: cell || 6, margin: 4, scalable: true });
  }
  window.addEventListener('load', function () {
    if (typeof qrcode !== 'function') return;
    document.querySelectorAll('[data-qr]').forEach(function (box) {
      var url = menuUrl(box.dataset.qrBase, box.dataset.qrPath);
      box.innerHTML = qrSvg(url);
      var lab = box.parentNode.querySelector('[data-qr-label]'); if (lab) lab.textContent = url.replace(/^https?:\/\//, '');
    });
    var form = document.querySelector('[data-qrform]');
    if (!form) return;
    var urlIn = form.url;
    urlIn.value = menuUrl(urlIn.dataset.defaultBase, urlIn.dataset.defaultPath);
    var tpl = document.getElementById('card-tpl'), wrap = document.querySelector('[data-cards]');
    function build() {
      wrap.innerHTML = '';
      var base = urlIn.value.trim(); if (!base) return;
      var da = Math.max(1, +form.da.value || 1), a = Math.min(200, Math.max(da, +form.a.value || da));
      var list = form.tavoli.checked ? Array.from({ length: a - da + 1 }, function (_, i) { return da + i; }) : [null];
      list.forEach(function (n) {
        var u = base; if (n) u += (u.indexOf('?') > -1 ? '&' : '?') + 'tavolo=' + n;
        var c = tpl.content.cloneNode(true);
        c.querySelector('.tcard__qr').innerHTML = qrSvg(u);
        c.querySelector('.tcard__text').textContent = form.testo.value;
        c.querySelector('.tcard__table').textContent = n ? 'Tavolo ' + n : '';
        wrap.appendChild(c);
      });
    }
    form.addEventListener('input', build); build();
    form.querySelector('[data-print]').addEventListener('click', function () { window.print(); });
    form.querySelectorAll('[data-dl]').forEach(function (b) {
      b.addEventListener('click', function () {
        var svg = wrap.querySelector('.tcard__qr svg'); if (!svg) return;
        var xml = new XMLSerializer().serializeToString(svg);
        var name = 'menu-qr' + (form.tavoli.checked ? '-tavolo-' + form.da.value : '');
        if (b.dataset.dl === 'svg') {
          var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' })); a.download = name + '.svg'; a.click(); return;
        }
        var img = new Image(); img.onload = function () {
          var cv = document.createElement('canvas'); cv.width = cv.height = 1024;
          var ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1024, 1024); ctx.drawImage(img, 0, 0, 1024, 1024);
          cv.toBlob(function (blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.png'; a.click(); });
        };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
      });
    });
  });

  /* ── Comparsa rapida al passaggio ────────────────────────── */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rv = document.querySelectorAll('.moment, .special, .event, .qrcard, .about > div, .visit__info, .head, .cat');
  if ('IntersectionObserver' in window && !reduce) {
    rv.forEach(function (el, i) { el.setAttribute('data-reveal', ''); });
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px 12% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  }
  window.addEventListener('scroll', function () { document.documentElement.classList.toggle('is-scrolled', window.scrollY > 20); }, { passive: true });
})();
