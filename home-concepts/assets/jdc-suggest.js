/* jdc-suggest.js — the header search's auto-suggest (section 4.1 of the UX decisions), shared by all the Figma-language sketches.
   - Attaches itself to the header search form (form.find). One mixed list, ranked by relevance; every row names its type (תוצאה / מדד / שימוש)
     and carries a line of context; the last row opens the full results page ("הצגת כל התוצאות").
   - Reads the catalog from window.JDC_GRAPH (loads ../../prototype-client/assets/graph-data.js when a page has not).
   - Keyboard: ↓ ↑ move, Enter opens the marked row (or the full results), Esc closes.
   - A usage opens the Impact Outcome's relations with that usage preselected (?v=r&u=n); an outcome or indicator opens its page on פרטים.
   DOM API only (no innerHTML). Self-injecting CSS. Uses the page's own font variables when they exist. */
(function () {
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  function url(rel) { return new URL(rel, SRC).href; }
  var MAX = 7;
  var RESULTS = '../s8-figma/index.html';
  var NODE = '../node-figma/index.html';
  var TYPE = { outcome: 'תוצאה', indicator: 'מדד', composite: 'מדד מורכב', usage: 'שימוש' };

  /* the sample usages (the same six the relations screens show) */
  var USES = [
    ['תכנית "צעד קדימה" למשפחות בסיכון', 'אשלים – עמותות הג׳וינט', 'שימוש במדד לצורך מעקב שנתי אחר התקדמות משפחות בתכנית.', 'תכנית'],
    ['דוח מדיניות: מיפוי מצוקה בקרב ילדים 2024', 'משרד הרווחה והביטחון החברתי', 'הצומת משמש כבסיס להגדרת אזורי עדיפות לאומית.', 'דוח מדיניות'],
    ['מחקר הערכה: השפעת תכניות קהילתיות', 'מכון ברוקדייל', 'שימוש כמדד תוצאה מרכזי בהערכת תכנית.', 'מחקר'],
    ['תכנית עירונית לחוסן קהילתי', 'עיריית ירושלים · אגף הרווחה', 'מעקב אחר שיעורים בשכונות היעד.', 'תכנית'],
    ['תכנית "החינוך לעתיד" במוסדות חינוך', 'המרכז להעצמת הילדים', 'בדיקת השפעת התכניות על ילדים בשכונות חלשות.', 'תכנית'],
    ['דוח שנתי: מצב הרווחה בישראל', 'המוסד לביטוח לאומי', 'הדוח משתמש בצומת לתיאור מגמות לאורך זמן.', 'דוח מדיניות']
  ];

  var CSS = [
    '.jsg { position: fixed; z-index: 90; box-sizing: border-box; padding: 8px; direction: rtl; background: #fff; border: 1.283px solid var(--hair, #E4E4E4); border-radius: 22px; box-shadow: 0 8px 40px rgba(0,0,0,.12); font-family: var(--afek, inherit); color: #000; text-align: start; }',
    '.jsg[hidden] { display: none; }',
    '.jsg__row { display: grid; grid-template-columns: auto 1fr; column-gap: 12px; row-gap: 2px; align-items: center; padding: 10px 12px; border-radius: 14px; cursor: pointer; }',
    '.jsg__row:hover, .jsg__row.is-on { background: #F6F6F6; }',
    '.jsg__tag { grid-row: span 2; align-self: start; display: inline-flex; align-items: center; height: 24px; padding: 0 10px; margin-top: 1px; border: 1px solid rgba(0,0,0,.22); border-radius: 90px; font-size: 14px; white-space: nowrap; background: #fff; }',
    '.jsg__t { font-size: 16px; font-weight: 400; line-height: 24px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }',
    '.jsg__t b { font-weight: 700; }',
    '.jsg__c { font-size: 14px; line-height: 20px; color: #6E6E6E; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }',
    '.jsg__all { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 6px; padding: 12px 12px 10px; border-top: 1px solid var(--hair, #E4E4E4); border-radius: 0 0 14px 14px; font-size: 16px; font-weight: 600; cursor: pointer; }',
    '.jsg__all:hover, .jsg__all.is-on { background: #F6F6F6; }',
    '.jsg__all svg { width: 16px; height: 16px; flex: none; fill: none; stroke: #000; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }',
    '.jsg__none { padding: 16px 14px 12px; font-size: 16px; line-height: 24px; }',
    '.jsg__head { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px 4px; font-size: 14px; font-weight: 600; color: #6E6E6E; }',
    '.jsg__clr { font-size: 14px; font-weight: 400; color: #0068FF; } .jsg__clr:hover { opacity: .75; }',
    '.jsg__recent { grid-template-columns: auto 1fr; align-items: center; } .jsg__recent svg { width: 16px; height: 16px; fill: none; stroke: #6E6E6E; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; } .jsg__recent .jsg__t { color: #3C3C3C; }',
    '.jsg__none small { display: block; margin-top: 2px; font-size: 14px; color: #6E6E6E; }'
  ].join('\n');

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[֑-ׇ]/g, '').replace(/["'׳״”“]/g, '').replace(/\s+/g, ' ').trim(); }

  var G = null, ITEMS = null, loading = false, waiters = [];
  function withGraph(cb) {
    if (window.JDC_GRAPH) { G = window.JDC_GRAPH; return cb(); }
    waiters.push(cb); if (loading) return; loading = true;
    var s = document.createElement('script'); s.src = url('../../prototype-client/assets/graph-data.js');
    s.onload = function () { G = window.JDC_GRAPH; var w = waiters.splice(0); w.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }
  function items() {
    if (ITEMS) return ITEMS;
    G = G || window.JDC_GRAPH; if (!G) return [];   /* the catalog is not loaded yet */
    ITEMS = []; var outs = [];
    G.nodes.forEach(function (n) {
      if (n.child) return;
      var name = n.name.join(' '), dom = G.domains[n.domain] || '';
      ITEMS.push({
        type: n.kind, id: n.id, name: name, nname: norm(name),
        hay: norm([name, n.desc, n.topic, n.sub, dom, n.pop].join(' ')),
        ctx: [dom, n.topic].filter(Boolean).join(' › ') + (n.pop ? ' · ' + n.pop : ''),
        desc: n.desc || '', pop: n.pop || '', domain: n.domain, domName: dom, cat: [dom, n.topic, n.sub].filter(Boolean).join(' › '),   /* the full results page shows these too */
        href: url(NODE + '?id=' + encodeURIComponent(n.id) + '&v=d')
      });
      if (n.kind === 'outcome') outs.push(n);
    });
    /* a usage is contextual (section 3): it is documented under the nodes it covers. The sketch gives each node one to two of the six sample usages (the same deterministic spread the full-node page uses),
       and a search matches a usage when its own text matches OR the name of one of its nodes does (all words within ONE node, never across nodes) */
    function hash(str) { var h = 7; for (var k = 0; k < str.length; k++) h = (h * 31 + str.charCodeAt(k)) % 9973; return h; }
    var altOf = USES.map(function () { return []; });
    ITEMS.forEach(function (it) { if (it.type === 'usage') return; var h = hash(it.id); altOf[h % USES.length].push(it.hay); if (h % 5 === 0) altOf[(h >> 2) % USES.length].push(it.hay); });
    USES.forEach(function (u, i) {
      var target = outs[i % Math.max(1, outs.length)];
      ITEMS.push({
        alt: altOf[i],
        type: 'usage', name: u[0], nname: norm(u[0]), hay: norm([u[0], u[1], u[2], u[3]].join(' ')),
        ctx: u[1] + ' · ' + u[3],
        desc: u[2], org: u[1], utype: u[3],
        href: url(NODE + '?id=' + encodeURIComponent(target ? target.id : 'w1-1') + '&v=r&u=' + i)   /* the Impact Outcome's relations, this usage preselected */
      });
    });
    return ITEMS;
  }
  var RANK = { outcome: 0, indicator: 1, composite: 1, usage: 2 };
  function search(q) {
    var toks = norm(q).split(' ').filter(Boolean); if (!toks.length) return [];
    var hits = [];
    items().forEach(function (it) {
      function has(hay) { return toks.every(function (t) { return hay.indexOf(t) > -1; }); }
      var own = has(it.hay); if (!own && !(it.alt && it.alt.some(has))) return;
      var score = !own ? 3 : it.nname.indexOf(toks[0]) === 0 ? 0 : toks.every(function (t) { return it.nname.indexOf(t) > -1; }) ? 1 : 2;   /* a usage found only through its nodes ranks after the direct matches */
      hits.push({ it: it, score: score });
    });
    hits.sort(function (a, b) { return a.score - b.score || RANK[a.it.type] - RANK[b.it.type] || a.it.name.localeCompare(b.it.name, 'he'); });
    return hits.map(function (h) { return h.it; });
  }
  /* the matched words in bold (DOM API) */
  function mark(parent, text, toks) {
    var low = text.toLowerCase(), spans = [];
    toks.forEach(function (t) { var i = low.indexOf(t); if (i > -1) spans.push([i, i + t.length]); });
    spans.sort(function (a, b) { return a[0] - b[0]; });
    var pos = 0; spans.forEach(function (s) { if (s[0] < pos) return; if (s[0] > pos) parent.appendChild(document.createTextNode(text.slice(pos, s[0]))); parent.appendChild(el('b', '', text.slice(s[0], s[1]))); pos = s[1]; });
    if (pos < text.length) parent.appendChild(document.createTextNode(text.slice(pos)));
  }

  /* recent searches (kept in this browser; seeded for the demo): shown when the field is focused with (almost) nothing typed - as in the client prototype's search.js */
  var RECENT_KEY = 'jdc-recent-searches-v1', RECENT_SEED = ['עוני', 'בדידות', 'תעסוקת בני נוער'];
  function recents() { try { var v = JSON.parse(localStorage.getItem(RECENT_KEY)); if (Array.isArray(v)) return v; } catch (e) { /* ignore */ } return RECENT_SEED.slice(); }
  function saveRecents(list) { try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch (e) { /* not remembered */ } }
  function addRecent(q) { q = (q || '').trim(); if (q.length < 2) return; saveRecents([q].concat(recents().filter(function (x) { return x !== q; })).slice(0, 5)); }

  function attach(form) {
    var inp = form.querySelector('input'); if (!inp || form.__jsg) return; form.__jsg = true;
    if (!document.getElementById('jsg-css')) { var st = el('style'); st.id = 'jsg-css'; st.textContent = CSS; document.head.appendChild(st); }
    var box = el('div', 'jsg'); box.hidden = true; box.id = 'jsg-' + Math.random().toString(36).slice(2, 7); box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', 'הצעות חיפוש'); document.body.appendChild(box);
    inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-expanded', 'false'); inp.setAttribute('aria-controls', box.id); inp.setAttribute('aria-autocomplete', 'list');
    var rows = [], cur = -1, total = 0, closeT = 0;

    function place() {
      var r = form.getBoundingClientRect(), w = Math.max(440, Math.min(520, innerWidth - 24));
      var left = r.left + r.width / 2 < innerWidth / 2 ? r.left : r.right - w;   /* flush with the field's near edge */
      box.style.width = w + 'px'; box.style.left = Math.max(12, Math.min(innerWidth - w - 12, left)) + 'px'; box.style.top = (r.bottom + 8) + 'px';
    }
    function close() { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); cur = -1; }
    function mood(i) { rows.forEach(function (r, k) { r.classList.toggle('is-on', k === i); r.setAttribute('aria-selected', String(k === i)); }); cur = i; if (rows[i]) { inp.setAttribute('aria-activedescendant', rows[i].id); rows[i].scrollIntoView({ block: 'nearest' }); } else inp.removeAttribute('aria-activedescendant'); }
    /* Enter opens the FULL RESULTS unless a row was marked with the arrow keys: a pointer resting where the list appears only hovers a row (CSS), it never selects it */
    function go(href) { addRecent(inp.value); location.href = href; }
    function allHref() { return url(RESULTS + '?q=' + encodeURIComponent(inp.value.trim())); }

    function renderRecents() {
      var list = recents(); rows = []; box.textContent = ''; cur = -1;
      if (!list.length) { close(); return; }
      var head = el('div', 'jsg__head'); head.appendChild(el('span', '', 'חיפושים אחרונים'));
      var clr = el('button', 'jsg__clr', 'ניקוי'); clr.type = 'button'; clr.addEventListener('click', function (e) { e.stopPropagation(); saveRecents([]); close(); inp.focus(); }); head.appendChild(clr); box.appendChild(head);
      list.forEach(function (term, i) {
        var r = el('div', 'jsg__row jsg__recent'); r.id = box.id + '-r' + i; r.setAttribute('role', 'option'); r.setAttribute('aria-selected', 'false');
        var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('aria-hidden', 'true');
        ['M12 7v5l3 2', 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5'].forEach(function (d) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); sv.appendChild(p); }); r.appendChild(sv);
        r.appendChild(el('div', 'jsg__t', term)); r.__term = term;
        r.addEventListener('click', function () { pick(term); });
        box.appendChild(r); rows.push(r);
      });
      place(); box.hidden = false; inp.setAttribute('aria-expanded', 'true');
    }
    /* choosing a recent search fills the field and shows its suggestions; it does not leave the page */
    function pick(term) { inp.value = term; open(); inp.focus(); }
    function render() {
      var q = inp.value.trim();
      if (q.length < 2) { renderRecents(); return; }   /* suggestions start from the 2nd typed character */
      var toks = norm(q).split(' ').filter(Boolean), res = search(q); total = res.length; rows = []; box.textContent = '';
      res.slice(0, MAX).forEach(function (it, i) {
        var r = el('div', 'jsg__row'); r.id = box.id + '-o' + i; r.setAttribute('role', 'option'); r.setAttribute('aria-selected', 'false');
        r.appendChild(el('span', 'jsg__tag', TYPE[it.type]));
        var t = el('div', 'jsg__t'); mark(t, it.name, toks); r.appendChild(t); r.appendChild(el('div', 'jsg__c', it.ctx));
        r.addEventListener('click', function () { go(it.href); });
        box.appendChild(r); rows.push(r); r.__href = it.href;
      });
      if (!res.length) {
        var n = el('div', 'jsg__none', 'לא נמצאו תוצאות עבור "' + q + '"'); n.appendChild(el('small', '', 'נסו מילה אחרת או חלק קצר יותר מהשם.')); box.appendChild(n);
      } else {
        var all = el('div', 'jsg__all'); all.id = box.id + '-all'; all.setAttribute('role', 'option'); all.setAttribute('aria-selected', 'false');
        all.appendChild(el('span', '', 'הצגת כל התוצאות (' + total + ')'));
        var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('aria-hidden', 'true'); var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M15 6l-6 6 6 6'); sv.appendChild(p); all.appendChild(sv);
        all.__href = allHref(); all.addEventListener('click', function () { go(all.__href); });
        box.appendChild(all); rows.push(all);
      }
      cur = -1; place(); box.hidden = false; inp.setAttribute('aria-expanded', 'true');
    }
    function open() { withGraph(render); }

    inp.addEventListener('input', open);
    inp.addEventListener('focus', open);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (box.hidden) { open(); return; } if (!rows.length) return; e.preventDefault(); mood(e.key === 'ArrowDown' ? (cur + 1) % rows.length : (cur - 1 + rows.length) % rows.length); return; }
      if (e.key === 'Enter') { e.preventDefault(); if (cur > -1 && rows[cur] && rows[cur].__term) pick(rows[cur].__term); else if (cur > -1 && rows[cur]) go(rows[cur].__href); else if (inp.value.trim()) go(allHref()); }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (inp.value.trim()) go(allHref()); });
    box.addEventListener('mousedown', function (e) { e.preventDefault(); });   /* clicking a row must not take the focus away first */
    inp.addEventListener('blur', function () { clearTimeout(closeT); closeT = setTimeout(close, 120); });
    document.addEventListener('click', function (e) { if (!e.target.isConnected) return;   /* a row that re-rendered the list while it was clicked (a recent search) is no outside click */
      if (!box.hidden && !box.contains(e.target) && !form.contains(e.target)) close(); });
    window.addEventListener('resize', function () { if (!box.hidden) place(); });
    window.addEventListener('scroll', function () { if (!box.hidden) place(); }, true);
  }

  window.JDCSuggest = { attach: attach, search: function (q) { return search(q); } };
  function auto() { var f = document.querySelector('form.find'); if (f) attach(f); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
