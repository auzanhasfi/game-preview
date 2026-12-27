// 14 balasan contoh. Ganti dengan milikmu sendiri.
const TAHAP=["1 Buka", "2 Contoh", "3 Jawab", "4 Bayar", "5 Selesai", "Diam"],KATEGORI=[...TAHAP];
const AWAL=[
 {
  "n": 1,
  "judul": "Salam pembuka",
  "kode": "salam",
  "kat": "1 Buka",
  "petunjuk": "Pesan pertama",
  "id": "Halo, selamat {salam}. Terima kasih sudah menghubungi kami. Ada yang bisa kami bantu?",
  "ms": "Hai, selamat {salam}. Terima kasih kerana menghubungi kami. Ada apa yang boleh kami bantu?",
  "pakai": 0
 },
 {
  "n": 2,
  "judul": "Jam buka",
  "kode": "jam",
  "kat": "1 Buka",
  "petunjuk": "Ditanya jadwal",
  "id": "Kami buka Senin sampai Sabtu, pukul 08.00 sampai 17.00.",
  "ms": "Kami buka Isnin hingga Sabtu, pukul 8 pagi hingga 5 petang.",
  "pakai": 0
 },
 {
  "n": 3,
  "judul": "Sedang sibuk",
  "kode": "sibuk",
  "kat": "1 Buka",
  "petunjuk": "Balas otomatis sopan",
  "id": "Terima kasih pesannya. Kami sedang melayani pelanggan lain dan akan membalas dalam 30 menit.",
  "ms": "Terima kasih atas mesej ini. Kami sedang melayan pelanggan lain dan akan balas dalam 30 minit.",
  "pakai": 0
 },
 {
  "n": 4,
  "judul": "Kirim katalog",
  "kode": "katalog",
  "kat": "2 Contoh",
  "petunjuk": "Lampirkan foto sendiri",
  "id": "Ini katalog terbaru kami. Yang mana yang paling kamu suka?",
  "ms": "Ini katalog terbaru kami. Yang mana paling anda suka?",
  "pakai": 0
 },
 {
  "n": 5,
  "judul": "Contoh hasil",
  "kode": "contoh",
  "kat": "2 Contoh",
  "petunjuk": "Setelah tahu kebutuhannya",
  "id": "Ini contoh pesanan yang mirip dengan kebutuhanmu. Warna dan ukurannya bisa diganti.",
  "ms": "Ini contoh tempahan yang hampir sama. Warna dan saiz boleh ditukar.",
  "pakai": 0
 },
 {
  "n": 6,
  "judul": "Harga",
  "kode": "harga",
  "kat": "3 Jawab",
  "petunjuk": "Isi angkanya dulu",
  "id": "Harganya [isi harga], sudah termasuk kemasan.",
  "ms": "Harganya [isi harga], sudah termasuk bungkusan.",
  "pakai": 0
 },
 {
  "n": 7,
  "judul": "Ongkos kirim",
  "kode": "ongkir",
  "kat": "3 Jawab",
  "petunjuk": "Tanya kota tujuan",
  "id": "Boleh tahu kota tujuannya? Biar kami hitung ongkos kirimnya.",
  "ms": "Boleh beritahu bandar tujuan? Kami akan kira kos penghantaran.",
  "pakai": 0
 },
 {
  "n": 8,
  "judul": "Lama pengerjaan",
  "kode": "lama",
  "kat": "3 Jawab",
  "petunjuk": "Jawab dengan jelas",
  "id": "Pengerjaan 2 sampai 3 hari setelah pembayaran diterima.",
  "ms": "Siap dalam 2 hingga 3 hari selepas bayaran diterima.",
  "pakai": 0
 },
 {
  "n": 9,
  "judul": "Bisa ganti warna?",
  "kode": "warna",
  "kat": "3 Jawab",
  "petunjuk": "",
  "id": "Bisa. Kirim warna yang kamu mau, nanti kami kirim gambarnya dulu untuk disetujui.",
  "ms": "Boleh. Hantar warna yang anda mahu, kami akan hantar gambar dahulu untuk disahkan.",
  "pakai": 0
 },
 {
  "n": 10,
  "judul": "Cara bayar",
  "kode": "bayar",
  "kat": "4 Bayar",
  "petunjuk": "Setelah pesanan jelas",
  "id": "Pembayaran bisa lewat transfer bank atau QRIS. Kabari kami setelah selesai, ya.",
  "ms": "Bayaran boleh dibuat melalui pindahan bank atau QR. Beritahu kami selepas selesai.",
  "pakai": 0
 },
 {
  "n": 11,
  "judul": "Bayaran diterima",
  "kode": "terima",
  "kat": "4 Bayar",
  "petunjuk": "Cek mutasi dulu",
  "id": "Pembayaran sudah kami terima. Terima kasih! Pesananmu mulai dikerjakan hari ini.",
  "ms": "Bayaran sudah kami terima. Terima kasih! Tempahan anda mula disiapkan hari ini.",
  "pakai": 0
 },
 {
  "n": 12,
  "judul": "Pesanan dikirim",
  "kode": "kirim",
  "kat": "5 Selesai",
  "petunjuk": "Isi nomor resi",
  "id": "Pesanan sudah dikirim. Nomor resinya [isi nomor resi].",
  "ms": "Tempahan sudah dihantar. Nombor penghantaran [isi nombor].",
  "pakai": 0
 },
 {
  "n": 13,
  "judul": "Terima kasih",
  "kode": "makasih",
  "kat": "5 Selesai",
  "petunjuk": "Penutup",
  "id": "Terima kasih sudah memesan. Kalau ada yang kurang pas, langsung kabari kami.",
  "ms": "Terima kasih kerana menempah. Jika ada yang kurang sesuai, terus beritahu kami.",
  "pakai": 0
 },
 {
  "n": 14,
  "judul": "Tanya kabar",
  "kode": "kabar",
  "kat": "Diam",
  "petunjuk": "Tiga hari tanpa balasan",
  "id": "Halo, pesananmu masih mau dilanjutkan? Kalau belum sekarang juga tidak apa-apa.",
  "ms": "Hai, tempahan ini masih mahu diteruskan? Jika belum sekarang pun tidak mengapa.",
  "pakai": 0
 }
];
