// Saku Rumah — data contoh keluarga Prasetyo, Malang.
// Semua angka dalam rupiah (IDR). Bulan berjalan: November 2026.
window.SAKU_SEED = {
  household: {
    name: 'Keluarga Prasetyo',
    city: 'Malang, Jawa Timur',
    members: 'Budi & Sari + 2 anak',
    monthLabel: 'November 2026',
    monthKey: '2026-11',
  },

  categories: [
    { id: 'belanja', label: 'Belanja Harian', color: '#2e7d5b' },
    { id: 'makanan', label: 'Makanan & Minuman', color: '#c96f4a' },
    { id: 'tagihan', label: 'Listrik & Air', color: '#3f6fb5' },
    { id: 'internet', label: 'Internet & HP', color: '#7a5fb0' },
    { id: 'transport', label: 'Transportasi', color: '#b08a2e' },
    { id: 'pendidikan', label: 'Pendidikan', color: '#4a9b8e' },
    { id: 'kesehatan', label: 'Kesehatan', color: '#c04a6a' },
    { id: 'hiburan', label: 'Hiburan', color: '#5b7a3a' },
  ],

  // Rencana belanja bulanan (Rp) untuk November 2026.
  budgets: {
    belanja: 2400000,
    makanan: 1200000,
    tagihan: 650000,
    internet: 450000,
    transport: 900000,
    pendidikan: 1500000,
    kesehatan: 400000,
    hiburan: 500000,
  },

  // Tagihan yang jatuh tempo berikutnya.
  bills: [
    { name: 'Listrik PLN', due: '5 Des 2026', amount: 312500, note: 'Estimasi dari tagihan bulan lalu' },
    { name: 'SPP Sekolah Anak', due: '5 Des 2026', amount: 750000, note: 'SDN 2 Bandulan' },
    { name: 'Air PDAM', due: '7 Des 2026', amount: 145000, note: 'Estimasi pemakaian November' },
    { name: 'Internet IndiHome', due: '10 Des 2026', amount: 325000, note: 'Paket 50 Mbps' },
    { name: 'Asuransi Kesehatan', due: '15 Des 2026', amount: 385000, note: 'Premi bulanan keluarga' },
  ],

  goals: [
    { id: 'darurat', name: 'Dana Darurat', target: 15000000, saved: 9250000, note: 'Target 6x pengeluaran bulanan' },
    { id: 'liburan', name: 'Liburan Keluarga', target: 6000000, saved: 2400000, note: 'Pantai Balekambang, libur sekolah' },
    { id: 'renovasi', name: 'Renovasi Dapur', target: 12000000, saved: 3800000, note: 'Ganti meja dapur dan wastafel' },
  ],

  // type: 'in' pemasukan, 'out' pengeluaran. amount selalu positif.
  transactions: [
    { id: 't01', date: '2026-11-01', desc: 'Gaji bulanan Budi', cat: 'income', type: 'in', amount: 8500000 },
    { id: 't02', date: '2026-11-02', desc: 'Belanja pasar minggu 1', cat: 'belanja', type: 'out', amount: 385000 },
    { id: 't03', date: '2026-11-02', desc: 'Listrik PLN', cat: 'tagihan', type: 'out', amount: 312500 },
    { id: 't04', date: '2026-11-03', desc: 'Air PDAM', cat: 'tagihan', type: 'out', amount: 145000 },
    { id: 't05', date: '2026-11-03', desc: 'Bensin motor', cat: 'transport', type: 'out', amount: 52000 },
    { id: 't06', date: '2026-11-04', desc: 'SPP sekolah anak', cat: 'pendidikan', type: 'out', amount: 750000 },
    { id: 't07', date: '2026-11-05', desc: 'Makan siang keluarga', cat: 'makanan', type: 'out', amount: 128000 },
    { id: 't08', date: '2026-11-06', desc: 'Internet IndiHome', cat: 'internet', type: 'out', amount: 325000 },
    { id: 't09', date: '2026-11-07', desc: 'Belanja pasar minggu 2', cat: 'belanja', type: 'out', amount: 412000 },
    { id: 't10', date: '2026-11-08', desc: 'Jualan kue tetangga', cat: 'income', type: 'in', amount: 1200000 },
    { id: 't11', date: '2026-11-09', desc: 'Les matematika anak', cat: 'pendidikan', type: 'out', amount: 350000 },
    { id: 't12', date: '2026-11-10', desc: 'Bensin motor', cat: 'transport', type: 'out', amount: 48000 },
    { id: 't13', date: '2026-11-11', desc: 'Obat dan vitamin', cat: 'kesehatan', type: 'out', amount: 165000 },
    { id: 't14', date: '2026-11-12', desc: 'Belanja bulanan supermarket', cat: 'belanja', type: 'out', amount: 685000 },
    { id: 't15', date: '2026-11-13', desc: 'Pulsa dan paket data', cat: 'internet', type: 'out', amount: 95000 },
    { id: 't16', date: '2026-11-14', desc: 'Makan malam di luar', cat: 'makanan', type: 'out', amount: 210000 },
    { id: 't17', date: '2026-11-15', desc: 'Servis motor', cat: 'transport', type: 'out', amount: 185000 },
    { id: 't18', date: '2026-11-16', desc: 'Buku dan alat tulis', cat: 'pendidikan', type: 'out', amount: 120000 },
    { id: 't19', date: '2026-11-17', desc: 'Belanja pasar minggu 3', cat: 'belanja', type: 'out', amount: 398000 },
    { id: 't20', date: '2026-11-18', desc: 'Kopi dan camilan', cat: 'makanan', type: 'out', amount: 64000 },
    { id: 't21', date: '2026-11-19', desc: 'Periksa gigi', cat: 'kesehatan', type: 'out', amount: 250000 },
    { id: 't22', date: '2026-11-20', desc: 'Nonton bioskop keluarga', cat: 'hiburan', type: 'out', amount: 180000 },
    { id: 't23', date: '2026-11-21', desc: 'Belanja pasar minggu 4', cat: 'belanja', type: 'out', amount: 375000 },
    { id: 't24', date: '2026-11-22', desc: 'Parkir dan tol', cat: 'transport', type: 'out', amount: 38000 },
    { id: 't25', date: '2026-11-23', desc: 'Langganan streaming film', cat: 'hiburan', type: 'out', amount: 54000 },
    { id: 't26', date: '2026-11-24', desc: 'Bensin motor', cat: 'transport', type: 'out', amount: 50000 },
    { id: 't27', date: '2026-11-25', desc: 'Jajan anak sekolah', cat: 'makanan', type: 'out', amount: 75000 },
    { id: 't28', date: '2026-11-26', desc: 'Belanja sayur dan buah', cat: 'belanja', type: 'out', amount: 142000 },
    // Oktober 2026 — supaya filter bulan dan perbandingan di laporan punya isi.
    { id: 't29', date: '2026-10-01', desc: 'Gaji bulanan Budi', cat: 'income', type: 'in', amount: 8500000 },
    { id: 't30', date: '2026-10-03', desc: 'Belanja pasar', cat: 'belanja', type: 'out', amount: 410000 },
    { id: 't31', date: '2026-10-05', desc: 'Listrik PLN', cat: 'tagihan', type: 'out', amount: 298000 },
    { id: 't32', date: '2026-10-07', desc: 'SPP sekolah anak', cat: 'pendidikan', type: 'out', amount: 750000 },
    { id: 't33', date: '2026-10-10', desc: 'Belanja bulanan supermarket', cat: 'belanja', type: 'out', amount: 720000 },
    { id: 't34', date: '2026-10-14', desc: 'Makan keluarga di luar', cat: 'makanan', type: 'out', amount: 260000 },
    { id: 't35', date: '2026-10-18', desc: 'Bensin motor', cat: 'transport', type: 'out', amount: 55000 },
    { id: 't36', date: '2026-10-22', desc: 'Internet IndiHome', cat: 'internet', type: 'out', amount: 325000 },
    { id: 't37', date: '2026-10-25', desc: 'Les matematika anak', cat: 'pendidikan', type: 'out', amount: 350000 },
    { id: 't38', date: '2026-10-28', desc: 'Belanja pasar', cat: 'belanja', type: 'out', amount: 390000 },
  ],
};
