/* =====================================================================
   SERVER & DATA v1.4 (29 Des 2026: Server Kaos Custom) — Pengaturan › Server & Data (di bawah Cadangan)
   Menunjukkan setiap data disimpan di server mana, statusnya, dan unduh cadangan server Cloudflare.
   Lihat: Owner & Admin. Unduh cadangan: hanya Owner (dicek juga oleh servernya).
   Pindah server? Ubah daftar SRV di bawah.
   Cek status dikirim TANPA tiket login: server hanya menjawab "belum masuk", jadi tidak ada data yang dibaca/diubah.
   ===================================================================== */
(function(){
const G='https://script.google.com/macros/s/',ORD='https://order-server.ekowahyu64.workers.dev',RSI='https://resi-server.ekowahyu64.workers.dev',AKN='https://akun-server.ekowahyu64.workers.dev',KRY='https://hrd-server.ekowahyu64.workers.dev',KAO='https://kaos-server.ekowahyu64.workers.dev';
const SRV=[
 {id:'akun',n:'Server Akun',j:'cf',cek:{u:AKN+'/api',get:1},isi:['Login & perangkat','PIN (terenkripsi)','Peran & izin','Penanggung jawab divisi'],ket:'Cadangannya otomatis di lembar Pengguna & Peran (Positif POS Data).'},
 {id:'order',n:'Server Order',j:'cf',cek:{u:ORD+'/mp',get:1},isi:['Order Marketplace','Rekap Order (order, pelanggan, harga, riwayat)','Retur & Ambil Retur','Stok retur & reject','Peta SKU','Stok DTF & Master desain','Keuangan (buku kas)'],cad:1},
 {id:'resi',n:'Server Resi',j:'cf',cek:{u:RSI+'/api',get:1},isi:['Resi Print','Video Packing (catatan scan)','Pickup Kurir','Laporan Resi'],cad:1},
 {id:'hrd',n:'Server Karyawan',j:'cf',cek:{u:KRY+'/api',get:1},isi:['Data karyawan','Kehadiran & gaji','Hasil kerja','Jobdesk, SOP & peraturan','Jadwal Harian yang terbit'],cad:1,ket:'Disalin otomatis tiap jam 00.00 ke lembar Cadangan KJ di spreadsheet Positif HRD.'},
 {id:'pos',n:'Positif POS',j:'gs',sheet:'Positif POS Data',cek:{u:G+'AKfycbwUEqf4lS9mn3Gdyo3vpDmTl3u9gxQzIEIf83dJMeopMDDQpHu_-pcG9puoPFHfMOOBkA/exec',b:{fn:'whoami'}},isi:['Produk & stok','Kasir & penjualan','Produksi Jersey & Kaos','Makloon'],ket:'Ikut di tombol "Buat salinan cadangan" menu Cadangan. Stok dari Retur & Reject masuk ke sini otomatis.'},
 {id:'kaos',n:'Server Kaos Custom',j:'cf',cek:{u:KAO+'/api',get:1},isi:['Pesanan & pembayaran','Pelanggan','Harga & HPP','Tahap produksi','Pengiriman & resi'],cad:1},
 {id:'bahan',n:'Stok Bahan Baku',j:'gs',sheet:'stok-bahan-baku',cek:{u:G+'AKfycbxIEy8C4YY0H_DJJHRWjAA38YvpD2M01Kb7H-zcvaXqnFWJk0HWnIgg2Vtj0MMivl41/exec',b:{op:'load'}},isi:['Stok kain & bahan','Pengambilan bahan']},
 {id:'nota',n:'Nota Langganan',j:'gs',cek:{u:G+'AKfycbz_AMLl9FDU-ndKaDE7qwdVlGwxrWY9Gb75G6yycuhTkrfvK3IOyhQjhQ8Y2OcuJnl9/exec',b:{}},isi:['Nota','Pembayaran','Harga khusus']},
 {id:'file',n:'File desain Rekap Order',j:'gd',sheet:'Folder POSITIF Rekap Order - File Cetak',cek:{u:G+'AKfycbzws96uZeH4gZ0XMW7jI2spZsQdia7xSQ5Y5AmmyslZ3MKivzJIFUODB1DZSWsz7gvx/exec',b:{action:'login'}},isi:['File cetak yang diunggah di Rekap Order'],ket:'Lewat Apps Script Rekap Order yang lama, jadi Apps Script itu jangan dihapus.'},
 {id:'filekaos',n:'Gambar & file desain Kaos Custom',j:'gd',sheet:'Folder Positif Pesanan Custom - Gambar',cek:{u:G+'AKfycbw-FqOIohjsjl0z3xcYyAruy3oQ5oGbpXZGYp_pXlFPZ574kyfe78QNDsFY26uyM5dL/exec',b:{action:'ping'}},isi:['Gambar desain','File desain'],ket:'Lewat Apps Script Kaos Custom yang lama, jadi Apps Script itu jangan dihapus.'},
 {id:'alat',n:'Di perangkat masing-masing',j:'pc',isi:['Rekaman Video Packing (folder Unduhan)','Mockup','Layout Jersey','Layout Stiker'],ket:'Tidak ada di server mana pun. Hilang kalau perangkatnya rusak atau data browsernya dihapus.'}
];
const LAMA=[
 ['Lembar KJ di spreadsheet Positif HRD','Data karyawan, ceklok, dan gaji sudah pindah ke Server Karyawan. Lembar berawalan "Cadangan KJ" diisi otomatis tiap malam, jadi spreadsheet dan Apps Script-nya jangan dihapus.'],
 ['Lembar Pengguna & Peran di Positif POS Data','Akun sudah pindah ke Server Akun. Lembar ini diisi otomatis sebagai cadangan.'],
 ['Spreadsheet Rekap Order shopee custom html','Data order sudah pindah ke Server Order.'],
 ['Spreadsheet RESI Daily Report','Data resi sudah pindah ke Server Resi.'],
 ['Spreadsheet Positif RETUR','Data retur, reject, Peta SKU, dan order sudah pindah ke Server Order. Lembar Kirim POS di dalamnya masih dipakai otomatis, jadi spreadsheet ini jangan dihapus.'],
 ['Spreadsheet Positif Kaos Custom','Data pesanan, pelanggan, dan harga sudah pindah ke Server Kaos Custom. Apps Script di dalamnya masih dipakai untuk menyimpan gambar, jadi spreadsheet ini jangan dihapus.'],
 ['Spreadsheet Positif DTF','Data Stok DTF sudah pindah ke Server Order.']
];
const JN={cf:'Cloudflare',gs:'Google Sheets',gd:'Google Drive',pc:'Perangkat'},JI={cf:'cloud',gs:'table_chart',gd:'folder',pc:'computer'};
const OW=()=>ROLE==='owner'; /* sengaja bukan OWN(): Admin tidak boleh mengunduh data pelanggan */
const LAMBAT=5000,ST={};let jalan=0,unduh='',PSN=['',''];
const css=document.createElement('style');css.textContent=`
.sdw{max-width:1080px}.sdtop{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 14px}.sdtop p{margin:0}
.sdg{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px;margin:0 0 22px}
.sdc{border:1px solid var(--line);border-radius:16px;background:var(--card);padding:14px 16px;display:flex;flex-direction:column;gap:10px;min-width:0}
.sdt{display:flex;align-items:center;gap:10px}.sdt>.ms{font-size:24px;color:var(--acc)}.sdt div{flex:1;min-width:0}.sdt b{display:block;font-size:17px;line-height:1.2}.sdt small{color:var(--muted);font-size:13px;overflow-wrap:anywhere}
.sds{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;white-space:nowrap;color:var(--muted)}.sds i{width:9px;height:9px;border-radius:50%;background:currentColor;flex:none}
.sds.ok{color:#4ddf9a}.sds.lm{color:#ffcf5a}.sds.er{color:#ff8a8a}.sds.cek i{animation:sdb 1s ease-in-out infinite}@keyframes sdb{50%{opacity:.25}}
html[data-theme=light] .sds.ok{color:#0b7a4b}html[data-theme=light] .sds.lm{color:#8a5a00}html[data-theme=light] .sds.er{color:#c22}
.sdc ul{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px}.sdc li{font-size:14px;padding:3px 10px;border:1px solid var(--line);border-radius:999px}
.sdc p{margin:0;font-size:13px;color:var(--muted)}.sdc .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px}.sdc .btn .ms{font-size:19px}
.sdl{border:1px solid rgba(255,107,107,.45);border-radius:16px;padding:14px 16px;margin:0 0 20px}.sdl h3{margin:0 0 4px;font-size:17px}.sdl>p{margin:0 0 6px;color:var(--muted);font-size:14px}.sdl div{padding:9px 0;border-top:1px solid var(--line)}.sdl div b{display:block;font-size:15px}.sdl div small{color:var(--muted);font-size:13px}
@media(prefers-reduced-motion:reduce){.sds.cek i{animation:none}}`;document.head.appendChild(css);
const MI=n=>'<span class="ms" aria-hidden="true">'+n+'</span>';
const lama=ms=>ms<950?Math.max(1,Math.round(ms/10)*10)+' ms':(ms/1000).toFixed(1).replace('.',',')+' dtk';
function stH(s){const id=s.ikut||s.id;if(!s.cek&&!s.ikut)return'';const x=ST[id];
 if(!x||x.k==='cek')return'<span class="sds cek"><i></i>Mengecek</span>';
 if(x.k==='er')return'<span class="sds er" title="'+esc(x.t||'')+'"><i></i>'+(x.off?'Internet putus':'Tidak menjawab')+'</span>';
 return'<span class="sds '+(x.ms>LAMBAT?'lm':'ok')+'"><i></i>'+(x.ms>LAMBAT?'Lambat':'Aktif')+' · '+lama(x.ms)+'</span>'}
const kCad=id=>'positif_cad_'+id;
function cadT(id){try{const t=+localStorage.getItem(kCad(id));return t?fmt(new Date(t).toISOString()):''}catch(e){return''}}
function kartu(s){const x=ST[s.id]||{},t=s.cad&&cadT(s.id);
 return'<section class="sdc"><div class="sdt">'+MI(JI[s.j])+'<div><b>'+s.n+'</b><small>'+JN[s.j]+(s.sheet?' · '+s.sheet:'')+(x.v?' · v'+esc(x.v):'')+'</small></div><span data-sds="'+s.id+'" role="status">'+stH(s)+'</span></div><ul>'+s.isi.map(i=>'<li>'+i+'</li>').join('')+'</ul>'
 +(s.ket?'<p>'+s.ket+'</p>':'')
 +(s.cad?(OW()?'<button class="btn sec" data-cad="'+s.id+'"'+(unduh?' disabled':'')+'>'+MI('download')+'Unduh cadangan</button>':'')+'<p>'+(t?'Terakhir diunduh di perangkat ini: <b>'+t+'</b>':'Cadangan belum pernah diunduh di perangkat ini.')+'</p>':'')+'</section>'}
function html(){return'<div class="pfh"><h1 class="pt">Server & Data</h1></div><div class="sdw"><div class="sdtop"><p class="muted">Tempat setiap data PositifHub disimpan.</p><button class="btn sec" data-sdcek'+(jalan?' disabled':'')+'>Cek ulang</button></div><p id="sdm" class="'+(PSN[1]||'muted')+'" role="status" style="margin:0 0 12px"'+(PSN[0]?'':' hidden')+'>'+esc(PSN[0])+'</p>'
 +'<div class="sdg">'+SRV.map(kartu).join('')+'</div>'
 +'<div class="sdl"><h3>Tidak dipakai lagi, jangan diedit</h3><p>Perubahan di sini tidak masuk ke aplikasi. Jangan dihapus dulu, masih jadi cadangan data lama.</p>'+LAMA.map(x=>'<div><b>'+x[0]+'</b><small>'+x[1]+'</small></div>').join('')+'</div></div>'}
const buka=()=>typeof tab!=='undefined'&&tab==='server'&&document.querySelector('.sdw');
function segar(){if(!buka())return;document.querySelectorAll('[data-sds]').forEach(e=>{const s=SRV.find(x=>x.id===e.dataset.sds);e.innerHTML=stH(s)});const b=document.querySelector('[data-sdcek]');if(b)b.disabled=!!jalan}
async function cek1(s){const c=new AbortController(),to=setTimeout(()=>c.abort(),25000),t0=performance.now();ST[s.id]={k:'cek',v:(ST[s.id]||{}).v};
 try{const r=await fetch(s.cek.u,s.cek.get?{signal:c.signal,cache:'no-store'}:{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(s.cek.b),signal:c.signal,redirect:'follow'});const j=await r.json();if(!j||typeof j!=='object')throw new Error('jawaban tidak dikenal');ST[s.id]={k:'ok',ms:performance.now()-t0,v:s.cek.get&&j.versi||''}}
 catch(e){ST[s.id]={k:'er',off:navigator.onLine===false,t:c.signal.aborted?'Tidak menjawab dalam 25 detik':'Jawaban tidak terbaca'}}finally{clearTimeout(to)}segar()}
async function cek(){if(jalan)return;jalan=1;SRV.forEach(s=>{if(s.cek)ST[s.id]={k:'cek',v:(ST[s.id]||{}).v}});segar();await Promise.all(SRV.filter(s=>s.cek).map(cek1));jalan=0;ST._t=Date.now();if(buka())gambar()}

/* ---------- unduh cadangan (Owner) ---------- */
const TB={order:['mp_order','mp_unggah','mp_tutup','rk_order','rk_item','rk_config','rk_log','rk_import','rt_retur','rt_detail','rt_reject','rt_mutasi','rt_atur','rt_rak','rt_mrak','rt_peta','rt_rket','rt_ambil','dt_desain','dt_kirim','dt_gerak','dt_order','dt_setel','dt_alias','dt_antre','keu_tx','keu_log'],resi:['resi','scan','alasan','terhapus'],hrd:['kar','ck','akt','gaji','doc','jh','atur'],kaos:['pesanan','pelanggan','master','log']};
async function minta(id,tabel,dari){const c=getCred();if(!c||!c.t)throw new Error('Masuk ulang ke Positif POS dulu.');let j;
 try{const r=await fetch(id==='order'?ORD+'/atur':id==='hrd'?KRY+'/atur':id==='kaos'?KAO+'/atur':RSI+'/api',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn:'ekspor',tabel,dari,tok:c.t})});j=await r.json()}catch(e){throw new Error('Server tidak menjawab. Cek internet lalu coba lagi.')}
 if(!(j.ok||j.status==='SUCCESS')){const m=String(j.error||j.message||'Gagal').replace(/^AUTH\s*/,'');throw new Error(/tidak dikenal/i.test(m)?'Server Resi belum v1.3.':m)}return j}
function pesan(t,bad){PSN=[t||'',bad?'bad':'muted'];const e=document.getElementById('sdm');if(!e)return;e.hidden=!t;e.textContent=t||'';e.className=bad?'bad':'muted'}
async function cadangan(id){if(unduh||!OW())return;unduh=id;PSN=['',''];gambar();const s=SRV.find(x=>x.id===id),isi={},jml={};let n=0;
 try{for(const t of TB[id]){const L=[];let d=0;do{const r=await minta(id,t,d);L.push(...r.baris);n+=r.baris.length;d=r.lanjut;pesan('Mengunduh cadangan '+s.n+'… '+n.toLocaleString('id-ID')+' baris')}while(d);isi[t]=L;jml[t]=L.length}
  if(!n)throw new Error('Server mengembalikan data kosong. Cadangan tidak dibuat.');
  const w=new Date(),p=x=>String(x).padStart(2,'0'),nm='cadangan-'+id+'-'+w.getFullYear()+'-'+p(w.getMonth()+1)+'-'+p(w.getDate())+'-'+p(w.getHours())+p(w.getMinutes())+'.json';
  const u=URL.createObjectURL(new Blob([JSON.stringify({jenis:'cadangan-'+id,waktu:w.toISOString(),jumlah:jml,data:isi})],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=nm;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
  try{localStorage.setItem(kCad(id),String(Date.now()))}catch(e){}unduh='';gambar();pesan('Cadangan '+s.n+' selesai: '+n.toLocaleString('id-ID')+' baris, berkas '+nm+'.'+(id==='order'||id==='kaos'?' Berisi data pelanggan, simpan di tempat aman.':id==='hrd'?' Berisi data gaji, simpan di tempat aman.':''))}
 catch(e){unduh='';gambar();pesan('Cadangan '+s.n+' gagal. '+e.message,1)}}
function gambar(){const P=document.getElementById('pbody');if(!P||tab!=='server')return;P.innerHTML=html()}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-sdcek],[data-cad]');if(!t||t.disabled)return;if(t.dataset.cad)cadangan(t.dataset.cad);else cek()});
window.SRVDATA={tampil(){gambar();if(!ST._t||Date.now()-ST._t>6e4)cek()}};
})();
