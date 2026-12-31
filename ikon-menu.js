/* =====================================================================
   IKON MENU ATAS — SATU-SATUNYA tempat mengatur ikon menu atas Positif.
   Dipakai oleh: inti.js (halaman POS), posbar.js (modul terpisah), pesanan-custom.html (Kaos Custom).
   Ganti ikon: ubah nama di bawah (nama dari fonts.google.com/icons, huruf kecil, spasi jadi garis bawah,
   mis. "Account Circle" -> account_circle). 'kaoscustom' = ikon kustom (SVG) Kaos Custom.
   Kunci = kunci menu (kasir, order, penjualan, produk, bahan, produksi, pesanan, rekap, ordermp, retur, kinerja, makloon, hub, design, stiker).
   Setelah mengubah file ini, naikkan angka ?v= pada ikon-menu.js di inti.js, posbar.js, dan pesanan-custom.html.
   ===================================================================== */
/* Ikon kustom mesin jahit untuk menu Produksi (26 Des 2026). Garis = biasa, badan mesin terisi tipis = menu aktif. */
window.IKONMESIN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="display:block;width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:1.25;stroke-linecap:round;stroke-linejoin:round">'
  + '<path style="fill:currentColor;fill-opacity:calc(var(--ms-f,0)*.35)" d="M3 6.6h14.6a1.4 1.4 0 0 1 1.4 1.4v8.4h-4.9v-5.1H8.8L7.6 13H4.2L3 11.4z"/>'
  + '<path d="M5.9 13v2.2M2 16.4h20v3.8H2zM19 8.6h1.1a1.4 1.4 0 0 1 1.4 1.4v1.2a1.4 1.4 0 0 1-1.4 1.4H19M6 9.1h5.4M14.2 6.6V4M12.9 3.6h2.6"/><circle cx="16.4" cy="10" r="1.1"/></svg>';
window.MENUIKON = {
  beranda:   'home',                  /* Beranda / POS */
  kasir:     'universal_currency',    /* Kasir */
  penjualan: 'monitoring',            /* Penjualan */
  produk:    'package_2',             /* Produk */
  stok:      'box',                   /* Stok Produk */
  bahan:     'stacks',                /* Stok bahan baku */
  produksi:  window.IKONMESIN,        /* Produksi (Jersey / Kaos) — mesin jahit */
  pesanan:   'kaoscustom',            /* Kaos Custom */
  order:     'shopping_bag',          /* Order (dropdown: Marketplace, Rekap Order, Kaos Custom) — Menu Order v1.0 */
  rekap:     'assignment_turned_in',  /* Rekap order */
  retur:     'assignment_return',     /* Retur */
  nota:      'receipt_long',          /* Nota Langganan */
  ordermp:   'storefront',            /* Order Marketplace */
  kinerja:   'badge',                 /* Kinerja */
  makloon:   'moped_package',         /* Makloon */
  keuangan:  'account_balance_wallet', /* Keuangan (30 Des 2026) */
  laba:      'query_stats',           /* Laba Toko (31 Des 2026) */
  harga:     'sell',                  /* List Harga (30 Des 2026) */
  dtf:       'print',                 /* Stok DTF (18 Des 2026) */
  stok:      'inventory_2',           /* grup Stok: Produk, Bahan Baku, DTF (18 Des 2026) */
  hub:       'qr_code_scanner',       /* Positif Hub (aplikasi lain) */
  design:    'palette'        ,       /* Design (dropdown: Mockup, Layout Jersey, Layout Stiker) */
  stiker:    'palette'                /* Layout Stiker */
};

/* =====================================================================
   GAYA DROPDOWN MENU ATAS v1.0 (29 Des 2026) — SATU TEMPAT untuk semua halaman.
   .hubmenu = halaman POS (inti.js) · .pb-menu = modul (posbar.js) · .dmenu = Kaos Custom
   Ubah tampilan dropdown cukup di sini.
   ===================================================================== */
(function () {
  if (document.getElementById('gaya-dropdown')) return;
  var M = 'html body :is(.hubmenu,.pb-menu,.dmenu)', L = 'html[data-theme="light"] body :is(.hubmenu,.pb-menu,.dmenu)', R = ' :is(a,button.acci)';
  var s = document.createElement('style'); s.id = 'gaya-dropdown';
  s.textContent = '@media screen{' +
    M + '{min-width:220px!important;max-width:calc(100vw - 12px);box-sizing:border-box;padding:6px!important;background:#111!important;color:#f4f4f2!important;border:1px solid rgba(212,255,63,.5)!important;border-radius:14px!important;box-shadow:0 0 30px -10px rgba(212,255,63,.5),0 20px 50px rgba(0,0,0,.6)!important}' +
    M + R + '{display:flex!important;align-items:center;gap:12px;box-sizing:border-box;width:100%;min-height:38px;padding:10px!important;border:0;border-radius:10px!important;background:none;color:#f4f4f2;font:600 15px/18px Barlow,system-ui,sans-serif!important;text-decoration:none;white-space:nowrap;cursor:pointer}' +
    M + R + ':is(:hover,:focus-visible){background:rgba(212,255,63,.1)!important;color:#f4f4f2;outline:none}' +
    M + ' a.cur,' + M + ' a.cur:is(:hover,:focus-visible){background:#d4ff3f!important;color:#0a0a0a!important;box-shadow:none!important}' +
    M + ' hr{border:0;border-top:1px solid rgba(255,255,255,.1);margin:4px 2px}' +
    M + ' a .bgn.gb{margin-left:auto}' +
    M + ' .dg,' + M + ' .dg:hover{color:#ff8a8a}' +
    L + '{background:#fff!important;color:#111!important;border-color:rgba(165,185,0,.42)!important;box-shadow:0 18px 44px -12px rgba(0,0,0,.35)!important}' +
    L + R + ',' + L + R + ':is(:hover,:focus-visible){color:#111}' +
    L + R + ':is(:hover,:focus-visible){background:rgba(165,185,0,.1)!important}' +
    L + ' a.cur,' + L + ' a.cur:is(:hover,:focus-visible){background:#d4ff3f!important;color:#0a0a0a!important}' +
    L + ' hr{border-top-color:rgba(0,0,0,.1)}' +
    L + ' .dg,' + L + ' .dg:hover{color:#c62828}' +
    /* tombol Resi & Design tanpa bingkai, sama dengan tombol dropdown lain */
    'html body header nav .hub,html body .pbar .pb-nv.pb-hub{border-color:transparent!important}' +
    '}@media screen and (max-width:860px){' + M + R + '{min-height:44px}}';
  (document.head || document.documentElement).appendChild(s);
})();

/* =====================================================================
   MENU RINGKAS v1.0 (31 Des 2026) — MODE UJI COBA, 7 tombol di menu atas.
   Isi & urutan grup diatur HANYA di sini; dipakai inti.js, posbar.js, pesanan-custom.html (hak akses tetap dicek masing-masing).
   Nyala per perangkat: buka halaman mana saja dengan ?menu=baru · kembali ke menu lama: ?menu=lama atau lewat menu akun.
   Untuk memberlakukan ke semua perangkat: ubah BAWAAN jadi true.
   ===================================================================== */
(function () {
  if (window.MENURINGKAS) return;
  var BAWAAN = false, KUNCI = 'positif_menu_ringkas', v = null;
  try {
    var p = (/[?&]menu=(baru|lama)\b/.exec(location.search) || [])[1];
    if (p) {
      localStorage.setItem(KUNCI, p);
      history.replaceState(history.state, '', location.pathname + location.search.replace(/([?&])menu=(baru|lama)(&|$)/, function (_, a, b, c) { return c ? a : ''; }) + location.hash);
    }
    v = localStorage.getItem(KUNCI);
  } catch (e) { v = p || null; }
  /* kunci: [nama di dropdown, file, nama pendek bila jadi tombol sendiri, kunci ikon] */
  var ITEM = {
    kasir: ['Kasir', 'kasir.html', 'Kasir', 'kasir'],
    ordermp: ['Marketplace', 'order-marketplace.html', 'Marketplace', 'ordermp'],
    rekap: ['Rekap Order', 'rekap-order-custom.html', 'Rekap', 'rekap'],
    pesanan: ['Kaos Custom', 'pesanan-custom.html', 'Kaos Custom', 'pesanan'],
    nota: ['Nota Langganan', 'nota-langganan.html', 'Nota', 'nota'],
    retur: ['Retur', 'retur.html', 'Retur', 'retur'],
    reject: ['Reject', 'retur.html?m=reject', 'Reject', 'retur'],
    produksi: ['Produksi Jersey', 'produksi.html#produksi', 'Produksi', 'produksi'],
    produksiK: ['Produksi Kaos', 'produksi.html#produksiK', 'Produksi', 'produksi'],
    makloon: ['Makloon', 'makloon.html', 'Makloon', 'makloon'],
    app_mockup: ['Mockup', 'mockup.html', 'Mockup', 'design'],
    app_jersey: ['Layout Jersey', 'layout-jersey.html', 'Layout Jersey', 'design'],
    app_layout: ['Layout Stiker', 'LAYOUT_STIKER.html', 'Layout Stiker', 'design'],
    produk: ['Stok Produk', 'produk.html', 'Stok', 'produk'],
    bahan: ['Stok Bahan Baku', 'stok-bahan-baku-v9.html', 'Bahan Baku', 'bahan'],
    dtf: ['Stok DTF', 'dtf.html', 'Stok DTF', 'dtf'],
    app_resi_print: ['Resi Print', 'resi_print.html', 'Resi Print', 'hub'],
    app_resi_video: ['Resi Video Packing', 'resi_video_packing.html', 'Packing', 'hub'],
    app_resi_pickup: ['Resi Pickup Kurir', 'resi_pickup-kurir.html', 'Pickup', 'hub'],
    app_resi_laporan: ['Laporan Resi', 'laporan-resi.html', 'Laporan Resi', 'hub'],
    penjualan: ['Penjualan', 'penjualan.html', 'Penjualan', 'penjualan'],
    keuangan: ['Buku Kas', 'keuangan.html', 'Keuangan', 'keuangan'],
    laba: ['Laba Toko', 'laba-toko.html', 'Laba Toko', 'laba'],
    harga: ['List Harga', 'list-harga.html', 'List Harga', 'harga'],
    kinerja: ['Kinerja', 'kinerja.html', 'Kinerja', 'kinerja']
  };
  /* [kunci grup, nama tombol, kunci ikon, isi]; '-' = garis pemisah */
  var GRUP = [
    ['kasir', 'Kasir', 'kasir', ['kasir']],
    ['order', 'Order', 'order', ['ordermp', 'rekap', 'pesanan', 'nota', '-', 'retur', 'reject']],
    ['produksi', 'Produksi', 'produksi', ['produksi', 'produksiK', '-', 'makloon', '-', 'app_mockup', 'app_jersey', 'app_layout']],
    ['stok', 'Stok', 'stok', ['produk', 'bahan', 'dtf']],
    ['resi', 'Resi', 'hub', ['app_resi_print', 'app_resi_video', 'app_resi_pickup', 'app_resi_laporan']],
    ['uang', 'Keuangan', 'keuangan', ['penjualan', 'keuangan', 'laba', 'harga']],
    ['kinerja', 'Kinerja', 'kinerja', ['kinerja']]
  ];
  /* grup yang boleh dilihat. ada(kunci) -> true/false. isi = kunci & '-' yang sudah dirapikan, n = kunci saja */
  function susun(ada) {
    return GRUP.map(function (g) {
      var a = g[3].filter(function (k) { return k === '-' || ada(k); });
      a = a.filter(function (k, i) { return k !== '-' || (i > 0 && a[i - 1] !== '-' && a.slice(i + 1).some(function (x) { return x !== '-'; })); });
      return { k: g[0], nama: g[1], ikon: g[2], isi: a, n: a.filter(function (k) { return k !== '-'; }) };
    }).filter(function (g) { return g.n.length; });
  }
  function ganti(m) { try { localStorage.setItem(KUNCI, m); } catch (e) { } location.reload(); }
  var on = v ? v === 'baru' : BAWAAN;
  window.MENURINGKAS = { on: on, ITEM: ITEM, susun: susun, ganti: ganti };
  if (!on) return;
  document.documentElement.classList.add('menu-ringkas');
  var H = 'html.menu-ringkas body ', N = H + ':is(header>nav#nav,header.top>nav.mn,.pbar>.pb-nav)', B = N + '>:is(.nv,.pb-nv)', L = '>:is(.nl,.pb-nl)', C = '>:is(.grc,.pb-grc)';
  var s = document.createElement('style'); s.id = 'gaya-ringkas';
  s.textContent = '@media screen{' +
    H + ':is(.clk .cd,.pb-clk .pb-cd,#hdrTema,#btnTheme,[data-pbt].pb-ib,.hib[data-act="temaInfo"]){display:none!important}' +
    H + '.pb-sync:not(.off):not([data-st="off"]) .pb-st{display:none!important}' + H + '.pb-sync:not(.off):not([data-st="off"]) i{margin:0!important}' +
    H + ':is(header,.pbar) #sync[data-st="ok"]{font-size:0!important}' +
    H + ':is(.an,.pb-an){display:inline-block;max-width:120px;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom}' +
    '}@media screen and (min-width:861px){' +
    N + '{gap:3px!important;margin-left:clamp(6px,1.4vw,28px)!important}' + B + '{padding:9px 8px!important;gap:6px!important}' + B + L + '{display:none!important}' +
    '}@media screen and (min-width:1360px){' + B + L + '{display:inline!important}' +
    '}@media screen and (min-width:861px) and (max-width:1439px){' + H + ':is(.an,.pb-an){max-width:84px}' +
    '}@media screen and (min-width:861px) and (max-width:1039px){' + B + C + '{display:none!important}' + N + '{gap:1px!important}' +
    '}@media screen and (max-width:860px){' + H + ':is(.accb .an,.pb-acc .pb-an){display:none!important}' +
    N + '{gap:2px!important;padding:6px 0 0!important;margin-top:0!important}' +
    B + '{flex:1 1 0!important;min-width:0!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;padding:6px 0!important;min-height:46px}' +
    B + L + '{display:block!important;font-size:10.5px!important;line-height:1.1!important;margin:0!important;max-width:100%;overflow:hidden;text-overflow:ellipsis}' +
    B + C + '{display:none!important}' + B + '>.bgn{top:-4px!important;right:2px!important}' +
    '}';
  (document.head || document.documentElement).appendChild(s);
})();
