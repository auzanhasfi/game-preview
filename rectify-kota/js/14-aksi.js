/* Semua perbuatan pemain: bina, kutip, tanam, dagang, buka tanah, naik pangkat */
import { T, angka, lamaMasa } from './00-bahasa.js'
import { BANGUNAN, TANAMAN, KOLEKSI, KONTRAK, PANGKAT, NBLOK, BLOK, hargaTanah, popTanah, MISI } from './01-data.js'
import { S, D, sudah, keadaan, hasilDuit, simpan, siar, bila, tambahXp, simpanMaks, tenagaMaks, pop, hadPop, popRancang, popRumah, bilang, hargaNaik, misiAktif, kemajuan, lepas, bonusHias } from './09-simpan.js'
import { K, pusat, tinggiB, tambahB, buangB, lantun, adaJalan, sisiJalan, boleh, letakJalan, buangJalan, bukaTanah, kotorkan, cari } from './10-kota.js'
import { isiHidup, setDron, dronAcara } from './11-hidup.js'
import { lompat, apung, rai, penanda, belumSampai } from './12-lapis.js'
import { bunyi } from './03-bunyi.js'
import { toast, sesiSoal, dialog, tutup, $, dialogBuka } from './13-dialog.js'
import { warna, garis } from './04-ikon.js'
const kini = () => Date.now()
export const dagangan = { benih: null }
const pil = (n, v) => `<span class="nilai">${warna(n)}${angka(v)}</span>`

/* beri hasil + ikon melompat dari bangunan */
export function beri(hasil, b, y) {
  const [x, z] = b ? (b.j ? pusat(b) : [b.x, b.z]) : [0, 0]
  for (const [k, n] of hasil) { if (k === 'xp') continue; if (k === 'barang') S.barang = Math.min(simpanMaks(), S.barang + n); else if (k in S && typeof S[k] === 'number') S[k] += n }
  lompat(x, y ?? .8, z, hasil); const xp = hasil.find(h => h[0] === 'xp'); if (xp) tambahXp(xp[1])
  simpan(); siar('hud'); semakMisi()
}
export function bayar(n) { if (S.duit < n) { bunyi('tolak'); toast(T('Duit belum cukup', 'Koin belum cukup', 'Not enough coins'), 'duit'); siar('goncang', 'pDuit'); return false } S.duit -= n; siar('hud'); return true }
function guna(n = 1) { if (S.tenaga < n) { bunyi('tolak'); stesenTenaga(true); return false } if (S.tenaga >= tenagaMaks()) S.tT = kini(); S.tenaga -= n; siar('hud'); return true }

/* ---------- soalan dalam permainan ---------- */
export async function stesenTenaga(habis) {
  let rantai = 0
  await sesiSoal({
    konteks: 'tenaga', tajuk: habis ? T('Tenaga habis. Isi semula?', 'Energi habis. Isi ulang?', 'Out of energy. Refill?') : T('Stesen Tenaga', 'Stasiun Energi', 'Power Station'), ikon: 'tenaga', tanpaHenti: true, bolehTutup: true,
    ganjaran: () => T('Setiap jawapan betul', 'Setiap jawaban benar', 'Each right answer') + ` ${warna('tenaga')} +${Math.min(8, 4 + rantai)}`,
    bilaJawab(ok) { if (!ok) { rantai = 0; return } const n = Math.min(8, 4 + rantai++); S.tenaga = Math.min(tenagaMaks() + 20, S.tenaga + n); tambahXp(1); simpan(); siar('hud'); siar('sampai', 'tenaga'); semakMisi(); return `+${n} ${T('tenaga', 'energi', 'energy')}${rantai > 1 ? ` · ${rantai} ${T('berturut-turut', 'beruntun', 'in a row')}` : ''}` }
  })
}
async function soalSiap(b) {
  const d = D(b), hadiah = Math.max(40, Math.round(d.biaya * .15 / 10) * 10), kat = { rumah: 'rumah', niaga: 'niaga' }[d.kat] || 'awam'
  const r = await sesiSoal({ konteks: kat, tajuk: T('Soalan Arkitek', 'Soal Arsitek', 'Architect Question') + ` · ${d.nama}`, ikon: 'otak', ganjaran: T('Betul: bonus perasmian', 'Benar: bonus peresmian', 'Right: opening bonus') + ` ${warna('duit')} +${angka(hadiah)}` })
  if (r.betul) { beri([['duit', hadiah], ['xp', 4]], b, tinggiB(b.j) * .6); rai() }
}

/* ---------- ketuk bangunan ---------- */
export function ketukB(b) {
  const d = D(b), k = keadaan(b, adaJalan), [x, z] = pusat(b), y = Math.min(5, tinggiB(b.j)) * .7
  if (k === 'bina') {
    if (!guna()) return
    b.s++; lantun(b); bunyi('bina'); beri([['xp', 1]], b, y)
    if (sudah(b)) {
      b.t = kini(); S.stat.bina++; lantun(b, 'siap'); bunyi('siap'); beri([['xp', d.langkah]], b, y)
      if (d.pop) apung(x, y + 1, z, `+${popRumah(b)} ${T('penduduk', 'penduduk', 'residents')}`, '#FFC2A3')
      if (d.had) apung(x, y + 1, z, `+${d.had} ${T('had penduduk', 'batas penduduk', 'resident limit')}`, '#A6FFF0')
      if (d.simpan) apung(x, y + 1, z, `+${d.simpan} ${T('ruang simpan', 'ruang simpan', 'storage')}`, '#FFE2B0')
      if (d.tenaga) apung(x, y + 1, z, `+${d.tenaga} ${T('had tenaga', 'batas energi', 'max energy')}`, '#A6FFF0')
      isiHidup(pop()); siar('hud'); setTimeout(() => dialogBuka() || soalSiap(b), 950)
    }
    return
  }
  if (k === 'tiadaJalan') { toast(T('Bina jalan sampai menyentuh bangunan ini', 'Bangun jalan sampai menempel ke bangunan ini', 'Build a road that touches this building'), 'jalanX'); return siar('info', b) }
  if (k === 'sewa' || k === 'untung') {
    if (!guna()) return
    const n = hasilDuit(b), h = [['duit', n], ['xp', k === 'sewa' ? 1 : 3]]; b.t = kini(); if (k === 'untung') { b.a = 0; S.stat.niaga++ } else S.stat.sewa++
    const kol = jatuhKoleksi(); if (kol) h.push(kol)
    lantun(b); bunyi('tuai'); apung(x, y + .8, z, '+' + angka(n), '#FFD86A'); return beri(h, b, y)
  }
  if (k === 'perluBarang') {
    if (S.barang < d.barang) { bunyi('tolak'); siar('goncang', 'pBarang'); return toast(T(`Perlu ${d.barang} barang. Tuai kebun atau pesan melalui kapal`, `Perlu ${d.barang} barang. Panen kebun atau pesan lewat kapal`, `Needs ${d.barang} goods. Harvest crops or order by ship`), 'barang') }
    S.barang -= d.barang; b.a = 1; b.t = kini(); lantun(b); bunyi('letak'); apung(x, y + .8, z, `−${d.barang}`, '#FFE2B0'); simpan(); siar('hud'); return
  }
  if (k === 'kosong') return dagangan.benih ? tanam(b, dagangan.benih) : siar('pilihTanaman', b)
  if (k === 'masak' || k === 'layu') {
    const t = TANAMAN[b.c]; if (S.barang >= simpanMaks()) { bunyi('tolak'); siar('goncang', 'pBarang'); return toast(T('Gudang penuh. Hantar barang ke kedai atau bina Gudang Pintar', 'Gudang penuh. Kirim barang ke toko atau bangun Gudang Pintar', 'Storage full. Supply shops or build a Smart Warehouse'), 'barang') }
    if (!guna()) return
    const n = Math.round(t.hasil * (k === 'layu' ? .5 : 1)), h = [['barang', Math.min(n, simpanMaks() - S.barang)], ['xp', t.xp]], kol = jatuhKoleksi(); if (kol) h.push(kol)
    b.c = null; b.t = 0; S.stat.tuai++; lantun(b); bunyi('tuai'); apung(x, 1.2, z, '+' + n, '#FFE2B0'); return beri(h, b, .6)
  }
  siar('info', b)
}
export function tanam(b, c) {
  const t = TANAMAN[c]; if (!bayar(t.biaya)) { dagangan.benih = null; siar('benih'); return }
  b.c = c; b.t = kini(); lantun(b); bunyi('letak'); dagangan.benih = c; siar('benih'); simpan(); siar('hud')
}

/* ---------- koleksi ---------- */
function jatuhKoleksi() {
  if (Math.random() > .13) return null
  const semua = KOLEKSI.flatMap(k => k.isi.map(i => i[0])), kurang = semua.filter(i => !S.koleksi[i]), p = Math.random() < .6 && kurang.length ? kurang : semua, i = p[Math.random() * p.length | 0]
  S.koleksi[i] = (S.koleksi[i] || 0) + 1; const nama = KOLEKSI.flatMap(k => k.isi).find(a => a[0] === i)[1]; setTimeout(() => toast(T('Barang koleksi: ', 'Barang koleksi: ', 'Collectible: ') + nama), 500); return ['koleksi', 1, i]
}
export function tukarKoleksi(k) { if (!k.isi.every(i => S.koleksi[i[0]])) return; k.isi.forEach(i => S.koleksi[i[0]]--); S.stat.koleksi++; S.kristal += 4; S.duit += 300 + 60 * S.lv; tambahXp(20); bunyi('naik'); rai(); simpan(); siar('hud'); semakMisi() }

/* ---------- letak & jual ---------- */
export function bolehBeli(j) {
  const d = BANGUNAN[j]
  if (S.lv < d.lv) return T(`Buka pada Tahap ${d.lv}`, `Terbuka di Level ${d.lv}`, `Unlocks at Level ${d.lv}`)
  if (d.maks && bilang(j) >= d.maks) return T('Sudah cukup', 'Sudah maksimum', 'Limit reached')
  if (d.perlu && pop() < d.perlu) return T(`Perlu ${d.perlu} penduduk`, `Perlu ${d.perlu} penduduk`, `Needs ${d.perlu} residents`)
  if (d.pop && popRancang() + d.pop > hadPop()) return T('Had penduduk penuh. Bina bangunan awam', 'Batas penduduk penuh. Bangun bangunan publik', 'Resident limit full. Build public buildings')
  return ''
}
export function letakBaharu(j, x, z, r) {
  const d = BANGUNAN[j], x2 = bolehBeli(j); if (x2) { bunyi('tolak'); toast(x2); return false }
  if (!boleh(j, x, z)) { bunyi('tolak'); return false }
  if (!bayar(d.biaya)) return false
  if (j === 'jalan') { letakJalan(x, z); bunyi('letak'); isiHidup(pop()) } else {
    const b = { i: S.nid++, j, x, z, r, s: 0, l: 1, t: kini() }; tambahB(b); bunyi('letak'); if (d.bonus) { const [a, c] = pusat(b); apung(a, 1, c, `+${d.bonus}%`, '#A6FFF0'); tambahXp(1) }
    if (d.langkah && sisiJalan(j, x, z) < 0 && d.kat !== 'ladang') toast(T('Bangunan ini belum menyentuh jalan', 'Bangunan ini belum menempel ke jalan', 'This building does not touch a road yet'), 'jalanX')
  }
  simpan(); siar('hud'); semakMisi(); return true
}
export const hargaJual = b => Math.round(D(b).biaya * .5)
export function jual(b) { S.duit += hargaJual(b); buangB(b); bunyi('syiling'); isiHidup(pop()); simpan(); siar('hud') }
export function jualJalan(x, z) { if (buangJalan(x, z)) { S.duit += 5; bunyi('letak'); isiHidup(pop()); simpan(); siar('hud') } }
export function naikTaraf(b) { if (b.l >= 3) return; const beza = D(b).pop ? Math.round(D(b).pop * .3) : 0; if (beza && popRancang() + beza > hadPop()) return toast(T('Had penduduk penuh. Bina bangunan awam', 'Batas penduduk penuh. Bangun bangunan publik', 'Resident limit full. Build public buildings'), 'orang'); if (!bayar(hargaNaik(b))) return; b.l++; lantun(b, 'siap'); bunyi('siap'); beri([['xp', 6 * b.l]], b); siar('info', b) }
export const kosSegera = b => Math.max(1, Math.ceil((D(b).langkah - b.s) / 3))
export function siapSegera(b) { const n = kosSegera(b); if (S.kristal < n) { bunyi('tolak'); return toast(T('Kristal belum cukup', 'Kristal belum cukup', 'Not enough crystals'), 'kristal') } S.kristal -= n; b.s = D(b).langkah - 1; S.tenaga++; ketukB(b) }

/* ---------- tanah baharu ---------- */
export function papanTanah() {
  for (const k of penanda.keys()) if (k.startsWith('t')) penanda.delete(k)
  if (K !== S) return
  const a = new Set(S.tanah)
  for (let z = 0; z < NBLOK; z++) for (let x = 0; x < NBLOK; x++) {
    const i = x + z * NBLOK; if (a.has(i)) continue
    if ((x && a.has(i - 1)) || (x < NBLOK - 1 && a.has(i + 1)) || a.has(i - NBLOK) || a.has(i + NBLOK)) penanda.set('t' + i, { x: (x + .5) * BLOK - 24, y: 1.1, z: (z + .5) * BLOK - 24, ikon: 'tanah', saiz: .92, malap: 1, ketuk: () => tawarTanah(i) })
  }
}
function tawarTanah(i) {
  const n = S.tanah.length - 4, h = hargaTanah(n), p = popTanah(n), okP = pop() >= p, okD = S.duit >= h
  const k = dialog(`<div class="ikonbesar">${warna('tanah')}</div><h2>${T('Buka tanah 8 × 8 petak', 'Buka lahan 8 × 8 petak', 'Unlock 8 × 8 tiles')}</h2><p>${T('Luasnya 64 petak. Jawab 3 soalan untuk dapat permit tanah.', 'Luasnya 64 petak. Jawab 3 soal untuk mendapat izin lahan.', 'That is 64 tiles. Answer 3 questions to earn the land permit.')}</p>
    <ul class="syarat"><li class="${okD ? 'ok' : ''}">${warna('duit')}${angka(h)}</li>${p ? `<li class="${okP ? 'ok' : ''}">${warna('orang')}${angka(pop())} / ${angka(p)}</li>` : ''}</ul><button class="utama" id="ya" ${okP && okD ? '' : 'disabled'}>${T('Ambil permit', 'Ambil izin', 'Get the permit')}</button>`, { kelas: 'kecil' })
  $('#ya', k).onclick = async () => {
    const r = await sesiSoal({ konteks: 'tanah', tajuk: T('Permit Tanah', 'Izin Lahan', 'Land Permit'), ikon: 'tanah', n: 3, sampaiBetul: true, bolehTutup: true, ganjaran: T('Kumpul 3 jawapan betul', 'Kumpulkan 3 jawaban benar', 'Collect 3 right answers') })
    if (r.betul < 3 || !bayar(h)) return
    bukaTanah(i); bunyi('naik'); rai(); papanTanah(); beri([['xp', 15]], { x: (i % NBLOK + .5) * BLOK - 24, z: ((i / NBLOK | 0) + .5) * BLOK - 24 }, 1)
  }
}

/* ---------- kereta maglev & kapal ---------- */
export const masaKontrak = c => c && KONTRAK.find(k => k.id === c.id).masa
export const hal = c => { if (!c) return null; const l = (kini() - c.t) / 1000, m = masaKontrak(c); return { lepas: l, tinggal: m - l } }
export const tiba = c => c && hal(c).tinggal <= 0
export const nilaiKontrak = k => k.jenis === 'jual' ? Math.round(k.barang * k.duit * (1 + S.lv * .03)) : k.barang * k.duit
export function hantar(k) {
  if (k.jenis === 'jual') { if (S.barang < k.barang) { bunyi('tolak'); siar('goncang', 'pBarang'); return toast(T('Barang belum cukup', 'Barang belum cukup', 'Not enough goods'), 'barang') } S.barang -= k.barang; S.kereta = { id: k.id, t: kini(), n: nilaiKontrak(k) } }
  else { if (!bayar(nilaiKontrak(k))) return; S.kapal = { id: k.id, t: kini(), n: k.barang } }
  S.stat.kereta++; bunyi('kereta'); tutup(); simpan(); siar('hud'); semakMisi()
}
export async function terima(jenis, tempat) {
  const c = S[jenis]; if (!tiba(c)) return
  S[jenis] = null; simpan()
  const jd = jenis === 'kereta' ? 'duit' : 'barang', r = await sesiSoal({ konteks: 'dagang', tajuk: jenis === 'kereta' ? T('Maglev sudah pulang', 'Maglev sudah pulang', 'The maglev is back') : T('Kapal sudah berlabuh', 'Kapal sudah berlabuh', 'The ship has docked'), ikon: jd, ganjaran: `${warna(jd)} ${angka(c.n)} · ${T('betul', 'benar', 'right')} = ${angka(Math.round(c.n * 1.5))}` })
  const n = Math.round(c.n * (r.betul ? 1.5 : 1)); if (jd === 'barang' && S.barang + n > simpanMaks()) toast(T('Sebahagian barang tidak muat dalam gudang', 'Sebagian barang tidak muat di gudang', 'Some goods did not fit in storage'), 'barang')
  beri([[jd, n], ['xp', 6]], tempat, 2)
}

/* ---------- acara: dron nakal & warga bertanya ---------- */
let acaraLepas = performance.now()
export function kemasAcara() {
  if (K !== S || dialogBuka() || document.hidden || !S.misi.includes('niaga1')) { acaraLepas = Math.max(acaraLepas, performance.now() - 45000); return }
  if (dronAcara && !cari(dronAcara.id)) setDron(0)
  if (dronAcara || penanda.has('warga') || performance.now() - acaraLepas < 70000) return
  acaraLepas = performance.now()
  const calon = S.b.filter(b => sudah(b) && ['rumah', 'niaga', 'awam'].includes(D(b).kat)); if (!calon.length) return
  const b = calon[Math.random() * calon.length | 0]
  if (S.lv >= 2 && Math.random() < .55) { setDron(b.i); toast(T('Dron nakal masuk ke kota. Tangkap!', 'Drone nakal masuk ke kota. Tangkap!', 'A rogue drone is in the city. Catch it!'), 'dron') }
  else { const [x, z] = pusat(b); penanda.set('warga', { x, y: Math.min(7, tinggiB(b.j)) + 1.1, z, ikon: 'otak', teks: T('Warga bertanya', 'Warga bertanya', 'A resident asks'), ketuk: () => warga(b) }) }
}
async function warga(b) {
  penanda.delete('warga'); const n = 60 + 15 * S.lv, r = await sesiSoal({ konteks: 'acara', tajuk: T('Bantu warga kota', 'Bantu warga kota', 'Help a resident'), ikon: 'bantu', bolehTutup: true, ganjaran: `${warna('duit')} +${angka(n)} ${warna('tenaga')} +3` }); acaraLepas = performance.now()
  if (r.betul) { S.tenaga += 3; beri([['duit', n], ['xp', 4]], b, 2) }
}
export async function tangkapDron() {
  const b = dronAcara && cari(dronAcara.id); if (!b) return
  const ganda = S.b.some(q => q.j === 'polis' && sudah(q)) ? 2 : 1, n = (90 + 20 * S.lv) * ganda
  const r = await sesiSoal({ konteks: 'acara', tajuk: T('Godam dron nakal', 'Retas drone nakal', 'Hack the rogue drone'), ikon: 'dron', bolehTutup: true, ganjaran: `${warna('duit')} +${angka(n)}${ganda > 1 ? ' · ' + T('bonus polis dron', 'bonus polisi drone', 'drone police bonus') : ''}` }); acaraLepas = performance.now()
  if (r.batal) return; setDron(0)
  if (r.betul) { S.stat.dron++; rai(innerWidth / 2, innerHeight * .4, 50); beri([['duit', n], ['xp', 5]], b, 2) } else toast(T('Dron terlepas. Ia akan kembali', 'Drone lolos. Ia akan kembali', 'The drone got away. It will be back'), 'dron')
}

/* ---------- pangkat ---------- */
export async function ujianPangkat() {
  const p = PANGKAT[S.pangkat + 1]; if (!p || pop() < p.pop) return
  const r = await sesiSoal({ konteks: ['rumah', 'niaga', 'awam', 'dagang'][S.pangkat % 4], tajuk: T('Ujian Jawatan', 'Ujian Jabatan', 'Promotion Test') + ` · ${p.nama}`, ikon: 'xp', n: 5, bolehTutup: true, ganjaran: T('Lulus dengan 4 daripada 5', 'Lulus dengan 4 dari 5', 'Pass with 4 out of 5') })
  if (r.jumlah < 5) return
  if (r.betul < 4) return toast(T(`${r.betul} betul daripada 5. Cuba lagi bila sedia`, `${r.betul} benar dari 5. Coba lagi kalau siap`, `${r.betul} right out of 5. Try again when ready`))
  S.pangkat++; S.duit += p.duit; S.kristal += p.kristal; bunyi('naik'); tambahXp(20); simpan(); siar('hud'); siar('pangkat', p); semakMisi()
}
/* ---------- misi ---------- */
let dalamSemak = false
export function semakMisi() {
  if (dalamSemak || !S.mula) return; dalamSemak = true
  for (const m of misiAktif()) { const [a, b] = kemajuan(m); if (a >= b) { S.misi.push(m.id); const h = m.hadiah; if (h.duit) S.duit += h.duit; if (h.kristal) S.kristal += h.kristal; if (h.barang) S.barang = Math.min(simpanMaks(), S.barang + h.barang); bunyi('siap'); siar('misiSiap', m); if (h.xp) tambahXp(h.xp) } }
  dalamSemak = false; simpan(); siar('misi'); siar('hud')
}
