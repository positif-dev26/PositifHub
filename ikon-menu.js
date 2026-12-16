/* =====================================================================
   IKON MENU ATAS — SATU-SATUNYA tempat mengatur ikon menu atas Positif.
   Dipakai oleh: inti.js (halaman POS), posbar.js (modul terpisah), pesanan-custom.html (Kaos Custom).
   Ganti ikon: ubah nama di bawah (nama dari fonts.google.com/icons, huruf kecil, spasi jadi garis bawah,
   mis. "Account Circle" -> account_circle). 'kaoscustom' = ikon kustom (SVG) Kaos Custom.
   Kunci = kunci menu (kasir, penjualan, produk, bahan, produksi, pesanan, rekap, ordermp, retur, kinerja, makloon, hub, design, stiker).
   Setelah mengubah file ini, naikkan angka ?v= pada ikon-menu.js di inti.js, posbar.js, dan pesanan-custom.html.
   ===================================================================== */
window.MENUIKON = {
  beranda:   'home',                  /* Beranda / POS */
  kasir:     'universal_currency',    /* Kasir */
  penjualan: 'monitoring',            /* Penjualan */
  produk:    'package_2',             /* Produk */
  stok:      'box',                   /* Stok Produk */
  bahan:     'stacks',                /* Stok bahan baku */
  produksi:  'factory',               /* Produksi (Jersey / Kaos) */
  pesanan:   'kaoscustom',            /* Kaos Custom */
  rekap:     'assignment_turned_in',  /* Rekap order */
  retur:     'assignment_return',     /* Retur */
  nota:      'receipt_long',          /* Nota Langganan */
  ordermp:   'storefront',            /* Order Marketplace */
  kinerja:   'badge',                 /* Kinerja */
  makloon:   'moped_package',         /* Makloon */
  hub:       'qr_code_scanner',       /* Positif Hub (aplikasi lain) */
  design:    'design_services',       /* Design (dropdown: Mockup, Layout Jersey, Layout Stiker) */
  stiker:    'palette'                /* Layout Stiker */
};
