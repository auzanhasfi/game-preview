/* Bunyi disintesis dengan Web Audio, tiada fail audio. */
let ctx, induk, gema, hidup = true, muzikHidup = true
const nada = m => 440 * 2 ** ((m - 69) / 12)
function buka() {
  if (!window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext(); induk = ctx.createGain(); induk.gain.value = .8
    const k = ctx.createDynamicsCompressor(); induk.connect(k).connect(ctx.destination)
    gema = ctx.createDelay(.6); gema.delayTime.value = .24
    const f = ctx.createGain(); f.gain.value = .28; gema.connect(f).connect(gema); f.connect(induk)
  }
  if (ctx.state === 'suspended') ctx.resume()
}
function bip(f, t0, d, v, jenis = 'triangle', ke, basah) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0
  o.type = jenis; o.frequency.setValueAtTime(f, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + d)
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d)
  o.connect(g); g.connect(induk); if (basah) g.connect(gema); o.start(t); o.stop(t + d + .02)
}
function desis(t0, d, v, f0, f1) {
  const n = ctx.sampleRate * d | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0)
  for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n)
  const s = ctx.createBufferSource(), p = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + t0
  s.buffer = b; p.type = 'bandpass'; p.Q.value = 1.2; p.frequency.setValueAtTime(f0, t); p.frequency.exponentialRampToValueAtTime(f1, t + d)
  g.gain.value = v; s.connect(p).connect(g).connect(induk); s.start(t)
}
let anak = 0, masaAnak = 0
const RESIPI = {
  ketuk: () => bip(880, 0, .07, .08, 'sine', 1200),
  letak: () => { bip(180, 0, .16, .22, 'sine', 70); desis(0, .12, .12, 900, 300) },
  bina: () => { bip(320, 0, .06, .12, 'square', 520); desis(.02, .09, .1, 3000, 1200) },
  siap: () => [60, 64, 67, 72, 76].forEach((m, i) => bip(nada(m + 12), i * .07, .32, .12, 'triangle', 0, 1)),
  /* syiling berturut-turut naik nada */
  syiling: () => { const n = performance.now(); anak = n - masaAnak < 700 ? Math.min(anak + 1, 12) : 0; masaAnak = n; const m = 84 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][anak]; bip(nada(m), 0, .09, .07, 'square'); bip(nada(m + 5), .05, .16, .07, 'square') },
  tuai: () => { desis(0, .14, .16, 700, 2600); bip(520, .03, .12, .1, 'sine', 900) },
  betul: () => [72, 76, 79, 84].forEach((m, i) => bip(nada(m), i * .075, .3, .13, 'triangle', 0, 1)),
  salah: () => { bip(300, 0, .2, .1, 'sine', 210); bip(220, .16, .3, .1, 'sine', 150) },
  naik: () => [60, 67, 72, 76, 79, 84, 88].forEach((m, i) => bip(nada(m), i * .09, .6, .12, 'triangle', 0, 1)),
  tolak: () => bip(170, 0, .14, .12, 'square', 120),
  bonus: () => [76, 81, 85, 88, 93].forEach((m, i) => bip(nada(m), i * .05, .25, .1, 'square', 0, 1)),
  kereta: () => { desis(0, .9, .14, 240, 2400); bip(140, 0, .9, .07, 'sawtooth', 420) },
  buka: () => bip(520, 0, .1, .06, 'sine', 760)
}
export function bunyi(n) { if (!hidup) return; buka(); if (ctx) RESIPI[n]?.() }
/* muzik latar perlahan: akord mengalir, dijana sendiri */
const AKORD = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 66]]
let ket = 0, pemasa
function muzik() {
  if (!ctx || ctx.state !== 'running' || !muzikHidup || document.hidden) return
  const a = AKORD[(ket >> 3) % 4], i = ket % 8
  if (i === 0) a.forEach(m => bip(nada(m), 0, 3.4, .018, 'sine'))
  if ([0, 2, 3, 5, 6].includes(i)) bip(nada(a[(i * 3) % 4] + 24), 0, .5, .016, 'triangle', 0, 1)
  ket++
}
export function setBunyi(b, m) { hidup = b; muzikHidup = m; if (m && !pemasa) pemasa = setInterval(muzik, 440) }
addEventListener('pointerdown', () => { if (hidup || muzikHidup) buka() }, { passive: true })
