/* Password gate (client side). Keeps casual visitors out; the files themselves stay public. */
(function () {
  var HASH = 'f5d5b3575b6500bb60715b7bc2f78d81ce05ad83d1aebfaaeafe792cea4d3eb1', SALT = '6d4189de3f98febc', ITER = 250000, KEY = 'jdc-gate-v1';
  try { if (localStorage.getItem(KEY) === HASH) return; } catch (e) {}
  var st = document.createElement('style');
  st.textContent = 'html:not(.jdc-ok) body>*:not(#jdc-gate){display:none!important}'
    + 'html:not(.jdc-ok) body{margin:0;background:#f4f4f4}'
    + '#jdc-gate{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#f4f4f4;font-family:Heebo,system-ui,sans-serif;direction:rtl;z-index:99999}'
    + '#jdc-gate form{width:min(360px,calc(100vw - 32px));background:#fff;border:1px solid #e2e2e2;border-radius:16px;padding:28px 24px;box-shadow:0 0 30px rgba(0,0,0,.05)}'
    + '#jdc-gate h1{margin:0 0 6px;font-size:22px;font-weight:500;color:#000}'
    + '#jdc-gate p{margin:0 0 18px;font-size:16px;color:#6e6e6e}'
    + '#jdc-gate input{box-sizing:border-box;width:100%;height:44px;padding:0 14px;font:inherit;font-size:16px;border:1px solid #c9c9c9;border-radius:10px;direction:ltr;text-align:start}'
    + '#jdc-gate input:focus{outline:2px solid #0068ff;outline-offset:1px}'
    + '#jdc-gate button{margin-top:14px;width:100%;height:44px;font:inherit;font-size:16px;color:#fff;background:#000;border:0;border-radius:90px;cursor:pointer}'
    + '#jdc-gate .err{min-height:20px;margin-top:10px;font-size:14px;color:#b3261e}';
  document.head.appendChild(st);
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function derive(pw) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']).then(function (k) {
      return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(SALT), iterations: ITER, hash: 'SHA-256' }, k, 256);
    }).then(hex);
  }
  function build() {
    var box = document.createElement('div'); box.id = 'jdc-gate';
    box.innerHTML = '<form><h1>קטלוג מדדים חברתיים</h1><p>הכניסה לאתר מוגבלת. הזינו סיסמה.</p>'
      + '<label for="jdc-pw" style="display:none">סיסמה</label><input id="jdc-pw" type="password" autocomplete="current-password" autofocus>'
      + '<div class="err" role="alert" aria-live="polite"></div><button type="submit">כניסה</button></form>';
    document.body.appendChild(box);
    var f = box.querySelector('form'), inp = box.querySelector('input'), err = box.querySelector('.err');
    inp.focus();
    f.addEventListener('submit', function (e) {
      e.preventDefault(); err.textContent = '';
      if (!window.crypto || !crypto.subtle) { err.textContent = 'הדפדפן אינו תומך. פתחו את האתר ב-https.'; return; }
      derive(inp.value).then(function (h) {
        if (h === HASH) { try { localStorage.setItem(KEY, HASH); } catch (x) {} location.reload(); }
        else { err.textContent = 'סיסמה שגויה'; inp.select(); }
      });
    });
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
