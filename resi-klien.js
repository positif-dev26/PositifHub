/* =====================================================================
   RESI-KLIEN v1.2 — penghubung halaman Resi ke server Resi di Cloudflare.
   Data disimpan di perangkat (IndexedDB); ke server hanya minta yang berubah.
   Dipakai bersama oleh Resi Print, Video Packing, Pickup Kurir, Laporan Resi.
   ===================================================================== */
(function () {
  var API = window.RESI_API || (/(^|\.)github\.io$/.test(location.hostname) ? 'https://resi-server.ekowahyu64.workers.dev/api' : '/api'), SIMPAN_HARI = 30, ALASAN_HARI = 14, MAKS = 40, HARI = 86400000;
  var BLN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function p2(n) { return String(n).padStart(2, '0'); }
  function fmt(ms) { if (!ms) return ''; var d = new Date(ms + 7 * 3600000); return d.getUTCDate() + ' ' + BLN[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + ' - ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()); }
  function tok() { try { var o = JSON.parse(localStorage.getItem('positif_cred') || sessionStorage.getItem('positif_cred') || 'null'); return (o && o.t) || ''; } catch (e) { return ''; } }
  function baris(x) { return { colA: x[1] || '', timeA: fmt(x[2]), colB: x[3] || '', timeB: fmt(x[4]), colC: x[5] || '', timeC: fmt(x[6]) }; }

  /* ---------- simpanan perangkat ---------- */
  var dbP = null, mem = null;
  function buka() {
    return dbP || (dbP = new Promise(function (ok, no) {
      var r = indexedDB.open('positif_resi', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { dbP = null; no(r.error); };
    }));
  }
  function idb(mode, fn) { return buka().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = function () { ok(q.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
  async function baca() { try { return (await idb('readonly', function (s) { return s.get('data'); })) || mem || {}; } catch (e) { return mem || {}; } }
  async function tulis(v) { mem = v; try { await idb('readwrite', function (s) { return s.put(v, 'data'); }); } catch (e) { } }

  /* ---------- server ---------- */
  async function panggil(fn, isi, batasMs) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, batasMs || 30000), j;
    try {
      var r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: c.signal, body: JSON.stringify(Object.assign({}, isi, { fn: fn, tok: tok() })) });
      j = await r.json();
    } finally { clearTimeout(t); }
    if (!j || j.status !== 'SUCCESS') { var e = new Error((j && j.message) || 'Balasan server tidak dikenal'); e.kode = j && j.code; throw e; }
    return j;
  }
  /* kirim scan (boleh kosong) sekaligus ambil perubahan. Balasan: {status, data, alasan, selesai:[id]} */
  async function sinkron(items) {
    var d = await baca();
    var j = await panggil('sinkron', { items: (items || []).slice(0, MAKS), sejak: d.ver || 0, gen: d.gen || 0 });
    var rows = j.penuh || !d.rows ? {} : d.rows, al = j.penuh || !d.alasan ? {} : d.alasan, kini = Date.now();
    j.baris.forEach(function (x) { if (x[7]) delete rows[x[0]]; else rows[x[0]] = x.slice(0, 7); });
    j.alasan.forEach(function (x) { al[x[0]] = x.slice(1); });
    Object.keys(rows).forEach(function (k) { var x = rows[k]; if (Math.max(x[2] || 0, x[4] || 0, x[6] || 0) < kini - SIMPAN_HARI * HARI) delete rows[k]; });
    Object.keys(al).forEach(function (k) { if (al[k][2] < kini - ALASAN_HARI * HARI) delete al[k]; });
    await tulis({ ver: j.ver, gen: j.gen, rows: rows, alasan: al });
    var peta = {}; Object.keys(al).forEach(function (k) { peta[k] = { alasan: al[k][0], oleh: al[k][1] || '', waktu: fmt(al[k][2]) }; });
    return {
      status: 'SUCCESS', data: Object.keys(rows).map(function (k) { return baris(rows[k]); }), alasan: peta, hasil: j.hasil,
      selesai: j.hasil.filter(function (h) { return h.status === 'SUCCESS' || h.status === 'REJECTED'; }).map(function (h) { return h.id; })
    };
  }
  async function riwayat() {
    var out = [], k = 0, j;
    do { j = await panggil('riwayat', { kursor: k }, 45000); j.baris.forEach(function (x) { out.push(baris(x)); }); k = j.kursor; } while (k);
    return { status: 'SUCCESS', data: out };
  }
  window.RESI = { MAKS: MAKS, panggil: panggil, sinkron: sinkron, riwayat: riwayat, fmt: fmt };
})();
