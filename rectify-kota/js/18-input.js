/* Sentuh, tetikus, dan papan kekunci */
import { kanvas, pandang, keTanah, JAUH, U } from './05-render.js'
import { BANGUNAN } from './01-data.js'
import { S, D, sudah, bila, simpan, pop } from './09-simpan.js'
import { K, isi, pilihDi, petakDi, boleh, tunjukBayang, sorokBayang, sisiJalan, angkat, turun, cari } from './10-kota.js'
import { sasaran } from './12-lapis.js'
import * as A from './14-aksi.js'
import { dilawat, ketukJiran } from './15-jiran.js'
import { barLetak, barAlat, sahJual, tutupMaklumat, tutupLaci, laciBuka, bukaLaci } from './16-ui.js'
import { bunyi } from './03-bunyi.js'
import { dialogBuka } from './13-dialog.js'
import { isiHidup } from './11-hidup.js'
let letak = null, alatKini = null
export const alat = () => alatKini, sedangLetak = () => letak
export function setAlat(a) { if (letak) batal(); alatKini = a && alatKini !== a ? a : null; if (alatKini) A.dagangan.benih = null; barAlat(alatKini) }

/* ---------- meletak bangunan ---------- */
export function mulaLetak(j, jenisPtr = 'mouse', pindah = null) {
  if (letak) batal(); alatKini = null; barAlat(null); A.dagangan.benih = null
  const f = BANGUNAN[j].fp; letak = { j, r: pindah?.r || 0, manual: false, pindah, sentuh: jenisPtr !== 'mouse', x: 0, z: 0, ok: false }
  if (pindah) angkat(pindah); U.uGrid.value = 1; barLetak(letak)
  const p = petakDi(innerWidth / 2, innerHeight * .45); let x = pindah ? pindah.x : p[0] - (f >> 1), z = pindah ? pindah.z : p[1] - (f >> 1)
  if (!pindah && letak.sentuh) { const c = dekat(j, x, z); if (c) [x, z] = c }
  gerakLetak(x, z); if (!letak.sentuh && !pindah) sorokBayang()
}
/* tapak kosong terdekat yang menyentuh jalan */
export function dekat(j, x0, z0) {
  const perlu = BANGUNAN[j].langkah > 0 && BANGUNAN[j].kat !== 'ladang'; let b = null, m = 1e9
  for (let z = z0 - 12; z <= z0 + 12; z++) for (let x = x0 - 12; x <= x0 + 12; x++) { const d = (x - x0) ** 2 + (z - z0) ** 2; if (d < m && boleh(j, x, z) && (!perlu || sisiJalan(j, x, z) >= 0)) { m = d; b = [x, z] } }
  return b
}
function gerakLetak(x, z) {
  const l = letak; if (l.manual === false && l.j !== 'jalan') { const s = sisiJalan(l.j, x, z); if (s >= 0) l.r = s }
  l.x = x; l.z = z; l.ok = boleh(l.j, x, z); tunjukBayang(l.j, x, z, l.r, l.ok)
}
function sah() {
  const l = letak; if (!l) return
  if (!l.ok) return bunyi('tolak')
  if (l.pindah) { const b = l.pindah; turun(b, l.x, l.z, l.r); letak = null; tamatLetak(); bunyi('letak'); simpan(); return }
  if (!A.letakBaharu(l.j, l.x, l.z, l.r)) return
  const d = BANGUNAN[l.j]; if (d.kat === 'hias' || l.j === 'ladang') { if (A.bolehBeli(l.j) || S.duit < d.biaya) return batal(); l.manual = false; if (l.sentuh) { const c = dekat(l.j, l.x, l.z); if (c) gerakLetak(...c) } else gerakLetak(l.x, l.z) } else { letak = null; tamatLetak() }
}
function tamatLetak() { sorokBayang(); U.uGrid.value = 0; barLetak(null) }
export function batal() { const l = letak; if (!l) return; letak = null; if (l.pindah) turun(l.pindah, l.pindah.x, l.pindah.z, l.pindah.r); tamatLetak() }
const pusing = () => { if (!letak || letak.j === 'jalan') return; letak.r = (letak.r + 1) % 4; letak.manual = true; bunyi('ketuk'); gerakLetak(letak.x, letak.z) }
export const TINDAKAN = { pusing, sahLetak: sah, batalLetak: batal }

/* ---------- ketukan ---------- */
function ketuk(x, y) {
  const ik = letak || alatKini ? null : sasaran.filter(s => Math.hypot(s.x - x, s.y - y) < s.r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]
  if (ik?.dron) return A.tangkapDron(); if (ik?.p) { bunyi('ketuk'); return ik.p.ketuk() }
  if (letak) { const p = petakDi(x, y), f = BANGUNAN[letak.j].fp; if (!p) return; if (letak.sentuh && letak.j !== 'jalan') { const x0 = p[0] - (f >> 1), z0 = p[1] - (f >> 1), d = boleh(letak.j, x0, z0) ? null : dekat(letak.j, x0, z0); d && Math.hypot(d[0] - x0, d[1] - z0) < 3 ? gerakLetak(...d) : gerakLetak(x0, z0) } else gerakLetak(p[0] - (f >> 1), p[1] - (f >> 1)); if (!letak.sentuh || letak.j === 'jalan') sah(); return }
  const b = ik?.b || pilihDi(x, y)
  if (dilawat) return b && ketukJiran(b)
  if (alatKini === 'pindah') { if (b) { const a = alatKini; mulaLetak(b.j, 'touch', b); alatKini = null } return }
  if (alatKini === 'jual') { if (b) return sahJual(b); const p = petakDi(x, y); if (p) A.jualJalan(p[0], p[1]); return }
  if (laciBuka()) tutupLaci()
  if (b) { if (D(b).kat !== 'hias') tutupMaklumat(); return A.ketukB(b) }
  tutupMaklumat()
}

/* ---------- penunjuk ---------- */
const jari = new Map(); let mula, seret = false, cubit = null, pegang = null
const catJalan = (x, y) => { const p = petakDi(x, y); if (p && isi[p[0] + p[1] * 48] === 0) { gerakLetak(p[0], p[1]); if (letak?.ok) A.letakBaharu('jalan', p[0], p[1], 0) } }
kanvas.addEventListener('pointerdown', e => {
  kanvas.setPointerCapture(e.pointerId); jari.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (jari.size === 1) { mula = { x: e.clientX, y: e.clientY, cx: pandang.x, cz: pandang.z, b: e.button }; seret = false; pegang = keTanah(e.clientX, e.clientY); if (e.button === 2) mula.p = pandang.pusing }
  if (jari.size === 2) { const [a, b] = [...jari.values()]; cubit = { d: Math.hypot(a.x - b.x, a.y - b.y), j: pandang.jauh, s: Math.atan2(b.y - a.y, b.x - a.x), p: pandang.pusing }; seret = true }
})
kanvas.addEventListener('pointermove', e => {
  if (!jari.size) { if (letak && !letak.sentuh) { const p = petakDi(e.clientX, e.clientY), f = BANGUNAN[letak.j].fp; if (p && (p[0] - (f >> 1) !== letak.x || p[1] - (f >> 1) !== letak.z || !letak.pernah)) { letak.pernah = 1; gerakLetak(p[0] - (f >> 1), p[1] - (f >> 1)) } } return }
  const j = jari.get(e.pointerId); if (!j) return; const lx = j.x, ly = j.y; j.x = e.clientX; j.y = e.clientY
  if (jari.size === 2 && cubit) { const [a, b] = [...jari.values()], d = Math.hypot(a.x - b.x, a.y - b.y); pandang.jauh = cubit.j * cubit.d / Math.max(20, d); let s = Math.atan2(b.y - a.y, b.x - a.x) - cubit.s; s = Math.atan2(Math.sin(s), Math.cos(s)); if (Math.abs(s) > .16) pandang.pusing = cubit.p + s - Math.sign(s) * .16; return }
  if (!seret && Math.hypot(e.clientX - mula.x, e.clientY - mula.y) > 7) { seret = true; if (letak?.j === 'jalan') catJalan(mula.x, mula.y) }
  if (!seret) return
  if (mula.b === 2) { pandang.pusing = mula.p + (e.clientX - mula.x) * .006; return }
  if (letak?.j === 'jalan') { const n = Math.ceil(Math.hypot(j.x - lx, j.y - ly) / 9); for (let i = 1; i <= n; i++) catJalan(lx + (j.x - lx) * i / n, ly + (j.y - ly) * i / n); return }
  const a = keTanah(lx, ly), b = keTanah(e.clientX, e.clientY); if (a && b) { pandang.x += a.x - b.x; pandang.z += a.z - b.z; pandang._x += a.x - b.x; pandang._z += a.z - b.z }
})
const lepasJari = e => { if (!jari.delete(e.pointerId)) return; if (jari.size < 2) cubit = null; if (!jari.size && !seret && e.type === 'pointerup' && e.button !== 2) ketuk(e.clientX, e.clientY) }
kanvas.addEventListener('pointerup', lepasJari); kanvas.addEventListener('pointercancel', lepasJari); kanvas.addEventListener('contextmenu', e => e.preventDefault())
kanvas.addEventListener('wheel', e => { e.preventDefault(); pandang.jauh = Math.max(JAUH[0], Math.min(JAUH[1], pandang.jauh * Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .0032))) }, { passive: false })
const tekan = new Set()
addEventListener('keydown', e => {
  if (dialogBuka() || /INPUT|SELECT/.test(e.target.tagName) || document.body.classList.contains('buka')) return
  if (e.key === 'r' || e.key === 'R') pusing(); if (e.key === 'Escape') { batal(); setAlat(null); tutupLaci(); tutupMaklumat() } if ((e.key === 'b' || e.key === 'B') && !dilawat) laciBuka() ? tutupLaci() : bukaLaci()
  if (e.key === 'q' || e.key === 'Q') pandang.pusing -= Math.PI / 4; if (e.key === 'e' || e.key === 'E') pandang.pusing += Math.PI / 4
  tekan.add(e.key.toLowerCase())
}); addEventListener('keyup', e => tekan.delete(e.key.toLowerCase())); addEventListener('blur', () => tekan.clear())
export function kemasInput(dt) {
  const u = (tekan.has('d') || tekan.has('arrowright') ? 1 : 0) - (tekan.has('a') || tekan.has('arrowleft') ? 1 : 0), v = (tekan.has('s') || tekan.has('arrowdown') ? 1 : 0) - (tekan.has('w') || tekan.has('arrowup') ? 1 : 0); if (!u && !v) return
  const l = pandang.jauh * .6 * dt, c = Math.cos(pandang._pusing), s = Math.sin(pandang._pusing); pandang.x += (u * c + v * s) * l; pandang.z += (-u * s + v * c) * l
}
