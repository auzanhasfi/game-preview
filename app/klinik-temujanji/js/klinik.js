/* TUKAR DI SINI SAHAJA. Semua nama, alamat dan jadual di bawah ialah contoh. */
const KLINIK = {
  nama: 'Klinik Anda',
  whatsapp: '',                       // contoh '60123456789'. Kosong = pengguna pilih kenalan sendiri
  telefon: '03-0000 0000',
  alamat: 'No. 1, Jalan Contoh, 40000 Shah Alam, Selangor',
  hariKeHadapan: 45,                  // berapa hari ke hadapan boleh ditempah
  selangMinit: 30,                    // jarak antara slot
  rehat: ['13:00', '14:00'],
  /* Ahad hingga Sabtu. null = tutup */
  waktu: [null, ['09:00', '21:00'], ['09:00', '21:00'], ['09:00', '21:00'], ['09:00', '21:00'], ['09:00', '21:00'], ['09:00', '17:00']],
  kategori: { keluarga: 'Keluarga', ibuanak: 'Ibu & anak', rawatan: 'Rawatan' },
  perkhidmatan: [
    { id: 'am', kat: 'keluarga', nama: 'Pemeriksaan am', minit: 30, ikon: 'nadi', ringkas: 'Demam, batuk, selesema dan sakit badan.', buat: ['Semak suhu, tekanan darah dan nadi', 'Pemeriksaan oleh doktor', 'Nasihat dan ubat jika perlu'], bawa: ['Kad pengenalan', 'Senarai ubat yang sedang diambil'] },
    { id: 'saringan', kat: 'keluarga', nama: 'Saringan kesihatan', minit: 45, ikon: 'perisai', ringkas: 'Tekanan darah, gula, kolesterol dan BMI.', buat: ['Ukur berat, tinggi dan tekanan darah', 'Ambil sampel darah', 'Penerangan keputusan oleh doktor'], bawa: ['Kad pengenalan', 'Keputusan ujian lama jika ada', 'Tanya klinik sama ada perlu berpuasa'] },
    { id: 'kronik', kat: 'keluarga', nama: 'Darah tinggi & diabetes', minit: 30, ikon: 'titis', ringkas: 'Pemantauan berkala dan semakan ubat.', buat: ['Bacaan tekanan darah atau gula', 'Semak kesan dan dos ubat', 'Rancang lawatan seterusnya'], bawa: ['Semua ubat semasa', 'Buku rekod bacaan di rumah'] },
    { id: 'hamil', kat: 'ibuanak', nama: 'Pemeriksaan kehamilan', minit: 45, ikon: 'hati', ringkas: 'Pemeriksaan berkala untuk ibu mengandung.', buat: ['Semak tekanan darah dan berat ibu', 'Periksa perkembangan kandungan', 'Ruang untuk bertanya soalan'], bawa: ['Buku rekod kehamilan', 'Laporan imbasan terdahulu'] },
    { id: 'anak', kat: 'ibuanak', nama: 'Bayi & kanak-kanak', minit: 30, ikon: 'bayi', ringkas: 'Demam, tumbesaran dan masalah kulit anak.', buat: ['Ukur berat, tinggi dan suhu', 'Pemeriksaan oleh doktor', 'Panduan penjagaan di rumah'], bawa: ['Buku rekod kesihatan anak', 'Lampin dan baju ganti'] },
    { id: 'imun', kat: 'ibuanak', nama: 'Imunisasi', minit: 30, ikon: 'suntik', ringkas: 'Suntikan mengikut jadual umur anak.', buat: ['Semak rekod suntikan', 'Pastikan anak sihat untuk disuntik', 'Pemerhatian ringkas selepas suntikan'], bawa: ['Buku rekod kesihatan anak', 'Maklumat alahan jika ada'] },
    { id: 'luka', kat: 'rawatan', nama: 'Rawatan luka', minit: 30, ikon: 'plaster', ringkas: 'Cuci luka, tukar balutan dan buka jahitan.', buat: ['Nilai keadaan luka', 'Cuci dan balut semula', 'Ajar cara jaga luka di rumah'], bawa: ['Surat rujukan jika ada', 'Maklumat alahan ubat atau plaster'] },
    { id: 'susulan', kat: 'rawatan', nama: 'Rawatan susulan', minit: 30, ikon: 'ulang', ringkas: 'Lawatan semula selepas rawatan terdahulu.', buat: ['Semak perkembangan', 'Bincang keputusan ujian', 'Laraskan rawatan jika perlu'], bawa: ['Kad temujanji terdahulu', 'Baki ubat'] }
  ],
  /* hari: 0 = Ahad ... 6 = Sabtu */
  doktor: [
    { id: 'd1', nama: 'Dr. Aisyah (contoh)', bidang: 'Perubatan keluarga', hari: [1, 2, 3, 4], bahasa: 'Melayu, Inggeris', rupa: 'tudung', servis: ['am', 'saringan', 'kronik', 'hamil', 'luka', 'susulan'] },
    { id: 'd2', nama: 'Dr. Mei Ling (contoh)', bidang: 'Kesihatan kanak-kanak', hari: [1, 3, 5, 6], bahasa: 'Melayu, Inggeris, Mandarin', rupa: 'panjang', servis: ['am', 'anak', 'imun', 'susulan'] },
    { id: 'd3', nama: 'Dr. Arvind (contoh)', bidang: 'Perubatan am & luka', hari: [2, 4, 5, 6], bahasa: 'Melayu, Inggeris, Tamil', rupa: 'pendek', servis: ['am', 'saringan', 'kronik', 'luka', 'susulan'] }
  ],
  soalan: [
    ['Adakah tempahan terus disahkan?', 'Belum. Hantar butiran melalui WhatsApp pada langkah terakhir. Temujanji sah selepas klinik membalas.'],
    ['Boleh saya datang tanpa tempahan?', 'Boleh. Pesakit yang mempunyai temujanji akan didahulukan mengikut masa yang ditempah.'],
    ['Bagaimana jika saya lewat?', 'Maklumkan kepada klinik secepat mungkin. Masa anda mungkin perlu ditukar supaya pesakit lain tidak terjejas.'],
    ['Bolehkah saya menempah untuk ahli keluarga?', 'Boleh. Isi nama pesakit yang akan datang dan gunakan nombor telefon anda.'],
    ['Bagaimana mahu tukar atau batalkan temujanji?', 'Buka “Tempahan saya” dalam peranti yang sama, kemudian pilih Tukar masa atau Batalkan.']
  ]
};
