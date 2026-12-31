/* TEMA: pastikan tema.js (mode terang/gelap bersama) termuat sedini mungkin */
(function(){if(window.POSTHEME)return;try{if(document.readyState==='loading'){document.write('<script src="tema.js?v=3"><\/script>')}else{var s=document.createElement('script');s.src='tema.js?v=3';(document.head||document.documentElement).appendChild(s)}}catch(e){}})();
/* IKON MENU: ikon menu atas dibaca dari ikon-menu.js (satu tempat untuk semua halaman) */
(function(){if(window.MENUIKON)return;try{if(document.readyState==='loading'){document.write('<script src="ikon-menu.js?v=16"><\/script>')}else{var s=document.createElement('script');s.src='ikon-menu.js?v=16';(document.head||document.documentElement).appendChild(s)}}catch(e){}})();
/* MENU ORDER v1.0: grup Order (Marketplace, Rekap Order, Kaos Custom) dibaca dari order-menu.js */
(function(){if(window.ORDERMENU)return;try{if(document.readyState==='loading'){document.write('<script src="order-menu.js?v=2"><\/script>')}else{var s=document.createElement('script');s.src='order-menu.js?v=2';(document.head||document.documentElement).appendChild(s)}}catch(e){}})();
/* MENU STOK v1.0 (18 Des 2026): grup Stok (Stok Produk, Stok Bahan Baku, Stok DTF) dibaca dari stok-menu.js */
(function(){if(window.STOKMENU)return;try{if(document.readyState==='loading'){document.write('<script src="stok-menu.js?v=2"><\/script>')}else{var s=document.createElement('script');s.src='stok-menu.js?v=2';(document.head||document.documentElement).appendChild(s)}}catch(e){}})();
/* =====================================================================
   POSBAR — menu atas Positif POS untuk aplikasi terpisah
   (Stok Bahan Baku, Rekap Order Custom). Memakai login Positif POS yang
   sudah tersimpan di perangkat, jadi tidak perlu login lagi.
   Pasang di <head>:  <script src="posbar.js"></script>
   Lalu di awal script aplikasi:  POSBAR.mount({active:'bahan'})
   Kalau menu POS berubah, samakan daftar MENU di bawah dengan inti.js (navH).
   ===================================================================== */
(function () {
  var POS_API = 'https://script.google.com/macros/s/AKfycbwUEqf4lS9mn3Gdyo3vpDmTl3u9gxQzIEIf83dJMeopMDDQpHu_-pcG9puoPFHfMOOBkA/exec';
  var LOGO = 'logo-positif.png';
  /* Ikon = Google Material Symbols (Sharp). Ganti ikon: ubah nama di bawah
     (nama dari fonts.google.com/icons, huruf kecil, spasi jadi garis bawah). */
  var ICO = {
    receipt: 'universal_currency',     /* Kasir */
    chart: 'monitoring',                /* Penjualan */
    box: 'package_2',                  /* Produk */
    layers: 'layers',                  /* Stok bahan baku */
    factory: 'factory',                /* Produksi */
    clipboard: 'assignment',           /* Pesanan custom */
    rekap: 'assignment_turned_in',     /* Rekap order */
    nota: 'receipt_long',              /* Nota Langganan */
    retur: 'assignment_return',        /* Retur */
    users: 'badge',                    /* Karyawan (dulu Kinerja) */
    payments: 'moped_package',          /* Makloon */
    dtf: 'print',                      /* Stok DTF */
    inventory_2: 'inventory_2',        /* grup Stok */
    grid: 'qr_code_scanner',           /* Aplikasi lain */
    sticker: 'auto_awesome_mosaic',       /* Layout stiker */
    key: 'key',                        /* Ganti PIN */
    settings: 'settings',              /* Pengaturan */
    logout: 'logout'                   /* Keluar */
  };
  (function () {
    var h = document.head || document.documentElement;
    if (!document.querySelector('link[href^="ikon.css"]')) { var k = document.createElement('link'); k.rel = 'stylesheet'; k.href = 'ikon.css?v=20261130b'; h.appendChild(k); }
    /* favicon tab browser — sama dengan inti.js; hanya dipasang kalau halaman belum punya */
    if (!document.querySelector('link[rel~="icon"]')) [['image/x-icon', '48x48', 'favicon.ico'], ['image/svg+xml', 'any', 'icon.svg'], ['image/png', '192x192', 'icon-192.png']].forEach(function (a) { var f = document.createElement('link'); f.rel = 'icon'; f.type = a[0]; f.setAttribute('sizes', a[1]); f.href = a[2] + '?v=2'; h.appendChild(f); });
    if (!document.querySelector('link[data-pcg]')) ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'].forEach(function (u) { var p = document.createElement('link'); p.rel = 'preconnect'; p.href = u; if (u.indexOf('gstatic') > 0) p.crossOrigin = ''; p.setAttribute('data-pcg', '1'); h.appendChild(p); });
    if (document.querySelector('link[data-ms]')) return;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.setAttribute('data-ms', '1');
    l.href = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Sharp:opsz,wght,FILL,GRAD@20..48,300..500,0..1,-25..0&display=block';
    (document.head || document.documentElement).appendChild(l);
  })();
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
  var ic = function (n) { return '<span class="pb-ico" aria-hidden="true">' + (n === 'kaoscustom' ? window.KCSVG() : (ICO[n] || n)) + '</span>'; };
  var MIK = function (k, d) { return (window.MENUIKON && window.MENUIKON[k]) || d; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function cred() {
    var v = ''; try { v = localStorage.getItem('positif_cred') || sessionStorage.getItem('positif_cred') || ''; } catch (e) { }
    try { var o = JSON.parse(v); return o && o.u && o.t ? { u: o.u, t: o.t } : null; } catch (e) { return null; }
  }
  function me() {
    var c = cred(); if (!c) return null;
    try { var m = JSON.parse(localStorage.getItem('positif_me') || 'null'); if (m && m.u === c.u) return m; } catch (e) { }
    return { u: c.u, name: c.u, role: '', perm: [] };
  }
  /* 26 Des 2026: laporan omzet & modal reject bisa ditutup Owner dari Admin */
  function can(k) { var m = me(); return !!m && (m.role === 'owner' || (m.role === 'admin' && k !== 'laporan' && k !== 'modal') || (m.perm || []).indexOf(k) >= 0); }
  /* server akun di Cloudflare; selama belum dipakai (BELUM_PINDAH) tetap ke server POS */
  var AKUN = 'https://akun-server.ekowahyu64.workers.dev/api';
  function akun(isi, o) {
    var k = function (u) { return fetch(u, Object.assign({ method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(isi) }, o || {})).then(function (r) { return r.json(); }); };
    return k(AKUN).then(function (j) { return j && j.error === 'BELUM_PINDAH' ? k(POS_API) : j; });
  }
  /* Des 2026: hubungi pelanggan (tombol WA, nomor HP) — bawaan hanya Owner; peran lain lewat izin 'hubungi' */
  function hub() { var m = me(); return !!m && (m.role === 'owner' || (m.role !== 'admin' && (m.perm || []).indexOf('hubungi') >= 0)); }
  function any(a) { for (var i = 0; i < a.length; i++) if (can(a[i])) return true; return false; }

  /* menu utama: [kunci, ikon, label, file, boleh dibuka?] — samakan dengan inti.js */
  function MENU() {
    var jual = can('riwayat') ? 'penjualan.html#riwayat' : 'penjualan.html#laporan';
    /* izin buka menu: sub menu hanya yang boleh dibuka */
    var prd = any(['prod_lihat', 'prod_buat']) ? [['Produksi Jersey', 'produksi.html#produksi', 'Jersey', '', 'prod_jersey'], ['Produksi Kaos', 'produksi.html#produksiK', 'Kaos', '', 'prod_kaos']].filter(function (x) { return can(x[4]); }) : [];
    /* Des 2026: menu Kinerja → Karyawan (3 sub-menu). Workshop dipilih di dalam halaman. Staf HP area: Setor hasil + Peraturan. */
    /* 13 Des 2026: cukup izin workshop — Jobdesk saya (karyawan), Peraturan & Jobdesk & SOP terbuka untuk semua; Setor hasil butuh izin setor */
    var kws = any(['kinerja_r', 'kinerja_k']), kcek = any(['kinerja_cek', 'kinerja_gaji']), kin = kws ? [
      ['Jobdesk saya', 'kinerja.html#saya', 'Jobdesk saya', 'saya', !kcek],
      ['Hasil kerja', 'kinerja.html#hasil', 'Hasil kerja', 'hasil', kcek],
      /* Menu Gaji v1.0 (19 Des 2026): Kehadiran + Gaji & Tunjangan + Aturan gaji jadi satu sub-menu Gaji */
      ['Gaji', 'kinerja.html#hadir', 'Gaji', 'hadir', kcek],
      ['Setor hasil', 'kinerja.html#jobdesk', 'Setor hasil', 'jobdesk', !kcek && can('kinerja_input')],
      /* 10 Des 2026: Peraturan jadi sub-menu sendiri untuk semua peran (mengubah tetap hanya Owner) */
      ['Peraturan', 'kinerja.html#peraturan', 'Peraturan', 'peraturan', true],
      ['Jobdesk & SOP', 'kinerja.html#jsop', 'Jobdesk & SOP', 'jsop', true],
      ['Data karyawan', 'kinerja.html#atur', 'Data karyawan', 'atur', kcek]].filter(function (x) { return x[4]; }) : [];
    return [
      ['kasir', 'receipt', 'Kasir', 'kasir.html', can('kasir')],
      ['penjualan', 'chart', 'Penjualan', jual, any(['riwayat', 'laporan'])],
      ['produk', 'box', 'Produk', 'produk.html', any(['produk_edit', 'harga_edit', 'stok_ubah', 'stok_lihat', 'kasir'])],
      ['bahan', 'stacks', 'Stok bahan baku', 'stok-bahan-baku-v9.html', can('bahan_buka')],
      ['dtf', 'dtf', 'Stok DTF', 'dtf.html', can('app_dtf') || (!!me() && me().role === 'supervisor')], /* 24 Des 2026: Supervisor selalu boleh */ /* 18 Des 2026: Stok DTF — v1.1 masuk grup Stok bersama Produk & Stok bahan baku */
      ['produksi', 'factory', 'Produksi', 'produksi.html', prd.length > 0, prd],
      ['pesanan', 'kaoscustom', 'Kaos Custom', 'pesanan-custom.html', can('pesanan')],
      ['rekap', 'rekap', 'Rekap Order', 'rekap-order-custom.html', any(['rekap_kedawung', 'rekap_wonodadi'])],
      ['nota', 'nota', 'Nota Langganan', 'nota-langganan.html', can('app_nota')], /* 16 Des 2026: menu sendiri (nota & tagihan pelanggan langganan) */
      ['ordermp', 'ordermp', 'Order Marketplace', 'order-marketplace.html', !!me() && ['owner', 'admin', 'supervisor'].indexOf(me().role) >= 0], /* 13 Des 2026: unggah 5 toko, paket per hari */
      ['retur', 'retur', 'Retur', 'retur.html', any(['retur', 'retur_kelola']), [['Retur', 'retur.html', 'Retur', ''], ['Reject', 'retur.html?m=reject', 'Reject', '?m=reject', 'block']]], /* dropdown: Retur & Reject */
      /* v1.9 (20 Des 2026): menu utama Kinerja tanpa dropdown — langsung membuka halaman; sub-menu ada di menu samping halaman Kinerja */
      ['kinerja', 'users', 'Kinerja', kin.length ? kin[0][1] : 'kinerja.html', kin.length > 0],
      ['makloon', 'payments', 'Makloon', 'makloon.html', !!me() && (me().role === 'owner' || can('makloon_posisi') || can('makloon_ambil'))], /* non-Owner: sub menu sesuai izin */
      ['keuangan', 'account_balance_wallet', 'Keuangan', 'keuangan.html', !!me() && ['owner', 'admin', 'supervisor'].indexOf(me().role) >= 0], /* 30 Des 2026: buku kas & laporan */
      ['laba', 'query_stats', 'Laba Toko', 'laba-toko.html', !!me() && me().role === 'owner'], /* 31 Des 2026: Laba Toko v1.0, khusus Owner */
      ['harga', 'sell', 'List Harga', 'list-harga.html', !!me() && can('kc_harga')] /* 30 Des 2026: List Harga v1.0 */
    ];
  }
  var HUB = [['Resi Print', 'resi_print.html', 'app_resi_print'], ['Resi Video Packing', 'resi_video_packing.html', 'app_resi_video'], ['Resi Pickup Kurir', 'resi_pickup-kurir.html', 'app_resi_pickup'], ['Laporan Resi', 'laporan-resi.html', 'app_resi_laporan']];
  /* 16 Des 2026: menu Design (dropdown) — Layout Stiker dipindah ke sini */
  var DES = [['Mockup', 'mockup.html', 'app_mockup'], ['Layout Jersey', 'layout-jersey.html', 'app_jersey'], ['Layout Stiker', 'LAYOUT_STIKER.html', 'app_layout']];

  var CSS = '' +
    '.pbar{position:sticky;top:0;z-index:60;display:flex;align-items:center;gap:10px;padding:8px 16px;min-height:60px;box-sizing:border-box;background:rgba(10,10,10,.92);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid rgba(255,255,255,.08);color:#f4f4f2;font:15px/1.4 Barlow,system-ui,sans-serif}' +
    '.pbar *{box-sizing:border-box}' +
    '.pbar .pb-logo{display:block;flex:none;line-height:0}.pbar .pb-logo img{height:34px;display:block}' +
    '.pbar .pb-nav{padding-top:10px;margin-top:-5px;display:flex;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:none;margin-left:clamp(8px,3vw,48px);flex:1;min-width:0}.pbar .pb-nav::-webkit-scrollbar{display:none}' +
    '.pbar .pb-nv{display:inline-flex;align-items:center;gap:8px;padding:9px 12px;border-radius:12px;border:1px solid transparent;background:none;color:#8f8f8a;font:600 15px Barlow,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;flex:none}' +
    '.pbar .pb-nv:hover{color:#f4f4f2;background:rgba(255,255,255,.07)}' +
    '.pbar .pb-nv .pb-nl{display:none}.pbar .pb-nv.on{background:#d4ff3f;color:#0a0a0a;box-shadow:0 0 24px -6px rgba(212,255,63,.7)}.pbar .pb-nv.on .pb-nl{display:inline}' +
    '.pbar .pb-hub{border:1px solid rgba(255,255,255,.12)}' +
    '.pbar .pb-nv.pb-grp{gap:4px}.pbar .pb-grp .pb-nl{margin-right:2px}.pbar .pb-grc{font-size:10px;opacity:.75}.pb-menu a.cur{background:#d4ff3f;color:#0a0a0a}' +
    '.pb-ico{font-family:"Material Symbols Sharp";font-weight:400;font-style:normal;font-size:24px;width:1em;height:1em;line-height:1;letter-spacing:normal;text-transform:none;white-space:nowrap;overflow:hidden;direction:ltr;-webkit-font-smoothing:antialiased;font-feature-settings:"liga";-webkit-font-feature-settings:"liga";font-variation-settings:"FILL" var(--ms-f,0),"wght" var(--ms-w,300),"GRAD" var(--ms-g,0);transition:font-variation-settings .15s;flex:none;display:block;user-select:none}' +
    '.pbar .pb-nv.on .pb-ico{--ms-f:1;--ms-w:400}' +
    '.pbar .pb-tools{display:flex;align-items:center;gap:8px;flex:none}' +
    '.pbar .pb-clk{margin-left:auto;font-size:13px;color:#8f8f8a;white-space:nowrap;font-variant-numeric:tabular-nums;flex:none}.pbar .pb-clk b{color:#f4f4f2;font-size:14px}' +
    '.pbar .pb-acc{flex:none;border:1px solid rgba(212,255,63,.35);background:#060606;color:#f4f4f2;font:600 14px Barlow,sans-serif;padding:6px 12px;border-radius:10px;cursor:pointer;white-space:nowrap}.pbar .pb-acc:hover{border-color:#d4ff3f}' +
    '.pb-menu{position:fixed;z-index:200;min-width:220px;padding:6px;background:#111;color:#f4f4f2;border:1px solid rgba(212,255,63,.5);border-radius:14px;box-shadow:0 0 30px -10px rgba(212,255,63,.5),0 20px 50px rgba(0,0,0,.6);display:none;font:15px Barlow,system-ui,sans-serif}' +
    '.pb-menu.on{display:block;background:#111!important;color:#f4f4f2!important;border-color:rgba(212,255,63,.5)!important;box-shadow:0 0 30px -10px rgba(212,255,63,.5),0 20px 50px rgba(0,0,0,.6)}.pb-menu .pb-h{padding:8px 10px 10px;border-bottom:1px solid rgba(255,255,255,.1);margin-bottom:4px}.pb-menu .pb-h b{display:block;font-size:16px}.pb-menu .pb-h span{font-size:13px;color:#8f8f8a}' +
    '.pb-menu a{display:flex;align-items:center;gap:12px;padding:10px;border-radius:10px;color:#f4f4f2;text-decoration:none;font-weight:600;cursor:pointer}.pb-menu a:hover{background:rgba(212,255,63,.1)}' +
    '.pb-menu a .pb-ico{font-size:20px;color:#d4ff3f}.pb-menu a.dg,.pb-menu a.dg .pb-ico{color:#ff8a8a}' +
    '.pb-menu hr{border:0;border-top:1px solid rgba(255,255,255,.1);margin:4px 2px}' +
    '.pb-block{position:fixed;inset:0;z-index:300;display:grid;place-items:center;padding:20px;background:#060606;color:#f4f4f2;font:16px Barlow,system-ui,sans-serif}' +
    '.pb-block div{width:min(380px,100%);text-align:center;padding:28px 24px;border-radius:22px;background:#0f0f0f;border:1.5px solid rgba(212,255,63,.5);box-shadow:0 0 44px -14px rgba(212,255,63,.55)}' +
    '.pb-block img{width:70%;margin:0 auto 14px;display:block}.pb-block p{margin:0 0 18px;color:#c9c9c4}' +
    '.pb-block a{display:block;padding:12px;border-radius:12px;background:#d4ff3f;color:#0a0a0a;font-weight:700;text-decoration:none}' +
    '.pbar .pb-sync{display:inline-flex;align-items:center;flex:none;font:400 12px/1 Barlow,sans-serif;color:#8f8f8a;white-space:nowrap}' +
    '.pbar .pb-sync i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#2fbf71;margin-right:6px}.pbar .pb-sync.off i{background:#ff4d4d}' +
    /* noktah, PC & HP (v1.1, 28 Des 2026): hijau = tersinkron, kuning berkedip = sinkron berjalan, merah = bermasalah */
    '.pbar .pb-sync.syn:not(.off) i{background:#f5b83d;animation:pbblink 1s ease-in-out infinite}' +
    '.pbar .pb-tools #sync i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#2fbf71;box-shadow:none;animation:none}' +
    '.pbar .pb-tools #sync[data-st="off"] i,.pbar .pb-tools #sync.off i{background:#ff4d4d}' +
    '.pbar .pb-tools #sync[data-st="syn"]:not(.off) i,.pbar .pb-tools #sync[data-st="sync"]:not(.off) i{background:#f5b83d;animation:pbblink 1s ease-in-out infinite}' +
    '.pbar .pb-ib{display:inline-grid;place-items:center;width:38px;height:38px;padding:0;border:1px solid rgba(212,255,63,.3);background:#060606;color:#f4f4f2;border-radius:10px;cursor:pointer;flex:none}.pbar .pb-ib:hover{border-color:#d4ff3f;color:#d4ff3f}.pbar .pb-ib .pb-ico{font-size:20px}' +
    '@keyframes pbblink{0%,100%{opacity:1}50%{opacity:.15}}' +
    '.pb-hint{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:400;background:rgba(24,24,24,.92);color:#fff;padding:10px 16px;border-radius:12px;font:500 14px Barlow,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.4)}' +
    '@media(max-width:860px){.pbar{flex-wrap:wrap;gap:6px 10px;padding:6px 10px}.pbar .pb-logo img{height:28px}.pbar .pb-nav{order:3;flex:1 0 100%;margin-left:0}.pbar .pb-clk .pb-cd{display:none}.pbar .pb-sync{display:none}.pbar .pb-nv{padding:8px 11px}}' +
    /* HP: baris atas seragam = Logo · jam · muat ulang · terang/gelap · akun (ikon). PC tidak berubah. */
    '.pbar .pb-aci{display:none}' +
    '@media(max-width:860px){' +
      '.pbar{gap:6px 8px}.pbar .pb-tools{gap:6px}' +
      '.pbar .pb-ib,.pbar .pb-tools .ib{display:inline-grid;place-items:center;width:38px;height:38px}' +
      '.pbar .pb-acc{display:inline-grid;place-items:center;width:38px;height:38px;padding:0;border-radius:10px}' +
      '.pbar .pb-acc .pb-an,.pbar .pb-acc .pb-acr{display:none}.pbar .pb-acc .pb-aci{display:block}.pbar{--pb-ic:22px}.pbar .pb-ib .pb-ico,.pbar .pb-acc .pb-ico{font-size:var(--pb-ic)}' +
      '.pbar .pb-tools #sync{display:inline-flex!important;align-items:center;font-size:0!important;margin:0 2px;padding:0}' +
      '.pbar .pb-tools #sync i{margin:0!important}' +
      '.pbar .pb-sync{display:inline-flex;margin:0 2px}.pbar .pb-sync .pb-st{display:none}' +
      '.pbar .pb-sync i{margin:0}' +
      '.pbar .pb-tools>button:first-of-type{position:relative}' +
      '.pbar:has(#sync.off) .pb-tools>button:first-of-type::after{content:"";position:absolute;top:5px;right:5px;width:8px;height:8px;border-radius:50%;background:#ff6b6b;box-shadow:0 0 6px #ff6b6b}' +
    '}' +
    /* status dari modul (POSBAR.setStatus): noktah + keterangan, PC dan HP */
    '.pbar .pb-sync[data-st] i{width:10px;height:10px;margin:0 6px 0 0;background:#2fbf71}' +
    '.pbar .pb-sync[data-st="off"] i{background:#ff4d4d}' +
    '.pbar .pb-sync[data-st="syn"] i,.pbar .pb-sync[data-st="wait"] i{background:#f5b83d;animation:pbblink 1s ease-in-out infinite}' +
    '@media(max-width:860px){.pbar .pb-sync[data-st] .pb-st{display:inline;font-size:11px}.pbar .pb-sync[data-st] i{margin-right:4px}}' +
    '@media(max-width:350px){.pbar:has(.pb-sync[data-st]) .pb-clk{display:none}.pbar:has(.pb-sync[data-st]) .pb-tools{margin-left:auto}}';

  var HR = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], BL = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function tick() {
    var e = document.getElementById('pbclk'); if (!e) return;
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    var v = '<span class="pb-cd">' + HR[d.getDay()] + ', ' + d.getDate() + ' ' + BL[d.getMonth()] + ' ' + d.getFullYear() + ' · </span><b>' + p(d.getHours()) + ':' + p(d.getMinutes()) + '</b>';
    if (e.innerHTML !== v) e.innerHTML = v;
  }
  function style() { if (document.getElementById('pbcss')) return; var s = document.createElement('style'); s.id = 'pbcss'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }

  /* status sinkron di menu atas (noktah hijau = tersinkron, kuning berkedip = sinkron berjalan, merah = bermasalah). Modul boleh memanggil POSBAR.setSync(ok, rincian) */
  function hm2() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); }
  /* keterangan: Tersinkron · Menyinkronkan · penyebab masalah (Internet putus / Login ulang / Tidak ada izin / Koneksi gagal); rincian ada di tooltip */
  var labelMasalah = window.SYNCMASALAH = function(t){t=String(t||'');return navigator.onLine===false?'Internet putus':/sesi|belum (masuk|login)|(masuk|login) (dulu|lagi|ulang)/i.test(t)?'Login ulang':/izin|akses/i.test(t)?'Tidak ada izin':'Koneksi gagal'};
  function tulis(e, detail) {
    var d = e.dataset.st, st = d ? (d === 'off' || d === 'ok' ? d : 'syn') : e.classList.contains('off') ? 'off' : e.classList.contains('syn') ? 'syn' : 'ok';
    if (detail !== undefined) e._d = detail; else if (st === 'off') detail = e._d;
    var tx = { off: st === 'off' ? labelMasalah(detail) : '', syn: 'Menyinkronkan', ok: 'Tersinkron' }[st];
    var t = e.querySelector('.pb-st'); if (t && t.textContent !== tx) t.textContent = tx;
    e.title = detail || tx; e.setAttribute('aria-label', e.title);
  }
  function setSync(ok, msg) {
    var e = document.getElementById('pbsync'); if (!e || e.dataset.st) return;
    e.classList.toggle('off', !ok);
    tulis(e, ok ? 'Tersinkron ' + hm2() : msg);
  }
  /* sedang sinkron: noktah berkedip. Panggil POSBAR.setSyncing(true) saat mulai, setSyncing(false) saat selesai */
  function setSyncing(on) {
    var e = document.getElementById('pbsync'); if (!e) return;
    e.classList.toggle('syn', !!on);
    tulis(e);
  }
  /* status dari modul: st = 'ok' | 'syn' | 'off', detail = tooltip */
  function setStatus(st, detail) {
    var e = document.getElementById('pbsync'); if (!e) return;
    e.dataset.st = st; tulis(e, detail);
  }
  function hint(m) {
    var o = document.querySelector('.pb-hint'); if (o) o.remove();
    var d = document.createElement('div'); d.className = 'pb-hint noprint'; d.textContent = m; document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.remove(); }, 2300);
  }
  var menuEl = null;
  function closeMenu() { if (menuEl) menuEl.classList.remove('on'); }
  function openMenu(anchor, html, right) {
    if (!menuEl) { menuEl = document.createElement('div'); menuEl.className = 'pb-menu'; document.body.appendChild(menuEl); }
    menuEl.innerHTML = html; menuEl.classList.add('on');
    var r = anchor.getBoundingClientRect(); menuEl.style.top = (r.bottom + 6) + 'px';
    var x = right ? r.right - menuEl.offsetWidth : r.left;
    menuEl.style.left = Math.max(6, Math.min(x, innerWidth - menuEl.offsetWidth - 6)) + 'px';
  }
  document.addEventListener('click', function (e) { if (!e.target.closest || e.target.closest('.pb-menu a') || (!e.target.closest('.pb-menu') && !e.target.closest('[data-pbm]'))) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  addEventListener('resize', closeMenu);

  function logout() {
    var c = cred();
    if (c) { try { akun({ fn: 'logout', tok: c.t }, { keepalive: true }).catch(function () { }); } catch (e) { } }
    try {
      localStorage.removeItem('positif_cred'); sessionStorage.removeItem('positif_cred'); localStorage.removeItem('positif_me'); localStorage.removeItem('rko_cache');
      if (c) { var q = indexedDB.open('positif-pos', 1); q.onsuccess = function () { try { q.result.transaction('kv', 'readwrite').objectStore('kv').delete('snap:' + c.u); } catch (e) { } }; }
    } catch (e) { }
    setTimeout(function () { location.href = 'index.html'; }, 250);
  }

  /* izin item grup Order — sama dengan kolom "boleh dibuka?" di MENU() */
  function orderOk(k) { var x = MENU().filter(function (y) { return y[0] === k; })[0]; return !!(x && x[4]); }

  /* MENU RINGKAS v1.0 (uji coba): isi grup diatur di ikon-menu.js */
  var MRK = function () { return window.MENURINGKAS && window.MENURINGKAS.on ? window.MENURINGKAS : null; };
  function rkAda(k) {
    if (k.indexOf('app_') === 0) return can(k);
    var ind = { reject: 'retur', produksiK: 'produksi' }[k] || k, x = MENU().filter(function (y) { return y[0] === ind; })[0];
    if (!x || !x[4]) return false;
    return ind !== 'produksi' || x[5].some(function (y) { return y[3] === '' && y[1].split('#')[1] === k; });
  }
  function rkFile(k) { if (k === 'kinerja' || k === 'penjualan') return MENU().filter(function (y) { return y[0] === k; })[0][3]; return MRK().ITEM[k][1]; }
  function rkCur(k, active) { if (active === 'retur' && /[?&]m=reject/.test(location.search)) active = 'reject'; return k === active; }
  function rkNav(active) {
    var I = MRK().ITEM;
    return MRK().susun(rkAda).map(function (g) {
      var on = g.n.some(function (k) { return rkCur(k, active); }) ? ' on' : '';
      if (g.n.length === 1) { var k = g.n[0], x = I[k]; return '<a class="pb-nv' + on + '" href="' + rkFile(k) + '" title="' + x[0] + '" aria-label="' + x[0] + '">' + ic(MIK(x[3], '')) + '<span class="pb-nl">' + x[2] + '</span></a>'; }
      return '<button class="pb-nv pb-grp' + on + '" data-pbm="r:' + g.k + '" title="' + g.nama + '" aria-label="' + g.nama + '" aria-haspopup="true">' + ic(MIK(g.ikon, '')) + '<span class="pb-nl">' + g.nama + '</span><span class="pb-grc mi">arrow_drop_down</span></button>';
    }).join('');
  }

  function html(active, o) {
    o = o || {};
    var ws = (new URLSearchParams(location.search).get('ws') || '');
    var OM = window.ORDERMENU, omDone = false, SM = window.STOKMENU, smDone = false;
    var nav = MENU().filter(function (m) { return m[4]; }).map(function (m) {
      /* 16 Des 2026 — Menu Order v1.0: Marketplace, Rekap Order, Kaos Custom jadi 1 tombol dropdown "Order".
         Kalau akun hanya boleh 1 di antaranya, tampil sebagai tombol biasa. */
      if (OM && OM.has(m[0])) {
        if (omDone) return ''; omDone = true;
        var ok = OM.list(orderOk);
        if (ok.length === 1) { var x = MENU().filter(function (y) { return y[0] === ok[0][0]; })[0]; return '<a class="pb-nv' + (x[0] === active ? ' on' : '') + '" href="' + x[3] + '" title="' + x[2] + '" aria-label="' + x[2] + '">' + ic(MIK(x[0], x[1])) + '<span class="pb-nl">' + x[2] + '</span></a>'; }
        var onO = OM.has(active), lb = onO ? 'Order · ' + OM.label(active) : 'Order';
        return '<button class="pb-nv pb-grp' + (onO ? ' on' : '') + '" data-pbm="g:order" title="Order" aria-label="Order" aria-haspopup="true">' + ic(MIK('order', 'shopping_bag')) + '<span class="pb-nl">' + lb + '</span><span class="pb-grc mi">arrow_drop_down</span></button>';
      }
      /* 18 Des 2026 — Menu Stok v1.0: Produk, Stok bahan baku, Stok DTF jadi 1 tombol dropdown "Stok" */
      if (SM && SM.has(m[0])) {
        if (smDone) return ''; smDone = true;
        var oks = SM.list(orderOk);
        if (oks.length === 1) { var y = MENU().filter(function (z) { return z[0] === oks[0][0]; })[0]; return '<a class="pb-nv' + (y[0] === active ? ' on' : '') + '" href="' + y[3] + '" title="' + y[2] + '" aria-label="' + y[2] + '">' + ic(MIK(y[0], y[1])) + '<span class="pb-nl">' + y[2] + '</span></a>'; }
        var onS = SM.has(active), lbS = onS ? 'Stok · ' + SM.label(active) : 'Stok';
        return '<button class="pb-nv pb-grp' + (onS ? ' on' : '') + '" data-pbm="g:stok" title="Stok" aria-label="Stok" aria-haspopup="true">' + ic(MIK('stok', 'inventory_2')) + '<span class="pb-nl">' + lbS + '</span><span class="pb-grc mi">arrow_drop_down</span></button>';
      }
      if (m[5]) {
        var on = !!active && active.indexOf(m[0]) === 0, cur = on && m[5].filter(function (x) { return x[3] && (x[3] === ws || '#' + x[3] === location.hash || (x[3].charAt(0) === '?' && location.search.indexOf(x[3].slice(1)) >= 0)); })[0],
          sw = cur && typeof cur[4] === 'string'; /* sub menu "ganti": tulisan & ikon tombol atas ikut sub menu (mis. Reject) */
        return '<button class="pb-nv pb-grp' + (on ? ' on' : '') + '" data-pbm="g:' + m[0] + '" title="' + (sw ? cur[2] : m[2]) + '" aria-label="' + (sw ? cur[2] : m[2]) + '" aria-haspopup="true">' + ic(sw ? cur[4] : MIK(m[0], m[1])) + '<span class="pb-nl">' + (sw ? cur[2] : cur ? (m[0] === 'kinerja' ? cur[2] : m[2] + ' · ' + cur[2]) : m[2]) + '</span><span class="pb-grc mi">arrow_drop_down</span></button>';
      }
      return '<a class="pb-nv' + (m[0] === active ? ' on' : '') + '" href="' + m[3] + '" title="' + m[2] + '" aria-label="' + m[2] + '">' + ic(MIK(m[0], m[1])) + '<span class="pb-nl">' + m[2] + '</span></a>';
    }).join('');
    /* 16 Des 2026: menu Resi (dropdown Hub) di samping Kasir; kalau akun tanpa Kasir, Resi paling depan */
    if (HUB.some(function (h) { return can(h[2]); })) { var hc = HUB.filter(function (h) { return h[2] === active; })[0], rb = '<button class="pb-nv pb-hub' + (hc ? ' pb-grp on' : '') + '" data-pbm="hub" title="Resi" aria-label="Resi" aria-haspopup="true">' + ic(MIK('hub', 'grid')) + (hc ? '<span class="pb-nl">' + hc[0] + '</span>' : '') + '<span class="pb-grc mi">arrow_drop_down</span></button>'; var kb = nav.indexOf('href="kasir.html"'), ke = kb >= 0 ? nav.indexOf('</a>', kb) + 4 : 0; nav = nav.slice(0, ke) + rb + nav.slice(ke); }
    if (DES.some(function (h) { return can(h[2]); })) { var dc = DES.filter(function (h) { return h[2] === active; })[0]; nav += '<button class="pb-nv pb-hub' + (dc ? ' pb-grp on' : '') + '" data-pbm="des" title="Design" aria-label="Design" aria-haspopup="true">' + ic(MIK('design', 'palette')) + (dc ? '<span class="pb-nl">' + dc[0] + '</span>' : '') + '<span class="pb-grc mi">arrow_drop_down</span></button>'; }
    if (MRK()) nav = rkNav(active);
    var m = me();
    return '<a class="pb-logo" href="index.html#beranda" title="Beranda"><img src="' + LOGO + '" alt="Positif"></a>' +
      '<nav class="pb-nav">' + nav + '</nav><span class="pb-clk" id="pbclk"></span><span class="pb-tools">' +
      (o.tools ? (o.tools.length ? '' : '<span class="pb-sync" id="pbsync"><i></i><span class="pb-st"></span></span>') : '<span class="pb-sync" id="pbsync"><i></i><span class="pb-st"></span></span>' +
        '<button class="pb-ib" data-pbr="1" title="Muat ulang data" aria-label="Muat ulang data">' + ic('refresh') + '</button>' +
        '<button class="pb-ib" data-pbt="1" title="Ganti tema terang/gelap" aria-label="Ganti tema terang/gelap">' + ic('light_mode') + '</button>') + '</span>' +
      (m ? '<button class="pb-acc" data-pbm="acc" aria-label="Akun" title="' + esc(m.name) + '"><span class="pb-an">' + esc(m.name) + '</span> <span class="pb-acr mi" style="font-size:18px">arrow_drop_down</span><span class="pb-aci">' + ic('account_circle') + '</span></button>' : '');
  }

  /* 13 Des 2026: izin akun diambil ulang dari server (paling sering 1× per menit). Dulu izin hanya diperbarui saat membuka aplikasi utama,
     jadi izin baru dari Pengaturan tidak muncul di halaman lain sebelum login ulang. Bila izin berubah, halaman dimuat ulang sekali. */
  function segarIzin() {
    var c = cred(); if (!c) return; var now = Date.now(), at = 0;
    try { at = +(sessionStorage.getItem('positif_me_at') || 0); } catch (e) { }
    if (now - at < 60000) return;
    try { sessionStorage.setItem('positif_me_at', String(now)); } catch (e) { }
    akun({ fn: 'whoami', tok: c.t }).then(function (j) {
      var d = j && j.ok && j.data; if (!d || !d.user || String(d.user).toLowerCase() !== String(c.u).toLowerCase()) return;
      var m = me() || {}, n = { u: c.u, name: d.name || m.name || c.u, role: d.role || m.role || '', perm: Array.isArray(d.perm) ? d.perm : (m.perm || []), ss: m.ss || '' };
      var beda = JSON.stringify([m.role || '', (m.perm || []).slice().sort()]) !== JSON.stringify([n.role, n.perm.slice().sort()]);
      try { localStorage.setItem('positif_me', JSON.stringify(n)); } catch (e) { }
      if (beda) { var g = 0; try { g = +(sessionStorage.getItem('positif_me_rl') || 0); } catch (e) { } if (now - g > 300000) { try { sessionStorage.setItem('positif_me_rl', String(now)); } catch (e) { } location.reload(); } }
    }).catch(function () { });
  }

  var POSBAR = {
    cred: cred, me: me, can: can, hub: hub, logout: logout, setSync: setSync, setSyncing: setSyncing, setStatus: setStatus, hint: hint,
    /* pasang menu atas. o.active = kunci menu yang menyala, o.replace = elemen yang diganti (opsional), o.tools = elemen yang dipindah ke kanan */
    mount: function (o) {
      o = o || {}; style();
      var bar = document.createElement('div'); bar.className = 'pbar noprint'; if (o.id) bar.id = o.id;
      bar.innerHTML = html(o.active, o); segarIzin();
      var old = o.replace && (typeof o.replace === 'string' ? document.querySelector(o.replace) : o.replace);
      var tools = (o.tools || []).map(function (t) { return typeof t === 'string' ? document.querySelector(t) : t; });
      if (old) old.parentNode.replaceChild(bar, old); else document.body.insertBefore(bar, document.body.firstChild);
      var tl = bar.querySelector('.pb-tools');
      tools.forEach(function (el) { if (el) tl.appendChild(el); });
      bar.addEventListener('click', function (e) {
        var rf = e.target.closest('[data-pbr]'); if (rf) { closeMenu(); if (o.onRefresh) o.onRefresh(); else location.reload(); return; }
        var tm = e.target.closest('[data-pbt]'); if (tm) { if (o.onTheme) o.onTheme(); else if (window.POSTHEME) window.POSTHEME.toggle(); else hint('Mode terang/gelap belum tersedia di halaman ini'); return; }
        var b = e.target.closest('[data-pbm]'); if (!b) return; e.stopPropagation();
        if (menuEl && menuEl.classList.contains('on') && menuEl.dataset.k === b.dataset.pbm) { closeMenu(); return; }
        if (b.dataset.pbm.indexOf('r:') === 0) {
          var rg = MRK().susun(rkAda).filter(function (x) { return x.k === b.dataset.pbm.slice(2); })[0];
          openMenu(b, rg.isi.map(function (k) { return k === '-' ? '<hr>' : '<a href="' + rkFile(k) + '"' + (rkCur(k, o.active) ? ' class="cur"' : '') + '>' + MRK().ITEM[k][0] + '</a>'; }).join(''));
        }
        else if (b.dataset.pbm === 'g:order' && window.ORDERMENU) {
          openMenu(b, window.ORDERMENU.links(orderOk, o.active));
        }
        else if (b.dataset.pbm === 'g:stok' && window.STOKMENU) {
          openMenu(b, window.STOKMENU.links(orderOk, o.active));
        }
        else if (b.dataset.pbm.indexOf('g:') === 0) { var G = MENU().filter(function (x) { return x[0] === b.dataset.pbm.slice(2); })[0]; openMenu(b, G[5].map(function (x) { var hx = x[1].indexOf('kinerja.html#') === 0 && /kinerja\.html$/.test(location.pathname) ? x[1].slice(12) : x[1]; return '<a href="' + hx + '"' + (x[3] && (x[3] === (new URLSearchParams(location.search).get('ws') || '') || '#' + x[3] === location.hash || (x[3].charAt(0) === '?' && location.search.indexOf(x[3].slice(1)) >= 0)) || (G[0] === 'retur' && o.active === 'retur' && !x[3] && !/[?&]m=reject/.test(location.search)) ? ' class="cur"' : '') + '>' + x[0] + '</a>'; }).join('')); }
        else if (b.dataset.pbm === 'des') openMenu(b, DES.filter(function (h) { return can(h[2]); }).map(function (h) { return '<a href="' + h[1] + '"' + (h[2] === o.active ? ' class="cur"' : '') + '>' + h[0] + '</a>'; }).join(''));
        else if (b.dataset.pbm === 'hub') openMenu(b, HUB.filter(function (h) { return can(h[2]); }).map(function (h) { return '<a href="' + h[1] + '"' + (h[2] === o.active ? ' class="cur"' : '') + '>' + h[0] + '</a>'; }).join(''));
        else {
          var m = me(), RL = { admin: 'Admin', supervisor: 'Supervisor', staf: 'Staf' };
          openMenu(b, '<div class="pb-h"><b>' + esc(m.name) + '</b><span>' + (RL[m.role] || '') + ' · @' + esc(m.u) + '</span>' + (MRK() && MRK().versi ? '<span style="display:block">' + MRK().versi + '</span>' : '') + '</div>' +
            '<a href="index.html?gantipin=1">' + ic('key') + 'Ganti PIN</a>' +
            (m.role === 'owner' || m.role === 'admin' || can('backup') ? '<a href="pengaturan.html">' + ic('settings') + 'Pengaturan</a>' : '') +
            (MRK() ? '<a data-rkt="1">' + ic('light_mode') + 'Tema terang / gelap</a><a data-rkl="1">' + ic('undo') + 'Kembali ke menu lama</a>' : '') +
            '<hr><a class="dg" data-pbx="1">' + ic('logout') + 'Keluar</a>', true);
          if (MRK()) {
            menuEl.querySelector('[data-rkt]').onclick = function () { var th = document.getElementById('btnTheme'); if (o.onTheme) o.onTheme(); else if (window.POSTHEME) window.POSTHEME.toggle(); else if (th) th.click(); else hint('Mode terang/gelap belum tersedia di halaman ini'); };
            menuEl.querySelector('[data-rkl]').onclick = function () { MRK().ganti('lama'); };
          }
          menuEl.querySelector('[data-pbx]').onclick = logout;
        }
        menuEl.dataset.k = b.dataset.pbm;
      });
      var setH = function () { document.documentElement.style.setProperty('--pbh', bar.offsetHeight + 'px'); };
      setH(); try { new ResizeObserver(setH).observe(bar); } catch (e) { addEventListener('resize', setH); }
      /* HP: gulirkan menu ke tombol yang aktif supaya kelihatan (mis. Hub di ujung kanan) */
      var nv = bar.querySelector('.pb-nav'), seeOn = function () {
        var on = nv && nv.querySelector('.on'); if (!on || nv.scrollWidth <= nv.clientWidth) return;
        nv.scrollLeft += on.getBoundingClientRect().left - nv.getBoundingClientRect().left - (nv.clientWidth - on.offsetWidth) / 2;
      };
      if (nv) nv.addEventListener('scroll', closeMenu, { passive: true });
      seeOn(); setTimeout(seeOn, 300); addEventListener('load', seeOn); try { document.fonts.ready.then(seeOn); } catch (e) { }
      if (!o.tools || !o.tools.length) { setSync(navigator.onLine !== false); addEventListener('online', function () { setSync(true); }); addEventListener('offline', function () { setSync(false); }); }
      tick(); setInterval(tick, 5000);
      return bar;
    },
    /* tampilkan layar "masuk dulu" bila belum login di Positif POS */
    block: function (msg) {
      style();
      var show = function () {
        var d = document.createElement('div'); d.className = 'pb-block';
        d.innerHTML = '<div><img src="' + LOGO + '" alt="Positif"><p>' + esc(msg || 'Masuk dulu ke Positif POS. Setelah itu aplikasi ini terbuka otomatis.') + '</p><a href="index.html">Buka Positif POS</a></div>';
        document.body.appendChild(d);
      };
      if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
    }
  };
  window.POSBAR = POSBAR;
})();
/* NAV AKTIF (HP): bar menu/tab yang bisa digeser otomatis menggulir ke menu yang sedang aktif */
(function(){if(window.__navAktif)return;window.__navAktif=1;
  var SEL='header nav,nav.mn,.pb-nav,.ptabs,#tabs,#rail,.rail,.chips,.chr,.lg4',raf=0;
  function run(){raf=0;if(!matchMedia('(max-width:860px)').matches)return;
    var cs=document.querySelectorAll(SEL);
    for(var i=0;i<cs.length;i++){var c=cs[i];if(c.scrollWidth<=c.clientWidth+2)continue;
      var a=c.querySelector('.on');if(!a||c._na===a)continue;c._na=a;
      c.scrollLeft+=a.getBoundingClientRect().left-c.getBoundingClientRect().left-(c.clientWidth-a.offsetWidth)/2}}
  function q(){if(!raf)raf=requestAnimationFrame(run)}
  function go(){q();setTimeout(q,400)}
  try{new MutationObserver(q).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})}catch(e){}
  addEventListener('load',go);addEventListener('resize',q);document.addEventListener('DOMContentLoaded',go);go();
})();
