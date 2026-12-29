# Makmal Sains 3D

49 topik interaktif (Bahasa Melayu): Sains, Fizik, Matematik, RBT dan Komputer, statik, tanpa proses bina. three.js r170 di `_kit/`.

- `_kit/kit.js` : pentas 3D, kamera yang muat di semua skrin, sentuhan, bunyi sintesis, soalan, bintang, kemajuan.
- `<topik>/game.js` : dunia 3D, mod `teroka` (tanpa menang atau kalah) dan `tahap` (pelajaran + satu soalan).
- `index.html` : halaman koleksi. Tambah topik = tambah satu baris di `halaman.js` + folder + `sampul.jpg` 800x500.
- Ujian: `__game.auto()` menyelesaikan pelajaran semasa melalui peraturan sebenar.

| Topik | DSKP | Idea asal daripada demo |
|---|---|---|
| Taman Cahaya | T4 5.1, 5.2, 5.3 | Light and Optics |
| Litar Lampu | T5 5.2 | Famous Circuits |
| Tarik Nafas | T4 2.1 | Breathing and Respiration |
| Penghantar Oksigen | T5 2.2 | Heart and Blood |
| Brek Untuk Kancil | T6 6.2, 7.1 | Physics of Driving, Forces and Motion |
| Gema Kelawar | T4 6.1 | Waves and Sound |
| Rantai Tenaga | T4 7.1 | Every Joule |
| Hayat Bintang | F2 11.1 | The Life of a Star |

## Buku Sains Tinta (8 topik, gaya Kertas & Tinta)

Enjin kedua: `_kit/buku.js` + `buku.css` (garis dakwat dikira daripada bentuk 3D, enam susun atur). Setiap topik hanya `index.html` + `bab.js`.
Ujian: `__buku.auto()` menyelesaikan langkah semasa melalui peraturan sebenar; `__buku.buka(pelajaran, langkah)` untuk melompat.

| Topik | DSKP | Susun atur | Idea asal daripada demo |
|---|---|---|---|
| Bagaimana Pokok Minum | T4 4.2, F3 3.4 | halaman | How Plants Drink |
| Haiwan Bertahan Hidup | T5 3.1 | atlas | Evolution |
| Rangka dan Otot | T5 2.1 | buku | The 13 Muscles |
| Saraf | T6 2.2, F3 1.1 | buku | Nervous System |
| Daya dan Gerakan | T6 6.1, 6.2, F2 8.1 | lembar | Forces and Motion |
| Cas Elektrik | F2 7.1 | kaca | Electric Charge |
| Elektromagnet | F2 7.3 | buku (biru tua) | Moving Charges and Magnetism |
| Penjana Elektrik | F3 6.1, 6.2 | carta | Induction Motor |

## 30 topik tambahan (satu bagi setiap demo yang belum ada)

`_kit/alat.js` : papan graf, tulisan 3D, gear, spring, tokoh, kereta, zarah, skrin kanvas. `_kit/robot.js` : robot timah.

| Topik | DSKP | Susun atur | Idea asal daripada demo |
|---|---|---|---|
| Bagaimana Kapal Terbang Terbang | Fizik T5 1.2, 2.6 | buku | How Planes Fly |
| Enjin Jet | Fizik T4 2.6, 4.4 | carta | How a Turbojet Works |
| Di Dalam Pesawat Penumpang | Fizik T5 2.2, 2.4, 2.6 | carta | How an Airliner Works |
| Bagaimana Kereta Bergerak | Sains T4M 4.5, 11.2 | kaca | How Cars Move |
| Dua Jantung Kereta | Fizik T5 3.4, 4.1 | kaca | Two Hearts |
| Kereta Lumba | Fizik T5 2.6 | kaca | F1 2026 |
| Tiga Hukum Newton | Fizik T4 2.4, 2.5, 2.6 | kaca | Newton's Laws of Motion |
| Robot Lari Dari Kilang | Sains T5 10.1, T2M 8.2 | kaca | Off the Line |
| Bagaimana Robot Bekerja | RBT T6 6.5 | kaca | How Robots Work |
| Kapal Nuklear ke Marikh | Sains T4M 12.2 | carta | A Nuclear Ship to Mars |
| Keajaiban Putaran | Sains T2M 8.2 | buku | Rotational Motion |
| Naga Pemadam Api | Sains T4M 1.3 | kaca | Firefighting Dragon |
| Perarakan Mainan Kunci | Sains T3M 7.2, 7.3 | lembar | Wind-Up Parade |
| Kecerunan dan Luas | Matematik Tambahan T5 2.1, 3.3 | kaca | Calculus: Slopes and Areas |
| Matriks Meregang Getah | Matematik T5 2.2, 5.2 | kaca | Eigenvalues and Eigenvectors |
| Roda Ferris dan Sinus | Matematik T5 6.1, 6.2 | halaman | Trigonometric Functions |
| Apabila Kita Bertanya AI | Sains T6 13.1 | halaman | What Happens When You Ask an AI |
| Bagaimana Komputer Berfikir | Asas Sains Komputer T2 1.1, 2.1 | kaca | How Computers Work |
| Melihat ke Dalam Badan | Sains T3M 8.3, 8.4; T2M 10.3 | halaman | Medical Imaging |
| Kod DNA | Sains T4M 5.2, 5.3; Biologi T4 4.5 | atlas | DNA and the Genetic Code |
| Dinosaur ke Burung | Sains T2M 1.2 | buku | Dinosaurs to Birds |
| Nafas Tenang | Sains T4M 7.3 | kaca | Deep Breathing |
| Lubang Hitam | Fizik T4 3.1; Sains T2M 11.1 | kaca | The Science of Black Holes |
| Jangan Bersin, Gajah! | Sains T6 3.1 | buku | Hold It In, Achoo! |
| Koyak Tiket | Matematik T6 8.2, T2M 13.1, 13.2 | kaca | Trick or Tear |
| Jejak Penari | Sains T4M 11.1, 11.2 | kaca | Worldline Dancer |
| Trem di Laut | Fizik T4 5.1; Sains T2M 8.2 | kaca | The Sea Line |
| Ladang Kilat | Sains T2M 7.1, 10.1 | kaca | Lightning Farm |
| Sihir Tiga Jirim | Sains T5 8.1, 8.2 | kaca | Spell VFX Pack |
| Tingkap Kaca Warna | Matematik T2 11.2, 11.3, 11.4, 11.6 | kaca | Stained Glass |
| Lukisan Rata Nampak Dalam | PSV T6: unsur seni ruang, bentuk dan ton | kaca | How Can a Flat Painting Look Deep? |

Kod DSKP diambil daripada ringkasan standard yang ada, belum disemak baris demi baris dengan PDF rasmi. Bahagian yang melebihi DSKP ditanda "Pengayaan" di skrin.

## Mesin 3D (28 Dis 2026)

Semua 47 topik dibina semula dengan bahan nyata: pantulan studio, logam, cat berkilat, kaca, kulit, kayu dan batu.

- `buku.js` : enjin buku dan panggung penuh. Bahan `cat`, `cat2`, `logam`, `kaca`, `pendar`; cahaya mekar; garis tinta hanya untuk topik bertinta.
- `kit.js` : enjin permainan bertahap (8 topik asal). Pantulan studio yang sama.
- `alat.js` tokoh, pokok, gugus instansi. `model.js` tayar, api, bilah. `kenderaan.js` kereta dan pesawat. `badan.js` badan, peparu, jantung, rusuk. `angkasa.js` bumi, matahari, lubang hitam. `benda.js` organ, lori, brek cakera, gua, alat tenaga, nebula. `robot.js` robot timah. `pentas.js` meja, pulau, galeri. `tekstur.js` tekstur dilukis dalam kanvas.

Kecuali Tulang dan Otot serta Tangan Robot (lihat bawah), tiada fail model atau gambar luar. Semua bentuk dan tekstur dikira dalam pelayar.

Ilham topik: iamtechartist.com/demos. Semua kod, model, teks dan bunyi di sini dibuat sendiri; tiada fail, teks atau lagu dari laman itu digunakan.

## Tulang dan Otot

Enjin sendiri di `tulang-dan-otot/`: 12 pelajaran, 40 soalan, dua aras (sekolah dan universiti). `enjin.js` pentas ukiran, `pelajaran.js` isi, `soalan.js` latihan.

- Model: `model/rangka.bin.gz` diterbitkan daripada BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0. Dipermudah dan diberi sendi dengan `alat/bina_model.py`. Kredit di skrin mesti kekal.
- DSKP: Sains Tahun 5 2.1, Sains Tingkatan 4 Bab 6, Biologi Tingkatan 4 Bab 14. Kod setakat bab, belum disemak dengan PDF rasmi. Selebihnya ditanda "Pengayaan".
- Universiti: UM MBBS MIA1001, UM Sains Sukan VIB1103, UiTM SPS213 dan SPS260 (UiTM daripada ringkasan carian sahaja).
- Ujian: `__to.buka(pelajaran, langkah)` kemudian `__to.auto()`.

## Tangan Robot ORCA

Enjin sendiri di `tangan-robot/`: 12 pelajaran, 26 langkah, 30 soalan, dua aras (sekolah dan universiti). `enjin.js` pentas dan kinematik, `alat3d.js` benda bantu, `graf.js` graf, `pelajaran.js` isi, `soalan.js` latihan.

- Model: `model/tangan.bin.gz` diterbitkan daripada ORCA Hand oleh ORCA Dexterity, Inc.: reka bentuk perkakasan CC BY 4.0, `orcahand_description` MIT. Dipermudah dengan `alat/bina_model.py`. Kredit di skrin dan `lesen.html` mesti kekal.
- KSSM: RBT Tingkatan 2 (Reka Bentuk Mekanikal, Elektronik) dan RBT Tingkatan 3 (Reka Bentuk Mekatronik), disemak dengan kandungan buku teks, belum dengan DSKP rasmi. Selebihnya ditanda "Pengayaan".
- Universiti: USM EEM343 Robotics, daripada ringkasan carian sahaja. Topik yang tiada dalam ringkasan itu ditanda "Topik umum kursus robotik".
- Nombor motor, geseran, penderia dan beban dalam simulasi ialah nilai contoh.
- Ujian: `__tr.buka(pelajaran, langkah)` kemudian `__tr.auto()`.
