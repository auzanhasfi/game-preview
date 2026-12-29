// Efek suara sintetis. Tanpa musik.
let A = null, G = null, nyala = true, der = null;
export const bunyiNyala = () => nyala; export function setBunyi(v) { nyala = v; if (G) G.gain.value = v ? .55 : 0; }
export function bangun() { if (!A) { try { A = new (window.AudioContext || window.webkitAudioContext)(); pasang(A); } catch { return; } } if (A.state === 'suspended') A.resume(); }
function pasang(c) { G = c.createGain(); G.gain.value = nyala ? .55 : 0; G.connect(c.destination); der = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = der.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741824 - 1; } }
const siap = () => A && A.state === 'running' && nyala;
function desir(f0, f1, lama, v, t0 = 0) { const t = A.currentTime + t0, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = der; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + lama); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + lama * .3); g.gain.exponentialRampToValueAtTime(.0008, t + lama); s.connect(f).connect(g).connect(G); s.start(t, Math.random() * .5); s.stop(t + lama + .05); }
function nada(f, lama, v, tipe = 'sine', t0 = 0, f1) { const t = A.currentTime + t0, o = A.createOscillator(), g = A.createGain(); o.type = tipe; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + lama); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0006, t + lama); o.connect(g).connect(G); o.start(t); o.stop(t + lama + .03); }
export const sfx = {
  lepas(k = 1) { if (siap()) { desir(260, 1500, .7, .3 * k); nada(92, .28, .22 * k, 'sine', 0, 60); } }, pasang(k = 1) { if (siap()) { desir(1500, 240, .5, .22 * k); nada(120, .16, .3 * k, 'sine', .28, 55); } },
  titik(r = Math.random()) { if (siap()) nada(320 + r * 420, .07, .06, 'triangle'); }, pilih() { if (siap()) { nada(520, .09, .1, 'triangle'); nada(780, .12, .07, 'sine', .03); } },
  benar() { if (siap()) [523, 659, 784, 1047].forEach((f, i) => nada(f, .32, .13, 'triangle', i * .075)); }, salah() { if (siap()) { nada(196, .2, .16, 'triangle'); nada(155, .3, .16, 'triangle', .1); } }
};
