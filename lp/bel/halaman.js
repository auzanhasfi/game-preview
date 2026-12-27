// Game mini: gerbang datang, pemain memilih jalur jawaban. 20 detik, lalu bel berbunyi.
{
  const $ = (i) => document.getElementById(i), kanvas = $('arena'), c = kanvas.getContext('2d'), tombol = [...$('jawab').children];
  let L = 0, T = 0, main = false, sisa = 20, skor = 0, rekor = 0, z = 0, laju = .34, jalur = 1, x = 1, pilih = -1, soal = null, jalan = 0, akhir = 0, kilat = 0, kena = '';
  const acak = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const ukur = () => { const r = devicePixelRatio || 1; L = kanvas.clientWidth; T = kanvas.clientHeight; kanvas.width = L * r; kanvas.height = T * r; c.setTransform(r, 0, 0, r, 0, 0); gambar(); };
  const buat = () => {
    const a = acak(3, 9), b = acak(3, 9), h = a * b, isi = new Set([h]);
    while (isi.size < 3) { const s = h + [-b, b, -a, a, -1, 1, 2, -2][acak(0, 7)]; if (s > 0) isi.add(s); }
    const op = [...isi].sort(() => Math.random() - .5);
    soal = { op, benar: op.indexOf(h) }; z = 0; pilih = -1; laju = .34;
    $('soal').textContent = `${a} × ${b}`; tombol.forEach((t, i) => (t.textContent = op[i]));
  };
  const titik = (j, d) => { // jalur j (0-2) pada kedalaman d (0 jauh, 1 dekat)
    const s = .12 + .88 * d * d, y = T * .3 + T * .7 * d * d; return [L / 2 + (j - 1) * L * .29 * s, y, s];
  };
  const kotak = (px, py, w, h, r, warna) => { c.fillStyle = warna; c.beginPath(); c.roundRect(px, py, w, h, r); c.fill(); };
  function gambar() {
    if (!L) return;
    c.fillStyle = '#8cc3ea'; c.fillRect(0, 0, L, T * .31);
    c.fillStyle = '#6fa6d2'; for (const [u, h] of [[.08, .12], [.27, .18], [.72, .16], [.93, .11]]) { c.beginPath(); c.ellipse(L * u, T * .31, L * .17, T * h, 0, Math.PI, 0); c.fill(); }
    c.fillStyle = '#87bf78'; c.fillRect(0, T * .3, L, T);
    const a = titik(-.6, 0), b = titik(2.6, 0), e = titik(2.6, 1), f = titik(-.6, 1);
    c.fillStyle = '#ec9a62'; c.beginPath(); [a, b, e, f].forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.fill();
    c.fillStyle = '#ffe3c8';
    for (let i = 0; i < 9; i++) { const d = ((i / 9 + jalan) % 1), d2 = Math.min(1, d + .05); for (const g of [.5, 1.5]) { const p = titik(g, d), q = titik(g, d2); c.beginPath(); c.moveTo(p[0] - 4 * p[2], p[1]); c.lineTo(p[0] + 4 * p[2], p[1]); c.lineTo(q[0] + 4 * q[2], q[1]); c.lineTo(q[0] - 4 * q[2], q[1]); c.fill(); } }
    if (soal && z < 1) for (let j = 0; j < 3; j++) {
      const [gx, gy, s] = titik(j, z), w = L * .25 * s, h = T * .5 * s;
      kotak(gx - w / 2, gy - h, w * .1, h, 0, '#1f2a5c'); kotak(gx + w * .4, gy - h, w * .1, h, 0, '#1f2a5c');
      kotak(gx - w / 2, gy - h, w, h * .52, 8 * s, ['#cfe8f9', '#f6cb6b', '#f0a3b8'][j]);
      c.fillStyle = '#1f2a5c'; c.font = `400 ${h * .4}px 'Lilita One',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(soal.op[j], gx, gy - h * .73);
    }
    const [kx] = titik(x, .9), u = Math.min(L / 480, 1.05), ky = T - 14;
    c.save(); c.translate(kx, ky); c.scale(u, u); c.rotate((jalur - x) * .12);
    c.fillStyle = 'rgba(31,42,92,.28)'; c.beginPath(); c.ellipse(0, 2, 54, 9, 0, 0, 7); c.fill();
    if (kilat > 0 && kena === 'ya') { c.fillStyle = '#fff6cf'; for (const s of [-24, 24]) { c.beginPath(); c.moveTo(s - 9, -8); c.lineTo(s + 9, -8); c.lineTo(s, 14 + 20 * Math.random()); c.fill(); } }
    kotak(-52, -30, 20, 30, 6, '#1f2a5c'); kotak(32, -30, 20, 30, 6, '#1f2a5c');
    kotak(-36, -40, 72, 32, 10, '#c9412c'); kotak(-36, -18, 72, 10, 5, '#9e2f20'); kotak(-44, -52, 88, 11, 4, '#2f5590');
    c.fillStyle = '#f6cb6b'; c.beginPath(); c.arc(0, -56, 16, 0, 7); c.fill(); kotak(-13, -62, 26, 9, 4, '#1f2a5c');
    c.restore();
    if (kilat > 0) { c.globalAlpha = Math.min(1, kilat * 2.2); c.font = `400 ${Math.min(44, L * .1)}px 'Lilita One',sans-serif`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = '#1f2a5c'; c.lineJoin = 'round'; const t = kena === 'ya' ? 'Benar!' : 'Jawabannya ' + kena; c.strokeText(t, L / 2, T * .2); c.fillStyle = '#fff'; c.fillText(t, L / 2, T * .2); c.globalAlpha = 1; }
  }
  const putar = (w) => {
    if (!main) return;
    const d = Math.min(.05, (w - akhir) / 1000 || 0); akhir = w;
    sisa -= d; kilat -= d; z += d * laju * (.5 + z); jalan = (jalan + d * (laju > 1 ? 1.4 : .5)) % 1; x += (jalur - x) * Math.min(1, d * 14);
    if (z >= .92) { const ya = (pilih < 0 ? jalur : pilih) === soal.benar; kena = ya ? 'ya' : soal.op[soal.benar]; kilat = .9; if (ya) skor++; $('skor').textContent = skor; buat(); }
    $('detik').textContent = Math.max(0, Math.ceil(sisa)); gambar();
    if (sisa <= 0) return selesai();
    requestAnimationFrame(putar);
  };
  const nada = () => { try { const A = new (window.AudioContext || webkitAudioContext)(); for (let i = 0; i < 9; i++) for (const [f, g] of [[1320, .05], [1980, .025]]) { const o = A.createOscillator(), v = A.createGain(), t = A.currentTime + i * .13; o.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0005, t + .3); o.connect(v).connect(A.destination); o.start(t); o.stop(t + .32); } setTimeout(() => A.close(), 2200); } catch {} };
  const selesai = () => {
    main = false; soal = null; gambar(); const baru = skor > rekor; rekor = Math.max(rekor, skor);
    $('tJudul').textContent = 'Bel bunyi!';
    $('tIsi').textContent = `Skormu ${skor}` + (baru ? '. Yakin mau berhenti sekarang?' : `, rekormu ${rekor}. Masih bisa dikejar.`);
    $('mulai').textContent = 'Satu ronde lagi'; $('lanjut').hidden = false; $('tirai').hidden = false;
    $('bel').classList.remove('bunyi'); void $('bel').getBoundingClientRect(); $('bel').classList.add('bunyi'); nada();
  };
  const jawab = (i) => { if (!main || pilih >= 0) return; pilih = jalur = i; laju = 2.6; };
  $('mulai').onclick = () => { skor = 0; sisa = 20; kilat = 0; jalur = x = 1; $('skor').textContent = 0; buat(); $('tirai').hidden = true; main = true; akhir = performance.now(); requestAnimationFrame(putar); };
  tombol.forEach((t, i) => (t.onclick = () => jawab(i)));
  addEventListener('keydown', (e) => { if (main && '123'.includes(e.key)) jawab(+e.key - 1); });
  addEventListener('resize', ukur); buat(); $('soal').textContent = '7 × 8'; soal = { op: [54, 56, 63], benar: 1 }; tombol.forEach((t, i) => (t.textContent = soal.op[i])); z = .55; ukur(); document.fonts?.ready.then(gambar);
}
