/* =====================================================================
   POSITIF — REKAP GABUNG v1.0 (26 Des 2026)
   Dipakai Rekap Order & Order Marketplace: menyatukan order yang ditambah manual (baru no. pesanan)
   dengan data dari file unggahan. Isi order ikut FILE; file desain, nama desain, catatan & status pengerjaan tetap.
   Item tambahan di luar marketplace (skuRaw = TAMBAHAN) tidak pernah disentuh file.
   cekShopee: TAKADA = nomor tidak ada di file · BEDA = isi ketikan beda dengan file, perlu dicek
   hapus:     GANTI = item ketikan diganti item file · FILE = item ketikan yang tidak ada di file
   ===================================================================== */
(function (G) {
  'use strict';
  const TB = 'TAMBAHAN', S = v => String(v == null ? '' : v).trim(), N = v => Number(S(v).replace(/[^\d.-]/g, '')) || 0;
  const uk = v => S(v).toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/×/g, 'x').replace(/cm$/, '');
  const berkas = o => { try { return JSON.parse((o && o.files) || '[]') || []; } catch (e) { return []; } };
  const tunggu = o => !!o && (o.sumber === 'TUNGGU' || (o.sumber === 'MANUAL' && o.platform === 'MANUAL' && /^(\d{6}[A-Z0-9]{8}|\d{15,20})$/.test(o.no)));
  const tambahan = i => !!i && i.skuRaw === TB;
  const satu = (a, b) => { a = S(a); b = S(b); return !a ? b : !b || a.includes(b) ? a : a + ' · ' + b; };

  /** o + its = order & item yang diketik admin · fo + fi = order & item dari file. Hasil: { order, items, beda } untuk disimpan (upsert). */
  function gabung({ o, its, fo, fi, now }) {
    const pindah = o.no !== fo.no, ext = its.filter(tambahan), tik = its.filter(i => !tambahan(i)), hidup = berkas(o).filter(f => !f.dihapus).length;
    const selesai = ['CETAK', 'AMBIL', 'KIRIM'].includes(o.status), items = [], F = fi.map(f => ({ ...f }));
    let beda = false;
    /* item lama: nomor sama = cukup tambalan; nomor pindah = disalin ke nomor yang benar */
    const lama = (t, hapus) => pindah ? { ...t, kunci: fo.no + '|pindah|' + t.kunci, no: fo.no, hapus } : { kunci: t.kunci, no: t.no, hapus };
    if (pindah) ext.forEach(t => items.push(lama(t, '')));
    if (!F.length) { if (pindah) tik.forEach(t => items.push(lama(t, ''))); }
    else {
      const T = tik.slice(), P = [];
      const pasang = cocok => { for (let a = 0; a < T.length; a++) { const b = F.findIndex(f => !f._t && cocok(T[a], f)); if (b >= 0) { F[b]._t = 1; P.push([T[a], F[b]]); T.splice(a--, 1); } } };
      const bh = (t, f) => t.bahan === f.bahan, us = (t, f) => uk(t.ukuran) === uk(f.ukuran), jm = (t, f) => (N(t.jumlah) || 1) === (N(f.jumlah) || 1);
      pasang((t, f) => bh(t, f) && us(t, f) && jm(t, f)); pasang((t, f) => bh(t, f) && us(t, f)); pasang((t, f) => bh(t, f) && jm(t, f)); pasang(bh);
      if (T.length === 1 && F.filter(f => !f._t).length === 1) pasang(() => true);
      P.forEach(([t, f]) => {
        const lain = !bh(t, f) || !jm(t, f) || !!(uk(t.ukuran) && uk(f.ukuran) && !us(t, f)), jalan = !!(t.tglCetak || t.namaDesain || hidup || selesai);
        ['namaDesain', 'label', 'ukuran', 'potong', 'tglKeVendor', 'tglCetak', 'dicetakOleh'].forEach(k => { if (!S(f[k]) && S(t[k])) f[k] = t[k]; });
        if (lain && jalan) beda = true;
        items.push(lama(t, lain && jalan ? 'GANTI' : '1'));
      });
      T.forEach(t => { beda = true; items.push(lama(t, 'FILE')); });
      const sisa = F.filter(f => !f._t && !f.tglCetak);
      if (selesai && sisa.length) { beda = true; if (!tik.length) sisa.forEach(f => { f.tglCetak = now; }); }
      F.forEach(f => { delete f._t; items.push(f); });
    }
    const p = { no: fo.no };
    let st = o.status, files = berkas(o);
    if (pindah) { /* order dengan nomor yang benar sudah ada: data order itu tetap, hasil kerja dipindahkan */
      files = berkas(fo).concat(files); p.files = JSON.stringify(files); st = fo.status === 'BARU' ? o.status : fo.status;
      p.catatan = satu(fo.catatan, o.catatan);
      if (!S(fo.username) && S(o.username)) p.username = o.username;
    } else {
      Object.assign(p, { no5: fo.no5, toko: fo.toko, platform: fo.platform, sumber: 'IMPORT', jasaDesain: fo.jasaDesain || o.jasaDesain ? '1' : '' });
      ['deadline', 'dibuat', 'username', 'catatanPembeli'].forEach(k => { if (S(fo[k])) p[k] = fo[k]; });
      if (N(fo.totalBayar)) p.totalBayar = fo.totalBayar;
      if (S(fo.catatanPembeli) && S(o.catatanPembeli) && S(fo.catatanPembeli) !== S(o.catatanPembeli)) p.catatan = satu(o.catatan, o.catatanPembeli);
    }
    const semua = F.concat(ext, F.length ? [] : tik);
    if ((st === 'CETAK' || st === 'AMBIL') && semua.some(i => !i.tglCetak)) st = files.some(f => !f.dihapus) ? 'SIAP' : 'PROSES';
    if (st !== (pindah ? fo : o).status) p.status = st;
    const tutup = pindah && (fo.status === 'KIRIM' || fo.status === 'BATAL');
    if (!tutup) p.cekShopee = beda ? 'BEDA' : pindah && fo.cekShopee === 'BEDA' ? 'BEDA' : '';
    return { order: p, items, beda };
  }
  G.RKG = { TB, tunggu, tambahan, gabung };
})(typeof window === 'undefined' ? globalThis : window);
