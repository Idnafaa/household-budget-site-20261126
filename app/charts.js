// Saku Rumah — grafik SVG sederhana, digambar dari data (tanpa pustaka).
(function () {
  'use strict';
  var F = window.SAKU_FMT;

  // Bar vertikal mingguan: values = [{label, value}], max dihitung sendiri.
  function weeklyBars(values, height) {
    height = height || 150;
    var max = 0;
    values.forEach(function (v) { if (v.value > max) max = v.value; });
    if (!max) max = 1;
    var w = 560, pad = 34, bw = 64, gap = (w - pad * 2 - bw * values.length) / Math.max(1, values.length - 1);
    var out = '<svg viewBox="0 0 ' + w + ' ' + (height + 44) + '" role="img" aria-label="Grafik pengeluaran mingguan" class="chart">';
    out += '<line x1="' + pad + '" y1="' + height + '" x2="' + (w - pad) + '" y2="' + height + '" stroke="#d8cfc0" stroke-width="1"/>';
    values.forEach(function (v, i) {
      var h = Math.max(4, Math.round((v.value / max) * (height - 24)));
      var x = pad + i * (bw + gap);
      var y = height - h;
      out += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="6" fill="#2e7d5b"/>';
      out += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 6) + '" text-anchor="middle" font-size="12" fill="#4a4238">' + F.rupiahShort(v.value) + '</text>';
      out += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (height + 20) + '" text-anchor="middle" font-size="12" fill="#6b6156">' + F.esc(v.label) + '</text>';
    });
    return out + '</svg>';
  }

  // Donat pembagian kategori: slices = [{label, value, color}].
  function donut(slices, size) {
    size = size || 220;
    var total = 0;
    slices.forEach(function (s) { total += s.value; });
    var cx = size / 2, cy = size / 2, r = size / 2 - 14, ir = r * 0.58;
    var out = '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Donat pembagian pengeluaran" class="chart donut">';
    if (!total) {
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#e5dccb" stroke-width="26"/>';
      return out + '</svg>';
    }
    var a0 = -Math.PI / 2;
    slices.forEach(function (s) {
      if (s.value <= 0) return;
      var frac = s.value / total;
      var a1 = a0 + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
      var xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
      out += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) + ' A ' + ir + ' ' + ir + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) + ' Z" fill="' + s.color + '"/>';
      a0 = a1;
    });
    out += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="13" fill="#6b6156">Total belanja</text>';
    out += '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="17" font-weight="700" fill="#2b2620">' + F.rupiahShort(total) + '</text>';
    return out + '</svg>';
  }

  // Bar horizontal tipis untuk satu kategori.
  function barRow(spent, planned, color) {
    var p = planned > 0 ? Math.min(100, Math.round((spent / planned) * 100)) : 0;
    var over = planned > 0 && spent > planned;
    return '<div class="bar"><div class="bar-fill' + (over ? ' over' : '') + '" style="width:' + p + '%;background:' + color + '"></div></div>';
  }

  window.SAKU_CHARTS = { weeklyBars: weeklyBars, donut: donut, barRow: barRow };
})();
