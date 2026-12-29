// Film 66 detik. Seluruh keadaan dihitung dari waktu t, jadi bisa digeser maju mundur dan direkam per bingkai.
import { THREE } from './mesin.js';
import { terapkanGerak, dudukTegak } from './gerak.js';
export const LAMA = 66;
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hal = x => { x = kl(x); return x * x * (3 - 2 * x); }, keluar = x => 1 - (1 - kl(x)) ** 3, dua = x => { x = kl(x); return x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
const naik = (t, a, b) => hal((t - a) / (b - a)), jendela = (t, a, b, f = .5) => Math.min(naik(t, a, a + f), 1 - naik(t, b - f, b));
//        t   azimut jarak  y    tinggi kamera relatif
const K = [[0, 18, 3.95, .89, .2], [5.5, 118, 3.9, .89, .18], [9.2, 166, 1.9, .87, .12], [14.5, 178, 1.65, .87, .1], [18, 168, 1.3, .86, .08], [22.6, 196, 1.2, .85, .08], [26.5, 222, 3.9, .9, .25], [36, 332, 4.75, .98, .42], [41.5, 392, 4.5, .97, .33], [45, 420, 4.5, .95, .3], [53.5, 500, 4.1, .88, .2], [57, 522, 3.7, .76, .12], [66, 566, 4.0, .84, .18]];
function kunci(t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = kl((t - a[0]) / (b[0] - a[0])), p = K[Math.max(0, i - 1)], q = K[Math.min(K.length - 1, i + 2)], h = b[0] - a[0];
  return [1, 2, 3, 4].map(j => { const m0 = i ? (b[j] - p[j]) / (b[0] - p[0]) * h : 0, m1 = i < K.length - 2 ? (q[j] - a[j]) / (q[0] - a[0]) * h : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[j] + (u3 - u2) * m1; }); }
export const TAKARIR = [
 [.5, 5.6, 'Satu pertanyaan sederhana: otot bokong itu gunanya apa?', 'Satu soalan mudah: otot punggung itu gunanya apa?', 1],
 [7.2, 10.8, 'Ini gluteus maximus. Otot terbesar di tubuhmu.', 'Ini gluteus maximus. Otot terbesar dalam badan kamu.'],
 [11.2, 14.8, 'Di bawahnya ada gluteus medius. Ia menjaga panggul tetap rata saat kamu melangkah.', 'Di bawahnya ada gluteus medius. Ia mengekalkan pelvis supaya rata ketika kamu melangkah.'],
 [15.1, 17.8, 'Lebih dalam lagi, gluteus minimus.', 'Lebih dalam lagi, gluteus minimus.'],
 [18.1, 22.6, 'Lalu enam otot kecil yang memutar pahamu.', 'Kemudian enam otot kecil yang memutar paha kamu.'],
 [23, 26.2, 'Kenapa berhenti di sini?', 'Kenapa berhenti di sini?', 1],
 [26.8, 35.6, 'Kita lepas semuanya, satu per satu.', 'Kita lepaskan semuanya, satu demi satu.'],
 [37, 42, 'Tinggal rangkanya. 206 tulang yang menopang semuanya.', 'Tinggal rangkanya. 206 tulang yang menyokong semuanya.'],
 [43.6, 51.5, 'Sekarang kita pasang lagi.', 'Sekarang kita pasang semula.'],
 [54.6, 58.4, 'Jadi, gunanya apa?', 'Jadi, gunanya apa?', 1],
 [58.7, 63, 'Supaya kamu bisa bangkit.', 'Supaya kamu boleh bangun semula.', 1]];

export class Film {
  constructor(m) {
    this.m = m; const B = m.B, c = rx => B.map((b, i) => b.w === 'otot' && rx.test(b.n) ? i : -1).filter(i => i >= 0);
    this.max = c(/^Gluteus maximus/); this.med = c(/^Gluteus medius|^Tensor fasciae|^Iliotibial/); this.min = c(/^Gluteus minimus/);
    this.rot = ['Piriformis', 'Superior gemellus', 'Obturator internus', 'Inferior gemellus', 'Quadratus femoris', 'Obturator externus'].map(n => c(new RegExp('^' + n)));
    this.awal = new Float32Array(m.N).fill(-1); this.lama = new Float32Array(m.N).fill(1.3); const s = (L, t, d) => L.forEach(i => { this.awal[i] = t; if (d) this.lama[i] = d; });
    s(this.max, 10.2, 1.5); s(this.med, 14.2, 1.3); s(this.min, 17.2, 1.2); this.rot.forEach((L, k) => s(L, 19.4 + k * .5, 1.1));
    this.buka = new Float32Array(m.N).fill(-1); for (const [L, x] of [[this.med, 10.4], [this.min, 14.4], [this.rot.flat(), 17.2]]) L.forEach(i => this.buka[i] = x);
    this.otot = B.map((b, i) => b.w === 'otot' ? i : -1).filter(i => i >= 0); this.jumlah = this.otot.length; this.mata = B.map((b, i) => b.w === 'mata' || b.w === 'iris' ? i : -1).filter(i => i >= 0);
    this.lain = B.map((b, i) => i).filter(i => !['otot', 'mata', 'iris', 'tulang', 'rawan', 'gigi'].includes(B[i].w));
    this.v = new THREE.Vector3();
  }
  // seberapa jauh kamera harus mundur di layar sempit
  jauh(lebar) { const a = this.m.w / this.m.h, butuh = lebar / a / .536; return butuh; }
  set(t) {
    const m = this.m, B = m.B; t = kl(t, 0, LAMA);
    const E = t < 40 ? kl((t - 26.6) / 9.4) : 1 - kl((t - 45.2) / 8), hilang = t < 41 ? naik(t, 36.6, 38.4) : 1 - naik(t, 44.6, 46.4), F = t < 42.5 ? dua((t - 37.4) / 2.6) : 1 - dua((t - 43.2) / 2.6); let lepas = 0;
    const sGlut = jendela(t, 7, 12, .6), sMed = jendela(t, 11.2, 15.6, .6), sMin = jendela(t, 15, 18.4, .6), fokus = jendela(t, 6.6, 24.4, 1.2);
    for (let i = 0; i < m.N; i++) {
      const b = B[i], o = i * 3; let x = 0, l = 1, h = 0, r = 0;
      if (b.w === 'otot') {
        const s = (1 - b.r) * .72, buka = kl((E - s + .16) / .16), g = t < 40 ? keluar((E - s) / .28) : dua((E - s) / .28); x = g; let j = 1;
        if (this.awal[i] >= 0 && t < 45) { const q = dua((t - this.awal[i]) / this.lama[i]); if (q > x) { j = 1 + .25 * (1 - g); x = q * j; } }
        if (x > .5) lepas++; l = 1 - hilang; r = fokus * .55; x *= 1 + hilang * .35;
        const X = x * 1.32; m.off[o] = b.e[0] * X + b.p[0] * x * 1.15; m.off[o + 1] = b.e[1] * X + b.p[1] * x; m.off[o + 2] = b.e[2] * X;
        m.urai[i] = Math.max(kl(x * 1.6), buka, this.buka[i] >= 0 && t < 45 ? naik(t, this.buka[i], this.buka[i] + 1.2) * .85 : 0);
      } else if (this.m.jenis[i] === 0) { const q = b.p, s = kl(F * 1.35 - (1.75 - b.c[1]) * .2); x = hal(s); m.off[o] = b.e[0] * x + q[0] * x; m.off[o + 1] = b.e[1] * x; m.off[o + 2] = b.e[2] * x; r = fokus * .25; m.urai[i] = Math.max(kl(E * 1.3 - .3), x, /^(Hip bone|Sacrum|Femur|Coccyx)/.test(b.n) && t < 45 ? naik(t, 14.5, 18) * .7 : 0); }
      else if (this.m.jenis[i] === 2) { const q = Math.max(0, E - .5) * 2 * (1 - F * .0); m.off[o] = m.off[o + 1] = 0; m.off[o + 2] = 0; l = 1; m.urai[i] = q; if (F > .02) { m.off[o + 2] = .1 * F; } }
      else l = 0;
      m.lihat[i] = l; m.sorot[i] = h; m.redup[i] = r;
    }
    const nyala = (L, k) => { for (const i of L) { m.sorot[i] = Math.max(m.sorot[i], k); m.redup[i] *= 1 - k; } };
    nyala(this.max, sGlut); nyala(this.med.filter(i => /^Gluteus/.test(B[i].n)), sMed); nyala(this.min, sMin); this.rot.forEach((L, k) => nyala(L, jendela(t, 18 + k * .12, 20.6 + k * .5, .5)));
    // jongkok di akhir
    let gt = 0, kuat = 0; if (t > 54.2 && t < 64) { gt = (t - 54.2) / 4.9; kuat = jendela(t, 54.6, 63.9, .8); terapkanGerak(m, 'squat', kl(gt % 1, 0, .9999), kuat); } else dudukTegak(m);
    for (const i of this.otot) if (m.aktif[i] > .02) m.redup[i] = 0;
    // kamera
    let [az, d, y, el] = kunci(t); const lebar = mix3(t, E, F); d = Math.max(d, this.jauh(lebar)); const A = az * Math.PI / 180; const tg = m.ko.target.set(0, y, 0); m.kam.position.set(Math.sin(A) * d, y + el * d * .45, Math.cos(A) * d); m.kam.lookAt(tg);
    m.lantai.material.uniforms.k.value = 1; m.kotor = true;
    const L = []; const lab = (i, a, b, s) => { const k = jendela(t, a, b, .4); if (k > .01) L.push({ i, k, t: s, w: B[i].nama }); }; const ki = L0 => L0.find(i => /\.r$/.test(B[i].n)) ?? L0[0];
    lab(ki(this.max), 7.6, 10.9, 'Gluteus maximus'); lab(ki(this.med.filter(i => /^Gluteus/.test(B[i].n))), 11.6, 14.8, 'Gluteus medius'); lab(ki(this.min), 15.4, 17.8, 'Gluteus minimus');
    ['Piriformis', 'Gemellus superior', 'Obturator internus', 'Gemellus inferior', 'Quadratus femoris', 'Obturator externus'].forEach((n, k) => lab(k % 2 ? this.rot[k].find(i => /\.l$/.test(B[i].n)) : ki(this.rot[k]), 18.4 + k * .3, 20.0 + k * .5, n));
    return { takarir: TAKARIR.filter(c => t >= c[0] && t <= c[1]).map(c => ({ id: c[2], ms: c[3], besar: !!c[4], k: jendela(t, c[0], c[1], .45) }))[0], label: L, lepas, hitung: t > 26.8 && t < 53.6 ? Math.min(jendela(t, 26.8, 53.6, .5), 1) : 0, tutup: naik(t, 63.2, 64.4) };
  }
}
function mix3(t, E, F) { const s = jendela(t, 6.2, 24.6, 2.2); const dasar = .95 * (1 - s) + .42 * s; return Math.max(dasar, dasar + (2.05 - dasar) * hal(E)); }
