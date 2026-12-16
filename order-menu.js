/* =====================================================================
   MENU ORDER v1.0 (16 Des 2026) — satu tempat untuk grup "Order" di menu atas.
   Isi: Marketplace (unggah perlu dikirim) → Rekap Order → Kaos Custom.
   Dipakai oleh: posbar.js (modul terpisah), inti.js (halaman POS), pesanan-custom.html.
   - Urutan & nama item diatur di ITEMS di bawah (hak akses tetap dicek oleh masing-masing menu atas).
   - Menu terakhir yang dibuka disimpan di perangkat (localStorage) dan ditandai "terakhir".
   - HP (lebar ≤ 860px): tampil sebagai panel dari bawah, tutup hanya lewat ikon silang
     (sentuhan di luar panel tidak menutup, sama dengan aturan popup lain).
   ===================================================================== */
(function () {
  if (window.ORDERMENU) return;
  var KEY = 'positif_order_last';
  /* [kunci, label di menu, file, keterangan kecil di panel HP, label pendek di tombol atas] */
  var ITEMS = [
    ['ordermp', 'Marketplace', 'order-marketplace.html', 'Unggah file "perlu dikirim" 5 toko', 'Marketplace'],
    ['rekap', 'Rekap Order', 'rekap-order-custom.html', 'Order custom marketplace & order manual', 'Rekap'],
    ['pesanan', 'Kaos Custom', 'pesanan-custom.html', 'Pesanan kaos custom', 'Kaos Custom']
  ];
  var KEYS = ITEMS.map(function (x) { return x[0]; });
  function last() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function mark(k) { if (KEYS.indexOf(k) < 0) return; try { localStorage.setItem(KEY, k); } catch (e) { } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function isHP() { try { return matchMedia('(max-width:860px)').matches; } catch (e) { return innerWidth <= 860; } }

  var CSS = '' +
    '.om-last{margin-left:auto;padding-left:14px;font-size:11px;font-weight:600;letter-spacing:.02em;opacity:.6;text-transform:lowercase}' +
    '.om-bg{position:fixed;inset:0;z-index:900;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .18s}' +
    '.om-bg.on{opacity:1}' +
    '.om-sh{position:fixed;left:0;right:0;bottom:0;z-index:901;background:#111;color:#f4f4f2;border-top:1.5px solid rgba(212,255,63,.55);border-radius:20px 20px 0 0;box-shadow:0 -10px 40px -12px rgba(212,255,63,.45);padding:14px 14px calc(18px + env(safe-area-inset-bottom));font:15px/1.35 Barlow,system-ui,sans-serif;transform:translateY(100%);transition:transform .22s ease-out}' +
    '.om-bg.on+.om-sh{transform:none}' +
    '.om-sh .om-hd{display:flex;align-items:center;gap:10px;padding:2px 4px 12px}' +
    '.om-sh .om-hd b{font-size:18px;flex:1}' +
    '.om-sh .om-x{position:sticky;top:0;width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#060606;color:#f4f4f2;font:22px/1 sans-serif;cursor:pointer;display:grid;place-items:center}' +
    '.om-sh a{display:flex;align-items:center;gap:12px;padding:14px;margin-top:8px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:#0a0a0a;color:#f4f4f2;text-decoration:none}' +
    '.om-sh a .om-i{display:flex;flex-direction:column;min-width:0;flex:1}.om-sh a .om-i b{font-size:17px}.om-sh a .om-i span{font-size:13px;color:#8f8f8a;margin-top:2px}' +
    '.om-sh a.cur{background:#d4ff3f;border-color:#d4ff3f;color:#0a0a0a}.om-sh a.cur .om-i span{color:#2b3300}' +
    '.om-sh a .om-last{padding-left:8px}' +
    'html[data-theme=light] .om-sh{background:#fff;color:#111}html[data-theme=light] .om-sh a{background:#f6f6f4;color:#111;border-color:rgba(0,0,0,.1)}';
  function style() {
    if (document.getElementById('om-css')) return;
    var s = document.createElement('style'); s.id = 'om-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* daftar item yang boleh dibuka: ok = function(kunci) -> true/false */
  function list(ok) { return ITEMS.filter(function (x) { return !ok || ok(x[0]); }); }

  /* isi dropdown (komputer): link <a>. opt.href(kunci, file) boleh mengganti alamat; opt.attr(kunci, file) menambah atribut */
  function links(ok, active, opt) {
    opt = opt || {}; var L = last();
    return list(ok).map(function (x) {
      var h = opt.href ? opt.href(x[0], x[2]) : x[2], at = opt.attr ? ' ' + opt.attr(x[0], x[2]) : '';
      return '<a role="menuitem" href="' + esc(h) + '"' + at + (x[0] === active ? ' class="cur"' : '') + '>' + esc(x[1]) +
        (x[0] === L && x[0] !== active ? '<span class="om-last">terakhir</span>' : '') + '</a>';
    }).join('');
  }

  var bg = null, sh = null;
  function close() {
    if (!sh) return; var b = bg, s = sh; bg = sh = null;
    b.classList.remove('on'); setTimeout(function () { b.remove(); s.remove(); }, 230);
    document.removeEventListener('keydown', onKey, true);
  }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
  /* panel dari bawah (HP). opt.go(kunci, file) dipanggil saat item diketuk (bawaan: pindah halaman) */
  function sheet(ok, active, opt) {
    opt = opt || {}; style(); close();
    var L = last();
    bg = document.createElement('div'); bg.className = 'om-bg';
    sh = document.createElement('div'); sh.className = 'om-sh'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', 'Order');
    sh.innerHTML = '<div class="om-hd"><b>Order</b><button class="om-x" type="button" aria-label="Tutup">×</button></div>' +
      list(ok).map(function (x) {
        return '<a href="' + esc(x[2]) + '" data-k="' + x[0] + '"' + (x[0] === active ? ' class="cur"' : '') + '><span class="om-i"><b>' + esc(x[1]) + '</b><span>' + esc(x[3]) + '</span></span>' +
          (x[0] === L && x[0] !== active ? '<span class="om-last">terakhir</span>' : '') + '</a>';
      }).join('');
    /* sentuhan di luar panel sengaja tidak menutup — hanya ikon silang / Esc */
    bg.addEventListener('click', function (e) { e.stopPropagation(); });
    sh.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('.om-x')) { close(); return; }
      var a = e.target.closest('a[data-k]'); if (!a) return;
      if (opt.go) { e.preventDefault(); var k = a.dataset.k, f = a.getAttribute('href'); close(); opt.go(k, f); }
    });
    document.body.appendChild(bg); document.body.appendChild(sh);
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(function () { if (bg) bg.classList.add('on'); });
  }

  style();
  window.ORDERMENU = { ITEMS: ITEMS, KEYS: KEYS, has: function (k) { return KEYS.indexOf(k) >= 0; }, label: function (k) { var x = ITEMS.filter(function (i) { return i[0] === k; })[0]; return x ? x[4] : ''; }, list: list, links: links, sheet: sheet, close: close, mark: mark, last: last, isHP: isHP };
})();
