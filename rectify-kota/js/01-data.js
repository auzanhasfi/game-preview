/* Semua data ekonomi kota. Ubah harga, masa, dan hasil di sini. */
import { T } from './00-bahasa.js'

/* fp = tapak (petak), langkah = berapa ketukan untuk siap dibina, lv = tahap buka
   pop = penduduk, had = tambahan had penduduk, sewa/untung = duit, masa = saat */
export const BANGUNAN = {
  /* ---------- RUMAH ---------- */
  kapsul:   { kat: 'rumah', nama: T('Rumah Kapsul', 'Rumah Kapsul', 'Capsule Home'), fp: 2, biaya: 150, langkah: 2, pop: 8, sewa: 45, masa: 60, lv: 1 },
  kubah:    { kat: 'rumah', nama: T('Rumah Kubah', 'Rumah Kubah', 'Dome Home'), fp: 2, biaya: 350, langkah: 3, pop: 14, sewa: 90, masa: 120, lv: 2 },
  teres:    { kat: 'rumah', nama: T('Vila Taman Bumbung', 'Vila Taman Atap', 'Roof Garden Villa'), fp: 2, biaya: 700, langkah: 3, pop: 22, sewa: 165, masa: 210, lv: 4 },
  menegak:  { kat: 'rumah', nama: T('Menara Hutan', 'Menara Hutan', 'Forest Tower'), fp: 2, biaya: 1500, langkah: 5, pop: 40, sewa: 290, masa: 300, lv: 6 },
  heliks:   { kat: 'rumah', nama: T('Pangsapuri Heliks', 'Apartemen Heliks', 'Helix Apartments'), fp: 3, biaya: 3600, langkah: 7, pop: 90, sewa: 680, masa: 540, lv: 9 },
  awan:     { kat: 'rumah', nama: T('Menara Awan', 'Menara Awan', 'Cloud Tower'), fp: 3, biaya: 8000, langkah: 9, pop: 180, sewa: 1400, masa: 900, lv: 13 },
  /* ---------- NIAGA ---------- */
  roti:     { kat: 'niaga', nama: T('Kedai Roti', 'Toko Roti', 'Bakery'), fp: 2, biaya: 300, langkah: 3, barang: 10, untung: 130, masa: 45, lv: 1, perlu: 0 },
  aiskrim:  { kat: 'niaga', nama: T('Kedai Aiskrim', 'Kedai Es Krim', 'Ice Cream Parlour'), fp: 2, biaya: 600, langkah: 3, barang: 15, untung: 215, masa: 75, lv: 2, perlu: 20 },
  buku:     { kat: 'niaga', nama: T('Kedai Buku Holo', 'Toko Buku Holo', 'Holo Bookshop'), fp: 2, biaya: 1000, langkah: 4, barang: 20, untung: 330, masa: 120, lv: 3, perlu: 40 },
  robot:    { kat: 'niaga', nama: T('Bengkel Robot', 'Toko Robot', 'Robot Shop'), fp: 2, biaya: 1800, langkah: 4, barang: 30, untung: 580, masa: 180, lv: 5, perlu: 80 },
  restoran: { kat: 'niaga', nama: T('Restoran Orbit', 'Restoran Orbit', 'Orbit Restaurant'), fp: 2, biaya: 3200, langkah: 5, barang: 45, untung: 1000, masa: 300, lv: 7, perlu: 140 },
  panggung: { kat: 'niaga', nama: T('Pawagam Holo', 'Bioskop Holo', 'Holo Cinema'), fp: 3, biaya: 5200, langkah: 6, barang: 60, untung: 1550, masa: 420, lv: 10, perlu: 260 },
  mall:     { kat: 'niaga', nama: T('Pusat Beli-belah Kristal', 'Mal Kristal', 'Crystal Mall'), fp: 3, biaya: 9000, langkah: 8, barang: 90, untung: 2800, masa: 600, lv: 12, perlu: 420 },
  /* ---------- AWAM ---------- */
  balai:    { kat: 'awam', nama: T('Balai Bandar', 'Balai Kota', 'City Hall'), fp: 3, biaya: 500, langkah: 5, had: 60, lv: 1, maks: 1 },
  sekolah:  { kat: 'awam', nama: T('Sekolah Pintar', 'Sekolah Pintar', 'Smart School'), fp: 3, biaya: 900, langkah: 4, had: 80, lv: 3, maks: 3 },
  klinik:   { kat: 'awam', nama: T('Klinik Bio', 'Klinik Bio', 'Bio Clinic'), fp: 2, biaya: 1400, langkah: 4, had: 100, lv: 4, maks: 3 },
  polis:    { kat: 'awam', nama: T('Balai Polis Dron', 'Pos Polisi Drone', 'Drone Police Post'), fp: 2, biaya: 1600, langkah: 4, had: 80, lv: 5, maks: 2, info: T('Ganjaran tangkap dron nakal naik dua kali ganda', 'Hadiah tangkap drone nakal naik dua kali lipat', 'Doubles the reward for catching rogue drones') },
  pustaka:  { kat: 'awam', nama: T('Perpustakaan Awan', 'Perpustakaan Awan', 'Cloud Library'), fp: 2, biaya: 2400, langkah: 5, had: 140, lv: 6, maks: 3 },
  planet:   { kat: 'awam', nama: T('Planetarium', 'Planetarium', 'Planetarium'), fp: 3, biaya: 4000, langkah: 6, had: 220, lv: 8, maks: 2 },
  stadium:  { kat: 'awam', nama: T('Stadium Suria', 'Stadion Surya', 'Solar Stadium'), fp: 4, biaya: 8000, langkah: 8, had: 450, lv: 11, maks: 2 },
  lif:      { kat: 'awam', nama: T('Lif Angkasa', 'Lift Antariksa', 'Space Elevator'), fp: 3, biaya: 20000, langkah: 12, had: 1200, lv: 15, maks: 1, info: T('Mercu tanda kota masa depan', 'Landmark kota masa depan', 'The landmark of the future city') },
  /* ---------- LADANG & TENAGA ---------- */
  ladang:   { kat: 'ladang', nama: T('Petak Kebun', 'Petak Kebun', 'Garden Plot'), fp: 2, biaya: 60, langkah: 0, lv: 1, maks: 24, info: T('Tanam, tunggu, kemudian tuai untuk dapat barang', 'Tanam, tunggu, lalu panen untuk dapat barang', 'Plant, wait, then harvest to earn goods') },
  gudang:   { kat: 'ladang', nama: T('Gudang Pintar', 'Gudang Pintar', 'Smart Warehouse'), fp: 2, biaya: 400, langkah: 3, simpan: 100, lv: 2, maks: 8 },
  angin:    { kat: 'ladang', nama: T('Turbin Angin', 'Kincir Angin', 'Wind Turbine'), fp: 2, biaya: 1200, langkah: 4, tenaga: 5, lv: 4, maks: 3 },
  suria:    { kat: 'ladang', nama: T('Reaktor Suria', 'Reaktor Surya', 'Solar Reactor'), fp: 2, biaya: 2600, langkah: 5, tenaga: 8, lv: 7, maks: 2 },
  /* ---------- HIASAN & JALAN ---------- */
  jalan:    { kat: 'hias', nama: T('Jalan', 'Jalan', 'Road'), fp: 1, biaya: 10, langkah: 0, lv: 1, info: T('Bangunan mesti menyentuh jalan', 'Bangunan harus menempel ke jalan', 'Buildings must touch a road') },
  pokok:    { kat: 'hias', nama: T('Pokok Rendang', 'Pohon Rindang', 'Shade Tree'), fp: 1, biaya: 30, langkah: 0, bonus: 1, jarak: 2, lv: 1 },
  bunga:    { kat: 'hias', nama: T('Taman Bunga', 'Taman Bunga', 'Flower Bed'), fp: 1, biaya: 60, langkah: 0, bonus: 2, jarak: 2, lv: 1 },
  lampu:    { kat: 'hias', nama: T('Lampu Terapung', 'Lampu Melayang', 'Floating Lamp'), fp: 1, biaya: 120, langkah: 0, bonus: 3, jarak: 2, lv: 2 },
  cahaya:   { kat: 'hias', nama: T('Pokok Cahaya', 'Pohon Cahaya', 'Light Tree'), fp: 1, biaya: 280, langkah: 0, bonus: 5, jarak: 3, lv: 4 },
  pancut:   { kat: 'hias', nama: T('Air Pancut', 'Air Mancur', 'Fountain'), fp: 2, biaya: 750, langkah: 0, bonus: 10, jarak: 3, lv: 5 },
  arca:     { kat: 'hias', nama: T('Arca Holo', 'Patung Holo', 'Holo Sculpture'), fp: 1, biaya: 1300, langkah: 0, bonus: 12, jarak: 3, lv: 7 }
}
for (const k in BANGUNAN) BANGUNAN[k].id = k

export const KATEGORI = [
  ['rumah', T('Rumah', 'Rumah', 'Homes'), 'rumah'],
  ['niaga', T('Niaga', 'Usaha', 'Business'), 'niaga'],
  ['awam', T('Awam', 'Publik', 'Public'), 'awam'],
  ['ladang', T('Kebun & Tenaga', 'Kebun & Energi', 'Farm & Power'), 'ladang'],
  ['hias', T('Jalan & Hiasan', 'Jalan & Hiasan', 'Roads & Decor'), 'hias']
]

export const TANAMAN = {
  strawberi: { nama: T('Strawberi', 'Stroberi', 'Strawberries'), biaya: 10, masa: 30, hasil: 6, lv: 1, xp: 1 },
  lobak:     { nama: T('Lobak Merah', 'Wortel', 'Carrots'), biaya: 20, masa: 90, hasil: 13, lv: 1, xp: 1 },
  padi:      { nama: T('Padi', 'Padi', 'Rice'), biaya: 35, masa: 240, hasil: 24, lv: 3, xp: 2 },
  jagung:    { nama: T('Jagung', 'Jagung', 'Corn'), biaya: 50, masa: 480, hasil: 38, lv: 5, xp: 3 },
  tembikai:  { nama: T('Tembikai', 'Semangka', 'Watermelon'), biaya: 80, masa: 900, hasil: 60, lv: 8, xp: 4 }
}
export const LAYU = 8 * 3600   /* saat selepas masak sebelum tanaman layu */

/* Kontrak kereta maglev dan kapal. jual = barang → duit, beli = duit → barang */
export const KONTRAK = [
  { id: 'a', jenis: 'jual', barang: 20, duit: 8, masa: 60, lv: 1 },
  { id: 'b', jenis: 'beli', barang: 25, duit: 6, masa: 60, lv: 1 },
  { id: 'c', jenis: 'jual', barang: 50, duit: 9, masa: 180, lv: 4 },
  { id: 'd', jenis: 'beli', barang: 70, duit: 5, masa: 180, lv: 4 },
  { id: 'e', jenis: 'jual', barang: 120, duit: 11, masa: 420, lv: 8 }
]

/* Kerjaya pemimpin. Naik pangkat perlu penduduk + lulus Ujian Jawatan (5 soalan) */
export const PANGKAT = [
  { nama: T('Ketua Kampung', 'Kepala Desa', 'Village Head'), wilayah: T('Kampung', 'Desa', 'Village'), pop: 0 },
  { nama: T('Penghulu', 'Camat', 'District Chief'), wilayah: T('Mukim', 'Kecamatan', 'District'), pop: 80, duit: 600, kristal: 5 },
  { nama: T('Datuk Bandar', 'Bupati', 'Mayor'), wilayah: T('Bandar Raya', 'Kabupaten', 'City'), pop: 250, duit: 2000, kristal: 8 },
  { nama: T('Menteri Besar', 'Gubernur', 'Governor'), wilayah: T('Negeri', 'Provinsi', 'Province'), pop: 700, duit: 6000, kristal: 12 },
  { nama: T('Perdana Menteri', 'Presiden', 'President'), wilayah: T('Negara', 'Negara', 'Nation'), pop: 1600, duit: 15000, kristal: 25 }
]

export const HAD_ASAS = 60      /* had penduduk sebelum ada bangunan awam */
export const SIMPAN_ASAS = 100  /* had barang tanpa gudang */
export const TENAGA_ASAS = 24
export const PULIH = 15         /* saat untuk 1 tenaga */
export const BLOK = 8, NBLOK = 6, N = BLOK * NBLOK
export const BLOK_MULA = [[2, 2], [3, 2], [2, 3], [3, 3]]
export const hargaTanah = n => 400 + n * n * 180 + n * 220   /* n = tanah yang sudah dibeli */
export const popTanah = n => n * 25
export const xpTahap = lv => Math.round(18 * Math.pow(lv, 1.62))

/* Koleksi: barang jatuh rawak ketika mengutip. Lengkap = hadiah + fakta */
export const KOLEKSI = [
  { id: 'datar', nama: T('Bentuk Dua Dimensi', 'Bangun Datar', '2D Shapes'), isi: [
    ['segitiga', T('Segi tiga', 'Segitiga', 'Triangle'), T('3 sisi, jumlah sudut 180°', '3 sisi, jumlah sudut 180°', '3 sides, angles add up to 180°')],
    ['segiempat', T('Segi empat sama', 'Persegi', 'Square'), T('4 sisi sama panjang', '4 sisi sama panjang', '4 equal sides')],
    ['segienam', T('Heksagon', 'Segi enam', 'Hexagon'), T('6 sisi, seperti sarang lebah', '6 sisi, seperti sarang lebah', '6 sides, like a honeycomb')],
    ['bulat', T('Bulatan', 'Lingkaran', 'Circle'), T('Diameter = 2 × jejari', 'Diameter = 2 × jari-jari', 'Diameter = 2 × radius')]] },
  { id: 'ruang', nama: T('Bentuk Tiga Dimensi', 'Bangun Ruang', '3D Shapes'), isi: [
    ['kubus', T('Kubus', 'Kubus', 'Cube'), T('6 muka, 12 tepi, 8 bucu', '6 sisi, 12 rusuk, 8 titik sudut', '6 faces, 12 edges, 8 vertices')],
    ['silinder', T('Silinder', 'Tabung', 'Cylinder'), T('2 muka rata, 1 permukaan melengkung', '2 sisi datar, 1 sisi lengkung', '2 flat faces, 1 curved surface')],
    ['kon', T('Kon', 'Kerucut', 'Cone'), T('1 muka rata dan 1 puncak', '1 sisi datar dan 1 puncak', '1 flat face and 1 apex')],
    ['piramid', T('Piramid', 'Limas', 'Pyramid'), T('Tapak segi empat: 5 muka, 8 tepi', 'Alas persegi: 5 sisi, 8 rusuk', 'Square base: 5 faces, 8 edges')]] },
  { id: 'ukur', nama: T('Alat Ukur', 'Alat Ukur', 'Measuring Tools'), isi: [
    ['pembaris', T('Pembaris', 'Penggaris', 'Ruler'), T('100 cm = 1 m', '100 cm = 1 m', '100 cm = 1 m')],
    ['jam', T('Jam', 'Jam', 'Clock'), T('60 minit = 1 jam', '60 menit = 1 jam', '60 minutes = 1 hour')],
    ['timbang', T('Penimbang', 'Timbangan', 'Scales'), T('1,000 g = 1 kg', '1.000 g = 1 kg', '1,000 g = 1 kg')],
    ['termometer', T('Termometer', 'Termometer', 'Thermometer'), T('Air membeku pada 0 °C', 'Air membeku pada 0 °C', 'Water freezes at 0 °C')]] },
  { id: 'angkasa', nama: T('Angkasa Lepas', 'Antariksa', 'Outer Space'), isi: [
    ['roket', T('Roket', 'Roket', 'Rocket'), T('Perlu kira 10 hingga 0 sebelum terbang', 'Hitung mundur 10 sampai 0 sebelum terbang', 'Counts down from 10 to 0 before launch')],
    ['planet', T('Planet', 'Planet', 'Planet'), T('Ada 8 planet dalam Sistem Suria', 'Ada 8 planet di Tata Surya', 'There are 8 planets in the Solar System')],
    ['satelit', T('Satelit', 'Satelit', 'Satellite'), T('ISS mengelilingi Bumi lebih kurang 16 kali sehari', 'ISS mengelilingi Bumi sekitar 16 kali sehari', 'The ISS circles Earth about 16 times a day')],
    ['bintang', T('Bintang', 'Bintang', 'Star'), T('Matahari ialah bintang paling dekat', 'Matahari adalah bintang terdekat', 'The Sun is our nearest star')]] }
]

/* Jiran (dikendalikan komputer). wajah = nombor gambar dalam img/tim.webp */
export const JIRAN = [
  { id: 'musang', nama: T('Musang', 'Rubah', 'Fox'), kota: T('Kota Bara', 'Kota Bara', 'Ember City'), wajah: 0, tahap: 3, benih: 11 },
  { id: 'arnab', nama: T('Arnab', 'Kelinci', 'Rabbit'), kota: T('Kota Rimba', 'Kota Rimba', 'Grove City'), wajah: 1, tahap: 6, benih: 23 },
  { id: 'beruang', nama: T('Beruang', 'Beruang', 'Bear'), kota: T('Kota Gunung', 'Kota Gunung', 'Summit City'), wajah: 2, tahap: 9, benih: 37 },
  { id: 'hantu', nama: T('Burung Hantu', 'Burung Hantu', 'Owl'), kota: T('Kota Senja', 'Kota Senja', 'Dusk City'), wajah: 3, tahap: 12, benih: 51 },
  { id: 'naga', nama: T('Naga', 'Naga', 'Dragon'), kota: T('Kota Langit', 'Kota Langit', 'Sky City'), wajah: 4, tahap: 16, benih: 77 }
]
export const REHAT_JIRAN = 30 * 60
export const FRANCAIS_MASA = 600

/* Misi mengikut turutan. cek(S, U) → [sekarang, sasaran] ; S = simpanan, U = alat bantu */
const M = (id, ikon, nama, tip, cek, hadiah) => ({ id, ikon, nama, tip, cek, hadiah })
export const MISI = [
  M('rumah1', 'rumah', T('Bina rumah pertama', 'Bangun rumah pertama', 'Build your first home'), T('Tekan Bina, pilih Rumah Kapsul, letak di tepi jalan, kemudian ketuk sampai siap.', 'Tekan Bangun, pilih Rumah Kapsul, taruh di tepi jalan, lalu ketuk sampai selesai.', 'Press Build, pick Capsule Home, place it beside a road, then tap until it is finished.'), (S, U) => [U.siap('rumah') - 2, 1], { duit: 150, xp: 5 }),
  M('sewa1', 'duit', T('Kutip sewa 3 kali', 'Ambil sewa 3 kali', 'Collect rent 3 times'), T('Ketuk rumah yang ada ikon syiling di atasnya.', 'Ketuk rumah yang ada ikon koin di atasnya.', 'Tap a home with a coin above it.'), S => [S.stat.sewa, 3], { duit: 100, xp: 5 }),
  M('tuai1', 'barang', T('Tuai 4 petak kebun', 'Panen 4 petak kebun', 'Harvest 4 garden plots'), T('Ketuk petak kosong untuk menanam. Bila masak, ketuk sekali lagi.', 'Ketuk petak kosong untuk menanam. Kalau sudah matang, ketuk lagi.', 'Tap an empty plot to plant. When ripe, tap again.'), S => [S.stat.tuai, 4], { barang: 25, xp: 6 }),
  M('niaga1', 'niaga', T('Jalankan perniagaan 2 kali', 'Jalankan usaha 2 kali', 'Run a business twice'), T('Hantar barang ke kedai, tunggu pelanggan, kemudian kutip untung.', 'Kirim barang ke toko, tunggu pelanggan, lalu ambil untung.', 'Supply goods to a shop, wait for customers, then collect.'), S => [S.stat.niaga, 2], { duit: 250, xp: 8 }),
  M('soal5', 'otak', T('Jawab 5 soalan dengan betul', 'Jawab 5 soal dengan benar', 'Answer 5 questions correctly'), T('Ketuk + pada bar tenaga untuk Stesen Tenaga. Soalan betul mengisi tenaga.', 'Ketuk + di bar energi untuk Stasiun Energi. Jawaban benar mengisi energi.', 'Tap + on the energy bar for the Power Station. Right answers refill energy.'), S => [S.stat.betul, 5], { kristal: 3, xp: 10 }),
  M('balai1', 'awam', T('Bina Balai Bandar', 'Bangun Balai Kota', 'Build the City Hall'), T('Bangunan awam menaikkan had penduduk.', 'Bangunan publik menaikkan batas penduduk.', 'Public buildings raise the population limit.'), (S, U) => [U.jenis('balai'), 1], { duit: 400, xp: 12 }),
  M('pop60', 'orang', T('Capai 60 penduduk', 'Capai 60 penduduk', 'Reach 60 residents'), T('Bina lebih banyak rumah.', 'Bangun lebih banyak rumah.', 'Build more homes.'), (S, U) => [U.pop(), 60], { duit: 300, xp: 10 }),
  M('hias6', 'hias', T('Letak 6 hiasan', 'Taruh 6 hiasan', 'Place 6 decorations'), T('Hiasan menambah peratus untung bangunan berdekatan.', 'Hiasan menambah persen untung bangunan di dekatnya.', 'Decorations add a payout percentage to nearby buildings.'), (S, U) => [U.hias(), 6], { duit: 250, xp: 8 }),
  M('keretapi1', 'keretapi', T('Hantar 1 kereta maglev', 'Kirim 1 kereta maglev', 'Send 1 maglev train'), T('Ketuk stesen maglev di belakang kota.', 'Ketuk stasiun maglev di belakang kota.', 'Tap the maglev station behind the city.'), S => [S.stat.kereta, 1], { barang: 40, xp: 10 }),
  M('pangkat1', 'pangkat', T('Naik pangkat: ' + PANGKAT[1].nama, 'Naik jabatan: ' + PANGKAT[1].nama, 'Promotion: ' + PANGKAT[1].nama), T('Ketuk nama jawatan di penjuru kiri atas dan ambil Ujian Jawatan.', 'Ketuk nama jabatan di pojok kiri atas dan ikuti Ujian Jabatan.', 'Tap your title at the top left and take the Promotion Test.'), S => [S.pangkat, 1], { kristal: 3, xp: 15 }),
  M('tanah1', 'tanah', T('Buka 1 tanah baharu', 'Buka 1 lahan baru', 'Unlock 1 new plot of land'), T('Ketuk papan tanda di tanah berhutan.', 'Ketuk papan tanda di lahan berhutan.', 'Tap the sign on forest land.'), S => [S.tanah.length - 4, 1], { duit: 400, xp: 15 }),
  M('jiran1', 'jiran', T('Lawat kota jiran', 'Kunjungi kota tetangga', 'Visit a neighbour city'), T('Pilih jiran di bar bawah dan bantu 5 kali.', 'Pilih tetangga di bar bawah dan bantu 5 kali.', 'Choose a neighbour in the bottom bar and help 5 times.'), S => [S.stat.bantu, 5], { duit: 300, xp: 10 }),
  M('sekolah1', 'otak', T('Bina Sekolah Pintar', 'Bangun Sekolah Pintar', 'Build a Smart School'), T('Buka pada Tahap 3.', 'Terbuka di Level 3.', 'Unlocks at Level 3.'), (S, U) => [U.jenis('sekolah'), 1], { duit: 500, xp: 15 }),
  M('dron3', 'dron', T('Tangkap 3 dron nakal', 'Tangkap 3 drone nakal', 'Catch 3 rogue drones'), T('Dron nakal terbang di atas bangunan. Ketuk dan jawab soalannya.', 'Drone nakal terbang di atas bangunan. Ketuk dan jawab soalnya.', 'Rogue drones hover over buildings. Tap one and answer.'), S => [S.stat.dron, 3], { kristal: 3, xp: 12 }),
  M('soal25', 'otak', T('Jawab 25 soalan dengan betul', 'Jawab 25 soal dengan benar', 'Answer 25 questions correctly'), T('Soalan muncul semasa membina, berdagang dan membuka tanah.', 'Soal muncul saat membangun, berdagang, dan membuka lahan.', 'Questions appear when you build, trade and expand.'), S => [S.stat.betul, 25], { kristal: 6, xp: 25 }),
  M('hijau', 'angin', T('Bina Turbin Angin', 'Bangun Kincir Angin', 'Build a Wind Turbine'), T('Turbin menambah had tenaga.', 'Kincir menambah batas energi.', 'Turbines raise your energy limit.'), (S, U) => [U.jenis('angin'), 1], { duit: 600, xp: 15 }),
  M('pangkat2', 'pangkat', T('Jadi ' + PANGKAT[2].nama, 'Jadi ' + PANGKAT[2].nama, 'Become ' + PANGKAT[2].nama), T('Perlu 250 penduduk dan lulus Ujian Jawatan.', 'Perlu 250 penduduk dan lulus Ujian Jabatan.', 'Needs 250 residents and a passed Promotion Test.'), S => [S.pangkat, 2], { kristal: 6, xp: 30 }),
  M('francais1', 'jiran', T('Buka 1 francais di kota jiran', 'Buka 1 waralaba di kota tetangga', 'Open 1 franchise in a neighbour city'), T('Lawat jiran dan ketuk tapak kosong bertanda.', 'Kunjungi tetangga dan ketuk lahan kosong bertanda.', 'Visit a neighbour and tap the marked empty lot.'), S => [Object.keys(S.francais).length, 1], { duit: 1200, xp: 20 }),
  M('pop400', 'orang', T('Capai 400 penduduk', 'Capai 400 penduduk', 'Reach 400 residents'), T('Menara Hutan memuatkan 40 penduduk.', 'Menara Hutan menampung 40 penduduk.', 'A Forest Tower holds 40 residents.'), (S, U) => [U.pop(), 400], { duit: 2500, xp: 30 }),
  M('koleksi1', 'koleksi', T('Lengkapkan 1 koleksi', 'Lengkapi 1 koleksi', 'Complete 1 collection'), T('Barang koleksi jatuh ketika mengutip hasil.', 'Barang koleksi jatuh saat mengambil hasil.', 'Collectibles drop when you collect.'), S => [S.stat.koleksi, 1], { kristal: 5, xp: 20 }),
  M('pangkat3', 'pangkat', T('Jadi ' + PANGKAT[3].nama, 'Jadi ' + PANGKAT[3].nama, 'Become ' + PANGKAT[3].nama), T('Perlu 700 penduduk dan lulus Ujian Jawatan.', 'Perlu 700 penduduk dan lulus Ujian Jabatan.', 'Needs 700 residents and a passed Promotion Test.'), S => [S.pangkat, 3], { kristal: 10, xp: 50 }),
  M('soal100', 'otak', T('Jawab 100 soalan dengan betul', 'Jawab 100 soal dengan benar', 'Answer 100 questions correctly'), T('Cuba tukar tahap soalan untuk cabaran baharu.', 'Coba ganti tingkat soal untuk tantangan baru.', 'Try another question level for a new challenge.'), S => [S.stat.betul, 100], { kristal: 15, xp: 60 }),
  M('lif1', 'awam', T('Bina Lif Angkasa', 'Bangun Lift Antariksa', 'Build the Space Elevator'), T('Mercu tanda terakhir, buka pada Tahap 15.', 'Landmark terakhir, terbuka di Level 15.', 'The final landmark, unlocked at Level 15.'), (S, U) => [U.jenis('lif'), 1], { kristal: 25, xp: 100 }),
  M('pangkat4', 'pangkat', T('Jadi ' + PANGKAT[4].nama, 'Jadi ' + PANGKAT[4].nama, 'Become ' + PANGKAT[4].nama), T('Perlu 1,600 penduduk dan lulus Ujian Jawatan.', 'Perlu 1.600 penduduk dan lulus Ujian Jabatan.', 'Needs 1,600 residents and a passed Promotion Test.'), S => [S.pangkat, 4], { kristal: 30, xp: 120 })
]
