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
   MENU RINGKAS v1.3 (31 Des 2026) — berlaku untuk semua akun, 7 tombol di menu atas.
   v1.1: menu atas abu tua, baris kedua (pita) abu lebih gelap berisi tombol pilihan halaman, submenu kiri seragam pola Buku Kas
   dengan nomor versi di bawahnya, jam dihapus, tombol muat ulang & akun sama tinggi. Pengaturan tiap halaman: HAL di bawah.
   Isi & urutan grup diatur HANYA di sini; dipakai inti.js, posbar.js, pesanan-custom.html (hak akses tetap dicek masing-masing).
   v1.3: baris abu khusus tombol (tanpa judul), semua isinya setinggi 44px; halaman tanpa tombol & tanpa submenu tidak memakai baris abu.
   v1.2: jadi bawaan di semua perangkat (BAWAAN = true). Kembali ke menu lama per perangkat: ?menu=lama atau lewat menu akun; ?menu=baru untuk balik lagi.
   Mengembalikan semua perangkat ke menu lama: ubah BAWAAN jadi false.
   ===================================================================== */
(function () {
  if (window.MENURINGKAS) return;
  var BAWAAN = true, KUNCI = 'positif_menu_ringkas', v = null;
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
  /* tiap halaman: [nama halaman (untuk menu akun), pemilih baris tombol yang diletakkan di pita ('' = halaman tanpa pita), nomor versi]
     NAIKKAN NOMOR VERSI DI SINI setiap halaman direvisi: tampil di bawah submenu kiri dan di menu akun. */
  var HAL = {
    'kasir': ['Kasir', '.pos>section>.bar.fn', '1.0'],
    'penjualan': ['Penjualan', '#pbody>.rw>.rfu', '1.3'],
    'produk': ['Stok Produk', '#pbody>.pfh,#pbody>.sk2>.pfh,#pbody>.pfh+.bar.fn', '1.4'],
    'produksi': ['Produksi', '#pbody>.sk2>.pbar,#pbody>.pfh,#pbody>.rw>.rwtab', '2.2'],
    'pengaturan': ['Pengaturan', '#pbody>.pfh,#ubody .akt,.sdw>.sdtop', '1.1'],
    'laporan-harian': ['Laporan Harian', '.lh-w>.lh-h', '1.0'],
    'jadwal-harian': ['Jadwal Harian', '#view>.ph', '1.4'],
    'pesanan-custom': ['Kaos Custom', '.content>.pfh', '2.3'],
    'rekap-order-custom': ['Rekap Order', '.srcrow,#pbody>.tbar', '2.1'],
    'order-marketplace': ['Order Marketplace', '#app>.top', '1.6'],
    'nota-langganan': ['Nota Langganan', '#custBar', '2.1'],
    'retur': [/[?&]m=reject/.test(location.search) ? 'Reject' : 'Retur', '#view>.ph1,#view>.ph1:not(:has(input,button))+.chs', '5.1'],
    'makloon': ['Makloon', '.content>.mkc', '1.9'],
    'keuangan': ['Keuangan', '#app>.atas', '1.2'],
    'laba-toko': ['Laba Toko', '#app>.atas', '1.0'],
    'list-harga': ['List Harga', '#app>.atas', '1.7'],
    'kinerja': ['Kinerja', '#v>.wst', '2.12'],
    'stok-bahan-baku-v9': ['Stok Bahan Baku', '.app>header', '9.0'],
    'dtf': ['Stok DTF', '#app .fbar', '1.8'],
    'laporan-resi': ['Laporan Resi', 'main>.top', '1.1'],
    'resi_print': ['Resi Print', '', '1.0'],
    'resi_video_packing': ['Resi Video Packing', '', '1.1'],
    'resi_pickup-kurir': ['Resi Pickup Kurir', '', '1.0'],
    'mockup': ['Mockup', '', '1.4'],
    'layout-jersey': ['Layout Jersey', 'body>header', '6.1'],
    'LAYOUT_STIKER': ['Layout Stiker', '#tb', '1.4']
  };
  var hal = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, ''), I = HAL[hal];
  window.MENURINGKAS = { on: on, ITEM: ITEM, susun: susun, ganti: ganti, versi: I ? I[0] + ' v' + I[2] : '' };
  /* pembungkus tombol pilihan (.segx) tidak mengubah tampilan menu lama */
  var s0 = document.createElement('style'); s0.textContent = '.segx{display:contents}'; (document.head || document.documentElement).appendChild(s0);
  if (!on) return;
  var root = document.documentElement, body = 'html.menu-ringkas body ';
  root.classList.add('menu-ringkas'); var ADA = !!(I && I[1]); if (ADA) root.classList.add('ada-pita');
  var P = ADA ? 68 : 0; /* tinggi pita */
  var BAR = body + ':is(body>header.noprint,header.top,.pbar:has(>.pb-nav))', N = body + ':is(header>nav#nav,header.top>nav.mn,.pbar>.pb-nav)', B = N + '>:is(.nv,.pb-nv)', L = '>:is(.nl,.pb-nl)', C = '>:is(.grc,.pb-grc)';
  BAR = 'html.menu-ringkas :is(body>header.noprint,header.top,.pbar:has(>.pb-nav))';
  var R = body + ':is(nav#rail,nav.rail,aside.rail,nav#tabs,.prod>.ptabs.rl,.shell>.side):not([hidden])', RB = R + ' :is(button,a.ti)';
  var S = I && I[1] ? body + ':is(' + I[1] + ')' : '';
  var SG = ':is(.seg,.segx,.wst>nav,.views,.chips,.rfg.pil)';
  var css = '#pita{display:none}@media screen{' +
    body + '.segx{display:inline-flex}' +
    /* 1. menu atas abu tua */
    BAR + '{background:#1d1e20!important;border-bottom:1px solid rgba(255,255,255,.12)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    B + ':not(.on){color:#c3c3bf!important}' +
    'html.menu-ringkas[data-theme="light"] :is(body>header.noprint,header.top,.pbar:has(>.pb-nav)){background:#dfdfda!important;border-bottom-color:rgba(0,0,0,.14)!important}' +
    'html.menu-ringkas[data-theme="light"] body :is(header>nav#nav,header.top>nav.mn,.pbar>.pb-nav)>:is(.nv,.pb-nv):not(.on){color:#4c4c47!important}' +
    /* 2. pojok kanan: titik status, muat ulang, akun (sama tinggi), tanpa jam */
    body + ':is(.clk,.pb-clk,#hdrTema,#btnTheme,[data-pbt].pb-ib,.hib[data-act="temaInfo"]){display:none!important}' +
    body + ':is(.pb-tools,header>#sync){margin-left:auto!important}' + body + '.pb-tools{gap:10px!important}' +
    body + '.pb-sync:not(.off):not([data-st="off"]) .pb-st{display:none!important}' + body + '.pb-sync:not(.off):not([data-st="off"]) i{margin:0!important}' +
    body + ':is(body>header.noprint,header.top,.pbar) #sync[data-st="ok"]{font-size:0!important}' +
    BAR + ' :is(.hib,.pb-ib,.accb,.pb-acc,.pb-tools>:is(.ib,.ico)){height:40px!important;min-height:0!important;box-sizing:border-box!important;padding-top:0!important;padding-bottom:0!important;border:1px solid rgba(212,255,63,.35)!important;border-radius:12px!important}' +
    BAR + ' :is(.hib,.pb-ib,.pb-tools>:is(.ib,.ico)){width:40px!important;display:inline-grid;place-items:center;padding:0!important}' +
    'html.menu-ringkas:not([data-theme="light"]) ' + ':is(body>header.noprint,header.top,.pbar:has(>.pb-nav)) :is(.hib,.pb-ib,.accb,.pb-acc,.pb-tools>:is(.ib,.ico)){background:rgba(0,0,0,.28)!important}' +
    body + ':is(.an,.pb-an){display:inline-block;max-width:120px;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom}' +
    body + ':is(#btnMuat,.ibtn[title="Muat ulang"]){display:none!important}' +
    /* kotak pilihan (select): Safari mengabaikan tinggi & jarak pada gaya bawaannya, jadi digambar sendiri supaya sama tinggi dengan isian lain */
    body + 'select:not([multiple],[size],.si select){-webkit-appearance:none!important;appearance:none!important;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 fill=%27none%27 stroke=%27%238f8f8a%27 stroke-width=%271.8%27%3E%3Cpath d=%27M2.5 4.5 6 8l3.5-3.5%27/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 10px center!important;background-size:12px 12px!important;padding-right:28px!important}' +
    /* 3. logo sama di semua halaman */
    BAR + ' :is(img#lg,img.logo,.pb-logo img){height:34px!important;width:auto!important;filter:none!important}' +
    '}@media screen and (min-width:861px){' +
    BAR + '{min-height:66px!important;height:66px!important;box-sizing:border-box!important;padding:0 16px!important;flex-wrap:nowrap!important}' +
    N + '{gap:3px!important;margin-left:clamp(6px,1.4vw,28px)!important}' + B + '{padding:9px 8px!important;gap:6px!important}' + B + L + '{display:none!important}' +
    '}@media screen and (min-width:1360px){' + B + L + '{display:inline!important}' +
    '}@media screen and (min-width:861px) and (max-width:1439px){' + body + ':is(.an,.pb-an){max-width:84px}' +
    '}@media screen and (min-width:861px) and (max-width:1039px){' + B + C + '{display:none!important}' + N + '{gap:1px!important}' +
    '}@media screen and (max-width:860px){' + body + ':is(.accb .an,.pb-acc .pb-an){display:none!important}' +
    BAR + ' :is(img#lg,img.logo,.pb-logo img){height:28px!important}' + BAR + '{padding:8px 10px 4px!important}' + BAR + ' :is(.accb,.pb-acc){width:40px!important;padding:0!important}' +
    N + '{gap:2px!important;padding:6px 0 0!important;margin-top:0!important}' +
    B + '{flex:1 1 0!important;min-width:0!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;padding:6px 0!important;min-height:46px}' +
    B + L + '{display:block!important;font-size:10.5px!important;line-height:1.1!important;margin:0!important;max-width:100%;overflow:hidden;text-overflow:ellipsis}' +
    B + C + '{display:none!important}' + B + '>.bgn{top:-4px!important;right:2px!important}' +
    '}';
  if (I) {
    var J = body + '#pita', G = S + ' ' + SG, GB = G + ' :is(button,a,span.on,.chip,.chp)';
    css += '@media screen and (min-width:861px){' +
      /* 4. pita: latar tetap + judul; baris tombol halaman diletakkan di atasnya. Bila baris tidak ada, judul yang tampil. */
      'html.menu-ringkas.ada-pita :is(body>header.noprint,header.top,.pbar:has(>.pb-nav)){margin-bottom:' + P + 'px!important}' +
      J + '{display:' + (ADA ? 'flex' : 'none') + ';position:fixed;top:66px;left:0;right:0;height:' + P + 'px;box-sizing:border-box;align-items:center;padding:0 24px 0 112px;background:#131416;border-bottom:1px solid rgba(255,255,255,.1);z-index:4;font:700 26px/1 "Barlow Condensed",Impact,sans-serif;color:#f4f4f2}' +
      'html.menu-ringkas[data-theme="light"] body #pita{background:#ebebe7;border-bottom-color:rgba(0,0,0,.1);color:#1b1b1a}' +
      'html.menu-ringkas.tanpa-sub body #pita{padding-left:24px}' +
      (S ? S + '{position:fixed!important;top:66px!important;left:0!important;right:0!important;bottom:auto!important;width:auto!important;max-width:none!important;height:' + P + 'px!important;min-height:0!important;box-sizing:border-box!important;margin:0!important;padding:0 24px 0 112px!important;display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:12px!important;background:#131416!important;border:0!important;border-bottom:1px solid rgba(255,255,255,.1)!important;border-radius:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;z-index:26!important}' +
        'html.menu-ringkas[data-theme="light"] body :is(' + I[1] + '){background:#ebebe7!important;border-bottom-color:rgba(0,0,0,.1)!important}' +
        'html.menu-ringkas.tanpa-sub body :is(' + I[1] + '){padding-left:24px!important}' +
        S + ':not(:has(button,input,select,a,.seg,.segx,.stat)){display:none!important}' + /* baris tanpa tombol tidak ditampilkan */
        S + '>*{flex-shrink:0;margin-top:0!important;margin-bottom:0!important}' +
        /* pita khusus tombol: judul & keterangan halaman tidak ditampilkan (kecuali nama order di detail Kaos Custom) */
        S + ':not(.stk) :is(h1,h2,.pt,p,.muted:not(button,select,input,label),.tg){display:none!important}' + S + '.stk h1{font-size:24px!important;margin:0!important;white-space:nowrap}' +
        S + ':has(>.segx) .pt{display:none}' + S + '>.srch{margin-left:auto!important;width:260px;min-width:0}' +
        S + '>:is(.bar,.row,.ibrow){margin:0 0 0 auto!important;flex-wrap:nowrap!important;gap:8px!important;display:flex;align-items:center}' +
        body + ':is(#pbody>.rw>.pfh:not(:has(button,input)),#app>main>.top:not(:has(button,input))){display:none!important}' +
        /* tombol Simpan melayang tepat di pita */
        body + ':is(.pzb,.pdb){top:78px!important;right:24px!important}' + body + ':is(.pzb,.pdb)>button{height:44px!important;min-height:44px!important;box-sizing:border-box;border-radius:12px!important}' +
        /* semua isian, pilihan, dan tombol di pita setinggi 44px */
        S + ' :is(input:not([type="checkbox"],[type="radio"],[type="file"]),select,button,a.btn,.btn,.ibc,.si,.ibtn,.ib,.inp,.lh-b):not(.seg *,.segx *,.chips *,.views *,.rfg.pil *,.wst>nav *){height:44px!important;min-height:44px!important;max-height:44px!important;box-sizing:border-box!important;padding-top:0!important;padding-bottom:0!important;margin-top:0!important;margin-bottom:0!important;border-radius:12px!important;font-size:15px!important}' +
        S + ' .ibc{flex-direction:row!important;gap:8px!important;padding:0 16px!important;font:600 15px/1 Barlow,sans-serif!important}' + S + ' .si{width:44px!important;padding:0!important}' +
        S + ' .ver{display:none!important}' +
        body + ':has(>:is(' + (I[1].indexOf('.sk2') >= 0 ? '#pbody>.sk2' : '#tidakada') + ')) .sk2{z-index:27!important}' : '') +
      /* tombol pilihan dalam bingkai bulat */
      (S ? G + '{display:inline-flex!important;flex-wrap:nowrap!important;gap:2px!important;height:44px!important;box-sizing:border-box!important;align-items:center!important;padding:3px!important;margin:0!important;width:auto!important;border:1px solid rgba(128,128,128,.28)!important;border-radius:999px!important;background:rgba(128,128,128,.07)!important;overflow:visible!important}' +
        GB + '{flex:none!important;width:auto!important;display:inline-flex!important;align-items:center;gap:7px;min-height:0!important;height:36px!important;padding:0 16px!important;border:0!important;border-radius:999px!important;background:none!important;box-shadow:none!important;color:var(--pt,#a2a29d)!important;font:600 16px/1.2 Barlow,sans-serif!important;white-space:nowrap;text-decoration:none}' +
        GB + ':is(.on,.cur,[aria-current="true"]){background:#d4ff3f!important;color:#0a0a0a!important;box-shadow:0 0 22px -8px rgba(212,255,63,.8)!important}' + GB + ' :is(b,span){color:inherit!important}' : '') +
      /* 5. submenu kiri: pola Buku Kas */
      R + '{position:fixed!important;left:14px!important;right:auto!important;top:' + (66 + P + 14) + 'px!important;bottom:auto!important;width:76px!important;height:auto!important;max-height:calc(100dvh - ' + (66 + P + 26) + 'px)!important;box-sizing:border-box!important;margin:0!important;padding:6px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;border:1px solid rgba(212,255,63,.4)!important;border-radius:20px!important;background:rgba(10,10,10,.92)!important;box-shadow:0 0 22px -8px rgba(212,255,63,.5)!important;overflow-x:hidden!important;overflow-y:auto!important;scrollbar-width:none;z-index:25!important}' + R + '::-webkit-scrollbar{display:none}' +
      'html.menu-ringkas[data-theme="light"] body :is(nav#rail,nav.rail,aside.rail,nav#tabs,.prod>.ptabs.rl,.shell>.side):not([hidden]){background:#fff!important;border-color:rgba(165,185,0,.55)!important}' +
      R + ' .smenu{display:flex!important;flex-direction:column!important;gap:6px!important}' +
      RB + '{position:relative!important;flex:none!important;width:62px!important;height:58px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:5px!important;border:1px solid transparent!important;border-radius:14px!important;background:none!important;box-shadow:none!important;color:#8f8f8a!important;font:600 11.5px/1 Barlow,sans-serif!important;text-align:center;text-decoration:none;white-space:nowrap}' +
      RB + '[hidden]{display:none!important}' +
      body + 'nav#tabs>.ti.ti{white-space:normal!important;line-height:1.1!important;overflow-wrap:normal}' +
      RB + ' span:not(.ms):not(.mi):not(.bgn):not(.bd):not(.bg){font:inherit!important;color:inherit!important;letter-spacing:0!important;line-height:1!important;margin:0!important;max-width:60px;overflow:hidden;text-overflow:ellipsis}' +
      RB + ' :is(.ms,.mi,svg){font-size:23px!important;width:23px!important;height:23px!important;margin:0!important;color:inherit!important;flex:none}' + RB + ' .ico.ms{display:block}' +
      RB + ':hover{color:#f4f4f2!important;border-color:rgba(212,255,63,.4)!important}' + 'html.menu-ringkas[data-theme="light"] body :is(nav#rail,nav.rail,aside.rail,nav#tabs,.prod>.ptabs.rl,.shell>.side) :is(button,a.ti):not(.on):hover{color:#1b1b1a!important}' +
      RB + '.on{background:#d4ff3f!important;color:#0a0a0a!important;box-shadow:0 0 26px -6px rgba(212,255,63,.7)!important}' + RB + '.on:before,' + RB + ':after{display:none!important}' +
      RB + ' :is(.bgn,.bd,.bg,.rbg){top:3px!important;right:4px!important}' +
      R + ' :is(hr,.sep){width:60%!important;height:0!important;margin:0!important;border:0!important;border-top:1px solid rgba(128,128,128,.3)!important;background:none!important}' +
      R + '>.ver{display:none!important}' + R + '::after{content:"v' + I[2] + '";display:block!important;flex:none;font:600 11.5px/1 Barlow,sans-serif;color:#8f8f8a;padding:4px 0 6px}' +
      R + ':not(:has(button,a)){display:none!important}' + R + ' button.rmo.rmo{display:none!important}' +
      /* ruang isi di kanan submenu */
      body + ':is(.shell,.lay):has(>:is(.rail,.side,#tabs):not([hidden])){padding-left:112px!important}' +
      body + '.prod:has(>.ptabs.rl){padding-left:86px!important}' + body + '.wrap:has(>#rail){padding-left:104px!important}' +
      '}@media screen and (min-width:861px) and (max-height:779px){' + R + '{gap:3px!important}' + RB + '{height:51px!important;gap:3px!important}' +
      '}@media screen and (max-width:860px){' + body + 'nav#rail>.ver{display:none}' +
      /* HP: baris pilihan (.segx) memakai bingkai bulat yang sama, berlatar abu lebih gelap, di bawah menu atas */
      body + ':is(#custBar,.content>.mkc){display:flex!important;order:-1;flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;padding:8px 10px!important;background:#131416;border-bottom:1px solid rgba(255,255,255,.1)}' +
      'html.menu-ringkas[data-theme="light"] body :is(#custBar,.content>.mkc){background:#ebebe7;border-bottom-color:rgba(0,0,0,.1)}' +
      body + '.content>.pfh:has(>.wsf){margin:-10px -10px 12px!important;padding:8px 10px;background:#131416;border-bottom:1px solid rgba(255,255,255,.1);display:flex;flex-wrap:wrap;gap:8px}' + 'html.menu-ringkas[data-theme="light"] body .content>.pfh:has(>.wsf){background:#ebebe7}' + body + '.content>.pfh:has(>.wsf)>div:not(.seg,.ibrow){display:none}' + body + '.content>.pfh>.wsf{flex:1 1 100%;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0!important}' + body + '.content>.pfh>.wsf>*{flex:none}' + body + '.content>.pfh .ibrow{margin-left:auto}' + body + '.content>.pfh:has(>.wsf) .ibc{flex-direction:row;height:44px;font-size:14px}' +
      body + '.content:has(>.mkc){display:flex;flex-direction:column}' + body + '.content>.mkc{margin:-10px -10px 12px!important}' +
      body + '.segx{flex:none;flex-wrap:nowrap;gap:2px;padding:4px;border:1px solid rgba(128,128,128,.28);border-radius:999px;background:rgba(128,128,128,.07)}' +
      body + '.segx>button{flex:none;min-height:38px!important;padding:6px 14px!important;border:0!important;border-radius:999px!important;background:none!important;box-shadow:none!important;color:#8f8f8a!important;font:600 15px/1.2 Barlow,sans-serif!important;white-space:nowrap;margin:0!important}' +
      body + '.segx>button.on{background:#d4ff3f!important;color:#0a0a0a!important}' + body + '.segx>button :is(b,span){color:inherit!important}' +
      body + '.shell>aside.rail>button{flex:1 1 0!important;min-width:0!important}' + body + '.shell>aside.rail>button .rl{font-size:9.5px!important;letter-spacing:-.02em}' + '}';
  }
  var s = document.createElement('style'); s.id = 'gaya-ringkas'; s.textContent = css;
  (document.head || root).appendChild(s);
  if (!I) return;
  /* tinggi kepala halaman (menu atas + pita) dipakai semua judul/tabel yang menempel di atas */
  var t = document.createElement('style'); t.textContent = '@media screen and (min-width:861px){html.menu-ringkas{--pbh:' + (66 + P) + 'px!important;--hh:' + (66 + P) + 'px!important}}';
  (document.head || root).appendChild(t);
  /* gaya halaman dimuat sesudah file ini: pindahkan ke paling akhir supaya selalu menang */
  function akhir() { document.head.appendChild(s); document.head.appendChild(t); }
  function pasang() {
    akhir();
    if (!document.getElementById('pita')) { var d = document.createElement('div'); d.id = 'pita'; d.className = 'noprint'; document.body.appendChild(d); }
    var cek = function () { root.classList.toggle('tanpa-sub', ![].some.call(document.querySelectorAll('nav#rail,nav.rail,aside.rail,nav#tabs,.prod>.ptabs.rl,.shell>.side'), function (e) { return !e.hidden && e.children.length; })); };
    cek(); var q = 0; new MutationObserver(function () { if (!q) q = requestAnimationFrame(function () { q = 0; cek(); }); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }
  if (document.body) pasang(); else document.addEventListener('DOMContentLoaded', pasang);
})();
