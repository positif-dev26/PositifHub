/* =====================================================================
   MENU ORDER v1.1 (29 Des 2026) — satu tempat untuk isi grup "Order" di menu atas.
   Dipakai oleh: posbar.js (modul terpisah), inti.js (halaman POS), pesanan-custom.html.
   - Urutan & nama item diatur di ITEMS (hak akses tetap dicek oleh masing-masing menu atas).
   - v1.1: tanda "terakhir" dan panel bawah di HP dihapus; tampilan sama dengan dropdown lain (gaya di ikon-menu.js).
   ===================================================================== */
(function () {
  if (window.ORDERMENU) return;
  /* [kunci, label di menu, file, keterangan, label pendek di tombol atas] */
  var ITEMS = [
    ['ordermp', 'Marketplace', 'order-marketplace.html', 'Unggah file "perlu dikirim" 5 toko', 'Marketplace'],
    ['rekap', 'Rekap Order', 'rekap-order-custom.html', 'Order custom marketplace & order manual', 'Rekap'],
    ['pesanan', 'Kaos Custom', 'pesanan-custom.html', 'Pesanan kaos custom', 'Kaos Custom']
  ];
  var KEYS = ITEMS.map(function (x) { return x[0]; });
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* daftar item yang boleh dibuka: ok = function(kunci) -> true/false */
  function list(ok) { return ITEMS.filter(function (x) { return !ok || ok(x[0]); }); }

  /* isi dropdown: link <a>. opt.href(kunci, file) boleh mengganti alamat; opt.attr(kunci, file) menambah atribut */
  function links(ok, active, opt) {
    opt = opt || {};
    return list(ok).map(function (x) {
      var h = opt.href ? opt.href(x[0], x[2]) : x[2], at = opt.attr ? ' ' + opt.attr(x[0], x[2]) : '';
      return '<a role="menuitem" href="' + esc(h) + '"' + at + (x[0] === active ? ' class="cur"' : '') + '>' + esc(x[1]) + '</a>';
    }).join('');
  }
  function label(k) { var x = ITEMS.filter(function (i) { return i[0] === k; })[0]; return x ? x[4] : ''; }

  /* mark, last, isHP: hanya supaya halaman versi lama yang masih tersimpan di perangkat tidak error */
  window.ORDERMENU = { ITEMS: ITEMS, KEYS: KEYS, has: function (k) { return KEYS.indexOf(k) >= 0; }, label: label, list: list, links: links, mark: function () { }, last: function () { return ''; }, isHP: function () { return false; } };
})();
