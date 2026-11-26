// Saku Rumah — logika aplikasi: state, rute hash, dan semua halaman.
// Data tersimpan di localStorage; ubah apa pun dan muat ulang, tetap tersimpan.
(function () {
  'use strict';
  var F = window.SAKU_FMT;
  var C = window.SAKU_CHARTS;
  var SEED = window.SAKU_SEED;
  var STORE_KEY = 'sakurumah-v1';
  var CURRENT_MONTH = '2026-11';

  var state = loadState();
  var editingId = null;
  var txFilter = { month: CURRENT_MONTH, cat: 'all' };

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions)) return parsed;
      }
    } catch (e) { /* data rusak: pakai contoh */ }
    return JSON.parse(JSON.stringify(SEED));
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* penyimpanan penuh */ }
  }

  function resetState() {
    state = JSON.parse(JSON.stringify(SEED));
    saveState();
    render();
  }

  function catById(id) {
    for (var i = 0; i < SEED.categories.length; i++) {
      if (SEED.categories[i].id === id) return SEED.categories[i];
    }
    return { id: id, label: id, color: '#888' };
  }

  function monthTx(monthKey) {
    return state.transactions.filter(function (t) { return F.monthKeyOf(t.date) === monthKey; });
  }

  function sums(monthKey) {
    var inc = 0, out = 0, byCat = {};
    monthTx(monthKey).forEach(function (t) {
      if (t.type === 'in') { inc += t.amount; return; }
      out += t.amount;
      byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
    });
    return { income: inc, spent: out, balance: inc - out, byCat: byCat };
  }

  function totalPlanned() {
    var total = 0;
    Object.keys(state.budgets).forEach(function (k) { total += state.budgets[k] || 0; });
    return total;
  }

  // ---------- Rute ----------

  var ROUTES = {
    '': renderDashboard,
    '/': renderDashboard,
    '/transaksi': renderTransactions,
    '/anggaran': renderBudget,
    '/tujuan': renderGoals,
    '/laporan': renderReport,
  };

  function currentRoute() {
    var hash = location.hash.replace(/^#/, '');
    return ROUTES[hash] ? hash : '';
  }

  function render() {
    var route = currentRoute();
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + (route || '/'));
    });
    document.getElementById('view').innerHTML = ROUTES[route]();
    afterRender(route);
  }

  window.addEventListener('hashchange', render);

  // ---------- Dasbor ----------

  function statCard(label, value, sub) {
    return '<div class="stat"><div class="stat-label">' + label + '</div>' +
      '<div class="stat-value">' + value + '</div><div class="stat-sub">' + sub + '</div></div>';
  }

  function renderDashboard() {
    var s = sums(CURRENT_MONTH);
    var rate = s.income > 0 ? Math.round(((s.income - s.spent) / s.income) * 100) : 0;
    var planned = totalPlanned();

    var bars = SEED.categories.map(function (cat) {
      var spent = s.byCat[cat.id] || 0;
      var plan = state.budgets[cat.id] || 0;
      var left = plan - spent;
      var badge = left < 0
        ? '<span class="badge over">Lebih ' + F.rupiah(-left) + '</span>'
        : '<span class="badge ok">Sisa ' + F.rupiah(left) + '</span>';
      return '<div class="cat-row"><div class="cat-head"><span class="dot" style="background:' + cat.color + '"></span>' +
        '<span class="cat-name">' + F.esc(cat.label) + '</span>' + badge + '</div>' +
        C.barRow(spent, plan, cat.color) +
        '<div class="cat-nums"><span>' + F.rupiah(spent) + ' terpakai</span><span>dari ' + F.rupiah(plan) + '</span></div></div>';
    }).join('');

    var weeks = [1, 2, 3, 4].map(function (w) {
      var from = (w - 1) * 7 + 1, to = Math.min(w * 7, 30);
      var total = 0;
      monthTx(CURRENT_MONTH).forEach(function (t) {
        var day = Number(t.date.slice(8, 10));
        if (t.type === 'out' && day >= from && day <= to) total += t.amount;
      });
      return { label: 'Minggu ' + w, value: total };
    });

    var bills = state.bills.map(function (b) {
      return '<li><div><strong>' + F.esc(b.name) + '</strong><span>' + F.esc(b.note) + '</span></div>' +
        '<div class="bill-right"><strong>' + F.rupiah(b.amount) + '</strong><span>Jatuh tempo ' + F.esc(b.due) + '</span></div></li>';
    }).join('');

    var recent = state.transactions
      .filter(function (t) { return F.monthKeyOf(t.date) === CURRENT_MONTH; })
      .slice().sort(function (a, b) { return b.date.localeCompare(a.date); })
      .slice(0, 5).map(txRow).join('');

    return '<section class="hero"><div><h1>Anggaran ' + F.esc(SEED.household.monthLabel) + '</h1>' +
      '<p>' + F.esc(SEED.household.name) + ' &middot; ' + F.esc(SEED.household.city) + ' &middot; ' + F.esc(SEED.household.members) + '</p></div>' +
      '<a class="btn" href="#/transaksi">+ Catat transaksi</a></section>' +
      '<section class="stats">' +
      statCard('Pemasukan', F.rupiah(s.income), 'Gaji + usaha sampingan') +
      statCard('Pengeluaran', F.rupiah(s.spent), 'dari rencana ' + F.rupiah(planned)) +
      statCard('Sisa uang', F.rupiah(s.balance), 'Tingkat tabungan ' + rate + '%') +
      statCard('Tingkat tabungan', rate + '%', 'Target keluarga: 20%') +
      '</section>' +
      '<div class="grid-2"><section class="card"><h2>Anggaran per kategori</h2>' + bars +
      '<p class="card-link"><a href="#/anggaran">Ubah rencana anggaran &rarr;</a></p></section>' +
      '<section class="card"><h2>Pengeluaran mingguan</h2>' + C.weeklyBars(weeks) +
      '<p class="muted">Total belanja November sejauh ini ' + F.rupiah(s.spent) + ' &middot; minggu ke-4 masih berjalan.</p></section></div>' +
      '<div class="grid-2"><section class="card"><h2>Tagihan mendatang</h2><ul class="bills">' + bills + '</ul></section>' +
      '<section class="card"><h2>Transaksi terbaru</h2><ul class="tx-list">' + recent + '</ul>' +
      '<p class="card-link"><a href="#/transaksi">Lihat semua transaksi &rarr;</a></p></section></div>';
  }

  function txRow(t) {
    var label = t.type === 'in' ? 'Pemasukan' : F.esc(catById(t.cat).label);
    var sign = t.type === 'in' ? '+' : '&minus;';
    return '<li><div><strong>' + F.esc(t.desc) + '</strong><span>' + F.dateId(t.date) + ' &middot; ' + label + '</span></div>' +
      '<strong class="' + (t.type === 'in' ? 'in' : 'out') + '">' + sign + F.rupiah(t.amount) + '</strong></li>';
  }

  // ---------- Transaksi ----------

  function renderTransactions() {
    var months = [];
    state.transactions.forEach(function (t) {
      var k = F.monthKeyOf(t.date);
      if (months.indexOf(k) === -1) months.push(k);
    });
    months.sort().reverse();
    var monthOpts = months.map(function (k) {      return '<option value="' + k + '"' + (txFilter.month === k ? ' selected' : '') + '>' + F.monthLabelOf(k) + '</option>';
    }).join('');
    var catOpts = '<option value="all">Semua kategori</option>' +
      '<option value="income"' + (txFilter.cat === 'income' ? ' selected' : '') + '>Pemasukan</option>' +
      SEED.categories.map(function (c) {
        return '<option value="' + c.id + '"' + (txFilter.cat === c.id ? ' selected' : '') + '>' + F.esc(c.label) + '</option>';
      }).join('');

    var list = state.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date); })
      .filter(function (t) {
        if (txFilter.month !== 'all' && F.monthKeyOf(t.date) !== txFilter.month) return false;
        if (txFilter.cat !== 'all' && t.cat !== txFilter.cat) return false;
        return true;
      });
    var inc = 0, out = 0;
    list.forEach(function (t) { if (t.type === 'in') inc += t.amount; else out += t.amount; });

    var rows = list.map(function (t) {
      return '<tr><td>' + F.dateId(t.date) + '</td><td>' + F.esc(t.desc) + '</td>' +
        '<td>' + (t.type === 'in' ? 'Pemasukan' : F.esc(catById(t.cat).label)) + '</td>' +
        '<td class="num ' + (t.type === 'in' ? 'in' : 'out') + '">' + (t.type === 'in' ? '+' : '&minus;') + F.rupiah(t.amount) + '</td>' +
        '<td class="actions"><button type="button" data-edit="' + t.id + '">Ubah</button>' +
        '<button type="button" data-del="' + t.id + '">Hapus</button></td></tr>';
    }).join('');

    return '<section class="card"><h1>Transaksi</h1>' +
      '<p class="muted">Semua pemasukan dan pengeluaran keluarga. Perubahan tersimpan otomatis di peramban ini.</p>' +
      '<form id="tx-form" class="form-grid">' +
      '<label>Tanggal<input type="date" id="f-date" value="2026-11-26" required></label>' +
      '<label>Keterangan<input type="text" id="f-desc" placeholder="cth. Belanja pasar" required maxlength="80"></label>' +
      '<label>Kategori<select id="f-cat">' + SEED.categories.map(function (c) {
        return '<option value="' + c.id + '">' + F.esc(c.label) + '</option>';
      }).join('') + '</select></label>' +
      '<label>Jenis<select id="f-type"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>' +
      '<label>Jumlah (Rp)<input type="number" id="f-amount" min="1000" step="500" placeholder="150000" required></label>' +
      '<button class="btn" type="submit" id="f-submit">Tambah transaksi</button>' +
      '<button class="btn ghost" type="button" id="f-cancel" hidden>Batal ubah</button></form>' +
      '<div class="filters"><label>Bulan <select id="f-month"><option value="all"' + (txFilter.month === 'all' ? ' selected' : '') + '>Semua bulan</option>' + monthOpts + '</select></label>' +
      '<label>Kategori <select id="f-catfilter">' + catOpts + '</select></label>' +
      '<span class="totals">Masuk <strong class="in">' + F.rupiah(inc) + '</strong> &middot; Keluar <strong class="out">' + F.rupiah(out) + '</strong> &middot; Selisih <strong>' + F.rupiah(inc - out) + '</strong></span></div>' +
      (rows
        ? '<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<p class="empty">Tidak ada transaksi untuk filter ini. Ubah bulan atau kategorinya.</p>') +
      '</section>';
  }

  // ---------- Anggaran ----------

  function renderBudget() {
    var s = sums(CURRENT_MONTH);
    var planned = totalPlanned();
    var rows = SEED.categories.map(function (cat) {
      var spent = s.byCat[cat.id] || 0;
      var plan = state.budgets[cat.id] || 0;
      var left = plan - spent;
      var p = plan > 0 ? Math.round((spent / plan) * 100) : 0;
      var status = left < 0 ? '<span class="badge over">Lewat ' + F.rupiah(-left) + '</span>'
        : left === 0 ? '<span class="badge">Pas</span>'
        : '<span class="badge ok">Sisa ' + F.rupiah(left) + '</span>';
      return '<div class="budget-row"><div class="budget-info"><span class="dot" style="background:' + cat.color + '"></span>' +
        '<div><strong>' + F.esc(cat.label) + '</strong><span>' + F.rupiah(spent) + ' dari ' + F.rupiah(plan) + ' &middot; ' + p + '% terpakai</span></div>' + status + '</div>' +
        C.barRow(spent, plan, cat.color) +
        '<label class="budget-edit">Rencana baru (Rp) <input type="number" data-budget="' + cat.id + '" value="' + plan + '" min="0" step="10000"></label></div>';
    }).join('');

    return '<section class="card"><h1>Anggaran Bulanan</h1>' +
      '<p class="muted">Rencana belanja ' + F.esc(SEED.household.monthLabel) + '. Ubah angka rencana lalu tekan simpan; bilah dan status langsung menyesuaikan.</p>' +
      '<div class="budget-total"><span>Total rencana belanja</span><strong>' + F.rupiah(planned) + '</strong>' +
      '<span class="muted">dari pemasukan ' + F.rupiah(s.income) + ' &middot; target sisa ' + F.rupiah(s.income - planned) + '</span></div>' +
      rows +
      '<div class="row-actions"><button class="btn" type="button" id="save-budgets">Simpan anggaran</button>' +
      '<span id="budget-msg" class="muted" role="status"></span></div></section>';
  }

  // ---------- Tujuan ----------

  function renderGoals() {
    var cards = state.goals.map(function (g) {
      var p = Math.min(100, Math.round((g.saved / g.target) * 100));
      var left = Math.max(0, g.target - g.saved);
      return '<article class="goal"><h3>' + F.esc(g.name) + '</h3><p class="muted">' + F.esc(g.note) + '</p>' +
        '<div class="goal-nums"><strong>' + F.rupiah(g.saved) + '</strong><span>dari ' + F.rupiah(g.target) + ' &middot; ' + p + '%</span></div>' +
        '<div class="bar"><div class="bar-fill" style="width:' + p + '%;background:#2e7d5b"></div></div>' +
        '<p class="muted">' + (left > 0 ? 'Kurang ' + F.rupiah(left) + ' lagi.' : 'Target tercapai!') + '</p>' +
        '<div class="add-funds"><input type="number" data-goal="' + g.id + '" min="1000" step="10000" placeholder="Jumlah (Rp)" aria-label="Tambah dana ' + F.esc(g.name) + '">' +
        '<button class="btn small" type="button" data-addfund="' + g.id + '">+ Tambah dana</button></div></article>';
    }).join('');

    return '<section class="card"><h1>Tujuan Menabung</h1>' +
      '<p class="muted">Tiga tabungan keluarga. Tambah dana kapan pun ada sisa uang, dan pantau kemajuannya di sini.</p>' +
      '<div class="goal-grid">' + cards + '</div>' +
      '<form id="goal-form" class="form-grid"><label>Nama tujuan baru<input type="text" id="g-name" placeholder="cth. DP Motor" required maxlength="60"></label>' +
      '<label>Target (Rp)<input type="number" id="g-target" min="10000" step="10000" placeholder="5000000" required></label>' +
      '<label>Tabungan awal (Rp)<input type="number" id="g-saved" min="0" step="10000" value="0"></label>' +
      '<button class="btn" type="submit">Buat tujuan baru</button></form></section>';
  }

  // ---------- Laporan ----------

  function renderReport() {
    var now = sums(CURRENT_MONTH);
    var prev = sums('2026-10');
    var rate = now.income > 0 ? Math.round(((now.income - now.spent) / now.income) * 100) : 0;
    var prevRate = prev.income > 0 ? Math.round(((prev.income - prev.spent) / prev.income) * 100) : 0;

    var slices = SEED.categories.map(function (c) {
      return { label: c.label, value: now.byCat[c.id] || 0, color: c.color };
    }).filter(function (s) { return s.value > 0; }).sort(function (a, b) { return b.value - a.value; });

    var legend = slices.map(function (s) {
      return '<li><span class="dot" style="background:' + s.color + '"></span>' + F.esc(s.label) +
        '<strong>' + F.rupiah(s.value) + '</strong><span>' + F.pct(s.value, now.spent) + '%</span></li>';
    }).join('');

    function diffRow(label, cur, old) {
      var d = cur - old;
      var arrow = d > 0 ? '&uarr;' : d < 0 ? '&darr;' : '=';
      var cls = d <= 0 ? 'in' : 'out';
      return '<tr><td>' + label + '</td><td class="num">' + F.rupiah(cur) + '</td><td class="num">' + F.rupiah(old) + '</td>' +
        '<td class="num ' + cls + '">' + arrow + ' ' + F.rupiah(Math.abs(d)) + '</td></tr>';
    }

    var top = Object.keys(now.byCat).map(function (k) {
      return { cat: catById(k), value: now.byCat[k] };
    }).sort(function (a, b) { return b.value - a.value; }).slice(0, 5)
      .map(function (x, i) {
        return '<li><span class="rank">' + (i + 1) + '</span>' + F.esc(x.cat.label) + '<strong>' + F.rupiah(x.value) + '</strong></li>';
      }).join('');

    var tips = [];
    var overCats = SEED.categories.filter(function (c) { return (now.byCat[c.id] || 0) > (state.budgets[c.id] || 0); });
    if (overCats.length) tips.push('Kategori ' + overCats.map(function (c) { return c.label; }).join(', ') + ' melewati rencana bulan ini — tahan dulu belanja di sana sampai Desember.');
    if (rate >= 20) tips.push('Tingkat tabungan ' + rate + '% sudah di atas target 20%. Sisihkan ' + F.rupiah(now.balance) + ' ke Dana Darurat.');
    if (now.spent < prev.spent) tips.push('Pengeluaran turun ' + F.rupiah(prev.spent - now.spent) + ' dibanding Oktober. Belanja pasar adalah penyumbang penurunan terbesar.');
    if (!tips.length) tips.push('Pengeluaran bulan ini masih dalam rencana. Pertahankan ritme belanja pasar mingguan.');
    var tipItems = tips.map(function (t) { return '<li>' + F.esc(t) + '</li>'; }).join('');

    return '<section class="card"><h1>Laporan ' + F.esc(SEED.household.monthLabel) + '</h1>' +
      '<p class="muted">Ringkasan keuangan keluarga bulan ini, dibanding Oktober 2026 (berdasarkan transaksi tercatat).</p>' +
      '<section class="stats">' +
      statCard('Pemasukan', F.rupiah(now.income), 'Okt: ' + F.rupiah(prev.income)) +
      statCard('Pengeluaran', F.rupiah(now.spent), 'Okt: ' + F.rupiah(prev.spent)) +
      statCard('Sisa uang', F.rupiah(now.balance), 'Okt: ' + F.rupiah(prev.balance)) +
      statCard('Tingkat tabungan', rate + '%', 'Okt: ' + prevRate + '%') +
      '</section>' +
      '<div class="grid-2"><section><h2>Pembagian pengeluaran</h2><div class="donut-wrap">' + C.donut(slices) +
      '<ul class="legend">' + legend + '</ul></div></section>' +
      '<section><h2>Pengeluaran terbesar</h2><ol class="top-list">' + top + '</ol>' +
      '<h2>Yang bisa diperbaiki</h2><ul class="tips">' + tipItems + '</ul></section></div>' +
      '<h2>Perbandingan dengan bulan lalu</h2>' +
      '<div class="table-wrap"><table><thead><tr><th></th><th class="num">November</th><th class="num">Oktober</th><th class="num">Selisih</th></tr></thead><tbody>' +
      diffRow('Pemasukan', now.income, prev.income) +
      diffRow('Pengeluaran', now.spent, prev.spent) +
      diffRow('Sisa uang', now.balance, prev.balance) +
      '</tbody></table></div></section>';
  }

  // ---------- Aksi setelah render ----------

  function afterRender(route) {
    if (route === '/transaksi') wireTransactions();
    if (route === '/anggaran') wireBudget();
    if (route === '/tujuan') wireGoals();
  }

  function wireTransactions() {
    var form = document.getElementById('tx-form');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var amount = Number(document.getElementById('f-amount').value);
      var desc = document.getElementById('f-desc').value.trim();
      var date = document.getElementById('f-date').value;
      if (!desc || !date || !(amount > 0)) return;
      var type = document.getElementById('f-type').value;
      if (editingId) {
        var t = state.transactions.find(function (x) { return x.id === editingId; });
        if (t) {
          t.date = date; t.desc = desc; t.cat = type === 'in' ? 'income' : document.getElementById('f-cat').value;
          t.type = type; t.amount = amount;
        }
        editingId = null;
      } else {
        state.transactions.push({
          id: 'u' + Date.now(),
          date: date, desc: desc,
          cat: type === 'in' ? 'income' : document.getElementById('f-cat').value,
          type: type, amount: amount,
        });
      }
      saveState();
      render();
    });
    document.getElementById('f-cancel').addEventListener('click', function () {
      editingId = null;
      render();
    });
    document.getElementById('f-month').addEventListener('change', function (ev) {
      txFilter.month = ev.target.value;
      render();
    });
    document.getElementById('f-catfilter').addEventListener('change', function (ev) {
      txFilter.cat = ev.target.value;
      render();
    });
    document.querySelectorAll('[data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var t = state.transactions.find(function (x) { return x.id === btn.getAttribute('data-edit'); });
        if (!t) return;
        editingId = t.id;
        document.getElementById('f-date').value = t.date;
        document.getElementById('f-desc').value = t.desc;
        document.getElementById('f-cat').value = t.cat === 'income' ? 'belanja' : t.cat;
        document.getElementById('f-type').value = t.type;
        document.getElementById('f-amount').value = t.amount;
        document.getElementById('f-submit').textContent = 'Simpan perubahan';
        document.getElementById('f-cancel').hidden = false;
        form.scrollIntoView({ behavior: 'smooth' });
      });
    });
    document.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var t = state.transactions.find(function (x) { return x.id === btn.getAttribute('data-del'); });
        if (!t) return;
        if (window.confirm('Hapus transaksi "' + t.desc + '" (' + F.rupiah(t.amount) + ')?')) {
          state.transactions = state.transactions.filter(function (x) { return x.id !== t.id; });
          saveState();
          render();
        }
      });
    });
  }

  function wireBudget() {
    document.getElementById('save-budgets').addEventListener('click', function () {
      document.querySelectorAll('[data-budget]').forEach(function (input) {
        var v = Number(input.value);
        if (Number.isFinite(v) && v >= 0) state.budgets[input.getAttribute('data-budget')] = Math.round(v);
      });
      saveState();
      document.getElementById('budget-msg').textContent = 'Anggaran tersimpan.';
      render();
    });
  }

  function wireGoals() {
    document.querySelectorAll('[data-addfund]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-addfund');
        var input = document.querySelector('input[data-goal="' + id + '"]');
        var amount = Number(input.value);
        if (!(amount > 0)) { input.focus(); return; }
        var g = state.goals.find(function (x) { return x.id === id; });
        if (!g) return;
        g.saved = Math.min(g.target, g.saved + amount);
        saveState();
        render();
      });
    });
    document.getElementById('goal-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = document.getElementById('g-name').value.trim();
      var target = Number(document.getElementById('g-target').value);
      var saved = Number(document.getElementById('g-saved').value) || 0;
      if (!name || !(target > 0)) return;
      state.goals.push({ id: 'g' + Date.now(), name: name, target: Math.round(target), saved: Math.min(Math.round(saved), Math.round(target)), note: 'Tujuan baru keluarga' });
      saveState();
      render();
    });
  }

  document.getElementById('reset-data').addEventListener('click', function () {
    if (window.confirm('Kembalikan semua data ke contoh awal? Perubahanmu akan hilang.')) resetState();
  });

  render();
})();
