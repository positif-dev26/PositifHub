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
  dtf:       'print',                 /* Stok DTF (18 Des 2026) */
  stok:      'inventory_2',           /* grup Stok: Produk, Bahan Baku, DTF (18 Des 2026) */
  hub:       'qr_code_scanner',       /* Positif Hub (aplikasi lain) */
  design:    'palette'        ,       /* Design (dropdown: Mockup, Layout Jersey, Layout Stiker) */
  stiker:    'palette'                /* Layout Stiker */
};
