{
  const M = [
    ['Pecahan', 'Dua puluh soal menyamakan penyebut di buku tulis.', 'Dapur pizza: potong sesuai pesanan. Penyebutnya salah, pelanggan minta ditukar.'],
    ['Fotosintesis', 'Menyalin bagan daun dari papan tulis.', 'Masuk ke dalam daun, kumpulkan air dan cahaya, lalu buka gerbang dengan jawaban benar.'],
    ['Kosakata Inggris', 'Menghafal 15 kata untuk ulangan besok.', 'Lorong kata: pilih arti yang tepat sebelum pintunya menutup.'],
    ['Sejarah', 'Membaca tiga halaman, lalu menjawab uraian.', 'Jelajah waktu: setiap tahun yang diurutkan benar membuka kota berikutnya.'],
    ['Ejaan', 'Membetulkan kalimat satu per satu.', 'Detektif naskah: temukan huruf kapital yang hilang sebelum koran dicetak.'],
  ];
  const tab = document.getElementById('tab');
  const pilih = (i) => { document.getElementById('hA').textContent = M[i][1]; document.getElementById('hB').textContent = M[i][2]; [...tab.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i)); };
  M.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = m[0]; b.onclick = () => pilih(i); tab.append(b); });
  pilih(0);
}
