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
/* IKON KUSTOM "kaoscustom" = kaos (Google Apparel) + pensil (Google Movie Edit), kaos dipotong di sekitar pensil.
   Pakai: window.KCSVG()  -> string SVG. Outline/terisi mengikuti --ms-f seperti ikon Material lain. */
(function(){
  if(window.KCSVG)return;
  var SH_O='M6,10.95L5,11.5q-0.35,0.2-0.75,0.1t-0.6-0.45l-2-3.5Q1.45,7.3 1.55,6.9T2,6.3L7.75,3H9.5Q9.73,3 9.86,3.14T10,3.5V4q0,0.82 0.59,1.41T12,6t1.41-0.59T14,4V3.5q0-0.23 0.14-0.36T14.5,3h1.75L22,6.3q0.35,0.2 0.45,0.6t-0.1,0.75l-2,3.5q-0.2,0.35-0.59,0.44Q19.38,11.68 19,11.48l-1-0.5V20q0,0.43-0.29,0.71T17,21H7q-0.42,0-0.71-0.29Q6,20.43 6,20V10.95ZM8,7.6V19h8V7.6l3.1,1.7l1.05-1.75l-4.3-2.5q-0.38,1.27-1.41,2.11T12,8T9.56,7.16Q8.53,6.32 8.15,5.05l-4.3,2.5L4.9,9.3L8,7.6Zm4,4.43Z',SH_S='M6,10.95L5,11.5q-0.35,0.2-0.75,0.1t-0.6-0.45l-2-3.5Q1.45,7.3 1.55,6.9T2,6.3L7.75,3H9.5Q9.73,3 9.86,3.14T10,3.5V4q0,0.82 0.59,1.41T12,6t1.41-0.59T14,4V3.5q0-0.23 0.14-0.36T14.5,3h1.75L22,6.3q0.35,0.2 0.45,0.6t-0.1,0.75l-2,3.5q-0.2,0.35-0.59,0.44Q19.38,11.68 19,11.48l-1-0.5V20q0,0.43-0.29,0.71T17,21H7q-0.42,0-0.71-0.29Q6,20.43 6,20V10.95Z',PB='M14,21V17.93l5.53-5.5q0.22-0.22 0.5-0.32T20.58,12q0.3,0 0.57,0.11q0.27,0.11 0.5,0.34l0.93,0.93q0.2,0.22 0.31,0.5T23,14.43t-0.1,0.56q-0.1,0.29-0.32,0.51L17.08,21H14Z',PO=PB+'m7.5-6.58L20.58,13.5l0.92,0.92Zm-6,5.08h0.95l3.03-3.05l-0.45-0.47l-0.48-0.45L15.5,18.55V19.5Zm3.53-3.53l-0.48-0.45l0.93,0.92l-0.45-0.47Z',PF=PB+'m6.58-5.6l0.92-0.98L20.58,13.5l-0.95,0.95l0.95,0.95Z',n=0;
  window.KCSVG=function(){n++;var m='kcm'+n;
    return '<svg class="ms-s" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><defs><mask id="'+m+'" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" style="fill:#fff"/><path d="'+PB+'" style="fill:#000;stroke:#000;stroke-width:3;stroke-linejoin:round"/></mask></defs><g mask="url(#'+m+')"><path class="ms-o" d="'+SH_O+'"/><path class="ms-sd" d="'+SH_S+'"/></g><path class="ms-o" d="'+PO+'"/><path class="ms-sd" d="'+PF+'"/></svg>';};
  if(!document.getElementById('ms-kc-css')){var st=document.createElement('style');st.id='ms-kc-css';
    st.textContent='.ms-s{display:block;width:1em;height:1em;overflow:visible;color:inherit}.ms-s .ms-o,.ms-s .ms-sd{fill:currentColor;stroke:none}.ms-s .ms-o{opacity:calc(1 - var(--ms-f,0));transition:opacity .15s}.ms-s .ms-sd{opacity:var(--ms-f,0);transition:opacity .15s}';
    (document.head||document.documentElement).appendChild(st);}
})();
  window.MSMAP = MAP;
  window.MSVG = SVG;
  window.MS = function (k) { return '<span class="ico ms" aria-hidden="true">' + (k === 'kaoscustom' ? window.KCSVG() : (SVG[k] || MAP[k] || k)) + '</span>'; };
})();
