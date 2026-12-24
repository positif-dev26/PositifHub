/* =====================================================================
   ORDER-SERVER v1.0 (24 Des 2026) — alamat server Order di Cloudflare.
   Dipakai: Order Marketplace, Rekap Order, Stok DTF, Jadwal Harian.
   Di PositifHub memakai alamat lengkap; di halaman uji memakai server itu sendiri.
   ===================================================================== */
(function () {
  var hub = /(^|\.)github\.io$/.test(location.hostname);
  window.ORDER_SERVER = { hub: hub, url: hub ? 'https://order-server.ekowahyu64.workers.dev' : '',
    /* file desain tetap di Google Drive, lewat Apps Script Rekap Order */
    file: 'https://script.google.com/macros/s/AKfycbzws96uZeH4gZ0XMW7jI2spZsQdia7xSQ5Y5AmmyslZ3MKivzJIFUODB1DZSWsz7gvx/exec' };
})();
