/* ======================= BAYAR MAKLOON (v17) =======================
 * File ini MENGGANTIKAN seluruh blok Bayar Makloon lama (v15/v16) di Code.gs.
 * Buku makloon dicatat saat barang bergerak di menu Produksi:
 *   kirim  = dikirim ke makloon           terima = diterima kembali (dibayar)
 *   reject = reject dari makloon (tidak dibayar)  tarik = ditarik tanpa dikerjakan
 * Uang (tarif, bayar, kasbon) khusus Owner, lewat jobAdvance id '__mk__'.
 * v17:
 *  - load tanpa kunci (tidak menahan menu lain) + cache 5 menit, dibersihkan tiap ada perubahan
 *  - ambil bahan dipotong per baris saat bayar; kalau bahan > upah, sisanya otomatis jadi kasbon
 *  - staf cutting boleh mencatat ambil bahan (harga diambil dari Master bahan, bukan dari layar)
 *  - kegagalan mencatat dari Produksi disimpan di log dan tampil di menu Bayar Makloon
 * v18b (15 Des 2026):
 *  - kolom baru 'mj' di Makloon Catatan (dibuat otomatis): jenis pilihan per baris '<idJenis>:<a|d>'
 *  - aksi 'baris' (Owner): atur jenis / harga khusus baris tagihan yang berasal dari Produksi
 */
const MK_SH_ = {
  cat: ['Makloon Catatan', ['id', 'date', 'jenis', 'mk', 'no', 'jid', 'vid', 'name', 'q', 'by', 'note', 'src', 'hrg', 'alasan', 'st', 'at', 'mj']],
  byr: ['Makloon Bayar', ['id', 'date', 'mk', 'no', 'data', 'st', 'by']],
  ksb: ['Makloon Kasbon', ['id', 'date', 'mk', 'jml', 'ket', 'by', 'st']],
  tf: ['Makloon Tarif', ['id', 'date', 'data', 'by']],
  set: ['Makloon Atur', ['id', 'data']],
  bhn: ['Makloon Bahan', ['id', 'date', 'mk', 'bid', 'nama', 'sat', 'q', 'hrg', 'jml', 'ket', 'by', 'st']]
};
const MK_CACHE_ = 'mk_load_v18b';
function mkSh_(k) {
  const d = MK_SH_[k], s = ss_();
  let sh = s.getSheetByName(d[0]);
  if (!sh) {
    sh = s.insertSheet(d[0]);
    sh.getRange(1, 1, 1, d[1].length).setValues([d[1]]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), d[1].length).setNumberFormat('@'); /* semua teks: tanggal tidak diubah Sheets */
  }
  const h = d[1], lc = Math.max(1, sh.getLastColumn());
  if (lc < h.length) { sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold'); sh.getRange(1, lc + 1, sh.getMaxRows(), h.length - lc).setNumberFormat('@'); }
  return sh;
}
function mkRows_(k) {
  const sh = mkSh_(k), lr = sh.getLastRow(), h = MK_SH_[k][1];
  if (lr < 2) return [];
  return sh.getRange(2, 1, lr - 1, h.length).getValues().filter(function (r) { return r[0] !== ''; }).map(function (r) {
    const o = {};
    h.forEach(function (c, i) { let v = r[i]; if (v instanceof Date) v = v.toISOString(); o[c] = v; });
    o.id = String(o.id);
    return o;
  });
}
function mkBust_() { try { const c = CacheService.getScriptCache(), n = +(c.get(MK_CACHE_ + '_n') || 0); const ks = [MK_CACHE_ + '_n']; for (let i = 0; i < n; i++) ks.push(MK_CACHE_ + '_' + i); c.removeAll(ks); } catch (e) { } }
function mkAdd_(k, list) {
  if (!list.length) return;
  const sh = mkSh_(k), h = MK_SH_[k][1];
  sh.getRange(sh.getLastRow() + 1, 1, list.length, h.length).setValues(list.map(function (o) {
    return h.map(function (c) { const v = o[c]; return v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : v; });
  }));
  mkBust_();
}
function mkUpd_(k, id, patch) {
  const sh = mkSh_(k), h = MK_SH_[k][1], lr = sh.getLastRow();
  if (lr < 2) return false;
  const ids = sh.getRange(2, 1, lr - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) !== String(id)) continue;
    const row = sh.getRange(i + 2, 1, 1, h.length), v = row.getValues()[0];
    Object.keys(patch).forEach(function (c) { const j = h.indexOf(c); if (j < 0) return; const x = patch[c]; v[j] = x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : x; });
    row.setValues([v]); /* satu kali tulis per baris (dulu per sel) */
    mkBust_();
    return true;
  }
  return false;
}
const mkIs_ = function (l) { return String(l || '').indexOf('mk:') === 0; };
/** catat gerak barang makloon; dipanggil dari kirim / terima / kembalikan / hapus pesanan di Produksi */
function mkCatat_(jenis, mk, j, list, who, note, now) {
  if (!mkIs_(mk) || !list || !list.length) return;
  const base = Date.now() * 1000;
  try {
    mkAdd_('cat', list.filter(function (it) { return (+it.qty || 0) > 0; }).map(function (it, k) {
      return {id: String(base + k) + jenis.charAt(0), date: now, jenis: jenis, mk: String(mk), no: String(j.no || ''), jid: String(j.id || ''),
        vid: String(it.vid), name: String(it.name || ''), q: +it.qty || 0, by: String(who || ''), note: String(note || '').slice(0, 200)};
    }));
  } catch (e) {
    /* catatan makloon tidak boleh menggagalkan alur produksi — tapi kegagalannya disimpan supaya Owner tahu */
    try {
      const P = PropertiesService.getScriptProperties(), L = mkJ_(P.getProperty('MK_ERR'), []);
      L.push({at: now, jenis: jenis, mk: String(mk), no: String(j.no || ''), q: list.reduce(function (s, it) { return s + (+it.qty || 0); }, 0),
        items: list.map(function (it) { return String(it.name || it.vid) + ' ×' + (+it.qty || 0); }).join(', ').slice(0, 300), by: String(who || ''), err: String(e && e.message || e).slice(0, 200)});
      P.setProperty('MK_ERR', JSON.stringify(L.slice(-30)));
    } catch (e2) { }
  }
}
function mkJ_(v, d) { if (v && typeof v === 'object') return v; try { return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function mkDaftar_() {
  const cfg = rows_('jobs').filter(function (r) { return String(r.id) === 'pcfg'; })[0] || {};
  let m = mkJ_(cfg.mak, null);
  if (!Array.isArray(m)) m = ['Sri Ngaglik', 'Bu Tanti', 'Mbak Lia'].map(function (n) {
    return {id: 'mk:' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30), name: n};
  });
  return m.filter(function (x) { return x && x.name; });
}
/** sekali jalan: barang yang SEDANG di makloon saat fitur ini dipasang dicatat sebagai "kirim" */
function mkMigrasi_() {
  const P = PropertiesService.getScriptProperties();
  if (P.getProperty('MK_MIG')) return;
  const add = [];
  rows_('jobs').forEach(function (j) {
    if (!mkIs_(j.loc) || j.stage === 'selesai' || j.stage === 'batal' || String(j.id) === 'pcfg') return;
    const h = arr_(j.hist).filter(function (x) { return x.kind === 'kirim' && String(x.note || '').indexOf(' ke ' + j.loc) >= 0; });
    const dt = h.length ? h[h.length - 1].date : j.date;
    arr_(j.items).forEach(function (it) {
      if ((+it.qty || 0) > 0) add.push({id: String(Date.now() * 1000 + add.length) + 'm', date: dt, jenis: 'kirim', mk: j.loc, no: String(j.no || ''), jid: String(j.id),
        vid: String(it.vid), name: String(it.name || ''), q: +it.qty || 0, by: 'migrasi', note: 'Sudah di makloon saat menu Bayar Makloon dipasang'});
    });
  });
  mkAdd_('cat', add);
  P.setProperty('MK_MIG', new Date().toISOString());
}
function mkOwner_(u) { try { ownerOnly_(u); return true; } catch (e) { return false; } }
function mkCut_(u) { if (mkOwner_(u) || isAdm_(u)) return true; try { need_(u, 'prod_cutting'); return true; } catch (e) { return false; } }
/* master bahan ada di Makloon Atur → data.bahan {p: profit default %, L: [{id,n,sat,beli,pr,ar}]} */
function mkSet_() { const s = mkRows_('set').filter(function (r) { return r.id === 'main'; })[0]; return s ? mkJ_(s.data, {}) : {}; }
function mkBahanHarga_(x, p) { const pr = x.pr !== '' && x.pr != null ? +x.pr : +p, beli = +x.beli || 0; return beli ? Math.ceil(beli * (1 + (pr || 0) / 100) / 500) * 500 : 0; }
/* id bahan yang sudah terpotong di pembayaran (yang tidak dibatalkan) */
function mkBhnLunas_(byr) { const o = {}; byr.forEach(function (b) { if (b.st === 'batal') return; (mkJ_(b.data, {}).bhn || []).forEach(function (x) { o[x.id] = b.no; }); }); return o; }

/* simpan hasil load di cache (dipecah per 90 ribu karakter, batas cache 100 KB per kunci) */
function mkCacheGet_() { try { const c = CacheService.getScriptCache(), n = +(c.get(MK_CACHE_ + '_n') || 0); if (!n) return null; const ks = []; for (let i = 0; i < n; i++) ks.push(MK_CACHE_ + '_' + i); const g = c.getAll(ks); let s = ''; for (let i = 0; i < n; i++) { if (g[ks[i]] == null) return null; s += g[ks[i]]; } return JSON.parse(s); } catch (e) { return null; } }
function mkCachePut_(o) { try { const s = JSON.stringify(o), c = CacheService.getScriptCache(), put = {}; let n = 0; for (let i = 0; i < s.length; i += 90000) put[MK_CACHE_ + '_' + (n++)] = s.slice(i, i + 90000); if (n > 9) return; put[MK_CACHE_ + '_n'] = String(n); c.putAll(put, 300); } catch (e) { } }

function mkLoad_() {
  let d = mkCacheGet_();
  if (!d) {
    mkMigrasi_();
    const pr = {}, vr = {}, cat = mkRows_('cat').filter(function (r) { return r.st !== 'hapus'; }).map(function (r) { r.vid = String(r.vid); r.q = +r.q || 0; return r; });
    const need = {};
    cat.forEach(function (r) { need[r.vid] = 1; });
    rows_('products').forEach(function (p) { pr[String(p.id)] = p; });
    rows_('variants').forEach(function (v) { if (need[String(v.id)]) vr[String(v.id)] = [String(v.pid), String(v.size || ''), String(v.color || '')]; }); /* hanya varian yang pernah ke makloon */
    d = {mk: mkDaftar_(), cat: cat,
      byr: mkRows_('byr').map(function (r) { r.data = mkJ_(r.data, {}); return r; }),
      ksb: mkRows_('ksb').filter(function (r) { return r.st !== 'hapus'; }).map(function (r) { r.jml = +r.jml || 0; return r; }),
      tf: mkRows_('tf').map(function (r) { return {id: r.id, date: r.date, by: r.by, t: mkJ_(r.data, {})}; }),
      bhn: mkRows_('bhn').filter(function (r) { return r.st !== 'hapus'; }).map(function (r) { r.q = +r.q || 0; r.hrg = +r.hrg || 0; r.jml = +r.jml || 0; return r; }),
      set: mkSet_(), prod: Object.keys(pr).map(function (k) { return [k, String(pr[k].name || ''), String(pr[k].cat || '')]; }), vr: vr};
    mkCachePut_(d);
  }
  d.now = new Date().toISOString();
  d.err = mkJ_(PropertiesService.getScriptProperties().getProperty('MK_ERR'), []);
  return d;
}
/* tampilan staf cutting: daftar makloon, bahan aktif (tanpa harga beli), catatan bahan 45 hari terakhir tanpa nilai uang */
function mkLoadStaf_(u) {
  const set = mkSet_(), B = (set.bahan && Array.isArray(set.bahan.L)) ? set.bahan.L : [], lunas = mkBhnLunas_(mkRows_('byr'));
  const batas = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10);
  return {staf: 1, me: u.name, mk: mkDaftar_(), bahan: B.filter(function (x) { return !x.ar; }).map(function (x) { return {id: x.id, n: x.n, sat: x.sat}; }),
    bhn: mkRows_('bhn').filter(function (r) { return r.st !== 'hapus' && String(r.date).slice(0, 10) >= batas; })
      .map(function (r) { return {id: r.id, date: r.date, mk: r.mk, nama: r.nama, sat: r.sat, q: +r.q || 0, ket: r.ket, by: r.by, lunas: lunas[r.id] ? 1 : 0}; }),
    now: new Date().toISOString()};
}

function mkApi_(ex, u) {
  const act = String(ex.act || 'load'), now = new Date().toISOString();
  /* --- akses staf cutting: hanya catat / hapus ambil bahan --- */
  if (!mkOwner_(u)) {
    if (!mkCut_(u)) ownerOnly_(u); /* lempar pesan akses ditolak bawaan */
    if (act === 'load' || act === 'loadStaf') return mkLoadStaf_(u);
    if (act !== 'bahan' && act !== 'bahanHapus') throw new Error('Menu ini khusus akun Owner.');
  }
  if (act === 'load') return mkLoad_(); /* baca tanpa kunci: menu lain tidak ikut menunggu */
  if (act === 'loadStaf') return mkLoadStaf_(u);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (act === 'tarif') {
      const t = ex.t || {}, s = JSON.stringify(t);
      if (s.length > 45000) throw new Error('Data tarif terlalu besar.');
      const row = {id: newId_(), date: now, data: t, by: u.name};
      mkAdd_('tf', [row]);
      return {id: row.id, date: now, by: u.name, t: t};
    }
    if (act === 'atur') {
      const s = ex.set || {};
      if (!mkUpd_('set', 'main', {data: s})) mkAdd_('set', [{id: 'main', data: s}]);
      return {set: s};
    }
    if (act === 'errHapus') { PropertiesService.getScriptProperties().deleteProperty('MK_ERR'); return {ok: 1}; }
    if (act === 'kasbon') {
      const jml = Math.round(+ex.jml || 0);
      if (!mkIs_(ex.mk)) throw new Error('Pilih makloon.');
      if (!(jml > 0)) throw new Error('Isi jumlah kasbon.');
      const row = {id: newId_(), date: String(ex.tgl || now).slice(0, 10), mk: String(ex.mk), jml: jml, ket: String(ex.ket || '').slice(0, 120), by: u.name, st: ''};
      mkAdd_('ksb', [row]);
      return row;
    }
    if (act === 'kasbonHapus') {
      if (!mkUpd_('ksb', String(ex.id), {st: 'hapus'})) throw new Error('Kasbon tidak ditemukan.');
      return {ok: 1};
    }
    if (act === 'bahan') {
      const mk = String(ex.mk || ''), q = Math.round((+ex.q || 0) * 100) / 100, set = mkSet_(), B = set.bahan || {};
      const x = (Array.isArray(B.L) ? B.L : []).filter(function (y) { return y.id === String(ex.bid || ''); })[0];
      if (!mkIs_(mk)) throw new Error('Pilih makloon.');
      if (!x || x.ar) throw new Error('Bahan tidak ada di Master bahan.');
      if (!(q > 0)) throw new Error('Isi jumlah bahan.');
      let hrg = mkBahanHarga_(x, B.p != null ? B.p : 10);
      if (mkOwner_(u) && +ex.hrg > 0) hrg = Math.round(+ex.hrg); /* harga khusus hanya oleh Owner */
      if (!(hrg > 0)) throw new Error('Harga bahan ' + x.n + ' belum diisi di Master bahan. Hubungi Owner.');
      const tgl = /^\d{4}-\d{2}-\d{2}$/.test(String(ex.tgl || '')) ? String(ex.tgl) : Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
      const row = {id: newId_() + 'b', date: tgl + 'T05:00:00.000Z', mk: mk, bid: x.id, nama: x.n, sat: x.sat, q: q, hrg: hrg, jml: Math.round(q * hrg), ket: String(ex.ket || '').slice(0, 160), by: u.name, st: ''};
      mkAdd_('bhn', [row]);
      return row;
    }
    if (act === 'bahanHapus') {
      const r = mkRows_('bhn').filter(function (y) { return y.id === String(ex.id) && y.st !== 'hapus'; })[0];
      if (!r) throw new Error('Catatan bahan tidak ditemukan.');
      const lunas = mkBhnLunas_(mkRows_('byr'));
      if (lunas[r.id]) throw new Error('Bahan ini sudah dipotong di nota ' + lunas[r.id] + '. Batalkan pembayarannya dulu.');
      if (!mkOwner_(u) && (r.by !== u.name || String(r.date).slice(0, 10) < Utilities.formatDate(new Date(Date.now() - 864e5), 'Asia/Jakarta', 'yyyy-MM-dd')))
        throw new Error('Staf hanya bisa menghapus catatan sendiri, paling lama sehari setelah dicatat.');
      mkUpd_('bhn', r.id, {st: 'hapus'});
      return {ok: 1};
    }
    if (act === 'bayar') {
      const mk = String(ex.mk || ''), baris = Array.isArray(ex.baris) ? ex.baris : [], bIds = Array.isArray(ex.bhn) ? ex.bhn.map(String) : [];
      if (!mkIs_(mk)) throw new Error('Pilih makloon.');
      if (!baris.length && !bIds.length) throw new Error('Pilih baris yang dibayar.');
      const cat = {}, lunas = {};
      mkRows_('cat').forEach(function (r) { cat[r.id] = r; });
      const byr = mkRows_('byr'), bL = mkBhnLunas_(byr);
      byr.forEach(function (b) { if (b.st === 'batal') return; (mkJ_(b.data, {}).baris || []).forEach(function (x) { lunas[x.rid] = b.no; }); });
      let sub = 0;
      const B = baris.map(function (x) {
        const r = cat[String(x.rid)];
        if (!r || r.jenis !== 'terima' || r.mk !== mk || r.st === 'hapus') throw new Error('Baris tagihan tidak cocok. Muat ulang halaman.');
        if (lunas[r.id]) throw new Error('Sebagian baris sudah dibayar di nota ' + lunas[r.id] + '. Muat ulang halaman.');
        const tarif = Math.max(0, Math.round(+x.tarif || 0)), q = +r.q || 0;
        if (!tarif) throw new Error('Ada baris tanpa tarif: ' + r.name);
        sub += q * tarif;
        return {rid: r.id, date: r.date, no: r.no, vid: r.vid, name: r.name, q: q, tarif: tarif, jml: q * tarif};
      });
      /* ambil bahan: dipotong penuh per baris yang dicentang */
      const bh = {};
      mkRows_('bhn').forEach(function (r) { bh[r.id] = r; });
      let bTot = 0;
      const BH = bIds.map(function (id) {
        const r = bh[id];
        if (!r || r.mk !== mk || r.st === 'hapus') throw new Error('Catatan ambil bahan tidak cocok. Muat ulang halaman.');
        if (bL[id]) throw new Error('Ambil bahan ' + r.nama + ' sudah dipotong di nota ' + bL[id] + '. Muat ulang halaman.');
        bTot += +r.jml || 0;
        return {id: r.id, date: r.date, nama: r.nama, sat: r.sat, q: +r.q || 0, hrg: +r.hrg || 0, jml: +r.jml || 0};
      });
      const bahan = Math.min(bTot, sub), lebih = bTot - bahan; /* bahan melebihi upah → sisanya jadi kasbon */
      let ksb = Math.max(0, Math.round(+ex.kasbon || 0));
      if (lebih > 0) ksb = 0;
      if (ksb > sub - bahan) throw new Error('Potongan kasbon melebihi sisa upah setelah potong bahan.');
      if (ksb) {
        let sisa = 0;
        mkRows_('ksb').forEach(function (k) { if (k.mk === mk && k.st !== 'hapus') sisa += +k.jml || 0; });
        byr.forEach(function (b) { if (b.mk === mk && b.st !== 'batal') sisa -= +(mkJ_(b.data, {}).kasbon || 0); });
        if (ksb > sisa) throw new Error('Potongan kasbon melebihi sisa kasbon (' + sisa + ').');
      }
      const no = 'B-' + ('000' + (byr.length + 1)).slice(-4), tgl = String(ex.tgl || now).slice(0, 10);
      const data = {baris: B, sub: sub, bhn: BH, bahanTot: bTot, bahan: bahan, kasbon: ksb, total: sub - bahan - ksb, tgl: tgl, cara: String(ex.cara || '').slice(0, 60),
        catatan: String(ex.catatan || '').slice(0, 200), dari: String(ex.dari || ''), sampai: String(ex.sampai || '')};
      if (lebih > 0) {
        const k = {id: newId_() + 'k', date: tgl, mk: mk, jml: lebih, ket: 'Sisa ambil bahan (nota ' + no + ')', by: u.name, st: ''};
        mkAdd_('ksb', [k]);
        data.bhnKs = lebih; data.ksbAuto = k.id;
      }
      const row = {id: newId_(), date: now, mk: mk, no: no, data: data, st: '', by: u.name};
      mkAdd_('byr', [row]);
      return row;
    }
    if (act === 'batalBayar') {
      const why = String(ex.alasan || '').trim();
      if (!why) throw new Error('Tulis alasan pembatalan.');
      const b = mkRows_('byr').filter(function (r) { return r.id === String(ex.id); })[0];
      if (!b) throw new Error('Pembayaran tidak ditemukan.');
      const d = mkJ_(b.data, {});
      d.batal = {at: now, by: u.name, alasan: why.slice(0, 160)};
      if (d.ksbAuto) mkUpd_('ksb', d.ksbAuto, {st: 'hapus'}); /* kasbon dari sisa bahan ikut batal */
      mkUpd_('byr', b.id, {st: 'batal', data: d});
      return {ok: 1};
    }
    if (act === 'setor') return mkSetor_(ex, u, now);
    if (act === 'manual' || act === 'manualHapus') return mkManual_(act, ex, u, now);
    if (act === 'baris') return mkBaris_(ex, u, now);
    throw new Error('Aksi makloon tidak dikenal.');
  } finally { lock.releaseLock(); }
}

/** setoran beberapa produk sekaligus (Owner): items [{vid:'J:<jenis>:<a|d>', name, q, rj}] */
function mkSetor_(ex, u, now) {
  const mk = String(ex.mk || ''), tgl = String(ex.tgl || '').slice(0, 10), items = Array.isArray(ex.items) ? ex.items : [];
  if (!mkIs_(mk)) throw new Error('Pilih makloon.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) throw new Error('Isi tanggal setor.');
  if (!items.length) throw new Error('Centang minimal satu produk.');
  const no = String(ex.no || '').trim().slice(0, 60) || 'Setoran', note = String(ex.note || '').slice(0, 200), date = tgl + 'T05:00:00.000Z', add = [];
  items.forEach(function (it, k) {
    const vid = String(it.vid || ''), q = Math.max(0, Math.floor(+it.q || 0)), rj = Math.max(0, Math.floor(+it.rj || 0)), name = String(it.name || '').slice(0, 80);
    if (!/^J:[\w-]+:[ad]$/.test(vid)) throw new Error('Produk setoran tidak dikenal: ' + name);
    if (!(q > 0) && !(rj > 0)) throw new Error('Isi jumlah untuk ' + name);
    const id = newId_() + k + 'n', base = {date: date, mk: mk, no: no, vid: vid, name: name, by: u.name, note: note, src: 'manual', at: now, hrg: '', alasan: '', st: ''};
    add.push(Object.assign({id: id, jenis: 'terima', jid: '', q: q}, base));
    if (rj > 0) add.push(Object.assign({id: newId_() + k + 'r', jenis: 'reject', jid: id, q: rj}, base));
  });
  mkAdd_('cat', add);
  return {n: items.length};
}

/** setoran manual satu baris (Owner): hanya untuk pembayaran — tidak menyentuh stok maupun tahap Produksi. */
function mkManual_(act, ex, u, now) {
  const rows = mkRows_('cat'), lunas = {};
  mkRows_('byr').forEach(function (b) { if (b.st === 'batal') return; (mkJ_(b.data, {}).baris || []).forEach(function (x) { lunas[x.rid] = b.no; }); });
  const old = ex.id ? rows.filter(function (r) { return r.id === String(ex.id) && r.src === 'manual'; })[0] : null;
  if (ex.id && !old) throw new Error('Setoran manual tidak ditemukan.');
  if (old && lunas[old.id]) throw new Error('Setoran ini sudah dibayar di nota ' + lunas[old.id] + '. Batalkan pembayarannya dulu.');
  const oldRj = old ? rows.filter(function (r) { return r.jenis === 'reject' && r.src === 'manual' && r.jid === old.id && r.st !== 'hapus'; }) : [];
  if (act === 'manualHapus') {
    if (!old) throw new Error('Setoran manual tidak ditemukan.');
    mkUpd_('cat', old.id, {st: 'hapus', at: now});
    oldRj.forEach(function (r) { mkUpd_('cat', r.id, {st: 'hapus', at: now}); });
    return {ok: 1};
  }
  const mk = String(ex.mk || ''), tgl = String(ex.tgl || '').slice(0, 10), vid = String(ex.vid || ''), q = Math.floor(+ex.q || 0), rj = Math.max(0, Math.floor(+ex.rj || 0));
  if (!mkIs_(mk)) throw new Error('Pilih makloon.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) throw new Error('Isi tanggal setor.');
  if (!/^J:[\w-]+:[ad]$/.test(vid)) throw new Error('Pilih jenis barang dan ukuran.');
  if (!(q > 0) && !(rj > 0)) throw new Error('Isi jumlah diterima atau reject.');
  const no = String(ex.no || '').trim().slice(0, 60);
  if (!no) throw new Error('Isi no. order / keterangan.');
  const hrg = Math.max(0, Math.round(+ex.hrg || 0)), alasan = String(ex.alasan || '').trim().slice(0, 160);
  if (hrg && !alasan) throw new Error('Tulis alasan harga berbeda dari Master harga.');
  const date = tgl + 'T05:00:00.000Z', name = String(ex.name || '').slice(0, 80), note = String(ex.note || '').slice(0, 200);
  const base = {date: date, mk: mk, no: no, vid: vid, name: name, by: u.name, note: note, src: 'manual', at: now};
  let id;
  if (old) {
    id = old.id;
    mkUpd_('cat', id, {date: date, mk: mk, no: no, vid: vid, name: name, q: q, note: note, hrg: hrg || '', alasan: hrg ? alasan : '', at: now, by: u.name});
    oldRj.forEach(function (r) { mkUpd_('cat', r.id, {st: 'hapus', at: now}); });
  } else {
    id = newId_() + 'n';
    mkAdd_('cat', [Object.assign({id: id, jenis: 'terima', jid: '', q: q, hrg: hrg || '', alasan: hrg ? alasan : '', st: ''}, base)]);
  }
  if (rj > 0) mkAdd_('cat', [Object.assign({id: newId_() + 'r', jenis: 'reject', jid: id, q: rj, hrg: '', alasan: '', st: ''}, base)]);
  return {id: id};
}

/** atur jenis / harga khusus satu baris tagihan dari Produksi (Owner). Jumlah & tanggal tidak diubah. Kosongkan mj+hrg = kembali otomatis. */
function mkBaris_(ex, u, now) {
  const id = String(ex.id || ''), mk = String(ex.mk || ''), mj = String(ex.mj || '');
  const r = mkRows_('cat').filter(function (x) { return x.id === id; })[0];
  if (!r || r.jenis !== 'terima' || r.mk !== mk || r.st === 'hapus') throw new Error('Baris tagihan tidak ditemukan. Muat ulang halaman.');
  if (r.src === 'manual') throw new Error('Setoran manual diubah lewat form setoran manual.');
  let paid = '';
  mkRows_('byr').forEach(function (b) { if (b.st === 'batal') return; (mkJ_(b.data, {}).baris || []).forEach(function (x) { if (String(x.rid) === id) paid = b.no; }); });
  if (paid) throw new Error('Baris ini sudah dibayar di nota ' + paid + '.');
  if (mj && !/^[\w-]+:[ad]$/.test(mj)) throw new Error('Jenis tidak dikenal.');
  const hrg = Math.max(0, Math.round(+ex.hrg || 0)), alasan = String(ex.alasan || '').trim().slice(0, 160);
  if (hrg && !alasan) throw new Error('Tulis alasan harga berbeda dari Master harga.');
  mkUpd_('cat', id, {mj: mj, hrg: hrg || '', alasan: hrg ? alasan : '', at: now});
  return {ok: 1};
}
