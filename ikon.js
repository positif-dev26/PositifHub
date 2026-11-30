/* =====================================================================
   IKON — semua ikon Positif POS memakai Google Material Symbols (Sharp).
   Ganti ikon: ubah nama di MAP di bawah (nama dari fonts.google.com/icons,
   huruf kecil, spasi jadi garis bawah, mis. "Check Circle" -> check_circle).
   Pakai di kode:  MS('alur')   atau langsung  MS('shopping_cart')
   Outline = default, terisi (filled) otomatis untuk menu aktif (lihat tema.css).
   ===================================================================== */
(function () {
  var MAP = {
    /* menu samping/bawah halaman Produksi */
    workflow: 'account_tree',   /* Alur */
    order: 'post_add',          /* Cetak = buat order cetak ke vendor */
    printer: 'print',           /* tombol Cetak A4 & tahap Cetak vendor */
    factory: 'factory',         /* Vendor */
    check: 'check_circle',      /* Selesai */
    ban: 'cancel',              /* Reject / Batal */
    warehouse: 'warehouse',     /* Gudang */
    users: 'group',             /* Petugas */
    sliders: 'tune',            /* Atur */
    /* tahap produksi */
    clipboard: 'assignment',    /* Rencana */
    layers: 'layers',           /* Rak bahan */
    scissors: 'content_cut',    /* Cutting */
    shirt: 'checkroom',         /* Jahit */
    sparkles: 'auto_awesome',   /* Finishing */
    /* aksi */
    pencil: 'edit',
    trash: 'delete',
    truck: 'local_shipping',
    undo: 'undo'
  };
  var LINK = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Sharp:opsz,wght,FILL,GRAD@20..48,300..500,0..1,-25..0&display=block';
  if (!document.querySelector('link[href^="ikon.css"]')) { var k = document.createElement('link'); k.rel = 'stylesheet'; k.href = 'ikon.css?v=20261130b'; (document.head || document.documentElement).appendChild(k); }
  if (!document.querySelector('link[data-ms]')) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = LINK; l.setAttribute('data-ms', '1');
    (document.head || document.documentElement).appendChild(l);
  }
  window.MSMAP = MAP;
  window.MS = function (k) { return '<span class="ico ms" aria-hidden="true">' + (MAP[k] || k) + '</span>'; };
})();
