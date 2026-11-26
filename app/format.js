// Saku Rumah — format angka dan tanggal (IDR, Indonesia).
(function () {
  'use strict';

  function rupiah(n) {
    return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function rupiahShort(n) {
    if (n >= 1000000) return 'Rp' + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace('.', ',') + ' jt';
    if (n >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
    return rupiah(n);
  }

  function pct(part, whole) {
    if (!whole) return 0;
    return Math.round((part / whole) * 100);
  }

  var MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  function dateId(iso) {
    var parts = iso.split('-');
    return Number(parts[2]) + ' ' + MONTHS_ID[Number(parts[1]) - 1] + ' ' + parts[0];
  }

  function monthKeyOf(iso) {
    return iso.slice(0, 7);
  }

  function monthLabelOf(key) {
    var parts = key.split('-');
    var full = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return full[Number(parts[1]) - 1] + ' ' + parts[0];
  }

  function esc(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  window.SAKU_FMT = { rupiah: rupiah, rupiahShort: rupiahShort, pct: pct, dateId: dateId, monthKeyOf: monthKeyOf, monthLabelOf: monthLabelOf, esc: esc };
})();
