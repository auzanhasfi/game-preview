/* Pembuat soal matematika SD (bahasa Indonesia). Soal dibuat acak tiap kali, jadi tidak pernah habis.
   Setiap soal: { teks, jawab, pilihan[4], jelas } — `jelas` = penjelasan singkat bila jawaban salah. */
var Soal = (function () {
  function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function acak(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ambil(a) { return a[Math.floor(Math.random() * a.length)]; }

  // 4 pilihan: jawaban + "perangkap" (kesalahan umum) + angka dekat jawaban
  function pilihan(j, perangkap) {
    var s = [j];
    function tambah(c) { if (c >= 0 && s.indexOf(c) < 0 && s.length < 4) s.push(c); }
    (perangkap || []).forEach(tambah);
    acak([1, -1, 2, -2, 10, -10, 3, -3, 5]).forEach(function (d) { tambah(j + d); });
    while (s.length < 4) tambah(j + r(4, 15));
    return acak(s);
  }

  var KELAS = {
    // Kelas 1–2: tambah & kurang sampai 20
    1: [
      function () { var a = r(2, 10), b = r(1, 10); return { teks: a + ' + ' + b, jawab: a + b, jelas: a + ' + ' + b + ' = ' + (a + b) + '. Kira ke depan ' + b + ' langkah dari ' + a + '.' }; },
      function () { var a = r(6, 20), b = r(1, a - 2); return { teks: a + ' − ' + b, jawab: a - b, p: [a + b], jelas: a + ' − ' + b + ' = ' + (a - b) + '. Kira ke belakang ' + b + ' langkah dari ' + a + '.' }; },
      function () { var a = r(1, 9), c = r(a + 2, 18), b = c - a; return { teks: a + ' + ? = ' + c, jawab: b, p: [c + a], jelas: 'Nombor yang dicari: ' + c + ' − ' + a + ' = ' + b + '.' }; }
    ],
    // Kelas 3–4: perkalian, pembagian, tambah-kurang sampai 100
    2: [
      function () { var a = r(2, 10), b = r(2, 10); return { teks: a + ' × ' + b, jawab: a * b, p: [a + b, a * (b + 1)], jelas: a + ' × ' + b + ' = ' + (a * b) + ' (' + a + ' ditambah ' + b + ' kali).' }; },
      function () { var b = r(2, 10), j = r(2, 10), a = b * j; return { teks: a + ' ÷ ' + b, jawab: j, p: [a - b], jelas: a + ' ÷ ' + b + ' = ' + j + ', kerana ' + j + ' × ' + b + ' = ' + a + '.' }; },
      function () { var a = r(15, 60), b = r(11, 39); return { teks: a + ' + ' + b, jawab: a + b, jelas: 'Puluh dahulu, kemudian sa: ' + a + ' + ' + b + ' = ' + (a + b) + '.' }; },
      function () { var a = r(40, 99), b = r(11, a - 10); return { teks: a + ' − ' + b, jawab: a - b, jelas: a + ' − ' + b + ' = ' + (a - b) + '.' }; }
    ],
    // Kelas 5–6: hitung campuran, kuadrat, persen, pecahan
    3: [
      function () { var a = r(2, 20), b = r(2, 9), c = r(2, 9); return { teks: a + ' + ' + b + ' × ' + c, jawab: a + b * c, p: [(a + b) * c], jelas: 'Darab dahulu: ' + b + ' × ' + c + ' = ' + (b * c) + ', kemudian ' + a + ' + ' + (b * c) + ' = ' + (a + b * c) + '.' }; },
      function () { var a = r(2, 9), b = r(2, 9), c = r(2, 6); return { teks: '(' + a + ' + ' + b + ') × ' + c, jawab: (a + b) * c, p: [a + b * c], jelas: 'Kurungan dahulu: ' + a + ' + ' + b + ' = ' + (a + b) + ', kemudian × ' + c + ' = ' + ((a + b) * c) + '.' }; },
      function () { var n = r(4, 15); return { teks: n + '²', jawab: n * n, p: [n * 2], jelas: n + '² = ' + n + ' × ' + n + ' = ' + (n * n) + ' (bukan ' + n + ' × 2).' }; },
      function () {
        var c = ambil([[10, 10], [20, 5], [25, 4], [50, 2]]), n = c[1] * r(2, 12), j = n / c[1];
        if (c[0] === 10) { n = 10 * r(3, 20); j = n / 10; }
        return { teks: c[0] + '% daripada ' + n, jawab: j, p: [n - j], jelas: c[0] + '% = 1/' + c[1] + ', jadi ' + n + ' ÷ ' + c[1] + ' = ' + j + '.' };
      },
      function () { var d = ambil([2, 3, 4]), u = d === 2 ? 1 : r(1, d - 1), n = d * r(2, 10), j = n / d * u; return { teks: u + '/' + d + ' daripada ' + n, jawab: j, p: [n / d], jelas: n + ' ÷ ' + d + ' = ' + (n / d) + ', kemudian × ' + u + ' = ' + j + '.' }; }
    ]
  };

  var terakhir = '';
  function buat(kelas) {
    var s, coba = 0;
    do { s = ambil(KELAS[kelas] || KELAS[1])(); } while (s.teks === terakhir && ++coba < 8);
    terakhir = s.teks;
    s.pilihan = pilihan(s.jawab, s.p);
    delete s.p;
    return s;
  }
  return { buat: buat };
})();
if (typeof module !== 'undefined') module.exports = Soal;
