/** VERSI: Retur.gs v3.2 · 18 Des 2026
 *  Baru di v3.2: JENIS TOPI di Peta SKU (topi polos POS + nama desain, dipakai Stok DTF). Order topi ready dari
 *  Order Marketplace ikut tampil di Peta SKU. Desain topi di rak retur dicocokkan per warna (topi tanpa ukuran).
 *  Baru di v3.1: MENU ORDER LEBIH CEPAT. Data order (hari ini & riwayat 90 hari) dari lembar "MP Order" disimpan
 *  sementara di cache server. Cache otomatis diperbarui setiap ada unggahan / batal / tutup di Order Marketplace
 *  dan setiap perubahan data Retur. Stok rak & Peta SKU untuk daftar order diambil dari cache data Retur.
 *  Edit manual di spreadsheet Positif RETUR: jalankan bersihkanCacheRetur.
 *  Baru di v3.0: STAF BOLEH MEMBUAT SKU LOKAL. Dari Terima retur (retur.html v3.1), akun dengan akses Retur
 *  boleh membuat Peta SKU baru berawalan LOKAL- (khusus Kaos PE / Kaos Katun). Tidak boleh menimpa SKU yang
 *  sudah ada, tidak boleh Jersey / Setelan. SKU Shopee biasa, ubah, dan hapus tetap khusus Supervisor / Admin.
 *  Baru di v2.9: ORDER DARI MENU ORDER MARKETPLACE. Retur tidak lagi punya unggahan order sendiri.
 *  Daftar Order di Retur = order HARI INI (termasuk tanda sisa) dari lembar "MP Order" (OrderMarketplace.gs v1.1).
 *  Peta SKU & cari order dari resi memakai riwayat 90 hari "MP Order". Aksi orderUpload dihapus;
 *  lembar lama "Order Shopee" tidak dipakai lagi dan boleh dihapus manual dari spreadsheet Positif RETUR.
 *  WAJIB dipasang bersama OrderMarketplace.gs v1.1.
 *  Baru di v2.8: KETERANGAN REJECT PER PCS. Lembar baru "Keterangan Reject" (1 baris = 1 pcs reject):
 *  bagian rusak, jenis cacat, catatan, desain (kaos). Keterangan ikut saat barang masuk reject dari
 *  rak retur / keranjang retur / tambah manual, dan terhapus saat pcs itu diperbaiki / diobral / dibuang.
 *  Kaos yang diperbaiki kembali ke RAK RETUR (dengan desainnya), bukan ke stok POS.
 *  Jenis cacat bisa diatur (Pengaturan Retur, kunci "cacat"). Lembar & kolom dibuat otomatis.
 *  Baru di v2.7: Order Marketplace. File pesanan Shopee DAN TikTok Shop bisa diunggah; tiap order diberi
 *  kolom Marketplace (Shopee / TikTok). Peta SKU dipakai bersama.
 *  Baru di v2.6: KERANJANG RETUR. Paket retur yang disimpan masuk keranjang dulu (status "keranjang"),
 *  stok belum berubah. Setelah dicek fisik, klik "Kirim ke stok retur" -> barang masuk rak retur /
 *  stok POS / reject sesuai pilihan. Paket di keranjang bisa diedit. Retur lama tetap dianggap sudah dikirim.
 *  Sebelumnya (v2.5): Order Shopee + Peta SKU (Jersey, Kaos PE, Kaos Katun, Setelan kaos+kolor),
 *  ukuran XS = Junior, desain kaos di rak retur, Edit barang di rak, Pilih dari SKU, kaos berdesain tidak ke stok POS.
 */
const RETUR_GS_VERSI = 'v3.2 · 18 Des 2026';
/**
 * Positif POS - Menu Retur.
 * Data retur disimpan di spreadsheet terpisah "Positif RETUR" (RETUR_SS_ID).
 * Barang "layak jual" langsung menambah stok produk di spreadsheet Positif POS + tercatat di Riwayat Stok.
 * Barang reject masuk "Stok Reject" (spreadsheet retur). Barang custom dicatat sebagai kerugian.
 *
 * PASANG:
 * 1. Tambahkan file ini ke proyek Apps Script Positif POS (nama file: Retur).
 * 2. Pakai Kode.gs yang sudah diberi izin 'retur' & 'retur_kelola' dan case 'retur'.
 * 3. Jalankan SEKALI dari editor: pasangRetur  (membuat lembar di spreadsheet retur + meminta izin akses).
 * 4. Terapkan > Kelola deployment > pensil > Versi baru > Terapkan.
 * 5. Beri akses Staf Packing: jalankan beriAksesRetur dengan username-nya (lihat fungsi di bawah).
 *
 * REVISI 12 Des 2026 - Cocokkan order Shopee dengan Stok Retur (Tahap 1):
 * - Lembar "Peta SKU" (SKU Shopee -> produk POS). (v2.9: data order diambil dari Order Marketplace.)
 * - Kolom baru "Desain" di Stok Retur, Detail Retur, Mutasi Retur: kaos sablon disimpan sebagai
 *   kaos polos POS (warna + ukuran) + desainnya, supaya bisa dicocokkan dengan order.
 * - Lembar & kolom baru dibuat otomatis saat pertama dipakai (tidak perlu menjalankan apa pun).
 */
const RETUR_SS_ID = '1Dm8VUKHoX8GfQqEiGIFji1ETV4otayNZjP7j0-FK0Fs';

const RT = {
  retur: {n: 'Retur', t: [1, 3, 4, 5], c: [['id', 'ID'], ['date', 'Tanggal'], ['toko', 'Toko'], ['no', 'No. Pesanan'], ['resi', 'Resi Retur'],
    ['jenis', 'Jenis'], ['alasan', 'Alasan'], ['sumber', 'Sumber Kesalahan'], ['penjahit', 'Penjahit'], ['ongkir', 'Ongkir Hilang'],
    ['banding', 'Banding'], ['note', 'Catatan'], ['foto', 'Foto'], ['by', 'Petugas'], ['status', 'Status'], ['batal', 'Dibatalkan']]},
  detail: {n: 'Detail Retur', t: [1, 2, 3], c: [['id', 'ID'], ['rid', 'ID Retur'], ['vid', 'ID Varian'], ['name', 'Produk'], ['qty', 'Jumlah'],
    ['price', 'Harga'], ['dec', 'Keputusan'], ['date', 'Tanggal'], ['desain', 'Desain']]},
  reject: {n: 'Stok Reject', t: [1], c: [['vid', 'ID Varian'], ['name', 'Produk'], ['price', 'Harga'], ['stock', 'Stok Reject']]},
  mutasi: {n: 'Mutasi Reject', t: [1, 3, 10], c: [['id', 'ID'], ['date', 'Tanggal'], ['vid', 'ID Varian'], ['name', 'Produk'], ['type', 'Jenis'],
    ['qty', 'Jumlah'], ['price', 'Harga'], ['by', 'Petugas'], ['note', 'Catatan'], ['rid', 'ID Retur']]},
  atur: {n: 'Pengaturan Retur', t: [1, 2], c: [['k', 'Kunci'], ['v', 'Nilai']]},
  rak: {n: 'Stok Retur', t: [1, 7], c: [['vid', 'ID Varian'], ['name', 'Produk'], ['price', 'Harga'], ['jenis', 'Jenis'], ['stock', 'Stok di Rak Retur'], ['since', 'Di rak sejak'], ['desain', 'Desain']]},
  mrak: {n: 'Mutasi Retur', t: [1, 3, 10], c: [['id', 'ID'], ['date', 'Tanggal'], ['vid', 'ID Varian'], ['name', 'Produk'], ['jenis', 'Jenis'],
    ['type', 'Jenis Mutasi'], ['qty', 'Jumlah'], ['by', 'Petugas'], ['note', 'Catatan'], ['rid', 'ID Retur'], ['desain', 'Desain']]},
  /* peta SKU Shopee -> produk POS. Jersey: produk jersey per desain. Kaos PE / Kaos Katun: kaos polos + nama desain. */
  peta: {n: 'Peta SKU', t: [1, 3, 7], c: [['sku', 'SKU'], ['jenis', 'Jenis'], ['pid', 'ID Produk POS'], ['desain', 'Nama Desain'], ['by', 'Oleh'], ['date', 'Tanggal'], ['pid2', 'ID Kolor POS']]},
  /* v2.8: keterangan barang reject, 1 baris = 1 pcs (jumlah baris per varian <= Stok Reject varian itu) */
  rket: {n: 'Keterangan Reject', t: [1, 2, 6], c: [['id', 'ID'], ['vid', 'ID Varian'], ['bagian', 'Bagian Rusak'], ['cacat', 'Jenis Cacat'], ['catatan', 'Catatan'], ['desain', 'Desain'], ['date', 'Tanggal'], ['by', 'Petugas']]}
};
const RT_BAGIAN = ['Depan', 'Belakang', 'Lengan kiri', 'Lengan kanan', 'Krah', 'Lainnya'];
const RT_CACAT_DEF = ['Cetak/sablon cacat', 'Noda', 'Bolong/sobek', 'Jahitan lepas', 'Salah ukuran', 'Lainnya'];
/* Setelan = kaos (dengan desain) + kolor polos */
const RT_PJENIS = ['Jersey', 'Kaos PE', 'Kaos Katun', 'Setelan', 'Topi']; // v3.2: Topi (DTF, 1 ukuran)
const RT_ORDER_HARI = 90; // riwayat order (dari MP Order) untuk Peta SKU & cari resi
const RT_JENIS_DEF = ['Jersey', 'Kaos', 'Topi', 'Stiker', 'Bendera'];
const RT_TOKO = ['Shopee 1', 'Shopee 2', 'Shopee 3', 'TikTok 1', 'TikTok 2'];
const RT_JENIS = ['Retur barang', 'Gagal kirim / COD', 'Komplain custom'];
const RT_ALASAN = ['Salah ukuran', 'Cacat jahit', 'Sablon/cetak rusak', 'Salah kirim', 'Kurang item', 'Tidak sesuai foto',
  'Berubah pikiran', 'Gagal COD / tidak diterima', 'Lainnya'];
const RT_SUMBER = ['Pembeli', 'Packing', 'Jahit', 'Cetak', 'Ekspedisi', 'Lainnya'];
const RT_BANDING = ['', 'Perlu banding', 'Diajukan', 'Menang', 'Kalah'];
const RT_DEC = {rak: 1, jual: 1, reject: 1, custom: 1};
const RT_MUT = {masuk: 'Masuk dari retur', manual: 'Tambah manual', perbaikiRak: 'Diperbaiki, kembali ke rak retur', perbaiki: 'Diperbaiki, kembali ke stok', obral: 'Dijual obral', buang: 'Dibuang', batal: 'Retur dibatalkan', dariRak: 'Masuk dari rak retur'};
const RT_MRAK = {masuk: 'Masuk dari retur', dariReject: 'Diperbaiki dari reject', manual: 'Tambah manual', pos: 'Pindah ke stok POS', reject: 'Pindah ke reject', batal: 'Retur dibatalkan', desain: 'Ubah desain', sku: 'Tambah dari SKU'};

/* ---------- akses ---------- */
function rtCan_(u) { return isAdm_(u) || has_(u, 'retur') || has_(u, 'retur_kelola'); }
function rtKel_(u) { return isAdm_(u) || has_(u, 'retur_kelola'); }
function rtNeedKel_(u) { if (!rtKel_(u)) throw new Error('Hanya Supervisor / Admin yang boleh melakukan ini.'); }

/** Pintu masuk dari aplikasi: api('retur', [aksi, data]). */
function retur_(a, u) {
  /* 13 Des 2026: Order Marketplace (OrderMarketplace.gs) — aksi berawalan 'mp', sebelum cek izin Retur */
  if (String(a[0] || '').indexOf('mp') === 0) {
    const mpAct = String(a[0]);
    try { return orderMp_(mpAct, a[1] || {}, u); }
    finally { if (mpAct !== 'mpList') rtVerBump_(); } // v3.1: data order berubah -> cache order Retur diperbarui
  }
  if (!rtCan_(u)) throw new Error('Akses ditolak: akun Anda belum diberi akses menu Retur.');
  const act = String(a[0] || ''), p = a[1] || {};
  try {
  switch (act) {
    case 'init': return rtInit_(u);
    case 'cari': return rtCari_(p);
    case 'simpan': return rtSimpan_(p, u);
    case 'kirim': return rtKirim_(p, u);
    case 'edit': return rtEdit_(p, u);
    case 'banding': return rtBanding_(p, u);
    case 'batal': rtNeedKel_(u); return rtBatal_(p, u);
    case 'reject': rtNeedKel_(u); return rtReject_(p, u);
    case 'toko': rtNeedKel_(u); return rtToko_(p);
    case 'rak': return rtRakAksi_(p, u);
    case 'rakTambah': rtNeedKel_(u); return rtRakTambah_(p, u);
    case 'rakJenis': rtNeedKel_(u); return rtRakJenis_(p);
    case 'rakDesain': return rtRakDesain_(p, u);
    case 'rakUbah': return rtRakDesain_(p, u);
    case 'rakSku': rtNeedKel_(u); return rtRakSku_(p, u);
    case 'jenis': rtNeedKel_(u); return rtJenisSimpan_(p);
    case 'terjual': return rtTerjual_(p);
    case 'orderList': return rtOrderList_(p, u);
    case 'orderCari': return rtOrderCari_(p, u);
    case 'petaSimpan': if (!rtKel_(u)) rtPetaLokal_(p); return rtPetaSimpan_(p, u);
    case 'petaHapus': rtNeedKel_(u); return rtPetaHapus_(p);
    case 'rjKet': return rtRjKet_(p, u);
    case 'rjTambah': rtNeedKel_(u); return rtRjTambah_(p, u);
    case 'cacat': rtNeedKel_(u); return rtCacatSimpan_(p);
    default: throw new Error('Perintah retur tidak dikenal.');
  }
  } finally {
    /* data retur berubah (atau mungkin berubah sebagian) -> salinan cepat di cache server otomatis tidak dipakai lagi */
    if (RT_TULIS[act]) rtVerBump_();
  }
}
const RT_TULIS = {simpan: 1, kirim: 1, edit: 1, banding: 1, batal: 1, reject: 1, toko: 1, rak: 1, rakTambah: 1, rakJenis: 1, rakDesain: 1, rakUbah: 1, rakSku: 1, jenis: 1, petaSimpan: 1, petaHapus: 1, rjKet: 1, rjTambah: 1, cacat: 1};

/* ---------- spreadsheet retur ---------- */
let RT_SS_ = null;
function rtSS_() { if (!RT_SS_) RT_SS_ = SpreadsheetApp.openById(RETUR_SS_ID); return RT_SS_; }
function rtSh_(k) {
  const s = rtSS_(), d = RT[k];
  let sh = s.getSheetByName(d.n);
  if (!sh) {
    sh = s.insertSheet(d.n);
    sh.getRange(1, 1, 1, d.c.length).setValues([d.c.map(function (x) { return x[1]; })]).setFontWeight('bold');
    d.t.forEach(function (col) { sh.getRange(1, col, sh.getMaxRows(), 1).setNumberFormat('@'); });
    sh.setFrozenRows(1);
    const s1 = s.getSheetByName('Sheet1');
    if (s1 && s1.getLastRow() === 0 && s.getSheets().length > 1) { try { s.deleteSheet(s1); } catch (e) {} }
  } else if (!RT_HDR_[k]) {
    /* lembar lama: tambahkan judul kolom yang belum ada (mis. kolom Desain) */
    const lc = sh.getLastColumn();
    if (lc < d.c.length) {
      sh.getRange(1, lc + 1, 1, d.c.length - lc).setValues([d.c.slice(lc).map(function (x) { return x[1]; })]).setFontWeight('bold');
      d.t.forEach(function (col) { if (col > lc) sh.getRange(1, col, sh.getMaxRows(), 1).setNumberFormat('@'); });
    }
  }
  RT_HDR_[k] = 1;
  return sh;
}
const RT_HDR_ = {};
function rtRows_(k) {
  const sh = rtSh_(k), d = RT[k], lr = sh.getLastRow();
  if (lr < 2) return [];
  const key0 = d.c[0][0];
  return sh.getRange(2, 1, lr - 1, d.c.length).getValues().map(function (r, i) {
    const o = {_row: i + 2};
    d.c.forEach(function (c, j) { const v = r[j]; o[c[0]] = v instanceof Date ? v.toISOString() : v; });
    return o;
  }).filter(function (o) { return String(o[key0]) !== ''; });
}
function rtVals_(k, o) { return RT[k].c.map(function (c) { const v = o[c[0]]; return v == null ? '' : v; }); }
function rtAdd_(k, list) {
  if (!list.length) return;
  const sh = rtSh_(k), lr = Math.max(sh.getLastRow(), 1);
  sh.getRange(lr + 1, 1, list.length, RT[k].c.length).setValues(list.map(function (o) { return rtVals_(k, o); }));
}
function rtPut_(k, o) { rtSh_(k).getRange(o._row, 1, 1, RT[k].c.length).setValues([rtVals_(k, o)]); }
function rtId_() { return String(Date.now()) + String(Math.floor(Math.random() * 900 + 100)); }
function rtStr_(v, n) { return String(v == null ? '' : v).trim().slice(0, n || 120); }
function rtClean_(o) { const x = {}; Object.keys(o).forEach(function (k) { if (k !== '_row') x[k] = o[k]; }); return x; }

function rtAtur_() {
  const o = {};
  rtRows_('atur').forEach(function (r) { try { o[r.k] = JSON.parse(r.v); } catch (e) { o[r.k] = r.v; } });
  return o;
}
function rtAturSet_(k, v) {
  const r = rtRows_('atur').filter(function (x) { return x.k === k; })[0], val = JSON.stringify(v);
  if (r) { r.v = val; rtPut_('atur', r); } else rtAdd_('atur', [{k: k, v: val}]);
}

/* ---------- produk Positif POS ---------- */
/** Peta varian POS: id -> {id, name, price, stock, bc, cat}. fresh = baca langsung dari sheet (dipakai di dalam kunci). */
function rtVars_(u, fresh) {
  const P = {}, cnt = {}, M = {};
  const V = fresh ? rows_('variants') : readColl_('variants', u);
  (fresh ? rows_('products') : readColl_('products', u)).forEach(function (p) { P[String(p.id)] = p; });
  V.forEach(function (v) { const k = String(v.pid); cnt[k] = (cnt[k] || 0) + 1; });
  V.forEach(function (v) {
    const p = P[String(v.pid)];
    if (!p) return;
    const st = +v.stock || 0;
    if (st >= 9999) return; // jasa
    const lb = [v.color, v.size].map(function (x) { return String(x == null ? '' : x).trim(); }).filter(String).join(' / ');
    M[String(v.id)] = {id: String(v.id), name: String(p.name) + (cnt[String(v.pid)] > 1 ? ' (' + (lb || 'Standar') + ')' : ''),
      price: +v.price || +p.price || 0, stock: st, bc: String(v.barcode || v.id), cat: String(p.cat || ''),
      pid: String(v.pid), color: String(v.color == null ? '' : v.color).trim(), size: String(v.size == null ? '' : v.size).trim(),
      img: /^https:\/\//.test(String(v.img || '')) ? String(v.img) : ''};
  });
  return M;
}
/** Tambah / kurangi stok produk POS + catat di Riwayat Stok. Dipanggil di dalam kunci. */
function rtStok_(M, vid, d, note) {
  const v = M[String(vid)];
  if (!v) throw new Error('Produk tidak ditemukan di Positif POS (ID ' + vid + ').');
  const before = v.stock, after = Math.max(0, before + d);
  applyColl_('variants', [{t: 'update', id: String(vid), d: {_d: d}}]);
  applyColl_('log', [{t: 'set', id: rtId_(), d: {date: new Date().toISOString(), name: v.name, type: 'Retur', before: before, after: after, note: note}}]);
  v.stock = after;
}
/** Naikkan versi data POS supaya semua perangkat memuat stok terbaru. */
function rtBump_() {
  const p = PropertiesService.getScriptProperties(), o = ver_(), v = o + 1;
  p.setProperty('ver', String(v));
  try { markVer_(o, v, ['variants', 'log']); } catch (e) {}
}
/** Tambah / kurangi Stok Reject. */
function rtRej_(vid, name, price, d) {
  const r = rtRows_('reject').filter(function (x) { return String(x.vid) === String(vid); })[0];
  if (r) {
    const ns = (+r.stock || 0) + d;
    if (ns < 0) throw new Error('Stok reject ' + r.name + ' tinggal ' + (+r.stock || 0) + ' pcs.');
    r.stock = ns;
    if (name) r.name = name;
    if (price) r.price = price;
    rtPut_('reject', r);
  } else {
    if (d < 0) throw new Error('Stok reject ' + name + ' kosong.');
    rtAdd_('reject', [{vid: String(vid), name: name, price: price || 0, stock: d}]);
  }
}
/* ---------- v2.8: keterangan reject per pcs ---------- */
function rtCacatList_(at) { return Array.isArray(at.cacat) && at.cacat.length ? at.cacat : RT_CACAT_DEF; }
/** Bersihkan 1 keterangan dari aplikasi. */
function rtKetIn_(k) {
  k = k || {};
  const bg = rtStr_(k.bagian, 30);
  return {bagian: bg, cacat: rtStr_(k.cacat, 40), catatan: rtStr_(k.catatan, 200), desain: rtDs_(k.desain)};
}
const rtKetIsi_ = function (k) { return !!(k.bagian || k.cacat || k.catatan || k.desain); };
/** Ringkasan keterangan untuk kolom Catatan di Mutasi Reject. */
function rtKetTeks_(L) {
  const c = {};
  L.forEach(function (k) {
    const t = [k.desain ? 'desain ' + k.desain : '', [k.bagian, k.cacat].filter(String).join(' - '), k.catatan].filter(String).join(', ');
    if (t) c[t] = (c[t] || 0) + 1;
  });
  return Object.keys(c).map(function (t) { return t + (c[t] > 1 ? ' x' + c[t] : ''); }).join('; ');
}
/** Tambah baris keterangan untuk vid (yang kosong semua tidak disimpan). */
function rtKetAdd_(vid, L, u) {
  const now = new Date().toISOString();
  rtAdd_('rket', L.filter(rtKetIsi_).map(function (k, i) {
    return {id: rtId_() + i, vid: String(vid), bagian: k.bagian, cacat: k.cacat, catatan: k.catatan, desain: k.desain, date: now, by: u ? u.name : ''};
  }));
}
/** Hapus baris keterangan: ids yang dipilih dulu; lalu pastikan jumlah baris tidak melebihi stok reject
 *  (kelebihan dibuang mulai dari yang paling lama, desain ds didahulukan bila diisi). Mengembalikan baris yang dihapus. */
function rtKetKurang_(vid, ids, ds) {
  const sh = rtSh_('rket'), all = rtRows_('rket').filter(function (x) { return String(x.vid) === String(vid); });
  const rj = rtRows_('reject').filter(function (x) { return String(x.vid) === String(vid); })[0], st = rj ? +rj.stock || 0 : 0;
  const set = {}, del = [];
  (ids || []).forEach(function (i) { set[String(i)] = 1; });
  all.forEach(function (x) { if (set[String(x.id)]) del.push(x); });
  let sisa = all.filter(function (x) { return !set[String(x.id)]; });
  let lebih = sisa.length - st;
  if (lebih > 0) {
    const urut = sisa.slice().sort(function (a, b) {
      const pa = ds != null && rtDs_(a.desain) === rtDs_(ds) ? 0 : 1, pb = ds != null && rtDs_(b.desain) === rtDs_(ds) ? 0 : 1;
      return pa - pb || (String(a.date) < String(b.date) ? -1 : 1);
    });
    urut.slice(0, lebih).forEach(function (x) { del.push(x); });
  }
  del.map(function (x) { return x._row; }).sort(function (a, b) { return b - a; }).forEach(function (r) { sh.deleteRow(r); });
  return del;
}
/** Simpan keterangan semua pcs satu varian (mengganti yang lama). Boleh semua yang punya akses Retur. */
function rtRjKet_(p, u) {
  const vid = String(p.vid || ''), L = (Array.isArray(p.pcs) ? p.pcs : []).map(rtKetIn_);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const rj = rtRows_('reject').filter(function (x) { return String(x.vid) === vid; })[0], st = rj ? +rj.stock || 0 : 0;
    if (!st) throw new Error('Barang tidak ada di stok reject.');
    const isi = L.filter(rtKetIsi_);
    if (isi.length > st) throw new Error('Keterangan lebih banyak dari stok reject (' + st + ' pcs).');
    const sh = rtSh_('rket');
    rtRows_('rket').filter(function (x) { return String(x.vid) === vid; }).map(function (x) { return x._row; })
      .sort(function (a, b) { return b - a; }).forEach(function (r) { sh.deleteRow(r); });
    rtKetAdd_(vid, isi, u);
    return {ok: true};
  } finally { lock.releaseLock(); }
}
/** Tambah manual langsung ke stok reject (tanpa lewat rak retur) + keterangan per pcs. */
function rtRjTambah_(p, u) {
  const qty = Math.floor(+p.qty || 0), note = rtStr_(p.note, 200);
  if (qty < 1 || qty > 999) throw new Error('Jumlah tidak valid.');
  const L = (Array.isArray(p.pcs) ? p.pcs : []).slice(0, qty).map(rtKetIn_);
  if (!note && !L.some(rtKetIsi_)) throw new Error('Isi keterangan cacat atau catatan.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const M = rtVars_(u, true), v = M[String(p.vid)];
    if (!v) throw new Error('Produk tidak ditemukan di Positif POS.');
    if (!/kaos/i.test(v.cat + ' ' + v.name)) L.forEach(function (k) { k.desain = ''; });
    rtRej_(v.id, v.name, v.price, qty);
    rtKetAdd_(v.id, L, u);
    rtAdd_('mutasi', [{id: rtId_(), date: new Date().toISOString(), vid: v.id, name: v.name, type: RT_MUT.manual, qty: qty, price: v.price, by: u.name,
      note: [rtKetTeks_(L), note].filter(String).join(' · ').slice(0, 300), rid: ''}]);
    return {ok: true};
  } finally { lock.releaseLock(); }
}
function rtCacatSimpan_(p) {
  const L = (Array.isArray(p.cacat) ? p.cacat : []).map(function (x) { return rtStr_(x, 40); }).filter(String);
  if (!L.length || L.length > 30) throw new Error('Isi 1-30 jenis cacat.');
  rtAturSet_('cacat', L);
  return {cacat: L};
}

/** Jenis produk di rak retur, otomatis dari kategori / nama produk POS. */
function rtJenisList_(at) { return Array.isArray(at.jenis) && at.jenis.length ? at.jenis : RT_JENIS_DEF; }
function rtJenisOf_(v, L) {
  const c = String(v.cat || '').toLowerCase(), n = String(v.name || '').toLowerCase();
  for (let i = 0; i < L.length; i++) { const k = String(L[i]).toLowerCase(); if (k && c.indexOf(k) >= 0) return L[i]; }
  for (let i = 0; i < L.length; i++) { const k = String(L[i]).toLowerCase(); if (k && n.indexOf(k) >= 0) return L[i]; }
  return 'Lainnya';
}
/** Kode desain: SKU Shopee dalam huruf besar ('' = polos / tanpa desain). */
function rtDs_(v) { return String(v == null ? '' : v).trim().toUpperCase().slice(0, 60); }
/** Tambah / kurangi Stok Retur (rak retur). Satu baris per ID varian + desain. */
function rtRak_(vid, name, price, jenis, d, desain) {
  const ds = rtDs_(desain);
  const r = rtRows_('rak').filter(function (x) { return String(x.vid) === String(vid) && rtDs_(x.desain) === ds; })[0], now = new Date().toISOString();
  if (r) {
    const old = +r.stock || 0, ns = old + d;
    if (ns < 0) throw new Error('Stok di rak retur ' + r.name + ' tinggal ' + old + ' pcs.');
    r.stock = ns;
    if (name) r.name = name;
    if (price) r.price = price;
    if (jenis && !r.jenis) r.jenis = jenis;
    if (old <= 0 && ns > 0) r.since = now;
    if (ns <= 0) r.since = '';
    rtPut_('rak', r);
  } else {
    if (d < 0) throw new Error('Stok di rak retur ' + name + ' kosong.');
    rtAdd_('rak', [{vid: String(vid), name: name, price: price || 0, jenis: jenis || 'Lainnya', stock: d, since: now, desain: ds}]);
  }
}
/** Simpan foto ke Google Drive (folder "Positif Retur Foto", tidak dibagikan publik). */
function rtFoto_(dataUrl) {
  const m = /^data:(image\/[a-z+]+);base64,(.*)$/.exec(String(dataUrl || ''));
  if (!m) return '';
  const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], 'retur-' + Date.now() + '.jpg');
  const it = DriveApp.getFoldersByName('Positif Retur Foto');
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder('Positif Retur Foto');
  return folder.createFile(blob).getUrl();
}

/* ---------- aksi ---------- */
/* ---------- CEPAT: data retur disimpan sementara di cache server ----------
 * Membuka spreadsheet "Positif RETUR" + membaca 7 lembar adalah bagian paling lambat.
 * Hasilnya disimpan di cache dengan kunci "versi data retur" (rtver). Setiap aksi yang mengubah data
 * menaikkan versi itu, jadi cache tidak pernah basi karena perubahan dari aplikasi.
 * Edit manual langsung di spreadsheet RETUR: jalankan bersihkanCacheRetur (atau tunggu maks. 6 jam).
 */
const RT_CTTL = 21600; // 6 jam (batas CacheService)
function rtVer_() { return PropertiesService.getScriptProperties().getProperty('rtver') || '0'; }
function rtVerBump_() { try { PropertiesService.getScriptProperties().setProperty('rtver', Date.now() + '-' + Math.random().toString(36).slice(2, 8)); } catch (e) {} }
function rtCacheGet_(v) {
  try {
    const ch = CacheService.getScriptCache(), base = 'rti_' + v, meta = ch.get(base);
    if (!meta) return null;
    const n = +meta, keys = [];
    for (let i = 0; i < n; i++) keys.push(base + '#' + i);
    const parts = ch.getAll(keys);
    let raw = '';
    for (let i = 0; i < n; i++) { if (parts[keys[i]] == null) return null; raw += parts[keys[i]]; }
    return JSON.parse(raw);
  } catch (e) { return null; }
}
function rtCachePut_(v, obj) {
  try {
    const raw = JSON.stringify(obj), size = 45000, put = {}, base = 'rti_' + v;
    if (raw.length > size * 60) return;
    let n = 0;
    for (let i = 0; i < raw.length; i += size) put[base + '#' + (n++)] = raw.slice(i, i + size);
    put[base] = String(n);
    CacheService.getScriptCache().putAll(put, RT_CTTL);
  } catch (e) {}
}
/** Bagian data retur yang sama untuk semua pengguna (dari cache bila ada). */
function rtData_() {
  const v = rtVer_();
  const hit = rtCacheGet_(v);
  if (hit) return hit;
  const at = rtAtur_(), cut = new Date(Date.now() - 400 * 864e5).toISOString();
  const R = rtRows_('retur').filter(function (r) { return String(r.date) >= cut; }), idx = {};
  R.forEach(function (r) { r.items = []; idx[String(r.id)] = r; });
  rtRows_('detail').forEach(function (d) {
    const r = idx[String(d.rid)];
    if (r) r.items.push({vid: String(d.vid), name: String(d.name), qty: +d.qty || 0, price: +d.price || 0, dec: String(d.dec), desain: rtDs_(d.desain)});
  });
  const D = {
    toko: Array.isArray(at.toko) && at.toko.length ? at.toko : RT_TOKO,
    jenis: RT_JENIS, alasan: RT_ALASAN, sumber: RT_SUMBER, banding: RT_BANDING,
    retur: R.map(function (r) {
      const x = rtClean_(r);
      x.id = String(x.id); x.no = String(x.no); x.resi = String(x.resi); x.ongkir = +x.ongkir || 0;
      x.foto = String(x.foto || '').split(/\s+/).filter(String);
      return x;
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }),
    jenisList: rtJenisList_(at),
    rak: rtRows_('rak').filter(function (x) { return +x.stock > 0; }).map(function (x) {
      return {vid: String(x.vid), name: String(x.name), price: +x.price || 0, jenis: String(x.jenis || 'Lainnya'), stock: +x.stock || 0, since: String(x.since || ''), desain: rtDs_(x.desain)};
    }),
    peta: rtRows_('peta').map(function (x) {
      return {sku: rtDs_(x.sku), jenis: String(x.jenis), pid: String(x.pid), pid2: String(x.pid2 || ''), desain: String(x.desain || ''), by: String(x.by || ''), date: String(x.date || '')};
    }),
    mrak: rtRows_('mrak').slice(-400).reverse().map(function (x) {
      const o = rtClean_(x); o.qty = +o.qty || 0; o.vid = String(o.vid); o.desain = rtDs_(o.desain); return o;
    }),
    reject: (function () {
      const K = {};
      rtRows_('rket').forEach(function (k) {
        (K[String(k.vid)] = K[String(k.vid)] || []).push({id: String(k.id), bagian: String(k.bagian || ''), cacat: String(k.cacat || ''), catatan: String(k.catatan || ''), desain: rtDs_(k.desain)});
      });
      return rtRows_('reject').filter(function (x) { return +x.stock > 0; }).map(function (x) {
        const st = +x.stock || 0;
        return {vid: String(x.vid), name: String(x.name), price: +x.price || 0, stock: st, pcs: (K[String(x.vid)] || []).slice(0, st)};
      });
    })(),
    bagianList: RT_BAGIAN,
    cacatList: rtCacatList_(at),
    mutasi: rtRows_('mutasi').slice(-400).reverse().map(function (x) {
      const o = rtClean_(x); o.qty = +o.qty || 0; o.price = +o.price || 0; o.vid = String(o.vid); return o;
    })
  };
  /* simpan dengan versi saat mulai membaca: kalau ada perubahan di tengah jalan, versi sudah naik dan salinan ini tidak dipakai */
  rtCachePut_(v, D);
  return D;
}
function rtInit_(u) {
  const D = rtData_(), M = rtVars_(u, false);
  const pj = (u.all || []).filter(function (x) { return x.on && perm_(x, u.roles).indexOf('prod_jahit') >= 0; }).map(function (x) { return x.name; });
  const P = readColl_('products', u).map(function (p) { return {id: String(p.id), name: String(p.name), cat: String(p.cat || '')}; });
  const out = {me: u.name, kel: rtKel_(u), penjahit: pj, vars: Object.keys(M).map(function (k) { return M[k]; }), prods: P, pjenis: RT_PJENIS};
  Object.keys(D).forEach(function (k) { out[k] = D[k]; });
  return out;
}
/** Dipanggil penghangat (keepWarm, tiap 5 menit): siapkan cache produk + retur supaya menu Retur selalu cepat. */
function rtWarm_() {
  const u0 = {perm: []};
  readColl_('products', u0);
  readColl_('variants', u0);
  rtData_();
}
/** Jalankan dari editor kalau baru mengedit spreadsheet "Positif RETUR" secara manual. */
function bersihkanCacheRetur() { rtVerBump_(); Logger.log('Cache retur dibersihkan.'); }

/** Cari no. pesanan / resi di data penjualan POS (6000 transaksi terakhir). */
function rtCari_(p) {
  const no = rtStr_(p.no, 60);
  if (no.length < 4) throw new Error('No. pesanan terlalu pendek.');
  const L = tailRows_('sales', 6000);
  for (let i = L.length - 1; i >= 0; i--) {
    const s = L[i];
    if (JSON.stringify(s).indexOf(no) < 0) continue;
    const items = (Array.isArray(s.items) ? s.items : []).map(function (it) {
      return {vid: String(it.id), name: String(it.name || ''), qty: +it.qty || 1, price: +it.price || 0};
    });
    return {found: true, sale: {id: s.id, date: s.date, total: +s.total || 0}, items: items};
  }
  return {found: false, items: []};
}

/** Baca & periksa isi form retur (dipakai simpan dan edit). */
function rtForm_(p) {
  const toko = rtStr_(p.toko, 40), no = rtStr_(p.no, 60), resi = rtStr_(p.resi, 60);
  if (!toko) throw new Error('Pilih toko.');
  if (!no && !resi) throw new Error('Isi no. pesanan atau resi retur.');
  const items = (Array.isArray(p.items) ? p.items : []).map(function (it) {
    return {vid: rtStr_(it.vid, 40), name: rtStr_(it.name, 120), qty: Math.floor(+it.qty || 0), price: Math.max(0, Math.round(+it.price || 0)), dec: String(it.dec || ''),
      desain: it.dec === 'custom' ? '' : rtDs_(it.desain)};
  });
  if (!items.length) throw new Error('Tambahkan minimal 1 barang.');
  items.forEach(function (it) {
    if (!RT_DEC[it.dec]) throw new Error('Pilih keputusan untuk ' + (it.name || 'barang') + '.');
    if (it.qty < 1 || it.qty > 999) throw new Error('Jumlah ' + (it.name || 'barang') + ' tidak valid.');
    if (it.dec === 'custom' && !it.name) throw new Error('Isi nama barang custom.');
    if (it.dec !== 'custom' && !it.vid) throw new Error('Barang ' + (it.name || '') + ' belum dipilih dari daftar produk.');
    if (it.dec === 'jual' && it.desain) throw new Error((it.name || 'Barang') + ' bersablon tidak bisa masuk stok POS (stok POS untuk kaos polos). Pilih Rak retur atau Reject.');
  });
  const banding = RT_BANDING.indexOf(String(p.banding || '')) >= 0 ? String(p.banding || '') : '';
  return {toko: toko, no: no, resi: resi, items: items, banding: banding, jenis: rtStr_(p.jenis, 40), alasan: rtStr_(p.alasan, 60),
    sumber: rtStr_(p.sumber, 40), penjahit: p.sumber === 'Jahit' ? rtStr_(p.penjahit, 40) : '', ongkir: Math.max(0, Math.round(+p.ongkir || 0)), note: rtStr_(p.note, 300)};
}
/** Lengkapi nama & harga dari POS. */
function rtItemPos_(items, M) {
  items.forEach(function (it) {
    if (it.dec === 'custom') return;
    const v = M[it.vid];
    if (!v) throw new Error('Produk ' + (it.name || it.vid) + ' tidak ditemukan di Positif POS.');
    it.name = v.name; it.price = v.price;
  });
}
/** Simpan paket retur ke KERANJANG. Stok belum berubah sampai dikirim (rtKirim_). */
function rtSimpan_(p, u) {
  const f = rtForm_(p);
  if (!p.force) {
    const dup = rtRows_('retur').filter(function (r) {
      return r.status !== 'batal' && ((f.no && String(r.no) === f.no) || (f.resi && String(r.resi) === f.resi));
    })[0];
    if (dup) throw new Error('DUP Pesanan / resi ini sudah dicatat pada ' +
      Utilities.formatDate(new Date(dup.date), 'Asia/Jakarta', 'd MMM yyyy HH:mm') + ' oleh ' + dup.by + '.');
  }
  const foto = (Array.isArray(p.foto) ? p.foto : []).slice(0, 3).map(rtFoto_).filter(String);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const M = rtVars_(u, true), id = rtId_(), now = new Date().toISOString();
    rtItemPos_(f.items, M);
    /* paket yang isinya hanya barang custom tidak perlu dikirim ke mana pun */
    const fisik = f.items.some(function (it) { return it.dec !== 'custom'; });
    rtAdd_('retur', [{id: id, date: now, toko: f.toko, no: f.no, resi: f.resi, jenis: f.jenis, alasan: f.alasan, sumber: f.sumber, penjahit: f.penjahit,
      ongkir: f.ongkir, banding: f.banding, note: f.note, foto: foto.join(' '), by: u.name, status: fisik ? 'keranjang' : 'aktif', batal: ''}]);
    rtAdd_('detail', f.items.map(function (it, i) {
      return {id: id + '-' + (i + 1), rid: id, vid: it.vid, name: it.name, qty: it.qty, price: it.price, dec: it.dec, date: now, desain: it.desain};
    }));
    return {id: id, keranjang: fisik};
  } finally { lock.releaseLock(); }
}
/** Kirim isi keranjang: barang masuk rak retur / stok POS / reject sesuai keputusan. */
function rtKirim_(p, u) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const r = rtRows_('retur').filter(function (x) { return String(x.id) === String(p.id); })[0];
    if (!r) throw new Error('Data retur tidak ditemukan.');
    if (r.status === 'batal') throw new Error('Retur ini sudah dibatalkan.');
    if (r.status !== 'keranjang') throw new Error('Barang retur ini sudah dikirim ke stok.');
    const D = rtRows_('detail').filter(function (d) { return String(d.rid) === String(r.id); });
    const M = rtVars_(u, true), now = new Date().toISOString(), ref = String(r.no || r.resi), mut = [], mr = [], JL = rtJenisList_(rtAtur_());
    let pos = false;
    D.forEach(function (d) {
      const q = +d.qty || 0, ds = rtDs_(d.desain);
      if (d.dec === 'custom' || q < 1) return;
      const v = M[String(d.vid)];
      if (!v) throw new Error('Produk ' + d.name + ' tidak ditemukan di Positif POS.');
      if (d.dec === 'jual') { rtStok_(M, d.vid, q, 'Retur ' + ref + ' · ' + u.name); pos = true; }
      else if (d.dec === 'rak') {
        const jn = rtJenisOf_(v, JL);
        rtRak_(d.vid, v.name, v.price, jn, q, ds);
        mr.push({id: rtId_() + mr.length, date: now, vid: String(d.vid), name: v.name, jenis: jn, type: RT_MRAK.masuk, qty: q, by: u.name, note: 'Retur ' + ref, rid: String(r.id), desain: ds});
      } else if (d.dec === 'reject') {
        rtRej_(d.vid, v.name, v.price, q);
        if (ds) { const kl = []; for (let i = 0; i < q; i++) kl.push({bagian: '', cacat: '', catatan: '', desain: ds}); rtKetAdd_(d.vid, kl, u); }
        mut.push({id: rtId_() + mut.length, date: now, vid: String(d.vid), name: v.name, type: RT_MUT.masuk, qty: q, price: v.price, by: u.name, note: 'Retur ' + ref + (ds ? ' · desain ' + ds : ''), rid: String(r.id)});
      }
    });
    rtAdd_('mutasi', mut);
    rtAdd_('mrak', mr);
    r.status = 'aktif';
    r.note = (String(r.note || '') + '\nDikirim ke stok: ' + u.name + ' · ' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'd MMM yyyy HH:mm')).trim().slice(0, 500);
    rtPut_('retur', r);
    if (pos) rtBump_();
    return {ok: true};
  } finally { lock.releaseLock(); }
}
/** Edit paket yang masih di keranjang (data paket + daftar barang). Foto lama tetap, foto baru ditambahkan (maks. 3). */
function rtEdit_(p, u) {
  const f = rtForm_(p);
  const fotoBaru = (Array.isArray(p.foto) ? p.foto : []).slice(0, 3).map(rtFoto_).filter(String);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const r = rtRows_('retur').filter(function (x) { return String(x.id) === String(p.id); })[0];
    if (!r) throw new Error('Data retur tidak ditemukan.');
    if (r.status !== 'keranjang') throw new Error('Hanya paket yang masih di keranjang yang bisa diedit.');
    const M = rtVars_(u, true), now = new Date().toISOString();
    rtItemPos_(f.items, M);
    ['toko', 'no', 'resi', 'jenis', 'alasan', 'sumber', 'penjahit', 'ongkir', 'banding', 'note'].forEach(function (k) { r[k] = f[k]; });
    r.foto = String(r.foto || '').split(/\s+/).filter(String).concat(fotoBaru).slice(0, 3).join(' ');
    rtPut_('retur', r);
    /* ganti daftar barang: hapus baris lama (dari bawah), tambah baris baru */
    const sh = rtSh_('detail');
    rtRows_('detail').filter(function (d) { return String(d.rid) === String(r.id); }).map(function (d) { return d._row; })
      .sort(function (a, b) { return b - a; }).forEach(function (row) { sh.deleteRow(row); });
    rtAdd_('detail', f.items.map(function (it, i) {
      return {id: r.id + '-' + (i + 1), rid: String(r.id), vid: it.vid, name: it.name, qty: it.qty, price: it.price, dec: it.dec, date: String(r.date), desain: it.desain};
    }));
    return {ok: true};
  } finally { lock.releaseLock(); }
}

function rtBanding_(p, u) {
  const val = String(p.banding || '');
  if (RT_BANDING.indexOf(val) < 0) throw new Error('Status banding tidak valid.');
  if ((val === 'Menang' || val === 'Kalah') && !rtKel_(u)) throw new Error('Hasil banding hanya diisi Supervisor / Admin.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const r = rtRows_('retur').filter(function (x) { return String(x.id) === String(p.id); })[0];
    if (!r) throw new Error('Data retur tidak ditemukan.');
    r.banding = val;
    rtPut_('retur', r);
    return {ok: true};
  } finally { lock.releaseLock(); }
}

/** Batalkan retur: stok dikembalikan seperti sebelum retur dicatat. */
function rtBatal_(p, u) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const r = rtRows_('retur').filter(function (x) { return String(x.id) === String(p.id); })[0];
    if (!r) throw new Error('Data retur tidak ditemukan.');
    if (r.status === 'batal') throw new Error('Retur ini sudah dibatalkan.');
    if (r.status === 'keranjang') {
      /* belum dikirim ke stok: cukup tandai batal */
      r.status = 'batal';
      r.batal = u.name + ' · ' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'd MMM yyyy HH:mm');
      rtPut_('retur', r);
      return {ok: true};
    }
    const D = rtRows_('detail').filter(function (d) { return String(d.rid) === String(r.id); });
    const cek = function (dec, sheet, msg) {
      const need = {}, have = {}, key = function (x) { return String(x.vid) + (sheet === 'rak' ? '|' + rtDs_(x.desain) : ''); };
      D.forEach(function (d) { if (d.dec === dec) need[key(d)] = (need[key(d)] || 0) + (+d.qty || 0); });
      rtRows_(sheet).forEach(function (x) { have[key(x)] = +x.stock || 0; });
      Object.keys(need).forEach(function (v) { if ((have[v] || 0) < need[v]) throw new Error(msg); });
    };
    cek('reject', 'reject', 'Tidak bisa dibatalkan: sebagian barang reject dari retur ini sudah diperbaiki / dijual / dibuang.');
    cek('rak', 'rak', 'Tidak bisa dibatalkan: sebagian barang dari retur ini sudah dipindah dari rak retur.');
    const M = rtVars_(u, true), now = new Date().toISOString(), ref = String(r.no || r.resi), mut = [], mr = [];
    let pos = false;
    D.forEach(function (d) {
      const q = +d.qty || 0;
      if (d.dec === 'jual' && M[String(d.vid)]) { rtStok_(M, d.vid, -q, 'Batal retur ' + ref + ' · ' + u.name); pos = true; }
      else if (d.dec === 'rak') {
        rtRak_(d.vid, '', 0, '', -q, d.desain);
        mr.push({id: rtId_() + mr.length, date: now, vid: String(d.vid), name: d.name, jenis: '', type: RT_MRAK.batal, qty: -q, by: u.name, note: 'Batal retur ' + ref, rid: String(r.id), desain: rtDs_(d.desain)});
      }
      else if (d.dec === 'reject') {
        rtRej_(d.vid, '', 0, -q);
        rtKetKurang_(d.vid, [], rtDs_(d.desain));
        mut.push({id: rtId_() + mut.length, date: now, vid: String(d.vid), name: d.name, type: RT_MUT.batal, qty: -q, price: +d.price || 0, by: u.name, note: 'Batal retur ' + ref, rid: String(r.id)});
      }
    });
    rtAdd_('mutasi', mut);
    rtAdd_('mrak', mr);
    r.status = 'batal';
    r.batal = u.name + ' · ' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'd MMM yyyy HH:mm');
    rtPut_('retur', r);
    if (pos) rtBump_();
    return {ok: true};
  } finally { lock.releaseLock(); }
}

/** Tindakan stok reject: perbaiki, obral, buang.
 *  v2.8: aplikasi mengirim p.pcs = keterangan semua pcs (urutan di layar) + p.pilih = nomor urut pcs yang diproses.
 *  Keterangan pcs yang tidak dipilih disimpan ulang (sekalian menyimpan editan), yang dipilih dihapus.
 *  Perbaiki: kaos kembali ke RAK RETUR (per desain pcs-nya), produk lain kembali ke stok POS. */
function rtReject_(p, u) {
  const type = String(p.type || '');
  const L = Array.isArray(p.pcs) ? p.pcs.slice(0, 999).map(rtKetIn_) : null;
  const pil = L ? (Array.isArray(p.pilih) ? p.pilih : []).map(function (i) { return Math.floor(+i); })
    .filter(function (i, k, a) { return i >= 0 && i < L.length && a.indexOf(i) === k; }) : null;
  const qty = L ? pil.length : Math.floor(+p.qty || 0);
  if (['perbaiki', 'obral', 'buang'].indexOf(type) < 0) throw new Error('Tindakan tidak valid.');
  if (qty < 1) throw new Error('Pilih barang / isi jumlah.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const r = rtRows_('reject').filter(function (x) { return String(x.vid) === String(p.vid); })[0];
    if (!r || (+r.stock || 0) < qty) throw new Error('Stok reject tidak cukup (tersisa ' + (r ? +r.stock || 0 : 0) + ' pcs). Muat ulang lalu coba lagi.');
    rtRej_(r.vid, '', 0, -qty);
    let pilih = [];
    if (L) {
      pilih = pil.map(function (i) { return L[i]; });
      const sh = rtSh_('rket');
      rtRows_('rket').filter(function (x) { return String(x.vid) === String(r.vid); }).map(function (x) { return x._row; })
        .sort(function (a, b) { return b - a; }).forEach(function (row) { sh.deleteRow(row); });
      rtKetAdd_(r.vid, L.filter(function (k, i) { return pil.indexOf(i) < 0; }), u);
    }
    rtKetKurang_(r.vid, [], null);
    const now = new Date().toISOString();
    let tujuan = '';
    if (type === 'perbaiki') {
      const M = rtVars_(u, true), v = M[String(r.vid)];
      if (!v) throw new Error('Produk tidak ditemukan di Positif POS.');
      if (/kaos/i.test(v.cat + ' ' + v.name)) {
        /* kaos: ke rak retur, dikelompokkan per desain (tanpa desain = polos) */
        const per = {}, jn = rtJenisOf_(v, rtJenisList_(rtAtur_())), mr = [];
        for (let i = 0; i < qty; i++) { const d = rtDs_((pilih[i] || {}).desain); per[d] = (per[d] || 0) + 1; }
        Object.keys(per).forEach(function (d) {
          rtRak_(v.id, v.name, v.price, jn, per[d], d);
          mr.push({id: rtId_() + mr.length, date: now, vid: v.id, name: v.name, jenis: jn, type: RT_MRAK.dariReject, qty: per[d], by: u.name, note: rtStr_(p.note, 200), rid: '', desain: d});
        });
        rtAdd_('mrak', mr);
        tujuan = 'rak';
      } else {
        rtStok_(M, r.vid, qty, 'Barang reject diperbaiki · ' + u.name);
        rtBump_();
        tujuan = 'pos';
      }
    }
    const price = type === 'obral' ? Math.max(0, Math.round(+p.price || 0)) : (+r.price || 0);
    rtAdd_('mutasi', [{id: rtId_(), date: now, vid: String(r.vid), name: r.name, type: tujuan === 'rak' ? RT_MUT.perbaikiRak : RT_MUT[type], qty: qty, price: price, by: u.name,
      note: [rtKetTeks_(pilih), rtStr_(p.note, 200)].filter(String).join(' · ').slice(0, 300), rid: ''}]);
    return {ok: true, ke: tujuan};
  } finally { lock.releaseLock(); }
}

/** Rak retur: pindah ke stok POS atau ke reject. Boleh dilakukan staf yang punya akses Retur. */
function rtRakAksi_(p, u) {
  const type = String(p.type || ''), qty = Math.floor(+p.qty || 0);
  if (type !== 'pos' && type !== 'reject') throw new Error('Tindakan tidak valid.');
  if (qty < 1) throw new Error('Isi jumlah.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ds = rtDs_(p.desain);
    const r = rtRows_('rak').filter(function (x) { return String(x.vid) === String(p.vid) && rtDs_(x.desain) === ds; })[0];
    if (!r || (+r.stock || 0) < qty) throw new Error('Stok di rak retur tidak cukup (tersisa ' + (r ? +r.stock || 0 : 0) + ' pcs).');
    if (type === 'pos' && ds) throw new Error('Kaos berdesain tetap di rak retur, tidak masuk stok POS.');
    const now = new Date().toISOString(), note = rtStr_(p.note, 200);
    rtRak_(r.vid, '', 0, '', -qty, ds);
    if (type === 'pos') {
      const M = rtVars_(u, true);
      rtStok_(M, r.vid, qty, 'Dari rak retur' + (ds ? ' (desain ' + ds + ')' : '') + ' · ' + u.name);
      rtBump_();
    } else {
      rtRej_(r.vid, r.name, +r.price || 0, qty);
      /* v2.8: 1 keterangan (opsional) berlaku untuk semua pcs yang dipindah; desain kaos ikut */
      const k0 = rtKetIn_(p.ket), kl = [];
      k0.desain = ds;
      for (let i = 0; i < qty; i++) kl.push({bagian: k0.bagian, cacat: k0.cacat, catatan: k0.catatan, desain: ds});
      rtKetAdd_(r.vid, kl, u);
      rtAdd_('mutasi', [{id: rtId_(), date: now, vid: String(r.vid), name: r.name, type: RT_MUT.dariRak, qty: qty, price: +r.price || 0, by: u.name,
        note: [(ds ? 'Desain ' + ds : ''), [k0.bagian, k0.cacat].filter(String).join(' - '), k0.catatan, note].filter(String).join('. ').slice(0, 300), rid: ''}]);
    }
    rtAdd_('mrak', [{id: rtId_(), date: now, vid: String(r.vid), name: r.name, jenis: r.jenis, type: RT_MRAK[type], qty: qty, by: u.name, note: note, rid: '', desain: ds}]);
    return {ok: true};
  } finally { lock.releaseLock(); }
}
/** Tambah barang ke rak retur tanpa form retur (mis. barang sisa pameran). Khusus Supervisor / Admin. */
function rtRakTambah_(p, u) {
  const qty = Math.floor(+p.qty || 0), note = rtStr_(p.note, 200);
  if (qty < 1 || qty > 9999) throw new Error('Jumlah tidak valid.');
  if (!note) throw new Error('Isi keterangan asal barang.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const M = rtVars_(u, true), v = M[String(p.vid)];
    if (!v) throw new Error('Produk tidak ditemukan di Positif POS.');
    const jn = rtJenisOf_(v, rtJenisList_(rtAtur_())), ds = rtDs_(p.desain);
    rtRak_(v.id, v.name, v.price, jn, qty, ds);
    rtAdd_('mrak', [{id: rtId_(), date: new Date().toISOString(), vid: v.id, name: v.name, jenis: jn, type: RT_MRAK.manual, qty: qty, by: u.name, note: note, rid: '', desain: ds}]);
    return {ok: true};
  } finally { lock.releaseLock(); }
}
/** Edit barang di rak retur: ganti warna / ukuran (varian lain dari produk yang sama) dan / atau desain kaos.
 *  Sejumlah pcs dipindah dari baris (varian + desain lama) ke baris (varian baru + desain baru). */
function rtRakDesain_(p, u) {
  const qty = Math.floor(+p.qty || 0), dari = rtDs_(p.desain), ke = rtDs_(p.ke), vid = String(p.vid), vid2 = String(p.vid2 || p.vid);
  if (qty < 1) throw new Error('Isi jumlah.');
  if (vid === vid2 && dari === ke) throw new Error('Tidak ada yang diubah.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const M = rtVars_(u, true), v = M[vid], v2 = M[vid2];
    if (!v || !v2) throw new Error('Produk tidak ditemukan di Positif POS.');
    if (v.pid !== v2.pid) throw new Error('Warna / ukuran baru harus dari produk yang sama.');
    if (ke) {
      if (!/kaos/i.test(v.cat + ' ' + v.name)) throw new Error('Desain hanya untuk kaos polos (jersey sudah per desain).');
      const pt = rtPetaMap_()[ke];
      if (!pt || pt.jenis === 'Jersey') throw new Error('Desain ' + ke + ' belum ada di Peta SKU.');
      if (String(pt.pid) !== String(v.pid)) throw new Error('Desain ' + (pt.desain || ke) + ' dipetakan ke bahan kaos lain, bukan ' + v.name + '.');
    }
    const R = rtRows_('rak'), r = R.filter(function (x) { return String(x.vid) === vid && rtDs_(x.desain) === dari; })[0];
    if (!r || (+r.stock || 0) < qty) throw new Error('Stok di rak retur tidak cukup (tersisa ' + (r ? +r.stock || 0 : 0) + ' pcs).');
    const t0 = R.filter(function (x) { return String(x.vid) === vid2 && rtDs_(x.desain) === ke; })[0], kosong = !t0 || (+t0.stock || 0) <= 0;
    rtRak_(vid, '', 0, '', -qty, dari);
    rtRak_(vid2, v2.name, v2.price, r.jenis, qty, ke);
    if (kosong && r.since) {
      /* barang yang sama: tanggal masuk rak tetap tanggal lama */
      const t = rtRows_('rak').filter(function (x) { return String(x.vid) === vid2 && rtDs_(x.desain) === ke; })[0];
      if (t) { t.since = r.since; rtPut_('rak', t); }
    }
    const PM = rtPetaMap_(), lb = function (d) { return d ? ((PM[d] && PM[d].desain) || d) : 'Polos'; };
    const ket = (vid !== vid2 ? v.name + ' → ' + v2.name : '') + (vid !== vid2 && dari !== ke ? '; ' : '') + (dari !== ke ? lb(dari) + ' → ' + lb(ke) : '');
    rtAdd_('mrak', [{id: rtId_(), date: new Date().toISOString(), vid: vid2, name: v2.name, jenis: r.jenis, type: vid !== vid2 ? 'Edit barang' : RT_MRAK.desain, qty: qty, by: u.name,
      note: ket, rid: '', desain: ke}]);
    return {ok: true};
  } finally { lock.releaseLock(); }
}
/** Masukkan barang ke rak retur dari SKU Shopee: varian dicari dari peta + warna + ukuran katalog POS.
 *  Setelan: kaos (dengan desain) + kolor ukuran yang sama bila p.kolor. Khusus Supervisor / Admin. */
function rtRakSku_(p, u) {
  const sku = rtDs_(p.sku), qty = Math.floor(+p.qty || 0), note = rtStr_(p.note, 200), warna = rtStr_(p.warna, 40), ukuran = rtStr_(p.ukuran, 40);
  if (qty < 1 || qty > 9999) throw new Error('Jumlah tidak valid.');
  if (!note) throw new Error('Isi keterangan asal barang.');
  if (!ukuran) throw new Error('Pilih ukuran.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const pt = rtPetaMap_()[sku];
    if (!pt) throw new Error('SKU ' + sku + ' belum dipetakan.');
    const M = rtVars_(u, true), by = rtVarIdx_(M), jer = pt.jenis === 'Jersey';
    const k = rtCocok_(by[String(pt.pid)] || [], ukuran, warna, !jer && !!warna);
    if (k.st !== 'ok') throw new Error(k.st === 'warna' ? 'Warna ' + warna + ' tidak ada di katalog POS.' : 'Ukuran ' + ukuran + ' tidak ada di katalog POS.');
    const list = [{v: k.v, ds: jer ? '' : sku}];
    if (pt.jenis === 'Setelan' && p.kolor) {
      const c2 = rtCocok_(by[String(pt.pid2)] || [], ukuran, warna, false);
      if (c2.st !== 'ok') throw new Error('Kolor ukuran ' + ukuran + ' tidak ada di katalog POS.');
      list.push({v: c2.v, ds: ''});
    }
    const JL = rtJenisList_(rtAtur_()), now = new Date().toISOString(), mr = [], out = [];
    list.forEach(function (x) {
      const jn = rtJenisOf_(x.v, JL);
      rtRak_(x.v.id, x.v.name, x.v.price, jn, qty, x.ds);
      mr.push({id: rtId_() + mr.length, date: now, vid: x.v.id, name: x.v.name, jenis: jn, type: RT_MRAK.sku, qty: qty, by: u.name, note: sku + ' · ' + note, rid: '', desain: x.ds});
      out.push(x.v.name);
    });
    rtAdd_('mrak', mr);
    return {ok: true, items: out};
  } finally { lock.releaseLock(); }
}
/** Ubah jenis satu barang di rak retur (kalau pengelompokan otomatis salah). */
function rtRakJenis_(p) {
  const jn = rtStr_(p.jenis, 30);
  if (!jn) throw new Error('Pilih jenis.');
  const ds = rtDs_(p.desain);
  const r = rtRows_('rak').filter(function (x) { return String(x.vid) === String(p.vid) && rtDs_(x.desain) === ds; })[0];
  if (!r) throw new Error('Barang tidak ditemukan di rak retur.');
  r.jenis = jn;
  rtPut_('rak', r);
  return {ok: true};
}
function rtJenisSimpan_(p) {
  const L = (Array.isArray(p.jenis) ? p.jenis : []).map(function (x) { return rtStr_(x, 30); }).filter(String);
  if (!L.length || L.length > 20) throw new Error('Isi 1-20 jenis produk.');
  rtAturSet_('jenis', L);
  return {jenis: L};
}
function rtToko_(p) {
  const L = (Array.isArray(p.toko) ? p.toko : []).map(function (x) { return rtStr_(x, 40); }).filter(String);
  if (!L.length || L.length > 12) throw new Error('Isi 1-12 nama toko.');
  rtAturSet_('toko', L);
  return {toko: L};
}

/** Jumlah terjual per varian (dari penjualan POS) pada rentang tanggal, untuk rasio retur. */
function rtTerjual_(p) {
  const from = rtStr_(p.from, 10), to = rtStr_(p.to, 10), out = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) throw new Error('Tanggal tidak valid.');
  tailRows_('sales', 12000).forEach(function (s) {
    if (!s.date) return;
    const d = Utilities.formatDate(new Date(s.date), 'Asia/Jakarta', 'yyyy-MM-dd');
    if (d < from || d > to) return;
    (Array.isArray(s.items) ? s.items : []).forEach(function (it) { const k = String(it.id); out[k] = (out[k] || 0) + (+it.qty || 0); });
  });
  return {sold: out};
}

/* ---------- ORDER SHOPEE + PETA SKU (cocokkan order dengan stok retur) ---------- */
/** Ukuran Shopee -> ukuran POS. "L Anak 20-25 kg" -> "L Kids", "M Kids 3-4 thn" -> "M Kids",
 *  "Junior 35-40 kg" -> "Junior", "S Dewasa 13-15 Thn" -> "S Dewasa". */
function rtUkuran_(s) {
  s = String(s || '').trim();
  if (/^junior\b/i.test(s)) return 'Junior';
  const m = /^(XXXL|XXL|XL|XS|L|M|S|\dXL)\s*(anak|kids?|dewasa)?/i.exec(s);
  if (!m) return s;
  const g = String(m[2] || '').toLowerCase();
  return m[1].toUpperCase() + (g === 'dewasa' ? ' Dewasa' : g ? ' Kids' : '');
}
const rtLow_ = function (s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); };
/** "Hitam,M Kids 3-4 thn" -> {warna:'Hitam', ukuran:'M Kids'}; "XL Anak 25-30 kg" -> {warna:'', ukuran:'XL Kids'} */
function rtPisah_(v) {
  const a = String(v || '').split(',').map(function (x) { return x.trim(); }).filter(String);
  if (a.length >= 2) return {warna: a.slice(0, -1).join(', '), ukuran: rtUkuran_(a[a.length - 1])};
  return {warna: '', ukuran: rtUkuran_(a[0] || '')};
}
/** Tebak jenis dari SKU & nama produk Shopee. '' = bukan jersey / kaos (tidak disimpan). */
function rtJenisTebak_(sku, nama) {
  const s = String(sku || ''), n = String(nama || '');
  if (/jrsy|jersey/i.test(s) || /jersey/i.test(n)) return 'Jersey';
  if (/^TOPI|[-_ ]TOPI/i.test(s) || /\btopi\b/i.test(n)) return 'Topi'; // v3.2
  if (/^SET[-_ ]/i.test(s) || /setelan/i.test(n)) return 'Setelan';
  if (/^PE[-_ ]/i.test(s) || /\bPE\b/.test(n)) return 'Kaos PE';
  if (/kaos|setelan|baju|t-?shirt/i.test(n)) return 'Kaos Katun';
  return '';
}
/** Indeks varian POS per produk untuk menerjemahkan order. */
function rtVarIdx_(M) {
  const by = {};
  Object.keys(M).forEach(function (k) { const v = M[k]; (by[v.pid] = by[v.pid] || []).push(v); });
  return by;
}
/** Cari varian di daftar L untuk ukuran (+ warna). XS = Junior; ukuran tanpa keterangan = Dewasa. */
function rtCocok_(L, ukuran, warna, wajibWarna) {
  const eq = function (sz) { return L.filter(function (v) { return rtLow_(v.size) === rtLow_(sz); }); };
  let c = eq(ukuran);
  if (!c.length && /^(XXXL|XXL|XL|XS|L|M|S)$/i.test(ukuran)) c = eq(ukuran + ' Dewasa');
  if (!c.length && /^XS\b/i.test(ukuran)) c = eq('Junior');
  if (!c.length && ukuran === 'Junior') c = L.filter(function (v) { return /^xs\b/.test(rtLow_(v.size)); });
  if (!c.length) return {st: 'ukuran'};
  const w = c.filter(function (v) { return rtLow_(v.color) === rtLow_(warna); });
  if (wajibWarna && !w.length) return {st: 'warna'};
  return {st: 'ok', v: (w.length ? w : c)[0]};
}
/** Terjemahkan 1 baris order Shopee ke varian POS (+ desain untuk kaos, + kolor untuk setelan). */
function rtTerjemah_(o, PM, by, M) {
  const sku = rtDs_(o.sku), pt = PM[sku], pv = rtPisah_(o.var);
  const out = {warna: pv.warna, ukuran: pv.ukuran};
  if (!pt || !pt.pid || (pt.jenis === 'Setelan' && !pt.pid2)) { out.st = 'peta'; return out; }
  out.jenis = pt.jenis;
  if (pt.jenis === 'Topi') {
    /* v3.2: topi tanpa ukuran — varian dicari dari warna (seluruh teks variasi atau bagiannya), kalau tidak ketemu varian pertama */
    const L = by[String(pt.pid)] || [], parts = String(o.var || '').split(',').map(function (x) { return rtLow_(x); }).concat([rtLow_(o.var)]);
    const v = L.filter(function (x) { return parts.indexOf(rtLow_(x.color)) >= 0; })[0] || (L.length === 1 ? L[0] : null);
    if (!v) { out.st = L.length ? 'warna' : 'ukuran'; return out; }
    out.st = 'ok'; out.vid = v.id; out.name = v.name; out.img = v.img || ''; out.warna = v.color; out.ukuran = v.size;
    out.desain = sku; out.dname = pt.desain || sku;
    return out;
  }
  const jer = pt.jenis === 'Jersey';
  const k = rtCocok_(by[String(pt.pid)] || [], pv.ukuran, pv.warna, !jer);
  if (k.st !== 'ok') { out.st = k.st; return out; }
  out.st = 'ok'; out.vid = k.v.id; out.name = k.v.name; out.img = k.v.img || '';
  if (rtLow_(k.v.size) !== rtLow_(pv.ukuran)) out.ukuran = k.v.size;
  out.desain = jer ? '' : sku;
  out.dname = jer ? '' : (pt.desain || sku);
  if (pt.jenis === 'Setelan') {
    /* kolor: warna dipakai kalau kolor punya warna yang sama, kalau tidak ambil ukuran yang cocok */
    const c2 = rtCocok_(by[String(pt.pid2)] || [], pv.ukuran, pv.warna, false);
    if (c2.st !== 'ok') { out.st = 'kolor'; return out; }
    out.vid2 = c2.v.id; out.name2 = c2.v.name;
  }
  return out;
}
function rtPetaMap_() {
  const m = {};
  rtRows_('peta').forEach(function (x) { m[rtDs_(x.sku)] = {jenis: String(x.jenis), pid: String(x.pid), desain: String(x.desain || ''), pid2: String(x.pid2 || '')}; });
  return m;
}
const rtResiClean_ = function (v) { return String(v || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase(); };
/** v2.9: baris "MP Order" (Order Marketplace) -> bentuk order Retur. Hanya barang ready jersey / kaos.
 *  Order yang muncul di beberapa hari (tanda sisa) dihitung sekali: dipakai baris tanggal terbaru. */
function rtMpOrder_(rows) {
  const by = {};
  rows.forEach(function (r) {
    if (r.jenis && r.jenis !== 'ready') return; // custom / stiker tidak diambil dari rak retur
    const no = String(r.no || ''), sku = String(r.sku || '');
    if (!no || !sku) return;
    const jenis = rtJenisTebak_(sku, r.nama);
    if (!jenis) return;
    const k = r.toko + '|' + no + '|' + rtDs_(sku) + '|' + String(r['var'] || '').toUpperCase();
    const x = by[k];
    if (x && String(x.tgl) >= String(r.tgl)) { if (!x.resi && r.resi) x.resi = String(r.resi); return; }
    by[k] = {no: no, resi: String(r.resi || '') || (x ? x.resi : ''), sku: sku, 'var': String(r['var'] || ''), nama: String(r.nama || ''), qty: +r.qty || 1,
      batas: String(r.batas || ''), jenis: jenis, date: String(r.waktu || r.tgl), tgl: String(r.tgl), toko: String(r.toko || ''), pf: String(r.pf || 'Shopee'),
      sisa: r.sisa === '1' || r.sisa === 'true', gel: +r.gel || 1};
  });
  return Object.keys(by).map(function (k) { return by[k]; });
}
/** Daftar order untuk Retur, sudah diterjemahkan ke produk POS + jumlah yang ada di rak retur.
 *  p.riwayat = 1 -> riwayat 90 hari (untuk Peta SKU), selain itu order hari ini saja. */
/** v3.1: order Marketplace yang sudah dirapikan (rtMpOrder_), disimpan di cache server per versi data + hari kirim. */
function rtMpCache_(hari) {
  const k = 'om' + hari + '_' + rtVer_() + '_' + omHk_();
  const hit = rtCacheGet_(k);
  if (hit) return hit;
  const d = omReturData_(hari), o = {tgl: d.tgl, unggah: d.unggah, toko: d.toko, orders: rtMpOrder_(d.rows)};
  rtCachePut_(k, o);
  return o;
}
/** v3.1: Peta SKU dari cache data Retur (tanpa membaca lembar). */
function rtPetaMapC_(D) {
  const m = {};
  (D.peta || []).forEach(function (x) { m[rtDs_(x.sku)] = {jenis: String(x.jenis), pid: String(x.pid), desain: String(x.desain || ''), pid2: String(x.pid2 || '')}; });
  return m;
}
function rtOrderList_(p, u) {
  const riw = !!p.riwayat, d = rtMpCache_(riw ? RT_ORDER_HARI : 0), RD = rtData_();
  const M = rtVars_(u, false), by = rtVarIdx_(M), PM = rtPetaMapC_(RD), rak = {};
  (RD.rak || []).forEach(function (x) { if (+x.stock > 0) rak[String(x.vid) + '|' + rtDs_(x.desain)] = +x.stock; });
  const L = d.orders.map(function (o) {
    const t = rtTerjemah_(o, PM, by, M);
    o.t = t;
    /* setelan: jumlah set lengkap = yang lebih sedikit antara kaos (desain) dan kolor polos */
    o.rak = t.st === 'ok' ? Math.min(rak[t.vid + '|' + rtDs_(t.desain)] || 0, t.vid2 ? (rak[t.vid2 + '|'] || 0) : Infinity) : 0;
    return o;
  });
  L.sort(function (a, b) { return a.batas < b.batas ? -1 : a.batas > b.batas ? 1 : 0; });
  /* bagi stok rak ke order: yang paling awal didahulukan, satu barang di rak tidak dihitung untuk 2 order */
  const sisa = {};
  Object.keys(rak).forEach(function (k) { sisa[k] = rak[k]; });
  L.forEach(function (o) {
    if (o.t.st !== 'ok' || !o.rak) { o.rak = 0; return; }
    const k1 = o.t.vid + '|' + rtDs_(o.t.desain), k2 = o.t.vid2 ? o.t.vid2 + '|' : '';
    const ada = Math.min(sisa[k1] || 0, k2 ? (sisa[k2] || 0) : Infinity), ambil = Math.min(ada, o.qty);
    o.rak = ambil;
    if (ambil > 0) { sisa[k1] -= ambil; if (k2) sisa[k2] -= ambil; }
  });
  return {orders: L, tgl: d.tgl, unggah: d.unggah, toko: d.toko, riwayat: riw};
}
/** Cari order dari no. pesanan atau resi (riwayat 90 hari Order Marketplace). */
function rtOrderCari_(p, u) {
  const q = rtResiClean_(p.q);
  if (q.length < 6) throw new Error('No. pesanan / resi terlalu pendek.');
  const all = rtMpCache_(RT_ORDER_HARI).orders;
  const h0 = all.filter(function (o) { return rtResiClean_(o.no) === q || (o.resi && rtResiClean_(o.resi) === q); })[0];
  if (!h0) return {found: false, items: []};
  const hit = all.filter(function (o) { return o.toko === h0.toko && o.no === h0.no; });
  const M = rtVars_(u, false), by = rtVarIdx_(M), PM = rtPetaMapC_(rtData_());
  return {found: true, no: h0.no, resi: h0.resi, toko: h0.toko, items: hit.map(function (o) {
    return {sku: o.sku, 'var': o['var'], nama: o.nama, qty: o.qty, t: rtTerjemah_(o, PM, by, M)};
  })};
}
/** Simpan / ubah peta 1 SKU. */
function rtPetaSimpan_(p, u) {
  const sku = rtDs_(p.sku), jenis = String(p.jenis || ''), pid = rtStr_(p.pid, 40), desain = rtStr_(p.desain, 60);
  const pid2 = jenis === 'Setelan' ? rtStr_(p.pid2, 40) : '';
  if (!sku) throw new Error('SKU kosong.');
  if (RT_PJENIS.indexOf(jenis) < 0) throw new Error('Pilih jenis: Jersey, Kaos PE, Kaos Katun, Setelan, atau Topi.');
  if (jenis === 'Setelan' && !pid2) throw new Error('Pilih kolor di POS.');
  if (!pid) throw new Error(jenis === 'Jersey' ? 'Pilih produk jersey di POS.' : jenis === 'Topi' ? 'Pilih topi polos di POS.' : 'Pilih bahan kaos polos di POS.');
  if (jenis !== 'Jersey' && !desain) throw new Error('Isi nama desain.');
  const prod = readColl_('products', u).filter(function (x) { return String(x.id) === pid; })[0];
  if (!prod) throw new Error('Produk POS tidak ditemukan.');
  if (pid2 && !readColl_('products', u).some(function (x) { return String(x.id) === pid2; })) throw new Error('Kolor POS tidak ditemukan.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const r = rtRows_('peta').filter(function (x) { return rtDs_(x.sku) === sku; })[0], now = new Date().toISOString();
    const o = {sku: sku, jenis: jenis, pid: pid, desain: jenis === 'Jersey' ? '' : desain, by: u.name, date: now, pid2: pid2};
    if (r) { o._row = r._row; rtPut_('peta', o); } else rtAdd_('peta', [o]);
    return {peta: {sku: sku, jenis: o.jenis, pid: pid, pid2: pid2, desain: o.desain, by: u.name, date: now}};
  } finally { lock.releaseLock(); }
}
/** v3.0: syarat SKU lokal yang dibuat Staf dari Terima retur. */
function rtPetaLokal_(p) {
  const sku = rtDs_(p.sku), jenis = String(p.jenis || '');
  if (!/^LOKAL-/.test(sku)) throw new Error('Hanya Supervisor / Admin yang boleh melakukan ini.');
  if (jenis !== 'Kaos PE' && jenis !== 'Kaos Katun') throw new Error('SKU lokal hanya untuk Kaos PE / Kaos Katun.');
  if (rtRows_('peta').some(function (x) { return rtDs_(x.sku) === sku; })) throw new Error('SKU ' + sku + ' sudah ada. Pilih dari daftar.');
}
function rtPetaHapus_(p) {
  const sku = rtDs_(p.sku);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const r = rtRows_('peta').filter(function (x) { return rtDs_(x.sku) === sku; })[0];
    if (!r) throw new Error('Peta SKU tidak ditemukan.');
    rtSh_('peta').deleteRow(r._row);
    return {ok: true};
  } finally { lock.releaseLock(); }
}

/* ---------- jalankan dari editor Apps Script ---------- */
/** SEKALI: buat lembar di spreadsheet retur, minta izin akses, dan beri akses Retur ke peran Supervisor. */
function pasangRetur() {
  Object.keys(RT).forEach(function (k) { rtSh_(k); });
  DriveApp.getRootFolder();
  const R = roles_(), ps = (R.supervisor || []).slice();
  ['retur', 'retur_kelola'].forEach(function (k) { if (ps.indexOf(k) < 0) ps.push(k); });
  const sh = ss_().getSheetByName('Peran'), lr = sh.getLastRow(), v = sh.getRange(2, 1, Math.max(lr - 1, 1), 1).getValues();
  let row = 0;
  v.forEach(function (r, i) { if (String(r[0]).trim().toLowerCase() === 'supervisor') row = i + 2; });
  if (!row) row = lr + 1;
  sh.getRange(row, 1, 1, 2).setValues([['supervisor', ps.join(',')]]);
  dropUCache_();
  Logger.log('Menu Retur siap. Supervisor sudah diberi akses retur & retur_kelola.');
}
/** Beri akses menu Retur (mencatat paket retur) ke satu pengguna, mis. staf packing.
 *  Cara pakai: ganti 'username' di fungsiBeriAkses di bawah, lalu jalankan fungsiBeriAkses. */
function beriAksesRetur(username) {
  const un = String(username || '').trim().toLowerCase(), r = readUsers_().filter(function (x) { return x.user === un; })[0];
  if (!r) throw new Error('Pengguna ' + un + ' tidak ditemukan.');
  if (r.role === 'admin' || r.role === 'owner') { Logger.log(r.name + ' adalah ' + r.role + ', sudah punya semua akses.'); return; }
  const iz = r.iz.filter(function (e) { return e !== '-retur'; });
  if (iz.indexOf('+retur') < 0) iz.push('+retur');
  users_().getRange(r.row, 6).setValue(iz.join(','));
  dropUCache_();
  Logger.log(r.name + ' (@' + un + ') sekarang bisa membuka menu Retur.');
}
function fungsiBeriAkses() {
  beriAksesRetur('username'); // <- ganti dengan username staf packing, lalu klik Jalankan. Ulangi untuk staf lain.
}