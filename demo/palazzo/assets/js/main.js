(function () {
  /* ── Menu mobile ─────────────────────────────────────────── */
  var btn = document.querySelector('.burger');
  if (btn) {
    btn.addEventListener('click', function () {
      var head = document.querySelector('.masthead');
      document.documentElement.style.setProperty('--mnav-top', head.getBoundingClientRect().bottom + 'px');
      var open = document.body.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open);
    });
  }

  /* ── Schede aree di attività ─────────────────────────────── */
  document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    function select(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on);
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        e.preventDefault();
        var next = tabs[(i + n + tabs.length) % tabs.length];
        select(next); next.focus();
      });
    });
  });

  /* ── Orari in tempo reale ────────────────────────────────── */
  var dataEl = document.getElementById('orari-data');
  var orari = {};
  try { orari = JSON.parse(dataEl.textContent) || {}; } catch (e) {}
  var KEYS = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
  var NOMI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var SOON = 30; // minuti

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(m) { return Math.floor(m / 60) + ':' + pad(m % 60); }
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

  function slotsFor(d) {
    if (isClosure(d)) return [];
    var list = (orari.settimana || {})[KEYS[d.getUTCDay()]] || [];
    return list.map(function (f) { var p = f.split('-'); return [toMin(p[0]), toMin(p[1])]; })
               .sort(function (a, b) { return a[0] - b[0]; });
  }

  function compute() {
    var now = nowInZone(), today = now.date, cur = now.min;
    var slots = slotsFor(today);
    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      if (cur >= s[0] && cur < s[1]) {
        var left = s[1] - cur;
        if (left <= SOON) return { state: 'soon', text: 'Chiude tra ' + left + ' min' };
        return { state: 'open', text: 'Aperto ora · chiude alle ' + hhmm(s[1]) };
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
      var sl = slotsFor(d);
      if (sl.length) {
        var quando = k === 1 ? 'domani' : k < 7 ? NOMI[d.getUTCDay()] : 'il ' + d.getUTCDate() + ' ' + MESI[d.getUTCMonth()];
        return { state: 'closed', text: prefix + ' · riapre ' + quando + ' alle ' + hhmm(sl[0][0]) };
      }
    }
    return { state: 'closed', text: prefix };
  }

  function todayLabel() {
    var now = nowInZone(), key = KEYS[now.date.getUTCDay()];
    if (isClosure(now.date)) return 'Oggi: chiusura straordinaria';
    var list = (orari.settimana || {})[key] || [];
    if (list.length) return 'Oggi: ' + list.join(' · ').replace(/-/g, '–');
    var nota = (orari.note || {})[key];
    return nota ? 'Oggi: ' + nota.toLowerCase() : 'Oggi: chiuso';
  }

  function render() {
    if (!orari.settimana) return;
    var st = compute();
    document.querySelectorAll('[data-open-status]').forEach(function (el) {
      el.classList.remove('is-open', 'is-soon', 'is-closed');
      el.classList.add('is-' + st.state);
      el.querySelector('.open-status__text').textContent = st.text;
    });
    document.querySelectorAll('[data-today-hours]').forEach(function (el) { el.textContent = todayLabel(); });
    var key = KEYS[nowInZone().date.getUTCDay()];
    document.querySelectorAll('.hours tr, .chart__row').forEach(function (tr) {
      tr.classList.toggle('is-today', tr.getAttribute('data-day') === key);
    });
    var cur = nowInZone().min, pct = (cur - 420) / 840 * 100;
    document.querySelectorAll('[data-chart]').forEach(function (c) {
      c.style.setProperty('--now', (pct < 0 || pct > 100 ? -10 : pct) + '%');
    });
  }
  render();
  setInterval(render, 30000);

  /* ── Mappa con consenso ──────────────────────────────────── */
  document.querySelectorAll('[data-map-load]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.mapframe__consent');
      var f = document.createElement('iframe');
      f.src = box.getAttribute('data-map-src');
      f.title = 'Mappa della sede';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      box.replaceWith(f);
    });
  });

})();
