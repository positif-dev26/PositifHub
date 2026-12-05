/* tema.js — mode terang/gelap bersama untuk SEMUA modul Positif.
   Pasang paling awal di <head> tiap halaman:  <script src="tema.js"></script>
   (posbar.js & inti.js juga memuatnya otomatis kalau halaman lupa memasang.)
   - Pilihan disimpan di localStorage 'positif_theme' ('dark' | 'light'), jadi
     pindah modul, buka ulang, atau buka tab lain tetap memakai mode yang sama.
   - Tombol tema (#hdrTema di inti.js, [data-pbt] di posbar.js) memanggil POSTHEME.toggle().
   - Ikon tombol: sedang gelap -> ikon matahari (ketuk = terang); sedang terang -> ikon bulan (ketuk = gelap). */
(function () {
  if (window.POSTHEME) return;
  var KEY = 'positif_theme', root = document.documentElement;
  function load() { try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; } }
  function cur() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

  /* file CSS mode terang: dimuat sekali, di folder yang sama dengan tema.js */
  (function () {
    if (document.querySelector('link[data-tema-terang]')) return;
    var base = '', ss = document.getElementsByTagName('script');
    for (var i = 0; i < ss.length; i++) { var m = (ss[i].getAttribute('src') || '').match(/^(.*?)tema\.js/); if (m) { base = m[1]; break; } }
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'tema-terang.css?v=7'; l.setAttribute('data-tema-terang', '1');
    (document.head || root).appendChild(l);
  })();

  function fixLogo() {
    /* logo-positif.png (huruf putih berbingkai hitam) terbaca di kedua mode */
    var lg = document.getElementById('lg');
    if (lg && lg.getAttribute('src') !== 'logo-positif.png') { lg.src = 'logo-positif.png'; lg.style.filter = 'none'; }
  }
  function icons() {
    var light = cur() === 'light', ic = light ? 'dark_mode' : 'light_mode', t = light ? 'Ganti ke mode gelap' : 'Ganti ke mode terang';
    var bs = document.querySelectorAll('#hdrTema,[data-pbt],[data-act="temaInfo"]');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i], s = b.querySelector('.pb-ico,.ico,.ms');
      if (s && s.textContent !== ic) s.textContent = ic;
      if (b.title !== t) { b.title = t; b.setAttribute('aria-label', t); }
    }
  }
  function apply(mode, save) {
    if (mode !== 'light') mode = 'dark';
    root.setAttribute('data-theme', mode);
    root.style.colorScheme = mode;
    var mt = document.querySelectorAll('meta[name="theme-color"]');
    if (!mt.length && document.head) { var m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); mt = [m]; }
    for (var i = 0; i < mt.length; i++) mt[i].setAttribute('content', mode === 'light' ? '#f3f3ef' : '#060606');
    fixLogo();
    if (save) { try { localStorage.setItem(KEY, mode); } catch (e) { } }
    icons();
    try { window.dispatchEvent(new CustomEvent('positif-theme', { detail: mode })); } catch (e) { }
  }
  window.POSTHEME = {
    get: cur,
    set: function (m) { apply(m, true); },
    toggle: function () { apply(cur() === 'light' ? 'dark' : 'light', true); return cur(); }
  };
  apply(load(), false);

  /* tab/jendela lain mengganti tema -> ikut berganti */
  addEventListener('storage', function (e) { if (e.key === KEY) apply(load(), false); });
  /* halaman kembali dari cache (back/forward) */
  addEventListener('pageshow', function () { apply(load(), false); });
  /* tombol tema dibangun belakangan lewat JS -> ikonnya disamakan */
  var raf = 0;
  try {
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; icons(); fixLogo(); }); })
      .observe(root, { childList: true, subtree: true });
  } catch (e) { }
})();
