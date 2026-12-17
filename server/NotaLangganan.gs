/**
 * Server Nota Langganan — Positif Clothing  (v1.2)
 * v1.2: kolom 'jenis' (anak/dewasa) di NOTA_HARGA — ditambahkan di kolom paling belakang, data lama tidak bergeser.
 * v1.1: ambil data cepat — nomor versi data + cache, baca tanpa antre kunci, Sheet hanya dibaca setelah ada perubahan.
 * Dipasang di spreadsheet "BAMBANG - KAOS GUS IQDAM" (Ekstensi → Apps Script).
 * Tab lama "PAK BAMBANG 2026" TIDAK disentuh. Server membuat tab baru:
 *   NOTA_PELANGGAN, NOTA_HARGA, NOTA_ORDER, NOTA_ITEM, NOTA_BAYAR
 *
 * Cara pasang:
 * 1. Ganti KUNCI di bawah dengan kata sandi Anda sendiri.
 * 2. Simpan → Terapkan → Deployment baru → Jenis: Aplikasi web
 *    Jalankan sebagai: Saya · Akses: Siapa saja → Terapkan → salin URL /exec.
 * 3. Di aplikasi: Pengaturan → isi URL server + kunci → Simpan.
 */
const KUNCI = 'GANTI-KUNCI-INI';

const TABEL = {
  NOTA_PELANGGAN: ['id', 'nama', 'wa', 'saldo_awal', 'tgl_saldo_awal', 'catatan', 'urut'],
  NOTA_HARGA:     ['id', 'pelanggan_id', 'produk', 'urut', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'aktif', 'jenis'],
  NOTA_ORDER:     ['id', 'pelanggan_id', 'no', 'tgl_order', 'tgl_ambil', 'catatan', 'arsip', 'total', 'qty', 'dibuat', 'diubah'],
  NOTA_ITEM:      ['nota_id', 'produk', 'ukuran', 'ket', 'qty', 'harga', 'subtotal', 'harga_kosong'],
  NOTA_BAYAR:     ['id', 'pelanggan_id', 'tgl', 'nominal', 'metode', 'ket', 'dibuat']
};

function doGet() {
  return json_({ ok: true, app: 'Nota Langganan', versi: '1.1' });
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents || '{}'); } catch (err) { return json_({ ok: false, error: 'Permintaan tidak valid' }); }
  if (req.kunci !== KUNCI) return json_({ ok: false, error: 'Kunci server salah' });

  /* BACA: tanpa antre kunci. Versi sama → jawab "sama" tanpa membuka Sheet. Ada cache → pakai cache. */
  if (req.aksi === 'ambilSemua') {
    try {
      const ver = verNow_();
      if (req.ver && req.ver === ver) return json_({ ok: true, sama: true, ver: ver });
      let data = cacheGet_(ver);
      if (!data) { siapkan_(); data = ambilSemua_(); cachePut_(ver, data); }
      return json_({ ok: true, data: data, ver: ver });
    } catch (err) { return json_({ ok: false, error: String(err && err.message || err) }); }
  }

  /* TULIS: antre satu per satu, lalu nomor versi dinaikkan */
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    siapkan_();
    const verLama = verNow_();
    const p = req.data || {};
    let hasil;
    switch (req.aksi) {
      case 'simpanPelanggan':hasil = simpanBaris_('NOTA_PELANGGAN', p); break;
      case 'hapusPelanggan': hapusBaris_('NOTA_PELANGGAN', 'id', p.id); hapusBaris_('NOTA_HARGA', 'pelanggan_id', p.id); hasil = { ok: true }; break;
      case 'simpanHarga':    hasil = simpanHarga_(p); break;
      case 'simpanNota':     hasil = simpanNota_(p); break;
      case 'hapusNota':      hapusBaris_('NOTA_ORDER', 'id', p.id); hapusBaris_('NOTA_ITEM', 'nota_id', p.id); hasil = { ok: true }; break;
      case 'simpanBayar':    hasil = simpanBaris_('NOTA_BAYAR', p); break;
      case 'hapusBayar':     hapusBaris_('NOTA_BAYAR', 'id', p.id); hasil = { ok: true }; break;
      case 'impor':          hasil = impor_(p); break;
      default:               return json_({ ok: false, error: 'Aksi tidak dikenal: ' + req.aksi });
    }
    SpreadsheetApp.flush();
    hasil.verLama = verLama;
    hasil.ver = verNaik_();
    return json_(hasil);
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- versi & cache ---------- */
function verNow_() {
  const pr = PropertiesService.getScriptProperties();
  let v = pr.getProperty('NL_VER');
  if (!v) { v = String(Date.now()); pr.setProperty('NL_VER', v); }
  return v;
}
function verNaik_() {
  const v = String(Date.now());
  PropertiesService.getScriptProperties().setProperty('NL_VER', v);
  return v;
}
// cache dipecah per 90 ribu karakter (batas cache Google 100KB per isi), berlaku 6 jam
function cachePut_(ver, data) {
  try {
    const s = JSON.stringify(data), c = CacheService.getScriptCache(), o = {}, n = Math.ceil(s.length / 90000) || 1;
    if (n > 80) return; // data sangat besar: lewati cache
    for (let i = 0; i < n; i++) o['nl_' + ver + '_' + i] = s.substr(i * 90000, 90000);
    o['nl_' + ver + '_n'] = String(n);
    c.putAll(o, 21600);
  } catch (e) { }
}
function cacheGet_(ver) {
  try {
    const c = CacheService.getScriptCache(), n = +c.get('nl_' + ver + '_n');
    if (!n) return null;
    const keys = []; for (let i = 0; i < n; i++) keys.push('nl_' + ver + '_' + i);
    const got = c.getAll(keys); let s = '';
    for (let i = 0; i < n; i++) { if (got[keys[i]] == null) return null; s += got[keys[i]]; }
    return JSON.parse(s);
  } catch (e) { return null; }
}

/* ---------- dasar ---------- */
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function siapkan_() {
  const pr = PropertiesService.getScriptProperties();
  if (pr.getProperty('NL_SIAP') === '3' && ss_().getSheetByName('NOTA_BAYAR')) return;
  Object.keys(TABEL).forEach(function (nama) {
    let sh = ss_().getSheetByName(nama);
    if (!sh) {
      sh = ss_().insertSheet(nama);
      sh.getRange(1, 1, 1, TABEL[nama].length).setValues([TABEL[nama]]).setFontWeight('bold');
      sh.setFrozenRows(1);
    } else if (sh.getLastColumn() < TABEL[nama].length) {
      // v1.2: tab lama — lengkapi judul kolom baru di belakang (data lama tidak digeser)
      sh.getRange(1, 1, 1, TABEL[nama].length).setValues([TABEL[nama]]).setFontWeight('bold');
    }
  });
  pr.setProperty('NL_SIAP', '3');
}
function baca_(nama) {
  const sh = ss_().getSheetByName(nama);
  const v = sh.getDataRange().getValues();
  const kol = TABEL[nama];
  const out = [];
  for (let i = 1; i < v.length; i++) {
    if (v[i].join('') === '') continue;
    const o = {};
    kol.forEach(function (k, j) {
      let x = v[i][j];
      if (x instanceof Date) x = Utilities.formatDate(x, 'Asia/Jakarta', 'yyyy-MM-dd');
      o[k] = x;
    });
    out.push(o);
  }
  return out;
}
function keBaris_(nama, o) {
  return TABEL[nama].map(function (k) {
    const x = o[k] === undefined || o[k] === null ? '' : o[k];
    return (k === 'wa' && x !== '') ? "'" + x : x; // nomor WA tetap diawali 0
  });
}
function simpanBaris_(nama, o) {
  const sh = ss_().getSheetByName(nama);
  const ids = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(function (r) { return String(r[0]); });
  const baris = keBaris_(nama, o);
  const idx = ids.indexOf(String(o.id));
  if (idx > 0) sh.getRange(idx + 1, 1, 1, baris.length).setValues([baris]);
  else sh.appendRow(baris);
  return { ok: true, id: o.id };
}
function hapusBaris_(nama, kolom, nilai) {
  const sh = ss_().getSheetByName(nama);
  const c = TABEL[nama].indexOf(kolom) + 1;
  const n = sh.getLastRow();
  if (n < 2) return;
  const v = sh.getRange(2, c, n - 1, 1).getValues();
  for (let i = v.length - 1; i >= 0; i--) {
    if (String(v[i][0]) === String(nilai)) sh.deleteRow(i + 2);
  }
}
function tambahBanyak_(nama, list) {
  if (!list.length) return;
  const sh = ss_().getSheetByName(nama);
  const rows = list.map(function (o) { return keBaris_(nama, o); });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
}

/* ---------- aksi ---------- */
function ambilSemua_() {
  return {
    pelanggan: baca_('NOTA_PELANGGAN'),
    harga: baca_('NOTA_HARGA'),
    nota: baca_('NOTA_ORDER'),
    item: baca_('NOTA_ITEM'),
    bayar: baca_('NOTA_BAYAR')
  };
}
function simpanHarga_(p) {
  // p = { pelanggan_id, list:[...] } → ganti seluruh daftar harga pelanggan itu
  hapusBaris_('NOTA_HARGA', 'pelanggan_id', p.pelanggan_id);
  tambahBanyak_('NOTA_HARGA', p.list || []);
  return { ok: true };
}
function simpanNota_(p) {
  // p = { nota:{...}, items:[...] }
  simpanBaris_('NOTA_ORDER', p.nota);
  hapusBaris_('NOTA_ITEM', 'nota_id', p.nota.id);
  tambahBanyak_('NOTA_ITEM', (p.items || []).map(function (it) { it.nota_id = p.nota.id; return it; }));
  return { ok: true, id: p.nota.id };
}
function impor_(p) {
  // p = { pelanggan:[], harga:[], nota:[], item:[], bayar:[] } — ditambahkan apa adanya
  if (p.pelanggan) p.pelanggan.forEach(function (o) { simpanBaris_('NOTA_PELANGGAN', o); });
  tambahBanyak_('NOTA_HARGA', p.harga || []);
  tambahBanyak_('NOTA_ORDER', p.nota || []);
  tambahBanyak_('NOTA_ITEM', p.item || []);
  tambahBanyak_('NOTA_BAYAR', p.bayar || []);
  return { ok: true };
}
