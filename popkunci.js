/* popkunci.js — dipakai bersama oleh semua modul Positif (9 Des 2026).
   1) Popup TIDAK tertutup bila tersentuh/terklik di luar kotak (latar gelap). Tutup lewat ikon silang,
      tombol Batal/Tutup di dalam popup, tombol Esc, atau tombol kembali di HP.
   2) Saat isi popup di-scroll dan ikon silang ikut tergulung ke atas, muncul ikon silang yang
      diam (freeze) di pojok kanan atas popup. Menekannya sama dengan menekan ikon silang aslinya.
   Laci keranjang kasir (.cbd) dikecualikan: tetap tertutup bila latarnya disentuh. */
(function () {
  if (window.__popkunci) return; window.__popkunci = 1;
  var SEL = 'dialog[open],.modal,.ubx:not(.out),[aria-modal="true"]';
  var EXC = '.cbd';

  function tembus(bg) { /* latar popup biasanya gelap transparan / blur */
    var m = String(bg || '').match(/rgba?\(([^)]+)\)/); if (!m) return false;
    var p = m[1].split(','); var a = p.length > 3 ? parseFloat(p[3]) : 1;
    return a > 0 && a < 1;
  }
  function latar(el) {
    if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
    if (el.closest && el.closest(EXC)) return false;
    if (el.matches && el.matches(SEL)) return true;
    var cs = getComputedStyle(el);
    if (cs.position !== 'fixed' || !el.children.length) return false;
    var r = el.getBoundingClientRect();
    if (r.width < innerWidth * 0.9 || r.height < innerHeight * 0.9) return false;
    return tembus(cs.backgroundColor) || (cs.backdropFilter && cs.backdropFilter !== 'none');
  }
  function tahan(e) {
    if (!latar(e.target)) return;
    e.stopImmediatePropagation(); e.stopPropagation();
    if (e.type === 'click') e.preventDefault();
  }
  window.addEventListener('mousedown', tahan, true);
  window.addEventListener('click', tahan, true);

  /* ---------- ikon silang melayang ---------- */
  function vis(el) {
    if (el.tagName === 'DIALOG') return el.open;
    var cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && (el.offsetWidth + el.offsetHeight) > 0;
  }
  function teratas() {
    var L = [].filter.call(document.querySelectorAll(SEL), function (el) { return vis(el) && !(el.closest && el.closest(EXC)); });
    var best = null, bz = -1e9;
    L.forEach(function (el) {
      if (best && best.contains(el)) return;
      var z = parseInt(getComputedStyle(el).zIndex, 10); if (isNaN(z)) z = 0;
      if (z >= bz || (best && el.contains(best))) { bz = z; best = el; }
    });
    return best;
  }
  function silang(pop) {
    var bs = pop.querySelectorAll('button,[role=button]'), i, b, l, t;
    for (i = 0; i < bs.length; i++) {
      b = bs[i]; if (b.id === 'pkx-f') continue;
      l = ((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '')).trim().toLowerCase();
      t = (b.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (/^(tutup|close)$/.test(l) || /(^| )tutup$/.test(l) || /^(×|✕|✖|x|close)$/.test(t) || b.classList.contains('dx')) return b;
    }
    return null;
  }
  function gulir(b, pop) {
    for (var el = b.parentElement; el && el !== document.body; el = el.parentElement) {
      var cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2) return el;
      if (el === pop) break;
    }
    return null;
  }
  var fx = null, asli = null;
  function buat() {
    fx = document.createElement('button'); fx.type = 'button'; fx.id = 'pkx-f';
    fx.setAttribute('aria-label', 'Tutup'); fx.title = 'Tutup'; fx.textContent = '✕';
    fx.style.cssText = 'position:fixed;z-index:2147483000;width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(20,20,20,.92);color:#fff;font-size:18px;line-height:1;cursor:pointer;display:none;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,.45);padding:0';
    fx.addEventListener('click', function (e) { e.stopPropagation(); if (asli) asli.click(); setTimeout(cek, 30); });
    document.body.appendChild(fx);
  }
  function sembunyi() { if (fx) fx.style.display = 'none'; asli = null; }
  function cek() {
    if (!document.body) return;
    var pop = teratas(); if (!pop) return sembunyi();
    var b = silang(pop); if (!b) return sembunyi();
    var sc = gulir(b, pop); if (!sc) return sembunyi();
    var br = b.getBoundingClientRect(), sr = sc.getBoundingClientRect();
    if (br.bottom > sr.top + 2 && br.height > 0) return sembunyi(); /* silang asli masih terlihat */
    if (!fx) buat();
    asli = b;
    fx.style.top = Math.max(6, sr.top + 6) + 'px';
    fx.style.left = Math.min(innerWidth - 46, sr.right - 46) + 'px';
    fx.style.display = 'inline-flex';
  }
  document.addEventListener('scroll', cek, true);
  addEventListener('resize', cek);
  document.addEventListener('click', function () { setTimeout(cek, 30); });
  setInterval(cek, 600);
})();
