/* jdc-chat.js — the "נשאל את ה-AI" popup of the Figma-language sketches (the prototype's O1, in the new visual language). Mock answers only: no AI backend.
   - Opens from the header AI button (button.ai); also JDCChat.toggle(), or a link with ?chat=open&ask=...
   - A working surface, not a modal: it floats, stays open while the user clicks the page, can be moved by its header (double click resets),
     resized by its edges and corners, and remembers its place and size. The thread survives page changes (sessionStorage).
   - Carries the current screen as context: a removable "מסך נוכחי" chip inside the field, and a one-click way to put it back.
   - Answers link to catalog screens (found with the header search's index when it is loaded).
   DOM API only (no innerHTML). Self-injecting CSS. */
(function () {
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  function url(rel) { return new URL(rel, SRC).href; }
  var KEY = 'jdc-chat-fig-v1', GEOM = 'jdc-chat-fig-geom-v1', MIN_W = 360, MIN_H = 380;
  var GREETING = 'שלום! אני כאן כדי לעזור לכם להתמצא בקטלוג, או למצוא כיוון מהיר לחקירה. במה אוכל לסייע?';
  var SUGGEST = ['איך משתמשים בקטלוג הזה?', 'אילו מדדים מתאימים למניעת נשירה מבית ספר?'];
  var RESULTS = '../s8-figma/index.html';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var ICON = {
    spark: 'M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3z|M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z',
    close: 'M6 6l12 12M18 6L6 18', send: 'M19 12H5M11 6l-6 6 6 6', chev: 'M15 6l-6 6 6 6', plus: 'M12 5v14M5 12h14'
  };

  var CSS = [
    '.jc { position: fixed; z-index: 95; left: 24px; top: 84px; width: 400px; height: min(620px, calc(100vh - 108px)); box-sizing: border-box; display: flex; flex-direction: column; direction: rtl; background: #fff; border: 1.283px solid var(--hair, #E4E4E4); border-radius: 22px; box-shadow: 0 8px 40px rgba(0,0,0,.14); font-family: var(--afek, inherit); color: #000; overflow: hidden; }',
    '.jc[hidden] { display: none; }',
    '.jc.is-gesture { user-select: none; }',
    '.jc__head { flex: none; display: flex; align-items: center; gap: 10px; padding: 12px 14px 12px 12px; border-bottom: 1px solid var(--hair, #E4E4E4); cursor: grab; touch-action: none; }',
    '.jc.is-gesture .jc__head { cursor: grabbing; }',
    '.jc__badge { flex: none; width: 32px; height: 32px; border-radius: 50%; background: #000; display: grid; place-items: center; }',
    '.jc__badge svg { width: 17px; height: 17px; fill: none; stroke: #fff; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }',
    '.jc__title { flex: 1; min-width: 0; font-size: 17px; font-weight: 600; }',
    '.jc__x { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; cursor: pointer; background: transparent; border: 0; transition: background .2s; }',
    '.jc__x:hover { background: #F0F0F0; } .jc__x svg { width: 18px; height: 18px; fill: none; stroke: #000; stroke-width: 1.8; stroke-linecap: round; }',
    '.jc__thread { flex: 1; min-height: 0; overflow: auto; display: flex; flex-direction: column; gap: 10px; padding: 16px 16px 8px; scrollbar-width: thin; scrollbar-color: #C9C9C9 transparent; }',
    '.jc__msg { max-width: 88%; padding: 10px 14px; border-radius: 18px; font-size: 16px; line-height: 24px; white-space: pre-wrap; }',
    '.jc__msg--ai { align-self: flex-start; background: #F6F6F6; border-start-start-radius: 6px; }',
    '.jc__msg--user { align-self: flex-end; background: #000; color: #fff; border-end-end-radius: 6px; }',
    '.jc__msg p { margin: 0; }',
    '.jc__typing { display: inline-flex; gap: 5px; align-items: center; height: 24px; } .jc__typing i { width: 7px; height: 7px; border-radius: 50%; background: #9A9A9A; animation: jcb 1s infinite ease-in-out; } .jc__typing i:nth-child(2) { animation-delay: .15s; } .jc__typing i:nth-child(3) { animation-delay: .3s; }',
    '@keyframes jcb { 0%, 80%, 100% { transform: translateY(0); opacity: .5; } 40% { transform: translateY(-4px); opacity: 1; } }',
    '.jc__list { display: grid; gap: 6px; margin-top: 8px; }',
    '.jc__card { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: #fff; border: 1px solid rgba(0,0,0,.14); border-radius: 14px; color: inherit; text-decoration: none; transition: border-color .2s, background .2s; }',
    '.jc__card:hover { border-color: #000; } .jc__card svg { width: 16px; height: 16px; flex: none; fill: none; stroke: #000; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }',
    '.jc__card span { flex: 1; min-width: 0; display: grid; } .jc__card b { font-size: 15px; font-weight: 600; line-height: 22px; } .jc__card small { font-size: 14px; color: #6E6E6E; line-height: 20px; }',
    '.jc__more { display: inline-block; margin-top: 8px; font-size: 15px; color: #0068FF; text-decoration: none; } .jc__more:hover { opacity: .75; }',
    '.jc__sugg { align-self: flex-start; max-width: 92%; text-align: start; padding: 8px 14px; font-size: 15px; line-height: 22px; background: #fff; border: 1px solid rgba(0,0,0,.22); border-radius: 18px; cursor: pointer; transition: border-color .2s, background .2s; font-family: inherit; } .jc__sugg:hover { border-color: #000; background: #F6F6F6; }',
    '.jc__ctx { flex: none; padding: 0 16px; } .jc__ctxadd { display: inline-flex; align-items: center; gap: 6px; margin: 4px 0 8px; padding: 4px 10px 4px 12px; max-width: 100%; font-size: 14px; color: #3C3C3C; background: #fff; border: 1px dashed #9A9A9A; border-radius: 90px; cursor: pointer; font-family: inherit; } .jc__ctxadd:hover { border-color: #000; } .jc__ctxadd svg { width: 14px; height: 14px; flex: none; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; } .jc__ctxadd span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .jc__ctxadd[hidden] { display: none; }',
    '.jc__form { flex: none; display: flex; align-items: center; gap: 10px; padding: 6px 14px 14px; }',
    '.jc__field { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; height: 48px; padding: 0 8px 0 16px; background: #fff; border: 1px solid rgba(0,0,0,.22); border-radius: 90px; transition: border-color .2s; } .jc__field:focus-within { border-color: #000; }',
    '.jc__chip { flex: none; display: inline-flex; align-items: center; gap: 2px; height: 28px; padding: 0 4px 0 10px; font-size: 14px; background: #F0F0F0; border-radius: 90px; white-space: nowrap; } .jc__chip[hidden] { display: none; } .jc__chip button { width: 22px; height: 22px; display: grid; place-items: center; border-radius: 50%; border: 0; background: transparent; cursor: pointer; } .jc__chip button:hover { background: #fff; } .jc__chip svg { width: 12px; height: 12px; fill: none; stroke: #000; stroke-width: 2; stroke-linecap: round; }',
    '.jc__in { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: 400 16px var(--afek, inherit); padding: 0 4px; }',
    '.jc__in::placeholder { color: #6E6E6E; opacity: 1; }',
    '.jc__send { flex: none; width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; background: #000; border: 0; cursor: pointer; transition: opacity .2s; } .jc__send:hover { opacity: .8; } .jc__send svg { width: 20px; height: 20px; fill: none; stroke: #fff; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }',
    '.jc__grip { position: absolute; z-index: 2; touch-action: none; } .jc__grip--r { top: 14px; bottom: 14px; right: -4px; width: 10px; cursor: ew-resize; } .jc__grip--l { top: 14px; bottom: 14px; left: -4px; width: 10px; cursor: ew-resize; } .jc__grip--b { left: 14px; right: 14px; bottom: -4px; height: 10px; cursor: ns-resize; } .jc__grip--br { right: -4px; bottom: -4px; width: 18px; height: 18px; cursor: nwse-resize; } .jc__grip--bl { left: -4px; bottom: -4px; width: 18px; height: 18px; cursor: nesw-resize; }',
    '.jc-backdrop { position: fixed; inset: 0; z-index: 94; background: rgba(0,0,0,.38); -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px); animation: jcf .16s ease-out both; } .jc-backdrop[hidden] { display: none; }',
    '.jc--modal { left: 50% !important; top: 50% !important; transform: translate(-50%, -50%); width: min(560px, calc(100vw - 32px)) !important; height: min(680px, calc(100vh - 64px)) !important; }',
    '.jc--modal .jc__grip { display: none; } .jc--modal .jc__head { cursor: default; }',
    '@keyframes jcf { from { opacity: 0; } to { opacity: 1; } }',
    '@media (prefers-reduced-motion: reduce) { .jc__typing i, .jc-backdrop { animation: none; } }'
  ].join('\n');

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ico(name) { var s = document.createElementNS(SVGNS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); ICON[name].split('|').forEach(function (d) { var p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', d); s.appendChild(p); }); return s; }
  function context() { return (document.body.dataset.context || document.title || '').split(' · ')[0]; }

  var panel, thread, input, chip, ctxAdd, ctxOn = true, messages = [], dragging = null, aiBtn = null, backdrop = null;
  function isModal() { return document.body.dataset.chatModal === 'true'; }   /* the home page: the chat opens as a centred modal, as the prototype's Discover does */
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(messages)); } catch (e) { /* the thread is just not kept */ } }

  /* ---------- rendering ---------- */
  function cardEl(c) { var a = el('a', 'jc__card'); a.href = c.href; var t = el('span'); t.appendChild(el('b', '', c.title)); t.appendChild(el('small', '', c.meta)); a.appendChild(t); a.appendChild(ico('chev')); return a; }
  function msgEl(m) {
    if (m.role === 'user') return el('div', 'jc__msg jc__msg--user', m.text);
    var d = el('div', 'jc__msg jc__msg--ai'); d.appendChild(el('p', '', m.text));
    if (m.cards && m.cards.length) { var l = el('div', 'jc__list'); m.cards.forEach(function (c) { l.appendChild(cardEl(c)); }); d.appendChild(l); }
    if (m.link) { var a = el('a', 'jc__more', m.link.label); a.href = m.link.href; d.appendChild(a); }
    return d;
  }
  function render() {
    thread.textContent = '';
    thread.appendChild(msgEl({ role: 'ai', text: GREETING }));
    if (!messages.length) SUGGEST.forEach(function (s) { var b = el('button', 'jc__sugg', s); b.type = 'button'; b.addEventListener('click', function () { send(s); }); thread.appendChild(b); });
    messages.forEach(function (m) { thread.appendChild(msgEl(m)); });
    thread.scrollTop = thread.scrollHeight;
  }

  /* ---------- the mock answers ---------- */
  var matchedQ = '';   /* the words that found the items: the extended search opens with them */
  function hits(q) {
    matchedQ = q; if (!window.JDCSuggest) return [];
    var r = JDCSuggest.search(q); if (r.length) return r;
    var words = q.split(/\s+/).filter(function (w) { return w.length > 2; });   /* then word by word */
    for (var i = 0; i < words.length; i++) { r = JDCSuggest.search(words[i]); if (r.length) { matchedQ = words[i]; return r; } }
    return [];
  }
  function answer(q) {
    if (q === SUGGEST[0]) return { text: 'הקטלוג עוזר לבחור מדדים חברתיים: מתחילים מתחום, בוחנים תוצאות ומדדים ואת הקשרים ביניהם, ומשווים אפשרויות. אפשר להתחיל מהחיפוש למעלה או ממפת התחום.', cards: [] };
    var r = hits(q.replace(/[?!.,]/g, ' ').replace(/\s+/g, ' ').trim());
    if (!r.length) return { text: 'לא מצאתי התאמה מדויקת לשאלה. נסו לנסח אחרת, או חפשו בקטלוג לפי נושא, אוכלוסייה או שם מדד.', cards: [] };
    return {
      text: q === SUGGEST[1] ? 'הנה כמה תוצאות ומדדים רלוונטיים שיכולים לעניין אתכם:' : 'מצאתי כמה פריטים רלוונטיים בקטלוג:',
      cards: r.slice(0, 3).map(function (it) { return { title: it.name, meta: it.type === 'usage' ? it.ctx : (it.ctx.split(' › ')[0] + ' · ' + ({ outcome: 'תוצאה', indicator: 'מדד', composite: 'מדד מורכב' }[it.type] || '')), href: it.href }; }),
      link: { href: url(RESULTS + '?q=' + encodeURIComponent(matchedQ)), label: 'חיפוש מורחב בקטלוג' }
    };
  }
  function send(text) {
    text = (text || '').trim(); if (!text) return;
    var useCtx = ctxOn; messages.push({ role: 'user', text: text }); save(); render(); input.value = '';
    var typ = el('div', 'jc__msg jc__msg--ai'); typ.setAttribute('aria-label', 'ה-AI מקליד'); var tp = el('span', 'jc__typing'); tp.appendChild(el('i')); tp.appendChild(el('i')); tp.appendChild(el('i')); typ.appendChild(tp); thread.appendChild(typ); thread.scrollTop = thread.scrollHeight;
    setTimeout(function () {
      var a = answer(text);
      messages.push({ role: 'ai', text: (useCtx ? 'בהתבסס על ההקשר הנוכחי (' + context() + '): ' : '') + a.text, cards: a.cards, link: a.link }); save(); render();
    }, 650);
  }

  /* ---------- place and size: movable, resizable, remembered ---------- */
  function readGeom() { try { return JSON.parse(localStorage.getItem(GEOM)); } catch (e) { return null; } }
  function saveGeom(g) { try { localStorage.setItem(GEOM, JSON.stringify(g)); } catch (e) { /* not remembered */ } }
  function clamp(g) { var vw = innerWidth, vh = innerHeight; g.w = Math.max(MIN_W, Math.min(g.w, vw)); g.h = Math.max(MIN_H, Math.min(g.h, vh)); g.l = Math.max(0, Math.min(g.l, vw - g.w)); g.t = Math.max(0, Math.min(g.t, vh - g.h)); return g; }
  function apply(g) { g = clamp(g); panel.style.left = g.l + 'px'; panel.style.top = g.t + 'px'; panel.style.width = g.w + 'px'; panel.style.height = g.h + 'px'; return g; }
  function current() { var r = panel.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; }
  function reset() { try { localStorage.removeItem(GEOM); } catch (e) { /* ignore */ } ['left', 'top', 'width', 'height'].forEach(function (k) { panel.style[k] = ''; }); }
  function gesture(e, mode) {
    if (e.button !== undefined && e.button !== 0) return; if (panel.classList.contains('jc--modal')) return; e.preventDefault();   /* the modal stays in the middle */
    var st = current(), sx = e.clientX, sy = e.clientY; panel.classList.add('is-gesture');
    function mv(ev) {
      var dx = ev.clientX - sx, dy = ev.clientY - sy, g = { l: st.l, t: st.t, w: st.w, h: st.h };
      if (mode === 'move') { g.l += dx; g.t += dy; }
      else {
        if (mode.indexOf('r') > -1) g.w = st.w + dx;   /* the right edge is a screen edge: dragging it right grows the width from the left side */
        if (mode.indexOf('l') > -1) { g.w = st.w - dx; g.l = st.l + dx; }
        if (mode.indexOf('b') > -1) g.h = st.h + dy;
        if (g.w < MIN_W) { if (mode.indexOf('l') > -1) g.l -= MIN_W - g.w; g.w = MIN_W; }
      }
      dragging = apply(g);
    }
    function up() { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); panel.classList.remove('is-gesture'); if (dragging) saveGeom(dragging); dragging = null; }
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
  }

  function build() {
    if (!document.getElementById('jc-css')) { var st = el('style'); st.id = 'jc-css'; st.textContent = CSS; document.head.appendChild(st); }
    thread = el('div', 'jc__thread'); thread.setAttribute('role', 'log'); thread.setAttribute('aria-live', 'polite');
    input = el('input', 'jc__in'); input.type = 'text'; input.placeholder = 'כתבו הודעה...'; input.setAttribute('aria-label', 'הודעה ל-AI'); input.autocomplete = 'off';
    chip = el('span', 'jc__chip'); chip.appendChild(el('span', '', 'מסך נוכחי')); var cx = el('button'); cx.type = 'button'; cx.setAttribute('aria-label', 'הסרת הקשר המסך'); cx.appendChild(ico('close')); chip.appendChild(cx);
    ctxAdd = el('button', 'jc__ctxadd'); ctxAdd.type = 'button'; ctxAdd.hidden = true; ctxAdd.appendChild(ico('plus')); ctxAdd.appendChild(el('span', '', 'בקשר למסך הנוכחי: ' + context()));
    cx.addEventListener('click', function () { ctxOn = false; chip.hidden = true; ctxAdd.hidden = false; });
    ctxAdd.addEventListener('click', function () { ctxOn = true; chip.hidden = false; ctxAdd.hidden = true; input.focus(); });
    var field = el('div', 'jc__field'); field.appendChild(chip); field.appendChild(input);
    var send_ = el('button', 'jc__send'); send_.type = 'submit'; send_.setAttribute('aria-label', 'שליחה'); send_.appendChild(ico('send'));
    var form = el('form', 'jc__form'); form.appendChild(field); form.appendChild(send_); form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
    var close = el('button', 'jc__x'); close.type = 'button'; close.setAttribute('aria-label', 'סגירה'); close.appendChild(ico('close')); close.addEventListener('click', hide);
    var badge = el('span', 'jc__badge'); badge.appendChild(ico('spark'));
    var head = el('div', 'jc__head'); head.title = 'גררו להזזה · לחיצה כפולה לאיפוס'; head.appendChild(badge); head.appendChild(el('span', 'jc__title', 'שיחה עם ה-AI')); head.appendChild(close);
    head.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; gesture(e, 'move'); });
    head.addEventListener('dblclick', function (e) { if (!e.target.closest('button')) reset(); });
    panel = el('section', 'jc'); panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'שיחה עם ה-AI');
    var ctxRow = el('div', 'jc__ctx'); ctxRow.appendChild(ctxAdd);
    panel.appendChild(head); panel.appendChild(thread); panel.appendChild(ctxRow); panel.appendChild(form);
    ['r', 'l', 'b', 'br', 'bl'].forEach(function (d) { var g = el('div', 'jc__grip jc__grip--' + d); g.setAttribute('aria-hidden', 'true'); g.addEventListener('pointerdown', function (e) { gesture(e, d); }); panel.appendChild(g); });
    document.body.appendChild(panel);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden && (panel.contains(document.activeElement) || document.activeElement === document.body)) hide(); });
    window.addEventListener('resize', function () { if (!panel.hidden && panel.style.width && !isModal()) saveGeom(apply(current())); });
    panel.addEventListener('keydown', function (e) {   /* in the modal, Tab stays inside it */
      if (e.key !== 'Tab' || !panel.classList.contains('jc--modal')) return;
      var f = panel.querySelectorAll('button:not([hidden]), a[href], input'); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  function show() {
    if (!panel) build();
    messages = load(); render();
    if (isModal()) {
      ['left', 'top', 'width', 'height'].forEach(function (k) { panel.style[k] = ''; });
      panel.classList.add('jc--modal'); panel.setAttribute('aria-modal', 'true');
      if (!backdrop) { backdrop = el('div', 'jc-backdrop'); backdrop.addEventListener('click', hide); document.body.insertBefore(backdrop, panel); }
      backdrop.hidden = false; panel.hidden = false;
    } else { panel.hidden = false; var g = readGeom(); if (g) apply(g); }
    if (aiBtn) aiBtn.setAttribute('aria-expanded', 'true');
    input.focus();
  }
  function hide() { if (panel) panel.hidden = true; if (backdrop) backdrop.hidden = true; if (aiBtn) { aiBtn.setAttribute('aria-expanded', 'false'); aiBtn.focus(); } }
  function toggle() { if (!panel || panel.hidden) show(); else hide(); }
  window.JDCChat = { show: show, hide: hide, toggle: toggle, start: function (q) { show(); send(q); } };

  function auto() {
    aiBtn = document.querySelector('button.ai');
    if (aiBtn) { aiBtn.setAttribute('aria-expanded', 'false'); aiBtn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); }); }
    var p = new URLSearchParams(location.search);
    if (p.get('chat') === 'open') { show(); if (p.get('ask')) send(p.get('ask')); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
