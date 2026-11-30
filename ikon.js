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
  /* IKON KUSTOM (SVG) — untuk ikon yang tidak ada di Google Material Symbols.
     Mengikuti variabel yang sama dengan ikon Material: --ms-f (fill 0/1), --ms-w (weight), --ms-g (grade).
     Optical size: ikon ikut membesar/mengecil mengikuti font-size (tidak ada sumbu opsz sungguhan).
     Pakai:  MS('jahit')  */
  var SVG = {
    jahit: '<svg class="ms-s" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
      + '<g class="ms-ln"><path d="M3.95 13.35V6.65H19.25V20.5H2.95V17.7H13.8V11.35"/><path d="M15.2 11.35H8.55L7.75 13.35H3.1"/><path d="M5.9 13.35V15.7"/><path d="M20.25 8.65H21.25V13.1H20.25"/><circle cx="16.6" cy="10.6" r="1.3"/></g>'
      + '<g class="ms-fl"><path fill-rule="evenodd" d="M3.95 6.65H19.25V8.65H21.25V13.1H19.25V20.5H2.95V17.7H13.8V11.35H8.55L7.75 13.35H5.9V15.7V13.35H3.95Z M17.75 10.6a1.15 1.15 0 1 0 -2.3 0a1.15 1.15 0 1 0 2.3 0Z"/></g>'
      + '<g class="ms-fk"><path d="M3.95 6.65H19.25V8.65H21.25V13.1H19.25V20.5H2.95V17.7H13.8V11.35H8.55L7.75 13.35H5.9V15.7V13.35H3.95Z"/></g>'
      + '<path class="ms-st" d="M16.4 2.7V6.65"/></svg>'
  };
  if (!document.getElementById('ms-svg-css')) {
    var st = document.createElement('style'); st.id = 'ms-svg-css';
    st.textContent = '.ms-s{display:block;width:1em;height:1em;overflow:visible;color:inherit}'
      + '.ms-s .ms-ln,.ms-s .ms-fk,.ms-s .ms-st{fill:none;stroke:currentColor;stroke-linecap:butt;stroke-linejoin:miter;stroke-miterlimit:10;stroke-width:calc(var(--ms-w,300) * .0043px + .41px + var(--ms-g,0) * .004px)}'
      + '.ms-s .ms-fl{fill:currentColor;stroke:none}'
      + '.ms-s .ms-ln{opacity:calc(1 - var(--ms-f,0));transition:opacity .15s}'
      + '.ms-s .ms-fl,.ms-s .ms-fk{opacity:var(--ms-f,0);transition:opacity .15s}';
    (document.head || document.documentElement).appendChild(st);
  }
  var LINK = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Sharp:opsz,wght,FILL,GRAD@20..48,300..500,0..1,-25..0&display=block';
  if (!document.querySelector('link[href^="ikon.css"]')) { var k = document.createElement('link'); k.rel = 'stylesheet'; k.href = 'ikon.css?v=20261130b'; (document.head || document.documentElement).appendChild(k); }
  if (!document.querySelector('link[data-ms]')) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = LINK; l.setAttribute('data-ms', '1');
    (document.head || document.documentElement).appendChild(l);
  }
  window.MSMAP = MAP;
  window.MSVG = SVG;
  window.MS = function (k) { return '<span class="ico ms" aria-hidden="true">' + (SVG[k] || MAP[k] || k) + '</span>'; };
})();
