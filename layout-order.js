/* =====================================================================
   LAYOUT-ORDER v1.0 (29 Des 2026) — jembatan Rekap Order <-> Layout Stiker.
   Dipakai rekap-order-custom.html dan LAYOUT_STIKER.html.
   - Rekap menitipkan data pesanan (titip), Layout Stiker membacanya (ambil).
   - Penanda layout disimpan di kolom mime file cetak, jadi server tidak perlu diubah:
     application/pdf; layout=1; gab=<id>; k=<BAHAN_POTONG>; no=<no. pesanan dipisah titik>
     File gabungan = satu salinan per pesanan dengan gab yang sama (aman bila salah satu dihapus).
   ===================================================================== */
(function (G) {
  'use strict';
  const S = v => String(v == null ? '' : v).trim(), N = v => Number(S(v).replace(/[^\d.-]/g, '')) || 0;
  const POT = { KOTAK: 'Kotak', KISSCUT: 'KissCut', DIECUT: 'DieCut' }, POTL = { KOTAK: 'Kotak', KISSCUT: 'Kiss cut', DIECUT: 'Die cut' };
  const BISA = ['VINYL', 'BONTAK', 'JORAN'], KEY = 'stk_job', USAI = 'stk_selesai';
  const kunci = i => S(i.bahan) + '_' + S(i.potong);
  const labelK = k => { const [b, p] = S(k).split('_'); return b + (p ? ' ' + (POTL[p] || p) : ''); };
  const berkas = o => { try { return JSON.parse((o && o.files) || '[]') || []; } catch (e) { return []; } };
  const hidup = o => berkas(o).filter(f => !f.dihapus);
  /* penanda layout pada file */
  const mime = i => 'application/pdf; layout=1; gab=' + i.gab + '; k=' + encodeURIComponent(i.k) + '; no=' + i.nos.join('.');
  const info = f => {
    const m = S(f && f.mime); if (!/;\s*layout=1(;|$)/.test(m)) return null;
    const a = n => { const x = m.match(new RegExp(';\\s*' + n + '=([^;]*)')); return x ? x[1] : ''; };
    return { gab: a('gab'), k: decodeURIComponent(a('k')), nos: a('no').split('.').filter(Boolean) };
  };
  /* "8x14cm" -> {w:8,h:14} */
  const ukuran = v => { const m = S(v).match(/(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)/i); if (!m) return null; const w = +m[1].replace(',', '.'), h = +m[2].replace(',', '.'); return w > 0 && h > 0 ? { w, h } : null; };
  const fmtUk = u => u ? String(u.w).replace('.', ',') + ' × ' + String(u.h).replace('.', ',') + ' cm' : 'ukuran belum terbaca';
  const jml = i => N(i.jumlah) || 1;
  const bersih = s => S(s).replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();
  /* nama satu item, pola sama dengan nama desain otomatis di Rekap Order */
  const namaItem = (o, i, cad) => bersih([o.no5, S(i.label) || S(cad), i.ukuran, i.bahan === 'LAIN' ? '' : i.bahan, i.potong && i.potong !== 'KOTAK' ? POT[i.potong] || i.potong : '', jml(i) + 'x'].filter(Boolean).join(' '));
  /* L = [{no5, items:[]}] · cad = nama gambar bila teks desain kosong · rev = cetakan ke- */
  function nama(L, k, cad, rev) {
    const [b, p] = S(k).split('_'), n = L.reduce((a, o) => a + o.items.reduce((c, i) => c + jml(i), 0), 0), ek = b + (p ? ' ' + (POT[p] || p) : '') + ' ' + n + 'x';
    let s;
    if (L.length > 1) s = 'GAB ' + (L.length > 4 ? L[0].no5 + ' +' + (L.length - 1) + ' order' : L.map(o => o.no5).join(' ')) + ' ' + ek;
    else if (L[0].items.length > 1) s = L[0].no5 + ' ' + L[0].items.length + ' desain ' + ek;
    else { const i = L[0].items[0]; s = S(i.namaDesain) || namaItem(L[0], i, cad); if (s.toUpperCase().indexOf(L[0].no5.toUpperCase()) < 0) s = L[0].no5 + ' ' + s; }
    return bersih(s).slice(0, 110) + (rev > 1 ? ' R' + rev : '');
  }
  /* perkiraan jumlah lembar 30x46 cm, cara susun sama dengan mode Otomatis (tiap desain mulai baris baru) */
  function lembar(items) {
    let n = 0, y = 1e9;
    for (const i of items) {
      const u = ukuran(i.ukuran); if (!u) return 0;
      let bs = null; const q = jml(i);
      [[u.w, u.h], [u.h, u.w]].forEach(([w, h]) => { const per = Math.floor(30 / w + 1e-6); if (per < 1 || h > 46) return; const t = Math.ceil(q / per) * h; if (!bs || t < bs.t - 1e-6) bs = { t, h, r: Math.ceil(q / per) }; });
      if (!bs) return 0;
      for (let r = 0; r < bs.r; r++) { if (y + bs.h > 46 + 1e-6) { n++; y = 0; } y += bs.h; }
    }
    return n;
  }
  const taruh = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const baca = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const buang = k => { try { localStorage.removeItem(k); } catch (e) { } };
  G.LAYORD = {
    BISA, POTL, kunci, labelK, berkas, hidup, mime, info, ukuran, fmtUk, jml, namaItem, nama, lembar, bersih,
    titip: j => taruh(KEY, j), ambil: () => baca(KEY), lupa: () => buang(KEY),
    usai: v => taruh(USAI, v), ambilUsai: () => { const v = baca(USAI); buang(USAI); return v; }
  };
})(typeof window === 'undefined' ? globalThis : window);
