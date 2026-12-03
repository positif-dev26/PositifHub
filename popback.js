/* popback.js — tombol back (mouse/browser/HP) menutup popup, bukan meninggalkan halaman.
   Dipakai bersama oleh semua modul Positif. Cara kerja:
   - tiap popup yang terbuka (dialog / .modal / keranjang) diberi satu entri riwayat;
   - back = entri itu terbuang -> popup teratas ditutup, halaman tetap di tempat;
   - popup ditutup lewat tombolnya sendiri -> entri dibuang lagi supaya riwayat tidak menumpuk. */
(function () {
  if (window.__popback) return; window.__popback = 1;
  var SEL = 'dialog[open],.modal,.cbd.open,.ubx:not(.out)';   // .ubx = kotak alert/konfirmasi/prompt dari inti.js
  var pushed = 0, quiet = 0, busy = false;

  function vis(el) {
    if (el.tagName === 'DIALOG') return el.open;
    var cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && (el.offsetWidth + el.offsetHeight) > 0;
  }
  function opens() { return [].filter.call(document.querySelectorAll(SEL), vis); }
  function topmost(list) {
    var best = null, bz = -1e9;
    list.forEach(function (el) {
      var z = parseInt(getComputedStyle(el).zIndex, 10); if (isNaN(z)) z = 0;
      if (z >= bz) { bz = z; best = el; }   // seri: yang paling akhir di DOM menang
    });
    return best;
  }
  function sync() {
    if (busy) return; busy = true;
    try {
      var n = opens().length;
      while (pushed < n) { history.pushState({ __pb: 1 }, ''); pushed++; }
      if (pushed > n) { var d = pushed - n; pushed = n; quiet++; history.go(-d); setTimeout(function () { if (quiet) quiet--; }, 700); }
    } catch (e) { } finally { busy = false; }
  }
  function findBtn(el) {
    var bs = el.querySelectorAll('button,[role=button],a.btn'), i, b, t;
    for (i = 0; i < bs.length; i++) {
      b = bs[i]; t = ((b.getAttribute('aria-label') || '') + '|' + (b.textContent || '')).replace(/\s+/g, ' ').trim().toLowerCase();
      if (/(^|\|)(×|✕|x|tutup|batal|tidak|close|kembali)$/.test(t) || b.classList.contains('dx')) return b;
    }
    return null;
  }
  function closeTop(el) {
    if (el.classList.contains('ubx')) {   // alert/konfirmasi/prompt: back = Batal (alert biasa = OK)
      var ub = el.querySelector('[data-r="0"]') || el.querySelector('[data-r="1"]');
      if (ub) { ub.click(); return; }
    }
    if (el.tagName === 'DIALOG') {
      var b = findBtn(el);
      if (b) { b.click(); return; }
      var ev = new Event('cancel', { cancelable: true }); el.dispatchEvent(ev);
      if (!ev.defaultPrevented) el.close();
      return;
    }
    el.click();   // klik latar = perilaku bawaan popup (termasuk konfirmasi "buang perubahan?")
    setTimeout(function () { if (vis(el)) { var b = findBtn(el); if (b) b.click(); } }, 0);
  }

  addEventListener('popstate', function () {
    if (quiet) { quiet--; return; }      // mundur otomatis dari sync()
    if (!pushed) return;                 // tidak ada popup: biarkan perilaku asli
    pushed--;                            // entri popup sudah terbuang oleh back
    var el = topmost(opens());
    if (el) closeTop(el);
    setTimeout(sync, 350);               // popup tidak jadi tertutup (mis. batal): pasang entri lagi
  });
  new MutationObserver(sync).observe(document.documentElement,
    { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'open', 'style'] });
  addEventListener('pageshow', function (e) { if (e.persisted) { pushed = 0; quiet = 0; sync(); } });
})();
