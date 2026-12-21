/* TAHUN 4 — DSKP Sains KSSR (Semakan 2017), standard 1.1.7 hingga 1.1.12 (kemahiran baharu)
   + gerbang ke-3 setiap bab = ulang kaji 1.1.1 hingga 1.1.6 dengan contoh topik Tahun 4. */
var TAHUN4 = {
  id: 't4', nama: 'Tahun 4', gate: 3,
  bab: [
    { kod: '1.1.7', title: 'Ruang dan masa', sub: 'Menggunakan perhubungan ruang dan masa', dunia: 'Lembah Jam Matahari', key: 0, itemShort: 'jam pasir',
      maksud: 'Susun kejadian mengikut urutan masa (kronologi).',
      contoh: 'Biji benih → anak benih → pokok matang → berbunga → berbuah.',
      kunci: 'Tanya: apa berlaku dahulu, kemudian, dan akhir sekali?',
      dskp: 'Menggunakan perhubungan ruang dan masa dengan menyusun kejadian sesuatu fenomena atau peristiwa mengikut kronologi berdasarkan masa.',
      goal: 'Kumpul jam pasir dan buka 3 gerbang batu masa.',
      itemMsg: 'Jam pasir! Masa membantu kita menyusun kejadian.', done: 'Halaman Ruang dan masa sudah teratur semula!',
      soal: [
        { q: 'Biji benih → ? → pokok matang. Peringkat yang hilang ialah…', a: ['anak benih', 'buah', 'bunga'], why: 'Biji benih bercambah menjadi anak benih dahulu.' },
        { q: 'Matahari terbit → ? → Matahari terbenam. Isi tempat kosong.', a: ['tengah hari', 'tengah malam', 'subuh'], why: 'Urutan siang: pagi, tengah hari, petang.' },
        { q: 'Bayang-bayang tiang bendera paling pendek pada waktu…', a: ['tengah hari', 'pagi', 'petang'], why: 'Pada tengah hari, kedudukan Matahari tinggi di langit.' },
        { q: 'Menyusun kejadian mengikut urutan masa disebut…', a: ['kronologi', 'pengelasan', 'inferens'], why: 'Kronologi ialah susunan kejadian mengikut masa.' },
        { q: 'Telur → beluncas → ? → rama-rama. Peringkat yang hilang ialah…', a: ['kepompong', 'telur', 'berudu'], why: 'Beluncas menjadi kepompong sebelum menjadi rama-rama.' },
        { q: 'Tempoh Bumi berputar satu pusingan lengkap pada paksinya ialah…', a: ['24 jam', '7 hari', '365 hari'], why: 'Satu putaran = 24 jam, maka berlaku siang dan malam.' } ],
      ulang: { kod: '1.1.1', nama: 'Memerhati', soal: [
        { q: 'Daun pokok semalu disentuh. Pemerhatian yang betul ialah daunnya…', a: ['menguncup', 'berbunga', 'menjadi biru'], why: 'Daun semalu bergerak balas terhadap sentuhan.' },
        { q: 'Pensel di dalam gelas berisi air kelihatan…', a: ['bengkok', 'hilang', 'lebih sejuk'], why: 'Pensel kelihatan bengkok kerana cahaya dibiaskan.' },
        { q: 'Alat untuk memerhati akar halus anak benih ialah…', a: ['kanta pembesar', 'jam randik', 'penimbang'], why: 'Kanta pembesar membantu mata melihat benda yang halus.' } ] } },

    { kod: '1.1.8', title: 'Mentafsir data', cip: 'Tafsir data', dunia: 'Gunung Data', key: 2, itemShort: 'data',
      maksud: 'Baca jadual atau graf, cari polanya, kemudian buat penerangan.',
      contoh: 'Duduk 18, berjalan 25, berlari 40 nafas seminit: makin cergas, makin laju.',
      kunci: 'Bandingkan nilai: bertambah, berkurang atau tidak berubah?',
      dskp: 'Mentafsir data dengan memilih idea yang relevan tentang objek, peristiwa atau pola yang terdapat pada data untuk membuat penerangan.',
      goal: 'Kumpul titik data dan buka 3 tembok carta.',
      itemMsg: 'Titik data! Banyak titik data membentuk satu pola.', done: 'Halaman Mentafsir data sudah berpola semula!',
      soal: [
        { q: 'Aktiviti dengan kadar pernafasan paling tinggi ialah…', a: ['berlari', 'berjalan', 'duduk'], why: 'Palang berlari paling tinggi: 40 kali seminit.', fig: { palang: [['Duduk', 18], ['Berjalan', 25], ['Berlari', 40]], unit: 'nafas/minit' } },
        { q: 'Apabila jarak lampu dari objek bertambah, bayang-bayang menjadi…', a: ['lebih kecil', 'lebih besar', 'tidak berubah'], why: 'Data menunjukkan 24, 16, 13 cm: panjangnya berkurang.', fig: { jadual: [['Jarak lampu (cm)', '10', '20', '30'], ['Panjang bayang (cm)', '24', '16', '13']] } },
        { q: 'Apakah pola tinggi pokok kacang ini?', a: ['bertambah 3 cm sehari', 'berkurang 3 cm sehari', 'tidak berubah'], why: '3, 6, 9, 12: setiap hari bertambah 3 cm.', fig: { jadual: [['Hari', '1', '2', '3', '4'], ['Tinggi (cm)', '3', '6', '9', '12']] } },
        { q: 'Bahan manakah kalis air?', a: ['plastik', 'kapas', 'tisu'], why: 'Plastik menyerap 0 ml air, jadi ia kalis air.', fig: { palang: [['Tisu', 20], ['Kapas', 35], ['Plastik', 0]], unit: 'ml air diserap' } },
        { q: 'Mentafsir data bermaksud menggunakan pola data untuk membuat…', a: ['penerangan', 'lukisan', 'alat radas'], why: 'Pola pada data membantu kita menerangkan apa yang berlaku.' },
        { q: 'Berapakah beza nafas seminit antara berlari dengan duduk?', a: ['22', '40', '58'], why: '40 − 18 = 22 nafas seminit.', fig: { jadual: [['Aktiviti', 'Duduk', 'Berjalan', 'Berlari'], ['Nafas seminit', '18', '25', '40']] } } ],
      ulang: { kod: '1.1.2', nama: 'Mengelas', soal: [
        { q: 'Ikan, udang dan ketam dikumpulkan bersama kerana bernafas melalui…', a: ['insang', 'peparu', 'spirakel'], why: 'Ciri sepunya: organ pernafasannya ialah insang.' },
        { q: 'Buaya, ular dan cicak dikelaskan sebagai…', a: ['reptilia', 'amfibia', 'mamalia'], why: 'Reptilia bersisik kering dan bernafas melalui peparu.' },
        { q: 'Meja kayu, baju kapas dan tayar getah berasal daripada…', a: ['tumbuhan', 'haiwan', 'petroleum'], why: 'Kayu, kapas dan getah ialah bahan daripada tumbuhan.' } ] } },

    { kod: '1.1.9', title: 'Mendefinisi secara operasi', cip: 'Definisi operasi', dunia: 'Bengkel Pelan Biru', key: -3, itemShort: 'label',
      maksud: 'Terangkan sesuatu berdasarkan apa yang DIBUAT dan DIPERHATIKAN dalam penyiasatan.',
      contoh: 'Kadar pernafasan ialah bilangan dada turun naik dalam satu minit.',
      kunci: 'Bukan makna kamus, tetapi apa yang dibuat dan diperhati.',
      dskp: 'Mendefinisi secara operasi dengan memerihalkan satu tafsiran tentang perkara yang dilakukan dan diperhatikan bagi sesuatu situasi mengikut aspek yang ditentukan.',
      goal: 'Kumpul label dan buka 3 pintu gear.',
      itemMsg: 'Label! Setiap label menerangkan apa yang dibuat dan diperhati.', done: 'Halaman Definisi operasi sudah jelas semula!',
      soal: [
        { q: 'Definisi secara operasi menerangkan perkara yang…', a: ['dibuat dan diperhati', 'diteka sahaja', 'dihafal sahaja'], why: 'Ia berdasarkan tindakan dan pemerhatian dalam penyiasatan.' },
        { q: 'Kadar pernafasan ialah bilangan turun naik … dalam satu minit.', a: ['dada', 'tangan', 'kaki'], why: 'Kita memerhati pergerakan dada dan mengira dalam satu minit.' },
        { q: 'Bayang-bayang ialah kawasan gelap pada skrin apabila cahaya…', a: ['dihalang objek', 'melalui kaca', 'dibiaskan air'], why: 'Kita letak objek di hadapan lampu, lalu nampak kawasan gelap.' },
        { q: 'Bahan kalis air ialah bahan yang apabila dititiskan air, ia…', a: ['tidak menyerap', 'menyerap air', 'larut'], why: 'Dibuat: titiskan air. Diperhati: air tidak diserap.' },
        { q: 'Pengalir elektrik ialah bahan yang apabila disambung pada litar, mentol…', a: ['menyala', 'tidak menyala', 'pecah'], why: 'Dibuat: sambung bahan. Diperhati: mentol menyala.' },
        { q: 'Dalam penyiasatan anak benih, "pertumbuhan" ialah pertambahan…', a: ['tinggi pokok', 'bilangan pasu', 'harga benih'], why: 'Tinggi pokok boleh diukur dan diperhatikan setiap hari.' } ],
      ulang: { kod: '1.1.3', nama: 'Mengukur', soal: [
        { q: 'Untuk mengira nafas dalam satu minit, alat yang diperlukan ialah…', a: ['jam randik', 'pembaris', 'silinder penyukat'], why: 'Jam randik mengukur masa dengan tepat.' },
        { q: 'Unit yang sesuai untuk panjang bayang-bayang pensel ialah…', a: ['cm', 'ml', '°C'], why: 'Panjang diukur dalam sentimeter (cm).' },
        { q: 'Sebanyak 20 ml air disiram pada pokok. Alat untuk menyukatnya ialah…', a: ['silinder penyukat', 'termometer', 'penimbang'], why: 'Isi padu cecair disukat dengan silinder penyukat.' } ] } },

    { kod: '1.1.10', title: 'Mengawal pemboleh ubah', cip: 'Pemboleh ubah', dunia: 'Rumah Hijau', key: 5, itemShort: 'tombol',
      maksud: 'Tentukan apa yang DIUBAH, apa yang DIUKUR dan apa yang DISAMAKAN.',
      contoh: 'Ubah isi padu air, ukur tinggi pokok, samakan jenis pokok dan tanah.',
      kunci: 'Dimanipulasi = diubah. Bergerak balas = diukur. Dimalarkan = disamakan.',
      dskp: 'Mengawal pemboleh ubah dengan menentukan pemboleh ubah bergerak balas dan dimalarkan setelah pemboleh ubah dimanipulasi ditentukan dalam sesuatu penyiasatan.',
      goal: 'Kumpul tombol kawalan dan buka 3 pintu kaca.',
      itemMsg: 'Tombol kawalan! Ubah satu sahaja pada satu masa.', done: 'Halaman Pemboleh ubah sudah terkawal semula!',
      soal: [
        { q: 'Aiman mengubah jarak lampu dan mengukur saiz bayang-bayang. Yang DIMANIPULASI ialah…', a: ['jarak lampu', 'saiz bayang-bayang', 'jenis objek'], why: 'Dimanipulasi = perkara yang sengaja diubah.' },
        { q: 'Aiman mengubah jarak lampu dan mengukur saiz bayang-bayang. Yang BERGERAK BALAS ialah…', a: ['saiz bayang-bayang', 'jarak lampu', 'jenis lampu'], why: 'Bergerak balas = perkara yang diukur atau diperhatikan.' },
        { q: 'Aiman mengubah jarak lampu dan mengukur saiz bayang-bayang. Yang DIMALARKAN ialah…', a: ['jenis objek', 'jarak lampu', 'saiz bayang-bayang'], why: 'Dimalarkan = perkara yang dikekalkan sama.' },
        { q: 'Pokok A disiram 10 ml air, pokok B 20 ml dan pokok C 30 ml. Apakah yang diubah?', a: ['isi padu air', 'jenis pokok', 'saiz pasu'], why: 'Isi padu air berbeza bagi setiap pokok.', fig: { jadual: [['Pokok', 'A', 'B', 'C'], ['Air (ml)', '10', '20', '30'], ['Tanah', 'sama', 'sama', 'sama']] } },
        { q: 'Tinggi pokok diukur setiap hari. Tinggi pokok ialah pemboleh ubah…', a: ['bergerak balas', 'dimanipulasi', 'dimalarkan'], why: 'Ia berubah sebagai kesan daripada perkara yang dimanipulasi.' },
        { q: 'Jenis tanah semua pasu dikekalkan sama. Jenis tanah ialah pemboleh ubah…', a: ['dimalarkan', 'dimanipulasi', 'bergerak balas'], why: 'Perkara yang disamakan menjadikan penyiasatan adil.' } ],
      ulang: { kod: '1.1.4', nama: 'Membuat inferens', soal: [
        { q: 'Bayang-bayang sebuah buku sangat gelap. Inferensnya, buku itu…', a: ['legap', 'lutsinar', 'lutcahaya'], why: 'Objek legap menghalang semua cahaya.' },
        { q: 'Gema kedengaran di dalam gua. Inferensnya, bunyi…', a: ['dipantulkan', 'diserap', 'hilang'], why: 'Bunyi terkena dinding gua lalu dipantulkan kembali.' },
        { q: 'Pokok di tepi tingkap tumbuh condong ke luar. Inferensnya, pucuk bergerak balas terhadap…', a: ['cahaya', 'bunyi', 'sentuhan'], why: 'Pucuk tumbuhan tumbuh ke arah cahaya.' } ] } },

    { kod: '1.1.11', title: 'Membuat hipotesis', cip: 'Hipotesis', dunia: 'Gua Bayang-bayang', key: -5, itemShort: 'mentol',
      maksud: 'Buat pernyataan umum yang boleh DIUJI tentang hubungan antara pemboleh ubah.',
      contoh: 'Semakin dekat objek dengan lampu, semakin besar bayang-bayangnya.',
      kunci: 'Guna ayat "Semakin …, semakin …" kemudian uji.',
      dskp: 'Membuat hipotesis dengan membuat pernyataan umum yang boleh diuji tentang hubungan antara pemboleh ubah dalam sesuatu penyiasatan.',
      goal: 'Nyalakan mentol idea dan buka 3 dinding hablur.',
      itemMsg: 'Mentol menyala! Idea yang boleh diuji ialah hipotesis.', done: 'Halaman Hipotesis sudah bercahaya semula!',
      soal: [
        { q: 'Hipotesis ialah pernyataan umum yang boleh…', a: ['diuji', 'dirahsiakan', 'diabaikan'], why: 'Hipotesis mesti boleh diuji melalui penyiasatan.' },
        { q: 'Semakin dekat objek dengan lampu, semakin … bayang-bayangnya.', a: ['besar', 'kecil', 'cerah'], why: 'Objek yang dekat menghalang lebih banyak cahaya.' },
        { q: 'Semakin cergas aktiviti, semakin … kadar pernafasan.', a: ['tinggi', 'rendah', 'perlahan'], why: 'Badan memerlukan lebih banyak oksigen semasa aktiviti cergas.' },
        { q: 'Hipotesis menyatakan hubungan antara…', a: ['pemboleh ubah', 'alat radas', 'murid'], why: 'Ia menghubungkan perkara yang diubah dengan perkara yang diukur.' },
        { q: 'Semakin kuat gendang diketuk, semakin … bunyinya.', a: ['kuat', 'perlahan', 'senyap'], why: 'Ketukan kuat menghasilkan getaran yang lebih besar.' },
        { q: 'Suri mengkaji kesan jarak lampu. Hipotesisnya menghubungkan jarak lampu dengan…', a: ['saiz bayang-bayang', 'warna baju Suri', 'harga lampu'], why: 'Hipotesis menghubungkan perkara yang diubah dengan perkara yang diukur.' } ],
      ulang: { kod: '1.1.5', nama: 'Meramal', soal: [
        { q: 'Pokok disimpan di dalam kotak gelap selama dua minggu. Ramalkan daunnya…', a: ['menjadi kuning', 'lebih hijau', 'berbunga'], why: 'Tanpa cahaya, tumbuhan tidak dapat membuat makanan.' },
        { q: 'Bola dilepaskan dari tangan. Ramalkan bola akan…', a: ['jatuh ke bawah', 'terapung di udara', 'naik ke atas'], why: 'Graviti Bumi menarik objek ke bawah.' },
        { q: 'Sekarang tengah hari. Ramalkan bayang-bayang tiang pada waktu petang.', a: ['lebih panjang', 'lebih pendek', 'hilang terus'], why: 'Apabila Matahari semakin rendah, bayang-bayang semakin panjang.' } ] } },

    { kod: '1.1.12', title: 'Mengeksperimen', cip: 'Eksperimen', dunia: 'Makmal Agung', key: 4, itemShort: 'kelalang',
      maksud: 'Gabungkan semua kemahiran untuk menguji hipotesis, langkah demi langkah.',
      contoh: 'Masalah → hipotesis → pemboleh ubah → uji → data → kesimpulan → laporan.',
      kunci: 'Kumpul data, tafsir data, buat rumusan, tulis laporan.',
      dskp: 'Mengeksperimen dengan menggunakan kemahiran proses sains asas bagi mengumpul dan mentafsir data serta membuat rumusan untuk membuktikan hipotesis dan membuat laporan.',
      goal: 'Kumpul kelalang dan buka 3 pintu tiub kaca!',
      itemMsg: 'Kelalang! Pakai cermin mata keselamatan semasa eksperimen.', done: 'Halaman terakhir lengkap. Buku log hidup semula!',
      soal: [
        { q: 'Sebelum membuat hipotesis, kita perlu mengenal pasti…', a: ['masalah', 'kesimpulan', 'laporan'], why: 'Eksperimen bermula dengan masalah atau soalan yang hendak dikaji.' },
        { q: 'Selepas mengumpul data, langkah seterusnya ialah…', a: ['mentafsir data', 'membuat hipotesis', 'memilih radas'], why: 'Data ditafsir dahulu sebelum membuat kesimpulan.' },
        { q: 'Rumusan dibuat untuk membuktikan…', a: ['hipotesis', 'nama radas', 'tajuk buku'], why: 'Kita semak sama ada data menyokong hipotesis atau tidak.' },
        { q: 'Dalam eksperimen yang adil, berapakah pemboleh ubah yang dimanipulasi pada satu masa?', a: ['satu', 'tiga', 'semua'], why: 'Jika banyak yang diubah, kita tidak tahu punca perubahan.' },
        { q: 'Langkah terakhir eksperimen ialah menulis…', a: ['laporan', 'resipi', 'hipotesis'], why: 'Laporan membolehkan orang lain membaca dan mengulang eksperimen.' },
        { q: 'Eksperimen diulang beberapa kali supaya data lebih…', a: ['boleh dipercayai', 'berwarna', 'panjang'], why: 'Keputusan yang sama berulang kali lebih meyakinkan.' } ],
      ulang: { kod: '1.1.6', nama: 'Berkomunikasi', soal: [
        { q: 'Laluan udara: hidung → trakea → peparu. Bentuk yang sesuai ialah…', a: ['carta alir', 'carta palang', 'piramid'], why: 'Carta alir menunjukkan urutan laluan udara.' },
        { q: 'Untuk membandingkan persamaan dan perbezaan mamalia dan reptilia, guna…', a: ['peta buih berganda', 'carta alir', 'peta dunia'], why: 'Peta buih berganda menunjukkan persamaan dan perbezaan.' },
        { q: 'Tinggi pokok bagi 5 hari sesuai direkod dalam…', a: ['jadual', 'lagu', 'peta dunia'], why: 'Jadual menyusun hari dan tinggi pokok dengan kemas.' } ] } }
  ]
};
