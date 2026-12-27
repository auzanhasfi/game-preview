{
  const K = '../aset4/klip/', $ = (i) => document.getElementById(i);
  // [file, nama, kelompok, keterangan, contoh ganti topik]
  const G = [
    ['turbo', 'Turbo Clawd', 'Matematika', 'Balapan. Jawab perkalian di gerbang supaya mobilnya ngebut.', ['Pembagian kelas 4', 'Ibu kota provinsi', 'Lawan kata']],
    ['rectify', 'Rectify', 'Matematika', 'Serang benteng. Setiap jawaban benar memanggil petir.', ['Pecahan senilai', 'Organ tubuh manusia', 'Sinonim']],
    ['arena-clawd-pro', 'Arena Clawd Pro', 'Matematika', 'Pilih pahlawan, jaga lorong, jawab soal untuk menambah kekuatan.', ['Bilangan bulat', 'Rantai makanan', 'Kosakata hewan']],
    ['lari-clawd', 'Lari Clawd', 'Matematika', 'Berlari dan geser ke jalur jawaban yang benar.', ['Penjumlahan kelas 1', 'Satuan waktu', 'Benar atau salah PPKn']],
    ['mahkota', 'Mahkota Clawd', 'Matematika', 'Susun pasukan. Eliksirnya diisi dengan menjawab soal.', ['KPK dan FPB', 'Tokoh sejarah', 'Imbuhan']],
    ['zombi-kebun', 'Clawd vs Zombi', 'Matematika', 'Tanam penjaga kebun dari jawaban yang tepat.', ['Bagian tumbuhan', 'Perkalian 6 sampai 9', 'Ejaan']],
    ['dunia', 'Dunia Clawd', 'Petualangan', 'Lompati rintangan sampai ke tahap berikutnya.', ['Tata surya', 'Bangun ruang', 'Keragaman budaya']],
    ['potong-tali-clawd', 'Potong Tali', 'Petualangan', 'Teka-teki memotong tali pada saat yang tepat.', ['Gaya dan gerak', 'Urutan bilangan', 'Sebab akibat']],
    ['cakap-v5', 'Cakap', 'Bahasa', 'App belajar bahasa Inggris, sepuluh menit sehari.', ['Bahasa Arab dasar', 'Bahasa Jawa', 'Kosakata kelas 1']],
    ['cakap-v4', 'Cakap, versi jenjang', 'Bahasa', 'Murid memilih tingkatnya sendiri sebelum mulai.', ['Membaca pemahaman', 'Percakapan sehari-hari', 'Persiapan ujian']],
    ['grammo', 'Grammo', 'Bahasa', 'Rumus tata bahasa Inggris dengan contoh kalimat.', ['Struktur kalimat SPOK', 'Kata baku', 'Past tense']],
    ['kido-koda', 'KIDO', 'Bahasa', 'App latihan harian dengan papan kemajuan.', ['Mengenal huruf', 'Hafalan harian', 'Jurnal membaca']],
  ];
  const klip = (g) => `<video data-src="${K}${g[0]}.mp4" poster="${K}${g[0]}.jpg" muted loop playsinline preload="none"></video>`;
  const foto = [0, 6, 1, 8, 2, 4, 7, 3].map((i) => `<img src="${K}${G[i][0]}.jpg" alt="">`).join('');
  $('dinding').innerHTML = `<div>${foto}</div><div>${foto}</div>`;

  const kel = ['Semua', 'Matematika', 'Bahasa', 'Petualangan'];
  const saring = (k) => {
    $('petak').innerHTML = G.map((g, i) => (k === 'Semua' || g[2] === k ? `<button type="button" data-i="${i}">${klip(g)}<b>${g[1]}</b><small>${g[3]}</small></button>` : '')).join('');
    [...$('saring').children].forEach((b) => b.setAttribute('aria-pressed', b.textContent === k)); pantauKlip($('petak'));
  };
  $('saring').innerHTML = kel.map((k) => `<button type="button">${k}</button>`).join('');
  $('saring').onclick = (e) => { const b = e.target.closest('button'); if (b) saring(b.textContent); };
  saring('Semua');

  const d = $('kotak');
  $('petak').onclick = (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return; const g = G[b.dataset.i];
    $('kv').src = K + g[0] + '.mp4'; $('kv').play().catch(() => {});
    $('kj').textContent = g[1]; $('ki').textContent = g[3]; $('kg').innerHTML = g[4].map((t) => `<li>${t}</li>`).join(''); d.showModal();
  };
  const tutup = () => { $('kv').pause(); d.close(); };
  $('tutup').onclick = tutup; d.onclick = (e) => { if (e.target === d) tutup(); };
  $('kb').onclick = () => { tutup(); META.addToCart(); $('bayar').scrollIntoView({ behavior: 'smooth' }); };

  const R = [
    ['Gaya', ['Balapan mobil', 'Serang benteng', 'Lari tanpa henti', 'Teka-teki detektif', 'Jelajah pulau', 'Kelola warung']],
    ['Materi', ['pecahan', 'perkalian', 'fotosintesis', 'daur air', 'kosakata Inggris', 'sejarah kemerdekaan', 'tanda baca', 'peta Indonesia']],
    ['Kelas', ['kelas 1', 'kelas 2', 'kelas 3', 'kelas 4', 'kelas 5', 'kelas 6']],
  ];
  const p = [0, 0, 3], sudah = new Set();
  $('jumlah').textContent = R.reduce((a, r) => a * r[1].length, 1);
  $('roda').innerHTML = R.map((r, i) => `<div><button type="button" data-r="${i}" data-g="-1" aria-label="${r[0]} sebelumnya">‹</button><output></output><button type="button" data-r="${i}" data-g="1" aria-label="${r[0]} berikutnya">›</button></div>`).join('');
  const isi = () => {
    const t = R.map((r, i) => r[1][p[i]]);
    $('roda').querySelectorAll('output').forEach((o, i) => (o.textContent = t[i][0].toUpperCase() + t[i].slice(1)));
    $('ide').textContent = `“${t[0]} tentang ${t[1]}, untuk ${t[2]} SD”`; sudah.add(p.join()); $('lihat').textContent = sudah.size;
  };
  $('roda').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.r, n = R[i][1].length; p[i] = (p[i] + +b.dataset.g + n) % n; isi(); };
  $('acak').onclick = () => { const lama = p.join(); do R.forEach((r, i) => (p[i] = Math.floor(Math.random() * r[1].length))); while (p.join() === lama); isi(); };
  isi();
}
