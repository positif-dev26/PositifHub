/* =====================================================================
   AKUN v1.0 (26 Des 2026) — Pengaturan › Akun: semua pengaturan orang di satu tempat.
   Menyatukan: Pengguna, Perangkat aktif, Produksi › Workshop & halaman awal, Produksi › Penanggung jawab,
   dan Karyawan › Akun & akses (workshop akun, PIN setor, tautan karyawan, hak akses menu Karyawan).
   Datanya tetap di server masing-masing: Server Akun (login, izin, PJ), Positif POS (kelompok, workshop, halaman awal), Positif HRD (karyawan).
   Owner mengubah semuanya. Admin hanya melihat dan mengisi PIN setor. Dimuat oleh pengaturan.html sesudah kode Peran.
   ===================================================================== */
const HRDURL='https://script.google.com/macros/s/AKfycbxmcTx5di5toLD-244l40UoLyQQ7mzXXCPD5T2wjXVxnpKZWmFdd8adx1_VekVF4oK5/exec';
const AW=[['','Beranda biasa'],['jahit','Lembar Jahit'],['cutting','Lembar Cutting']],PJT=['cetak','bahan','cutting','jahit','finishing'];
const pendek=n=>String(n||'').replace(/^Workshop\s+/i,'');
(function(){const c=document.createElement('style');c.textContent=`
.akt{display:flex;gap:10px;margin:0 0 14px;align-items:center}.akt input{flex:1;min-width:0;height:46px}.akt .btn{display:inline-flex;align-items:center;gap:6px;min-height:46px;white-space:nowrap}
.akg{margin:0 0 18px}.akg h2{font:700 19px/1.1 "Barlow Condensed",sans-serif;letter-spacing:.04em;margin:0 2px 8px;display:flex;justify-content:space-between;align-items:baseline}.akg h2 small{font:500 13px Barlow,sans-serif;color:var(--muted);letter-spacing:0}
.akl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(330px,100%),1fr));gap:8px}
.akr{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;padding:9px 12px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--text);font:500 15px Barlow,sans-serif;text-align:left;cursor:pointer}.akr:hover{border-color:var(--acc)}
.akr i{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--acc);color:var(--acc-t);font:700 18px/1 "Barlow Condensed",sans-serif}.akr.off i{background:var(--line);color:var(--muted)}.akr>span{flex:1;min-width:0}.akr b{display:block;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.akr small{display:block;color:var(--muted);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.akr em{font-style:normal;font-size:12px;font-weight:600;color:var(--akw);white-space:nowrap}
:root{--akw:#ffcf5a}html[data-theme=light]{--akw:#8a5a00}
#akm{padding:12px}#akm>.card{width:min(620px,100%);max-height:calc(100dvh - 24px);padding:0;display:flex;flex-direction:column;overflow:hidden}
.akh{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 18px;border-bottom:1px solid var(--line)}.akh h2{margin:0;flex:1;min-width:0;font-size:24px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.akh .ib{width:42px;height:42px;flex:none}
.akb{overflow:auto;padding:4px 18px 16px;overscroll-behavior:contain}.akf{display:flex;gap:10px;justify-content:flex-end;padding:12px 18px;border-top:1px solid var(--line)}.akf .btn{min-height:46px;min-width:110px}.akf .btn[disabled]{opacity:.45}
.aks{padding:14px 0 4px;border-bottom:1px solid var(--line)}.aks:last-child{border:0}.aks>h3{margin:0 0 8px;font-size:13px;color:var(--muted);font-weight:600}
.akw{display:grid;grid-template-columns:130px minmax(0,1fr);gap:8px 12px;align-items:center;margin:0 0 10px;min-height:44px}.akw>span:first-child{font-size:15px}.akw input,.akw select{width:100%;height:44px;font-size:16px;margin:0}.akw .akv{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}.akw .akv>b{flex:1;min-width:0;overflow-wrap:anywhere}.akw .akv .btn,.akw .akv .ib{min-height:42px;flex:none}.akw .chs{align-items:center}
.akn{font-size:13px;color:var(--muted);margin:-4px 0 10px}.akn.w{color:var(--akw)}
.akd{display:flex;align-items:center;gap:10px;padding:6px 0;font-size:15px}.akd span{flex:1;min-width:0}.akd small{display:block;font-size:12px;color:var(--muted)}
.sw{position:relative;flex:none;width:50px;height:30px;border-radius:99px;border:1px solid var(--line);background:var(--bg);cursor:pointer;padding:0}.sw::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:var(--muted);transition:transform .15s}.sw[aria-checked=true]{background:var(--acc);border-color:var(--acc)}.sw[aria-checked=true]::after{transform:translateX(20px);background:var(--acc-t)}.sw[aria-checked=mixed]{border-color:var(--acc)}.sw[aria-checked=mixed]::after{transform:translateX(10px);background:var(--acc)}.sw[disabled]{opacity:.45;cursor:default}
.sw:focus-visible,.akr:focus-visible,.mgb:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.mgr{border-top:1px solid var(--line)}.mgr:first-child{border:0}.mgt{display:flex;align-items:center;gap:12px;min-height:52px}.mgb{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:48px;background:none;border:0;color:var(--text);font:600 16px Barlow,sans-serif;text-align:left;cursor:pointer;padding:0}.mgb small{font:500 13px Barlow,sans-serif;color:var(--muted)}.mgb .mi{margin-left:auto;color:var(--muted);transition:transform .15s}.mgb[aria-expanded=true] .mi{transform:rotate(180deg)}.mgr .chs{padding:2px 0 14px}.mgr .chs[hidden]{display:none}.mgr .chs .chp{min-height:36px}
@media(max-width:560px){.akt{flex-wrap:wrap}.akt .btn{flex:1;justify-content:center}.akw{grid-template-columns:1fr;gap:4px}.akf .btn{flex:1}#akm{padding:0;align-items:flex-end}#akm>.card{max-height:94dvh;border-radius:20px 20px 0 0}}
@media(prefers-reduced-motion:reduce){.sw::after,.mgb .mi{transition:none}}`;document.head.appendChild(c)})();

/* ---------- izin per menu: satu sakelar untuk 1 menu, rincian dibuka bila perlu ---------- */
const MGO=new Set();
/** has(k) = izin menyala, fn(k) = kode ketuk 1 izin, fg(i) = kode ketuk sakelar menu ke-i, tag(k) = 'kelas:keterangan' */
function menuIzin(id,has,fn,fg,tag){return '<div class="mgs">'+PGRP.map(([g,ks],i)=>{const n=ks.filter(has).length,key=id+':'+i,o=MGO.has(key),b=tag&&ks.some(k=>/khusus/.test(tag(k)));
 return '<div class="mgr"><div class="mgt"><button type="button" class="mgb" aria-expanded="'+o+'" onclick="mgTog(this,\''+key+'\')"><span>'+esc(g)+' <small>'+(n===ks.length?(n>1?'semua':'boleh'):n?n+' dari '+ks.length:'ditutup')+'</small>'+(b?' <i class="dfm">khusus</i>':'')+'</span>'+'<span class="mi" aria-hidden="true">expand_more</span></button><button type="button" class="sw" role="switch" aria-checked="'+(n===ks.length?'true':n?'mixed':'false')+'" aria-label="'+esc(g)+'" onclick="'+fg(i)+'"></button></div>'
 +'<div class="chs"'+(o?'':' hidden')+'>'+ks.map(k=>{const t=(tag?tag(k):':').split(':');return '<button type="button" role="switch" aria-checked="'+has(k)+'" class="chp'+(has(k)?' on':'')+(t[0]?' '+t[0]:'')+'" onclick="'+fn(k)+'">'+esc(PL[k])+(t[1]?' <i class="dfm">'+t[1]+'</i>':'')+'</button>'}).join('')+'</div></div>'}).join('')+'</div>'}
function mgTog(b,key){const o=!MGO.has(key);o?MGO.add(key):MGO.delete(key);b.setAttribute('aria-expanded',o);b.closest('.mgr').querySelector('.chs').hidden=!o}
/* sakelar menu di tab Akses peran */
function togG(id,i){const d=D(),ks=PGRP[i][1],a=id==='supervisor'||id==='staf'?d.rp[id]:(d.kel.find(q=>q.id===id)||{}).p;if(!a)return;const semua=ks.every(k=>a.includes(k));
 ks.forEach(k=>{const j=a.indexOf(k);if(semua){if(j>=0)a.splice(j,1)}else if(j<0)a.push(k)});pdRef()}

/* ---------- data dari server Karyawan (Positif HRD) ---------- */
let HR=null,HRE='',HRB=null;
async function hrd(act,p){const c=getCred();let j;try{j=await(await fetch(HRDURL,{method:'POST',body:JSON.stringify({fn:'kinerja',tok:c&&c.t,a:[act,Object.assign({ws:''},p||{})]})})).json()}catch(e){throw new Error('Server Karyawan tidak menjawab.')}
 if(!j.ok)throw new Error(String(j.error||'Gagal').replace(/^AUTH\s*/,''));return j.data}
function hrMuat(){return HRB||(HRB=hrd('load',{lite:1,from:'9999-12-31'}).then(r=>{HR=r;HRE='';if(PD&&PD.kj==null&&r.akses){PD.kj=cl(r.akses);PD.o.kj=cl(r.akses)}}).catch(e=>{HRE=e.message}).finally(()=>{HRB=null;if(tab==='pengguna'||tab==='peran')vPengaturan();if(AF)akBadan()}))}
const karL=()=>(HR&&HR.kar||[]).filter(k=>k.on!==false),karDari=u=>karL().find(k=>String(k.akun||'').toLowerCase()===u)||null;
const hrWs=u=>HR&&HR.cfgAkun?String(HR.cfgAkun[u]||''):null;

/* ---------- daftar ---------- */
let AKQ='';
const UH0=()=>{const m=RPJ(PCF().uhome);return m&&typeof m==='object'?m:{}};
const wsDari=u=>{const w=UWS0()[u];return w!=null&&wsN(w)?String(w):''};
const wsT=u=>{const w=wsDari(u);return w?pendek(wsN(w)):'Semua workshop'};
function khusus(v,x){const s=uSt(v,x);return s.r==='admin'||s.r==='owner'?0:s.plus.filter(k=>PL[k]).length+s.minus.filter(k=>PL[k]).length}
function akBaris(v,x){const s=uSt(v,x),n=khusus(v,x),k=karDari(x.u),d=((DEVS&&DEVS.list)||[]).filter(y=>y.u===x.u).length;
 return '<button type="button" class="akr'+(s.on?'':' off')+'" onclick="akBuka(\''+esc(x.u)+'\')"><i aria-hidden="true">'+esc((s.n||x.u).trim().charAt(0).toUpperCase())+'</i><span><b>'+esc(s.n)+'</b><small>@'+esc(x.u)+' · '+esc(wsT(x.u))+(k&&k.posisi?' · '+esc(k.posisi):'')+'</small></span>'
 +(s.on?n?'<em>'+n+' khusus</em>':DEVS&&!d?'<small>tidak masuk</small>':'':'<em>Nonaktif</em>')+'<span class="mi" aria-hidden="true" style="flex:none;color:var(--muted)">chevron_right</span></button>'}
function akGrup(){const v=V(),q=AKQ.trim().toLowerCase(),L=USERS.filter(x=>!q||[x.n,x.u,lvName(v,x),wsT(x.u),(karDari(x.u)||{}).posisi].join(' ').toLowerCase().includes(q)),by=f=>L.filter(x=>f(uSt(v,x),x));
 const sec=(t,A)=>A.length?'<section class="akg"><h2>'+esc(t)+'<small>'+A.length+' orang</small></h2><div class="akl">'+A.map(x=>akBaris(v,x)).join('')+'</div></section>':'';
 let h=sec('Owner',by(s=>s.r==='owner'))+sec('Admin',by(s=>s.r==='admin'))+sec('Supervisor',by(s=>s.r==='supervisor'));
 WSL().map(w=>w.id).concat(['']).forEach(id=>v.kel.filter(k=>k.ws===id).forEach(k=>{h+=sec(kN(k),by((s,x)=>s.r==='staf'&&v.uk[x.u]===k.id))}));
 h+=sec('Staf umum',by((s,x)=>s.r==='staf'&&!kelOf(v,x.u)));
 const T=karL().filter(k=>!k.akun&&(!q||String(k.nama+' '+(k.posisi||'')).toLowerCase().includes(q)));
 if(T.length)h+='<section class="akg"><h2>Karyawan tanpa akun<small>'+T.length+' orang · hanya PIN setor</small></h2><div class="akl">'+T.map(k=>'<button type="button" class="akr off" onclick="pinSetor(\''+esc(k.id)+'\')"><i aria-hidden="true">'+esc(k.nama.trim().charAt(0).toUpperCase())+'</i><span><b>'+esc(k.nama)+'</b><small>'+esc(k.posisi||'tanpa bagian')+'</small></span>'+(k.pin?'<small>PIN ada</small>':'<em>Belum ada PIN</em>')+'</button>').join('')+'</div></section>';
 return h||'<p class="muted">Tidak ada yang cocok.</p>'}
function penggunaHtml(){if(!isAdm)return '';const o=OWN();if(!HR&&!HRE)hrMuat();if(o&&!DEVS&&!DEVL){DEVL=true;api('sessList').then(r=>{DEVS=r}).catch(()=>{}).finally(()=>{DEVL=false;akIsi();if(AF)akBadan()})}
 return '<div class="akt"><input type="search" placeholder="Cari nama, bagian, atau workshop" aria-label="Cari akun" value="'+esc(AKQ)+'" oninput="AKQ=this.value;akIsi()">'+(o?'<button class="btn" onclick="akBuka(\'\')">'+IC('plus')+'<span>Tambah akun</span></button>':'')+'</div>'
 +(o?'':'<p class="akn">Hanya Owner yang bisa mengubah akun. Anda bisa mengatur PIN setor karyawan.</p>')+(HRE?'<p class="akn w">Data karyawan belum terbaca: '+esc(HRE)+' <button class="btn sec" onclick="HRE=\'\';hrMuat()">Coba lagi</button></p>':'')+'<div id="akx">'+akGrup()+'</div>'}
function akIsi(){const e=$('akx');if(e)e.innerHTML=akGrup()}

/* ---------- PIN setor (4 angka, HP workshop) ---------- */
async function pinSetor(id){const k=karL().find(x=>x.id===id);if(!k)return;const p=await uiPrompt('PIN setor '+k.nama+' (4 angka, untuk setor hasil di HP workshop)','',{num:1});if(p===null)return;if(!/^\d{4}$/.test(p.trim()))return toast('PIN setor harus 4 angka.',1);
 const s=svp('Menyimpan PIN…');try{await hrd('pinSet',{pins:{[id]:p.trim()}});k.pin=true;toast('PIN setor '+k.nama+' tersimpan.')}catch(e){toast(e.message,1)}s.end();akIsi();if(AF)akBadan()}

/* ---------- form satu akun ---------- */
let AF=null;
const lvT=lv=>lv.indexOf('k:')===0?{r:'staf',g:KEL0().find(k=>k.id===lv.slice(2))||null}:{r:lv,g:null};
const dasar=lv=>{const t=lvT(lv);return t.r==='owner'||t.r==='admin'?ALLP:t.g?t.g.p:(ROLEP&&ROLEP[t.r])||[]};
const izinF=d=>uniq(dasar(d.lv).concat(d.plus)).filter(k=>!d.minus.includes(k));
function akBuka(un){if(PD&&pdDiff().length)return toast('Simpan atau batalkan dulu perubahan di Akses peran.',1);PD=null;const x=un?USERS.find(y=>y.u===un):null;if(un&&!x)return;
 const v=snap(),s=x?st0(v,x):null,k=x?karDari(x.u):null;
 const d=x?{u:x.u,n:x.n,lv:lvOf(v,x),on:!!x.on,plus:s.plus.slice(),minus:s.minus.slice(),ws:wsDari(x.u),home:UH0()[x.u]||'',pj:(x.pj||[]).slice(),kar:k?k.id:'',lin:((HR&&HR.cfgLintas||{})[x.u]||[]).slice(),pin:''}
  :{u:'',n:'',lv:'staf',on:true,plus:[],minus:[],ws:'',home:'',pj:[],kar:'',lin:[],pin:''};
 AF={un:un||'',x,d,o:cl(d),buka:false,hr:!!HR};let m=$('akm');if(!m){m=document.createElement('div');m.id='akm';m.className='modal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.onclick=e=>{if(e.target===m)akTutup()};document.body.appendChild(m)}
 m.innerHTML='<div class="card"><div class="akh"><h2 id="akj"></h2><button class="ib" aria-label="Tutup" title="Tutup" onclick="akTutup()">'+MS('close')+'</button></div><div class="akb" id="akb"></div>'+(OWN()?'<div class="akf"><button class="btn sec" onclick="akTutup()">Batal</button><button class="btn" id="aksv" onclick="akSimpan()">Simpan</button></div>':'')+'</div>';
 m.setAttribute('aria-labelledby','akj');m.classList.add('on');akBadan();const f=m.querySelector(un?'.akh .ib':'#akb input');if(f)f.focus()}
const akUbah=()=>AF?Object.keys(AF.d).filter(k=>{const a=AF.d[k],b=AF.o[k];return Array.isArray(a)?!sameSet(a,b):a!==b}):[];
async function akTutup(paksa){if(!AF)return;if(!paksa&&akUbah().length&&!(await uiConfirm('Buang perubahan '+(AF.d.n||'akun baru')+' yang belum disimpan?','Buang',true)))return;AF=null;const m=$('akm');if(m)m.classList.remove('on')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&AF&&!document.querySelector('.ubx:not(.out)'))akTutup()});
/* perubahan isian: catat, lalu gambar ulang hanya bila bentuk form ikut berubah */
function akSet(k,val,gambar){if(!AF)return;AF.d[k]=val;if(k==='lv'){AF.d.plus=[];AF.d.minus=[];const g=lvT(val).g;if(g&&g.ws)AF.d.ws=g.ws;const E=izinF(AF.d);AF.d.pj=AF.d.pj.filter(s=>E.includes('prod_'+s))}
 if(k==='kar'){const q=karL().find(y=>y.id===val);if(q){if(!AF.d.n)AF.d.n=q.nama;if(q.gud&&!AF.d.ws&&wsN(q.gud))AF.d.ws=String(q.gud)}}
 if(gambar)akBadan();else akTombol()}
function akTombol(){const b=$('aksv');if(!b)return;const n=akUbah().length;b.disabled=!n;b.textContent=AF.un?(n?'Simpan':'Tersimpan'):'Buat akun'}
function akIzin(k){const d=AF.d,T=dasar(d.lv),on=izinF(d).includes(k);d.plus=d.plus.filter(q=>q!==k);d.minus=d.minus.filter(q=>q!==k);if(on){if(T.includes(k))d.minus.push(k)}else if(!T.includes(k))d.plus.push(k);akBadan()}
function akIzinG(i){const ks=PGRP[i][1],E=izinF(AF.d),semua=ks.every(k=>E.includes(k));ks.forEach(k=>{if(E.includes(k)===semua){const d=AF.d,T=dasar(d.lv);d.plus=d.plus.filter(q=>q!==k);d.minus=d.minus.filter(q=>q!==k);if(semua){if(T.includes(k))d.minus.push(k)}else if(!T.includes(k))d.plus.push(k)}});akBadan()}
const akTg=(k,v)=>{const a=AF.d[k];AF.d[k]=a.includes(v)?a.filter(q=>q!==v):a.concat([v]);akBadan()};
function akBadan(){const e=$('akb');if(!e||!AF)return;const d=AF.d,o=OWN(),x=AF.x,un=AF.un,t=lvT(d.lv),adm=t.r==='admin'||t.r==='owner',me=un===USR,kunci=!o||me||t.r==='owner',dis=o?'':' disabled',W=WSL(),y=e.scrollTop;
 /* data karyawan baru selesai dimuat sesudah form dibuka */
 if(HR&&!AF.hr){AF.hr=true;const k=un?karDari(un):null;d.kar=AF.o.kar=k?k.id:'';d.lin=((HR.cfgLintas||{})[un]||[]).slice();AF.o.lin=d.lin.slice()}
 const w=(l,v)=>'<label class="akw"><span>'+l+'</span>'+v+'</label>',w2=(l,v)=>'<div class="akw"><span>'+l+'</span>'+v+'</div>',op=(L,c)=>L.map(([k,l])=>'<option value="'+esc(k)+'"'+(k===c?' selected':'')+'>'+esc(l)+'</option>').join('');
 const LV=(t.r==='owner'?[['owner','Owner']]:[]).concat([['admin','Admin'],['supervisor','Supervisor'],['staf','Staf umum']]).concat(KEL0().map(k=>['k:'+k.id,kN(k)])),E=izinF(d),T=dasar(d.lv),nk=d.plus.concat(d.minus).filter(k=>PL[k]).length;
 $('akj').textContent=un?AF.o.n:'Akun baru';
 let h='<section class="aks"><h3>Data login</h3>'
 +(un?'':o&&HR&&HR.akses?w('Karyawan','<select onchange="akSet(\'kar\',this.value,1)"><option value="">Pilih (boleh kosong)</option>'+op(karL().filter(k=>!k.akun).map(k=>[k.id,k.nama+(k.posisi?' · '+k.posisi:'')]),d.kar)+'</select>'):'')
 +w('Nama','<input autocomplete="off" data-1p-ignore maxlength="40" value="'+esc(d.n)+'"'+dis+' oninput="akSet(\'n\',this.value)">')
 +(un?w2('Username','<div class="akv"><b>@'+esc(un)+'</b>'+(o?'<button class="btn sec" onclick="akNama()">Ganti</button>':'')+'</div>')
   :w('Username','<input autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20" placeholder="huruf kecil, tanpa spasi" value="'+esc(d.u)+'" oninput="akSet(\'u\',this.value.trim().toLowerCase())">'))
 +(un?w2('PIN login','<div class="akv"><b>••••<span data-upv="'+esc(un)+'"></span></b>'+(o?'<button class="ib" data-pvb="'+esc(un)+'" title="Lihat PIN" aria-label="Lihat PIN" onclick="uPinLihat(\''+esc(un)+'\',this)">'+IC('visibility')+'</button><button class="btn sec" onclick="uPin2(\''+esc(un)+'\')">Ganti</button>':'')+'</div>')
   :w('PIN login','<input inputmode="numeric" autocomplete="off" maxlength="10" placeholder="4-10 angka" value="'+esc(d.pin)+'" oninput="akSet(\'pin\',this.value.replace(/\\D/g,\'\'))">'))
 +(un?w2('Boleh masuk','<div class="akv"><button type="button" class="sw" role="switch" aria-checked="'+d.on+'" aria-label="Boleh masuk"'+(kunci?' disabled':'')+' onclick="akSet(\'on\','+!d.on+',1)"></button><span class="muted">'+(d.on?'Aktif':'Nonaktif, tidak bisa masuk')+'</span></div>'):'')+'</section>';
 h+='<section class="aks"><h3>Tugas</h3>'+w('Peran','<select'+(kunci?' disabled':'')+' onchange="akSet(\'lv\',this.value,1)">'+op(LV,d.lv)+'</select>')
 +w('Workshop','<select'+dis+' onchange="akSet(\'ws\',this.value,1)">'+op([['','Semua workshop']].concat(W.map(z=>[z.id,pendek(z.n)])),d.ws)+'</select>');
 const hw=un?hrWs(un):null;if(!adm&&o&&!d.ws)h+='<p class="akn w">Pilih workshop supaya bisa membuka menu Karyawan.</p>';else if(!adm&&hw!==null&&hw!==d.ws&&d.ws===AF.o.ws)h+='<p class="akn w">Di menu Karyawan tercatat '+(hw?esc(pendek(wsN(hw)||hw)):'belum ada')+'. '+(o?'<button class="btn sec" onclick="AF.samakan=1;AF.d.samakan=true;akBadan()"'+(d.samakan?' disabled':'')+'>'+(d.samakan?'Akan disamakan':'Samakan')+'</button>':'')+'</p>';
 if(t.r==='supervisor'&&HR&&HR.cfgLintas&&d.ws)h+=w2('Setujui setoran juga di','<div class="chs">'+W.filter(z=>z.id!==d.ws).map(z=>'<button type="button" role="switch" aria-checked="'+d.lin.includes(z.id)+'" class="chp'+(d.lin.includes(z.id)?' on':'')+'"'+dis+' onclick="akTg(\'lin\',\''+esc(z.id)+'\')">'+esc(pendek(z.n))+'</button>').join('')+'</div>');
 h+=w('Halaman awal','<select'+dis+' onchange="akSet(\'home\',this.value)">'+op(AW,d.home)+'</select>');
 const pjs=PJT.filter(s=>E.includes('prod_'+s)||d.pj.includes(s));
 if(un&&pjs.length)h+=w2('Penanggung jawab','<div class="chs">'+pjs.map(s=>{const l=USERS.find(z=>z.u!==un&&z.on&&(z.pj||[]).includes(s));return '<button type="button" role="switch" aria-checked="'+d.pj.includes(s)+'" class="chp'+(d.pj.includes(s)?' on':'')+'"'+dis+' onclick="akTg(\'pj\',\''+s+'\')">'+esc(STL[s])+(l?' <i class="dfm">'+(d.pj.includes(s)?'ganti ':'')+esc(l.n)+'</i>':'')+'</button>'}).join('')+'</div>');
 h+='</section>';
 if(un){const k=karL().find(z=>z.id===d.kar);h+='<section class="aks"><h3>Karyawan</h3>'+(HR?w('Data karyawan','<select'+(HR.akses?'':' disabled')+' onchange="akSet(\'kar\',this.value,1)"><option value="">Belum ditautkan</option>'+op(karL().filter(z=>!z.akun||z.id===AF.o.kar).map(z=>[z.id,z.nama+(z.posisi?' · '+z.posisi:'')]),d.kar)+'</select>')
   +(k?w2('PIN setor','<div class="akv"><b>'+(k.pin?'Sudah ada':'Belum ada')+'</b><button class="btn sec" onclick="pinSetor(\''+esc(k.id)+'\')">'+(k.pin?'Ganti':'Buat')+'</button></div>'):'<p class="akn">Tautkan supaya bisa lapor Selesai di Jadwal Harian.</p>'):'<p class="akn">'+(HRE?esc(HRE):'Memuat data karyawan…')+'</p>')+'</section>'}
 h+='<section class="aks"><h3>Akses</h3>'+(t.r==='owner'?'<p class="akn">Owner punya semua akses.</p>':t.r==='admin'?'<p class="akn">Admin punya semua akses, kecuali angka keuangan dan menu Makloon yang diatur di Akses peran.</p>'
  :'<div class="akd"><span>Ikut <b>'+esc(t.g?kN(t.g):RL[t.r])+'</b><small>'+nAks(E)+' dari '+KP().length+' izin'+(nk?' · '+nk+' diatur khusus':'')+'</small></span>'+(o?(nk?'<button class="btn sec" onclick="AF.d.plus=[];AF.d.minus=[];akBadan()">Kembalikan</button>':'')+'<button class="btn sec" aria-expanded="'+AF.buka+'" onclick="AF.buka=!AF.buka;akBadan()">'+(AF.buka?'Tutup rincian':'Atur khusus')+'</button>':'')+'</div>'
   +(AF.buka?menuIzin('u',k=>E.includes(k),k=>'akIzin(\''+k+'\')',i=>'akIzinG('+i+')',k=>E.includes(k)!==T.includes(k)?':khusus':''):''))+'</section>';
 if(un&&o){const L=((DEVS&&DEVS.list)||[]).filter(z=>z.u===un);h+='<section class="aks"><h3>Perangkat yang sedang masuk'+(DEVS?' ('+L.length+' dari '+((DEVS.max||{})[t.r]||1)+')':'')+'</h3>'+(DEVS?L.length?L.map(z=>'<div class="akd"><span>'+esc(z.d||'Perangkat lama')+'<small>Masuk '+tglJ(z.t)+'</small></span>'+(z.me?'<span class="muted">Perangkat ini</span>':'<button class="btn sec" onclick="akKick(\''+z.k+'\')">Keluarkan</button>')+'</div>').join(''):'<p class="akn">Tidak sedang masuk di perangkat mana pun.</p>':'<p class="akn">Memuat…</p>')+'</section>'}
 if(un&&!kunci)h+='<section class="aks"><button class="btn sec dg" style="color:#ff6b6b" onclick="akHapus()">Hapus akun</button></section>';
 e.innerHTML=h;e.scrollTop=y;akTombol()}
async function akKick(k){await devKick(k);akIsi();if(AF)akBadan()}
async function akNama(){const a=AF.un;if(akUbah().length)return toast('Simpan dulu perubahan akun ini.',1);await uRename(a);if(!USERS.some(x=>x.u===a)){DEVS=null;akTutup(1);HR=null;hrMuat()}}
async function akHapus(){const a=AF.un;await uDel2(a);setTimeout(()=>{if(!USERS.some(x=>x.u===a))akTutup(1)},0)}
/** kirim karyawan apa adanya, hanya akun tautannya yang diubah */
const karIsi=(k,akun)=>({id:k.id,cid:k.cid,nama:k.nama,bagian:k.bagian,kerja:k.kerja,hasil:k.hasil,satuan:k.satuan,area:k.area,upah:k.upah,target:k.target,jobdesk:k.jobdesk,cek:k.cek,urut:k.urut,gud:k.gud,unit:k.unit,posisi:k.posisi,sistem:k.sistem,akun});
async function akSimpan(){if(!AF||!OWN())return;const F=AF,d=F.d,o=F.o,baru=!F.un,ub=akUbah(),U=k=>ub.includes(k),t=lvT(d.lv),adm=t.r==='admin'||t.r==='owner';if(!ub.length)return;
 const n=d.n.trim(),un=F.un||d.u;if(!n)return toast('Isi nama dulu.',1);
 if(baru){if(!/^[a-z0-9._-]{3,20}$/.test(un))return toast('Username 3-20 karakter: huruf kecil, angka, titik, strip.',1);if(USERS.some(x=>x.u===un))return toast('Username @'+un+' sudah dipakai.',1);if(!/^\d{4,10}$/.test(d.pin))return toast('PIN harus 4-10 angka.',1)}
 if(U('on')&&!d.on&&!(await uiConfirm(n+' langsung keluar dari semua perangkat dan tidak bisa masuk lagi. Nonaktifkan?','Nonaktifkan',true)))return;
 const P=svp('Menyimpan '+n+'…');let langkah='';
 try{
  if(baru||['n','lv','on','plus','minus'].some(U)){const E=izinF(d),B=adm?[]:(ROLEP&&ROLEP[t.r])||[],iz=adm?[]:E.filter(k=>!B.includes(k)).map(k=>'+'+k).concat(B.filter(k=>!E.includes(k)).map(k=>'-'+k));
   langkah='Akun';applyU(await api('userSave',Object.assign({u:un,n,role:t.r,on:d.on,izin:iz},baru?{pin:d.pin}:{})))}
  if(U('pj'))for(const s of PJT){const a=d.pj.includes(s),b=o.pj.includes(s);if(a!==b){langkah='Penanggung jawab';applyU(await api('setPJ',s,a?un:''))}}
  const pc={},peta=(asli,k,v)=>{const m=Object.assign({},asli);if(v)m[un]=v;else delete m[un];if(JSON.stringify(m)!==JSON.stringify(asli))pc[k]=m};
  if(U('lv')||baru)peta(UK0(),'ukel',t.g?t.g.id:'');if(U('ws'))peta(UWS0(),'uws',d.ws);if(U('home'))peta(UH0(),'uhome',d.home);
  if(Object.keys(pc).length){langkah='Workshop';S.jobs=S.jobs||[];let j=S.jobs.find(x=>x.id==='pcfg');if(!j){j={id:'pcfg',no:'PENGATURAN',stage:'cfg',date:new Date(0).toISOString(),items:[],hist:[],rejs:[]};S.jobs.push(j)}Object.assign(j,pc);save()}
  if((!adm&&(U('ws')||d.samakan))||U('lin')||U('kar')){langkah='Data karyawan';P.set('Menyamakan menu Karyawan…');const r=await hrd('load',{lite:1,from:'9999-12-31'});HR=r;
   if(r.cfgAkun&&((!adm&&(U('ws')||d.samakan))||U('lin'))){const a=Object.assign({},r.cfgAkun),l=cl(r.cfgLintas||{}),p={akun:a};if(d.ws)a[un]=d.ws;else delete a[un];if(r.cfgLintas){const z=d.lin.filter(q=>q!==d.ws);if(z.length)l[un]=z;else delete l[un];p.lintas=l}await hrd('cfgSave',p);r.cfgAkun=a;if(r.cfgLintas)r.cfgLintas=l}
   if(U('kar'))for(const [id,akun] of [[o.kar,''],[d.kar,un]]){const k=id&&r.kar.find(y=>y.id===id);if(!k)continue;if(akun&&k.akun&&k.akun!==un)throw new Error(k.nama+' sudah ditautkan ke @'+k.akun+'.');await hrd('karSave',karIsi(k,akun));k.akun=akun}}
  P.end();PD=null;AF=null;$('akm').classList.remove('on');vPengaturan();toast(baru?'Akun @'+un+' dibuat.':n+' tersimpan.')
 }catch(e){P.end();const x=USERS.find(y=>y.u===un);
  if(x){/* sebagian sudah tersimpan: form dibuka lagi dari keadaan terbaru, isian yang belum tersimpan tetap ada */
   const sisa=cl(d);PD=null;AF=null;akBuka(un);if(AF){Object.assign(AF.d,sisa,{u:un,pin:''});akBadan()}vPengaturan()}
  toast(langkah+' gagal disimpan: '+e.message+' Tekan Simpan lagi.',1)}}

/* ---------- hak akses menu Karyawan per peran (dulu di Karyawan › Akun & akses) ---------- */
function kjHtml(r,v,O){if(!OWN())return '';if(!HR)return HRE?'':(hrMuat(),'<div class="pgl">Menu Karyawan</div><p class="akn">Memuat…</p>');if(!v.kj||!HR.aksesL)return '';
 return '<div class="pgl">Menu Karyawan'+(r==='staf'?' (berlaku untuk semua staf)':'')+'</div><div class="chs">'+Object.keys(HR.aksesL).map(k=>{const on=!!(v.kj[k]||{})[r],c=O.kj&&!!(O.kj[k]||{})[r]!==on?' chg':'';return '<button type="button" role="switch" aria-checked="'+on+'" class="chp'+(on?' on':'')+c+'" onclick="togKJ(\''+k+'\',\''+r+'\')">'+esc(HR.aksesL[k])+'</button>'}).join('')+'</div>'}
function togKJ(k,r){const d=D();if(!d.kj)return;d.kj[k]=d.kj[k]||{};d.kj[k][r]=!d.kj[k][r];pdRef()}
