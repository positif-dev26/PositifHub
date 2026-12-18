/**
 * Server Stok DTF — Positif Clothing  (v1.4 · 18 Des 2026)
 * v1.4: - Staf boleh MENGUSULKAN desain baru (status 'usulan'); tersimpan di Master setelah Owner/Admin ACC.
 *         Desain usulan boleh masuk antrean Perlu Cetak, tapi belum bisa dicatat cetak / opname / reject / dipilih di Peta SKU.
 *         Ditolak → antreannya ikut batal. Panjang di layar memakai cm (disimpan tetap dalam meter).
 *       - Permintaan cetak (antrean Marketplace) diisi dalam SESI per ukuran (minimal 1 sesi, angka bulat);
 *         sesi wajib sudah diisi di Master. pcs dihitung dari sesi Master.
 * v1.3: - MASTER DTF: desain dibuat di Stok DTF (Owner/Admin), bukan lagi otomatis dari Peta SKU.
 *         Peta SKU (menu Retur) memilih nama desain dari Master. Ganti nama di Master ikut mengubah Peta SKU.
 *       - Kategori Kaos: 3 ukuran DTF opsional — S (kaos XS–M anak), XL (L anak ke atas + Junior), Dewasa.
 *         Dewasa tidak aktif → kaos dewasa memotong XL. Ukuran yang dibutuhkan tidak aktif → "Ukuran tidak dikenali".
 *         Kategori Topi: 1 ukuran DTF.
 *       - Sesi cetak per ukuran: panjang (m) → hasil (pcs). Dipakai untuk saran cetak & tombol sesi saat catat cetak.
 *       - Catat cetak: panjang film per ukuran.
 *       - Data v1.2 dipindah otomatis: ukuran tambahan "Dewasa" → Dewasa, ukuran "Topi" → desain topi tersendiri
 *         "<nama> (Topi)", desain kaos yang dijual sebagai topi juga dibuatkan desain topi.
 * v1.2: rincian cetakan & biaya/pcs, antrean manual + custom.  v1.1: pemetaan lewat Peta SKU.
 *
 * Login memakai akun Positif POS (fn 'whoami'). Boleh dibuka: Owner, Admin, atau akun berizin 'app_dtf'.
 * Ambil order marketplace (sinkron): juga Supervisor. Daftar Master (aksi 'master'): semua akun yang login (untuk Peta SKU).
 *
 * Cara pasang ulang: Apps Script spreadsheet "Positif DTF" → ganti seluruh isi dengan file ini → Simpan
 * → Terapkan → Kelola deployment → ikon pensil → Versi: Versi baru → Terapkan. URL /exec tetap sama.
 */
const POS_API = 'https://script.google.com/macros/s/AKfycbwUEqf4lS9mn3Gdyo3vpDmTl3u9gxQzIEIf83dJMeopMDDQpHu_-pcG9puoPFHfMOOBkA/exec';
const TZ = 'Asia/Jakarta';
const VERSI = '1.4';
const RETUR_SS_ID = '1Dm8VUKHoX8GfQqEiGIFji1ETV4otayNZjP7j0-FK0Fs'; // spreadsheet Positif RETUR (sama dengan Retur.gs)
const PETA_TAB = 'Peta SKU';                                         // kolom: SKU, Jenis, ID Produk POS, Nama Desain, ...
const JENIS_DTF = ['Kaos PE', 'Kaos Katun', 'Setelan', 'Topi'];
const SIMPAN_ORDER_HARI = 70;   // baris order lebih lama dari ini dihapus
const SIMPAN_GERAK_HARI = 120;  // riwayat gerak stok lebih lama dari ini dihapus
const UK = ['S', 'XL', 'DW'];   // ukuran DTF: S, XL, Dewasa (topi memakai S)
const KOL = { S: ['stok_s', 'min_s', 'cetak_s', 'uk_s'], XL: ['stok_xl', 'min_xl', 'cetak_xl', 'uk_xl'], DW: ['stok_dw', 'min_dw', 'cetak_dw', 'uk_dw'] };

const TABEL = {
  DTF_DESAIN: ['id', 'nama', 'gambar', 'min_s', 'min_xl', 'cetak_s', 'cetak_xl', 'stok_s', 'stok_xl', 'aktif', 'urut', 'catatan', 'dibuat', 'diubah', 'tipe', 'uk_s', 'uk_xl', 'uk_dw', 'stok_dw', 'min_dw', 'cetak_dw', 'sesi', 'file', 'usul_oleh'],
  DTF_KIRIM:  ['id', 'tgl', 'desain_id', 's', 'xl', 'meter', 'oleh', 'status', 'tgl_terima', 'terima_s', 'terima_xl', 'penerima', 'ket', 'lain', 'terima_lain', 'harga', 'sumber', 'nama_custom', 'antre_id', 'meter_uk'],
  DTF_GERAK:  ['id', 'tgl', 'jenis', 'desain_id', 's', 'xl', 'sisa_s', 'sisa_xl', 'ref', 'ket', 'oleh', 'cek', 'dicek', 'lain', 'sisa_lain'],
  DTF_ORDER:  ['kunci', 'tgl', 'hk', 'toko', 'no', 'nama', 'var', 'qty', 'desain_id', 'ukuran', 'status', 'ket', 'oleh', 'sku'],
  DTF_PRODUK: ['id', 'nama_key', 'nama', 'var_kata', 'desain_id', 'oleh', 'tgl'],
  DTF_SETEL:  ['kunci', 'nilai'],
  DTF_ALIAS:  ['nama_key', 'desain_id', 'oleh', 'tgl'],
  DTF_UKURAN: ['id', 'desain_id', 'nama', 'pakai', 'min', 'cetak', 'stok', 'aktif', 'urut', 'dibuat', 'diubah', 'oleh'], // v1.2 (hanya dibaca untuk pemindahan data)
  DTF_ANTRE:  ['id', 'tgl', 'sumber', 'desain_id', 'nama', 'rincian', 'qty', 'ket', 'oleh', 'status', 'tgl_selesai', 'ref']
};
const SETEL_DEF = { lead: 2, cadangan: 1, hariCetak: 7, hargaMeter: 0 };

function doGet() { return json_({ ok: true, app: 'Stok DTF', versi: VERSI }); }

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents || '{}'); } catch (err) { return json_({ ok: false, error: 'Permintaan tidak valid' }); }
  let me;
  try { me = auth_(req.tok); } catch (err) { return json_({ ok: false, error: String(err.message || err) }); }
  const aksi = req.aksi, p = req.data || {};
  if (aksi === 'master') { // daftar desain ringkas untuk Peta SKU (menu Retur) — semua akun yang login
    try { siapkan_(); return json_({ ok: true, data: masterRingkas_() }); }
    catch (err) { return json_({ ok: false, error: String(err && err.message || err) }); }
  }
  const bolehApp = me.role === 'owner' || me.role === 'admin' || me.perm.indexOf('app_dtf') >= 0;
  const bolehSinkron = bolehApp || me.role === 'supervisor';
  if (aksi === 'sinkron' ? !bolehSinkron : !bolehApp) return json_({ ok: false, error: 'AUTH Akun ini tidak punya akses Stok DTF.' });

  if (aksi === 'ambil') {
    try {
      cekPeta_(me, false);
      const ver = verNow_();
      if (req.ver && req.ver === ver) return json_({ ok: true, sama: true, ver: ver });
      let data = cacheGet_(ver);
      if (!data) { siapkan_(); data = ambil_(); cachePut_(ver, data); }
      return json_({ ok: true, data: data, ver: ver });
    } catch (err) { return json_({ ok: false, error: String(err && err.message || err) }); }
  }
  if (aksi === 'riwayatOrder') {
    try { siapkan_(); return json_({ ok: true, data: riwayatOrder_(p) }); }
    catch (err) { return json_({ ok: false, error: String(err && err.message || err) }); }
  }

  const lock = LockService.getScriptLock();
  try { lock.waitLock(25000); } catch (err) { return json_({ ok: false, error: 'Server sibuk, coba lagi sebentar.' }); }
  try {
    siapkan_();
    const verLama = verNow_();
    let hasil;
    switch (aksi) {
      case 'simpanMaster': hasil = simpanMaster_(p, me); break;
      case 'arsipDesain':  hasil = arsipDesain_(p, me); break;
      case 'tolakMaster':  hasil = tolakMaster_(p, me); break;
      case 'catatCetak':   hasil = catatCetak_(p, me); break;
      case 'batalKirim':   hasil = batalKirim_(p, me); break;
      case 'terima':       hasil = terima_(p, me); break;
      case 'reject':       hasil = reject_(p, me); break;
      case 'opname':       hasil = opname_(p, me); break;
      case 'tambahAntre':  hasil = tambahAntre_(p, me); break;
      case 'batalAntre':   hasil = batalAntre_(p, me); break;
      case 'sinkron':      hasil = sinkron_(p, me); break;
      case 'gabung':       hasil = gabung_(p, me); break;
      case 'abaikan':      hasil = abaikan_(p, me); break;
      case 'segarPeta':    hasil = cekPeta_(me, true); hasil.ubah = true; break;
      case 'setUkuran':    hasil = setUkuran_(p, me); break;
      case 'kembali':      hasil = kembali_(p, me); break;
      case 'dicek':        hasil = dicek_(p, me); break;
      case 'setel':        hasil = setel_(p, me); break;
      default: return json_({ ok: false, error: 'Aksi tidak dikenal: ' + aksi });
    }
    SpreadsheetApp.flush();
    hasil.ok = true;
    if (hasil.ubah === false) { hasil.ver = verLama; } else { hasil.verLama = verLama; hasil.ver = verNaik_(); }
    return json_(hasil);
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally { lock.releaseLock(); }
}

/* ---------- login lewat Positif POS ---------- */
function auth_(tok) {
  if (!tok) throw new Error('AUTH Masuk dulu ke Positif POS.');
  const c = CacheService.getScriptCache(), key = 'au_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(tok)));
  const ada = c.get(key);
  if (ada) return JSON.parse(ada);
  let j;
  try {
    const r = UrlFetchApp.fetch(POS_API, { method: 'post', contentType: 'text/plain;charset=utf-8', payload: JSON.stringify({ fn: 'whoami', tok: tok }), muteHttpExceptions: true, followRedirects: true });
    j = JSON.parse(r.getContentText());
  } catch (err) { throw new Error('Server Positif POS tidak bisa dihubungi untuk cek login. Coba lagi.'); }
  const d = j && j.ok && j.data;
  if (!d || !d.user) throw new Error('AUTH Sesi login berakhir. Masuk lagi ke Positif POS.');
  const me = { u: String(d.user), name: String(d.name || d.user), role: String(d.role || ''), perm: Array.isArray(d.perm) ? d.perm : [] };
  c.put(key, JSON.stringify(me), 600);
  return me;
}
function adm_(me) { return me.role === 'owner' || me.role === 'admin'; }

/* ---------- versi & cache ---------- */
function verNow_() {
  const pr = PropertiesService.getScriptProperties();
  let v = pr.getProperty('DTF_VER');
  if (!v) { v = String(Date.now()); pr.setProperty('DTF_VER', v); }
  return v;
}
function verNaik_() { const v = Date.now() + Math.random().toString(36).slice(2, 6); PropertiesService.getScriptProperties().setProperty('DTF_VER', v); return v; }
function cachePut_(ver, data) {
  try {
    const s = JSON.stringify(data), c = CacheService.getScriptCache(), o = {}, n = Math.ceil(s.length / 90000) || 1;
    if (n > 80) return;
    for (let i = 0; i < n; i++) o['dt_' + ver + '_' + i] = s.substr(i * 90000, 90000);
    o['dt_' + ver + '_n'] = String(n);
    c.putAll(o, 21600);
  } catch (e) { }
}
function cacheGet_(ver) {
  try {
    const c = CacheService.getScriptCache(), n = +c.get('dt_' + ver + '_n');
    if (!n) return null;
    const keys = []; for (let i = 0; i < n; i++) keys.push('dt_' + ver + '_' + i);
    const got = c.getAll(keys); let s = '';
    for (let i = 0; i < n; i++) { if (got[keys[i]] == null) return null; s += got[keys[i]]; }
    return JSON.parse(s);
  } catch (e) { return null; }
}

/* ---------- dasar sheet ---------- */
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sh_(n) { return ss_().getSheetByName(n); }
function siapkan_() {
  const pr = PropertiesService.getScriptProperties();
  if (pr.getProperty('DTF_SIAP') === VERSI && sh_('DTF_ANTRE')) return;
  Object.keys(TABEL).forEach(function (nama) {
    let sh = sh_(nama);
    if (!sh) {
      sh = ss_().insertSheet(nama);
      sh.getRange(1, 1, 1, TABEL[nama].length).setValues([TABEL[nama]]).setFontWeight('bold');
      sh.setFrozenRows(1);
      sh.getRange(1, 1, sh.getMaxRows(), TABEL[nama].length).setNumberFormat('@'); // semua teks: tanggal & no. pesanan tidak diubah Sheets
    } else if (sh.getLastColumn() < TABEL[nama].length) {
      const lc = sh.getLastColumn();
      if (sh.getMaxColumns() < TABEL[nama].length) sh.insertColumnsAfter(sh.getMaxColumns(), TABEL[nama].length - sh.getMaxColumns());
      sh.getRange(1, 1, 1, TABEL[nama].length).setValues([TABEL[nama]]).setFontWeight('bold');
      sh.getRange(1, lc + 1, sh.getMaxRows(), TABEL[nama].length - lc).setNumberFormat('@');
    }
  });
  const d = sh_('Sheet1') || sh_('Lembar1'); if (d && ss_().getSheets().length > 1 && d.getLastRow() === 0) ss_().deleteSheet(d);
  if (pr.getProperty('DTF_MIG13') !== '1') { migrasi13_(); pr.setProperty('DTF_MIG13', '1'); }
  pr.setProperty('DTF_SIAP', VERSI);
}
function baca_(nama) {
  const sh = sh_(nama), n = sh.getLastRow();
  if (n < 2) return [];
  const kol = TABEL[nama], v = sh.getRange(2, 1, n - 1, kol.length).getValues(), out = [];
  for (let i = 0; i < v.length; i++) {
    if (v[i][0] === '' || v[i][0] == null) continue;
    const o = { _r: i + 2 };
    kol.forEach(function (k, j) { let x = v[i][j]; if (x instanceof Date) x = Utilities.formatDate(x, TZ, "yyyy-MM-dd'T'HH:mm:ss"); o[k] = x; });
    out.push(o);
  }
  return out;
}
function baris_(nama, o) { return TABEL[nama].map(function (k) { const x = o[k]; return x === undefined || x === null ? '' : x; }); }
function tambah_(nama, list) {
  if (!list.length) return;
  const sh = sh_(nama), r = sh.getLastRow() + 1;
  sh.getRange(r, 1, list.length, TABEL[nama].length).setNumberFormat('@').setValues(list.map(function (o) { return baris_(nama, o); }));
}
function tulis_(nama, o) { sh_(nama).getRange(o._r, 1, 1, TABEL[nama].length).setValues([baris_(nama, o)]); }
function sel_(nama, r, kolom, nilai) { sh_(nama).getRange(r, TABEL[nama].indexOf(kolom) + 1).setValue(nilai); }
function kini_() { return Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'HH:mm:ss"); }
function hariIni_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function geserHari_(n) { return Utilities.formatDate(new Date(Date.now() + n * 864e5), TZ, 'yyyy-MM-dd'); }
function uid_(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function int_(x) { const n = parseInt(x, 10); return isNaN(n) ? 0 : n; }
function num_(x) { const n = parseFloat(String(x).replace(',', '.')); return isNaN(n) ? 0 : n; }
function oleh_(me) { return me.name || me.u; }
function norm_(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
function jp_(s) { if (!s) return {}; if (typeof s === 'object') return s; try { const o = JSON.parse(s); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function fmtSel_(n) { return n > 0 ? '+' + n : String(n); }
const NMUK_ = { S: 'S', XL: 'XL', DW: 'Dewasa' };
function nmUk_(d, k) { return d && d.tipe === 'topi' && k === 'S' ? 'Topi' : NMUK_[k] || k; }

/* ---------- ukuran per desain (v1.3) ---------- */
/* ukuran aktif: kaos S & XL aktif kecuali ditandai '0'; Dewasa hanya bila '1'. Topi: S saja */
function aktifUk_(d) {
  if (d.tipe === 'topi') return ['S'];
  const a = [];
  if (String(d.uk_s) !== '0') a.push('S');
  if (String(d.uk_xl) !== '0') a.push('XL');
  if (String(d.uk_dw) === '1') a.push('DW');
  return a;
}
function stok_(d, k) { return int_(d[KOL[k][0]]); }
/* rincian {S, XL, DW} dari baris kirim/gerak (kolom s, xl, lain.DW) */
function rinci_(o, pre) { pre = pre || ''; const l = jp_(o[pre + 'lain']); return { S: int_(o[pre + 's']), XL: int_(o[pre + 'xl']), DW: int_(l.DW) }; }
/* rincian dari permintaan: p.r = {S, XL, DW} */
function rIn_(p, d, bolehNonaktif) {
  const r = jp_(p.r), a = d ? aktifUk_(d) : UK, out = { S: 0, XL: 0, DW: 0 };
  UK.forEach(function (k) {
    const n = Math.max(0, int_(r[k])); if (!n) return;
    if (a.indexOf(k) < 0 && !(bolehNonaktif && d && stok_(d, k))) throw new Error('Ukuran DTF ' + nmUk_(d, k) + ' tidak aktif di desain ini.');
    out[k] = n;
  });
  return out;
}
function jml_(r) { return int_(r.S) + int_(r.XL) + int_(r.DW); }
function lainJs_(n) { return int_(n) ? JSON.stringify({ DW: int_(n) }) : ''; }
function teksR_(d, r, tanda) { return UK.filter(function (k) { return int_(r[k]); }).map(function (k) { return nmUk_(d, k) + ' ' + (tanda ? fmtSel_(int_(r[k])) : int_(r[k])); }).join(', '); }

function desain_(id) {
  const L = baca_('DTF_DESAIN');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(id)) return L[i];
  throw new Error('Desain tidak ditemukan.');
}
/* v1.4: desain usulan belum boleh punya gerak stok */
function desainSiap_(id) {
  const d = desain_(id);
  if (d.aktif === 'usulan') throw new Error('Desain "' + d.nama + '" masih usulan. Tunggu ACC Owner/Admin di menu Master.');
  if (d.aktif === 'tolak') throw new Error('Usulan desain "' + d.nama + '" ditolak.');
  return d;
}
/* ubah stok Wonodadi + catat riwayat. r = {S, XL, DW} (perubahan, boleh minus) */
function gerak_(d, jenis, r, me, ref, ket, cek) {
  UK.forEach(function (k) { if (int_(r[k])) { d[KOL[k][0]] = stok_(d, k) + int_(r[k]); sel_('DTF_DESAIN', d._r, KOL[k][0], d[KOL[k][0]]); } });
  const pakaiDw = int_(r.DW) || String(d.uk_dw) === '1' || stok_(d, 'DW');
  tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: jenis, desain_id: d.id, s: int_(r.S), xl: int_(r.XL), sisa_s: stok_(d, 'S'), sisa_xl: stok_(d, 'XL'), ref: ref || '', ket: ket || '', oleh: oleh_(me), cek: cek ? 1 : '', dicek: '', lain: lainJs_(r.DW), sisa_lain: pakaiDw ? JSON.stringify({ DW: stok_(d, 'DW') }) : '' }]);
}

/* ---------- ambil semua (untuk layar) ---------- */
function ambil_() {
  const batas = geserHari_(-35), batas7 = geserHari_(-7);
  const desain = baca_('DTF_DESAIN'), kirim = baca_('DTF_KIRIM'), gerak = baca_('DTF_GERAK'), order = baca_('DTF_ORDER'), antre = baca_('DTF_ANTRE');
  const K = konteks_(petaBaca_(false)), skus = {};
  Object.keys(K.peta).forEach(function (sku) { const p = K.peta[sku]; if (JENIS_DTF.indexOf(p.jenis) < 0 || !p.desain) return; const id = cariDesain_(K, p); if (id) (skus[id] || (skus[id] = [])).push(sku); });
  /* hasil cetak nyata per desain per ukuran (yang punya panjang per ukuran) */
  const hasil = {};
  kirim.forEach(function (k) {
    if (k.status === 'batal' || k.sumber === 'custom' || !k.desain_id) return;
    const h = hasil[k.desain_id] || (hasil[k.desain_id] = { pcs: 0, meter: 0, n: 0, uk: {} }), r = rinci_(k), mu = jp_(k.meter_uk);
    if (num_(k.meter) > 0) { h.pcs += jml_(r); h.meter += num_(k.meter); }
    UK.forEach(function (u) { if (num_(mu[u]) > 0 && int_(r[u])) { const x = h.uk[u] || (h.uk[u] = { pcs: 0, meter: 0 }); x.pcs += int_(r[u]); x.meter += num_(mu[u]); } });
    h.n++;
  });
  const harian = {}; let mulai = '';
  order.forEach(function (o) {
    const t = String(o.tgl).slice(0, 10);
    if (!mulai || t < mulai) mulai = t;
    if (o.status !== 'potong' || t < batas) return;
    const h = harian[o.desain_id] || (harian[o.desain_id] = {}), x = h[t] || (h[t] = {}), uk = o.ukuran || 'S';
    x[uk] = (x[uk] || 0) + int_(o.qty);
  });
  /* info Peta SKU untuk baris order yang belum terbaca (supaya Admin bisa langsung membuat desain di Master) */
  const petaBelum = {};
  order.forEach(function (o) { if (o.status !== 'belum') return; const p = K.peta[skuK_(o.sku)]; if (p) petaBelum[skuK_(o.sku)] = { jenis: p.jenis, desain: p.desain }; });
  const st = {}; baca_('DTF_SETEL').forEach(function (r) { st[r.kunci] = r.nilai; });
  const bersih = function (o) { delete o._r; return o; };
  return {
    desain: desain.map(function (d) { d.hasil = hasil[d.id] || { pcs: 0, meter: 0, n: 0, uk: {} }; d.tipe = d.tipe || 'kaos'; d.skus = skus[d.id] || []; d.ukAktif = aktifUk_(d); d.sesi = jp_(d.sesi); return bersih(d); }),
    antre: antre.filter(function (a) { return a.status === 'antre' || String(a.tgl).slice(0, 10) >= batas; }).map(bersih),
    kirim: kirim.filter(function (k) { return k.status === 'dikirim' || String(k.tgl).slice(0, 10) >= batas; }).map(bersih),
    gerak: gerak.filter(function (g) { return String(g.tgl).slice(0, 10) >= batas || (g.cek && !g.dicek); }).map(bersih),
    belum: order.filter(function (o) { return o.status === 'belum'; }).map(bersih),
    baru: order.filter(function (o) { return (o.status === 'potong' || o.status === 'kembali') && String(o.tgl).slice(0, 10) >= batas7; }).map(bersih),
    petaBelum: petaBelum,
    harian: harian, mulai: mulai,
    setel: { lead: num_(st.lead || SETEL_DEF.lead), cadangan: num_(st.cadangan || SETEL_DEF.cadangan), hariCetak: num_(st.hariCetak || SETEL_DEF.hariCetak), hargaMeter: num_(st.hargaMeter || SETEL_DEF.hargaMeter) },
    sinkronTerakhir: PropertiesService.getScriptProperties().getProperty('DTF_SINKRON') || '',
    kini: kini_(), versi: VERSI
  };
}
function masterRingkas_() {
  return baca_('DTF_DESAIN').filter(function (d) { return d.aktif !== 'gabung' && d.aktif !== 'usulan' && d.aktif !== 'tolak'; }).map(function (d) { return { id: d.id, nama: d.nama, tipe: d.tipe || 'kaos', aktif: d.aktif === 'arsip' ? 'arsip' : 'aktif', uk: aktifUk_(d) }; });
}
function riwayatOrder_(p) {
  const dari = String(p.dari || geserHari_(-30)), sampai = String(p.sampai || hariIni_());
  return baca_('DTF_ORDER').filter(function (o) {
    const t = String(o.tgl).slice(0, 10);
    return (o.status === 'potong' || o.status === 'kembali') && t >= dari && t <= sampai;
  }).map(function (o) { delete o._r; return o; });
}

/* ---------- MASTER DTF (Owner/Admin) ---------- */
function sesiBersih_(s, uk) {
  s = jp_(s); const out = {};
  uk.forEach(function (k) { const x = s[k] || {}, m = Math.max(0, num_(x.m)), p = Math.max(0, int_(x.p)); if (m > 0 && p > 0) out[k] = { m: Math.round(m * 100) / 100, p: p }; });
  return out;
}
function simpanMaster_(p, me) {
  const adm = adm_(me);
  if (!adm && p.id) throw new Error('Desain di Master hanya bisa diubah Owner/Admin.');
  const nama = String(p.nama || '').trim().replace(/\s+/g, ' ').slice(0, 80);
  if (!nama) throw new Error('Isi nama desain.');
  if (String(p.gambar || '').length > 48000) throw new Error('Gambar terlalu besar.');
  const L = baca_('DTF_DESAIN');
  let d = p.id ? L.filter(function (x) { return x.id === p.id; })[0] : null;
  if (p.id && !d) throw new Error('Desain tidak ditemukan.');
  const tipe = d ? (d.tipe || 'kaos') : (p.tipe === 'topi' ? 'topi' : 'kaos');
  L.forEach(function (x) { if (x.aktif !== 'gabung' && x.aktif !== 'tolak' && (!d || x.id !== d.id) && (x.tipe || 'kaos') === tipe && norm_(x.nama) === norm_(nama)) throw new Error('Nama "' + nama + '" sudah ada di Master (' + (tipe === 'topi' ? 'Topi' : 'Kaos') + ').'); });
  const uk = tipe === 'topi' ? ['S'] : UK.filter(function (k) { return !!(p.uk || {})[k]; });
  if (!uk.length) throw new Error('Aktifkan minimal 1 ukuran DTF.');
  const nilai = {
    nama: nama, tipe: tipe, file: String(p.file || '').trim().slice(0, 200), catatan: String(p.catatan || '').trim().slice(0, 120),
    uk_s: uk.indexOf('S') >= 0 ? '1' : '0', uk_xl: tipe === 'topi' ? '0' : uk.indexOf('XL') >= 0 ? '1' : '0', uk_dw: tipe === 'topi' ? '0' : uk.indexOf('DW') >= 0 ? '1' : '0',
    sesi: JSON.stringify(sesiBersih_(p.sesi, uk))
  };
  UK.forEach(function (k) { const m = jp_(p.min), c = jp_(p.cetak); nilai[KOL[k][1]] = Math.max(0, int_(m[k])); nilai[KOL[k][2]] = Math.max(0, int_(c[k])); });
  if (p.gambar !== undefined) nilai.gambar = p.gambar;
  if (d) {
    const lama = d.nama;
    Object.keys(nilai).forEach(function (k) { d[k] = nilai[k]; });
    if (d.aktif === 'usulan' && p.acc) d.aktif = 'aktif'; /* ACC usulan Staf */
    d.diubah = kini_();
    tulis_('DTF_DESAIN', d);
    if (norm_(lama) !== norm_(nama) && d.aktif !== 'usulan') gantiNamaPeta_(lama, nama, tipe, d.id, me);
    if (d.aktif === 'aktif') prosesBelum_(function () { return true; }, me, '');
    return { id: d.id, acc: !!p.acc };
  }
  const id = uid_('d');
  const baru = { id: id, gambar: p.gambar || '', stok_s: 0, stok_xl: 0, stok_dw: 0, aktif: adm ? 'aktif' : 'usulan', urut: L.length + 1, dibuat: kini_(), diubah: '', usul_oleh: adm ? '' : oleh_(me) };
  Object.keys(nilai).forEach(function (k) { baru[k] = nilai[k]; });
  tambah_('DTF_DESAIN', [baru]);
  if (adm) prosesBelum_(function () { return true; }, me, '');
  return { id: id, usulan: !adm };
}
/* v1.4: tolak usulan desain Staf — antrean yang memakai desain ini ikut batal */
function tolakMaster_(p, me) {
  if (!adm_(me)) throw new Error('Hanya Owner/Admin yang bisa menolak usulan.');
  const d = desain_(p.id);
  if (d.aktif !== 'usulan') throw new Error('Desain ini bukan usulan.');
  d.aktif = 'tolak'; d.diubah = kini_(); d.catatan = (d.catatan ? d.catatan + ' · ' : '') + 'ditolak ' + oleh_(me) + (p.alasan ? ': ' + String(p.alasan).slice(0, 80) : '');
  tulis_('DTF_DESAIN', d);
  baca_('DTF_ANTRE').forEach(function (a) { if (a.desain_id === d.id && a.status === 'antre') { a.status = 'batal'; a.tgl_selesai = kini_(); a.ket = (a.ket ? a.ket + ' · ' : '') + 'usulan desain ditolak'; tulis_('DTF_ANTRE', a); } });
  return {};
}
/* ganti nama desain: nama lama tetap dikenali (alias) dan nama di Peta SKU ikut diganti */
function gantiNamaPeta_(lama, baru, tipe, id, me) {
  tambah_('DTF_ALIAS', [{ nama_key: (tipe === 'topi' ? 'topi:' : '') + norm_(lama), desain_id: id, oleh: oleh_(me), tgl: kini_() }]);
  try {
    const sh = SpreadsheetApp.openById(RETUR_SS_ID).getSheetByName(PETA_TAB); if (!sh || sh.getLastRow() < 2) return;
    const R = sh.getRange(2, 1, sh.getLastRow() - 1, 4), v = R.getValues(); let ubah = false;
    v.forEach(function (r, i) { const topi = String(r[1]).trim() === 'Topi'; if ((tipe === 'topi') === topi && norm_(r[3]) === norm_(lama)) { sh.getRange(i + 2, 4).setValue(baru); ubah = true; } });
    if (ubah) CacheService.getScriptCache().remove('dtf_peta');
  } catch (e) { /* Peta SKU tetap dikenali lewat alias */ }
}
function arsipDesain_(p, me) {
  if (!adm_(me)) throw new Error('Hanya Owner/Admin yang bisa mengarsipkan desain.');
  const d = desain_(p.id);
  if (d.aktif === 'usulan' || d.aktif === 'tolak') throw new Error('Usulan desain di-ACC atau ditolak, bukan diarsipkan.');
  d.aktif = p.buka ? 'aktif' : 'arsip'; d.diubah = kini_();
  tulis_('DTF_DESAIN', d);
  if (p.buka) prosesBelum_(function () { return true; }, me, '');
  return {};
}

/* ---------- pemindahan data v1.1/v1.2 → v1.3 (sekali jalan) ---------- */
function migrasi13_() {
  const D = baca_('DTF_DESAIN'), byId = {}, me = { name: 'otomatis v1.3' };
  D.forEach(function (d) {
    byId[d.id] = d;
    if (d.uk_s === '' || d.uk_s == null) { d.uk_s = '1'; d.uk_xl = d.tipe === 'topi' ? '0' : '1'; d.uk_dw = '0'; d.stok_dw = int_(d.stok_dw); d.sesi = d.sesi || '{}'; tulis_('DTF_DESAIN', d); }
  });
  const U = baca_('DTF_UKURAN'), ganti = {}; // id ukuran v1.2 -> {desain_id, uk}
  const topiBaru = [];
  U.forEach(function (u) {
    const d = byId[u.desain_id]; if (!d) return;
    const pakai = String(u.pakai || '').split(','), isTopi = pakai.indexOf('TOPI') >= 0;
    if (isTopi) {
      let t = D.concat(topiBaru).filter(function (x) { return x.tipe === 'topi' && norm_(x.nama) === norm_(d.nama + ' (Topi)'); })[0];
      if (!t) { t = { id: uid_('d') + topiBaru.length, nama: d.nama + ' (Topi)', gambar: d.gambar || '', min_s: int_(u.min), min_xl: 0, cetak_s: int_(u.cetak), cetak_xl: 0, stok_s: int_(u.stok), stok_xl: 0, aktif: 'aktif', urut: D.length + topiBaru.length + 1, catatan: 'Dipisah dari ' + d.nama + ' (v1.3)', dibuat: kini_(), diubah: '', tipe: 'topi', uk_s: '1', uk_xl: '0', uk_dw: '0', stok_dw: 0, min_dw: 0, cetak_dw: 0, sesi: '{}', file: '' }; topiBaru.push(t); }
      else t.stok_s = int_(t.stok_s) + int_(u.stok);
      ganti[u.id] = { desain_id: t.id, uk: 'S' };
    } else {
      d.stok_dw = int_(d.stok_dw) + int_(u.stok);
      if (u.aktif !== 'nonaktif') { d.uk_dw = '1'; d.min_dw = Math.max(int_(d.min_dw), int_(u.min)); d.cetak_dw = Math.max(int_(d.cetak_dw), int_(u.cetak)); }
      tulis_('DTF_DESAIN', d);
      ganti[u.id] = { desain_id: d.id, uk: 'DW' };
    }
    if (int_(u.stok) || u.aktif !== 'nonaktif') { u.aktif = 'nonaktif'; u.stok = 0; u.nama = u.nama + ' (dipindah v1.3)'; tulis_('DTF_UKURAN', u); }
  });
  if (topiBaru.length) tambah_('DTF_DESAIN', topiBaru);
  /* desain kaos yang di Peta SKU juga dijual sebagai topi → buat desain topi tersendiri */
  try {
    const peta = petaBaca_(true), D2 = baca_('DTF_DESAIN'), kaos = {}, topi = {}, baru2 = [];
    D2.forEach(function (d) { if (d.aktif === 'gabung') return; if (d.tipe === 'topi') { topi[norm_(d.nama)] = 1; topi[norm_(String(d.nama).replace(/\s*\(topi\)\s*$/i, ''))] = 1; } else kaos[norm_(d.nama)] = d; });
    Object.keys(peta).forEach(function (sku) {
      const p = peta[sku]; if (p.jenis !== 'Topi' || !p.desain) return;
      const k = norm_(p.desain); if (topi[k] || !kaos[k]) return;
      const d = kaos[k]; topi[k] = 1;
      baru2.push({ id: uid_('d') + baru2.length, nama: d.nama + ' (Topi)', gambar: d.gambar || '', min_s: 0, min_xl: 0, cetak_s: 0, cetak_xl: 0, stok_s: 0, stok_xl: 0, aktif: 'aktif', urut: D2.length + baru2.length + 1, catatan: 'Dipisah dari ' + d.nama + ' (v1.3)', dibuat: kini_(), diubah: '', tipe: 'topi', uk_s: '1', uk_xl: '0', uk_dw: '0', stok_dw: 0, min_dw: 0, cetak_dw: 0, sesi: '{}', file: '' });
    });
    if (baru2.length) tambah_('DTF_DESAIN', baru2);
  } catch (e) { }
  if (!Object.keys(ganti).length) return;
  /* baris order, kiriman, riwayat, antrean yang memakai id ukuran v1.2 */
  baca_('DTF_ORDER').forEach(function (o) { const g = ganti[o.ukuran]; if (!g) return; o.desain_id = g.desain_id; o.ukuran = g.uk; tulis_('DTF_ORDER', o); });
  const ubahJs = function (s) { const o = jp_(s), r = {}; let ada = false; Object.keys(o).forEach(function (k) { const g = ganti[k]; if (g && g.uk === 'DW') { r.DW = (r.DW || 0) + int_(o[k]); ada = true; } else if (!g) r[k] = o[k]; else ada = true; }); return ada ? (Object.keys(r).length ? JSON.stringify(r) : '') : null; };
  [['DTF_KIRIM', ['lain', 'terima_lain']], ['DTF_GERAK', ['lain', 'sisa_lain']], ['DTF_ANTRE', ['rincian']]].forEach(function (x) {
    baca_(x[0]).forEach(function (o) { let ub = false; x[1].forEach(function (k) { const n = ubahJs(o[k]); if (n !== null) { o[k] = n; ub = true; } }); if (ub) tulis_(x[0], o); });
  });
}

/* ---------- antrean perlu cetak manual ---------- */
function antre_(id) {
  const L = baca_('DTF_ANTRE');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(id)) return L[i];
  throw new Error('Antrean cetak tidak ditemukan.');
}
function tambahAntre_(p, me) {
  const id = uid_('a');
  if (p.sumber === 'custom') {
    const nama = String(p.nama || '').trim().slice(0, 80), q = Math.max(0, int_(p.qty));
    if (!nama) throw new Error('Isi nama pemesan atau nama desain.');
    if (!q) throw new Error('Isi jumlah yang dicetak.');
    tambah_('DTF_ANTRE', [{ id: id, tgl: kini_(), sumber: 'custom', desain_id: '', nama: nama, rincian: String(p.ukuran || '').trim().slice(0, 80), qty: q, ket: String(p.ket || '').trim().slice(0, 120), oleh: oleh_(me), status: 'antre', tgl_selesai: '', ref: '' }]);
    return { id: id };
  }
  const d = desain_(p.desain_id);
  if (d.aktif === 'arsip' || d.aktif === 'gabung' || d.aktif === 'tolak') throw new Error('Desain ini tidak aktif.');
  /* v1.4: permintaan dalam sesi — pcs = jumlah sesi × hasil 1 sesi di Master */
  const ses = jp_(d.sesi), isi = jp_(p.sesi), a = aktifUk_(d), rr = {}, sn = {};
  UK.forEach(function (k) {
    const n = int_(isi[k]); if (!n) return;
    if (n < 1) throw new Error('Jumlah sesi minimal 1.');
    if (a.indexOf(k) < 0) throw new Error('Ukuran DTF ' + nmUk_(d, k) + ' tidak aktif di desain ini.');
    const x = ses[k]; if (!x || !(int_(x.p) > 0)) throw new Error('Sesi cetak DTF ' + nmUk_(d, k) + ' belum diisi di Master.');
    rr[k] = n * int_(x.p); sn[k] = n;
  });
  const q = jml_(rr);
  if (!q) throw new Error('Pilih minimal 1 sesi.');
  rr._s = sn;
  tambah_('DTF_ANTRE', [{ id: id, tgl: kini_(), sumber: 'marketplace', desain_id: d.id, nama: d.nama, rincian: JSON.stringify(rr), qty: q, ket: String(p.ket || '').trim().slice(0, 120), oleh: oleh_(me), status: 'antre', tgl_selesai: '', ref: '' }]);
  return { id: id };
}
function batalAntre_(p, me) {
  const a = antre_(p.id);
  if (a.status !== 'antre') throw new Error('Antrean ini sudah ' + (a.status === 'dicetak' ? 'dicetak' : 'dibatalkan') + '.');
  a.status = 'batal'; a.tgl_selesai = kini_(); a.ket = (a.ket ? a.ket + ' · ' : '') + 'dibatalkan ' + oleh_(me);
  tulis_('DTF_ANTRE', a);
  return {};
}

/* ---------- cetak → kirim → terima ---------- */
function hargaMeter_() { let h = 0; baca_('DTF_SETEL').forEach(function (r) { if (r.kunci === 'hargaMeter') h = num_(r.nilai); }); return h; }
function catatCetak_(p, me) {
  const harga = hargaMeter_(), id = uid_('k');
  const a = p.antre_id ? antre_(p.antre_id) : null;
  if (a && a.status !== 'antre') throw new Error('Antrean ini sudah ' + (a.status === 'dicetak' ? 'dicetak' : 'dibatalkan') + '.');
  if (p.sumber === 'custom' || (a && a.sumber === 'custom')) {
    const q = Math.max(0, int_(p.qty)), m = Math.max(0, num_(p.meter));
    if (!q) throw new Error('Isi jumlah hasil cetak.');
    const nama = a ? a.nama + (a.rincian ? ' · ' + a.rincian : '') : String(p.nama || '').trim();
    if (!nama) throw new Error('Isi nama pemesan / desain.');
    tambah_('DTF_KIRIM', [{ id: id, tgl: kini_(), desain_id: '', s: q, xl: 0, meter: m || '', oleh: oleh_(me), status: 'dikirim', tgl_terima: '', terima_s: '', terima_xl: '', penerima: '', ket: String(p.ket || ''), lain: '', terima_lain: '', harga: harga || '', sumber: 'custom', nama_custom: nama, antre_id: a ? a.id : '', meter_uk: '' }]);
    if (a) { a.status = 'dicetak'; a.tgl_selesai = kini_(); a.ref = id; tulis_('DTF_ANTRE', a); }
    return { id: id };
  }
  const d = desainSiap_(p.desain_id), r = rIn_(p, d);
  if (!jml_(r)) throw new Error('Isi jumlah hasil cetak.');
  if (a && String(a.desain_id) !== String(d.id)) throw new Error('Desain tidak sama dengan antrean.');
  const mi = jp_(p.mu), mu = {}; let m = 0;
  UK.forEach(function (k) { const x = Math.max(0, num_(mi[k])); if (x > 0 && r[k]) { mu[k] = Math.round(x * 100) / 100; m += mu[k]; } });
  if (!m) m = Math.max(0, num_(p.meter));
  m = Math.round(m * 100) / 100;
  tambah_('DTF_KIRIM', [{ id: id, tgl: kini_(), desain_id: d.id, s: r.S, xl: r.XL, meter: m || '', oleh: oleh_(me), status: 'dikirim', tgl_terima: '', terima_s: '', terima_xl: '', penerima: '', ket: String(p.ket || ''), lain: lainJs_(r.DW), terima_lain: '', harga: harga || '', sumber: a ? 'manual' : '', nama_custom: '', antre_id: a ? a.id : '', meter_uk: Object.keys(mu).length ? JSON.stringify(mu) : '' }]);
  tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: 'cetak', desain_id: d.id, s: r.S, xl: r.XL, sisa_s: d.stok_s, sisa_xl: d.stok_xl, ref: id, ket: (m ? m + ' m' : '') + (p.ket ? ' · ' + p.ket : ''), oleh: oleh_(me), cek: '', dicek: '', lain: lainJs_(r.DW), sisa_lain: '' }]);
  if (a) { a.status = 'dicetak'; a.tgl_selesai = kini_(); a.ref = id; tulis_('DTF_ANTRE', a); }
  return { id: id };
}
function kirim_(id) {
  const L = baca_('DTF_KIRIM');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(id)) return L[i];
  throw new Error('Data kiriman tidak ditemukan.');
}
function antreBuka_(k) {
  if (!k.antre_id) return;
  try { const a = antre_(k.antre_id); if (a.status === 'dicetak' && a.ref === k.id) { a.status = 'antre'; a.tgl_selesai = ''; a.ref = ''; tulis_('DTF_ANTRE', a); } } catch (e) { }
}
function batalKirim_(p, me) {
  const k = kirim_(p.id);
  if (k.status !== 'dikirim') throw new Error('Kiriman ini sudah diterima, tidak bisa dibatalkan. Pakai Opname bila jumlahnya salah.');
  k.status = 'batal'; k.ket = (k.ket ? k.ket + ' · ' : '') + 'dibatalkan ' + oleh_(me);
  tulis_('DTF_KIRIM', k);
  if (k.desain_id) { const r = rinci_(k); tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: 'batal', desain_id: k.desain_id, s: -r.S, xl: -r.XL, sisa_s: '', sisa_xl: '', ref: k.id, ket: 'Catatan cetak dibatalkan', oleh: oleh_(me), cek: '', dicek: '', lain: lainJs_(-r.DW), sisa_lain: '' }]); }
  antreBuka_(k);
  return {};
}
function terima_(p, me) {
  const k = kirim_(p.id);
  if (k.status !== 'dikirim') throw new Error('Kiriman ini sudah ' + (k.status === 'diterima' ? 'diterima' : 'dibatalkan') + '.');
  if (k.sumber === 'custom' || !k.desain_id) {
    const s = Math.max(0, int_(jp_(p.r).S));
    k.status = 'diterima'; k.tgl_terima = kini_(); k.terima_s = s; k.terima_xl = 0; k.penerima = oleh_(me);
    if (s !== int_(k.s)) k.ket = (k.ket ? k.ket + ' · ' : '') + 'diterima ' + s + ' dari ' + int_(k.s);
    if (p.ket) k.ket = (k.ket ? k.ket + ' · ' : '') + String(p.ket);
    tulis_('DTF_KIRIM', k);
    return { selisih: s !== int_(k.s), custom: true };
  }
  const d = desain_(k.desain_id), rk = rinci_(k), r = rIn_(p, d, true);
  UK.forEach(function (x) { if (rk[x] && !r[x] && aktifUk_(d).indexOf(x) < 0) r[x] = 0; });
  const sel = {}; UK.forEach(function (x) { const b = int_(r[x]) - int_(rk[x]); if (b) sel[x] = b; });
  const beda = Object.keys(sel).length > 0;
  k.status = 'diterima'; k.tgl_terima = kini_(); k.terima_s = r.S; k.terima_xl = r.XL; k.terima_lain = lainJs_(r.DW); k.penerima = oleh_(me);
  if (p.ket) k.ket = (k.ket ? k.ket + ' · ' : '') + String(p.ket);
  tulis_('DTF_KIRIM', k);
  gerak_(d, 'terima', r, me, k.id, beda ? 'Selisih dari cetak: ' + teksR_(d, sel, true) + (p.ket ? ' · ' + p.ket : '') : String(p.ket || ''), beda);
  return { selisih: beda };
}

/* ---------- reject & opname (Wonodadi) ---------- */
function reject_(p, me) {
  const d = desainSiap_(p.desain_id), r = rIn_(p, d, true);
  if (!jml_(r)) throw new Error('Isi jumlah DTF reject.');
  if (!String(p.alasan || '').trim()) throw new Error('Pilih alasan reject.');
  gerak_(d, 'reject', { S: -r.S, XL: -r.XL, DW: -r.DW }, me, '', String(p.alasan), false);
  return {};
}
function opname_(p, me) {
  const d = desainSiap_(p.desain_id), isi = jp_(p.r), a = aktifUk_(d), sel = {};
  UK.forEach(function (k) {
    if (isi[k] === undefined || isi[k] === '') return;
    if (a.indexOf(k) < 0 && !stok_(d, k)) return;
    const b = Math.max(0, int_(isi[k])) - stok_(d, k); if (b) sel[k] = b;
  });
  if (!Object.keys(sel).length) { tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: 'opname', desain_id: d.id, s: 0, xl: 0, sisa_s: stok_(d, 'S'), sisa_xl: stok_(d, 'XL'), ref: '', ket: 'Cocok' + (p.ket ? ' · ' + p.ket : ''), oleh: oleh_(me), cek: '', dicek: '', lain: '', sisa_lain: a.indexOf('DW') >= 0 ? JSON.stringify({ DW: stok_(d, 'DW') }) : '' }]); return {}; }
  const awal = !baca_('DTF_GERAK').some(function (g) { return g.desain_id === d.id && g.jenis !== 'cetak'; });
  gerak_(d, 'opname', sel, me, '', (awal ? 'Stok awal' : 'Koreksi ' + teksR_(d, sel, true)) + (p.ket ? ' · ' + p.ket : ''), !awal);
  return {};
}

/* ---------- order marketplace → DTF keluar (lewat PETA SKU) ---------- */
const RE_UK = /(^|[^a-z0-9])(xxxxxl|xxxxl|xxxl|xxl|xl|xs|s|m|l|[2-6]xl|junior)(?=$|[^a-z0-9])/g;
const UKN_ = { xxxxxl: '5XL', xxxxl: '4XL', xxxl: '3XL', xxl: 'XXL', '2xl': 'XXL', '3xl': '3XL', '4xl': '4XL', '5xl': '5XL', '6xl': '5XL' };
/* kode ukuran kaos dari teks variasi: 'A-M' (anak M), 'D-XL' (dewasa XL), 'J' (junior). '' = tidak dikenali */
function kodeUk_(v, nama) {
  const t = norm_(v), n = norm_(nama);
  let anak = /kid|anak/.test(t), dewasa = /dewasa|adult/.test(t);
  if (!anak && !dewasa) { if (/kid|anak|bayi|balita/.test(n) && !/dewasa/.test(n)) anak = true; else if (/dewasa/.test(n) && !/kid|anak/.test(n)) dewasa = true; }
  const m = t.replace(/kids?|anak|dewasa|adult/g, ' ').match(RE_UK);
  if (!m) return '';
  const uk = m[m.length - 1].replace(/^[^a-z0-9]/, '');
  if (uk === 'junior') return 'J';
  const U = UKN_[uk] || uk.toUpperCase();
  if (dewasa) return 'D-' + U;
  if (anak) return 'A-' + U;
  return '';
}
/* v1.3: ukuran DTF untuk 1 kaos. S = XS–M anak · XL = L anak ke atas + Junior · Dewasa = kaos dewasa (tidak aktif → XL) */
function pilihUk_(d, kode) {
  const a = aktifUk_(d), ada = function (k) { return a.indexOf(k) >= 0; };
  if (/^D-/.test(kode)) return ada('DW') ? 'DW' : ada('XL') ? 'XL' : '';
  if (kode === 'A-XS' || kode === 'A-S' || kode === 'A-M') return ada('S') ? 'S' : '';
  return ada('XL') ? 'XL' : '';
}
const skuK_ = function (s) { return String(s == null ? '' : s).trim().toUpperCase().slice(0, 60); };

function petaBaca_(segar) {
  const c = CacheService.getScriptCache();
  if (!segar) { const h = c.get('dtf_peta'); if (h) try { return JSON.parse(h); } catch (e) { } }
  const sh = SpreadsheetApp.openById(RETUR_SS_ID).getSheetByName(PETA_TAB);
  const m = {};
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) {
    const k = skuK_(r[0]); if (!k) return;
    m[k] = { jenis: String(r[1] || '').trim(), desain: String(r[3] || '').trim() };
  });
  const s = JSON.stringify(m);
  try { if (s.length < 95000) c.put('dtf_peta', s, 300); } catch (e) { }
  return m;
}
function hash_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, s)); }
/* konteks pencocokan: desain kaos & topi per nama (termasuk alias ganti nama / gabung) */
function konteks_(peta) {
  const D = baca_('DTF_DESAIN'), byKey = {}, byKeyT = {}, byId = {};
  D.forEach(function (d) {
    byId[d.id] = d; if (d.aktif === 'gabung' || d.aktif === 'usulan' || d.aktif === 'tolak') return;
    if (d.tipe === 'topi') { byKeyT[norm_(d.nama)] = d.id; const pend = norm_(String(d.nama).replace(/\s*\(topi\)\s*$/i, '')); if (!byKeyT[pend]) byKeyT[pend] = d.id; }
    else byKey[norm_(d.nama)] = d.id;
  });
  baca_('DTF_ALIAS').forEach(function (a) {
    const d = byId[a.desain_id]; if (!d) return;
    const k = String(a.nama_key);
    if (d.tipe === 'topi') { const kk = k.replace(/^topi:/, ''); if (!byKeyT[kk]) byKeyT[kk] = d.id; }
    else if (!/^topi:/.test(k) && !byKey[k]) byKey[k] = d.id;
  });
  return { peta: peta, byKey: byKey, byKeyT: byKeyT, byId: byId, D: D };
}
function cariDesain_(K, p) { return (p.jenis === 'Topi' ? K.byKeyT : K.byKey)[norm_(p.desain)] || ''; }
/* nilai 1 baris order: status (potong/belum/non), desain, ukuran ('S' | 'XL' | 'DW') */
function nilai_(K, o) {
  const sku = skuK_(o.sku);
  if (!sku) return { status: 'belum', desain_id: '', ukuran: '', ket: 'SKU kosong' };
  const p = K.peta[sku];
  if (!p) return { status: 'belum', desain_id: '', ukuran: '', ket: 'SKU belum dipetakan' };
  if (JENIS_DTF.indexOf(p.jenis) < 0 || !p.desain) return { status: 'non', desain_id: '', ukuran: '', ket: '' };
  const id = cariDesain_(K, p), d = id && K.byId[id];
  if (!d) return { status: 'belum', desain_id: '', ukuran: '', ket: 'Desain belum ada di Master' };
  if (d.aktif === 'arsip') return { status: 'belum', desain_id: d.id, ukuran: '', ket: 'Desain diarsipkan' };
  if (o.ukuran_manual) return { status: 'potong', desain_id: d.id, ukuran: o.ukuran_manual, ket: '' };
  if (d.tipe === 'topi') return { status: 'potong', desain_id: d.id, ukuran: 'S', ket: '' };
  const kode = kodeUk_(o.var, o.nama), uk = kode ? pilihUk_(d, kode) : '';
  if (!uk) return { status: 'belum', desain_id: d.id, ukuran: '', ket: 'Ukuran tidak dikenali' };
  return { status: 'potong', desain_id: d.id, ukuran: uk, ket: '' };
}
function tambahDelta_(delta, id, uk, q) { const x = delta[id] || (delta[id] = {}); x[uk] = (x[uk] || 0) + q; }
function kurangi_(K, delta) {
  Object.keys(delta).forEach(function (id) {
    const d = K.byId[id], x = delta[id];
    UK.forEach(function (k) { if (x[k]) { d[KOL[k][0]] = stok_(d, k) - x[k]; sel_('DTF_DESAIN', d._r, KOL[k][0], d[KOL[k][0]]); } });
  });
}
/* Peta SKU berubah? -> proses ulang order yang tertunda. Dipanggil saat layar dimuat. */
function cekPeta_(me, paksa) {
  const pr = PropertiesService.getScriptProperties();
  const peta = petaBaca_(paksa), h = hash_(JSON.stringify(peta)) + VERSI;
  if (!paksa && pr.getProperty('DTF_PETA') === h) return { baru: 0, potong: 0 };
  const lock = LockService.getScriptLock();
  try { lock.waitLock(25000); } catch (e) { return { baru: 0, potong: 0 }; }
  try {
    siapkan_();
    const r = prosesBelum_(function () { return true; }, me, '', konteks_(peta));
    pr.setProperty('DTF_PETA', h);
    verNaik_();
    return { baru: 0, potong: r.potong, belum: r.belum };
  } finally { lock.releaseLock(); }
}
function sinkron_(p, me) {
  const rows = Array.isArray(p.rows) ? p.rows : [];
  PropertiesService.getScriptProperties().setProperty('DTF_SINKRON', kini_() + '|' + oleh_(me));
  bersihkan_();
  const sh = sh_('DTF_ORDER'), n = sh.getLastRow();
  const ada = {}; if (n > 1) sh.getRange(2, 1, n - 1, 1).getValues().forEach(function (r) { ada[r[0]] = 1; });
  const agg = {}, urut = [];
  rows.forEach(function (r) {
    if (r.jenis === 'custom' || r.jenis === 'stiker') return;
    const toko = String(r.toko || ''), no = String(r.no || '').trim(); if (!no) return;
    const k = [toko, no, norm_(r.nama), norm_(r.var)].join('|');
    if (ada[k]) return;
    if (!agg[k]) { agg[k] = { kunci: k, toko: toko, no: no, nama: String(r.nama || ''), var: String(r.var || ''), sku: skuK_(r.sku), qty: 0 }; urut.push(k); }
    agg[k].qty += Math.max(1, int_(r.qty));
  });
  if (!urut.length) return { baru: 0, potong: 0, belum: 0, ubah: false };
  const K = konteks_(petaBaca_(false));
  const delta = {}, simpan = []; let potong = 0, belum = 0;
  const t = kini_(), hk = String(p.hk || '');
  urut.forEach(function (k) {
    const o = agg[k], v = nilai_(K, o);
    if (v.status === 'potong') { tambahDelta_(delta, v.desain_id, v.ukuran, o.qty); potong += o.qty; }
    if (v.status === 'belum') belum++;
    simpan.push({ kunci: k, tgl: t, hk: hk, toko: o.toko, no: o.no, nama: o.nama, var: o.var, qty: o.qty, desain_id: v.desain_id, ukuran: v.ukuran, status: v.status, ket: v.ket, oleh: oleh_(me), sku: o.sku });
  });
  tambah_('DTF_ORDER', simpan);
  kurangi_(K, delta);
  return { baru: simpan.length, potong: potong, belum: belum };
}
/* proses ulang baris "belum" (Peta SKU / Master berubah / ukuran dipilih manual) */
function prosesBelum_(filter, me, ukuranManual, K) {
  const L = baca_('DTF_ORDER').filter(function (o) { return o.status === 'belum' && filter(o); });
  if (!L.length) return { potong: 0, belum: 0 };
  K = K || konteks_(petaBaca_(false));
  const delta = {}; let potong = 0, belum = 0;
  L.forEach(function (o) {
    if (ukuranManual) o.ukuran_manual = ukuranManual;
    const v = nilai_(K, o);
    delete o.ukuran_manual;
    if (v.status === 'potong') { tambahDelta_(delta, v.desain_id, v.ukuran, int_(o.qty)); potong += int_(o.qty); }
    if (v.status === 'belum') belum++;
    if (v.status === o.status && v.desain_id === o.desain_id && v.ket === o.ket) return;
    o.status = v.status; o.desain_id = v.desain_id; o.ukuran = v.ukuran; o.ket = v.ket; o.oleh = oleh_(me);
    tulis_('DTF_ORDER', o);
  });
  kurangi_(K, delta);
  return { potong: potong, belum: belum };
}
function setUkuran_(p, me) {
  const o = baca_('DTF_ORDER').filter(function (x) { return x.kunci === p.kunci; })[0];
  if (!o) throw new Error('Baris order tidak ditemukan.');
  if (!o.desain_id) throw new Error('Desain order ini belum dikenali.');
  const d = desain_(o.desain_id);
  if (aktifUk_(d).indexOf(p.ukuran) < 0) throw new Error('Ukuran DTF tidak aktif di desain ini.');
  return prosesBelum_(function (x) { return x.kunci === p.kunci; }, me, p.ukuran);
}
function abaikan_(p, me) {
  const L = baca_('DTF_ORDER').filter(function (o) { return o.status === 'belum' && (p.kunci ? o.kunci === p.kunci : skuK_(o.sku) === skuK_(p.sku) && !!p.sku); });
  if (!L.length) throw new Error('Baris order tidak ditemukan.');
  L.forEach(function (o) { o.status = 'non'; o.ket = 'Diabaikan ' + oleh_(me); tulis_('DTF_ORDER', o); });
  return { n: L.length };
}
/* gabung desain dobel (Owner/Admin): stok, riwayat, dan nama lama pindah ke desain tujuan */
function gabung_(p, me) {
  if (!adm_(me)) throw new Error('Hanya Owner/Admin yang bisa menggabung desain.');
  const a = desain_(p.dari), b = desain_(p.ke);
  if (a.id === b.id) throw new Error('Pilih desain tujuan yang berbeda.');
  if (b.aktif === 'gabung') throw new Error('Desain tujuan sudah digabung ke desain lain.');
  if ((a.tipe || 'kaos') !== (b.tipe || 'kaos')) throw new Error('Desain topi tidak bisa digabung dengan desain kaos.');
  const r = { S: stok_(a, 'S'), XL: stok_(a, 'XL'), DW: stok_(a, 'DW') };
  ['gambar', 'catatan', 'file'].forEach(function (k) { if (!b[k] && a[k]) b[k] = a[k]; });
  UK.forEach(function (k) { if (!int_(b[KOL[k][1]]) && int_(a[KOL[k][1]])) b[KOL[k][1]] = a[KOL[k][1]]; });
  if (r.DW || String(a.uk_dw) === '1') b.uk_dw = '1';
  const sa = jp_(a.sesi), sb = jp_(b.sesi); Object.keys(sa).forEach(function (k) { if (!sb[k]) sb[k] = sa[k]; }); b.sesi = JSON.stringify(sb);
  b.diubah = kini_(); tulis_('DTF_DESAIN', b);
  ['DTF_KIRIM', 'DTF_GERAK', 'DTF_ORDER', 'DTF_ANTRE'].forEach(function (nama) {
    const sh = sh_(nama), n = sh.getLastRow(); if (n < 2) return;
    const c = TABEL[nama].indexOf('desain_id') + 1, R = sh.getRange(2, c, n - 1, 1), v = R.getValues();
    let ubah = false; v.forEach(function (x) { if (String(x[0]) === String(a.id)) { x[0] = b.id; ubah = true; } });
    if (ubah) R.setValues(v);
  });
  baca_('DTF_ALIAS').forEach(function (x) { if (x.desain_id === a.id) sel_('DTF_ALIAS', x._r, 'desain_id', b.id); });
  tambah_('DTF_ALIAS', [{ nama_key: (a.tipe === 'topi' ? 'topi:' : '') + norm_(a.nama), desain_id: b.id, oleh: oleh_(me), tgl: kini_() }]);
  a.aktif = 'gabung'; a.stok_s = 0; a.stok_xl = 0; a.stok_dw = 0; a.catatan = 'Digabung ke ' + b.nama; a.diubah = kini_(); tulis_('DTF_DESAIN', a);
  gerak_(desain_(b.id), 'gabung', r, me, a.id, 'Gabung dari "' + a.nama + '"', false);
  prosesBelum_(function () { return true; }, me, '');
  return {};
}
function kembali_(p, me) {
  const L = baca_('DTF_ORDER');
  let o = null; for (let i = 0; i < L.length; i++) if (L[i].kunci === p.kunci) { o = L[i]; break; }
  if (!o) throw new Error('Baris order tidak ditemukan.');
  if (o.status !== 'potong') throw new Error('Baris ini tidak memotong stok.');
  o.status = 'kembali'; o.ket = String(p.alasan || 'Dikembalikan'); o.oleh = oleh_(me);
  tulis_('DTF_ORDER', o);
  const d = desain_(o.desain_id), r = { S: 0, XL: 0, DW: 0 }; r[UK.indexOf(o.ukuran) >= 0 ? o.ukuran : 'S'] = int_(o.qty);
  gerak_(d, 'kembali', r, me, o.no, o.toko + ' · ' + o.no + (p.alasan ? ' · ' + p.alasan : ''), false);
  return {};
}
function dicek_(p, me) {
  if (!adm_(me)) throw new Error('Hanya Owner/Admin yang menandai sudah dicek.');
  const L = baca_('DTF_GERAK');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(p.id)) { sel_('DTF_GERAK', L[i]._r, 'dicek', oleh_(me) + ' ' + kini_().slice(0, 16).replace('T', ' ')); return {}; }
  throw new Error('Catatan tidak ditemukan.');
}
function setel_(p, me) {
  const sh = sh_('DTF_SETEL'), L = baca_('DTF_SETEL'), m = {};
  L.forEach(function (r) { m[r.kunci] = r; });
  if (p.hargaMeter !== undefined && !adm_(me)) throw new Error('Harga film per meter hanya bisa diubah Owner/Admin.');
  ['lead', 'cadangan', 'hariCetak', 'hargaMeter'].forEach(function (k) {
    if (p[k] === undefined) return;
    const v = k === 'hargaMeter' ? Math.max(0, Math.round(num_(p[k]))) : Math.max(0, Math.min(60, num_(p[k])));
    if (m[k]) sh.getRange(m[k]._r, 2).setValue(v); else tambah_('DTF_SETEL', [{ kunci: k, nilai: v }]);
  });
  return {};
}
function bersihkan_() {
  const pr = PropertiesService.getScriptProperties(), hi = hariIni_();
  if (pr.getProperty('DTF_BERSIH') === hi) return;
  pr.setProperty('DTF_BERSIH', hi);
  [['DTF_ORDER', SIMPAN_ORDER_HARI, 2], ['DTF_GERAK', SIMPAN_GERAK_HARI, 2]].forEach(function (x) {
    const sh = sh_(x[0]), n = sh.getLastRow(); if (n < 2) return;
    const batas = geserHari_(-x[1]), tg = sh.getRange(2, x[2], n - 1, 1).getValues();
    let k = 0; while (k < tg.length && String(tg[k][0]).slice(0, 10) < batas && String(tg[k][0]) !== '') k++;
    if (x[0] === 'DTF_GERAK' && k) {
      const v = sh.getRange(2, 1, k, TABEL.DTF_GERAK.length).getValues(), ci = TABEL.DTF_GERAK.indexOf('cek'), di = TABEL.DTF_GERAK.indexOf('dicek');
      for (let i = 0; i < k; i++) if (v[i][ci] && !v[i][di]) { k = i; break; }
    }
    if (k > 0) sh.deleteRows(2, k);
  });
}
