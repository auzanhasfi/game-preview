/* Keadaan permainan, simpanan, dan semua kiraan ekonomi (tiada kod 3D di sini) */
import { BANGUNAN, TANAMAN, LAYU, PANGKAT, HAD_ASAS, SIMPAN_ASAS, TENAGA_ASAS, PULIH, BLOK, NBLOK, N, BLOK_MULA, xpTahap, MISI } from './01-data.js'
export const KUNCI = 'rectify-kota:v1'
const kini = () => Date.now()
/* siaran ringkas antara modul */
const dengar = {}
export const bila = (n, f) => (dengar[n] ??= []).push(f)
export const siar = (n, ...a) => dengar[n]?.forEach(f => f(...a))

function baharu() {
  let id = 1
  const b = (j, x, z, r = 0, lain = {}) => ({ i: id++, j, x, z, r, s: BANGUNAN[j].langkah, l: 1, t: 0, ...lain })
  const jalan = []
  for (let x = 1; x < 15; x++) jalan.push(x + 6 * N)
  for (let z = 1; z < 14; z++) if (z !== 6) jalan.push(7 + z * N)
  const S = {
    v: 1, nama: '', mula: 0, duit: 1500, kristal: 10, barang: 45, tenaga: TENAGA_ASAS, tT: kini(), xp: 0, lv: 1, pangkat: 0,
    tanah: BLOK_MULA.map((_, i) => (i % 2) + ((i / 2) | 0) * NBLOK), jalan,
    b: [b('kapsul', 2, 4), b('kubah', 4, 4), b('roti', 8, 4), b('ladang', 9, 8, 0, { c: 'strawberi', t: 1 }), b('ladang', 11, 8, 0, { c: 'strawberi', t: 1 }), b('ladang', 9, 10), b('ladang', 11, 10),
      b('pokok', 6, 5), b('pokok', 6, 7), b('bunga', 10, 5), b('lampu', 8, 7), b('pokok', 1, 5), b('pokok', 14, 7)],
    nid: 0, misi: [], stat: { sewa: 0, tuai: 0, niaga: 0, betul: 0, soal: 0, kereta: 0, bantu: 0, dron: 0, koleksi: 0, bina: 0 },
    topik: {}, koleksi: {}, kereta: null, kapal: null, jiran: {}, francais: {},
    set: { tahap: 2, bunyi: true, muzik: true, cahaya: 'auto', kualiti: null }
  }
  S.nid = id; return S
}
export let S = baharu()
let bolehSimpan = true
try {
  const m = JSON.parse(localStorage.getItem(KUNCI))
  if (m?.v === 1) { const a = baharu(); S = { ...a, ...m, stat: { ...a.stat, ...m.stat }, set: { ...a.set, ...m.set } }; S.b = S.b.filter(b => BANGUNAN[b.j]) }
} catch (e) {}
let tunda = 0
export function simpan(terus) {
  if (!bolehSimpan) return
  const f = () => { tunda = 0; try { localStorage.setItem(KUNCI, JSON.stringify(S)) } catch (e) {} }
  if (terus) { clearTimeout(tunda); f() } else if (!tunda) tunda = setTimeout(f, 800)
}
export function mulaSemula() { bolehSimpan = false; clearTimeout(tunda); try { localStorage.removeItem(KUNCI) } catch (e) {} location.reload() }
addEventListener('pagehide', () => S.mula && simpan(true)); document.addEventListener('visibilitychange', () => document.hidden && S.mula && simpan(true))

/* ---------- kiraan ---------- */
export const D = b => BANGUNAN[b.j]
export const sudah = b => b.s >= D(b).langkah
export const naikFaktor = b => 1 + .4 * (b.l - 1)
export const popRumah = b => Math.round(D(b).pop * (1 + .3 * (b.l - 1)))
export const pop = () => S.b.reduce((a, b) => a + (D(b).pop && sudah(b) ? popRumah(b) : 0), 0)
export const popRancang = () => S.b.reduce((a, b) => a + (D(b).pop ? popRumah(b) : 0), 0)
export const hadPop = () => HAD_ASAS + S.b.reduce((a, b) => a + (sudah(b) ? D(b).had || 0 : 0), 0)
export const simpanMaks = () => SIMPAN_ASAS + S.b.reduce((a, b) => a + (sudah(b) ? D(b).simpan || 0 : 0), 0)
export const tenagaMaks = () => TENAGA_ASAS + S.lv + S.b.reduce((a, b) => a + (sudah(b) ? D(b).tenaga || 0 : 0), 0)
export const bilang = j => S.b.filter(b => b.j === j).length
/* bonus % daripada hiasan berdekatan (jarak antara tepi tapak) */
export function bonusHias(b, senarai = S.b) {
  let n = 0; const fa = D(b).fp
  for (const h of senarai) {
    const d = D(h); if (!d.bonus) continue
    const dx = Math.max(h.x - (b.x + fa - 1), b.x - (h.x + d.fp - 1), 0), dz = Math.max(h.z - (b.z + fa - 1), b.z - (h.z + d.fp - 1), 0)
    if (Math.max(dx, dz) <= d.jarak) n += d.bonus
  }
  return Math.min(60, n)
}
export const hasilDuit = b => Math.round((D(b).sewa || D(b).untung) * naikFaktor(b) * (1 + bonusHias(b) / 100))
export const hargaNaik = b => Math.round(D(b).biaya * (b.l === 1 ? 1.4 : 2.4) / 10) * 10
export const lepas = b => (kini() - b.t) / 1000
/* keadaan bangunan: menentukan ikon dan apa yang berlaku bila diketuk */
export function keadaan(b, adaJalan) {
  const d = D(b)
  if (!sudah(b)) return 'bina'
  if (d.kat === 'hias') return 'diam'
  if (b.j === 'ladang') { if (!b.c) return 'kosong'; const l = lepas(b), m = TANAMAN[b.c].masa; return l < m ? 'tumbuh' : l < m + LAYU || b.t === 1 ? 'masak' : 'layu' }
  if (d.kat !== 'ladang' && !adaJalan(b)) return 'tiadaJalan'
  if (d.sewa) return lepas(b) >= d.masa ? 'sewa' : 'tunggu'
  if (d.untung) return !b.a ? 'perluBarang' : lepas(b) >= d.masa ? 'untung' : 'niaga'
  return 'diam'
}
export const tinggal = b => { const m = b.j === 'ladang' ? TANAMAN[b.c]?.masa : D(b).masa; return m ? Math.max(0, m - lepas(b)) : 0 }
export const masaPenuh = b => b.j === 'ladang' ? TANAMAN[b.c]?.masa : D(b).masa

/* ---------- tenaga, xp ---------- */
export function kemasTenaga() {
  const m = tenagaMaks(), k = kini()
  if (S.tenaga >= m) { S.tT = k; return 0 }
  const n = Math.floor((k - S.tT) / 1000 / PULIH)
  if (n > 0) { S.tenaga = Math.min(m, S.tenaga + n); S.tT += n * PULIH * 1000; siar('hud') }
  return S.tenaga >= m ? 0 : PULIH - (k - S.tT) / 1000
}
export function tambahXp(n) {
  S.xp += n
  let naik = 0
  while (S.xp >= xpKe(S.lv + 1)) { S.lv++; naik++ }
  if (naik) { S.tenaga = Math.max(S.tenaga, tenagaMaks()); S.kristal += naik; S.duit += 100 * S.lv; siar('naikTahap', S.lv) }
}
const kesXp = [0, 0]
export function xpKe(lv) { while (kesXp.length <= lv) kesXp.push(kesXp.at(-1) + xpTahap(kesXp.length - 1)); return kesXp[lv] }
export const PANGKAT_KINI = () => PANGKAT[S.pangkat]

/* ---------- misi ---------- */
export const Ub = { siap: k => S.b.filter(b => D(b).kat === k && sudah(b)).length, jenis: j => S.b.filter(b => b.j === j && sudah(b)).length, pop, hias: () => S.b.filter(b => D(b).bonus).length - 6 }
export const misiAktif = () => MISI.filter(m => !S.misi.includes(m.id)).slice(0, 3)
export const kemajuan = m => { const [a, b] = m.cek(S, Ub); return [Math.max(0, Math.min(a, b)), b] }

/* ---------- soalan ---------- */
export function catatSoal(topik, betul) {
  const t = S.topik[topik] ??= [0, 0]; t[1]++; S.stat.soal++
  if (betul) { t[0]++; S.stat.betul++ }
}
export function topikLemah() {
  let l = null, q = .8
  for (const k in S.topik) { const [b, n] = S.topik[k]; if (n >= 3 && b / n < q) { q = b / n; l = k } }
  return l
}
