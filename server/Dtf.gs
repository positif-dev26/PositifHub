/**
 * Server Stok DTF — Positif Clothing  (v1.0 · 18 Des 2026)
 * Stok DTF marketplace: cetak di Kedawung → kirim → terima di Wonodadi → keluar otomatis dari order marketplace.
 *
 * Login memakai akun Positif POS: setiap permintaan membawa token login, server ini mengeceknya
 * ke server Positif POS (fn 'whoami'). Boleh dibuka: Owner, Admin, atau akun berizin 'app_dtf'.
 * Ambil order marketplace (sinkron): juga boleh Supervisor (yang mengunggah file "perlu dikirim").
 *
 * Cara pasang:
 * 1. Buat Google Spreadsheet baru, beri nama "Positif DTF".
 * 2. Ekstensi → Apps Script → hapus isi Code.gs → tempel seluruh file ini → Simpan.
 * 3. Terapkan → Deployment baru → Jenis: Aplikasi web
 *    Jalankan sebagai: Saya · Akses: Siapa saja → Terapkan → izinkan akses → salin URL /exec.
 * 4. Tempel URL itu di dtf-sync.js (baris DTF_API), lalu unggah dtf-sync.js ke PositifHub.
 * Tab dibuat otomatis saat pertama dipakai: DTF_DESAIN, DTF_KIRIM, DTF_GERAK, DTF_ORDER, DTF_PRODUK, DTF_SETEL.
 *
 * Ukuran DTF: S = kaos S–M anak · XL = kaos L anak sampai semua ukuran dewasa. 1 kaos = 1 DTF.
 */
const POS_API = 'https://script.google.com/macros/s/AKfycbwUEqf4lS9mn3Gdyo3vpDmTl3u9gxQzIEIf83dJMeopMDDQpHu_-pcG9puoPFHfMOOBkA/exec';
const TZ = 'Asia/Jakarta';
const VERSI = '1.0';
const SIMPAN_ORDER_HARI = 70;   // baris order lebih lama dari ini dihapus
const SIMPAN_GERAK_HARI = 120;  // riwayat gerak stok lebih lama dari ini dihapus

const TABEL = {
  DTF_DESAIN: ['id', 'nama', 'gambar', 'min_s', 'min_xl', 'cetak_s', 'cetak_xl', 'stok_s', 'stok_xl', 'aktif', 'urut', 'catatan', 'dibuat', 'diubah'],
  DTF_KIRIM:  ['id', 'tgl', 'desain_id', 's', 'xl', 'meter', 'oleh', 'status', 'tgl_terima', 'terima_s', 'terima_xl', 'penerima', 'ket'],
  DTF_GERAK:  ['id', 'tgl', 'jenis', 'desain_id', 's', 'xl', 'sisa_s', 'sisa_xl', 'ref', 'ket', 'oleh', 'cek', 'dicek'],
  DTF_ORDER:  ['kunci', 'tgl', 'hk', 'toko', 'no', 'nama', 'var', 'qty', 'desain_id', 'ukuran', 'status', 'ket', 'oleh'],
  DTF_PRODUK: ['id', 'nama_key', 'nama', 'var_kata', 'desain_id', 'oleh', 'tgl'],
  DTF_SETEL:  ['kunci', 'nilai']
};
const SETEL_DEF = { lead: 2, cadangan: 1, hariCetak: 7 };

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
      case 'catatCetak':   hasil = catatCetak_(p, me); break;
      case 'batalKirim':   hasil = batalKirim_(p, me); break;
      case 'terima':       hasil = terima_(p, me); break;
      case 'reject':       hasil = reject_(p, me); break;
      case 'opname':       hasil = opname_(p, me); break;
      case 'sinkron':      hasil = sinkron_(p, me); break;
      case 'pasangProduk': hasil = pasangProduk_(p, me); break;
      case 'hapusPasang':  hasil = hapusPasang_(p, me); break;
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
  if (pr.getProperty('DTF_SIAP') === '1' && sh_('DTF_SETEL')) return;
  Object.keys(TABEL).forEach(function (nama) {
    let sh = sh_(nama);
    if (!sh) {
      sh = ss_().insertSheet(nama);
      sh.getRange(1, 1, 1, TABEL[nama].length).setValues([TABEL[nama]]).setFontWeight('bold');
      sh.setFrozenRows(1);
      sh.getRange(1, 1, sh.getMaxRows(), TABEL[nama].length).setNumberFormat('@'); // semua teks: tanggal & no. pesanan tidak diubah Sheets
    } else if (sh.getLastColumn() < TABEL[nama].length) {
      sh.getRange(1, 1, 1, TABEL[nama].length).setValues([TABEL[nama]]).setFontWeight('bold');
    }
  });
  const d = sh_('Sheet1') || sh_('Lembar1'); if (d && ss_().getSheets().length > 1 && d.getLastRow() === 0) ss_().deleteSheet(d);
  pr.setProperty('DTF_SIAP', '1');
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

function desain_(id) {
  const L = baca_('DTF_DESAIN');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(id)) return L[i];
  throw new Error('Desain tidak ditemukan.');
}
/* ubah stok Wonodadi + catat riwayat */
function gerak_(d, jenis, s, xl, me, ref, ket, cek) {
  d.stok_s = int_(d.stok_s) + s; d.stok_xl = int_(d.stok_xl) + xl;
  sel_('DTF_DESAIN', d._r, 'stok_s', d.stok_s); sel_('DTF_DESAIN', d._r, 'stok_xl', d.stok_xl);
  tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: jenis, desain_id: d.id, s: s, xl: xl, sisa_s: d.stok_s, sisa_xl: d.stok_xl, ref: ref || '', ket: ket || '', oleh: oleh_(me), cek: cek ? 1 : '', dicek: '' }]);
}

/* ---------- ambil semua (untuk layar) ---------- */
function ambil_() {
  const batas = geserHari_(-35), batas7 = geserHari_(-7);
  const desain = baca_('DTF_DESAIN'), kirim = baca_('DTF_KIRIM'), gerak = baca_('DTF_GERAK'), order = baca_('DTF_ORDER'), produk = baca_('DTF_PRODUK');
  const hasil = {}; // hasil cetak per meter per desain (semua riwayat)
  kirim.forEach(function (k) {
    if (k.status === 'batal') return;
    const h = hasil[k.desain_id] || (hasil[k.desain_id] = { pcs: 0, meter: 0, n: 0 });
    if (num_(k.meter) > 0) { h.pcs += int_(k.s) + int_(k.xl); h.meter += num_(k.meter); }
    h.n++;
  });
  const harian = {}; let mulai = '';
  order.forEach(function (o) {
    const t = String(o.tgl).slice(0, 10);
    if (!mulai || t < mulai) mulai = t;
    if (o.status !== 'potong' || t < batas) return;
    const h = harian[o.desain_id] || (harian[o.desain_id] = {}), x = h[t] || (h[t] = [0, 0]);
    if (o.ukuran === 'S') x[0] += int_(o.qty); else x[1] += int_(o.qty);
  });
  const st = {}; baca_('DTF_SETEL').forEach(function (r) { st[r.kunci] = r.nilai; });
  const bersih = function (o) { delete o._r; return o; };
  return {
    desain: desain.map(function (d) { d.hasil = hasil[d.id] || { pcs: 0, meter: 0, n: 0 }; return bersih(d); }),
    kirim: kirim.filter(function (k) { return k.status === 'dikirim' || String(k.tgl).slice(0, 10) >= batas; }).map(bersih),
    gerak: gerak.filter(function (g) { return String(g.tgl).slice(0, 10) >= batas || (g.cek && !g.dicek); }).map(bersih),
    produk: produk.map(bersih),
    belum: order.filter(function (o) { return o.status === 'belum'; }).map(bersih),
    baru: order.filter(function (o) { return (o.status === 'potong' || o.status === 'kembali') && String(o.tgl).slice(0, 10) >= batas7; }).map(bersih),
    harian: harian, mulai: mulai,
    setel: { lead: num_(st.lead || SETEL_DEF.lead), cadangan: num_(st.cadangan || SETEL_DEF.cadangan), hariCetak: num_(st.hariCetak || SETEL_DEF.hariCetak) },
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
  const nama = String(p.nama || '').trim();
  if (!nama) throw new Error('Nama desain wajib diisi.');
  const L = baca_('DTF_DESAIN');
  if (L.some(function (d) { return norm_(d.nama) === norm_(nama) && String(d.id) !== String(p.id || '') && d.aktif !== 'arsip'; })) throw new Error('Nama desain "' + nama + '" sudah ada.');
  if (String(p.gambar || '').length > 48000) throw new Error('Gambar terlalu besar.');
  if (p.id) {
    const d = desain_(p.id);
    ['nama', 'min_s', 'min_xl', 'cetak_s', 'cetak_xl', 'catatan'].forEach(function (k) { if (p[k] !== undefined) d[k] = k === 'nama' || k === 'catatan' ? String(p[k]).trim() : Math.max(0, int_(p[k])); });
    if (p.gambar !== undefined) d.gambar = p.gambar;
    d.diubah = kini_();
    tulis_('DTF_DESAIN', d);
    return { id: d.id };
  }
  const id = uid_('d');
  tambah_('DTF_DESAIN', [{ id: id, nama: nama, gambar: p.gambar || '', min_s: Math.max(0, int_(p.min_s)), min_xl: Math.max(0, int_(p.min_xl)), cetak_s: Math.max(0, int_(p.cetak_s)), cetak_xl: Math.max(0, int_(p.cetak_xl)), stok_s: 0, stok_xl: 0, aktif: 'aktif', urut: L.length + 1, catatan: String(p.catatan || ''), dibuat: kini_(), diubah: '' }]);
  return { id: id };
}
function arsipDesain_(p, me) {
  const d = desain_(p.id);
  d.aktif = p.buka ? 'aktif' : 'arsip'; d.diubah = kini_();
  tulis_('DTF_DESAIN', d);
  return {};
}

/* ---------- cetak → kirim → terima ---------- */
function catatCetak_(p, me) {
  const d = desain_(p.desain_id), s = Math.max(0, int_(p.s)), xl = Math.max(0, int_(p.xl)), m = Math.max(0, num_(p.meter));
  if (!s && !xl) throw new Error('Isi jumlah hasil cetak (S atau XL).');
  const id = uid_('k');
  tambah_('DTF_KIRIM', [{ id: id, tgl: kini_(), desain_id: d.id, s: s, xl: xl, meter: m || '', oleh: oleh_(me), status: 'dikirim', tgl_terima: '', terima_s: '', terima_xl: '', penerima: '', ket: String(p.ket || '') }]);
  tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: 'cetak', desain_id: d.id, s: s, xl: xl, sisa_s: d.stok_s, sisa_xl: d.stok_xl, ref: id, ket: (m ? m + ' m' : '') + (p.ket ? ' · ' + p.ket : ''), oleh: oleh_(me), cek: '', dicek: '' }]);
  return { id: id };
}
function kirim_(id) {
  const L = baca_('DTF_KIRIM');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(id)) return L[i];
  throw new Error('Data kiriman tidak ditemukan.');
}
function batalKirim_(p, me) {
  const k = kirim_(p.id);
  if (k.status !== 'dikirim') throw new Error('Kiriman ini sudah diterima, tidak bisa dibatalkan. Pakai Opname bila jumlahnya salah.');
  k.status = 'batal'; k.ket = (k.ket ? k.ket + ' · ' : '') + 'dibatalkan ' + oleh_(me);
  tulis_('DTF_KIRIM', k);
  tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: 'batal', desain_id: k.desain_id, s: -int_(k.s), xl: -int_(k.xl), sisa_s: '', sisa_xl: '', ref: k.id, ket: 'Catatan cetak dibatalkan', oleh: oleh_(me), cek: '', dicek: '' }]);
  return {};
}
function terima_(p, me) {
  const k = kirim_(p.id);
  if (k.status !== 'dikirim') throw new Error('Kiriman ini sudah ' + (k.status === 'diterima' ? 'diterima' : 'dibatalkan') + '.');
  const s = Math.max(0, int_(p.s)), xl = Math.max(0, int_(p.xl));
  const ss = s - int_(k.s), sx = xl - int_(k.xl), beda = ss !== 0 || sx !== 0;
  k.status = 'diterima'; k.tgl_terima = kini_(); k.terima_s = s; k.terima_xl = xl; k.penerima = oleh_(me);
  if (p.ket) k.ket = (k.ket ? k.ket + ' · ' : '') + String(p.ket);
  tulis_('DTF_KIRIM', k);
  const d = desain_(k.desain_id);
  gerak_(d, 'terima', s, xl, me, k.id, beda ? 'Selisih dari cetak: S ' + fmtSel_(ss) + ', XL ' + fmtSel_(sx) + (p.ket ? ' · ' + p.ket : '') : String(p.ket || ''), beda);
  return { selisih: beda };
}
function fmtSel_(n) { return n > 0 ? '+' + n : String(n); }

/* ---------- reject & opname (Wonodadi) ---------- */
function reject_(p, me) {
  const d = desain_(p.desain_id), s = Math.max(0, int_(p.s)), xl = Math.max(0, int_(p.xl));
  if (!s && !xl) throw new Error('Isi jumlah DTF reject.');
  if (!String(p.alasan || '').trim()) throw new Error('Pilih alasan reject.');
  gerak_(d, 'reject', -s, -xl, me, '', String(p.alasan), false);
  return {};
}
function opname_(p, me) {
  const d = desain_(p.desain_id), s = Math.max(0, int_(p.s)), xl = Math.max(0, int_(p.xl));
  const ds = s - int_(d.stok_s), dx = xl - int_(d.stok_xl);
  if (!ds && !dx) { tambah_('DTF_GERAK', [{ id: uid_('g'), tgl: kini_(), jenis: 'opname', desain_id: d.id, s: 0, xl: 0, sisa_s: s, sisa_xl: xl, ref: '', ket: 'Cocok' + (p.ket ? ' · ' + p.ket : ''), oleh: oleh_(me), cek: '', dicek: '' }]); return {}; }
  /* stok awal (desain belum pernah punya gerak) tidak perlu dicek Owner */
  const awal = !baca_('DTF_GERAK').some(function (g) { return g.desain_id === d.id && g.jenis !== 'cetak'; });
  gerak_(d, 'opname', ds, dx, me, '', (awal ? 'Stok awal' : 'Koreksi S ' + fmtSel_(ds) + ', XL ' + fmtSel_(dx)) + (p.ket ? ' · ' + p.ket : ''), !awal);
  return {};
}

/* ---------- order marketplace → DTF keluar ---------- */
const RE_UK = /(^|[^a-z0-9])(xxxxl|xxxl|xxl|xl|xs|s|m|l|[2-6]xl)(?=$|[^a-z0-9])/g;
/* ukuran DTF dari teks variasi: S = S–M anak; XL = L anak ke atas & semua dewasa. '' = tidak dikenali */
function ukuran_(v, nama) {
  const t = norm_(v), n = norm_(nama);
  let anak = /kid|anak/.test(t), dewasa = /dewasa|adult/.test(t);
  if (!anak && !dewasa) { if (/kid|anak|bayi|balita/.test(n) && !/dewasa/.test(n)) anak = true; else if (/dewasa/.test(n) && !/kid|anak/.test(n)) dewasa = true; }
  const m = t.replace(/kids?|anak|dewasa|adult/g, ' ').match(RE_UK);
  if (!m) return '';
  const uk = m[m.length - 1].replace(/^[^a-z0-9]/, '');
  if (dewasa) return 'XL';
  if (anak) return (uk === 's' || uk === 'm' || uk === 'xs') ? 'S' : 'XL';
  return '';
}
/* sisa teks variasi setelah ukuran dibuang = warna/motif (dipakai untuk pasang desain per variasi) */
function motif_(v) {
  return norm_(String(v || '').toLowerCase().replace(/kids?|anak|dewasa|adult/g, ' ').replace(RE_UK, ' ').replace(/[,;:\-\/|·()\[\]]+/g, ' '));
}
/* desain untuk 1 baris order: id desain, '-' (bukan DTF), atau null (belum dipasang) */
function cocok_(peta, nama, v) {
  const nk = norm_(nama), L = peta[nk];
  if (!L) return null;
  const mo = motif_(v);
  for (let i = 0; i < L.length; i++) if (L[i].var_kata && L[i].var_kata === mo) return String(L[i].desain_id);
  for (let i = 0; i < L.length; i++) if (L[i].var_kata && mo.indexOf(L[i].var_kata) >= 0) return String(L[i].desain_id);
  for (let i = 0; i < L.length; i++) if (!L[i].var_kata) return String(L[i].desain_id);
  return null;
}
function petaProduk_() {
  const m = {};
  baca_('DTF_PRODUK').forEach(function (r) { (m[r.nama_key] || (m[r.nama_key] = [])).push(r); });
  return m;
}
/* nilai 1 baris order: status, desain, ukuran */
function nilai_(peta, aktif, o) {
  const id = cocok_(peta, o.nama, o.var);
  if (id === null) return { status: 'belum', desain_id: '', ukuran: '', ket: peta[norm_(o.nama)] ? 'Variasi belum dipasang' : 'Produk belum dipasang' };
  if (id === '-') return { status: 'non', desain_id: '', ukuran: '', ket: '' };
  if (!aktif[id]) return { status: 'belum', desain_id: '', ukuran: '', ket: 'Desain sudah diarsipkan' };
  const uk = o.ukuran_manual || ukuran_(o.var, o.nama);
  if (!uk) return { status: 'belum', desain_id: id, ukuran: '', ket: 'Ukuran tidak dikenali' };
  return { status: 'potong', desain_id: id, ukuran: uk, ket: '' };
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
    if (!agg[k]) { agg[k] = { kunci: k, toko: toko, no: no, nama: String(r.nama || ''), var: String(r.var || ''), qty: 0 }; urut.push(k); }
    agg[k].qty += Math.max(1, int_(r.qty));
  });
  if (!urut.length) return { baru: 0, potong: 0, belum: 0, ubah: false };
  const peta = petaProduk_(), D = baca_('DTF_DESAIN'), aktif = {}, byId = {};
  D.forEach(function (d) { byId[d.id] = d; if (d.aktif !== 'arsip') aktif[d.id] = 1; });
  const delta = {}, simpan = []; let potong = 0, belum = 0;
  const t = kini_(), hk = String(p.hk || '');
  urut.forEach(function (k) {
    const o = agg[k], v = nilai_(peta, aktif, o);
    if (v.status === 'potong') { const x = delta[v.desain_id] || (delta[v.desain_id] = [0, 0]); x[v.ukuran === 'S' ? 0 : 1] += o.qty; potong += o.qty; }
    if (v.status === 'belum') belum++;
    simpan.push({ kunci: k, tgl: t, hk: hk, toko: o.toko, no: o.no, nama: o.nama, var: o.var, qty: o.qty, desain_id: v.desain_id, ukuran: v.ukuran, status: v.status, ket: v.ket, oleh: oleh_(me) });
  });
  tambah_('DTF_ORDER', simpan);
  Object.keys(delta).forEach(function (id) {
    const d = byId[id];
    d.stok_s = int_(d.stok_s) - delta[id][0]; d.stok_xl = int_(d.stok_xl) - delta[id][1];
    sel_('DTF_DESAIN', d._r, 'stok_s', d.stok_s); sel_('DTF_DESAIN', d._r, 'stok_xl', d.stok_xl);
  });
  return { baru: simpan.length, potong: potong, belum: belum };
}
/* proses ulang baris "belum" (setelah produk dipasang / ukuran dipilih) */
function prosesBelum_(filter, me, ukuranManual) {
  const L = baca_('DTF_ORDER').filter(function (o) { return o.status === 'belum' && filter(o); });
  if (!L.length) return { potong: 0, belum: 0 };
  const peta = petaProduk_(), D = baca_('DTF_DESAIN'), aktif = {}, byId = {};
  D.forEach(function (d) { byId[d.id] = d; if (d.aktif !== 'arsip') aktif[d.id] = 1; });
  const delta = {}; let potong = 0, belum = 0;
  L.forEach(function (o) {
    if (ukuranManual) o.ukuran_manual = ukuranManual;
    const v = nilai_(peta, aktif, o);
    delete o.ukuran_manual;
    if (v.status === 'potong') { const x = delta[v.desain_id] || (delta[v.desain_id] = [0, 0]); x[v.ukuran === 'S' ? 0 : 1] += int_(o.qty); potong += int_(o.qty); }
    if (v.status === 'belum') belum++;
    o.status = v.status; o.desain_id = v.desain_id; o.ukuran = v.ukuran; o.ket = v.ket; o.oleh = oleh_(me);
    tulis_('DTF_ORDER', o);
  });
  Object.keys(delta).forEach(function (id) {
    const d = byId[id];
    d.stok_s = int_(d.stok_s) - delta[id][0]; d.stok_xl = int_(d.stok_xl) - delta[id][1];
    sel_('DTF_DESAIN', d._r, 'stok_s', d.stok_s); sel_('DTF_DESAIN', d._r, 'stok_xl', d.stok_xl);
  });
  return { potong: potong, belum: belum };
}
/* pasang produk marketplace ke desain. p.peta = [{var_kata:'' | motif, desain_id: id | '-'}] */
function pasangProduk_(p, me) {
  const nama = String(p.nama || '').trim(), nk = norm_(nama);
  if (!nk) throw new Error('Nama produk kosong.');
  const peta = (Array.isArray(p.peta) ? p.peta : []).filter(function (x) { return x && x.desain_id; });
  if (!peta.length) throw new Error('Pilih desain atau "Bukan DTF".');
  hapusPasang_({ nama: nama }, me);
  tambah_('DTF_PRODUK', peta.map(function (x) { return { id: uid_('p'), nama_key: nk, nama: nama, var_kata: norm_(x.var_kata || ''), desain_id: String(x.desain_id), oleh: oleh_(me), tgl: kini_() }; }));
  return prosesBelum_(function (o) { return norm_(o.nama) === nk; }, me);
}
function hapusPasang_(p, me) {
  const nk = norm_(p.nama), sh = sh_('DTF_PRODUK');
  const rs = baca_('DTF_PRODUK').filter(function (r) { return r.nama_key === nk; }).map(function (r) { return r._r; }).sort(function (a, b) { return b - a; });
  rs.forEach(function (r) { sh.deleteRow(r); });
  return {};
}
function setUkuran_(p, me) {
  const uk = p.ukuran === 'S' ? 'S' : p.ukuran === 'XL' ? 'XL' : '';
  if (!uk) throw new Error('Ukuran tidak valid.');
  return prosesBelum_(function (o) { return o.kunci === p.kunci; }, me, uk);
}
/* order batal/retur sebelum dipress: stok DTF dikembalikan */
function kembali_(p, me) {
  const L = baca_('DTF_ORDER');
  let o = null; for (let i = 0; i < L.length; i++) if (L[i].kunci === p.kunci) { o = L[i]; break; }
  if (!o) throw new Error('Baris order tidak ditemukan.');
  if (o.status !== 'potong') throw new Error('Baris ini tidak memotong stok.');
  o.status = 'kembali'; o.ket = String(p.alasan || 'Dikembalikan'); o.oleh = oleh_(me);
  tulis_('DTF_ORDER', o);
  const d = desain_(o.desain_id), q = int_(o.qty);
  gerak_(d, 'kembali', o.ukuran === 'S' ? q : 0, o.ukuran === 'S' ? 0 : q, me, o.no, o.toko + ' · ' + o.no + (p.alasan ? ' · ' + p.alasan : ''), false);
  return {};
}
function dicek_(p, me) {
  if (me.role !== 'owner' && me.role !== 'admin') throw new Error('Hanya Owner/Admin yang menandai sudah dicek.');
  const L = baca_('DTF_GERAK');
  for (let i = 0; i < L.length; i++) if (String(L[i].id) === String(p.id)) { sel_('DTF_GERAK', L[i]._r, 'dicek', oleh_(me) + ' ' + kini_().slice(0, 16).replace('T', ' ')); return {}; }
  throw new Error('Catatan tidak ditemukan.');
}
function setel_(p, me) {
  const sh = sh_('DTF_SETEL'), L = baca_('DTF_SETEL'), m = {};
  L.forEach(function (r) { m[r.kunci] = r; });
  ['lead', 'cadangan', 'hariCetak'].forEach(function (k) {
    if (p[k] === undefined) return;
    const v = Math.max(0, Math.min(60, num_(p[k])));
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
