# game-preview

Preview game & app yang bisa dimainkan, dipisah dari situs Prompt Generator (repo `auzanhasfi/prompt-generator`).
Situs statik tanpa build: deploy ke Netlify dari repo ini (publish = `.`).

- Isi = salinan folder `contoh/` dari prompt-generator, ditaruh di akar: `/<id-game>/`, `/kertas-tinta/games/<id>/`, `/app/<id>/`, `/arena-clawd/`.
- Kit bersama: `_kit/` (edu.js/css) dan `kertas-tinta/kit/`.
- Halaman depan = daftar 56 game & app (cari + tab kategori), sampul di `sampul/`. Cara jana ulang: `_build/BACA.txt`.
- Link balik ke generator sengaja dihapus; situs ini `noindex`.
- Prompt Generator mengarahkan semua link "Main"/"Buka" dan URL lama `/contoh/*` ke https://preview.edugamelabs.com
  (`PREVIEW_BASE` di `js/preview.js` + redirect di `netlify.toml` repo prompt-generator). Ganti keduanya bila domain berubah.

## Bengkel Robot (29 Dis 2026)

`bengkel-robot/`: 5 permainan 3D, 30 tahap (RBT Tingkatan 2 dan 3 hingga universiti), satu bagi setiap peringkat Build, Boot, See, Move, Learn.

- `_kit/kit.js` pentas, panel, bintang, soalan. `<permainan>/logik.js` pengiraan tulen (boleh diuji dengan Node), `<permainan>/main.js` dunia 3D. three.js dari `sains/_kit/`.
- Pengiraan sebenar: nisbah gear dan tork, analisis nod litar, HSV + komponen bersambung pada imej kamera, kinematik songsang dan RRT, pembelajaran-Q.
- Ujian: `?tahap=N`, kemudian `__b.auto()` di konsol menyelesaikan tahap melalui peraturan sebenar.
- Kurikulum: kod Tingkatan 2 daripada RPT 2024/2025 guru, Tingkatan 3 daripada kandungan buku teks. Belum disemak dengan PDF DSKP rasmi. Kursus universiti daripada ringkasan awam sahaja.
- Diilhamkan oleh 20 repo robotik sumber terbuka (disenaraikan di halaman depan); tiada kod atau aset daripadanya digunakan.

## Ilmu di Balik Dinding (29 Des 2026)

`ilmu-rumah/`: 8 pelajaran, 32 halaman tentang air, listrik, gas, pemanas, radiator, isi dinding, saluran buang, dan alarm asap dalam satu rumah terbelah. Bahasa Indonesia, dengan pilihan Indonesia/Malaysia di halaman "Temukan" dan daftar kata.

- `inti.js` kerangka (gulungan, panggung, navigasi, lembar cetak), `gambar.js` pustaka gambar SVG dan jalur pipa, `p1.js` sampai `p8.js` isi pelajaran, `gas.js` simulasi sebaran gas dan asap, `suara.js` bunyi sintetis.
- Rumah dirender di Blender: satu gambar siang, satu gambar malam, dan empat lapisan cahaya untuk jalur listrik (digabung dengan `mix-blend-mode: screen`).
- Tautan langsung: `#pelajaran-3-halaman-2`. Uji: `__k.uji` di konsol.
- Alur dan cara belajarnya diilhami "The Science Inside Your Home" karya Techartist (kredit di halaman depan). Gambar, teks, bunyi, dan kode dibuat sendiri; tidak ada aset atau kode yang diambil dari sana.
