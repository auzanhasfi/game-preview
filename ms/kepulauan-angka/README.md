# Kepulauan Angka

Rumi, kelinci penjelajah, harus menyalakan kembali mercusuar di ujung tiga pulau terapung. Game 3D untuk browser, dengan soal matematika berbahasa Indonesia untuk anak SD.

## Riset dan keputusan desain

| Referensi | Pengamatan | Penerapan |
| --- | --- | --- |
| [Petualangan Fotosintesis](https://preview.edugamelabs.com/kertas-tinta/games/petualangan-fotosintesis/) | Bab-bab mengikat kegiatan belajar dengan perjalanan tokoh. Soal hadir sebagai bagian dari rintangan yang dialami tokoh. | Tiga pulau dengan masalah yang menyatu dengan cerita, seperti membagi persediaan cahaya ke lentera dan menghitung benih untuk jembatan. |
| [Super Mario 3D World](https://www.nintendo.com/jp/switch/auzpa/3dworld/index.html) dan [analisis level Game Maker’s Toolkit](https://www.youtube.com/watch?v=dBmIkEvEBtA) | Jalur menuju tujuan mudah dibaca. Sebuah mekanik dikenalkan, diulang, divariasikan, lalu dipakai untuk menuntaskan level. | Jalur kristal mengarahkan pemain menuju celah pertama. Pijakan berikutnya lebih sempit. Pulau selanjutnya memperkenalkan pijakan yang bergeser menyamping, lalu menggabungkan perubahan tinggi, arah, dan hitungan bertahap. |
| [Super Mario Odyssey](https://www.nintendo.com/US/store/products/super-mario-odyssey-switch/) | Barang koleksi memberi umpan balik selama eksplorasi, dan penanda visual memberi pemain tujuan di kejauhan. | Kristal menandai arah lompatan dan memberi respons audio-visual. Pemain melihat gerbang dan mercusuar dari jalur. Kristal koleksi bersifat opsional, sedangkan enam jawaban merupakan syarat untuk menang. |

Karakter Rumi, pulau, gerbang, dan model 3D dibuat untuk game ini.

## Alur belajar

- **Kebun Awan** memperkenalkan penjumlahan dan pengurangan. Petunjuk memakai kelompok titik untuk memperlihatkan apa yang ditambah atau diambil.
- **Lembah Prisma** memperkenalkan perkalian sebagai kelompok berulang dan pembagian sebagai pembagian rata.
- **Mercusuar Senja** menggabungkan operasi dalam dua soal cerita. Pemain bisa melihat petunjuk dan mencoba lagi tanpa batas waktu.
- Gerbang menghentikan gerak dan mengunci jalur sampai jawaban angka benar. Setelah jawaban benar, pemain melihat jembatan terbentuk dan mendengar efek suara. Tiap pemain memulai dari pulau pertama atau dari titik simpan pada perangkat tersebut.
- Kontrol desktop memakai WASD atau panah, Spasi untuk lompat, dan Esc untuk jeda. Tombol sentuh menyediakan gerak empat arah dan lompatan. Setiap jatuh mengembalikan Rumi ke awal pulau atau gerbang terakhir yang sudah diselesaikan.

## Menjalankan

Folder ini statik dan tidak memerlukan proses build. Sajikan lewat server HTTP, misalnya dengan menjalankan `python3 -m http.server 8000` di folder induk dan membuka `/kepulauan-angka/`. Browser perlu dukungan WebGL 2.

Game menyertakan Three.js r170 (MIT), Baloo 2 (SIL Open Font License), dan delapan efek suara dari bank audio proyek promosi Clawd Fotosintesis. Efek yang dipakai adalah pop, koin, lonceng, siap, sapuan udara, jatuh, kilau, dan akhir.
