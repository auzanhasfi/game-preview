# Makmal Sains 3D

Enam belas topik Sains interaktif (Bahasa Melayu), statik, tanpa proses bina. three.js r170 di `_kit/`.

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

Ilham topik: iamtechartist.com/demos. Semua kod, model, teks dan bunyi di sini dibuat sendiri; tiada fail, teks atau lagu dari laman itu digunakan.
