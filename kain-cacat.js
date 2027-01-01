/* =====================================================================
   KAIN REJECT v1.1 (1 Jan 2027) — bagian Reject di menu Kain + tombol Reject di popup Stok kain (stok-bahan-baku-v9.html).
   Kain yang tidak bisa dipotong dikumpulkan per workshop + kain + warna (kg) lalu dipakai untuk strip leher.
   Server: KainCacat.gs (tambahan di server Stok Bahan Baku), perintah kc_list / kc_add / kc_ambil / kc_hapus / kc_foto.
   Stok kain dikurangi lewat perintah "ambil" yang sudah ada, kecuali dicentang "sudah masuk Cutting"
   (stoknya sudah berkurang saat rencana pindah ke Cutting).
   ===================================================================== */
(function(){
  if(window.KCACAT)return;
  var AL=['Sobek / bolong','Belang','Noda / kotor','Salah warna','Lebar kurang','Lainnya'];
  var es=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var n1=function(v){return Number(v||0).toLocaleString('id-ID',{maximumFractionDigits:2})};
  var num=function(v){return parseFloat(String(v||'').replace(',','.'))||0};
  var id=function(){return'kc'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)};
  var css='.kcc-x{--b:rgba(255,255,255,.12);--c:#0f0f0f;--i:#0a0a0a;--t:#f4f4f2;--m:#9a9a94;--r:#ff8a80;position:fixed;inset:0;z-index:950;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(0,0,0,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}'
  +'html[data-theme=light] .kcc-x,html[data-theme=light] .kcc-v{--b:rgba(0,0,0,.16);--c:#fff;--i:#fff;--t:#161614;--m:#66665f;--r:#b3261e}'
  +'.kcc-p{width:min(480px,100%);max-height:calc(100dvh - 28px);overflow:auto;background:var(--c);color:var(--t);border:1.5px solid rgba(212,255,63,.5);border-radius:20px;padding:18px;box-sizing:border-box;font:15px/1.4 Barlow,system-ui,sans-serif}'
  +'.kcc-p h3{margin:0;font:700 24px/1.1 "Barlow Condensed",sans-serif;flex:1}.kcc-h{display:flex;align-items:flex-start;gap:10px}.kcc-p .sub{color:var(--m);margin:4px 0 0}'
  +'.kcc-p button,.kcc-v button{font:600 15px Barlow,sans-serif;color:var(--t);background:var(--i);border:1px solid var(--b);border-radius:12px;min-height:44px;padding:0 14px;cursor:pointer}'
  +'.kcc-p button.x{width:44px;padding:0;font-size:22px;flex:none}.kcc-p button.go,.kcc-v button.go{background:#d4ff3f!important;color:#0a0a0a!important;border-color:#d4ff3f!important}.kcc-p button:disabled{opacity:.5}'
  +'.kcc-p label.l{display:block;margin:14px 0 5px;color:var(--m);font-size:14px}.kcc-p input,.kcc-p select{width:100%;box-sizing:border-box;min-height:44px;font:16px Barlow,sans-serif;color:var(--t);background:var(--i);border:1px solid var(--b);border-radius:12px;padding:8px 12px}'
    +'.kcc-p .er{color:var(--r);min-height:20px;margin:10px 0 0;font-weight:600}.kcc-p .ft{display:flex;gap:8px;margin-top:8px}.kcc-p .ft .go{flex:1}.kcc-f{display:flex;gap:10px;align-items:center}.kcc-f img{width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--b)}'
  +'.kcc-p .big{max-width:100%;border-radius:12px;display:block;margin:12px auto 0}'
  +'.kcc-sp{width:38px;height:38px;border-radius:50%;border:3px solid var(--b);border-top-color:#d4ff3f;animation:kcc-r .8s linear infinite;margin:20px auto 12px}@keyframes kcc-r{to{transform:rotate(360deg)}}'
  +'.kcc-v{--b:rgba(255,255,255,.12);--c:#0f0f0f;--i:#0a0a0a;--t:#f4f4f2;--m:#9a9a94;--r:#ff8a80}.kcc-v .hd{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}.kcc-v .hd h2{margin:0;font:700 28px "Barlow Condensed",sans-serif;flex:1}.kcc-v .hd h2 small{font:500 12px Barlow,sans-serif;color:var(--m)}'
  +'.kcc-v .sm{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:18px}.kcc-v .sm div{border:1px solid var(--b);border-radius:16px;padding:10px 14px;background:var(--i)}.kcc-v .sm small{display:block;color:var(--m);font-size:13px}.kcc-v .sm b{font:700 28px/1.1 "Barlow Condensed",sans-serif}'
  +'.kcc-v h4{margin:18px 0 8px;font:700 20px "Barlow Condensed",sans-serif}.kcc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.kcc-g button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;border-radius:16px;text-align:left}.kcc-g button span{display:flex;align-items:center;gap:7px}.kcc-g button i{width:13px;height:13px;border-radius:50%;border:1px solid rgba(127,127,127,.6)}.kcc-g button b{font:700 26px/1.1 "Barlow Condensed",sans-serif}.kcc-g button b small,.kcc-v .mt{color:var(--m)}'
  +'.kcc-r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;padding:10px 2px;border-top:1px solid var(--b)}.kcc-r>div{min-width:0;overflow-wrap:anywhere}.kcc-r small{color:var(--m);display:block;font-size:13px}.kcc-r .q{font-weight:700;white-space:nowrap;text-align:right}.kcc-r .ac{display:flex;gap:6px;justify-content:flex-end;margin-top:4px}.kcc-r .ac button{min-height:36px;padding:0 10px;font-size:13px}'
  +'.kcc-in{--b:var(--bd)}.kcc-in input:not([type=checkbox]),.kcc-in select{width:100%;box-sizing:border-box;min-height:44px}.kcc-c{display:flex;gap:10px;align-items:center;margin-top:12px;cursor:pointer;min-height:44px}.kcc-c input{width:22px!important;height:22px;flex:none;accent-color:#a5cc1f}.kcc-c small{display:block;color:var(--mu);font-size:13px}.kcc-in .er{color:var(--red);font-weight:600;margin:10px 0 0}.kcc-in button:disabled{opacity:.55}'
  +'@media(max-width:520px){.kcc-v .hd .go{width:100%}.kcc-v .sm div{padding:8px 10px}.kcc-v .sm b{font-size:22px}.kcc-x{align-items:flex-end;padding:0}.kcc-p{width:100%;border-radius:20px 20px 0 0;max-height:94dvh}}';
  function style(){if(document.getElementById('kc-css'))return;var s=document.createElement('style');s.id='kc-css';s.textContent=css;document.head.appendChild(s)}
  /* server */
  async function raw(o){var x;try{x=await fetch(KCACAT.api,{method:'POST',body:JSON.stringify(Object.assign({auth:KCACAT.auth()},o))})}catch(e){throw new Error('Tidak bisa menghubungi server. Periksa internet.')}
    var r;try{r=await x.json()}catch(e){throw new Error('Balasan server tidak dikenali. Coba lagi.')}
    if(!r.ok){var m=String(r.err||'Gagal');if(/^kc_/.test(o.op)&&/Perintah tidak dikenal/i.test(m)){m='Server Kain Reject belum dipasang. Pasang KainCacat.gs di Apps Script Stok Bahan Baku.'}throw new Error(m.replace(/^AUTH\s*/,''))}return r}
  /* popup dasar */
  function pop(h){style();var d=document.createElement('div');d.className='kcc-x';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="kcc-p">'+h+'</div>';(document.querySelector('dialog[open]')||document.body).appendChild(d);
    d.tutup=function(){if(!d.sibuk)d.remove()};d.addEventListener('click',function(e){if(e.target.closest('[data-x]'))d.tutup()});d.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();d.tutup()}});return d}
  var head=function(t,s){return'<div class="kcc-h"><h3>'+t+'</h3><button type="button" class="x" data-x aria-label="Tutup" title="Tutup">&times;</button></div>'+(s?'<p class="sub">'+s+'</p>':'')};
  var tunggu=function(d,on,t){d.sibuk=on;var p=d.firstChild,w=p.querySelector('.kcc-w');if(on){if(!w){w=document.createElement('div');w.className='kcc-w';w.style.cssText='position:sticky;bottom:0;text-align:center;background:var(--c);padding-bottom:10px';p.appendChild(w)}w.innerHTML='<div class="kcc-sp"></div><b>'+es(t||'Menyimpan…')+'</b>'}else if(w)w.remove();
    [].forEach.call(p.querySelectorAll('button,input,select'),function(b){b.disabled=on})};
  /* foto diperkecil sampai muat di satu sel sheet (maks. 48 ribu huruf) */
  function kecil(f){return new Promise(function(ok,no){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var s,q,o='';for(s=720;s>=240;s-=120){var k=Math.min(1,s/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      for(q=.7;q>=.4;q-=.15){o=c.toDataURL('image/jpeg',q);if(o.length<48000){URL.revokeObjectURL(u);return ok(o)}}}URL.revokeObjectURL(u);no(new Error('Foto tidak bisa diperkecil. Ambil ulang.'))};im.onerror=function(){URL.revokeObjectURL(u);no(new Error('Foto tidak bisa dibaca.'))};im.src=u})}

  /* form Reject di popup warna (Stok kain). el: wadah; o: {ws, kain, warna, stok:{id,satuan,stok,mkg}, sesudah(data)} */
  function form(el,o){
    style();var K={foto:'',id:id(),rid:id(),ambil:0},c=o.stok,kgU=String(c.satuan).toLowerCase()==='kg';
    el.innerHTML='<div class="kcc-in"><label class="l" for="kcc-q">Berat kain reject (kg)</label><input id="kcc-q" inputmode="decimal" autocomplete="off" placeholder="mis. 1,5">'
      +'<label class="kcc-c"><input type="checkbox" id="kcc-s"><span>Kain ini sudah masuk Cutting<small>Centang supaya stok tidak dikurangi dua kali</small></span></label>'
      +'<div class="keq" id="kcc-i"></div>'
      +'<label class="l" for="kcc-a">Alasan</label><select id="kcc-a"><option value="">Pilih alasan…</option>'+AL.map(function(a){return'<option>'+a+'</option>'}).join('')+'</select>'
      +'<label class="l" for="kcc-t">Catatan (wajib bila alasan Lainnya)</label><input id="kcc-t" maxlength="150" autocomplete="off">'
      +'<label class="l">Foto (opsional)</label><div class="kcc-f"><input type="file" accept="image/*" id="kcc-fi" hidden><button type="button" id="kcc-fb">Ambil / pilih foto</button><span id="kcc-fp"></span></div>'
      +'<p class="er" role="alert"></p><div class="kft"><button type="button" class="pri go">Masukkan ke Kain Reject</button></div></div>';
    var d=el.firstChild,q=function(s){return d.querySelector(s)},er=function(m){q('.er').textContent=m||''};
    var berat=function(){return Math.round(num(q('#kcc-q').value)*1000)/1000},jml=function(kg){return Math.round((kgU?kg:kg*c.mkg)*1000)/1000};
    var info=function(){var kg=berat(),a=jml(kg),u=kgU?' kg':' m';q('#kcc-i').innerHTML=q('#kcc-s').checked?'Stok kain tetap <b>'+n1(c.stok)+u+'</b>':'Stok berkurang <b>'+n1(a)+u+'</b><span class="mu">'+(a>c.stok?'<span class="kneg">stok tidak cukup</span>':'sisa '+n1(c.stok-a)+u)+'</span>'};
    q('#kcc-q').oninput=info;q('#kcc-s').onchange=info;info();
    q('#kcc-fb').onclick=function(){q('#kcc-fi').click()};
    q('#kcc-fi').onchange=async function(){var f=this.files[0];if(!f)return;er('');try{K.foto=await kecil(f);q('#kcc-fp').innerHTML='<img alt="Foto kain reject" src="'+K.foto+'">'}catch(e){er(e.message)}};
    q('.go').onclick=async function(){
      var kg=berat(),al=q('#kcc-a').value,kt=q('#kcc-t').value.trim(),pot=q('#kcc-s').checked,ok=null;er('');
      if(!(kg>0))return er('Isi berat kain dalam kg.');if(kg>1000)return er('Berat terlalu besar. Periksa lagi.');
      if(!al)return er('Pilih alasan.');if(al==='Lainnya'&&!kt)return er('Tulis catatan untuk alasan Lainnya.');
      if(!pot&&!K.ambil&&jml(kg)>c.stok)return er('Stok kain tidak cukup.');
      /* bila langkah catat gagal lalu diulang, angka yang sudah memotong stok tidak boleh berubah */
      if(K.ambil&&(pot||kg!==K.ambil))return er('Stok sudah dikurangi untuk '+n1(K.ambil)+' kg. Kembalikan isian itu lalu simpan lagi.');
      sibuk(d,true);
      try{
        var r=await raw({op:'kc_list'});if(!r.hak.catat)throw new Error('Akun Anda tidak punya izin mencatat kain reject.');   /* server siap dulu, baru stok dipotong */
        if(!pot&&!K.ambil){await raw({op:'ambil',items:[{id:c.id,q:jml(kg),rid:K.rid}],t:new Date().toISOString(),ket:'Kain reject: '+al+' · '+n1(kg)+' kg'});K.ambil=kg}
        await raw({op:'kc_add',id:K.id,ws:o.ws,kain:o.kain,warna:o.warna,kg:kg,sumber:pot?'potong':'roll',alasan:al,ket:kt,pcs:0,produk:'',foto:K.foto});
        ok={kg:kg,potong:pot};
      }catch(e){sibuk(d,false);er(e.message.replace(/[.]$/,'')+'.'+(K.ambil?' Stok kain sudah dikurangi; tekan tombol simpan lagi untuk menyelesaikan catatannya.':''))}
      if(ok&&o.sesudah)o.sesudah(ok)};
  }
  function sibuk(d,on){[].forEach.call(d.querySelectorAll('button,input,select'),function(b){b.disabled=on});var g=d.querySelector('.go');g.textContent=on?'Menyimpan…':'Masukkan ke Kain Reject'}

  /* ---------- halaman (Stok Bahan Baku) ---------- */
  var V={d:null,e:'',t:0,p:null};
  async function muat(){if(V.p)return V.p;V.p=raw({op:'kc_list'}).then(function(r){V.d=r;V.e=''},function(e){V.e=e.message}).then(function(){V.t=Date.now();V.p=null;if(KCACAT.gambar)KCACAT.gambar()});return V.p}
  function view(ws,dot){style();if(!V.p&&Date.now()-V.t>30000)muat();
    if(!V.d)return V.e?'<p class="xm" style="color:var(--red)">'+es(V.e)+'</p><p style="text-align:center"><button type="button" onclick="KCACAT.muat()">Coba lagi</button></p>':'<div class="kcc-sp"></div><p class="xm">Memuat kain reject…</p>';
    var S=V.d.saldo.filter(function(x){return x.ws===ws&&x.kg>0}).sort(function(a,b){return b.kg-a.kg}),R=V.d.rows.filter(function(x){return x.ws===ws}).sort(function(a,b){return a.tgl<b.tgl?1:-1}),n=new Date(),h='',
      bl=R.filter(function(x){var t=new Date(x.tgl);return t.getMonth()===n.getMonth()&&t.getFullYear()===n.getFullYear()}),sum=function(L,j){return L.reduce(function(a,x){return x.jenis===j?a+Math.abs(x.kg):a},0)},G={};
    S.forEach(function(x){var k=x.kain.toLowerCase();(G[k]=G[k]||{n:x.kain,l:[]}).l.push(x)});
    if(V.e)h+='<p style="color:var(--red);margin:0 0 10px">'+es(V.e)+' Menampilkan data terakhir.</p>';
    h+='<div class="x3"><div>Terkumpul<b>'+n1(total(ws))+'<small>kg</small></b></div><div>Reject bulan ini<b>'+n1(sum(bl,'masuk'))+'<small>kg</small></b></div><div>Dipakai bulan ini<b>'+n1(sum(bl,'ambil'))+'<small>kg</small></b></div></div>';
    h+=Object.keys(G).map(function(k){var g=G[k];return'<section class="xy"><div class="xh"><h3>'+es(g.n)+'</h3><small class="r"><b>'+n1(g.l.reduce(function(a,x){return a+x.kg},0))+' kg</b></small></div><div class="xl f">'+g.l.map(function(x){var c=dot?dot(x.warna):'#888';return'<button type="button" class="xt" data-k="'+es(x.kain)+'" data-w="'+es(x.warna)+'" onclick="KCACAT.ambil(this.dataset.k,this.dataset.w)">'+(c==='#777777'?'':'<i class="xo" style="--w:'+es(c)+'"></i>')+'<span class="xn"><span>'+es(x.warna)+'</span><small>'+(V.d.hak.catat?'Ambil ›':'terkumpul')+'</small></span><span class="xa">'+n1(x.kg)+'<i>kg</i></span></button>'}).join('')+'</div></section>'}).join('')||'<p class="xm">Belum ada kain reject yang terkumpul di workshop ini.</p>';
    h+='<section class="xy"><div class="xh"><h3>Riwayat reject</h3></div>'+(R.length?'<div class="xe">'+R.slice(0,100).map(function(x){var m=x.jenis==='masuk',t=new Date(x.tgl);return'<div><span class="w">'+t.toLocaleDateString('id-ID',{day:'numeric',month:'short'})+'</span><div class="x">'+es(x.kain+' '+x.warna)+'<small class="s">'+(m?es(x.alasan)+' · '+(x.sumber==='roll'?'sisa roll':'saat Cutting')+(x.pcs?' · '+n1(x.pcs)+' pcs gagal':'')+(x.produk?' · '+es(x.produk):''):'Diambil')+(x.ket?' · '+es(x.ket):'')+'</small><small>'+t.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})+' · '+es(x.oleh)+'</small></div><span class="o">'+t.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})+' · '+es(x.oleh)+'</span>'+(x.foto?'<button type="button" class="b" title="Lihat foto" aria-label="Lihat foto" onclick="KCACAT.foto(\''+es(x.id)+'\')"><span class="ms" aria-hidden="true">image</span></button>':'<span class="b"></span>')+(V.d.hak.hapus?'<button type="button" class="b" title="Hapus catatan" aria-label="Hapus catatan" onclick="KCACAT.hapus(\''+es(x.id)+'\')"><span class="ms" aria-hidden="true">delete</span></button>':'')+'<span class="q '+(m?'aman':'habis')+'">'+(m?'+':'−')+n1(Math.abs(x.kg))+'<small>kg</small></span></div>'}).join('')+'</div>':'<p class="xm">Belum ada catatan.</p>')+'</section>';
    return h}
  /* kg terkumpul di satu workshop, tampil di tombol Reject menu Kain (data diambil sekali bila belum ada) */
  function total(ws){if(!V.d&&!V.p&&!V.t)muat();return V.d?V.d.saldo.reduce(function(a,x){return x.ws===ws&&x.kg>0?a+x.kg:a},0):0}
  function ambil(kain,warna){var ws=KCACAT.ws(),x=V.d.saldo.filter(function(s){return s.ws===ws&&s.kain===kain&&s.warna===warna})[0];if(!x)return;if(!V.d.hak.catat)return KCACAT.toast('Akun Anda hanya bisa melihat.');var k=id();
    var d=pop(head('Ambil kain reject',es(kain+' '+warna)+' · tersedia '+n1(x.kg)+' kg')+'<label class="l" for="kcc-aq">Berat diambil (kg)</label><div class="kcc-f"><input id="kcc-aq" inputmode="decimal" autocomplete="off" placeholder="mis. 0,5"><button type="button" id="kcc-as">Semua</button></div><label class="l" for="kcc-at">Untuk</label><input id="kcc-at" maxlength="150" value="Strip leher"><p class="er" role="alert"></p><div class="ft"><button type="button" data-x>Batal</button><button type="button" class="go">Ambil</button></div>');
    d.querySelector('#kcc-as').onclick=function(){d.querySelector('#kcc-aq').value=String(x.kg).replace('.',',')};
    d.querySelector('.go').onclick=async function(){var e=d.querySelector('.er'),kg=Math.round(num(d.querySelector('#kcc-aq').value)*1000)/1000;e.textContent='';if(!(kg>0))return e.textContent='Isi berat yang diambil.';if(kg>x.kg)return e.textContent='Hanya tersedia '+n1(x.kg)+' kg.';
      tunggu(d,true);try{await raw({op:'kc_ambil',id:k,ws:ws,kain:kain,warna:warna,kg:kg,ket:d.querySelector('#kcc-at').value.trim()});d.sibuk=false;d.remove();KCACAT.toast('✓ '+n1(kg)+' kg '+kain+' '+warna+' diambil');muat()}catch(x2){tunggu(d,false);e.textContent=x2.message}}}
  async function foto(i){var d=pop(head('Foto kain reject')+'<div class="kcc-sp"></div>');try{var r=await raw({op:'kc_foto',id:i});if(!/^data:image\//.test(r.foto))throw new Error('Foto tidak ada.');d.querySelector('.kcc-sp').outerHTML='<img class="big" alt="Foto kain reject" src="'+es(r.foto)+'">'}catch(e){d.querySelector('.kcc-sp').outerHTML='<p class="er">'+es(e.message)+'</p>'}}
  function hapus(i){var x=V.d.rows.filter(function(r){return r.id===i})[0];if(!x)return;var d=pop(head('Hapus catatan?',es(x.kain+' '+x.warna)+' · '+n1(Math.abs(x.kg))+' kg')+(x.sumber==='roll'?'<p>Stok kain yang sudah dikurangi <b>tidak kembali otomatis</b>. Betulkan lewat Opname di Stok kain bila perlu.</p>':'')+(x.pcs?'<p>Reject '+n1(x.pcs)+' pcs di Cutting juga tidak berubah.</p>':'')+'<p class="er" role="alert"></p><div class="ft"><button type="button" data-x>Batal</button><button type="button" class="go">Ya, hapus</button></div>');
    d.querySelector('.go').onclick=async function(){tunggu(d,true,'Menghapus…');try{await raw({op:'kc_hapus',id:i});d.sibuk=false;d.remove();KCACAT.toast('✓ Catatan dihapus');muat()}catch(e){tunggu(d,false);d.querySelector('.er').textContent=e.message}}}
  window.KCACAT={api:'',auth:function(){return{}},toast:function(){},ws:function(){return'1'},gambar:null,form:form,view:view,total:total,muat:muat,ambil:ambil,foto:foto,hapus:hapus};
})();
