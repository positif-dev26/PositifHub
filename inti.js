/* TEMA: pastikan tema.js (mode terang/gelap bersama) termuat sedini mungkin */
(function(){if(window.POSTHEME)return;try{if(document.readyState==='loading'){document.write('<script src="tema.js?v=3"><\/script>')}else{var s=document.createElement('script');s.src='tema.js?v=3';(document.head||document.documentElement).appendChild(s)}}catch(e){}})();
/* IKON MENU: ikon menu atas dibaca dari ikon-menu.js (satu tempat untuk semua halaman) */
(function(){if(window.MENUIKON)return;try{if(document.readyState==='loading'){document.write('<script src="ikon-menu.js?v=19"><\/script>')}else{var s=document.createElement('script');s.src='ikon-menu.js?v=19';(document.head||document.documentElement).appendChild(s)}}catch(e){}})();
/* MENU ORDER v1.0: grup Order (Marketplace, Rekap Order, Kaos Custom) dibaca dari order-menu.js */
(function(){if(window.ORDERMENU)return;try{if(document.readyState==='loading'){document.write('<script src="order-menu.js?v=2"><\/script>')}else{var s=document.createElement('script');s.src='order-menu.js?v=2';(document.head||document.documentElement).appendChild(s)}}catch(e){}})();
/* MENU STOK v1.0 (18 Des 2026): grup Stok (Stok Produk, Stok Bahan Baku, Stok DTF) dibaca dari stok-menu.js */
(function(){if(window.STOKMENU)return;try{if(document.readyState==='loading'){document.write('<script src="stok-menu.js?v=2"><\/script>')}else{var s=document.createElement('script');s.src='stok-menu.js?v=2';(document.head||document.documentElement).appendChild(s)}}catch(e){}})();
(function(){const h=document.head||document.documentElement;if(!document.querySelector('link[href^="ikon.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='ikon.css?v=20261130b';h.appendChild(l)}if(!document.querySelector('link[data-pcg]')){['https://fonts.googleapis.com','https://fonts.gstatic.com'].forEach(u=>{const p=document.createElement('link');p.rel='preconnect';p.href=u;if(u.includes('gstatic'))p.crossOrigin='';p.setAttribute('data-pcg','1');h.appendChild(p)})}document.querySelectorAll('link[rel~="icon"]').forEach(x=>x.remove());[['image/x-icon','48x48','favicon.ico'],['image/svg+xml','any','icon.svg'],['image/png','192x192','icon-192.png']].forEach(([t,z,f])=>{const l=document.createElement('link');l.rel='icon';l.type=t;l.setAttribute('sizes',z);l.href=f+'?v=2';h.appendChild(l)})})();
/* Positif POS — inti bersama: login, server, sinkron, simpan di perangkat, menu utama, akun.
   Dipakai index.html dan produksi.html. Ubah di sini = berlaku di semua halaman. */
/* ---------- HALAMAN: setiap menu besar punya file HTML sendiri ----------
   Halaman mengisi PAGE_TABS (menu yang ada di file itu) dan PAGE_HOME sebelum memuat inti.js.
   Pindah ke menu di file lain = buka file itu; data langsung tampil dari simpanan perangkat. */
const PAGE_TABS=window.PAGE_TABS||['beranda'];
const PAGE_HOME=window.PAGE_HOME||'beranda';
/* menu yang punya file HTML sendiri */
const PAGE_OF={beranda:'index.html',kasir:'kasir.html',riwayat:'penjualan.html',laporan:'penjualan.html',produk:'produk.html',stok:'produk.html',produksi:'produksi.html',produksiK:'produksi.html',pengguna:'pengaturan.html',peran:'pengaturan.html',cadangan:'pengaturan.html',server:'pengaturan.html'};
/* aplikasi terpisah (punya server sendiri) */
const EXT={nota:'nota-langganan.html',bahan:'stok-bahan-baku-v9.html',pesanan:'pesanan-custom.html',rekap:'rekap-order-custom.html',ordermp:'order-marketplace.html',retur:'retur.html',reject:'retur.html?m=reject',kinerja:'kinerja.html',kinerjaR:'kinerja.html?ws=g2',kinerjaK:'kinerja.html?ws=g1',karH:'kinerja.html#hasil',karC:'kinerja.html#hadir',karD:'kinerja.html#atur',karS:'kinerja.html#jobdesk',karP:'kinerja.html#peraturan',karJ:'kinerja.html#jsop',karY:'kinerja.html#saya',makloon:'makloon.html',keuangan:'keuangan.html',laba:'laba-toko.html',harga:'list-harga.html',dtf:'dtf.html'};
let LEAVING=false,LEAVE_T=null,LEAVE_TXT='';
/* nama menu untuk tulisan "Membuka ..." di samping status sinkron */
const PG_NAME={nota:'Nota Langganan',beranda:'Beranda',kasir:'Kasir',riwayat:'Penjualan',laporan:'Penjualan',produk:'Produk',stok:'Produk',bahan:'Stok bahan baku',produksi:'Produksi Jersey',produksiK:'Produksi Kaos',pesanan:'Kaos Custom',rekap:'Rekap Order',ordermp:'Order Marketplace',retur:'Retur',reject:'Reject',kinerja:'Karyawan',kinerjaR:'Kinerja Wonodadi',kinerjaK:'Kinerja Kedawung',karH:'Hasil kerja',karC:'Gaji',karD:'Data karyawan',karS:'Setor hasil',karP:'Peraturan',karJ:'Jobdesk & SOP',karY:'Jobdesk saya',makloon:'Makloon',keuangan:'Keuangan',laba:'Laba Toko',harga:'List Harga',dtf:'Stok DTF',pengguna:'Pengaturan',peran:'Pengaturan',cadangan:'Pengaturan',server:'Pengaturan'};
function pgInfo(t){const e=$('sync');if(!e)return;if(!LEAVE_TXT)LEAVE_TXT=e.textContent;e.textContent=t;e.className='muted'}
/* lepas kunci "sedang pindah halaman": dipakai saat halaman tampil lagi dari tombol Kembali, atau perpindahan tidak terjadi */
function leaveReset(){LEAVING=false;clearTimeout(LEAVE_T);const e=$('sync');if(e&&LEAVE_TXT){e.textContent=LEAVE_TXT;e.className='muted'}LEAVE_TXT='';document.documentElement.style.cursor=''}
async function goPage(t){if(LEAVING)return;LEAVING=true;
 const nm=PG_NAME[t]||'halaman';document.documentElement.style.cursor='progress';
 /* tunggu kiriman yang sedang jalan selesai dulu, supaya perubahan tidak terkirim dua kali */
 const t0=Date.now();if(typeof flushing!=='undefined'&&flushing&&!DEDUP())pgInfo('Menyimpan perubahan dulu, lalu membuka '+nm+'...');
 if(!DEDUP())while(typeof flushing!=='undefined'&&flushing&&Date.now()-t0<8000)await new Promise(r=>setTimeout(r,80));
 pgInfo('Membuka '+nm+'...');
 try{await Promise.race([snapNow(),new Promise(r=>setTimeout(r,1200))])}catch(e){}
 clearTimeout(LEAVE_T);LEAVE_T=setTimeout(leaveReset,8000);
 location.href=EXT[t]||((PAGE_OF[t]||'index.html')+'#'+t)}
addEventListener('pageshow',e=>{if(e.persisted)leaveReset()});
addEventListener('pagehide',()=>{try{snapNow()}catch(e){}});
const K='positif_pos_v1',LOGO='data:image/png;base64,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';
let _i=1,_n=0;const nid=()=>Date.now()*1000+(_n++%1000);
const mk=(c,s,st)=>({id:_i++,color:c,size:s,barcode:'',img:null,stock:st,price:0});
const seed=()=>{_i=1;return{v:2,seq:100,log:[],low:10,sales:[],orders:[],products:[
{id:1,name:'Kaos Polos Cotton 30s',cat:'Kaos',price:65000,variants:['Hitam','Putih'].flatMap(c=>['M','L','XL'].map(s=>mk(c,s,20)))},
{id:2,name:'Jersey Futsal Printing',cat:'Jersey',price:120000,variants:['M','L','XL'].map(s=>mk('',s,15))},
{id:3,name:'Kemeja Kerja PDH',cat:'Kemeja',price:145000,variants:[mk('','',15)]},
{id:4,name:'Jasa Sablon DTF (per titik)',cat:'Jasa',price:25000,variants:[mk('','',9999)]},
{id:5,name:'Nama + Nomor Punggung',cat:'Jasa',price:20000,variants:[mk('','',9999)]}]}};
function migrate(o){if(!o||!o.products)return null;if(o.v===2)return o;const g={};
 o.products.forEach(p=>{const m=p.name.match(/^(.*) - (\S+)$/),b=m?m[1]:p.name,k=b+'|'+p.cat;
 (g[k]=g[k]||{id:p.id,name:b,cat:p.cat,price:p.price,variants:[]}).variants.push({id:p.id,color:'',size:m?m[2]:'',barcode:p.barcode||'',img:p.img||null,stock:p.stock,price:p.price})});
 o.products=Object.values(g);o.v=2;return o}
let S=emptyS();


const $=id=>document.getElementById(id);
const _vd=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'),nf=n=>Number(n||0).toLocaleString('id-ID'),fd=v=>{v=String(v==null?'':v).replace(/\D/g,'');return v?Number(v).toLocaleString('id-ID'):''};
function numInit(e){if(e._n)return;e._n=1;Object.defineProperty(e,'value',{get(){return _vd.get.call(this).replace(/\./g,'')},set(v){_vd.set.call(this,fd(v))},configurable:true});_vd.set.call(e,fd(_vd.get.call(e)));
 e.addEventListener('input',()=>{const a=_vd.get.call(e),f=fd(a);if(f===a)return;const d=a.slice(0,e.selectionStart).replace(/\D/g,'').length;_vd.set.call(e,f);let i=0,c=0;while(i<f.length&&c<d){if(/\d/.test(f[i]))c++;i++}e.setSelectionRange(i,i)},true)}
new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.matches('input[data-n]'))numInit(n);n.querySelectorAll('input[data-n]').forEach(numInit)}))).observe(document.documentElement,{childList:true,subtree:true});
document.querySelectorAll('input[data-n]').forEach(numInit);
const rp=n=>'Rp'+Number(n||0).toLocaleString('id-ID');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const vl=v=>[v.color,v.size].filter(Boolean).join(' / ')||'Standar';
const vp=(p,v)=>v.price||p.price;
const bcv=v=>v.barcode||String(v.id);
const cn=(p,v)=>p.name+(p.variants.length>1?' ('+vl(v)+')':'');
const allV=()=>S.products.flatMap(p=>p.variants.map(v=>({p,v})));
const findV=id=>allV().find(x=>x.v.id===id);
const isJ=v=>v.stock>=9999;
const stt=v=>isJ(v)?'Jasa':v.stock<1?'Habis':v.stock<=S.low?'Menipis':'Aman';
function logS(x,type,before,after,note){S.log.unshift({id:nid(),date:new Date().toISOString(),name:cn(x.p,x.v),type,before,after,note:note||''});logCut()}
/* batas riwayat stok: 1000 catatan selain penjualan + 300 catatan penjualan (penjualan lengkap ada di S.sales).
   Dibuang paling banyak 3 per jenis tiap ada catatan baru, supaya penyimpanan tidak tersendat. */
function logCut(){const cut=(f,max)=>{let n=0;for(const e of S.log)if(f(e))n++;for(let i=S.log.length-1,k=Math.min(3,n-max);i>=0&&k>0;i--)if(f(S.log[i])){S.log.splice(i,1);k--}};
 cut(e=>e.type==='Penjualan',300);cut(e=>e.type!=='Penjualan',1000)}

const ICO={};/* SVG lama dihapus: semua ikon = Google Material Symbols (lihat MSN di bawah) */
/* ===== IKON GOOGLE (Material Symbols Sharp): nonaktif outline, aktif filled ===== */
(function(){
 if(!document.querySelector('link[data-ms]')){const l=document.createElement('link');l.rel='stylesheet';l.setAttribute('data-ms','1');l.href='https://fonts.googleapis.com/css2?family=Material+Symbols+Sharp:opsz,wght,FILL,GRAD@20..48,300..500,0..1,-25..0&display=block';document.head.appendChild(l)}
 if(!document.getElementById('mscss')){const st=document.createElement('style');st.id='mscss';st.textContent=
  ".ms{width:1em;height:1em;display:inline-block;flex:none}"+
  ".nv.on .ms,.hub button:active .ms{--ms-f:1;--ms-w:400}"+
  ".badge .ms{font-size:14px;--ms-w:500}"+
  ".zm .ms{font-size:18px;color:#fff}"+
  ".ppx .ms,.jh .ms,.ib4 .ms,.lnk .ms,.btn .ms{vertical-align:middle}";
  document.head.appendChild(st)}
})();
const MSN={payments:'payments',moped_package:'moped_package',home:'home',receipt:'universal_currency',shirt:'checkroom',box:'box',package:'package_2',monitoring:'monitoring',layout:'auto_awesome_mosaic',layers:'layers',factory:'factory',clipboard:'assignment',grid:'qr_code_scanner',sticker:'sticky_note_2',workflow:'account_tree',printer:'print',check:'check_circle',ban:'cancel',warehouse:'warehouse',scissors:'content_cut',sparkles:'auto_awesome',history:'history',sliders:'tune',plus:'add',minus:'remove',equal:'equal',refresh:'refresh',barcode:'barcode',expand:'open_in_new',rekap:'assignment_turned_in',retur:'assignment_return',settings:'settings',shield:'shield',chart:'bar_chart',filter:'filter_alt',users:'group',badge:'badge',thumb:'grid_view',trash:'delete',key:'key',logout:'logout',upload:'upload',copy:'content_copy',sheet:'table_chart',x:'close',db:'database',lock:'lock',unlock:'lock_open',tag:'sell',zoom:'zoom_in',warn:'warning',more:'more_horiz',clock:'schedule'};
const MSX={order:'print',ban:'cancel',pencil:'edit',trash:'delete',printer:'print',scissors:'content_cut',shirt:'checkroom',truck:'local_shipping',sparkles:'auto_awesome',users:'group'};
/* IKON KUSTOM (SVG) — Mesin Jahit, tidak ada di Google Material Symbols. Mengikuti --ms-f / --ms-w / --ms-g seperti ikon Google. Pakai: MS('jahit') atau IC('jahit') */
const JSVG='<svg class="ms-s" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g class="ms-ln"><path d="M3.95 13.35V6.65H19.25V20.5H2.95V17.7H13.8V11.35"/><path d="M15.2 11.35H8.55L7.75 13.35H3.1"/><path d="M5.9 13.35V15.7"/><path d="M20.25 8.65H21.25V13.1H20.25"/><circle cx="16.6" cy="10.6" r="1.3"/></g><g class="ms-fl"><path fill-rule="evenodd" d="M3.95 6.65H19.25V8.65H21.25V13.1H19.25V20.5H2.95V17.7H13.8V11.35H8.55L7.75 13.35H5.9V15.7V13.35H3.95Z M17.75 10.6a1.15 1.15 0 1 0 -2.3 0a1.15 1.15 0 1 0 2.3 0Z"/></g><g class="ms-fk"><path d="M3.95 6.65H19.25V8.65H21.25V13.1H19.25V20.5H2.95V17.7H13.8V11.35H8.55L7.75 13.35H5.9V15.7V13.35H3.95Z"/></g><path class="ms-st" d="M16.4 2.7V6.65"/></svg>';window.MSVG={jahit:JSVG};
(function(){if(!document.getElementById('ms-svg-css')){const st=document.createElement('style');st.id='ms-svg-css';st.textContent='.ms-s{display:block;width:1em;height:1em;overflow:visible;color:inherit}'
      + '.ms-s .ms-ln,.ms-s .ms-fk,.ms-s .ms-st{fill:none;stroke:currentColor;stroke-linecap:butt;stroke-linejoin:miter;stroke-miterlimit:10;stroke-width:calc(var(--ms-w,300) * .0043px + .41px + var(--ms-g,0) * .004px)}'
      + '.ms-s .ms-fl{fill:currentColor;stroke:none}'
      + '.ms-s .ms-ln{opacity:calc(1 - var(--ms-f,0));transition:opacity .15s}'
      + '.ms-s .ms-fl,.ms-s .ms-fk{opacity:var(--ms-f,0);transition:opacity .15s}';document.head.appendChild(st)}})();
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
const MS=(n,sz)=>'<span class="ms" aria-hidden="true"'+(sz?' style="font-size:'+sz+'px"':'')+'>'+(n==='jahit'?JSVG:n==='kaoscustom'?window.KCSVG():(MSX[n]||n))+'</span>';
const IC=n=>'<span class="ico ms" aria-hidden="true">'+(n==='jahit'?JSVG:n==='kaoscustom'?window.KCSVG():(MSN[n]||n))+'</span>';
const MIK=(k,d)=>(window.MENUIKON&&window.MENUIKON[k])||d;const NIK={produksiK:'produksi',kinerjaR:'kinerja',kinerjaK:'kinerja',karH:'kinerja',karC:'kinerja',karD:'kinerja',karS:'kinerja',karP:'kinerja',karJ:'kinerja',karY:'kinerja'};
const NI={nota:'receipt_long',beranda:'home',kasir:'receipt',produk:'package',stok:'box',bahan:'stacks',produksi:'factory',produksiK:'factory',pesanan:'kaoscustom',rekap:'rekap',ordermp:'storefront',retur:'retur',reject:'retur',kinerja:'badge',kinerjaR:'badge',kinerjaK:'badge',karH:'badge',karC:'badge',karD:'badge',karS:'badge',karP:'badge',karJ:'badge',karY:'badge',makloon:'moped_package',dtf:'print'};
const tabs=[['beranda','POS'],['kasir','Kasir'],['produk','Produk'],['stok','Stok Produk'],['bahan','Stok Bahan Baku'],['produksi','Produksi'],['pesanan','Kaos Custom'],['riwayat','Riwayat'],['laporan','Laporan'],['cadangan','Cadangan data']];
/* aplikasi Hub: [nama, file, izin] — izin diatur di Pengaturan > Pengguna / Peran */
const HUBAPPS=[['Resi Print','resi_print.html','app_resi_print'],['Resi Video Packing','resi_video_packing.html','app_resi_video'],['Resi Pickup Kurir','resi_pickup-kurir.html','app_resi_pickup'],['Laporan Resi','laporan-resi.html','app_resi_laporan']];
/* 16 Des 2026: menu Design (dropdown) — Mockup, Layout Jersey, Layout Stiker. Layout Stiker dipindah ke sini dari tombol sendiri */
const DESAPPS=[['Mockup','mockup.html','app_mockup'],['Layout Jersey','layout-jersey.html','app_jersey'],['Layout Stiker','LAYOUT_STIKER.html','app_layout']];
/* 16 Des 2026: menu Resi (dropdown Hub) dipindah ke samping Kasir — hubR = Resi, hubD = Design */
const hubR=()=>(HUBAPPS.some(a=>can(a[2]))?`<span class="hub"><button class="hubb" id="hubcaret" title="Resi" aria-label="Resi" aria-haspopup="true" aria-expanded="false" onclick="hubToggle(event)">${IC(MIK('hub','grid'))}<span class=mi>arrow_drop_down</span></button></span>`:'');
const hubD=()=>(DESAPPS.some(a=>can(a[2]))?`<span class="hub hubd"><button class="hubb" id="dscaret" title="Design" aria-label="Design" aria-haspopup="true" aria-expanded="false" onclick="dsToggle(event)">${IC(MIK('design','design_services'))}<span class=mi>arrow_drop_down</span></button></span>`:'');
let hubT=null,dsT=null;
function hubOpen(hov){
 if(hov&&!matchMedia('(hover:hover)').matches)return;
 clearTimeout(hubT);const m=$('hubmenu'),h=document.querySelector('.hub:not(.hubd)');if(!m||!h)return;
 const r=h.getBoundingClientRect();m.style.top=r.bottom+'px';m.style.left=Math.max(4,Math.min(r.left,innerWidth-m.offsetWidth-4))+'px';
 m.classList.add('on');$('hubcaret').setAttribute('aria-expanded','true');
 m.style.left=Math.max(4,Math.min(r.left,innerWidth-m.offsetWidth-4))+'px'}
function hubClose(hov){
 if(hov){clearTimeout(hubT);hubT=setTimeout(()=>hubClose(0),150);return}
 const m=$('hubmenu');if(m)m.classList.remove('on');const c=$('hubcaret');if(c)c.setAttribute('aria-expanded','false')}
function hubToggle(e){e.stopPropagation();const m=$('hubmenu');m&&m.classList.contains('on')?hubClose(0):hubOpen(0)}
document.addEventListener('click',e=>{if(!e.target.closest('.hub:not(.hubd)'))hubClose(0);if(!e.target.closest('.hubd'))try{dsClose(0)}catch(x){}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hubClose(0);try{dsClose(0)}catch(x){}}});
addEventListener('resize',()=>{hubClose(0);try{dsClose(0)}catch(x){}});
addEventListener('resize',()=>{try{stk()}catch(e){}});
document.addEventListener('scroll',()=>{hubClose(0);try{dsClose(0)}catch(x){}},true);
const HID='Disembunyikan';
const TABS=['beranda','kasir','riwayat','laporan','produk','stok','bahan','pesanan','rekap','retur','produksi','produksiK','pengguna','peran','cadangan','server'];let tab=(l=>TABS.includes(l)?l:PAGE_HOME)(location.hash.slice(1)),cart=[],q='',cat=HID,pk=null;
const cats=()=>['Semua',...new Set(S.products.map(p=>p.cat))];
const today=d=>new Date(d).toDateString()===new Date().toDateString();
const fmt=d=>new Date(d).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
$('lg').src=LOGO;
/* menu atas seragam dengan posbar.js: logo sama, tombol refresh & mode terang/gelap */
(function(){const lg=$('lg');if(lg){const im=new Image();im.onload=()=>{lg.src='logo-positif.png';lg.style.filter='none'};im.src='logo-positif.png'}
 const a=$('acc'),h=a&&a.parentNode;if(!h||$('hdrRef'))return;
 const mk=(id,t,ic,fn)=>{const b=document.createElement('button');b.className='hib';b.id=id;b.title=t;b.setAttribute('aria-label',t);b.innerHTML='<span class="ico ms" aria-hidden="true">'+ic+'</span>';b.onclick=fn;return b};
 h.insertBefore(mk('hdrRef','Muat ulang data','refresh',()=>{try{syncNow()}catch(e){}}),a);
 h.insertBefore(mk('hdrTema','Ganti tema terang/gelap','light_mode',()=>{try{if(window.POSTHEME)POSTHEME.toggle();else toast('Mode terang/gelap belum tersedia di halaman ini')}catch(e){}}),a)})();
let pend=null;
const SALES=[['riwayat','Riwayat penjualan'],['laporan','Laporan penjualan']];
const nb=(k,l)=>{const n=k==='produksi'?lowN('jersey'):k==='produksiK'?lowN('kaos'):0;return `<button class="nv${k===tab?' on':''}" title="${l}" aria-label="${l}" onclick="tab='${k}';render()">${IC(MIK(NIK[k]||k,NI[k]))}${k==='beranda'?'':`<span class="nl">${l}</span>`}${n?'<span class="bgn">'+n+'</span>':''}</button>`};
/* MENU RINGKAS v1.0 (uji coba): isi grup diatur di ikon-menu.js */
const MRK=()=>window.MENURINGKAS&&MENURINGKAS.on?MENURINGKAS:null;
const rkTab=k=>k==='penjualan'?(SALES.find(s=>can(s[0]))||[])[0]:k==='kinerja'?(GRP.kinerja.it.find(t=>tabOk(t[0]))||[])[0]:k;
const rkAda=k=>k.startsWith('app_')?can(k):!!rkTab(k)&&tabOk(rkTab(k));
const rkCur=k=>k===tab||(k==='penjualan'&&SALES.some(s=>s[0]===tab))||(k==='produk'&&tab==='stok');
const rkAct=k=>k.startsWith('app_')?`location.href='${MRK().ITEM[k][1]}'`:`go('${rkTab(k)}')`;
const rkBg=(n,c)=>n?'<span class="bgn'+(c||'')+'">'+n+'</span>':'';
const rkNav=()=>MRK().susun(rkAda).map(g=>{const on=g.n.some(rkCur)?' on':'',n=rkBg(g.n.reduce((s,k)=>s+grpN(k),0));
 if(g.n.length===1){const k=g.n[0],x=MRK().ITEM[k];return `<button class="nv${on}" title="${x[0]}" aria-label="${x[0]}" onclick="${rkAct(k)}">${IC(MIK(x[3],''))}<span class="nl">${x[2]}</span>${n}</button>`}
 return `<button class="nv grp${on}" data-g="r:${g.k}" title="${g.nama}" aria-label="${g.nama}" aria-haspopup="true" onclick="grpToggle(event,'r:${g.k}')">${IC(MIK(g.ikon,''))}<span class="nl">${g.nama}</span><span class="grc mi">arrow_drop_down</span>${n}</button>`}).join('');
const rkIsi=g=>MRK().susun(rkAda).find(x=>'r:'+x.k===g).isi.map(k=>k==='-'?'<hr>':`<a role="menuitem" href="#" class="${rkCur(k)?'cur':''}" onclick="grpClose(0);${rkAct(k)};return false">${MRK().ITEM[k][0]}${rkBg(grpN(k),' gb')}</a>`).join('');
const navH=()=>MRK()?rkNav():(can('kasir')?nb('kasir','Kasir'):'')+hubR()
 +(SALES.some(s=>can(s[0]))?`<button class="nv${SALES.some(s=>s[0]===tab)?' on':''}" title="Penjualan" aria-label="Penjualan" onclick="go('${SALES.find(s=>can(s[0]))[0]}')">${IC(MIK('penjualan','monitoring'))}<span class="nl">Penjualan</span></button>`:'')
 +[['@stok'],['@produksi'],['@order'],['nota','Nota Langganan'],['@retur'],['@kinerja'],['makloon','Makloon'],['keuangan','Keuangan'],['laba','Laba Toko'],['harga','List Harga']].map(t=>t[0][0]==='@'?grpB(t[0].slice(1)):tabOk(t[0])?nb(t[0],t[1]):'').join('')+hubD();
/* menu bergrup (Produksi, Kinerja): 1 tombol + dropdown. Kalau akun hanya boleh 1 pilihan, tombol langsung membuka halaman itu. */
const GRP={produksi:{l:'Produksi',ic:'factory',it:[['produksi','Produksi Jersey','Jersey'],['produksiK','Produksi Kaos','Kaos']]},kinerja:{l:'Kinerja',ic:'badge',it:[['karY','Jobdesk saya','Jobdesk saya'],['karH','Hasil kerja','Hasil kerja'],['karC','Gaji','Gaji'],['karS','Setor hasil','Setor hasil'],['karP','Peraturan','Peraturan'],['karJ','Jobdesk & SOP','Jobdesk & SOP'],['karD','Data karyawan','Data karyawan']]},retur:{l:'Retur',ic:'retur',it:[['retur','Retur','Retur'],['reject','Reject','Reject']]},
 /* 16 Des 2026 — Menu Order v1.0: Marketplace → Rekap Order → Kaos Custom (urutan & nama sama dengan order-menu.js) */
 order:{l:'Order',ic:'shopping_bag',it:[['ordermp','Marketplace','Marketplace'],['rekap','Rekap Order','Rekap'],['pesanan','Kaos Custom','Kaos Custom']]},
 /* 18 Des 2026 — Menu Stok v1.0: Stok Produk → Stok Bahan Baku → Stok DTF (sama dengan stok-menu.js) */
 stok:{l:'Stok',ic:'inventory_2',it:[['produk','Stok Produk','Produk'],['bahan','Stok Bahan Baku','Bahan Baku'],['dtf','Stok DTF','DTF']]}};
const grpN=k=>k==='produksi'?lowN('jersey'):k==='produksiK'?lowN('kaos'):0;
const grpB=g=>{const G=GRP[g],ok=G.it.filter(t=>tabOk(t[0]));if(!ok.length)return'';if(ok.length===1)return nb(ok[0][0],ok[0][1]);
 /* v1.9: Kinerja tanpa dropdown — satu tombol ke halaman pertama yang boleh dibuka */
 if(g==='kinerja')return nb(ok[0][0],'Kinerja');const cur=ok.find(t=>t[0]===tab),n=ok.reduce((s,t)=>s+grpN(t[0]),0);
 return `<button class="nv grp${cur?' on':''}" data-g="${g}" title="${G.l}" aria-label="${G.l}" aria-haspopup="true" onclick="grpToggle(event,'${g}')">${IC(MIK(g,G.ic))}<span class="nl">${G.l}${cur?' · '+cur[2]:''}</span><span class="grc mi">arrow_drop_down</span>${n?'<span class="bgn">'+n+'</span>':''}</button>`};
let grpT=null;
function grpOpen(g,hov){if(hov&&!matchMedia('(hover:hover)').matches)return;clearTimeout(grpT);hubClose(0);ddClose(0);dsClose(0);accClose();const b=document.querySelector('.grp[data-g="'+g+'"]');if(!b)return;
 const m=mkMenu('grpmenu',g.startsWith('r:')?rkIsi(g):GRP[g].it.filter(t=>tabOk(t[0])).map(t=>{const n=grpN(t[0]);return `<a role="menuitem" href="#" class="${t[0]===tab?'cur':''}" onclick="grpClose(0);go('${t[0]}');return false">${t[1]}${n?'<span class="bgn gb">'+n+'</span>':''}</a>`}).join(''));
 m.dataset.g=g;placeMenu(m,b)}
function grpClose(hov){if(hov){if(!matchMedia('(hover:hover)').matches)return;clearTimeout(grpT);grpT=setTimeout(()=>grpClose(0),150);return}const m=$('grpmenu');if(m)m.classList.remove('on')}
function grpToggle(e,g){e.stopPropagation();const m=$('grpmenu');m&&m.classList.contains('on')&&m.dataset.g===g?grpClose(0):grpOpen(g,0)}
document.addEventListener('click',e=>{if(!e.target.closest('.grp')&&!e.target.closest('#grpmenu'))grpClose(0)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')grpClose(0)});
addEventListener('resize',()=>grpClose(0));document.addEventListener('scroll',e=>{if(!(e.target.closest&&e.target.closest('#grpmenu')))grpClose(0)},true);
let ddT=null;
function ddOpen(hov){if(hov&&!matchMedia('(hover:hover)').matches)return;clearTimeout(ddT);const m=$('ddmenu'),b=document.querySelector('.dd');if(!m||!b)return;const r=b.getBoundingClientRect();m.style.top=r.bottom+'px';m.classList.add('on');m.style.left=Math.max(4,Math.min(r.left,innerWidth-m.offsetWidth-4))+'px'}
function ddClose(hov){if(hov){clearTimeout(ddT);ddT=setTimeout(()=>ddClose(0),150);return}const m=$('ddmenu');if(m)m.classList.remove('on')}
function ddToggle(e){e.stopPropagation();const m=$('ddmenu');m&&m.classList.contains('on')?ddClose(0):ddOpen(0)}
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;for(const[id,fn]of[['pm','closePm'],['hm','closeHm'],['pk','closePk'],['ed','edClose'],['modal','closeM']]){const m=$(id),f=window[fn];if(m&&f&&m.classList.contains('on')){f();e.stopImmediatePropagation();e.preventDefault();return}}},true);
function go(t){tab=t;ddClose(0);render()}
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))ddClose(0)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')ddClose(0)});
/* ===== menu dropdown: dibuat di <body> supaya tidak terpotong header/nav di HP ===== */
function mkMenu(id,html){let m=$(id);if(!m){m=document.createElement('div');m.id=id;m.className='hubmenu';m.setAttribute('role','menu');document.body.appendChild(m)}m.innerHTML=html;return m}
function placeMenu(m,a){const r=a.getBoundingClientRect();m.classList.add('on');m.style.top=(r.bottom+6)+'px';m.style.left=Math.max(6,Math.min(r.left,innerWidth-m.offsetWidth-6))+'px'}
function hubOpen(hov){if(hov&&!matchMedia('(hover:hover)').matches)return;clearTimeout(hubT);ddClose(0);dsClose(0);grpClose(0);accClose();const h=document.querySelector('.hub:not(.hubd)');if(!h)return;placeMenu(mkMenu('hubmenu',HUBAPPS.filter(a=>can(a[2])).map(a=>`<a role="menuitem" href="${a[1]}">${a[0]}</a>`).join('')),h);const c=$('hubcaret');if(c)c.setAttribute('aria-expanded','true')}
function ddOpen(hov){if(hov&&!matchMedia('(hover:hover)').matches)return;clearTimeout(ddT);hubClose(0);dsClose(0);const b=document.querySelector('.dd');if(!b)return;placeMenu(mkMenu('ddmenu',SALES.filter(s=>can(s[0])).map(s=>`<a role="menuitem" href="#" class="${s[0]===tab?'cur':''}" onclick="go('${s[0]}');return false">${s[1]}</a>`).join('')),b)}
function ddClose(hov){if(hov){if(!matchMedia('(hover:hover)').matches)return;clearTimeout(ddT);ddT=setTimeout(()=>ddClose(0),150);return}const m=$('ddmenu');if(m)m.classList.remove('on')}
function hubClose(hov){if(hov){if(!matchMedia('(hover:hover)').matches)return;clearTimeout(hubT);hubT=setTimeout(()=>hubClose(0),150);return}const m=$('hubmenu');if(m)m.classList.remove('on');const c=$('hubcaret');if(c)c.setAttribute('aria-expanded','false')}
/* menu Design: dropdown seperti Positif Hub */
function dsOpen(hov){if(hov&&!matchMedia('(hover:hover)').matches)return;clearTimeout(dsT);hubClose(0);ddClose(0);grpClose(0);accClose();const h=document.querySelector('.hubd');if(!h)return;placeMenu(mkMenu('dsmenu',DESAPPS.filter(a=>can(a[2])).map(a=>`<a role="menuitem" href="${a[1]}">${a[0]}</a>`).join('')),h);const c=$('dscaret');if(c)c.setAttribute('aria-expanded','true')}
function dsClose(hov){if(hov){if(!matchMedia('(hover:hover)').matches)return;clearTimeout(dsT);dsT=setTimeout(()=>dsClose(0),150);return}const m=$('dsmenu');if(m)m.classList.remove('on');const c=$('dscaret');if(c)c.setAttribute('aria-expanded','false')}
function dsToggle(e){e.stopPropagation();const m=$('dsmenu');m&&m.classList.contains('on')?dsClose(0):dsOpen(0)}

let _h0=1;addEventListener('popstate',()=>{const l=location.hash.slice(1);if(l==='stok'){tab='stok';render();return}if(TABS.includes(l)&&l!==tab){tab=l;render()}});
function render(){if(tab==='stok'){tab='produk';window.PSUB_REQ='stok'}if(ready&&!tabOk(tab))tab='beranda';if(!PAGE_TABS.includes(tab)){goPage(tab);return}$('view').classList.toggle('bahan',tab==='bahan'||(tab==='pesanan'&&pesananOn()));const hh='#'+tab;if(location.hash!==hh)try{history[_h0?'replaceState':'pushState'](null,'',hh)}catch(e){}_h0=0;
 if(!ready){
  $('nav').innerHTML=navH();$('view').classList.toggle('full',tab==='beranda');
  if(pend)pend();else vBeranda();
  return}
 $('nav').innerHTML=navH();
 $('view').classList.toggle('full',tab==='beranda');
 $('view').classList.toggle('fit',FIT.includes(tab));accInit();
 if(!['beranda','bahan','pesanan','rekap','retur','pengguna','peran','cadangan','server'].includes(tab)&&!S.products.length&&!S.sales.length&&!S.orders.length&&!skipSetup){vSetup();return}
 if(!window._gp&&/[?&]gantipin=1/.test(location.search)){window._gp=1;setTimeout(chPin,300)}
 const vf=window[({beranda:'vBeranda',kasir:'vKasir',produk:'vProduk',stok:'vStok',bahan:'vBahan',produksi:'vProd',produksiK:'vProd',pengguna:'vPengaturan',peran:'vPengaturan',cadangan:'vPengaturan',server:'vPengaturan',pesanan:'vPesanan',riwayat:'vRiwayat',laporan:'vLaporan'})[tab]];if(vf)vf();stk();clkTick();
}
/* ---------- STOK BAHAN BAKU (aplikasi terpisah, dibuka di bawah menu) ---------- */
/* GANTI alamat ini bila file ada di repo/akun GitHub Pages lain, contoh:
   const BAHAN_URL='https://USERNAME.github.io/NAMA-REPO/stok-bahan-baku-v5.html'; */
const BAHAN_URL='stok-bahan-baku-v9.html';
/* ---------- PESANAN CUSTOM (aplikasi terpisah, dibuka di bawah menu) ----------
   PESANAN_FILE = nama file aplikasi yang diunggah ke repo GitHub yang sama dengan Positif POS.
   PESANAN_API  = link server Apps Script Pesanan Custom (berakhiran /exec), tempel di antara tanda kutip.
   Selama PESANAN_API masih kosong, menu Pesanan custom memakai tampilan lama. */
var PESANAN_FILE='pesanan-custom.html';
var PESANAN_API='https://script.google.com/macros/s/AKfycbw-FqOIohjsjl0z3xcYyAruy3oQ5oGbpXZGYp_pXlFPZ574kyfe78QNDsFY26uyM5dL/exec';
function pesananOn(){return /^https:\/\/script\.google\.com\/.+\/exec/.test(String(PESANAN_API).trim())}
function pesananSrc(){return PESANAN_FILE+'?embed=1&api='+encodeURIComponent(String(PESANAN_API).trim())+'&v='+Date.now()}
/* Setiap tombol dibuka / dimuat ulang, alamat diberi kode waktu baru sehingga browser
   selalu mengambil file TERBARU dari GitHub, bukan salinan lama (cache). */
const bahanSrc=()=>BAHAN_URL+(BAHAN_URL.includes('?')?'&':'?')+'v='+Date.now();
/* menu Stok bahan baku & Pesanan custom sekarang membuka file aplikasinya langsung (lihat EXT di atas) */
/* ---------- struk & perbesar foto (dipakai Kasir, Penjualan, Produk) ---------- */
let RCS=null,RW=100;try{RW=+localStorage.getItem("positif_rw")||100}catch(e){}
function setRW(v){RW=+v;try{localStorage.setItem("positif_rw",v)}catch(e){}}
function receipt(s){RCS=s;$("rw").value=RW;
 $('rc').innerHTML=`<img class="rlogo" src="${LOGO}" alt="Positif Clothing" style="display:block;width:70%;margin:0 auto 6px"><p style="text-align:center;margin:0" class="muted">${fmt(s.date)}<br>${s.id}</p><hr>`+
 s.items.map(i=>`<div>${esc(i.name)}</div><div class="row"><span>${nf(i.qty)} x ${rp(i.price)}</span><span>${rp(i.qty*i.price)}</span></div>`).join('')+
 `<hr><div class="row"><span>Subtotal</span><span>${rp(s.sub)}</span></div>${s.disc?`<div class="row"><span>Diskon</span><span>-${rp(s.disc)}</span></div>`:''}<div class="row"><b>Total</b><b>${rp(s.total)}</b></div><div class="row"><span>${s.pay}</span><span>${rp(s.paid)}</span></div>${s.paid>s.total?`<div class="row"><span>Kembali</span><span>${rp(s.paid-s.total)}</span></div>`:''}<hr><p style="text-align:center;margin:0">Terima kasih!</p>`;
 $('modal').classList.add('on');
}
function closeM(){$('modal').classList.remove('on')}
function printRc(){const s=RCS;if(!s)return;const w=RW,R=(a,b)=>`<div class="r"><span>${a}</span><span>${b}</span></div>`;
 const h=`<img src="${LOGO}"><div class="c">${fmt(s.date)}<br>${s.id}</div><hr>`+s.items.map(i=>`<div>${esc(i.name)}</div>`+R(nf(i.qty)+' x '+rp(i.price),rp(i.qty*i.price))).join('')+`<hr>`+R('Subtotal',rp(s.sub))+(s.disc?R('Diskon','-'+rp(s.disc)):'')+`<b>${R('Total',rp(s.total))}</b>`+R(s.pay,rp(s.paid))+(s.paid>s.total?R('Kembali',rp(s.paid-s.total)):'')+`<hr><div class="c">Terima kasih!</div>`;
 const f=document.createElement('iframe');f.style.cssText=`position:fixed;left:-9999px;top:0;width:${w}mm;height:10px;border:0`;
 f.srcdoc=`<!doctype html><html><head><meta charset="utf-8"><title>${s.id}</title><style>html,body{margin:0}body{width:${w}mm;box-sizing:border-box;padding:3mm 4mm 15mm;font:12px/1.4 ui-monospace,Menlo,monospace;color:#000;background:#fff}.r{display:flex;justify-content:space-between;gap:6px}hr{border:0;border-top:1px dashed #000;margin:5px 0}.c{text-align:center}img{display:block;width:70%;margin:0 auto 4px}</style></head><body>${h}</body></html>`;
 f.onload=()=>{const d=f.contentDocument,mm=Math.ceil(d.body.scrollHeight*25.4/96)+2,st=d.createElement('style');st.textContent=`@page{size:${w}mm ${mm}mm;margin:0}`;d.head.appendChild(st);f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)};document.body.appendChild(f)}
let ZL=[],ZI=0,CS='m';try{CS=localStorage.getItem('positif_cs')||'m'}catch(e){}if(!/^[smld]$/.test(CS))CS='m';document.documentElement.dataset.cs=CS;
const zb=(p,v)=>`<span class="zm" role="button" tabindex="0" aria-label="Perbesar foto" onclick="event.stopPropagation();zoomP(${p},${v})">${MS('zoom_in')}</span>`;
function zoomP(p,v){ZL=allV().filter(x=>x.v.img).map(x=>({v:x.v.id}));ZI=Math.max(0,ZL.findIndex(a=>a.v===v));zShow();$('zm').classList.add('on')}
function zShow(){const a=ZL[ZI],x=a&&findV(a.v);if(!x){zClose();return}
 $('zmc').innerHTML=`<div class="zi"><img src="${x.v.img}" alt="${esc(cn(x.p,x.v))}" draggable="false"></div><div class="row"><div><b style="font-size:18px">${esc(x.p.name)}</b><div class="muted">${esc(vl(x.v))} · ${isJ(x.v)?'jasa':'stok '+nf(x.v.stock)} · <b>${rp(vp(x.p,x.v))}</b></div></div>${tab==='kasir'?`<button class="btn" id="zadd" ${x.v.stock<1?'disabled':''} onclick="zAdd(${x.v.id})">Tambah ke keranjang</button>`:''}</div><div class="row"><button class="btn sec" onclick="zNav(-1)">&lsaquo; Sebelumnya</button><span class="muted">${ZI+1} / ${ZL.length}</span><button class="btn sec" onclick="zNav(1)">Berikutnya &rsaquo;</button><button class="btn sec" onclick="zClose()">Tutup</button></div>`;zPan()}
function zPan(){const c=document.querySelector('.zi'),im=c&&c.firstElementChild;if(!im)return;
 /* zoom halus: roda mouse (atau cubit di trackpad), cubit dua jari di HP, klik/ketuk untuk zoom cepat; geser untuk menggeser foto */
 const MAXK=6,P=new Map();let k=1,w0=0,h0=0,mv=0,pan=null,pin=null;
 const setZ=(nk,cx,cy,rx,ry)=>{nk=Math.max(1,Math.min(MAXK,nk));
  const r=im.getBoundingClientRect();
  if(rx==null){rx=r.width?Math.max(0,Math.min(1,(cx-r.left)/r.width)):.5;ry=r.height?Math.max(0,Math.min(1,(cy-r.top)/r.height)):.5}
  if(nk<1.02){k=1;im.classList.remove('z2');im.style.width=im.style.height=im.style.maxWidth=im.style.maxHeight='';c.style.height='';c.scrollLeft=c.scrollTop=0;return}
  if(k===1){w0=r.width;h0=r.height;c.style.height=c.clientHeight+'px'} /* kunci tinggi bingkai: popup tetap seukuran semula */
  k=nk;im.classList.add('z2');
  im.style.maxWidth=im.style.maxHeight='none';im.style.width=(w0*k)+'px';im.style.height=(h0*k)+'px';
  const r2=im.getBoundingClientRect();
  c.scrollLeft+=r2.left+rx*r2.width-cx;c.scrollTop+=r2.top+ry*r2.height-cy};
 c.addEventListener('wheel',e=>{e.preventDefault();const f=Math.exp(-e.deltaY*(e.ctrlKey?.012:.0016));setZ(k*f,e.clientX,e.clientY)},{passive:false});
 const dist=()=>{const a=[...P.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1};
 const mid=()=>{const a=[...P.values()];return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}};
 im.onpointerdown=e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});try{im.setPointerCapture(e.pointerId)}catch(_){}
  if(P.size===2){const m=mid(),r=im.getBoundingClientRect();pin={d:dist(),k:k,rx:Math.max(0,Math.min(1,(m.x-r.left)/(r.width||1))),ry:Math.max(0,Math.min(1,(m.y-r.top)/(r.height||1)))};pan=null;mv=1}
  else if(P.size===1){mv=0;pin=null;if(k>1){pan={x:e.clientX,y:e.clientY,l:c.scrollLeft,t:c.scrollTop};c.classList.add('dr')}}
  e.preventDefault()};
 im.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
  if(P.size>=2&&pin){const m=mid();setZ(pin.k*dist()/pin.d,m.x,m.y,pin.rx,pin.ry);mv=1;return}
  if(pan){const dx=e.clientX-pan.x,dy=e.clientY-pan.y;if(Math.abs(dx)+Math.abs(dy)>4)mv=1;c.scrollLeft=pan.l-dx;c.scrollTop=pan.t-dy}};
 im.onpointerup=im.onpointercancel=e=>{P.delete(e.pointerId);if(P.size<2)pin=null;if(!P.size){pan=null;c.classList.remove('dr')}
  else if(P.size===1&&k>1){const q=[...P.values()][0];pan={x:q.x,y:q.y,l:c.scrollLeft,t:c.scrollTop}}};
 im.onclick=e=>{if(mv){mv=0;return}setZ(k>1?1:2.5,e.clientX,e.clientY)}}
function zAdd(id){if(typeof addV!=='function')return;addV(id);const c=cart.find(c=>c.id===id);$('zadd').textContent='Tambah lagi · di keranjang '+(c?c.qty:0)}
function zNav(d){ZI=(ZI+d+ZL.length)%ZL.length;zShow()}
function zClose(){$('zm').classList.remove('on')}
document.addEventListener('keydown',e=>{if(!$('zm').classList.contains('on'))return;if(e.key==='Escape'){zClose();e.stopImmediatePropagation();e.preventDefault()}else if(e.key==='ArrowLeft')zNav(-1);else if(e.key==='ArrowRight')zNav(1)},true);
/* ---------- jam, hari, tanggal di kanan atas ---------- */
const HRI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],BLN3=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function clkTick(){const e=$('clk');if(!e)return;const d=new Date(),p=n=>String(n).padStart(2,'0'),v='<span class="cd">'+HRI[d.getDay()]+', '+d.getDate()+' '+BLN3[d.getMonth()]+' '+d.getFullYear()+' · </span><b>'+p(d.getHours())+':'+p(d.getMinutes())+'</b>';if(e.innerHTML!==v)e.innerHTML=v}
setInterval(clkTick,5000);document.addEventListener('DOMContentLoaded',clkTick);
/* ---------- pembantu bersama (dipindah dari menu Kasir, Stok, Produksi) ---------- */
function note(m,bad){const e=$('msg');if(e){e.textContent=m;e.className=bad?'bad':'ok'}}
const SI={Aman:MS('check'),Menipis:MS('warning'),Habis:MS('cancel')};
const sbadge=v=>{const s=stt(v);return `<span class="badge ${s==='Habis'?'bad':s==='Menipis'?'mid':'ok'}">${SI[s]||''}${s}</span>`};
const STG=['cetak','bahan','cutting','jahit','finishing','selesai'],SL={cetak:'Dicetak di vendor',batal:'Dibatalkan',bahan:'Rak bahan',cutting:'Cutting',jahit:'Jahit',finishing:'Finishing',selesai:'Masuk stok'},SBY={bahan:'Petugas rak bahan',cutting:'Nama tukang cutting',jahit:'Nama penjahit',finishing:'Petugas finishing',selesai:'Petugas QC'};
/* lini produksi: kategori produk → 'jersey' / 'kaos' (bisa diubah di Produksi > Atur) */
const isProdT=()=>typeof tab!=='undefined'&&(tab==='produksi'||tab==='produksiK');
const LINMAP=()=>{const j=(S.jobs||[]).find(x=>x.id==='pcfg');let m=j&&j.lini;if(typeof m==='string'){try{m=JSON.parse(m)}catch(e){m=null}}return m&&typeof m==='object'?m:{}};
/* bawaan: kategori diawali "Jersey" → jersey, lainnya (kaos, kolor, hoodie, ...) → kaos; bisa diubah per kategori */
const lineCat=c=>LINMAP()[c]||(/^\s*jersey/i.test(String(c||''))?'jersey':'kaos');
const lowN=l=>{if(!ready)return 0;return allV().filter(x=>!isJ(x.v)&&x.v.stock<=S.low&&(!l||lineCat(x.p.cat)===l)).length};
const RS=['cetak','bahan','cutting','jahit','finishing'],STL={cetak:'Cetak vendor',bahan:'Rak bahan',cutting:'Cutting',jahit:'Jahit',finishing:'Finishing',selesai:'Masuk stok'};
function toast(m,bad){let h=$('toasts');if(!h){h=document.createElement('div');h.id='toasts';document.body.appendChild(h)}const t=document.createElement('div');t.className='toast'+(bad?' bad':'');t.innerHTML='<span>'+(bad?'<span class=mi>error</span>':'<span class=mi>check_circle</span>')+'</span>'+esc(m);h.appendChild(t);setTimeout(()=>t.classList.add('out'),bad?4500:2800);setTimeout(()=>t.remove(),bad?5000:3300)}
function stk(){const s=document.documentElement.style,h=document.querySelector('header'),t=document.querySelector('.ptabs'),b=document.querySelector('.sk1');s.setProperty('--hh',(h?h.offsetHeight:52)+'px');s.setProperty('--th','0px');s.setProperty('--bh',(b?b.offsetHeight:0)+'px');const k=document.querySelector('.sk2');s.setProperty('--kh',(k?k.offsetHeight:0)+'px')}
/* ---------- SINKRON (GOOGLE SHEETS VIA APPS SCRIPT) ---------- */
const NAMES=['products','variants','sales','orders','log','cfg','jobs','gudang'];
let ready=false,isAdm=false,skipSetup=false,R={},KO={},Q=Promise.resolve(),busyW=0,errF=false,errMsg='',dirty=false,tm=null,VER=-1,PIN='',ME='',SSURL='';
let DR=null,OUT=[],flushing=false,rt=null,rtN=0;try{OUT=JSON.parse(localStorage.getItem('positif_outbox')||'[]')||[]}catch(e){OUT=[]}
function outSave(){try{localStorage.setItem('positif_outbox',JSON.stringify(OUT))}catch(e){}}
/* kiriman yang sedang jalan: {bid,n} = nomor unik + jumlah perubahan terdepan di OUT. Server yang mengenal nomor ini tidak memproses kiriman yang sama dua kali,
   jadi pindah menu tidak perlu menunggu kiriman selesai (halaman baru mengirim ulang dengan nomor yang sama). */
let INF=null;try{INF=JSON.parse(localStorage.getItem('positif_infl')||'null')}catch(e){INF=null}
function infSave(){try{if(INF)localStorage.setItem('positif_infl',JSON.stringify(INF));else localStorage.removeItem('positif_infl')}catch(e){}}
const DEDUP=()=>{try{return localStorage.getItem('positif_dedup')==='1'}catch(e){return false}};
const newBid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
/* ===== KOTAK PESAN BERTEMA: pengganti alert / confirm / prompt bawaan browser =====
   uiAlert(pesan) · uiConfirm(pesan, teksTombol, bahaya) · uiPrompt(pesan, isiAwal)  -> semuanya Promise */
function uiBox(o){return new Promise(res=>{const d=document.createElement('div');d.className='ubx';
 d.innerHTML='<div class="ubc" role="dialog" aria-modal="true">'+(o.title?'<h3 class="ubt"></h3>':'')+'<div class="ubm"></div>'+(o.input!=null?'<input class="ubi" autocomplete="off">':'')+'<div class="uba">'+(o.cancel===false?'':'<button class="btn sec" data-r="0"></button>')+'<button class="btn'+(o.danger?' dng':'')+'" data-r="1"></button></div><button type="button" class="ubxx" data-r="0" aria-label="Tutup" title="Tutup"><span class="ms" aria-hidden="true">close</span></button></div>';
 if(o.title)d.querySelector('.ubt').textContent=o.title;const m=d.querySelector('.ubm');if(o.html)m.innerHTML=o.html;else m.textContent=o.msg||'';
 const inp=d.querySelector('.ubi');if(inp){inp.value=o.input;if(o.num)inp.inputMode='numeric';if(o.ph)inp.placeholder=o.ph}
 d.querySelector('[data-r="1"]').textContent=o.ok||'OK';const c=d.querySelector('[data-r="0"]');if(c)c.textContent=o.cancel||'Batal';
 const ae=document.activeElement;
 const f=v=>{removeEventListener('keydown',k,true);d.classList.add('out');setTimeout(()=>d.remove(),120);try{ae&&ae.focus&&ae.focus({preventScroll:true})}catch(e){}res(v)},
  yes=()=>f(inp?inp.value:true),no=()=>f(inp?null:o.cancel===false?true:false),
  k=e=>{if(!document.body.contains(d)||d!==[...document.querySelectorAll('.ubx:not(.out)')].pop())return;if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();no()}else if(e.key==='Enter'&&!(e.target&&e.target.dataset&&e.target.dataset.r==='0')){e.stopImmediatePropagation();e.preventDefault();yes()}};
 d.onclick=e=>{if(e.target===d){if(o.cancel!==false)no();return}const r=e.target.closest('[data-r]');if(r)r.dataset.r==='1'?yes():no()};
 addEventListener('keydown',k,true);document.body.appendChild(d);setTimeout(()=>{if(inp){inp.focus();inp.select()}else d.querySelector(o.danger&&c?'[data-r="0"]':'[data-r="1"]').focus()},30)})}
const uiAlert=(msg,title)=>uiBox({msg:String(msg==null?'':msg),title,cancel:false});
const uiConfirm=(msg,ok,danger)=>uiBox({msg,ok:ok||'Ya',danger});
const uiPrompt=(msg,def,o)=>uiBox(Object.assign({msg,input:def==null?'':String(def),ok:'Simpan'},o||{}));
window.alert=m=>{uiAlert(m)};
function askC(msg,ok){return uiConfirm(msg,ok||'Hapus',true)}
document.addEventListener('change',e=>{if(!e.target.closest||!e.target.closest('#edc'))return;const b=$('edsv'),p=S.products.find(x=>x.id===ed);if(b&&DR&&p)b.disabled=JSON.stringify(p)===DR.snap});
function pkSide(){const m=$('pk'),a=document.querySelector('aside.fl');m.style.right=(a&&innerWidth>=900?Math.max(0,innerWidth-a.getBoundingClientRect().left):0)+'px'}
function emptyS(){return{jobs:[],gudang:[],v:2,products:[],sales:[],orders:[],log:[],low:10}}
function invId(){const d=new Date(),p=n=>String(n).padStart(2,'0');return 'INV-'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())+'-'+Math.floor(Math.random()*90+10)}
function setSync(t,bad){const e=$('sync');if(e){if(t==='Tersinkron')t+=' '+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}).replace('.',':');e.textContent=t;e.className=bad?'bad':'muted';e._t=t;e._b=bad;e._at=Date.now();syncDot(e)}}
/* v1.1 (28 Des 2026): saat bermasalah, tulis penyebabnya */
const syncMasalah=function(t){t=String(t||'');return navigator.onLine===false?'Internet putus':/sesi|belum (masuk|login)|(masuk|login) (dulu|lagi|ulang)/i.test(t)?'Login ulang':/izin|akses/i.test(t)?'Tidak ada izin':'Koneksi gagal'};
function syncDot(e){const t=e._t||'';e.dataset.st=!t?'':(e._b||navigator.onLine===false||/offline|belum masuk/i.test(t))?'off':/(\.\.\.|…)\s*$/.test(t)?'syn':'ok';if(t){e.textContent={off:syncMasalah(t),syn:'Menyinkronkan',ok:'Tersinkron'}[e.dataset.st];e.className='muted';e.title=t+' · klik untuk sinkron'}}
addEventListener('offline',()=>{const e=$('sync');if(e)syncDot(e)});addEventListener('online',()=>{const e=$('sync');if(e)syncDot(e)});
/* penjaga noktah: status "sedang menyimpan/sinkron" yang macet (proses selesai lewat jalur yang tidak memanggil setSync, mis. load() ditunda karena draf) dikembalikan ke Tersinkron;
   saat koneksi kembali, langsung cek server tanpa menunggu giliran 10 detik */
setInterval(()=>{const e=$('sync');if(!e||e.dataset.st!=='syn'||!ready)return;if(Date.now()-(e._at||0)<8000)return;if(flushing||busyW>0||SYNCING||OUT.length)return;setSync('Tersinkron')},2000);
addEventListener('online',()=>{try{syncCheck(false)}catch(x){}});
/* >>> Tempel alamat server (URL Apps Script yang berakhiran /exec) di antara tanda kutip di bawah ini. Boleh dikosongkan: aplikasi akan memintanya saat pertama dibuka. <<< */
const API_URL='https://script.google.com/macros/s/AKfycbwUEqf4lS9mn3Gdyo3vpDmTl3u9gxQzIEIf83dJMeopMDDQpHu_-pcG9puoPFHfMOOBkA/exec';
let API=/^https:\/\//.test(API_URL)?API_URL:'';try{if(!API)API=localStorage.getItem('positif_api')||''}catch(e){}
let TOK='';
const NE=m=>{const x=new Error(m);x.net=1;return x};
/* v1.0 server akun (26 Des 2026): login, PIN, peran, izin, perangkat di Cloudflare. Selama server akun belum dipakai (BELUM_PINDAH), semuanya tetap ke server POS. */
const AKUN_URL='https://akun-server.ekowahyu64.workers.dev/api',AKUN_FN=['login','logout','changePin','userSave','userDelete','userRename','userPinView','roleSave','setPJ','sessList','sessKick'];let AKUN_LAMA=false;
async function api(fn,...a){
 if(AKUN_FN.includes(fn)&&!AKUN_LAMA){try{return await apiKe(AKUN_URL,fn,a)}catch(e){if(!/BELUM_PINDAH/.test(e.message))throw e;AKUN_LAMA=true}}
 return apiKe(API,fn,a)}
async function apiKe(url,fn,a){
 let r;try{r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(TOK?{fn,user:USR,tok:TOK,a}:{fn,user:USR,pin:PIN,a}),redirect:'follow'})}catch(e){throw NE('Tidak bisa menjangkau server. Periksa internet dan alamat server.')}
 let j;try{j=await r.json()}catch(e){throw NE('Balasan server tidak dikenali. Pastikan alamat server benar dan deployment sudah diperbarui.')}
 if(!j.ok)throw new Error(j.error||'Gagal');return j.data}
function mkKO(){KO={};NAMES.forEach(n=>(R[n]||[]).forEach(x=>{KO[n+'/'+x.id]=x.d}))}
function apply(r){NAMES.forEach(n=>{R[n]=((r.data||{})[n]||[]).map(x=>{const{id,...d}=x;return{id:String(id),d}})});(R.jobs||[]).forEach(x=>['items','hist','rejs'].forEach(k=>{if(typeof x.d[k]==='string'){try{x.d[k]=JSON.parse(x.d[k])}catch(e){}}}));VER=r.ver;mkKO()}
function rebuild(){
 const g=n=>R[n]||[],vs=g('variants').slice().sort((a,b)=>(a.d.ord||0)-(b.d.ord||0)),dsc=(a,b)=>a.date<b.date?1:a.date>b.date?-1:0;
 S.products=g('products').slice().sort((a,b)=>(b.d.ts||0)-(a.d.ts||0)).map(p=>({id:+p.id,name:p.d.name,cat:p.d.cat,price:+p.d.price||0,ts:p.d.ts,variants:vs.filter(v=>String(v.d.pid)===p.id).map(v=>({id:+v.id,color:String(v.d.color||''),size:String(v.d.size||''),barcode:String(v.d.barcode||''),img:v.d.img||null,stock:+v.d.stock||0,price:+v.d.price||0,ord:v.d.ord}))}));
 S.sales=g('sales').map(x=>({...x.d,id:x.id,items:Array.isArray(x.d.items)?x.d.items:[]})).sort(dsc);
 S.orders=g('orders').map(x=>({...x.d,id:+x.id})).sort(dsc);
 S.gudang=g('gudang').map(x=>({...x.d,id:x.id})).sort((a,b)=>(a.ord||0)-(b.ord||0));
 S.jobs=g('jobs').map(x=>{const pj=v=>{if(typeof v==='string'){try{v=JSON.parse(v)}catch(e){}}return Array.isArray(v)?v:[]};return{...x.d,id:x.id,items:pj(x.d.items),hist:pj(x.d.hist),rejs:pj(x.d.rejs)}}).sort(dsc);
 S.log=g('log').map(x=>({...x.d,id:x.id})).sort(dsc);
 const c=g('cfg')[0];S.low=c&&+c.d.low||10;S.lastBackup=c&&c.d.lastBackup||null;S.v=2;
 /* halaman awal akun ini diingat di perangkat, supaya login berikutnya langsung ke sana */
 try{const j=S.jobs.find(x=>x.id==='pcfg');let m=j&&j.uhome;if(typeof m==='string')m=JSON.parse(m||'{}');const h=m&&m[USR]||'';h?localStorage.setItem('positif_home:'+USR,h):localStorage.removeItem('positif_home:'+USR)}catch(e){}}
function docsFromS(){
 const m={},base=Date.now();
 S.products.forEach((p,i)=>{if(p.ts==null)p.ts=base-i;
  p.variants.forEach((v,j)=>{if(v.ord==null)v.ord=base+j;m['variants/'+v.id]={pid:String(p.id),color:v.color,size:v.size,barcode:v.barcode||'',price:v.price||0,stock:v.stock,img:v.img||null,ord:v.ord}});
  m['products/'+p.id]={name:p.name,cat:p.cat,price:p.price,ts:p.ts}});
 S.sales.forEach(s=>{const{id,...r}=s;m['sales/'+id]=r});
 S.orders.forEach(o=>{const{id,...r}=o;m['orders/'+id]=r});
 S.log.forEach(e=>{const{id,...r}=e;m['log/'+id]=r});
 (S.jobs||[]).forEach(j=>{const{id,...r}=j;m['jobs/'+id]=r});
 (S.gudang||[]).forEach(j=>{const{id,...r}=j;m['gudang/'+id]=r});
 m['cfg/main']={low:S.low,lastBackup:S.lastBackup||null};
 return m}
const nz=x=>x==null?'':x;
const same=(a,b)=>{a=nz(a);b=nz(b);return typeof a==='object'||typeof b==='object'?JSON.stringify(a)===JSON.stringify(b):String(a)===String(b)};
function save(){if(DR)return;S.products.forEach(p=>p.variants.forEach(v=>{if(!v.barcode)v.barcode=String(v.id)}));
 if(!ready)return;
 const m=docsFromS(),ops=[];
 for(const p in m){const i=p.indexOf('/'),c=p.slice(0,i),id=p.slice(i+1),o=KO[p],d=m[p];
  if(!o)ops.push({t:'set',c,id,d});
  else{const ch={};for(const k in d)if(!same(d[k],o[k]))ch[k]=d[k];
   if(Object.keys(ch).length){if(c==='variants'&&'stock' in ch)ch._d=(+d.stock||0)-(+o.stock||0);ops.push({t:'update',c,id,d:ch})}}}
 for(const p in KO)if(!(p in m)){const i=p.indexOf('/');ops.push({t:'delete',c:p.slice(0,i),id:p.slice(i+1)})}
 ops.forEach(sanOp);for(let i=ops.length-1;i>=0;i--)if(!opOk(ops[i]))ops.splice(i,1);if(!ops.length)return;
 ops.forEach(o=>{const p=o.c+'/'+o.id;if(o.t==='delete')delete KO[p];else{const{_d,...dd}=o.d;KO[p]=o.t==='set'?o.d:{...KO[p],...dd}}});
 OUT.push(...ops);outSave();SNAPD=true;flush()}
function flush(){
 if(flushing||!OUT.length)return;
 flushing=true;busyW++;errF=false;errMsg='';setSync('Menyimpan...');
 Q=Q.then(async()=>{let net=false;
  while(OUT.length){
   if(!INF||!INF.bid||!(INF.n>0)||INF.n>OUT.length){INF={bid:newBid(),n:Math.min(20,OUT.length)};infSave()}
   const b=OUT.slice(0,INF.n);
   try{const pv=VER,r=await api('applyOps',b,INF.bid);
    if(r&&(r.bid||r.dup)){try{localStorage.setItem('positif_dedup','1')}catch(x){}}
    if(r.dup||r.ver!==pv+1)OTH=true;VER=r.ver;OUT.splice(0,b.length);INF=null;infSave();outSave()}
   catch(e){if(e.net){net=true;break}errF=true;errMsg=errMsg||e.message;OUT.splice(0,b.length);INF=null;infSave();outSave()}}
  return net}).catch(()=>true)
 .then(async net=>{flushing=false;busyW--;
  if(net){outRetry();return}
  if(OUT.length){flush();return}
  rtN=0;if(busyW>0)return;
  if(errF)alert('Sebagian perubahan gagal disimpan: '+errMsg);
  if(errF||OTH||VER<0){OTH=false;try{await load(false)}catch(e){setSync('Gagal menyinkronkan',1);return}}
  snapSave();setSync(errF?'Ada perubahan yang gagal':'Tersinkron',errF)})}
function outRetry(){setSync('Offline · '+OUT.length+' perubahan menunggu',1);clearTimeout(rt);rt=setTimeout(flush,Math.min(30000,5000*Math.pow(2,rtN++)))}
function syncNow(){if(!ready)return;if(OUT.length){rtN=0;clearTimeout(rt);flush();return}if(busyW>0)return;syncCheck(true)}
addEventListener('online',()=>{rtN=0;clearTimeout(rt);flush()});
addEventListener('beforeunload',e=>{if(OUT.length&&!LEAVING){e.preventDefault();e.returnValue=''}});
async function load(first){
 const r=await api('getAll');
 if(!first&&(busyW>0||OUT.length||DR))return;
 ME=r.name;isAdm=r.role==='admin'||r.role==='owner';SSURL=r.ss;ACC(r);apply(r);META=metaOf(r);
 if(first&&!ready){ready=true;rebuild();render();startPoll();if(OUT.length)flush();else save()}else{rebuild();onData()}
 snapSave();setSync('Tersinkron')}
/* ---------- simpan data terakhir di perangkat (IndexedDB) supaya aplikasi langsung tampil ---------- */
let META=null,snapT=null,POLL=false,SNAPD=false;
const IDB={p:null,
 db(){return this.p||(this.p=new Promise((res,rej)=>{try{const q=indexedDB.open('positif-pos',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}catch(e){rej(e)}}))},
 run(mode,f){return Promise.race([this.db().then(db=>new Promise(res=>{const t=db.transaction('kv',mode),st=t.objectStore('kv'),q=f(st);t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>res(null)})),new Promise(r=>setTimeout(()=>r(null),2000))]).catch(()=>null)},
 get(k){return this.run('readonly',st=>st.get(k))},set(k,v){return this.run('readwrite',st=>st.put(v,k))},del(k){return this.run('readwrite',st=>st.delete(k))}};
function metaOf(r){return{name:r.name,user:r.user,role:r.role,perm:r.perm,weak:r.weak,ss:r.ss,users:r.users,roles:r.roles}}
function snapData(){const d={};NAMES.forEach(n=>{d[n]=[]});for(const p in KO){const i=p.indexOf('/'),c=p.slice(0,i);if(d[c])d[c].push({id:p.slice(i+1),...KO[p]})}return d}
function snapNow(){clearTimeout(snapT);if(!ready||!META||!USR||!SNAPD)return Promise.resolve();SNAPD=false;return IDB.set('snap:'+USR,{...META,users:USERS,roles:ROLEP,ver:VER,t:Date.now(),data:snapData()})}
function snapSave(){if(!ready||!META||!USR)return;SNAPD=true;clearTimeout(snapT);snapT=setTimeout(snapNow,400)}
function snapDel(u){return IDB.del('snap:'+(u||USR))}
/* tampilkan langsung dari cuplikan, lalu sinkron di belakang layar */
function fromSnap(r){ME=r.name;isAdm=r.role==='admin'||r.role==='owner';SSURL=r.ss;ACC(r);apply(r);META=metaOf(r);ready=true;rebuild();render();startPoll();if(OUT.length){OTH=true;flush()}}
/* ---------- sinkron pintar: hanya jenis data yang berubah ---------- */
let SYNCING=false;
async function syncCheck(manual){
 if(!ready||SYNCING)return;if(OUT.length){if(!flushing){rtN=0;clearTimeout(rt);flush()}return}if(busyW>0||DR)return;
 SYNCING=true;if(manual)setSync('Menyinkronkan...');
 try{let v;try{v=await api('getVer2')}catch(e){if(/AUTH/.test(e.message))throw e;v={ver:await api('getVersion'),old:1}}
  if(v.ver===VER){setSync('Tersinkron');return}
  if(v.old||VER<0||v.ver!==v.mk||VER<v.full){await load(false);return}
  const ns=Object.keys(v.cv||{}).filter(c=>v.cv[c]>VER&&NAMES.includes(c));
  if(!ns.length){await load(false);return}
  await loadPart(ns,v.ver)}
 catch(e){if(/AUTH/.test(e.message)){try{sessionStorage.setItem('positif_lmsg',authMsg(e))}catch(x){}snapDel();logout(1)}else setSync(e.net?'Offline · data terakhir':'Koneksi bermasalah',1)}
 finally{SYNCING=false}}
async function loadPart(ns,want){
 const r=await api('getSome',ns);
 if(r.ver!==want){await load(false);return}
 if(busyW>0||OUT.length||DR)return;
 ns.forEach(k=>{R[k]=((r.data||{})[k]||[]).map(x=>{const{id,...d}=x;return{id:String(id),d}})});
 (R.jobs||[]).forEach(x=>['items','hist','rejs'].forEach(k=>{if(typeof x.d[k]==='string'){try{x.d[k]=JSON.parse(x.d[k])}catch(e){}}}));
 ns.forEach(k=>{Object.keys(KO).forEach(p=>{if(p.startsWith(k+'/'))delete KO[p]});(R[k]||[]).forEach(x=>{KO[k+'/'+x.id]=x.d})});
 VER=r.ver;rebuild();onData();snapSave();setSync('Tersinkron')}
function startPoll(){
 if(POLL)return;POLL=true;
 const chk=()=>{if(document.hidden||!ready)return;syncCheck(false)};
 setInterval(chk,10000);document.addEventListener('visibilitychange',chk);addEventListener('pageshow',e=>{if(e.persisted)chk()});addEventListener('focus',chk)}
/* sedang mengetik, atau (menu Produksi) popup proses sedang terbuka: tunda gambar ulang supaya popup tidak tertutup sendiri */
function isBusy(){const a=document.activeElement;if(!!a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))return true;return /^produksi/.test(String(tab))&&!!document.querySelector('#pp.on')}
setInterval(()=>{if(dirty&&ready&&!isBusy()){dirty=false;render()}},800);
function onData(){
 if(!ready)return;
 if(tab==='beranda'&&$('wp'))return;
 if(tab==='kasir'&&$('grid')){grid();lines();if(pk)renderPk();return}
 if(isBusy()){dirty=true;return}
 render()}
document.addEventListener('focusout',()=>{if(!dirty)return;clearTimeout(tm);tm=setTimeout(()=>{if(isBusy())return;dirty=false;render()},500)});
async function replaceAll(o){
 o.log=o.log||[];o.low=o.low||10;o.v=2;
 busyW++;setSync('Menyimpan...');
 try{await api('applyOps',['variants','products','sales','orders','log'].concat(o.jobs?['jobs']:[]).concat(o.gudang?['gudang']:[]).map(c=>({t:'wipe',c})))}catch(e){errF=true;alert('Gagal menghapus data lama: '+e.message)}
 KO={};OUT=[];INF=null;infSave();outSave();S=o;busyW--;save();
 if(busyW===0){try{await load(false)}catch(e){}}
 render()}
async function resetAll(){if(!OWN())return toast('Hanya Owner yang bisa menghapus semua data.',1);if(await uiConfirm('Hapus SEMUA data di spreadsheet (produk, stok, transaksi, pesanan) untuk semua komputer? Tindakan ini tidak bisa dibatalkan.','Hapus semua',true))replaceAll(emptyS())}
function vSetup(){
 $('view').innerHTML=`<div class="card"><h2 style="margin:0 0 6px;font-size:26px">Selamat datang di Positif POS</h2><p class="muted" style="margin:0 0 12px">Spreadsheet masih kosong. ${isAdm?'Pilih cara memulai:':'Minta admin untuk mengisi data awal.'}</p>
 ${isAdm?`<div class="row" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn sec" onclick="replaceAll(seed())">Isi dengan data contoh</button><label class="btn sec up">Impor dari berkas cadangan (.json)<input type="file" accept=".json,application/json" hidden onchange="impJ(this)"></label><button class="btn sec" onclick="skipSetup=true;render()">Mulai kosong</button></div>`:''}</div>`}
function vLogin(msg){if(!msg){try{msg=sessionStorage.getItem('positif_lmsg')||'';sessionStorage.removeItem('positif_lmsg')}catch(e){}}pend=()=>vLoginUI(msg);if(tab==='beranda'&&!ready){render();return}vLoginUI(msg)}
function vLoginUI(msg){
 $('view').innerHTML=`<div class="card" style="max-width:380px;margin:40px auto"><h2 style="margin:0 0 6px;font-size:26px">Masuk ke Positif POS</h2><p class="muted" style="margin:0 0 10px">${API?'Masukkan PIN Anda.':'Isi alamat server satu kali, lalu masukkan PIN Anda.'}</p>${API?'':'<input id="url" autocomplete="off" placeholder="Alamat server (berakhiran /exec)" style="width:100%;margin-bottom:10px">'}<input id="pin" type="password" inputmode="numeric" autocomplete="off" placeholder="PIN" style="width:100%;margin-bottom:10px" onkeydown="if(event.key==='Enter')doLogin()"><button class="btn big" onclick="doLogin()">Masuk</button><p id="lm" class="bad" style="margin:10px 0 0">${esc(msg||'')}</p></div>`;
 const i=$('pin');if(i)i.focus()}
async function doLogin(){
 const p=$('pin').value.trim();if(!p)return;
 if(!API){const u=(($('url')||{}).value||'').trim();if(!/^https:\/\/script\.google\.com\/.+\/exec/.test(u)){$('lm').textContent='Isi alamat server yang benar (berakhiran /exec).';return}API=u;try{localStorage.setItem('positif_api',API)}catch(e){}}
 PIN=p;$('lm').className='muted';$('lm').textContent='Memeriksa...';setSync('Menghubungkan...');
 try{await load(true);try{localStorage.setItem('positif_pin',p)}catch(e){}}
 catch(e){PIN='';setSync('Belum masuk');const auth=/AUTH/.test(e.message);if(!auth&&!/^https:\/\//.test(API_URL)){API='';try{localStorage.removeItem('positif_api')}catch(x){}}vLogin(auth?'PIN salah atau akses dikunci sementara.':'Gagal terhubung: '+e.message)}}
function logout(){try{localStorage.removeItem('positif_pin')}catch(e){}location.reload()}
function boot(){
 let p='';try{p=localStorage.getItem('positif_pin')||''}catch(e){}
 setSync('Belum masuk');if(!p||!API){vLogin();return}
 PIN=p;pend=()=>{$('view').innerHTML='<p class="muted">Menghubungkan ke Google Sheets...</p>'};render();setSync('Menghubungkan...');
 load(true).catch(e=>{PIN='';setSync('Belum masuk');vLogin(/AUTH/.test(e.message)?'':'Gagal terhubung: '+e.message)})}
/* ---------- AKUN, RIWAYAT ORDER ---------- */
const FIT=['kasir','laporan','riwayat','produksi','produksiK'];
function accInit(){const a=$('acc');if(!a)return;a.innerHTML=ready?'<button class="accb" id="accb" onclick="accToggle(event)" aria-haspopup="true" aria-expanded="false" aria-label="Akun" title="'+esc(ME||'Akun')+'"><span class="an">'+esc(ME||'Akun')+'</span> <span class="mi acr" style="font-size:18px">arrow_drop_down</span><span class="aci">'+MS('account_circle')+'</span></button>':''}
function accFill(){const m=$('accm');if(!m)return;
 let h='<div style="padding:10px 14px 6px"><b>'+esc(ME)+'</b><div class="muted" style="font-size:13px">'+(isAdm?'Admin':'Kasir')+'</div></div><hr class="mhr"><a role="menuitem" href="#" onclick="logout();return false">Keluar</a>';
 if(isAdm)h+='<hr class="mhr"><div class="muted" style="padding:4px 14px;font-size:13px">Cadangan terakhir: '+(S.lastBackup?fmt(S.lastBackup):'belum pernah')+'</div>'+(SSURL?'<a role="menuitem" href="'+esc(SSURL)+'" target="_blank" rel="noopener">Buka spreadsheet</a>':'')+'<a role="menuitem" href="#" onclick="mkBackup();return false">Buat salinan cadangan</a><label class="mlab">Impor dari berkas .json<input type="file" accept=".json,application/json" hidden onchange="impJ(this);accClose()"></label><hr class="mhr"><a role="menuitem" class="mdanger" href="#" onclick="accClose();resetAll();return false">Hapus semua data</a><p id="bmsg" style="margin:4px 14px 8px;font-size:13px;max-width:260px"></p>';
 m.innerHTML=h}
function accPos(){const m=$('accm'),b=$('accb');if(!m||!b)return;const r=b.getBoundingClientRect();m.style.top=r.bottom+6+'px';m.style.left=Math.max(4,Math.min(r.right-m.offsetWidth,innerWidth-m.offsetWidth-4))+'px'}
function accOpen(){hubClose(0);grpClose(0);dsClose(0);accFill();$('accm').classList.add('on');accPos();const b=$('accb');if(b)b.setAttribute('aria-expanded','true')}
function accClose(){const m=$('accm');if(m)m.classList.remove('on');const b=$('accb');if(b)b.setAttribute('aria-expanded','false')}
function accToggle(e){e.stopPropagation();$('accm').classList.contains('on')?accClose():accOpen()}
document.addEventListener('click',e=>{if(!e.target.closest('#accm'))accClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){accClose();if($('hm').classList.contains('on'))closeHm()}});
addEventListener('resize',accClose);
function closeHm(){$('hm').classList.remove('on')}
function bmsg(t,bad){const e=$('bmsg');if(e){e.textContent=t;e.className=bad?'bad':'ok'}else if(bad)alert(t)}
async function mkBackup(){bmsg('Membuat salinan...');try{const r=await api('backupCopy');S.lastBackup=new Date().toISOString();save();accFill();if(tab==='cadangan')vPengaturan();bmsg('Salinan dibuat di Google Drive: '+r.name,0)}catch(e){bmsg('Gagal membuat salinan: '+e.message,1)}}
function impJ(inp){const f=inp.files[0];inp.value='';if(!f)return;if(!OWN())return toast('Hanya Owner yang bisa mengimpor data.',1);const r=new FileReader();
 r.onload=async()=>{let o=null;try{o=migrate(JSON.parse(r.result));if(!o||!Array.isArray(o.products)||!Array.isArray(o.sales)||!Array.isArray(o.orders))throw 0}catch(e){bmsg('Berkas bukan cadangan Positif POS yang valid.',1);return}
  if(!(await uiConfirm('Ganti semua data di spreadsheet (semua komputer) dengan isi cadangan? Data saat ini akan hilang.','Ganti data',true)))return;
  cart=[];replaceAll(o).then(()=>alert('Data berhasil diimpor.'))};
 r.readAsText(f)}
document.addEventListener('keydown',e=>{
 if($('pk').classList.contains('on')){if(e.key==='Escape')closePk();return}
 if(tab!=='kasir'||$('modal').classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey)return;
 const t=document.activeElement&&document.activeElement.tagName;if(t==='INPUT'||t==='SELECT'||t==='TEXTAREA')return;
 const i=$('q');if(i)i.focus()});
window.addEventListener('focus',()=>{if(tab==='kasir'&&!pk&&!$('modal').classList.contains('on')){const i=$('q');if(i)i.focus()}});
/* ===== AKSES PENGGUNA: login username + PIN, tingkat Admin / Supervisor / Staf ===== */
const ALLP=['kasir','riwayat','laporan','void','produk_edit','harga_edit','stok_ubah','stok_lihat','pesanan','prod_lihat','prod_buat','prod_cetak','prod_bahan','prod_cutting','prod_jahit','prod_finishing','prod_jahit_manual','gudang','hapus','backup','pengaturan','rekap_kedawung','rekap_wonodadi','app_resi_print','app_resi_video','app_resi_pickup','app_resi_laporan','app_layout','app_mockup','app_jersey','bahan_order','bahan_kelola','bahan_alat','kinerja_input','kinerja_cek','kinerja_gaji','bahan_buka','prod_jersey','prod_kaos','makloon_posisi','makloon_ambil','kinerja_r','kinerja_k','retur','retur_kelola','kc_harga','kc_faktur','hubungi','app_nota','app_dtf','modal'];
const PL={kasir:'Kasir (jual)',riwayat:'Riwayat penjualan',laporan:'Laporan penjualan',void:'Ubah/batalkan transaksi',produk_edit:'Ubah produk',harga_edit:'Ubah harga',stok_ubah:'Ubah stok',stok_lihat:'Lihat stok produk (tanpa ubah)',pengaturan:'Ubah batas stok menipis',bahan_buka:'Buka Stok bahan baku',bahan_kelola:'Kelola bahan & stok',bahan_order:'Kelola order',bahan_alat:'Inventaris alat',prod_jersey:'Buka Produksi Jersey',prod_kaos:'Buka Produksi Kaos',prod_lihat:'Lihat papan produksi',prod_buat:'Kelola order & rencana',prod_cetak:'Tahap: Cetak',prod_bahan:'Tahap: Rak bahan',prod_cutting:'Tahap: Cutting',prod_jahit:'Tahap: Jahit',prod_finishing:'Tahap: Finishing',prod_jahit_manual:'Pindah manual Jahit → Finishing (tanpa setor)',gudang:'Data gudang',pesanan:'Buka Kaos Custom',kc_harga:'Lihat harga & total',kc_faktur:'Cetak faktur',hubungi:'Hubungi pelanggan (WA & nomor HP)',rekap_kedawung:'Admin Kedawung',rekap_wonodadi:'Admin Wonodadi',retur:'Buka Retur & Reject (catat paket)',retur_kelola:'Batalkan, stok reject, hasil banding',modal:'Lihat modal & rugi reject',kinerja_r:'Workshop Wonodadi',kinerja_k:'Workshop Kedawung',kinerja_input:'Setor hasil & Peraturan (HP staf)',kinerja_cek:'Hasil kerja, Gaji (Kehadiran), Data karyawan (Supervisor)',kinerja_gaji:'Gaji & atur (Owner)',makloon_posisi:'Barang di Makloon',makloon_ambil:'Bahan Baku (catat ambil bahan)',app_resi_print:'Resi Print',app_resi_video:'Resi Video Packing',app_resi_pickup:'Resi Pickup Kurir',app_resi_laporan:'Laporan Resi',app_nota:'Nota Langganan (nota & tagihan pelanggan langganan)',app_dtf:'Stok DTF (cetak, terima, opname DTF marketplace)',app_layout:'Layout Stiker',app_mockup:'Mockup',app_jersey:'Layout Jersey',hapus:'Hapus/arsipkan data',backup:'Cadangan & Google Sheet'};
const RL={owner:'Owner',admin:'Admin',supervisor:'Supervisor',staf:'Staf'};
let USR='',ROLE='',PERM=[],USERS=[],ROLEP=null,WEAK=false,WARNED=false;
/* izin yang bisa ditutup Owner dari Admin (Pengaturan › Peran › Admin) */
const ADMTUTUP=['laporan','modal'];
const can=k=>ROLE==='owner'||(ROLE==='admin'&&!ADMTUTUP.includes(k))||PERM.includes(k);
/* Des 2026: hubungi pelanggan (WA, nomor HP) — bawaan hanya Owner; peran lain lewat izin 'hubungi' */
const canHub=()=>OWN()||(ROLE!=='admin'&&PERM.includes('hubungi'));
/* Owner: 1 akun di atas Admin. Selama server belum punya peran Owner (belum ada akun Owner), Admin bertindak sebagai Owner. */
const OWN=()=>ROLE==='owner'||(ROLE==='admin'&&!USERS.some(x=>x.r==='owner'));
const TP={kasir:['kasir'],riwayat:['riwayat'],laporan:['laporan'],produk:['produk_edit','harga_edit','stok_ubah','stok_lihat','kasir'],stok:['stok_ubah','stok_lihat','kasir'],pesanan:[]};
/* izin buka menu (v-izin 2): menu tampil bila punya izin kerja lama DAN izin buka menu-nya */
const KINP=['kinerja_input','kinerja_cek','kinerja_gaji'],PRDP=['prod_lihat','prod_buat'];
/* 13 Des 2026: menu Karyawan cukup izin workshop (Wonodadi/Kedawung) — Jobdesk saya, Peraturan, Jobdesk & SOP untuk semua; Setor hasil butuh izin setor; Hasil kerja/Kehadiran/Data karyawan untuk Supervisor & Owner */
const karOk=t=>{const KW=can('kinerja_r')||can('kinerja_k'),KC=can('kinerja_cek')||can('kinerja_gaji');
 if(t==='kinerjaR')return KW&&can('kinerja_r');if(t==='kinerjaK')return KW&&can('kinerja_k');if(t==='kinerja')return KW;if(!/^kar[HCDSPJY]$/.test(t)||!KW)return false;
 if(t==='karP'||t==='karJ')return true;if(t==='karY')return !KC;if(t==='karS')return !KC&&can('kinerja_input');return KC};
const tabOk=t=>t==='beranda'||(t==='laba'&&ROLE==='owner')||(t==='harga'&&can('kc_harga'))||(t==='nota'&&can('app_nota'))||(t==='bahan'&&!!ROLE&&can('bahan_buka'))||(t==='pesanan'&&can('pesanan'))||(t==='produksi'&&PRDP.some(can)&&can('prod_jersey'))||(t==='produksiK'&&PRDP.some(can)&&can('prod_kaos'))||((t==='pengguna'||t==='peran'||t==='server')&&isAdm)||(t==='cadangan'&&(isAdm||can('backup')))||(t==='rekap'&&(can('rekap_kedawung')||can('rekap_wonodadi')))||((t==='ordermp'||t==='keuangan')&&['owner','admin','supervisor'].includes(ROLE))||((t==='retur'||t==='reject')&&(can('retur')||can('retur_kelola')))||karOk(t)||(t==='makloon'&&(OWN()||can('makloon_posisi')||can('makloon_ambil')))||(t==='dtf'&&(can('app_dtf')||ROLE==='supervisor'))||(TP[t]||[]).some(can);
function pTabOk(k){if(k==='cetak')return can('prod_buat');if(k==='gudang')return can('prod_lihat')||can('gudang');if(k==='petugas')return isAdm||can('prod_buat');return can('prod_lihat')}
function ACC(r){USR=r.user||USR;ROLE=r.role||'admin';PERM=Array.isArray(r.perm)?r.perm:ALLP.concat(['pengguna']);USERS=r.users||[];ROLEP=r.roles||ROLEP;WEAK=!!r.weak;
 try{localStorage.setItem('positif_me',JSON.stringify({u:USR,name:r.name||ME,role:ROLE,perm:PERM,ss:r.ss||''}))}catch(e){}
 if(WEAK&&!WARNED){WARNED=true;setTimeout(()=>toast('PIN admin masih 123456. Segera ganti lewat menu akun > Ganti PIN.',1),900)}}
function applyU(r){if(r&&r.users)USERS=r.users;if(r&&r.roles)ROLEP=r.roles}
/* cek izin satu perubahan data di sisi client (server tetap memeriksa ulang) */
/* buang field normalisasi otomatis (barcode, ts, ord) bila pengguna tidak boleh ubah produk, supaya perubahan stok tetap lolos */
function sanOp(o){if(isAdm||can('produk_edit')||o.t!=='update'||!o.d||(o.c!=='variants'&&o.c!=='products'))return;['barcode','ts','ord'].forEach(k=>{delete o.d[k]})}
function opOk(o){if(isAdm)return true;const c=o.c,t=o.t,d=o.d||{};if(t==='update'&&!Object.keys(d).length)return false;
 if(t==='wipe')return false;
 if(t==='delete')return can(({sales:'void',orders:'pesanan',products:'hapus',variants:'produk_edit',jobs:'hapus',gudang:'gudang',log:'hapus'})[c]||'~');
 if(c==='sales')return t==='set'?can('kasir'):can('void');
 if(c==='products'||c==='variants'){if(t==='set')return can('produk_edit');
  return Object.keys(d).every(k=>k==='price'?can('harga_edit'):k==='_d'?(d._d<0?(can('kasir')||can('stok_ubah')):(can('stok_ubah')||can('void'))):k==='stock'?(d._d!==undefined||can('stok_ubah')):can('produk_edit'))}
 if(c==='log')return t==='set'&&['kasir','stok_ubah','produk_edit','void','prod_buat'].some(can);
 if(c==='jobs')return can('prod_buat');if(c==='gudang')return can('gudang');if(c==='orders')return can('pesanan');
 if(c==='cfg'){const k=Object.keys(d);return k.length&&k.every(x=>x==='lastBackup')?can('backup'):can('pengaturan')}
 return false}
/* ---------- masuk / keluar ---------- */
function getCred(){let v='';try{v=localStorage.getItem('positif_cred')||sessionStorage.getItem('positif_cred')||''}catch(e){}try{const o=JSON.parse(v);return o&&o.u&&(o.t||o.p)?o:null}catch(e){return null}}
/* kredensial yang disimpan: tiket sesi {u,t}. PIN hanya disimpan kalau server masih versi lama. */
function putCred(u,p,rem){try{localStorage.removeItem('positif_pin');localStorage.setItem('positif_user',u);const v=JSON.stringify(TOK?{u,t:TOK}:{u,p});if(rem){localStorage.setItem('positif_cred',v);sessionStorage.removeItem('positif_cred')}else{sessionStorage.setItem('positif_cred',v);localStorage.removeItem('positif_cred')}}catch(e){}}
function vLoginUI(msg){let u0=window.LU||'';try{u0=u0||localStorage.getItem('positif_user')||''}catch(e){}
 $('view').innerHTML=`<div class="lgn"><form class="lgc" onsubmit="doLogin();return false"><img class="lgl" src="${LOGO}" alt="Positif">${API?'':'<input id="url" autocomplete="off" placeholder="Alamat server (berakhiran /exec)">'}<input id="usr" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Nama pengguna" value="${esc(u0)}"><input id="pin" type="password" inputmode="numeric" autocomplete="current-password" placeholder="PIN"><button class="btn big" type="submit">Masuk</button><p id="lm" class="bad">${esc(msg||'')}</p></form></div>`;
 const i=$(u0?'pin':'usr');if(i)i.focus()}
async function doLogin(){
 const u=$('usr').value.trim().toLowerCase(),p=$('pin').value.trim(),rem=true;if(!u||!p){$('lm').textContent='Isi nama pengguna dan PIN.';return}
 if(!API){const x=(($('url')||{}).value||'').trim();if(!/^https:\/\/script\.google\.com\/.+\/exec/.test(x)){$('lm').textContent='Isi alamat server yang benar (berakhiran /exec).';return}API=x;try{localStorage.setItem('positif_api',API)}catch(e){}}
 window.LU=u;USR=u;PIN=p;TOK='';$('lm').className='muted';$('lm').textContent='Memeriksa...';setSync('Menghubungkan...');
 try{const r=await getTok();if(r&&r.role&&TOK){putCred(u,p,rem);masukCepat(r);return}await load(true);putCred(u,p,rem);PIN=TOK?'':PIN}
 catch(e){PIN='';setSync('Belum masuk');const auth=/AUTH/.test(e.message);if(!auth&&!/^https:\/\//.test(API_URL)){API='';try{localStorage.removeItem('positif_api')}catch(x){}}vLogin(auth?(/terkunci/.test(e.message)?e.message.replace(/^AUTH\s*/,''):'Username atau PIN salah.'):'Gagal terhubung: '+e.message)}}
/* minta tiket sesi; kalau server masih versi lama, tetap memakai PIN seperti sebelumnya */
/* nama perangkat untuk daftar perangkat aktif di menu Pengguna */
function devName(){const a=navigator.userAgent||'';const os=/iPhone/.test(a)?'iPhone':/iPad/.test(a)?'iPad':/Android/.test(a)?((a.match(/Android[^;]*;\s*([^;)]+?)(?:\s+Build|\))/)||[])[1]||'Android'):/Mac OS X/.test(a)?'Mac':/Windows/.test(a)?'Windows':/Linux/.test(a)?'Linux':'Perangkat';
 const br=/Edg\//.test(a)?'Edge':/CriOS|Chrome\//.test(a)?'Chrome':/FxiOS|Firefox\//.test(a)?'Firefox':/Safari\//.test(a)?'Safari':'';let pwa=false;try{pwa=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){}return (os+(br?' · '+br:'')+(pwa?' · aplikasi':'')).slice(0,60)}
/* pesan sesi berakhir dari server (dikeluarkan perangkat lain / Owner / username diganti) */
function authMsg(e){const m=String(e&&e.message||'').replace(/^AUTH\s*/,'');return /perangkat|Owner|username|terkunci/i.test(m)?m:'Sesi berakhir. Masuk lagi.'}
async function getTok(){const r=await api('login',devName());if(r&&r.tok)TOK=r.tok;return r}
/* LOGIN CEPAT v1.0 (26 Des 2026): server akun langsung mengirim nama, peran, dan izin, jadi menu terbuka tanpa menunggu data POS dari Google Sheets.
   Dari Beranda: langsung ke halaman kerjanya. Dari halaman data (Kasir, Produk, Produksi, ...): menu tampil dulu, isinya menyusul. */
function akuPasang(m){USR=m.user||m.u;ME=m.name||USR;ROLE=m.role;PERM=Array.isArray(m.perm)?m.perm:[];isAdm=ROLE==='admin'||ROLE==='owner'}
const LATAR=/[?&]latar=1/.test(location.search);
function masukCepat(r){akuPasang(r);PIN='';try{localStorage.setItem('positif_me',JSON.stringify({u:USR,name:ME,role:ROLE,perm:PERM,ss:''}))}catch(e){}
 if(PAGE_TABS.includes('beranda')&&tab==='beranda'){let h='';try{h=localStorage.getItem('positif_home:'+USR)||'';sessionStorage.setItem('hg:'+USR,'1')}catch(e){}
  location.replace((h==='jahit'||h==='cutting')&&(can('prod_lihat')||can('prod_buat'))?'produksi.html#lk='+(h==='jahit'?'cutting':'bahan'):'jadwal-harian.html');return}
 muatAwal()}
function muatAwal(){pend=()=>{$('view').innerHTML='<div class="card" role="status" style="max-width:380px;margin:12vh auto;display:flex;align-items:center;justify-content:center;gap:14px;padding:22px"><span style="width:24px;height:24px;border-radius:50%;border:3px solid rgba(212,255,63,.25);border-top-color:var(--acc)" id="mspin"></span><b>Memuat data…</b></div>';const e=$('mspin');if(e&&e.animate)e.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:800,iterations:Infinity})};
 if(!tabOk(tab)&&tab!=='beranda'){tab='beranda';render();return Promise.resolve()}
 render();setSync('Memuat data...');
 return load(true).catch(e=>{if(/AUTH/.test(e.message)){const m=authMsg(e);PIN='';TOK='';setSync('Belum masuk');try{sessionStorage.setItem('positif_lmsg',m)}catch(x){}logout(1);return}
  setSync('Gagal memuat',1);pend=()=>{$('view').innerHTML='<div class="card" role="alert" style="max-width:420px;margin:12vh auto;text-align:center;padding:22px"><p style="margin:0 0 14px">Data belum bisa dimuat. '+esc(e.message)+'</p><button class="btn" onclick="muatAwal()">Coba lagi</button></div>'};render()})}
async function logout(keepSnap){const t=TOK,u=USR;try{localStorage.removeItem('positif_me');localStorage.removeItem('positif_pin');localStorage.removeItem('positif_cred');sessionStorage.removeItem('positif_cred')}catch(e){}
 if(!keepSnap&&u)await snapDel(u);if(t){try{await Promise.race([api('logout'),new Promise(r=>setTimeout(r,1500))])}catch(e){}}location.reload()}
async function boot(){
 const c=getCred();try{localStorage.removeItem('positif_pin')}catch(e){}
 setSync('Belum masuk');if(!c||!API){vLogin();return}
 USR=c.u;TOK=c.t||'';PIN=c.t?'':(c.p||'');
 const snap=await IDB.get('snap:'+USR);
 if(snap&&snap.data&&snap.user===USR){
  try{fromSnap(snap);setSync('Menyinkronkan...');
   if(!TOK&&PIN){try{await getTok();if(TOK){putCred(USR,'',!!localStorage.getItem('positif_cred'));PIN=''}}catch(e){}}
   syncCheck(true);return}catch(e){ready=false;R={};KO={}}}
 if(TOK){let m=null;try{m=JSON.parse(localStorage.getItem('positif_me')||'null')}catch(e){}if(m&&m.u===USR&&m.role){akuPasang(m);muatAwal();return}}
 pend=()=>{$('view').innerHTML='<p class="muted">Menghubungkan ke Google Sheets...</p>'};render();setSync('Menghubungkan...');
 try{if(!TOK&&PIN){try{await getTok();if(TOK){putCred(USR,'',!!localStorage.getItem('positif_cred'));PIN=''}}catch(e){}}await load(true)}
 catch(e){PIN='';TOK='';setSync('Belum masuk');vLogin(/AUTH/.test(e.message)?authMsg(e):'Gagal terhubung: '+e.message)}}
function chPin(){const d=document.createElement('div');d.className='modal on';d.style.zIndex=50;
 d.innerHTML='<div class="card" style="width:min(380px,92vw)"><h2 style="margin:0 0 10px">Ganti PIN</h2><input id="cp0" type="password" inputmode="numeric" autocomplete="current-password" placeholder="PIN lama" style="width:100%;margin-bottom:8px"><input id="cp1" type="password" inputmode="numeric" autocomplete="new-password" placeholder="PIN baru (4-10 angka)" style="width:100%;margin-bottom:8px"><input id="cp2" type="password" inputmode="numeric" autocomplete="new-password" placeholder="Ulangi PIN baru" style="width:100%"><p id="cpm" class="bad" style="margin:8px 0 0"></p><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button class="btn sec" id="cpx">Batal</button><button class="btn" id="cpo">Simpan</button></div></div>';
 document.body.appendChild(d);const g=i=>d.querySelector('#'+i),cl=()=>d.remove();g('cp0').focus();g('cpx').onclick=cl;
 g('cpo').onclick=async()=>{const o=g('cp0').value.trim(),n=g('cp1').value.trim(),m=g('cp2').value.trim(),e=g('cpm');
  if(!/^\d{4,10}$/.test(n)){e.textContent='PIN baru harus 4-10 angka.';return}if(n!==m){e.textContent='Ulangan PIN baru tidak sama.';return}
  try{await api('changePin',o,n);if(!TOK){PIN=n;const c=getCred();if(c)putCred(c.u,n,!!localStorage.getItem('positif_cred'))}WEAK=false;cl();toast('PIN diganti.');accFill()}catch(x){e.textContent=x.message}}}
function accFill(){const m=$('accm');if(!m)return;
 const I=(ic,l,fn,cls)=>'<button class="acci'+(cls?' '+cls:'')+'" onclick="'+fn+'">'+IC(ic)+'<span>'+l+'</span></button>';
 m.innerHTML='<div class="acch"><b>'+esc(ME)+'</b><span>'+(RL[ROLE]||'')+' · @'+esc(USR)+'</span>'+(MRK()&&MRK().versi?'<span style="display:block">'+MRK().versi+'</span>':'')+'</div>'
 +(WEAK?'<div class="accw">PIN masih bawaan (123456). Segera ganti.</div>':'')
 +I('key','Ganti PIN','accClose();chPin()')
 +((isAdm||can('backup'))?I('settings','Pengaturan',"accClose();go('"+(isAdm?'pengguna':'cadangan')+"')"):'')
 +(can('backup')&&SSURL?'<a class="acci" href="'+esc(SSURL)+'" target="_blank" rel="noopener" onclick="accClose()">'+IC('sheet')+'<span>Buka Google Sheet</span></a>':'')
 +(MRK()?I('light_mode','Tema terang / gelap',"accClose();$('hdrTema').click()")+I('undo','Kembali ke menu lama',"MENURINGKAS.ganti('lama')"):'')
 +'<hr class="mhr">'+I('logout','Keluar','logout()','dg')}
/* ---------- petugas = pengguna ---------- */
const uAct=st=>USERS.filter(u=>u.on&&(!st||(u.p||[]).includes('prod_'+st)));
const pjName=s=>{const x=USERS.find(u=>u.on&&(u.pj||[]).includes(s));return x?x.n:''};
const pdl=st=>'<datalist id="pdl">'+uAct(st).map(p=>'<option value="'+esc(p.n)+'">').join('')+'</datalist>';
function pOk(by,st){if(!USERS.length)return true;const b=String(by).trim().toLowerCase(),x=USERS.find(u=>u.on&&(u.u===b||u.n.trim().toLowerCase()===b));
 if(!x){toast('Petugas "'+by+'" tidak terdaftar. Pilih dari daftar pengguna.',1);return false}
 if(!(x.p||[]).includes('prod_'+st)){toast(x.n+' tidak punya akses ke tahap '+STL[st]+'.',1);return false}return true}
async function uCall(fn,...a){try{applyU(await api(fn,...a));return true}catch(e){toast(e.message,1);return false}finally{uRef()}}
const uLock=x=>x&&x.r==='owner'&&ROLE!=='owner';
function uPatch(un,p){const x=USERS.find(y=>y.u===un);if(!x)return;if(uLock(x)){toast('Akun Owner hanya bisa diubah oleh Owner.',1);return uRef()}if(p.role==='owner'&&ROLE!=='owner'&&USERS.some(y=>y.r==='owner')){toast('Owner hanya boleh 1 akun.',1);return uRef()}const o=Object.assign({u:x.u,n:x.n,role:x.r,on:x.on,izin:x.iz||[]},p);
 if(p.role&&p.role!==x.r)o.izin=[];if(!String(o.n).trim()){toast('Nama wajib diisi.',1);return uRef()}return uCall('userSave',o)}
function togIz(un,k){const x=USERS.find(y=>y.u===un);if(!x||x.r==='admin'||x.r==='owner')return;const base=(ROLEP&&ROLEP[x.r])||[],E=new Set(x.p||[]);E.has(k)?E.delete(k):E.add(k);
 const iz=[];ALLP.forEach(q=>{if(E.has(q)&&!base.includes(q))iz.push('+'+q);if(!E.has(q)&&base.includes(q))iz.push('-'+q)});return uPatch(un,{izin:iz})}
async function uPin(un){const x=USERS.find(y=>y.u===un);if(!x)return;if(uLock(x)&&x.u!==USR)return toast('PIN Owner hanya bisa diganti oleh Owner.',1);const p=await uiPrompt('PIN baru untuk '+x.n+' (4-10 angka)','',{num:1});if(p===null)return;
 if(!/^\d{4,10}$/.test(p.trim())){toast('PIN harus 4-10 angka.',1);return}uCall('userSave',{u:x.u,n:x.n,role:x.r,on:x.on,izin:x.iz||[],pin:p.trim()}).then(ok=>ok&&toast('PIN '+x.n+' diperbarui.'))}
async function uDel(un){const x=USERS.find(y=>y.u===un);if(x&&x.r==='owner')return toast('Akun Owner tidak bisa dihapus.',1);if(!x||!(await askC('Hapus pengguna '+x.n+' (@'+x.u+')? Ia tidak bisa masuk lagi.','Hapus')))return;uCall('userDelete',un)}
function addU(){const u=$('nu').value.trim().toLowerCase(),n=$('nn').value.trim(),p=$('np').value.trim(),r=$('nr').value;
 if(!u||!n||!p)return toast('Isi username, nama, dan PIN.',1);uCall('userSave',{u,n,pin:p,role:r,on:true,izin:[]})}
function togR(r,k){const b=((ROLEP&&ROLEP[r])||[]).slice(),i=b.indexOf(k);i<0?b.push(k):b.splice(i,1);uCall('roleSave',r,b)}
function setPJ(s,un){uCall('setPJ',s,un)}
/* izin dikelompokkan supaya mudah dibaca */
window.PTO=window.PTO||new Set();
function ptTog(b,u){const c=b.closest('.pt'),o=!c.classList.contains('open');c.classList.toggle('open',o);b.setAttribute('aria-expanded',o);o?PTO.add(u):PTO.delete(u)}
/* Des 2026: grup izin mengikuti urutan menu atas; izin "Buka" ada di grup menunya. Kunci izin tidak berubah (server tetap sama). */
const PGRP=[['Kasir & Penjualan',['kasir','riwayat','laporan','void']],['Produk',['stok_lihat','produk_edit','harga_edit','stok_ubah','pengaturan']],['Stok bahan baku',['bahan_buka','bahan_kelola','bahan_order','bahan_alat']],['Produksi',['prod_jersey','prod_kaos','prod_lihat','prod_buat','prod_cetak','prod_bahan','prod_cutting','prod_jahit','prod_finishing','prod_jahit_manual','gudang']],['Kaos Custom',['pesanan','kc_harga','kc_faktur']],['Rekap order',['rekap_kedawung','rekap_wonodadi']],['Pelanggan',['hubungi']],['Retur & Reject',['retur','retur_kelola','modal']],['Karyawan',['kinerja_r','kinerja_k','kinerja_input','kinerja_cek','kinerja_gaji']],['Makloon',['makloon_posisi','makloon_ambil']],['Aplikasi Hub',['app_resi_print','app_resi_video','app_resi_pickup','app_resi_laporan']],['Nota Langganan',['app_nota']],['Stok DTF',['app_dtf']],['Design',['app_mockup','app_jersey','app_layout']],['Sistem',['hapus','backup']]];
const chipG=(has,fn)=>PGRP.map(([g,ks])=>'<div class="pgl">'+g+'</div><div class="chs">'+ks.map(k=>'<button type="button" role="switch" aria-checked="'+(has(k)?'true':'false')+'" class="chp'+(has(k)?' on':'')+'" onclick="'+fn(k)+'">'+PL[k]+'</button>').join('')+'</div>').join('');
function usersHtml(part){let h='';
 if(isAdm){
  if(part!=='r')h+='<div class="card ucd"><h2 style="margin:0 0 6px">Pengguna</h2><p class="muted" style="margin:0 0 10px">Setiap karyawan punya username dan PIN sendiri. Akun yang sama dipakai untuk masuk ke aplikasi dan sebagai petugas / penanggung jawab produksi.</p><div class="ptl">'
  +USERS.map(x=>{const me=x.u===USR,adm=x.r==='admin'||x.r==='owner',lk=me||uLock(x)||x.r==='owner',rls=(ROLE==='owner'&&!USERS.some(y=>y.r==='owner'&&y.u!==x.u)?['owner']:[]).concat(['admin','supervisor','staf']).concat(x.r==='owner'&&ROLE!=='owner'?['owner']:[]);
   const chips=adm?'<span class="muted" style="font-size:13px">'+RL[x.r]+' punya semua akses.</span>':chipG(k=>(x.p||[]).includes(k),k=>'togIz(\''+x.u+'\',\''+k+'\')');
   const op=adm||PTO.has(x.u),tot=PGRP.reduce((a,g)=>a+g[1].length,0),nOn=PGRP.reduce((a,g)=>a+g[1].filter(k=>(x.p||[]).includes(k)).length,0);
   return '<div class="pt ptu'+(op?' open':'')+'"><div class="pth"><span class="pav'+(x.on?'':' off')+'" aria-hidden="true">'+esc((x.n||x.u||'?').trim().charAt(0))+'</span><input aria-label="Nama" value="'+esc(x.n)+'"'+(uLock(x)?' disabled':'')+' onchange="uPatch(\''+x.u+'\',{n:this.value})"><select aria-label="Tingkat"'+(lk?' disabled':'')+' onchange="uPatch(\''+x.u+'\',{role:this.value})">'+rls.map(r=>'<option value="'+r+'"'+(x.r===r?' selected':'')+'>'+RL[r]+'</option>').join('')+'</select><button class="chp'+(x.on?' on':'')+'"'+(lk?' disabled':'')+' onclick="uPatch(\''+x.u+'\',{on:'+(!x.on)+'})">'+(x.on?'Aktif':'Nonaktif')+'</button><button class="ib" title="Atur PIN baru" aria-label="Atur PIN baru" onclick="uPin(\''+x.u+'\')">'+IC('key')+'</button>'+(lk?'':'<button class="ib" title="Hapus" aria-label="Hapus" onclick="uDel(\''+x.u+'\')">'+IC('trash')+'</button>')+'</div><div class="muted" style="font-size:13px;margin:6px 0 0">@'+esc(x.u)+((x.pj||[]).length?' · PJ: '+x.pj.map(s=>STL[s]).join(', '):'')+'</div><div class="muted pak" style="font-size:13px;margin:8px 0 4px">Akses</div>'+(adm?'':'<button type="button" class="pgx" aria-expanded="'+(op?'true':'false')+'" onclick="ptTog(this,\''+x.u+'\')"><span>Akses</span><b>'+nOn+' dari '+tot+'</b><span class="mi" aria-hidden="true">expand_more</span></button>')+'<div class="pgw">'+chips+'</div></div>'}).join('')+'</div>'
  +'<div class="form" style="margin-top:12px;flex-wrap:wrap"><input id="nu" placeholder="Username (huruf kecil)" autocapitalize="none" autocomplete="off"><input id="nn" placeholder="Nama lengkap" autocomplete="off"><input id="np" placeholder="PIN (4-10 angka)" inputmode="numeric" autocomplete="off"><select id="nr" aria-label="Tingkat">'+['staf','supervisor','admin'].map(r=>'<option value="'+r+'">'+RL[r]+'</option>').join('')+'</select><button class="btn" onclick="addU()">Tambah pengguna</button></div></div>';
  if(part!=='u')h+='<div class="card ucd"><h2 style="margin:0 0 6px">Akses per tingkat</h2><p class="muted" style="margin:0 0 10px">Pengaturan dasar tiap tingkat. Pengguna tertentu bisa diberi tambahan atau pengurangan akses di daftar di atas.</p>'
  +['supervisor','staf'].map(r=>{const nn=PGRP.reduce((a,g)=>a+g[1].filter(k=>((ROLEP&&ROLEP[r])||[]).includes(k)).length,0),tt=PGRP.reduce((a,g)=>a+g[1].length,0);return '<section class="rlb"><div class="muted rlh"><b>'+RL[r]+'</b><span class="rlc">'+nn+' dari '+tt+' akses</span></div><div class="pgw">'+chipG(k=>((ROLEP&&ROLEP[r])||[]).includes(k),k=>'togR(\''+r+'\',\''+k+'\')')+'</div></section>'}).join('')+'</div>'}
 return h}
function pjHtml(){const dis=(isAdm||can('prod_buat'))?'':' disabled';
return '<div class="card"><h2 style="margin:0 0 6px">Penanggung jawab per divisi</h2><div class="pjg">'+RS.map(s=>{const o=uAct(s),cur=USERS.find(u=>u.on&&(u.pj||[]).includes(s));return'<label><span>'+STL[s]+'</span><select'+dis+' onchange="setPJ(\''+s+'\',this.value)"><option value="">- belum ditentukan -</option>'+o.map(p=>'<option value="'+p.u+'"'+(cur&&cur.u===p.u?' selected':'')+'>'+esc(p.n)+'</option>').join('')+'</select></label>'}).join('')+'</div><p class="muted" style="margin:8px 0 0">Pilihan berisi pengguna aktif yang punya akses ke tahap tersebut.</p></div>';
}
function petugasView(){if(!isProdT()||pst!=='petugas'||!$('pbody'))return;
 $('pbody').innerHTML='<div class="pfh"><div><h1 class="pt">Penanggung jawab</h1><p class="muted">Pilih siapa yang bertanggung jawab di tiap divisi. Nama diambil dari akun pengguna yang sama dengan login.</p></div></div>'+pjHtml()}
/* tampilan Pengaturan (Pengguna · Peran · Cadangan) ada di pengaturan.html */
const uRef=()=>{if(tab==='pengguna'||tab==='peran')vPengaturan();else petugasView()};

/* ---------- sinkronisasi ringan ---------- */
let OTH=false;
/* Setelah pindah tahap produksi: muat hanya order, varian, dan riwayat stok. Kalau ada perubahan lain dari perangkat lain, muat penuh. */
async function loadSmart(pv,n){
 if(n<=0||pv<0){await load(false);return}
 const ns=['jobs','variants','log'],r=await api('getSome',ns);
 if(r.ver!==pv+n){await load(false);return}
 if(busyW>0||OUT.length||DR)return;
 const keep={products:S.products,sales:S.sales,orders:S.orders,gudang:S.gudang,low:S.low,lastBackup:S.lastBackup};
 ns.forEach(k=>{R[k]=((r.data||{})[k]||[]).map(x=>{const{id,...d}=x;return{id:String(id),d}})});
 (R.jobs||[]).forEach(x=>['items','hist','rejs'].forEach(k=>{if(typeof x.d[k]==='string'){try{x.d[k]=JSON.parse(x.d[k])}catch(e){}}}));
 ns.forEach(k=>{Object.keys(KO).forEach(p=>{if(p.startsWith(k+'/'))delete KO[p]});(R[k]||[]).forEach(x=>{KO[k+'/'+x.id]=x.d})});
 VER=r.ver;rebuild();Object.assign(S,keep);
 const vs={};(R.variants||[]).forEach(x=>{vs[x.id]=x.d});
 S.products.forEach(p=>p.variants.forEach(v=>{const d=vs[String(v.id)];if(d)v.stock=+d.stock||0}));
 onData();setSync('Tersinkron')}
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
