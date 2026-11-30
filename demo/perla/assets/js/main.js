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
        return { state: 'open', text: 'Aperto ora · fino alle ' + hhmm(s[1]) };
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
    var now = nowInZone(), key = KEYS[now.date.getUTCDay()];
    document.querySelectorAll('.hours tr, .agenda__day').forEach(function (tr) {
      tr.classList.toggle('is-today', tr.getAttribute('data-day') === key);
    });
    document.querySelectorAll('[data-agenda]').forEach(function (ag) {
      var a = +ag.getAttribute('data-start'), b = +ag.getAttribute('data-end');
      var pct = (now.min - a) / (b - a) * 100;
      ag.style.setProperty('--now', (pct < 0 || pct > 100 ? -10 : pct) + '%');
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


  /* ── Filtri prestazioni ──────────────────────────────────── */
  document.querySelectorAll('[data-filters]').forEach(function (group) {
    var target = group.closest('.sec').querySelector('[data-filter-target]');
    group.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      group.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var f = b.getAttribute('data-filter');
      target.querySelectorAll('[data-cat]').forEach(function (card) { card.hidden = !(f === 'tutte' || card.getAttribute('data-cat') === f); });
    });
  });

  /* ── Sedi a schede ───────────────────────────────────────── */
  document.querySelectorAll('[data-places]').forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    function select(t) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!n) return;
        e.preventDefault(); var nx = tabs[(i + n + tabs.length) % tabs.length]; select(nx); nx.focus();
      });
    });
  });

  /* ── Barra prenotazione → piattaforma esterna o modulo ───── */
  document.querySelectorAll('[data-bookbar]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var url = form.getAttribute('data-url');
      if (url) { window.open(url, '_blank', 'noopener'); return; }
      var q = new URLSearchParams({ prestazione: form.prestazione.value, sede: form.sede.value });
      window.location.href = form.getAttribute('data-fallback') + '?' + q.toString();
    });
  });
  var pre = document.querySelector('[data-prefill]');
  if (pre && window.location.search) {
    var params = new URLSearchParams(window.location.search);
    ['prestazione', 'sede'].forEach(function (k) { var v = params.get(k); if (v && pre[k]) pre[k].value = v; });
  }

  /* ── Autoesame ABCDE (solo nel browser, nessun dato inviato) ─ */
  document.querySelectorAll('[data-selfcheck]').forEach(function (box) {
    var res = box.querySelector('.selfcheck__result');
    box.addEventListener('change', function () {
      var n = box.querySelectorAll('input:checked').length;
      res.classList.toggle('is-alert', n > 0);
      res.querySelector('[data-result-none]').hidden = n > 0;
      res.querySelector('[data-result-some]').hidden = n === 0;
    });
  });
})();
