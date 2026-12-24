/* =====================================================================
   STOK DTF — sambungan ke server Stok DTF (v1.6 · 24 Des 2026: server pindah ke Cloudflare, satu server dengan Order & Retur)
   Dipakai oleh: dtf.html (menu Stok DTF) dan retur.html (pilihan desain dari Master DTF).
   Order marketplace tidak dikirim dari halaman lagi: server langsung memotong stok DTF saat file order diunggah.
   Butuh order-server.js dimuat lebih dulu.
   ===================================================================== */
(function () {
  if (window.DTF) return;
  var DTF_API = window.ORDER_SERVER ? ORDER_SERVER.url + '/dtf' : '';

  function cred() {
    try { var o = JSON.parse(localStorage.getItem('positif_cred') || sessionStorage.getItem('positif_cred') || 'null'); return o && o.u && o.t ? o : null; } catch (e) { return null; }
  }
  function url() { return DTF_API; }

  /* panggil server: kirim(aksi, data, ver) -> Promise balasan {ok, ...} */
  function kirim(aksi, data, ver, tunggu) {
    var u = url(), c = cred();
    if (!u) return Promise.reject(new Error('Alamat server Stok DTF tidak ditemukan. Muat ulang halaman.'));
    if (!c) return Promise.reject(new Error('AUTH Masuk dulu ke Positif POS.'));
    var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, tunggu || 45000) : 0;
    return fetch(u, { method: 'POST', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi: aksi, tok: c.t, data: data || {}, ver: ver || '' }), redirect: 'follow' })
      .catch(function () { throw new Error('Tidak bisa menjangkau server Stok DTF. Periksa internet.'); })
      .then(function (r) { return r.json().catch(function () { throw new Error('Balasan server Stok DTF tidak dikenali.'); }); })
      .then(function (j) { clearTimeout(t); if (!j.ok) throw new Error(j.error || 'Gagal'); return j; });
  }

  window.DTF = { versi: '1.6', api: url, kirim: kirim, cred: cred };
})();
