/* Lapisan 2D di atas dunia: ikon bangunan, syiling yang melompat, teks terapung, konfeti */
import { keSkrin, pandang, kamera } from './05-render.js'
import { imej, imejKoleksi } from './04-ikon.js'
import { S, D, sudah, keadaan, tinggal, masaPenuh, siar, popRumah } from './09-simpan.js'
import { K, pusat, tinggiB, adaJalan } from './10-kota.js'
import { letakDron } from './11-hidup.js'
import { bunyi } from './03-bunyi.js'
import { angka, T } from './00-bahasa.js'
const kv = document.getElementById('lapis'), c = kv.getContext('2d')
let r = 1
export function ubahLapis() { r = Math.min(devicePixelRatio || 1, 2); kv.width = innerWidth * r; kv.height = innerHeight * r }
/* penanda tambahan: {id, x,y,z, ikon, ketuk} — papan tanah, stesen, kapal, warga */
export const penanda = new Map()
export let sasaran = []             /* {x,y,r,b|p} untuk ketukan */
const tetikus = { x: -99, y: -99 }
addEventListener('pointermove', e => { tetikus.x = e.clientX; tetikus.y = e.clientY }, { passive: true })

/* ---------- syiling (doober) ---------- */
let jatuh = []
export const belumSampai = { duit: 0, barang: 0, xp: 0, kristal: 0, tenaga: 0 }
const sasarHud = { duit: 'pDuit', barang: 'pBarang', xp: 'pLv', kristal: 'pKristal', tenaga: 'pTenaga', koleksi: 'bKoleksi' }
/* hasil = [[jenis, jumlah], ...] keluar dari (x,y,z). Nilai sudah dikira dalam S; HUD menunggu ikon tiba */
export function lompat(x, y, z, hasil) {
  for (const [jenis, n, gambar] of hasil) {
    const k = jenis === 'koleksi' ? 1 : Math.min(jenis === 'duit' ? 6 : 4, Math.max(1, Math.ceil(n / (jenis === 'duit' ? 45 : jenis === 'barang' ? 6 : 3))))
    if (jenis in belumSampai) belumSampai[jenis] += n
    let baki = n
    for (let i = 0; i < k; i++) {
      const q = i === k - 1 ? baki : Math.floor(n / k); baki -= q
      const a = Math.random() * 6.283, v = .7 + Math.random() * 1.1
      jatuh.push({ jenis, n: q, gambar, x, y, z, vx: Math.cos(a) * v, vy: 3.6 + Math.random() * 1.6, vz: Math.sin(a) * v, t: -i * .05, terbang: 0, tunggu: .75 + Math.random() * .4 + i * .09 })
    }
  }
}
/* bar bonus: kutip berturut-turut */
export const bonus = { n: 0, t: 0 }
const PERINGKAT = [[6, T('Bagus', 'Bagus', 'Nice')], [14, T('Hebat', 'Hebat', 'Great')], [26, T('Luar biasa', 'Luar biasa', 'Amazing')], [42, T('Kota gemilang', 'Kota gemilang', 'City star')]]
export const peringkatBonus = () => { let p = 0; PERINGKAT.forEach(([m], i) => { if (bonus.n >= m) p = i + 1 }); return p }
export const namaBonus = p => PERINGKAT[p - 1]?.[1] || ''
export const sasarBonus = () => PERINGKAT[Math.min(3, peringkatBonus())][0]

/* ---------- teks terapung & konfeti ---------- */
let teks = [], konfeti = []
export function apung(x, y, z, s, warna = '#fff') { teks.push({ x, y, z, s, warna, t: 0 }) }
export function rai(px = innerWidth / 2, py = innerHeight * .35, n = 90) {
  const w = ['#FF7A4D', '#FFC53D', '#2BE0C8', '#7D62E0', '#F2507B', '#4B9BFF']
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 120 + Math.random() * 420; konfeti.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, w: w[i % 6], s: 5 + Math.random() * 7, p: Math.random() * 6, vp: Math.random() * 12 - 6, t: 0 }) }
}
const IKON = { bina: 'bina', kosong: 'tanam', tiadaJalan: 'jalanX', sewa: 'duit', perluBarang: 'barang', untung: 'duit', layu: 'tanam' }
export const paparIkon = { hidup: true, jiran: null }

function gelembung(x, y, s, gambar, warna, denyut) {
  const q = s * (1 + denyut * .06)
  c.beginPath(); c.arc(x, y, q * .72, 0, 6.283); c.fillStyle = warna; c.fill()
  c.beginPath(); c.moveTo(x - q * .2, y + q * .64); c.lineTo(x, y + q * 1.0); c.lineTo(x + q * .2, y + q * .64); c.fill()
  if (gambar.complete) c.drawImage(gambar, x - q * .5, y - q * .5, q, q)
}
export function lukisLapis(t, dt) {
  c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight)
  sasaran = []
  const s = Math.max(21, Math.min(46, 1500 / pandang._jauh)), malas = pandang._jauh > 78
  if (paparIkon.hidup) {
    const sen = []
    for (const b of K.b) {
      if (b._angkat || D(b).kat === 'hias') continue
      const k = paparIkon.jiran ? paparIkon.jiran(b) : keadaan(b, adaJalan); if (!k || k === 'diam' || k === 'tunggu' || malas && !paparIkon.jiran && k === 'tumbuh') continue
      const [x, z] = pusat(b), h = !paparIkon.jiran && !sudah(b) ? .9 : b.j === 'ladang' ? .55 : Math.min(8.2, tinggiB(b.j)) + .2, p = keSkrin(x, h, z)
      if (p[0] < -40 || p[1] < -40 || p[0] > innerWidth + 40 || p[1] > innerHeight + 40) continue
      sen.push([p[1], p[0], b, k])
    }
    sen.sort((a, b) => a[0] - b[0])
    for (const [y0, x, b, k] of sen) {
      const d = Math.sin(t * 3.2 + b.i), y = y0 - s * .95 + (k === 'niaga' || k === 'tumbuh' ? 0 : d * 2.5)
      if (k === 'niaga' || k === 'tumbuh') { /* gelang masa */
        const m = masaPenuh(b), u = 1 - tinggal(b) / m, q = s * .36
        c.beginPath(); c.arc(x, y + s * .3, q, 0, 6.283); c.fillStyle = 'rgba(16,36,58,.72)'; c.fill()
        c.beginPath(); c.arc(x, y + s * .3, q * .72, -1.571, -1.571 + u * 6.283); c.strokeStyle = k === 'niaga' ? '#FFC53D' : '#8BE36B'; c.lineWidth = q * .34; c.lineCap = 'round'; c.stroke()
        continue
      }
      if (k === 'bina') { /* titik langkah */
        const n = D(b).langkah, w = Math.min(n * 9, 80), y2 = y0 + s * .18; c.fillStyle = 'rgba(16,36,58,.8)'; c.beginPath(); c.roundRect(x - w / 2 - 4, y2 - 5, w + 8, 10, 5); c.fill()
        for (let i = 0; i < n; i++) { c.fillStyle = i < b.s ? '#2BE0C8' : 'rgba(255,255,255,.28)'; c.beginPath(); c.roundRect(x - w / 2 + i * w / n + 1, y2 - 2, w / n - 2, 4, 2); c.fill() }
      }
      const im = k === 'masak' ? imej(b.c) : k === 'bantu' ? imej('bantu') : k === 'francais' ? imej('niaga2') : imej(IKON[k] || 'duit')
      gelembung(x, y, s, im, k === 'perluBarang' ? '#FFF1DC' : '#fff', d); sasaran.push({ x, y, r: s * .85, b })
    }
  }
  for (const [id, p] of penanda) {
    const [x, y0, v] = keSkrin(p.x, p.y, p.z); if (!v || x < -40 || y0 < -40 || x > innerWidth + 40 || y0 > innerHeight + 40) continue
    const d = Math.sin(t * 2.8 + p.x), y = y0 - s * .9 + d * 3
    c.globalAlpha = p.malap ? .8 : 1; gelembung(x, y, s * (p.saiz || 1), imej(p.ikon), p.warna || '#fff', d); c.globalAlpha = 1
    if (p.teks) label(x, y0 + 12, typeof p.teks === 'function' ? p.teks() : p.teks); sasaran.push({ x, y, r: s * .95, p, id })
  }
  const dr = letakDron(t); if (dr && paparIkon.hidup) { const [x, y0] = keSkrin(dr[0], dr[1] + .5, dr[2]), y = y0 - s * .9; gelembung(x, y, s * 1.12, imej('otak'), '#fff', Math.sin(t * 5)); sasaran.push({ x, y, r: s * 1.2, dron: 1 }) }

  /* syiling */
  for (let i = jatuh.length - 1; i >= 0; i--) {
    const o = jatuh[i]; o.t += dt; if (o.t < 0) continue
    if (!o.terbang) {
      o.vy -= 13 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt
      if (o.y < .12 && o.vy < 0) { o.y = .12; o.vy *= -.42; o.vx *= .5; o.vz *= .5 }
      const [x, y] = keSkrin(o.x, o.y + .15, o.z); o.px = x; o.py = y
      if (o.t > .3 && (o.t > o.tunggu || Math.hypot(x - tetikus.x, y - tetikus.y) < 42)) { o.terbang = 1e-4; o.ax = x; o.ay = y }
    } else {
      o.terbang += dt / .46; const u = Math.min(1, o.terbang), e = u * u * (3 - 2 * u), q = document.getElementById(sasarHud[o.jenis])?.getBoundingClientRect()
      const bx = q ? q.left + 18 : 40, by = q ? q.top + q.height / 2 : 30; o.px = o.ax + (bx - o.ax) * e + Math.sin(u * 3.14) * 40; o.py = o.ay + (by - o.ay) * e
      if (u >= 1) { jatuh.splice(i, 1); if (o.jenis in belumSampai) belumSampai[o.jenis] -= o.n; bunyi('syiling'); bonus.n++; bonus.t = 3.4; siar('sampai', o.jenis); continue }
    }
    const im = o.jenis === 'koleksi' ? imejKoleksi(o.gambar) : imej(o.jenis), q = o.terbang ? 27 : Math.min(32, s * .82); if (im.complete) c.drawImage(im, o.px - q / 2, o.py - q / 2, q, q)
  }
  if (bonus.t > 0) { bonus.t -= dt; if (bonus.t <= 0) { const p = peringkatBonus(); if (p) siar('bonus', p, bonus.n); bonus.n = 0; siar('hud') } }

  for (let i = teks.length - 1; i >= 0; i--) {
    const o = teks[i]; o.t += dt / 1.5; if (o.t >= 1) { teks.splice(i, 1); continue }
    const [x, y] = keSkrin(o.x, o.y, o.z); c.globalAlpha = Math.min(1, (1 - o.t) * 2.5); c.font = '700 19px Oxanium'; c.textAlign = 'center'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(16,36,58,.85)'; c.strokeText(o.s, x, y - o.t * 52); c.fillStyle = o.warna; c.fillText(o.s, x, y - o.t * 52); c.globalAlpha = 1
  }
  for (let i = konfeti.length - 1; i >= 0; i--) {
    const o = konfeti[i]; o.t += dt; if (o.t > 2.4) { konfeti.splice(i, 1); continue }
    o.vy += 620 * dt; o.vx *= .985; o.x += o.vx * dt; o.y += o.vy * dt; o.p += o.vp * dt
    c.save(); c.translate(o.x, o.y); c.rotate(o.p); c.scale(1, Math.cos(o.p * 2)); c.globalAlpha = Math.min(1, (2.4 - o.t) * 2); c.fillStyle = o.w; c.fillRect(-o.s / 2, -o.s / 3, o.s, o.s * .66); c.restore()
  }
}
function label(x, y, s) { c.font = '600 12px Lexend'; c.textAlign = 'center'; const w = c.measureText(s).width + 16; c.fillStyle = 'rgba(16,36,58,.86)'; c.beginPath(); c.roundRect(x - w / 2, y - 11, w, 20, 10); c.fill(); c.fillStyle = '#fff'; c.fillText(s, x, y + 3.500) }
