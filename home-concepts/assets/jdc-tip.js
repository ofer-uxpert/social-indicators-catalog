/* A simple tooltip for the map-control bars (.ctl). Reads each button's aria-label, so the words live in one place.
   It is a single fixed bubble appended to <body>, because the bar clips its content (overflow hidden) and would cut a child bubble off.
   Self-injecting: no markup is needed, just include the script. Shows on hover (after a short pause) and on keyboard focus; hides on leave, press and scroll. */
(function () {
  if (window.JDCTip) return; window.JDCTip = true;
  var css = document.createElement('style');
  css.textContent = '.jdc-tip{position:fixed;z-index:80;max-width:240px;padding:6px 12px;border-radius:9px;background:#000;color:#fff;font-size:14px;line-height:20px;font-weight:400;font-family:inherit;white-space:nowrap;pointer-events:none;opacity:0;transform:translateY(3px);transition:opacity .12s ease,transform .12s ease}'
    + '.jdc-tip.is-on{opacity:1;transform:none}'
    + '@media (prefers-reduced-motion:reduce){.jdc-tip{transition:none}}';
  document.head.appendChild(css);
  var tip = document.createElement('div'); tip.className = 'jdc-tip'; tip.setAttribute('aria-hidden', 'true'); tip.dir = 'rtl';
  document.body.appendChild(tip);
  var cur = null, timer = 0;
  function hide() { clearTimeout(timer); timer = 0; cur = null; tip.classList.remove('is-on'); }
  function show(btn) {
    var t = btn.getAttribute('aria-label'); if (!t) return;
    tip.textContent = t; tip.style.left = '0px'; tip.style.top = '0px';
    var r = btn.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    var x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = r.top - h - 8;
    if (y < 8) y = r.bottom + 8;   /* no room above: below */
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.classList.add('is-on');
  }
  function target(e) { return e.target && e.target.closest ? e.target.closest('.ctl button[aria-label], .cx[aria-label]') : null; }
  document.addEventListener('mouseover', function (e) { var b = target(e); if (b === cur) return; hide(); if (!b) return; cur = b; timer = setTimeout(function () { show(b); }, 280); });
  document.addEventListener('mouseout', function (e) { var b = target(e); if (b && !(e.relatedTarget && b.contains(e.relatedTarget))) hide(); });
  document.addEventListener('focusin', function (e) { var b = target(e); if (b && b.matches(':focus-visible')) { cur = b; show(b); } });
  document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', hide, true);
  window.addEventListener('scroll', hide, true); window.addEventListener('blur', hide);
})();
