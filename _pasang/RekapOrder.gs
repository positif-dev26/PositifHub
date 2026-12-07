/**
 * POSITIF — REKAP ORDER CUSTOM · API (Google Apps Script)
 * ------------------------------------------------------------------
 * Cara pasang singkat (lengkapnya di PANDUAN):
 *  1. Buat Google Sheet baru di akun bisnis, mis. "DATABASE REKAP ORDER CUSTOM".
 *  2. Extensions > Apps Script, hapus isi Code.gs, tempel seluruh file ini, Simpan.
 *  3. Pilih fungsi "setup" lalu Run (izinkan akses Sheet & Drive).
 *  4. Deploy > New deployment > Web app
 *       Execute as: Me   |   Who has access: Anyone
 *     Salin URL Web app (berakhiran /exec) ke aplikasi HTML.
 *  Setiap kali kode ini diubah: Deploy > Manage deployments > Edit > Version: New.
 *
 *  LOGIN IKUT POSITIF POS
 *  Tidak ada PIN. Aplikasi mengirim tiket login Positif POS; server ini menanyakan ke server POS
 *  (perintah whoami) siapa pemiliknya. Yang boleh masuk: admin POS, atau akun dengan izin
 *  "Rekap order: Admin Kedawung" / "Rekap order: Admin Wonodadi". Semuanya akses penuh.
 *  Setiap perubahan tercatat dengan nama akun POS (kolom updatedBy & lembar LOG).
 *  Kolom baru (No. WA, diskon, DP, pelunasan, nota) ditambahkan otomatis di ujung kanan sheet.
 * ------------------------------------------------------------------
 */

const TABEL = {
  ORDER: ['no', 'no5', 'toko', 'platform', 'sumber', 'deadline', 'dibuat', 'username', 'catatanPembeli',
    'jasaDesain', 'totalBayar', 'status', 'catatan', 'files', 'cekShopee', 'tglKirim',
    'createdAt', 'createdBy', 'updatedAt', 'updatedBy',
    'noWa', 'diskon', 'dp', 'dpAt', 'dpBy', 'bayarLunas', 'lunasAt', 'lunasBy', 'notaAt', 'notaBy'],
  ITEM: ['kunci', 'no', 'bahan', 'skuRaw', 'namaProduk', 'variasi', 'potong', 'ukuran', 'jumlah', 'harga',
    'subtotal', 'label', 'namaDesain', 'pencetak', 'tglKeVendor', 'tglCetak', 'dicetakOleh', 'hapus',
    'createdAt', 'createdBy', 'updatedAt', 'updatedBy'],
  MASTER: ['kunci', 'nilai'],
  LOG: ['waktu', 'user', 'aksi', 'ref', 'detail'],
  IMPORT: ['waktu', 'user', 'toko', 'file', 'baru', 'sudahAda', 'bukanCustom', 'hilang']
};
const KUNCI = { ORDER: 'no', ITEM: 'kunci' };
const TZ = Session.getScriptTimeZone() || 'Asia/Jakarta';
const SISTEM = { nama: 'SISTEM', peran: 'OWNER' };
/* server Positif POS (sama dengan API_URL di inti.js) — dipakai untuk memeriksa tiket login */
/* lama hasil cek login diingat sebelum wajib bertanya ulang ke server POS (detik) */
const AUTH_INGAT = 3600;   // 60 menit
const LOG_HARI = 90;       // riwayat LOG lebih lama dari ini dipindah ke sheet LOG_ARSIP
let TB = null;             // simpanan baca sheet selama 1 permintaan (direset tiap permintaan)
const POS_API = 'https://script.google.com/macros/s/AKfycbwUEqf4lS9mn3Gdyo3vpDmTl3u9gxQzIEIf83dJMeopMDDQpHu_-pcG9puoPFHfMOOBkA/exec';

/* ======================= SETUP (jalankan sekali) ======================= */
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(TABEL).forEach(function (n) {
    const kol = TABEL[n];
    let sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getMaxColumns() < kol.length) sh.insertColumnsAfter(sh.getMaxColumns(), kol.length - sh.getMaxColumns());
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, kol.length).setValues([kol]);
    } else {
      // tambahkan kolom yang belum ada di ujung kanan (aman untuk data lama)
      const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
      kol.forEach(function (c) {
        if (h.indexOf(c) < 0) {
          const col = sh.getLastColumn() + 1;
          if (sh.getMaxColumns() < col) sh.insertColumnAfter(sh.getMaxColumns());
          sh.getRange(1, col).setValue(c);
          h.push(c);
        }
      });
    }
    const lc = sh.getLastColumn();
    sh.getRange(1, 1, sh.getMaxRows(), lc).setNumberFormat('@'); // semua teks, agar no. pesanan tidak berubah jadi angka
    sh.getRange(1, 1, 1, lc).setFontWeight('bold').setBackground('#d4ff3f');
    sh.setFrozenRows(1);
  });
  const def = ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);

  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'bersihkanFile'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('bersihkanFile').timeBased().everyDays(1).atHour(2).create();

  Logger.log('Setup selesai. Folder file cetak: ' + folder_().getUrl());
}

/** Jalankan SEKALI dari editor setelah menempel kode ini: memberi izin "akses ke luar" (ke server POS)
 *  dan mengecek sambungannya. Hasilnya lihat di Log eksekusi. */
function tesKoneksiPOS() {
  const r = UrlFetchApp.fetch(POS_API, { method: 'post', contentType: 'text/plain', muteHttpExceptions: true, followRedirects: true,
    payload: JSON.stringify({ fn: 'whoami', user: 'tes', tok: 'tes' }) });
  Logger.log('Kode HTTP: ' + r.getResponseCode() + ' · jawaban: ' + r.getContentText().slice(0, 200));
  Logger.log('Kalau jawabannya berisi "AUTH", sambungan ke server POS sudah benar (tiket palsu memang ditolak).');
  tabel_('ORDER'); tabel_('ITEM');
  Logger.log('Kolom baru di sheet ORDER sudah dicek/ditambahkan.');
}

/* ======================= WEB APP ======================= */
function doGet() {
  return ContentService.createTextOutput('POSITIF Rekap Order API aktif.');
}

function doPost(e) {
  let out;
  TB = {};
  try {
    out = handle_(JSON.parse(e.postData.contents));
    out.ok = true;
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function handle_(q) {
  const user = auth_(q);
  const a = q.action;
  if (a === 'login') return { user: user };
  if (a === 'pull') return pull_(q.since || '', user);
  if (a === 'getFile') return getFile_(q.id);
  if (a === 'logOrder') return logOrder_(q.no);
  if (a === 'log') {
    owner_(user);
    const t = ekor_('LOG', 300);
    return { log: t.rows.reverse().map(function (r) { return obj_(t.h, r); }) };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    switch (a) {
      case 'save': {
        const mode = q.mode || 'patch';
        const o = simpan_('ORDER', q.orders, user, mode);
        const i = simpan_('ITEM', q.items, user, mode);
        log_(user, q.aksi || ('simpan ' + mode), q.ref || '', ringkas_(q));
        return { orders: o, items: i };
      }
      case 'import': return import_(q, user);
      case 'upload': return upload_(q, user);
      case 'deleteFile': return hapusFile_(q, user);
      case 'fileMark': return tandaiFile_(q, user);
      case 'saveConfig': {
        owner_(user);
        simpanConfig_(q.config || {});
        log_(user, 'ubah pengaturan', '', Object.keys(q.config || {}).join(', '));
        return { config: config_() };
      }
    }
    throw new Error('Aksi tidak dikenal: ' + a);
  } finally {
    lock.releaseLock();
  }
}

/* ======================= AKSES ======================= */
/** Tanya server POS: tiket ini milik siapa & boleh membuka Rekap?
 *  Hasil sukses diingat AUTH_INGAT (60 menit) + cadangan 6 jam (dipakai bila server POS sedang gangguan).
 *  Konsekuensi: izin dicabut / logout di POS baru berlaku paling lambat 60 menit kemudian. */
function auth_(q) {
  const a = q.auth || {};
  const user = String(a.user || ''), tok = String(a.tok || '');
  if (!user || !/^[a-f0-9]{32,80}$/.test(tok)) throw new Error('AUTH Masuk dulu ke Positif POS.');
  const c = CacheService.getScriptCache(), ck = 'rk_' + tok, cb = 'rkl_' + tok;
  const ada = c.get(ck);
  if (ada) { try { return JSON.parse(ada); } catch (e) { } }
  let lama = null;
  try { lama = JSON.parse(c.get(cb) || 'null'); } catch (e) { }
  let r, j;
  try {
    r = UrlFetchApp.fetch(POS_API, { method: 'post', contentType: 'text/plain', muteHttpExceptions: true, followRedirects: true,
      payload: JSON.stringify({ fn: 'whoami', user: user, tok: tok }) });
  } catch (e) { if (lama) return lama; throw new Error('Server Rekap tidak bisa menghubungi server POS: ' + e.message); }
  try { j = JSON.parse(r.getContentText()); } catch (e) { if (lama) return lama; throw new Error('Server POS tidak menjawab dengan benar (kode ' + r.getResponseCode() + ').'); }
  if (!j.ok) {
    const m = String(j.error || '');
    if (/AUTH/.test(m)) throw new Error('AUTH Sesi Positif POS berakhir. Masuk lagi di Positif POS.');
    if (lama) return lama;
    throw new Error('Server POS menolak pengecekan: ' + m);
  }
  const d = j.data || {}, perm = Array.isArray(d.perm) ? d.perm : [];
  const boleh = d.role === 'admin' || perm.indexOf('rekap_kedawung') >= 0 || perm.indexOf('rekap_wonodadi') >= 0;
  if (!boleh) throw new Error('AKSES Akun ' + (d.name || user) + ' tidak punya izin Rekap order. Minta Owner mengaturnya di Positif POS > Pengaturan > Pengguna.');
  const u = { nama: String(d.name || d.user || user), peran: 'OWNER', user: String(d.user || user) };
  c.put(ck, JSON.stringify(u), AUTH_INGAT);
  c.put(cb, JSON.stringify(u), 21600);
  return u;
}
function owner_(u) { if (u.peran !== 'OWNER') throw new Error('Hanya Owner yang boleh melakukan ini'); }

/* ======================= TABEL ======================= */
function tabel_(n) {
  if (TB && TB[n]) return TB[n];
  const sh = SpreadsheetApp.getActive().getSheetByName(n);
  if (!sh) throw new Error('Sheet ' + n + ' belum ada. Jalankan setup() dulu.');
  const lr = sh.getLastRow(), lc = sh.getLastColumn();
  const v = lr ? sh.getRange(1, 1, lr, lc).getValues() : [[]];
  const h = (v.shift() || []).map(String);
  while (h.length && h[h.length - 1] === '') h.pop();
  /* kolom baru di TABEL yang belum ada di sheet: tambahkan otomatis di ujung kanan (data lama aman) */
  const kurang = (TABEL[n] || []).filter(function (c) { return h.indexOf(c) < 0; });
  if (kurang.length) {
    const mulai = h.length + 1, perlu = h.length + kurang.length;
    if (sh.getMaxColumns() < perlu) sh.insertColumnsAfter(sh.getMaxColumns(), perlu - sh.getMaxColumns());
    sh.getRange(1, mulai, Math.max(sh.getMaxRows(), 1), kurang.length).setNumberFormat('@');
    sh.getRange(1, mulai, 1, kurang.length).setValues([kurang]).setFontWeight('bold').setBackground('#d4ff3f');
    kurang.forEach(function (c) { h.push(c); });
  }
  v.forEach(function (r) { while (r.length < h.length) r.push(''); if (r.length > h.length) r.length = h.length; });
  const t = { sh: sh, h: h, rows: v };
  if (TB) TB[n] = t;
  return t;
}
/** Hanya judul kolom (untuk menambah baris tanpa membaca seluruh sheet). */
function judul_(n) {
  const sh = SpreadsheetApp.getActive().getSheetByName(n);
  if (!sh) throw new Error('Sheet ' + n + ' belum ada. Jalankan setup() dulu.');
  const lc = sh.getLastColumn();
  const h = lc ? sh.getRange(1, 1, 1, lc).getValues()[0].map(String) : [];
  while (h.length && h[h.length - 1] === '') h.pop();
  return { sh: sh, h: h };
}
/** Judul + k baris terakhir saja. */
function ekor_(n, k) {
  const j = judul_(n), lr = j.sh.getLastRow(), jml = Math.min(k, Math.max(lr - 1, 0));
  const rows = jml ? j.sh.getRange(lr - jml + 1, 1, jml, j.h.length).getValues() : [];
  return { sh: j.sh, h: j.h, rows: rows };
}
function sel_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd HH:mm');
  return v == null ? '' : String(v);
}
/** updatedAt/createdAt selalu ISO (UTC), apa pun format selnya — agar sinkron sebagian tidak melewatkan perubahan. */
function iso_(v) {
  if (v instanceof Date) return isNaN(v) ? '' : v.toISOString();
  const s = v == null ? '' : String(v).trim();
  if (!s || /T\d\d:\d\d/.test(s)) return s;
  const m = s.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(:\d{2})?$/);
  if (m) { try { return Utilities.parseDate(m[1] + ' ' + m[2] + (m[3] || ':00'), TZ, 'yyyy-MM-dd HH:mm:ss').toISOString(); } catch (e) { } }
  return s;
}
const WAKTU_ISO = { updatedAt: 1, createdAt: 1 };
function obj_(h, r) {
  const o = {};
  h.forEach(function (k, i) { if (k) o[k] = WAKTU_ISO[k] ? iso_(r[i]) : sel_(r[i]); });
  return o;
}
function enc_(v) {
  if (v == null) return '';
  if (typeof v === 'object') return JSON.stringify(v);
  if (typeof v === 'boolean') return v ? '1' : '';
  return String(v);
}
function now_() { return new Date().toISOString(); }

/** mode: insert = hanya baris baru · patch = hanya ubah yang ada · upsert = keduanya */
function simpan_(n, rows, user, mode) {
  if (!rows || !rows.length) return [];
  const t = tabel_(n), key = KUNCI[n], ki = t.h.indexOf(key), now = now_();
  const pos = {};
  t.rows.forEach(function (r, i) { pos[String(r[ki]).trim()] = i; });
  const ua = t.h.indexOf('updatedAt'), ub = t.h.indexOf('updatedBy'),
    ca = t.h.indexOf('createdAt'), cb = t.h.indexOf('createdBy');
  const out = [], baru = [], ubah = {};
  rows.forEach(function (o) {
    const k = String(o[key] || '').trim();
    if (!k) return;
    if (k in pos) {
      if (mode === 'insert') return;
      const i = pos[k];
      const r = i >= 0 ? t.rows[i] : baru[-i - 1];
      Object.keys(o).forEach(function (f) {
        const c = t.h.indexOf(f);
        if (c >= 0 && f !== key && f !== 'createdAt' && f !== 'createdBy' && f !== 'updatedAt' && f !== 'updatedBy') r[c] = enc_(o[f]);
      });
      r[ua] = now; r[ub] = user.nama;
      if (i >= 0) ubah[i] = 1;
      out.push(obj_(t.h, r));
    } else {
      if (mode === 'patch') return;
      const r = t.h.map(function (c) { return enc_(o[c]); });
      r[ki] = k;
      if (ca >= 0) r[ca] = now;
      if (cb >= 0) r[cb] = user.nama;
      r[ua] = now; r[ub] = user.nama;
      baru.push(r);
      pos[k] = -baru.length;
      out.push(obj_(t.h, r));
    }
  });
  const idx = Object.keys(ubah).map(Number);
  /* tulis sebagai teks; sel yang dulu terbaca sebagai tanggal ditulis balik dalam format seragam */
  const teks = function (r) { return r.map(function (v, c) { return v instanceof Date ? (c === ua || c === ca ? iso_(v) : sel_(v)) : v; }); };
  if (idx.length > 25) {
    t.sh.getRange(2, 1, t.rows.length, t.h.length).setNumberFormat('@').setValues(t.rows.map(teks));
  } else {
    idx.forEach(function (i) { t.sh.getRange(i + 2, 1, 1, t.h.length).setNumberFormat('@').setValues([teks(t.rows[i])]); });
  }
  if (baru.length) {
    const start = t.rows.length + 2;
    t.sh.getRange(start, 1, baru.length, t.h.length).setNumberFormat('@').setValues(baru);
    baru.forEach(function (r) { t.rows.push(r); }); // agar simpanan berikutnya di permintaan yang sama melihatnya
  }
  return out;
}
function cari_(n, k) {
  const t = tabel_(n), ki = t.h.indexOf(KUNCI[n]);
  const r = t.rows.find(function (r) { return String(r[ki]).trim() === String(k).trim(); });
  return r ? obj_(t.h, r) : null;
}
function append_(n, o) {
  const t = judul_(n); // cukup judul kolom, tidak membaca seluruh isi sheet
  t.sh.appendRow(t.h.map(function (c) { return enc_(o[c]); }));
}
function log_(user, aksi, ref, detail) {
  try {
    append_('LOG', { waktu: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'), user: user.nama, aksi: aksi, ref: ref, detail: String(detail || '').slice(0, 500) });
  } catch (e) { }
}
function ringkas_(q) {
  const s = [];
  (q.orders || []).forEach(function (o) { s.push(o.no + ': ' + Object.keys(o).filter(function (k) { return k !== 'no'; }).map(function (k) { return k + '=' + String(o[k]).slice(0, 40); }).join(', ')); });
  (q.items || []).forEach(function (o) { s.push(o.kunci + ': ' + Object.keys(o).filter(function (k) { return k !== 'kunci'; }).map(function (k) { return k + '=' + String(o[k]).slice(0, 40); }).join(', ')); });
  return s.join(' | ');
}

/* ======================= TARIK DATA ======================= */
function pull_(since, user) {
  const ambil = function (n) {
    const t = tabel_(n), ua = t.h.indexOf('updatedAt'), ki = t.h.indexOf(KUNCI[n]);
    return t.rows.filter(function (r) { return r[ki] !== '' && (!since || iso_(r[ua]) > since); })
      .map(function (r) { return obj_(t.h, r); });
  };
  return {
    orders: ambil('ORDER'),
    items: ambil('ITEM'),
    users: daftarUser_(),
    config: config_(),
    imports: importTerakhir_(),
    since: new Date(Date.now() - 90000).toISOString(), // tumpang-tindih 90 detik agar tidak ada yang terlewat
    user: user
  };
}
function importTerakhir_() {
  const t = ekor_('IMPORT', 10);
  return t.rows.map(function (r) { return obj_(t.h, r); });
}
function daftarUser_() { return []; }

/** Riwayat satu order (terbaru dulu, maks. 200 baris) untuk ditampilkan di detail order. */
function logOrder_(no) {
  no = String(no || '').trim();
  if (!no) return { log: [] };
  const t = ekor_('LOG', 5000), ri = t.h.indexOf('ref'), out = [];
  for (let i = t.rows.length - 1; i >= 0 && out.length < 200; i--) {
    const ref = String(t.rows[i][ri] || '');
    if (ref === no || ref.split(',').indexOf(no) >= 0) out.push(obj_(t.h, t.rows[i]));
  }
  return { log: out };
}

/* ======================= IMPORT ======================= */
function import_(q, user) {
  const o = simpan_('ORDER', q.orders, user, 'insert');
  const i = simpan_('ITEM', q.items, user, 'insert');
  const fl = simpan_('ORDER', (q.flag || []).map(function (no) { return { no: no, cekShopee: '1' }; }), user, 'patch');
  const uf = simpan_('ORDER', (q.unflag || []).map(function (no) { return { no: no, cekShopee: '' }; }), user, 'patch');
  const m = q.meta || {};
  if (!m.lanjutan) {
    append_('IMPORT', { waktu: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), user: user.nama, toko: m.toko, file: m.file, baru: m.baru, sudahAda: m.sudahAda, bukanCustom: m.bukanCustom, hilang: m.hilang });
  }
  log_(user, 'import', m.file || '', o.length + ' order baru, ' + i.length + ' item');
  return { orders: o.concat(fl, uf), items: i };
}

/* ======================= FILE CETAK (Google Drive) ======================= */
function folder_() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { } }
  const f = DriveApp.createFolder('POSITIF Rekap Order - File Cetak');
  p.setProperty('FOLDER_ID', f.getId());
  return f;
}
function upload_(q, user) {
  const ord = cari_('ORDER', q.no);
  if (!ord) throw new Error('Order ' + q.no + ' tidak ditemukan');
  const blob = Utilities.newBlob(Utilities.base64Decode(q.data), q.mime || 'application/octet-stream', q.name);
  const f = folder_().createFile(blob).setName((ord.no5 || ord.no) + ' - ' + q.name);
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { }
  let files = [];
  try { files = JSON.parse(ord.files || '[]'); } catch (e) { }
  files.push({ id: f.getId(), name: q.name, mime: q.mime || '', size: f.getSize(), at: now_(), by: user.nama });
  const p = { no: q.no, files: JSON.stringify(files) };
  if (['BARU', 'PROSES', 'PENDING'].indexOf(ord.status) >= 0) p.status = 'SIAP';
  const o = simpan_('ORDER', [p], user, 'patch');
  log_(user, 'upload file', q.no, q.name);
  return { orders: o };
}
function getFile_(id) {
  const f = DriveApp.getFileById(id);
  const b = f.getBlob();
  return { name: f.getName(), mime: b.getContentType(), data: Utilities.base64Encode(b.getBytes()) };
}
function hapusFile_(q, user) {
  const ord = cari_('ORDER', q.no);
  if (!ord) throw new Error('Order tidak ditemukan');
  let files = [];
  try { files = JSON.parse(ord.files || '[]'); } catch (e) { }
  const f = files.find(function (x) { return x.id === q.id; });
  try { DriveApp.getFileById(q.id).setTrashed(true); } catch (e) { }
  files = files.filter(function (x) { return x.id !== q.id; });
  const o = simpan_('ORDER', [{ no: q.no, files: JSON.stringify(files) }], user, 'patch');
  log_(user, 'hapus file', q.no, f ? f.name : q.id);
  return { orders: o };
}

/** Tandai file sudah dicetak (tombol Cetak berganti "Sudah dicetak"). */
function tandaiFile_(q, user) {
  const ord = cari_('ORDER', q.no);
  if (!ord) throw new Error('Order tidak ditemukan');
  let files = [];
  try { files = JSON.parse(ord.files || '[]'); } catch (e) { }
  const f = files.find(function (x) { return x.id === q.id; });
  if (!f) throw new Error('File tidak ditemukan');
  f.printedAt = now_(); f.printedBy = user.nama;
  const o = simpan_('ORDER', [{ no: q.no, files: JSON.stringify(files) }], user, 'patch');
  log_(user, 'file dicetak', q.no, f.name);
  return { orders: o };
}

/** Pemicu harian: hapus file order yang sudah Dikirim lebih dari N hari (Pengaturan > hapusHari). */
function bersihkanFile() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  TB = {};
  try {
    try { arsipLog_(); } catch (e) { Logger.log('Arsip LOG gagal: ' + e.message); }
    const hari = Number(config_().hapusHari || 30);
    if (!hari) return;
    const batas = Date.now() - hari * 864e5;
    const t = tabel_('ORDER');
    const patch = [];
    t.rows.forEach(function (r) {
      const o = obj_(t.h, r);
      if (o.status !== 'KIRIM' || !o.files || o.files === '[]') return;
      const ref = o.tglKirim ? new Date(o.tglKirim.replace(' ', 'T')) : new Date(o.updatedAt);
      if (isNaN(ref) || ref.getTime() > batas) return;
      let files = [];
      try { files = JSON.parse(o.files); } catch (e) { return; }
      let ubah = false;
      files.forEach(function (f) {
        if (f.dihapus) return;
        try { DriveApp.getFileById(f.id).setTrashed(true); } catch (e) { }
        f.dihapus = 1; ubah = true;
      });
      if (ubah) patch.push({ no: o.no, files: JSON.stringify(files) });
    });
    if (patch.length) {
      simpan_('ORDER', patch, SISTEM, 'patch');
      log_(SISTEM, 'hapus file otomatis', '', patch.length + ' order');
    }
  } finally {
    lock.releaseLock();
  }
}

/** Pindahkan baris LOG yang lebih tua dari LOG_HARI ke sheet LOG_ARSIP (tidak dihapus).
 *  Dipanggil dari pemicu harian bersihkanFile (jam 02.00) — tidak perlu pemicu baru. */
function arsipLog_() {
  const ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('LOG');
  if (!sh || sh.getLastRow() < 2) return;
  const batas = Utilities.formatDate(new Date(Date.now() - LOG_HARI * 864e5), TZ, 'yyyy-MM-dd HH:mm:ss');
  const lc = sh.getLastColumn(), v = sh.getRange(1, 1, sh.getLastRow(), lc).getValues();
  const h = v.shift();
  let k = 0;
  while (k < v.length && sel_(v[k][0]) && sel_(v[k][0]) < batas) k++;
  if (!k) return;
  let ar = ss.getSheetByName('LOG_ARSIP');
  if (!ar) { ar = ss.insertSheet('LOG_ARSIP'); ar.getRange(1, 1, 1, lc).setValues([h]).setFontWeight('bold'); ar.setFrozenRows(1); }
  ar.getRange(ar.getLastRow() + 1, 1, k, lc).setNumberFormat('@').setValues(v.slice(0, k).map(function (r) { return r.map(sel_); }));
  sh.deleteRows(2, k);
  Logger.log(k + ' baris LOG dipindah ke LOG_ARSIP');
}

/* ======================= PENGATURAN & PENGGUNA ======================= */
function config_() {
  const t = tabel_('MASTER');
  const c = {};
  t.rows.forEach(function (r) {
    const k = sel_(r[0]).trim();
    if (!k) return;
    try { c[k] = JSON.parse(sel_(r[1])); } catch (e) { c[k] = sel_(r[1]); }
  });
  return c;
}
function simpanConfig_(baru) {
  const c = config_();
  Object.keys(baru).forEach(function (k) { c[k] = baru[k]; });
  const t = tabel_('MASTER');
  const rows = Object.keys(c).map(function (k) { return [k, JSON.stringify(c[k])]; });
  if (t.sh.getLastRow() > 1) t.sh.getRange(2, 1, t.sh.getLastRow() - 1, 2).clearContent();
  if (rows.length) t.sh.getRange(2, 1, rows.length, 2).setNumberFormat('@').setValues(rows);
  if (TB) delete TB.MASTER; // agar config_() berikutnya membaca isi yang baru
}
