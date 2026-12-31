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
