/**
 * Server Stok DTF — Positif Clothing  (v1.2 · 18 Des 2026)
 * v1.2: - Ukuran DTF tambahan per desain (mis. Dewasa, Topi) — tab DTF_UKURAN. S & XL tetap bawaan;
 *         ukuran tambahan dipakai untuk ukuran kaos yang dipilih (mis. Dewasa → kaos dewasa S–XXL),
 *         sisanya tetap ikut aturan lama (S = kaos S–M anak, XL = sisanya).
 *       - Desain yang dijual sebagai kaos DAN topi otomatis dapat ukuran "Topi".
 *       - Rincian tiap cetakan: panjang film, hasil per ukuran, harga film per meter (biaya per pcs).
 *       - Antrean Perlu Cetak manual (tab DTF_ANTRE): Marketplace (masuk stok) & Custom (tidak masuk stok,
 *         ikut penyerahan Kedawung → Wonodadi).
 *       Data lama aman: kolom & tab baru ditambah otomatis saat pertama dipakai.
 * v1.1: desain & pemetaan produk diambil dari PETA SKU (menu Retur, spreadsheet Positif RETUR) — cocok lewat SKU.
 *       Jenis DTF: Kaos PE, Kaos Katun, Setelan (bagian kaos), Topi. Jersey & stiker tidak ikut.
 *
 * Login memakai akun Positif POS: setiap permintaan membawa token login, server ini mengeceknya
 * ke server Positif POS (fn 'whoami'). Boleh dibuka: Owner, Admin, atau akun berizin 'app_dtf'.
 * Ambil order marketplace (sinkron): juga boleh Supervisor (yang mengunggah file "perlu dikirim").
 *
 * Cara pasang ulang (v1.2): buka Apps Script spreadsheet "Positif DTF" → ganti seluruh isi dengan file ini → Simpan
 * → Terapkan → Kelola deployment → ikon pensil → Versi: Versi baru → Terapkan. URL /exec tetap sama.
 */
const POS_API = 'https://script.google.com/macros/s/AKfycbwUEqf4lS9mn3Gdyo3vpDmTl3u9gxQzIEIf83dJMeopMDDQpHu_-pcG9puoPFHfMOOBkA/exec';
const TZ = 'Asia/Jakarta';
const VERSI = '1.2';
const RETUR_SS_ID = '1Dm8VUKHoX8GfQqEiGIFji1ETV4otayNZjP7j0-FK0Fs'; // spreadsheet Positif RETUR (sama dengan Retur.gs)
const PETA_TAB = 'Peta SKU';                                         // kolom: SKU, Jenis, ID Produk POS, Nama Desain, ...
const JENIS_DTF = ['Kaos PE', 'Kaos Katun', 'Setelan', 'Topi'];
const SIMPAN_ORDER_HARI = 70;   // baris order lebih lama dari ini dihapus
const SIMPAN_GERAK_HARI = 120;  // riwayat gerak stok lebih lama dari ini dihapus

/* kode ukuran kaos untuk "dipakai untuk" (v1.2) */
const KODE_UK = ['A-XS', 'A-S', 'A-M', 'A-L', 'A-XL', 'A-XXL', 'J', 'D-XS', 'D-S', 'D-M', 'D-L', 'D-XL', 'D-XXL', 'D-3XL', 'D-4XL', 'D-5XL', 'TOPI'];

const TABEL = {
  DTF_DESAIN: ['id', 'nama', 'gambar', 'min_s', 'min_xl', 'cetak_s', 'cetak_xl', 'stok_s', 'stok_xl', 'aktif', 'urut', 'catatan', 'dibuat', 'diubah', 'tipe'],
  DTF_KIRIM:  ['id', 'tgl', 'desain_id', 's', 'xl', 'meter', 'oleh', 'status', 'tgl_terima', 'terima_s', 'terima_xl', 'penerima', 'ket', 'lain', 'terima_lain', 'harga', 'sumber', 'nama_custom', 'antre_id'],
  DTF_GERAK:  ['id', 'tgl', 'jenis', 'desain_id', 's', 'xl', 'sisa_s', 'sisa_xl', 'ref', 'ket', 'oleh', 'cek', 'dicek', 'lain', 'sisa_lain'],
  DTF_ORDER:  ['kunci', 'tgl', 'hk', 'toko', 'no', 'nama', 'var', 'qty', 'desain_id', 'ukuran', 'status', 'ket', 'oleh', 'sku'],
  DTF_PRODUK: ['id', 'nama_key', 'nama', 'var_kata', 'desain_id', 'oleh', 'tgl'],
  DTF_SETEL:  ['kunci', 'nilai'],
  DTF_ALIAS:  ['nama_key', 'desain_id', 'oleh', 'tgl'], // v1.1: nama desain lama (hasil gabung) -> desain tujuan
  DTF_UKURAN: ['id', 'desain_id', 'nama', 'pakai', 'min', 'cetak', 'stok', 'aktif', 'urut', 'dibuat', 'diubah', 'oleh'], // v1.2
  DTF_ANTRE:  ['id', 'tgl', 'sumber', 'desain_id', 'nama', 'rincian', 'qty', 'ket', 'oleh', 'status', 'tgl_selesai', 'ref']  // v1.2
};
const SETEL_DEF = { lead: 2, cadangan: 1, hariCetak: 7, hargaMeter: 0 };

function doGet() { return json_({ ok: true, app: 'Stok DTF', versi: VERSI }); }

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents || '{}'); } catch (err) { return json_({ ok: false, error: 'Permintaan tidak valid' }); }
  let me;
  try { me = auth_(req.tok); } catch (err) { return json_({ ok: false, error: String(err.message || err) }); }
  const aksi = req.aksi, p = req.data || {};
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
      case 'simpanDesain': hasil = simpanDesain_(p, me); break;
      case 'arsipDesain':  hasil = arsipDesain_(p, me); break;
      case 'simpanUkuran': hasil = simpanUkuran_(p, me); break;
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

/* ---------- versi & cache (pola sama dengan Nota Langganan) ---------- */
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
function js_(o) { const k = Object.keys(o || {}).filter(function (x) { return int_(o[x]); }); if (!k.length) return ''; const r = {}; k.forEach(function (x) { r[x] = int_(o[x]); }); return JSON.stringify(r); }
function jmlLain_(o) { let n = 0; Object.keys(o || {}).forEach(function (k) { n += int_(o[k]); }); return n; }

function desain_(id) {
  const L = baca_('DTF_DESAIN');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(id)) return L[i];
  throw new Error('Desain tidak ditemukan.');
}
/* v1.2: ukuran tambahan milik 1 desain */
function ukuranDesain_(desainId) { return baca_('DTF_UKURAN').filter(function (u) { return String(u.desain_id) === String(desainId); }); }
/* bersihkan isian ukuran tambahan: hanya ukuran milik desain ini, angka bulat ≥ 0 */
function lainBersih_(d, lain) {
  lain = jp_(lain); const out = {}, U = ukuranDesain_(d.id), ada = {};
  U.forEach(function (u) { ada[u.id] = u; });
  Object.keys(lain).forEach(function (k) {
    if (!ada[k]) throw new Error('Ukuran DTF tidak ditemukan untuk desain ini.');
    const n = Math.max(0, int_(lain[k])); if (n) out[k] = n;
  });
  return out;
}
function neg_(o) { const r = {}; Object.keys(o || {}).forEach(function (k) { r[k] = -int_(o[k]); }); return r; }

/* ubah stok Wonodadi + catat riwayat (lain = {id ukuran tambahan: perubahan}) */
function gerak_(d, jenis, s, xl, me, ref, ket, cek, lain) {
  d.stok_s = int_(d.stok_s) + s; d.stok_xl = int_(d.stok_xl) + xl;
  if (s) sel_('DTF_DESAIN', d._r, 'stok_s', d.stok_s);
  if (xl) sel_('DTF_DESAIN', d._r, 'stok_xl', d.stok_xl);
  lain = lain || {};
  const sisaL = {}, kunci = Object.keys(lain).filter(function (k) { return int_(lain[k]); });
  if (kunci.length) {
    const U = ukuranDesain_(d.id);
    kunci.forEach(function (k) {
      const u = U.filter(function (x) { return x.id === k; })[0];
      if (!u) throw new Error('Ukuran DTF tidak ditemukan.');
      u.stok = int_(u.stok) + int_(lain[k]);
      sel_('DTF_UKURAN', u._r, 'stok', u.stok);
      sisaL[k] = u.stok;
    });
  }
  tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: jenis, desain_id: d.id, s: s, xl: xl, sisa_s: d.stok_s, sisa_xl: d.stok_xl, ref: ref || '', ket: ket || '', oleh: oleh_(me), cek: cek ? 1 : '', dicek: '', lain: js_(lain), sisa_lain: kunci.length ? JSON.stringify(sisaL) : '' }]);
}

/* ---------- ambil semua (untuk layar) ---------- */
function ambil_() {
  const batas = geserHari_(-35), batas7 = geserHari_(-7);
  const desain = baca_('DTF_DESAIN'), kirim = baca_('DTF_KIRIM'), gerak = baca_('DTF_GERAK'), order = baca_('DTF_ORDER');
  const ukuran = baca_('DTF_UKURAN'), antre = baca_('DTF_ANTRE');
  /* SKU Peta SKU per desain (untuk ditampilkan) */
  const K = konteks_(petaBaca_(false)), skus = {}; let nPeta = 0;
  Object.keys(K.peta).forEach(function (sku) { const p = K.peta[sku]; if (JENIS_DTF.indexOf(p.jenis) < 0 || !p.desain) return; nPeta++; const id = K.byKey[norm_(p.desain)]; if (id) (skus[id] || (skus[id] = [])).push(sku); });
  const hasil = {}; // hasil cetak per meter per desain (semua riwayat, tanpa custom)
  kirim.forEach(function (k) {
    if (k.status === 'batal' || k.sumber === 'custom' || !k.desain_id) return;
    const h = hasil[k.desain_id] || (hasil[k.desain_id] = { pcs: 0, meter: 0, n: 0 });
    if (num_(k.meter) > 0) { h.pcs += int_(k.s) + int_(k.xl) + jmlLain_(jp_(k.lain)); h.meter += num_(k.meter); }
    h.n++;
  });
  const harian = {}; let mulai = ''; // v1.2: harian[desain][tgl] = {S:n, XL:n, idUkuran:n}
  order.forEach(function (o) {
    const t = String(o.tgl).slice(0, 10);
    if (!mulai || t < mulai) mulai = t;
    if (o.status !== 'potong' || t < batas) return;
    const h = harian[o.desain_id] || (harian[o.desain_id] = {}), x = h[t] || (h[t] = {}), uk = o.ukuran || 'S';
    x[uk] = (x[uk] || 0) + int_(o.qty);
  });
  const st = {}; baca_('DTF_SETEL').forEach(function (r) { st[r.kunci] = r.nilai; });
  const bersih = function (o) { delete o._r; return o; };
  return {
    desain: desain.map(function (d) { d.hasil = hasil[d.id] || { pcs: 0, meter: 0, n: 0 }; d.tipe = d.tipe || 'kaos'; d.skus = skus[d.id] || []; return bersih(d); }),
    ukuran: ukuran.map(bersih),
    antre: antre.filter(function (a) { return a.status === 'antre' || String(a.tgl).slice(0, 10) >= batas; }).map(bersih),
    nPeta: nPeta,
    kirim: kirim.filter(function (k) { return k.status === 'dikirim' || String(k.tgl).slice(0, 10) >= batas; }).map(bersih),
    gerak: gerak.filter(function (g) { return String(g.tgl).slice(0, 10) >= batas || (g.cek && !g.dicek); }).map(bersih),
    belum: order.filter(function (o) { return o.status === 'belum'; }).map(bersih),
    baru: order.filter(function (o) { return (o.status === 'potong' || o.status === 'kembali') && String(o.tgl).slice(0, 10) >= batas7; }).map(bersih),
    harian: harian, mulai: mulai,
    setel: { lead: num_(st.lead || SETEL_DEF.lead), cadangan: num_(st.cadangan || SETEL_DEF.cadangan), hariCetak: num_(st.hariCetak || SETEL_DEF.hariCetak), hargaMeter: num_(st.hargaMeter || SETEL_DEF.hargaMeter) },
    sinkronTerakhir: PropertiesService.getScriptProperties().getProperty('DTF_SINKRON') || '',
    kini: kini_(), versi: VERSI
  };
}
function riwayatOrder_(p) {
  const dari = String(p.dari || geserHari_(-30)), sampai = String(p.sampai || hariIni_());
  return baca_('DTF_ORDER').filter(function (o) {
    const t = String(o.tgl).slice(0, 10);
    return (o.status === 'potong' || o.status === 'kembali') && t >= dari && t <= sampai;
  }).map(function (o) { delete o._r; return o; });
}

/* ---------- desain ---------- */
function simpanDesain_(p, me) {
  if (!p.id) throw new Error('Desain baru dibuat dari Peta SKU (menu Retur). Isi nama desain di Peta SKU, lalu tekan Cek ulang Peta SKU.');
  if (String(p.gambar || '').length > 48000) throw new Error('Gambar terlalu besar.');
  const d = desain_(p.id);
  ['min_s', 'min_xl', 'cetak_s', 'cetak_xl'].forEach(function (k) { if (p[k] !== undefined) d[k] = Math.max(0, int_(p[k])); });
  if (p.catatan !== undefined) d.catatan = String(p.catatan).trim();
  if (p.gambar !== undefined) d.gambar = p.gambar;
  d.diubah = kini_();
  tulis_('DTF_DESAIN', d);
  return { id: d.id };
}
function arsipDesain_(p, me) {
  const d = desain_(p.id);
  d.aktif = p.buka ? 'aktif' : 'arsip'; d.diubah = kini_();
  tulis_('DTF_DESAIN', d);
  return {};
}
/* v1.2: tambah / ubah ukuran DTF tambahan untuk 1 desain */
function simpanUkuran_(p, me) {
  const d = desain_(p.desain_id);
  if (d.aktif === 'gabung') throw new Error('Desain ini sudah digabung ke desain lain.');
  if (d.tipe === 'topi') throw new Error('Desain khusus topi hanya punya 1 ukuran DTF.');
  const nama = String(p.nama || '').trim().slice(0, 30);
  if (!nama) throw new Error('Isi nama ukuran (mis. Dewasa).');
  if (/^(s|xl)$/i.test(nama)) throw new Error('S dan XL sudah ada sebagai ukuran bawaan. Pakai nama lain.');
  const pakai = (Array.isArray(p.pakai) ? p.pakai : String(p.pakai || '').split(',')).map(function (x) { return String(x).trim().toUpperCase(); }).filter(function (x) { return KODE_UK.indexOf(x) >= 0; });
  const aktif = p.aktif === false || p.aktif === 'nonaktif' ? 'nonaktif' : 'aktif';
  if (aktif === 'aktif' && !pakai.length) throw new Error('Pilih ukuran kaos yang memakai DTF ini.');
  const U = ukuranDesain_(d.id);
  U.forEach(function (u) {
    if (u.id === p.id) return;
    if (norm_(u.nama) === norm_(nama)) throw new Error('Nama ukuran "' + nama + '" sudah ada di desain ini.');
    if (aktif === 'aktif' && u.aktif !== 'nonaktif') {
      const bentrok = String(u.pakai || '').split(',').filter(function (k) { return pakai.indexOf(k) >= 0; });
      if (bentrok.length) throw new Error('Ukuran kaos ' + bentrok.join(', ') + ' sudah dipakai DTF "' + u.nama + '".');
    }
  });
  if (p.id) {
    const u = U.filter(function (x) { return x.id === p.id; })[0];
    if (!u) throw new Error('Ukuran tidak ditemukan.');
    u.nama = nama; u.pakai = pakai.join(','); u.min = Math.max(0, int_(p.min)); u.cetak = Math.max(0, int_(p.cetak)); u.aktif = aktif; u.diubah = kini_(); u.oleh = oleh_(me);
    tulis_('DTF_UKURAN', u);
    prosesBelum_(function (o) { return o.desain_id === d.id; }, me, '');
    return { id: u.id };
  }
  const id = uid_('u');
  tambah_('DTF_UKURAN', [{ id: id, desain_id: d.id, nama: nama, pakai: pakai.join(','), min: Math.max(0, int_(p.min)), cetak: Math.max(0, int_(p.cetak)), stok: 0, aktif: aktif, urut: U.length + 1, dibuat: kini_(), diubah: '', oleh: oleh_(me) }]);
  prosesBelum_(function (o) { return o.desain_id === d.id; }, me, '');
  return { id: id };
}

/* ---------- antrean perlu cetak manual (v1.2) ---------- */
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
  if (d.aktif !== 'aktif' && d.aktif !== '') throw new Error('Desain ini tidak aktif.');
  const s = Math.max(0, int_(p.s)), xl = d.tipe === 'topi' ? 0 : Math.max(0, int_(p.xl)), lain = lainBersih_(d, p.lain);
  const q = s + xl + jmlLain_(lain);
  if (!q) throw new Error('Isi jumlah yang mau dicetak.');
  const r = {}; if (s) r.S = s; if (xl) r.XL = xl; Object.keys(lain).forEach(function (k) { r[k] = lain[k]; });
  tambah_('DTF_ANTRE', [{ id: id, tgl: kini_(), sumber: 'marketplace', desain_id: d.id, nama: d.nama, rincian: JSON.stringify(r), qty: q, ket: String(p.ket || '').trim().slice(0, 120), oleh: oleh_(me), status: 'antre', tgl_selesai: '', ref: '' }]);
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
  const m = Math.max(0, num_(p.meter)), harga = hargaMeter_(), id = uid_('k');
  const a = p.antre_id ? antre_(p.antre_id) : null;
  if (a && a.status !== 'antre') throw new Error('Antrean ini sudah ' + (a.status === 'dicetak' ? 'dicetak' : 'dibatalkan') + '.');
  if (p.sumber === 'custom' || (a && a.sumber === 'custom')) {
    const q = Math.max(0, int_(p.qty));
    if (!q) throw new Error('Isi jumlah hasil cetak.');
    const nama = a ? a.nama + (a.rincian ? ' · ' + a.rincian : '') : String(p.nama || '').trim();
    if (!nama) throw new Error('Isi nama pemesan / desain.');
    tambah_('DTF_KIRIM', [{ id: id, tgl: kini_(), desain_id: '', s: q, xl: 0, meter: m || '', oleh: oleh_(me), status: 'dikirim', tgl_terima: '', terima_s: '', terima_xl: '', penerima: '', ket: String(p.ket || ''), lain: '', terima_lain: '', harga: harga || '', sumber: 'custom', nama_custom: nama, antre_id: a ? a.id : '' }]);
    if (a) { a.status = 'dicetak'; a.tgl_selesai = kini_(); a.ref = id; tulis_('DTF_ANTRE', a); }
    return { id: id };
  }
  const d = desain_(p.desain_id), s = Math.max(0, int_(p.s)), xl = d.tipe === 'topi' ? 0 : Math.max(0, int_(p.xl)), lain = lainBersih_(d, p.lain);
  if (!s && !xl && !jmlLain_(lain)) throw new Error('Isi jumlah hasil cetak.');
  if (a && String(a.desain_id) !== String(d.id)) throw new Error('Desain tidak sama dengan antrean.');
  tambah_('DTF_KIRIM', [{ id: id, tgl: kini_(), desain_id: d.id, s: s, xl: xl, meter: m || '', oleh: oleh_(me), status: 'dikirim', tgl_terima: '', terima_s: '', terima_xl: '', penerima: '', ket: String(p.ket || ''), lain: js_(lain), terima_lain: '', harga: harga || '', sumber: a ? 'manual' : '', nama_custom: '', antre_id: a ? a.id : '' }]);
  tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: 'cetak', desain_id: d.id, s: s, xl: xl, sisa_s: d.stok_s, sisa_xl: d.stok_xl, ref: id, ket: (m ? m + ' m' : '') + (p.ket ? ' · ' + p.ket : ''), oleh: oleh_(me), cek: '', dicek: '', lain: js_(lain), sisa_lain: '' }]);
  if (a) { a.status = 'dicetak'; a.tgl_selesai = kini_(); a.ref = id; tulis_('DTF_ANTRE', a); }
  return { id: id };
}
function kirim_(id) {
  const L = baca_('DTF_KIRIM');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(id)) return L[i];
  throw new Error('Data kiriman tidak ditemukan.');
}
function antreBuka_(k) { // cetakan dibatalkan -> antrean manual kembali menunggu
  if (!k.antre_id) return;
  try { const a = antre_(k.antre_id); if (a.status === 'dicetak' && a.ref === k.id) { a.status = 'antre'; a.tgl_selesai = ''; a.ref = ''; tulis_('DTF_ANTRE', a); } } catch (e) { }
}
function batalKirim_(p, me) {
  const k = kirim_(p.id);
  if (k.status !== 'dikirim') throw new Error('Kiriman ini sudah diterima, tidak bisa dibatalkan. Pakai Opname bila jumlahnya salah.');
  k.status = 'batal'; k.ket = (k.ket ? k.ket + ' · ' : '') + 'dibatalkan ' + oleh_(me);
  tulis_('DTF_KIRIM', k);
  if (k.desain_id) tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: 'batal', desain_id: k.desain_id, s: -int_(k.s), xl: -int_(k.xl), sisa_s: '', sisa_xl: '', ref: k.id, ket: 'Catatan cetak dibatalkan', oleh: oleh_(me), cek: '', dicek: '', lain: js_(neg_(jp_(k.lain))), sisa_lain: '' }]);
  antreBuka_(k);
  return {};
}
function terima_(p, me) {
  const k = kirim_(p.id);
  if (k.status !== 'dikirim') throw new Error('Kiriman ini sudah ' + (k.status === 'diterima' ? 'diterima' : 'dibatalkan') + '.');
  const s = Math.max(0, int_(p.s));
  if (k.sumber === 'custom' || !k.desain_id) { // custom: tidak masuk stok, cukup dicatat diterima
    k.status = 'diterima'; k.tgl_terima = kini_(); k.terima_s = s; k.terima_xl = 0; k.penerima = oleh_(me);
    if (s !== int_(k.s)) k.ket = (k.ket ? k.ket + ' · ' : '') + 'diterima ' + s + ' dari ' + int_(k.s);
    if (p.ket) k.ket = (k.ket ? k.ket + ' · ' : '') + String(p.ket);
    tulis_('DTF_KIRIM', k);
    return { selisih: s !== int_(k.s), custom: true };
  }
  const d = desain_(k.desain_id);
  const xl = Math.max(0, int_(p.xl)), lain = lainBersih_(d, p.lain), kl = jp_(k.lain);
  const ss = s - int_(k.s), sx = xl - int_(k.xl), sl = [];
  const semua = {}; Object.keys(kl).concat(Object.keys(lain)).forEach(function (x) { semua[x] = 1; });
  const U = ukuranDesain_(d.id), nmU = {}; U.forEach(function (u) { nmU[u.id] = u.nama; });
  Object.keys(semua).forEach(function (x) { const b = int_(lain[x]) - int_(kl[x]); if (b) sl.push((nmU[x] || '?') + ' ' + fmtSel_(b)); });
  const beda = ss !== 0 || sx !== 0 || sl.length > 0;
  k.status = 'diterima'; k.tgl_terima = kini_(); k.terima_s = s; k.terima_xl = xl; k.terima_lain = js_(lain); k.penerima = oleh_(me);
  if (p.ket) k.ket = (k.ket ? k.ket + ' · ' : '') + String(p.ket);
  tulis_('DTF_KIRIM', k);
  const bagian = []; if (ss) bagian.push('S ' + fmtSel_(ss)); if (sx) bagian.push('XL ' + fmtSel_(sx));
  gerak_(d, 'terima', s, xl, me, k.id, beda ? 'Selisih dari cetak: ' + bagian.concat(sl).join(', ') + (p.ket ? ' · ' + p.ket : '') : String(p.ket || ''), beda, lain);
  return { selisih: beda };
}
function fmtSel_(n) { return n > 0 ? '+' + n : String(n); }

/* ---------- reject & opname (Wonodadi) ---------- */
function reject_(p, me) {
  const d = desain_(p.desain_id), s = Math.max(0, int_(p.s)), xl = Math.max(0, int_(p.xl)), lain = lainBersih_(d, p.lain);
  if (!s && !xl && !jmlLain_(lain)) throw new Error('Isi jumlah DTF reject.');
  if (!String(p.alasan || '').trim()) throw new Error('Pilih alasan reject.');
  gerak_(d, 'reject', -s, -xl, me, '', String(p.alasan), false, neg_(lain));
  return {};
}
function opname_(p, me) {
  const d = desain_(p.desain_id), s = Math.max(0, int_(p.s)), xl = Math.max(0, int_(p.xl));
  const ds = s - int_(d.stok_s), dx = xl - int_(d.stok_xl);
  /* ukuran tambahan: p.lain = {id: jumlah sebenarnya} */
  const U = ukuranDesain_(d.id), isi = jp_(p.lain), dl = {}, ketL = [];
  Object.keys(isi).forEach(function (k) {
    const u = U.filter(function (x) { return x.id === k; })[0]; if (!u) throw new Error('Ukuran DTF tidak ditemukan.');
    const b = Math.max(0, int_(isi[k])) - int_(u.stok); if (b) { dl[k] = b; ketL.push(u.nama + ' ' + fmtSel_(b)); }
  });
  if (!ds && !dx && !ketL.length) { tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: 'opname', desain_id: d.id, s: 0, xl: 0, sisa_s: s, sisa_xl: xl, ref: '', ket: 'Cocok' + (p.ket ? ' · ' + p.ket : ''), oleh: oleh_(me), cek: '', dicek: '', lain: '', sisa_lain: '' }]); return {}; }
  /* stok awal (desain belum pernah punya gerak selain cetak) tidak perlu dicek Owner */
  const awal = !baca_('DTF_GERAK').some(function (g) { return g.desain_id === d.id && g.jenis !== 'cetak'; });
  const bagian = []; if (ds) bagian.push('S ' + fmtSel_(ds)); if (dx) bagian.push('XL ' + fmtSel_(dx));
  gerak_(d, 'opname', ds, dx, me, '', (awal ? 'Stok awal' : 'Koreksi ' + bagian.concat(ketL).join(', ')) + (p.ket ? ' · ' + p.ket : ''), !awal, dl);
  return {};
}

/* ---------- order marketplace → DTF keluar (lewat PETA SKU) ---------- */
const RE_UK = /(^|[^a-z0-9])(xxxxxl|xxxxl|xxxl|xxl|xl|xs|s|m|l|[2-6]xl|junior)(?=$|[^a-z0-9])/g;
const UKN_ = { xxxxxl: '5XL', xxxxl: '4XL', xxxl: '3XL', xxl: 'XXL', '2xl': 'XXL', '3xl': '3XL', '4xl': '4XL', '5xl': '5XL', '6xl': '5XL' };
/* v1.2: kode ukuran kaos dari teks variasi: 'A-M' (anak M), 'D-XL' (dewasa XL), 'J' (junior). '' = tidak dikenali */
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
/* aturan bawaan: S = kaos XS–M anak; XL = sisanya (L anak ke atas, Junior, semua dewasa) */
function dasarUk_(kode) { return kode === 'A-XS' || kode === 'A-S' || kode === 'A-M' ? 'S' : 'XL'; }
const skuK_ = function (s) { return String(s == null ? '' : s).trim().toUpperCase().slice(0, 60); };

/* Peta SKU dari spreadsheet Positif RETUR: { SKU: {jenis, desain} } — disimpan sementara 5 menit */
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
/* konteks pencocokan: peta, desain per nama (termasuk alias hasil gabung), desain aktif, ukuran tambahan */
function konteks_(peta) {
  const D = baca_('DTF_DESAIN'), byKey = {}, byId = {};
  D.forEach(function (d) { byId[d.id] = d; if (d.aktif !== 'gabung') byKey[norm_(d.nama)] = d.id; });
  baca_('DTF_ALIAS').forEach(function (a) { if (byId[a.desain_id]) byKey[a.nama_key] = a.desain_id; });
  const U = baca_('DTF_UKURAN'), ukId = {}, ukDs = {};
  U.forEach(function (u) { ukId[u.id] = u; (ukDs[u.desain_id] || (ukDs[u.desain_id] = [])).push(u); });
  return { peta: peta, byKey: byKey, byId: byId, D: D, U: U, ukId: ukId, ukDs: ukDs };
}
function segarK_(K) { const K2 = konteks_(K.peta); Object.keys(K2).forEach(function (k) { K[k] = K2[k]; }); }
/* buat desain baru untuk nama desain di Peta SKU yang belum ada di Stok DTF.
   v1.2: desain yang dijual sebagai kaos DAN topi otomatis dapat ukuran DTF "Topi" */
function desainDariPeta_(K, me) {
  const tipe = {}; // nama_key -> {nama, topi, lain}
  Object.keys(K.peta).forEach(function (sku) {
    const p = K.peta[sku]; if (JENIS_DTF.indexOf(p.jenis) < 0 || !p.desain) return;
    const k = norm_(p.desain), t = tipe[k] || (tipe[k] = { nama: p.desain, topi: 0, lain: 0 });
    if (p.jenis === 'Topi') t.topi++; else t.lain++;
  });
  const baru = [];
  Object.keys(tipe).forEach(function (k) {
    const t = tipe[k], tp = t.topi && !t.lain ? 'topi' : 'kaos', id = K.byKey[k];
    if (id) { const d = K.byId[id]; if ((d.tipe || 'kaos') !== tp && d.aktif !== 'gabung') { d.tipe = tp; sel_('DTF_DESAIN', d._r, 'tipe', tp); } return; }
    const nid = uid_('d') + baru.length;
    baru.push({ id: nid, nama: t.nama, gambar: '', min_s: 0, min_xl: 0, cetak_s: 0, cetak_xl: 0, stok_s: 0, stok_xl: 0, aktif: 'aktif', urut: K.D.length + baru.length + 1, catatan: '', dibuat: kini_(), diubah: '', tipe: tp });
    K.byKey[k] = nid;
  });
  if (baru.length) { tambah_('DTF_DESAIN', baru); segarK_(K); } /* baca ulang supaya baris baru punya nomor baris */
  /* ukuran Topi untuk desain campuran kaos + topi */
  const uBaru = [];
  Object.keys(tipe).forEach(function (k) {
    const t = tipe[k]; if (!(t.topi && t.lain)) return;
    const id = K.byKey[k], d = id && K.byId[id]; if (!d || d.aktif === 'gabung') return;
    const U = K.ukDs[id] || [];
    if (U.some(function (u) { return String(u.pakai || '').split(',').indexOf('TOPI') >= 0; })) return;
    uBaru.push({ id: uid_('u') + uBaru.length, desain_id: id, nama: U.some(function (u) { return norm_(u.nama) === 'topi'; }) ? 'Topi DTF' : 'Topi', pakai: 'TOPI', min: 0, cetak: 0, stok: 0, aktif: 'aktif', urut: U.length + 1, dibuat: kini_(), diubah: '', oleh: 'otomatis' });
  });
  if (uBaru.length) { tambah_('DTF_UKURAN', uBaru); segarK_(K); }
  return baru.length;
}
/* ukuran tambahan aktif milik desain yang memakai kode ukuran ini */
function ukTambahan_(K, desainId, kode) {
  const U = K.ukDs[desainId] || [];
  for (let i = 0; i < U.length; i++) if (U[i].aktif !== 'nonaktif' && String(U[i].pakai || '').split(',').indexOf(kode) >= 0) return U[i].id;
  return '';
}
/* nilai 1 baris order: status (potong/belum/non), desain, ukuran ('S', 'XL', atau id ukuran tambahan) */
function nilai_(K, o) {
  const sku = skuK_(o.sku);
  if (!sku) return { status: 'belum', desain_id: '', ukuran: '', ket: 'SKU kosong' };
  const p = K.peta[sku];
  if (!p) return { status: 'belum', desain_id: '', ukuran: '', ket: 'SKU belum dipetakan' };
  if (JENIS_DTF.indexOf(p.jenis) < 0 || !p.desain) return { status: 'non', desain_id: '', ukuran: '', ket: '' };
  const id = K.byKey[norm_(p.desain)], d = id && K.byId[id];
  if (!d) return { status: 'belum', desain_id: '', ukuran: '', ket: 'Desain belum ada' };
  if (d.aktif === 'arsip') return { status: 'belum', desain_id: d.id, ukuran: '', ket: 'Desain diarsipkan' };
  if (o.ukuran_manual) return { status: 'potong', desain_id: d.id, ukuran: o.ukuran_manual, ket: '' };
  if (d.tipe === 'topi') return { status: 'potong', desain_id: d.id, ukuran: 'S', ket: '' };
  if (p.jenis === 'Topi') {
    const t = ukTambahan_(K, d.id, 'TOPI');
    return t ? { status: 'potong', desain_id: d.id, ukuran: t, ket: '' } : { status: 'belum', desain_id: d.id, ukuran: '', ket: 'Ukuran tidak dikenali' };
  }
  const kode = kodeUk_(o.var, o.nama);
  if (!kode) return { status: 'belum', desain_id: d.id, ukuran: '', ket: 'Ukuran tidak dikenali' };
  return { status: 'potong', desain_id: d.id, ukuran: ukTambahan_(K, d.id, kode) || dasarUk_(kode), ket: '' };
}
function tambahDelta_(delta, id, uk, q) { const x = delta[id] || (delta[id] = {}); x[uk] = (x[uk] || 0) + q; }
function kurangi_(K, delta) {
  Object.keys(delta).forEach(function (id) {
    const d = K.byId[id], x = delta[id];
    if (x.S || x.XL) {
      d.stok_s = int_(d.stok_s) - (x.S || 0); d.stok_xl = int_(d.stok_xl) - (x.XL || 0);
      sel_('DTF_DESAIN', d._r, 'stok_s', d.stok_s); sel_('DTF_DESAIN', d._r, 'stok_xl', d.stok_xl);
    }
    Object.keys(x).forEach(function (k) {
      if (k === 'S' || k === 'XL') return;
      const u = K.ukId[k]; if (!u) return;
      u.stok = int_(u.stok) - x[k]; sel_('DTF_UKURAN', u._r, 'stok', u.stok);
    });
  });
}
/* Peta SKU berubah? -> buat desain baru + proses ulang order yang tertunda. Dipanggil saat layar dimuat. */
function cekPeta_(me, paksa) {
  const pr = PropertiesService.getScriptProperties();
  const peta = petaBaca_(paksa), h = hash_(JSON.stringify(peta)) + VERSI;
  if (!paksa && pr.getProperty('DTF_PETA') === h) return { baru: 0, potong: 0 };
  const lock = LockService.getScriptLock();
  try { lock.waitLock(25000); } catch (e) { return { baru: 0, potong: 0 }; }
  try {
    siapkan_();
    const K = konteks_(peta), baru = desainDariPeta_(K, me);
    const r = prosesBelum_(function () { return true; }, me, '', K);
    pr.setProperty('DTF_PETA', h);
    verNaik_();
    return { baru: baru, potong: r.potong, belum: r.belum };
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
  desainDariPeta_(K, me);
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
/* proses ulang baris "belum" (Peta SKU berubah / ukuran baru / ukuran dipilih manual) */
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
    if (v.status === o.status && v.desain_id === o.desain_id && v.ket === o.ket) return; // tidak berubah, tidak perlu ditulis
    o.status = v.status; o.desain_id = v.desain_id; o.ukuran = v.ukuran; o.ket = v.ket; o.oleh = oleh_(me);
    tulis_('DTF_ORDER', o);
  });
  kurangi_(K, delta);
  return { potong: potong, belum: belum };
}
function setUkuran_(p, me) {
  const L = baca_('DTF_ORDER').filter(function (o) { return o.kunci === p.kunci; })[0];
  if (!L) throw new Error('Baris order tidak ditemukan.');
  let uk = p.ukuran === 'S' ? 'S' : p.ukuran === 'XL' ? 'XL' : '';
  if (!uk && L.desain_id) { const U = ukuranDesain_(L.desain_id).filter(function (u) { return u.id === p.ukuran && u.aktif !== 'nonaktif'; })[0]; if (U) uk = U.id; }
  if (!uk) throw new Error('Ukuran tidak valid.');
  return prosesBelum_(function (o) { return o.kunci === p.kunci; }, me, uk);
}
/* baris order "belum" yang memang bukan DTF (mis. order lama tanpa SKU) -> diabaikan */
function abaikan_(p, me) {
  const L = baca_('DTF_ORDER').filter(function (o) { return o.status === 'belum' && (p.kunci ? o.kunci === p.kunci : skuK_(o.sku) === skuK_(p.sku) && !!p.sku); });
  if (!L.length) throw new Error('Baris order tidak ditemukan.');
  L.forEach(function (o) { o.status = 'non'; o.ket = 'Diabaikan ' + oleh_(me); tulis_('DTF_ORDER', o); });
  return { n: L.length };
}
/* gabung desain (ejaan nama beda di Peta SKU): stok, riwayat, ukuran tambahan, dan nama lama pindah ke desain tujuan */
function gabung_(p, me) {
  const a = desain_(p.dari), b = desain_(p.ke);
  if (a.id === b.id) throw new Error('Pilih desain tujuan yang berbeda.');
  if (b.aktif === 'gabung') throw new Error('Desain tujuan sudah digabung ke desain lain.');
  if ((a.tipe || 'kaos') !== (b.tipe || 'kaos')) throw new Error('Desain topi tidak bisa digabung dengan desain kaos.');
  /* ukuran tambahan: nama sama -> stok dijumlah; lainnya ikut pindah (dinonaktifkan bila ukuran kaosnya bentrok) */
  const Ua = ukuranDesain_(a.id), Ub = ukuranDesain_(b.id), pindahL = {};
  Ua.forEach(function (u) {
    const sama = Ub.filter(function (x) { return norm_(x.nama) === norm_(u.nama); })[0];
    if (sama) {
      if (int_(u.stok)) pindahL[sama.id] = (pindahL[sama.id] || 0) + int_(u.stok);
      u.stok = 0; u.aktif = 'nonaktif'; u.desain_id = b.id; u.nama = u.nama + ' (gabung)'; tulis_('DTF_UKURAN', u);
      return;
    }
    const pakaiB = []; Ub.forEach(function (x) { if (x.aktif !== 'nonaktif') String(x.pakai || '').split(',').forEach(function (k) { if (k) pakaiB.push(k); }); });
    if (String(u.pakai || '').split(',').some(function (k) { return pakaiB.indexOf(k) >= 0; })) u.aktif = 'nonaktif';
    u.desain_id = b.id; tulis_('DTF_UKURAN', u);
  });
  const s = int_(a.stok_s), x = int_(a.stok_xl);
  ['gambar', 'catatan'].forEach(function (k) { if (!b[k] && a[k]) b[k] = a[k]; });
  ['min_s', 'min_xl', 'cetak_s', 'cetak_xl'].forEach(function (k) { if (!int_(b[k]) && int_(a[k])) b[k] = a[k]; });
  b.diubah = kini_(); tulis_('DTF_DESAIN', b);
  ['DTF_KIRIM', 'DTF_GERAK', 'DTF_ORDER', 'DTF_ANTRE'].forEach(function (nama) {
    const sh = sh_(nama), n = sh.getLastRow(); if (n < 2) return;
    const c = TABEL[nama].indexOf('desain_id') + 1, R = sh.getRange(2, c, n - 1, 1), v = R.getValues();
    let ubah = false; v.forEach(function (r) { if (String(r[0]) === String(a.id)) { r[0] = b.id; ubah = true; } });
    if (ubah) R.setValues(v);
  });
  const AL = baca_('DTF_ALIAS');
  AL.forEach(function (r) { if (r.desain_id === a.id) sel_('DTF_ALIAS', r._r, 'desain_id', b.id); });
  tambah_('DTF_ALIAS', [{ nama_key: norm_(a.nama), desain_id: b.id, oleh: oleh_(me), tgl: kini_() }]);
  a.aktif = 'gabung'; a.stok_s = 0; a.stok_xl = 0; a.catatan = 'Digabung ke ' + b.nama; a.diubah = kini_(); tulis_('DTF_DESAIN', a);
  const b2 = desain_(b.id);
  gerak_(b2, 'gabung', s, x, me, a.id, 'Gabung dari "' + a.nama + '"', false, pindahL);
  prosesBelum_(function () { return true; }, me, '');
  return {};
}
/* order batal/retur sebelum dipress: stok DTF dikembalikan */
function kembali_(p, me) {
  const L = baca_('DTF_ORDER');
  let o = null; for (let i = 0; i < L.length; i++) if (L[i].kunci === p.kunci) { o = L[i]; break; }
  if (!o) throw new Error('Baris order tidak ditemukan.');
  if (o.status !== 'potong') throw new Error('Baris ini tidak memotong stok.');
  o.status = 'kembali'; o.ket = String(p.alasan || 'Dikembalikan'); o.oleh = oleh_(me);
  tulis_('DTF_ORDER', o);
  const d = desain_(o.desain_id), q = int_(o.qty), uk = o.ukuran || 'S', lain = {};
  if (uk !== 'S' && uk !== 'XL') lain[uk] = q;
  gerak_(d, 'kembali', uk === 'S' ? q : 0, uk === 'XL' ? q : 0, me, o.no, o.toko + ' · ' + o.no + (p.alasan ? ' · ' + p.alasan : ''), false, lain);
  return {};
}
function dicek_(p, me) {
  if (me.role !== 'owner' && me.role !== 'admin') throw new Error('Hanya Owner/Admin yang menandai sudah dicek.');
  const L = baca_('DTF_GERAK');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(p.id)) { sel_('DTF_GERAK', L[i]._r, 'dicek', oleh_(me) + ' ' + kini_().slice(0, 16).replace('T', ' ')); return {}; }
  throw new Error('Catatan tidak ditemukan.');
}
function setel_(p, me) {
  const sh = sh_('DTF_SETEL'), L = baca_('DTF_SETEL'), m = {}, adm = me.role === 'owner' || me.role === 'admin';
  L.forEach(function (r) { m[r.kunci] = r; });
  if (p.hargaMeter !== undefined && !adm) throw new Error('Harga film per meter hanya bisa diubah Owner/Admin.');
  ['lead', 'cadangan', 'hariCetak', 'hargaMeter'].forEach(function (k) {
    if (p[k] === undefined) return;
    const v = k === 'hargaMeter' ? Math.max(0, Math.round(num_(p[k]))) : Math.max(0, Math.min(60, num_(p[k])));
    if (m[k]) sh.getRange(m[k]._r, 2).setValue(v); else tambah_('DTF_SETEL', [{ kunci: k, nilai: v }]);
  });
  return {};
}
/* hapus data lama (sekali sehari). Baris ditambah berurutan, jadi data lama ada di atas. */
function bersihkan_() {
  const pr = PropertiesService.getScriptProperties(), hi = hariIni_();
  if (pr.getProperty('DTF_BERSIH') === hi) return;
  pr.setProperty('DTF_BERSIH', hi);
  [['DTF_ORDER', SIMPAN_ORDER_HARI, 2], ['DTF_GERAK', SIMPAN_GERAK_HARI, 2]].forEach(function (x) {
    const sh = sh_(x[0]), n = sh.getLastRow(); if (n < 2) return;
    const batas = geserHari_(-x[1]), tg = sh.getRange(2, x[2], n - 1, 1).getValues();
    let k = 0; while (k < tg.length && String(tg[k][0]).slice(0, 10) < batas && String(tg[k][0]) !== '') k++;
    if (x[0] === 'DTF_GERAK' && k) { // catatan yang belum dicek Owner tidak ikut dihapus
      const v = sh.getRange(2, 1, k, TABEL.DTF_GERAK.length).getValues(), ci = TABEL.DTF_GERAK.indexOf('cek'), di = TABEL.DTF_GERAK.indexOf('dicek');
      for (let i = 0; i < k; i++) if (v[i][ci] && !v[i][di]) { k = i; break; }
    }
    if (k > 0) sh.deleteRows(2, k);
  });
}
