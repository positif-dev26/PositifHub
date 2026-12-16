/**
 * Server Nota Langganan — Positif Clothing  (v1.0)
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
  NOTA_HARGA:     ['id', 'pelanggan_id', 'produk', 'urut', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'aktif'],
  NOTA_ORDER:     ['id', 'pelanggan_id', 'no', 'tgl_order', 'tgl_ambil', 'catatan', 'arsip', 'total', 'qty', 'dibuat', 'diubah'],
  NOTA_ITEM:      ['nota_id', 'produk', 'ukuran', 'ket', 'qty', 'harga', 'subtotal', 'harga_kosong'],
  NOTA_BAYAR:     ['id', 'pelanggan_id', 'tgl', 'nominal', 'metode', 'ket', 'dibuat']
};

function doGet() {
  return json_({ ok: true, app: 'Nota Langganan', versi: '1.0' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const req = JSON.parse(e.postData.contents || '{}');
    if (req.kunci !== KUNCI) return json_({ ok: false, error: 'Kunci server salah' });
    siapkan_();
    const p = req.data || {};
    switch (req.aksi) {
      case 'ambilSemua':     return json_({ ok: true, data: ambilSemua_() });
      case 'simpanPelanggan':return json_(simpanBaris_('NOTA_PELANGGAN', p));
      case 'hapusPelanggan': hapusBaris_('NOTA_PELANGGAN', 'id', p.id); return json_({ ok: true });
      case 'simpanHarga':    return json_(simpanHarga_(p));
      case 'simpanNota':     return json_(simpanNota_(p));
      case 'hapusNota':      hapusBaris_('NOTA_ORDER', 'id', p.id); hapusBaris_('NOTA_ITEM', 'nota_id', p.id); return json_({ ok: true });
      case 'simpanBayar':    return json_(simpanBaris_('NOTA_BAYAR', p));
      case 'hapusBayar':     hapusBaris_('NOTA_BAYAR', 'id', p.id); return json_({ ok: true });
      case 'impor':          return json_(impor_(p));
      default:               return json_({ ok: false, error: 'Aksi tidak dikenal: ' + req.aksi });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- dasar ---------- */
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function siapkan_() {
  Object.keys(TABEL).forEach(function (nama) {
    let sh = ss_().getSheetByName(nama);
    if (!sh) {
      sh = ss_().insertSheet(nama);
      sh.getRange(1, 1, 1, TABEL[nama].length).setValues([TABEL[nama]]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
  });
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
