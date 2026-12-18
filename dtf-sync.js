/* =====================================================================
   STOK DTF — sambungan ke server Stok DTF (v1.4 · 18 Des 2026; v1.1: kirim SKU untuk pencocokan lewat Peta SKU)
   Dipakai oleh: dtf.html (menu Stok DTF) dan order-marketplace.html
   (setiap order marketplace dimuat/diunggah, baris order dikirim ke server DTF
   supaya stok DTF terpotong otomatis — order yang sama hanya dipotong sekali).
   Setelah memasang server/Dtf.gs: tempel URL /exec di DTF_API di bawah.
   ===================================================================== */
(function () {
  if (window.DTF) return;
  var DTF_API = 'https://script.google.com/macros/s/AKfycbzufRS7UbJf7yq1jehFXB-7qCoGzFBDMAKlysOdOrShsplMlIXexph3yhcP-RmIMBEh/exec'; /* ← tempel URL Web App server Stok DTF di sini */

  function cred() {
    try { var o = JSON.parse(localStorage.getItem('positif_cred') || sessionStorage.getItem('positif_cred') || 'null'); return o && o.u && o.t ? o : null; } catch (e) { return null; }
  }
  function url() { try { return localStorage.getItem('dtf_api') || DTF_API; } catch (e) { return DTF_API; } }

  /* panggil server: kirim(aksi, data, ver) -> Promise balasan {ok, ...} */
  function kirim(aksi, data, ver, tunggu) {
    var u = url(), c = cred();
    if (!u) return Promise.reject(new Error('Server Stok DTF belum dipasang (URL kosong di dtf-sync.js).'));
    if (!c) return Promise.reject(new Error('AUTH Masuk dulu ke Positif POS.'));
    var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, tunggu || 45000) : 0;
    return fetch(u, { method: 'POST', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi: aksi, tok: c.t, data: data || {}, ver: ver || '' }), redirect: 'follow' })
      .catch(function () { throw new Error('Tidak bisa menjangkau server Stok DTF. Periksa internet.'); })
      .then(function (r) { return r.json().catch(function () { throw new Error('Balasan server Stok DTF tidak dikenali.'); }); })
      .then(function (j) { clearTimeout(t); if (!j.ok) throw new Error(j.error || 'Gagal'); return j; });
  }

  /* kirim baris order marketplace (dari Order Marketplace: DATA.rows) — diam-diam, tidak mengganggu layar */
  var jalan = {};
  function sinkronRows(rows, hk) {
    if (!url() || !cred() || !rows || !rows.length) return Promise.resolve(null);
    var kecil = rows.filter(function (r) { return r && r.jenis !== 'custom' && r.jenis !== 'stiker'; })
      .map(function (r) { return { toko: r.toko, no: r.no, nama: r.nama, var: r.var, sku: r.sku, qty: r.qty, jenis: r.jenis }; }); /* v1.1: SKU untuk Peta SKU */
    if (!kecil.length) return Promise.resolve(null);
    var sid = (hk || '') + ':' + kecil.length;
    if (jalan[sid]) return jalan[sid];
    jalan[sid] = kirim('sinkron', { hk: hk || '', rows: kecil }, '', 90000)
      .then(function (j) { try { localStorage.setItem('dtf_sinkron_at', String(Date.now())); } catch (e) { } return j; })
      .catch(function (e) { try { console.warn('Stok DTF:', e.message); } catch (x) { } return null; })
      .then(function (j) { setTimeout(function () { delete jalan[sid]; }, 60000); return j; });
    return jalan[sid];
  }

  window.DTF = { versi: '1.4', api: url, kirim: kirim, sinkronRows: sinkronRows, cred: cred };
})();
