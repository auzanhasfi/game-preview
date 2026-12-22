/* HUD dan semua panel */
import { T, angka, lamaMasa, LOKAL, lokal, tukarBahasa } from './00-bahasa.js'
import { BANGUNAN, KATEGORI, TANAMAN, KONTRAK, PANGKAT, KOLEKSI, JIRAN, PULIH } from './01-data.js'
import { S, D, sudah, keadaan, pop, hadPop, simpanMaks, tenagaMaks, xpKe, hasilDuit, bonusHias, hargaNaik, tinggal, masaPenuh, misiAktif, kemajuan, bila, simpan, mulaSemula, popRumah, kemasTenaga, naikFaktor } from './09-simpan.js'
import { warna, garis } from './04-ikon.js'
import { TOPIK } from './02-soal.js'
import { $, $$, dialog, tutup, toast, esc, dialogBuka } from './13-dialog.js'
import { bunyi, setBunyi } from './03-bunyi.js'
import * as A from './14-aksi.js'
import { adaJalan, K } from './10-kota.js'
import { belumSampai, bonus, peringkatBonus, namaBonus, sasarBonus, rai } from './12-lapis.js'
import { lawat, pulang, dilawat, bakiBantu, rehat } from './15-jiran.js'
import { gambarKecil } from './17-gambar.js'
import { setKualiti, kualiti, pandang } from './05-render.js'
import { mulaLetak, setAlat, alat } from './18-input.js'
const wajah = (i, k = '') => `<i class="wajah ${k}" style="background-position:${i % 3 * 50}% ${i > 2 ? 100 : 0}%"></i>`
export const NIRA = `<svg class="nira" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4v8" stroke="#33425A" stroke-width="3"/><circle cx="32" cy="5" r="4" fill="#FF7A4D"/><rect x="2" y="26" width="8" height="16" rx="4" fill="#FF7A4D"/><rect x="54" y="26" width="8" height="16" rx="4" fill="#FF7A4D"/><rect x="7" y="11" width="50" height="44" rx="19" fill="#F6F3EC"/><rect x="13" y="19" width="38" height="26" rx="12" fill="#10243A"/><ellipse cx="24" cy="31" rx="3.600" ry="5" fill="#2BE0C8"/><ellipse cx="40" cy="31" rx="3.600" ry="5" fill="#2BE0C8"/><path d="M27 39q5 3.500 10 0" stroke="#2BE0C8" stroke-width="2.200" fill="none" stroke-linecap="round"/></svg>`

export function binaHud() {
  $('#hud').innerHTML = `
  <button id="pLv" class="profil" data-b="profil">${wajah(5)}<span class="lv"></span><span class="nm"><b id="nmKota"></b><small id="nmPangkat"></small><i class="bar"><i id="barXp"></i></i></span></button>
  <div class="sumber">
    <button class="pil" id="pDuit" data-b="infoDuit">${warna('duit')}<b></b></button>
    <button class="pil" id="pKristal" data-b="infoKristal">${warna('kristal')}<b></b></button>
    <button class="pil isi" id="pBarang" data-b="dagang">${warna('barang')}<b></b><i class="bar"><i></i></i></button>
    <button class="pil isi" id="pTenaga" data-b="tenaga">${warna('tenaga')}<b></b><i class="bar"><i></i></i><em>${garis('tambah')}</em></button>
    <button class="pil isi" id="pOrang" data-b="infoOrang">${warna('orang')}<b></b><i class="bar"><i></i></i></button>
  </div>
  <div class="kanan">
    <button class="bulat" data-b="tetapan" aria-label="${T('Tetapan', 'Pengaturan', 'Settings')}">${garis('tetapan')}</button>
    <button class="bulat" data-b="cahaya" id="bCahaya"></button>
    <button class="bulat" data-b="senyap" id="bSenyap"></button>
  </div>
  <div id="misi"></div>
  <div id="bonus" hidden><span></span><i class="bar"><i></i></i></div>
  <div id="bawah">
    <div class="alat">
      <button data-b="alat-pindah" id="aPindah">${garis('pindah')}<span>${T('Pindah', 'Pindah', 'Move')}</span></button>
      <button data-b="alat-jual" id="aJual">${garis('jual')}<span>${T('Jual', 'Jual', 'Sell')}</span></button>
      <button data-b="koleksi" id="bKoleksi">${garis('koleksi')}<span>${T('Koleksi', 'Koleksi', 'Collect')}</span></button>
      <button data-b="rapor">${garis('rapor')}<span>${T('Rapor', 'Rapor', 'Report')}</span></button>
      <button data-b="jiran" id="bJiran">${garis('jiran')}<span>${T('Jiran', 'Tetangga', 'Friends')}</span></button>
    </div>
    <div id="jiran"></div>
    <button id="bBina" data-b="bina">${garis('bina')}<span>${T('Bina', 'Bangun', 'Build')}</span></button>
  </div>
  <div id="laci" hidden></div><div id="letak" hidden></div><div id="maklumat" hidden></div><div id="lawat" hidden></div>
  <div id="nira" hidden></div>`
  lukisJiran(); lukisCahaya(); hud(); misi()
  setInterval(() => { const s = kemasTenaga(); const e = $('#pTenaga'); e.title = s ? `+1 ${T('dalam', 'dalam', 'in')} ${lamaMasa(s)}` : ''; if (!$('#maklumat').hidden) kemasMaklumat() }, 1000)
}
const set = (id, teks, u) => { const e = $(id), b = $('b', e); if (b.textContent !== teks) b.innerHTML = teks.replace(/\/.*/, '<i>$&</i>'); if (u !== undefined) { const f = $('.bar i', e); f.style.width = Math.max(0, Math.min(100, u * 100)) + '%' } }
export function hud() {
  if (!$('#pDuit')) return
  const du = S.duit - belumSampai.duit; set('#pDuit', innerWidth < 441 && du >= 1e5 ? angka(Math.floor(du / 1000)) + T('k', ' rb', 'k') : angka(du)); set('#pKristal', angka(S.kristal)); const br = Math.max(0, S.barang - belumSampai.barang); set('#pBarang', `${angka(br)}/${angka(simpanMaks())}`, br / simpanMaks())
  set('#pTenaga', `${S.tenaga}/${tenagaMaks()}`, S.tenaga / tenagaMaks()); $('#pTenaga').classList.toggle('kurang', S.tenaga < 4); const p = pop(), h = hadPop(); set('#pOrang', `${angka(p)}/${angka(h)}`, p / h); $('#pOrang').classList.toggle('kurang', p >= h * .95)
  $('.lv').textContent = S.lv; $('#nmKota').textContent = S.nama || T('Kota Baharu', 'Kota Baru', 'New City'); $('#nmPangkat').textContent = PANGKAT[S.pangkat].nama
  const a = xpKe(S.lv), b = xpKe(S.lv + 1); $('#barXp').style.width = (S.xp - a) / (b - a) * 100 + '%'
  const naik = PANGKAT[S.pangkat + 1]; $('#pLv').classList.toggle('sedia', !!naik && p >= naik.pop)
}
export function kemasBonus() {
  const e = $('#bonus'), ada = bonus.t > 0 && bonus.n > 2; if (e.hidden === ada) e.hidden = !ada
  if (ada) { const p = peringkatBonus(); $('span', e).textContent = p ? namaBonus(p) : T('Kutip berterusan', 'Ambil terus', 'Keep collecting'); $('.bar i', e).style.width = Math.min(100, bonus.n / sasarBonus() * 100) + '%'; e.style.opacity = Math.min(1, bonus.t * 1.5) }
}
bila('bonus', (p, n) => { const d = n * (4 + S.lv) * p; S.duit += d; bunyi('bonus'); toast(`${namaBonus(p)}! ${T('Bonus kutipan', 'Bonus koleksi', 'Streak bonus')} +${angka(d)}`, 'duit'); hud(); simpan() })
bila('hud', hud); bila('sampai', j => { hud(); const id = { duit: 'pDuit', barang: 'pBarang', xp: 'pLv', kristal: 'pKristal', tenaga: 'pTenaga' }[j], e = id && $('#' + id); if (e) { e.classList.remove('denyut'); void e.offsetWidth; e.classList.add('denyut') } })
bila('goncang', id => { const e = $('#' + id); e.classList.remove('goncang'); void e.offsetWidth; e.classList.add('goncang') })

/* ---------- misi ---------- */
export function misi() {
  const e = $('#misi'); if (!e) return
  e.innerHTML = misiAktif().map(m => { const [a, b] = kemajuan(m), u = a / b; return `<button data-misi="${m.id}" aria-label="${esc(m.nama)}"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/><circle cx="24" cy="24" r="21" class="isi" stroke-dasharray="${u * 132} 132"/></svg>${garis(m.ikon)}<span><b>${m.nama}</b><small>${angka(a)} / ${angka(b)}</small></span></button>` }).join('')
}
bila('misi', misi); bila('dialog', () => tutupMaklumat())
const ganjaran = h => [['duit', h.duit], ['kristal', h.kristal], ['barang', h.barang], ['xp', h.xp]].filter(a => a[1]).map(([k, n]) => `<span class="nilai">${warna(k)}${angka(n)}</span>`).join('')
bila('misiSiap', m => { const e = $('#misiSiap'); e.innerHTML = `${garis('ya')}<div><small>${T('Misi selesai', 'Misi selesai', 'Goal complete')}</small><b>${m.nama}</b><div>${ganjaran(m.hadiah)}</div></div>`; e.className = 'ada'; clearTimeout(e._t); e._t = setTimeout(() => e.className = '', 3400) })

/* ---------- laci bina ---------- */
let katKini = 'rumah'
export const laciBuka = () => !$('#laci').hidden
export function bukaLaci(k = katKini) {
  katKini = k; tutupMaklumat(); setAlat(null); A.dagangan.benih = null; benih()
  const e = $('#laci'); e.hidden = false; document.body.classList.add('membina')
  e.innerHTML = `<div class="tab">${KATEGORI.map(([id, n, ik]) => `<button data-kat="${id}" class="${id === k ? 'on' : ''}">${garis(ik)}<span>${n}</span></button>`).join('')}<button class="tutup" data-b="tutupLaci" aria-label="${T('Tutup', 'Tutup', 'Close')}">${garis('tutup')}</button></div>
  <div class="rak">${Object.values(BANGUNAN).filter(d => d.kat === k).sort((a, b) => a.lv - b.lv).map(d => { const x = A.bolehBeli(d.id), kunci = S.lv < d.lv; return `<button class="barangan ${x ? 'sekat' : ''}" data-bina="${d.id}"><span class="gb">${gambarKecil[d.id] ? `<img src="${gambarKecil[d.id]}" alt="">` : ''}${kunci ? `<i>${garis('kunci')}</i>` : ''}</span><b>${d.nama}</b><small>${x || ringkas(d)}</small><span class="harga ${S.duit < d.biaya ? 'mahal' : ''}">${warna('duit')}${angka(d.biaya)}</span></button>` }).join('')}</div>`
}
function ringkas(d) {
  if (d.pop) return `+${d.pop} ${T('penduduk', 'penduduk', 'residents')} · ${angka(d.sewa)} ${T('duit setiap','koin tiap','coins every')} ${lamaMasa(d.masa)}`
  if (d.untung) return `${d.barang} ${T('barang', 'barang', 'goods')} ${T('jadi','jadi','into')} ${angka(d.untung)} ${T('duit','koin','coins')} · ${lamaMasa(d.masa)}`
  if (d.had) return `+${d.had} ${T('had penduduk', 'batas penduduk', 'resident limit')}`
  if (d.simpan) return `+${d.simpan} ${T('ruang simpan', 'ruang simpan', 'storage')}`
  if (d.tenaga) return `+${d.tenaga} ${T('had tenaga', 'batas energi', 'max energy')}`
  if (d.bonus) return `+${d.bonus}% ${T('untung sekitar', 'untung sekitar', 'nearby payout')}`
  return d.info || ''
}
export function tutupLaci() { $('#laci').hidden = true; document.body.classList.remove('membina') }

/* ---------- bar letak ---------- */
export function barLetak(o) {
  const e = $('#letak'); if (!o) { e.hidden = true; document.body.classList.remove('meletak'); return }
  tutupLaci(); document.body.classList.add('meletak'); const d = BANGUNAN[o.j]; e.hidden = false
  e.innerHTML = `<span class="gb"><img src="${gambarKecil[o.j] || ''}" alt=""></span><div><b>${d.nama}</b><small>${o.pindah ? T('Pilih tapak baharu', 'Pilih tempat baru', 'Choose a new spot') : o.j === 'jalan' ? T('Seret di atas rumput untuk membina jalan', 'Geser di atas rumput untuk membuat jalan', 'Drag over the grass to build road') : o.sentuh ? T('Ketuk tapak, kemudian tekan tanda betul', 'Ketuk tempatnya, lalu tekan centang', 'Tap a spot, then press the tick') : T('Klik tapak. Tekan R untuk pusing', 'Klik tempatnya. Tekan R untuk memutar', 'Click a spot. Press R to rotate')}</small></div>
  ${o.j === 'jalan' ? '' : `<button class="bulat" data-b="pusing" aria-label="${T('Pusing', 'Putar', 'Rotate')}">${garis('pusing')}</button>${o.sentuh ? `<button class="bulat ya" data-b="sahLetak" aria-label="${T('Letak', 'Taruh', 'Place')}">${garis('ya')}</button>` : ''}`}<button class="bulat batal" data-b="batalLetak" aria-label="${T('Selesai', 'Selesai', 'Done')}">${garis('tutup')}</button>`
}
export function barAlat(a) {
  $('#aPindah').classList.toggle('on', a === 'pindah'); $('#aJual').classList.toggle('on', a === 'jual'); const e = $('#letak')
  if (!a) { if (!document.body.classList.contains('meletak')) e.hidden = true; return }
  tutupMaklumat(); e.hidden = false; e.innerHTML = `<div><b>${a === 'pindah' ? T('Mod pindah', 'Mode pindah', 'Move mode') : T('Mod jual', 'Mode jual', 'Sell mode')}</b><small>${a === 'pindah' ? T('Ketuk bangunan yang mahu dipindahkan', 'Ketuk bangunan yang mau dipindahkan', 'Tap the building you want to move') : T('Ketuk bangunan atau jalan untuk menjualnya', 'Ketuk bangunan atau jalan untuk menjualnya', 'Tap a building or road to sell it')}</small></div><button class="bulat batal" data-b="tutupAlat" aria-label="${T('Selesai', 'Selesai', 'Done')}">${garis('tutup')}</button>`
}
/* benih aktif */
function benih() {
  const e = $('#letak'), c = A.dagangan.benih; if (!c) { if (!alat() && !document.body.classList.contains('meletak')) e.hidden = true; return }
  e.hidden = false; e.innerHTML = `<span class="gb">${warna(c)}</span><div><b>${T('Menanam', 'Menanam', 'Planting')} ${TANAMAN[c].nama}</b><small>${T('Ketuk petak kosong yang lain', 'Ketuk petak kosong lainnya', 'Tap other empty plots')}</small></div><button class="bulat batal" data-b="tutupBenih" aria-label="${T('Selesai', 'Selesai', 'Done')}">${garis('tutup')}</button>`
}
bila('benih', benih)
bila('pilihTanaman', b => {
  const k = dialog(`<h2>${T('Apa yang mahu ditanam?', 'Mau tanam apa?', 'What will you plant?')}</h2><div class="tanaman">${Object.entries(TANAMAN).map(([c, t]) => `<button data-c="${c}" ${S.lv < t.lv ? 'disabled' : ''}>${warna(c)}<b>${t.nama}</b><small>${S.lv < t.lv ? T('Tahap', 'Level', 'Level') + ' ' + t.lv : lamaMasa(t.masa)}</small><span class="nilai">${warna('barang')}+${t.hasil}</span><span class="harga">${warna('duit')}${t.biaya}</span></button>`).join('')}</div>`, { kelas: 'lebar' })
  $$('[data-c]', k).forEach(e => e.onclick = () => { tutup(); A.tanam(b, e.dataset.c) })
})

/* ---------- maklumat bangunan ---------- */
let bKini = null
export function tutupMaklumat() { bKini = null; $('#maklumat').hidden = true }
function kemasMaklumat() { const b = bKini, e = $('#mMasa'); if (!b || !e) return; const s = tinggal(b), m = masaPenuh(b); $('span', e).textContent = s ? lamaMasa(s) : T('Sedia dikutip', 'Siap diambil', 'Ready'); $('.bar i', e).style.width = (1 - s / m) * 100 + '%' }
bila('info', b => {
  const d = D(b), k = keadaan(b, adaJalan); bKini = b; const e = $('#maklumat'); e.hidden = false
  const baris = []
  if (d.pop) baris.push([T('Penduduk', 'Penduduk', 'Residents'), popRumah(b)]); if (d.had) baris.push([T('Had penduduk', 'Batas penduduk', 'Resident limit'), '+' + d.had]); if (d.sewa || d.untung) { baris.push([d.sewa ? T('Sewa', 'Sewa', 'Rent') : T('Untung', 'Untung', 'Profit'), warna('duit') + angka(hasilDuit(b))]); baris.push([T('Bonus hiasan', 'Bonus hiasan', 'Decor bonus'), '+' + bonusHias(b) + '%']) } if (d.barang) baris.push([T('Barang sekali niaga', 'Barang sekali usaha', 'Goods per run'), d.barang]); if (d.simpan) baris.push([T('Ruang simpan', 'Ruang simpan', 'Storage'), '+' + d.simpan]); if (d.tenaga) baris.push([T('Had tenaga', 'Batas energi', 'Max energy'), '+' + d.tenaga]); if (d.bonus) baris.push([T('Bonus sekitar', 'Bonus sekitar', 'Nearby bonus'), `+${d.bonus}% · ${d.jarak} ${T('petak', 'petak', 'tiles')}`])
  const bolehNaik = (d.sewa || d.untung) && sudah(b) && b.l < 3
  e.innerHTML = `<span class="gb"><img src="${gambarKecil[b.j] || ''}" alt=""></span><div class="tengah"><b>${d.nama}${d.sewa || d.untung ? ` <em>${T('Tahap', 'Level', 'Level')} ${b.l}</em>` : ''}</b>${k === 'tiadaJalan' ? `<p class="awas">${T('Belum menyentuh jalan', 'Belum menempel ke jalan', 'Not touching a road')}</p>` : d.info ? `<p>${d.info}</p>` : ''}<dl>${baris.map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('')}</dl>${['tunggu', 'niaga', 'tumbuh'].includes(k) ? `<div id="mMasa"><i class="bar"><i></i></i><span></span></div>` : ''}</div>
  <div class="tindak">${bolehNaik ? `<button class="utama" data-m="naik">${garis('naiktaraf')}${T('Naik taraf', 'Tingkatkan', 'Upgrade')} ${warna('duit')}${angka(hargaNaik(b))}</button>` : ''}${k === 'bina' ? `<button class="utama" data-m="segera">${T('Siapkan', 'Selesaikan', 'Finish')} ${warna('kristal')}${A.kosSegera(b)}</button>` : ''}<button data-m="pindah">${garis('pindah')}${T('Pindah', 'Pindah', 'Move')}</button><button data-m="jual">${garis('jual')}+${angka(A.hargaJual(b))}</button></div><button class="tutup" data-b="tutupMaklumat" aria-label="${T('Tutup', 'Tutup', 'Close')}">${garis('tutup')}</button>`
  kemasMaklumat()
})
export function sahJual(b) {
  const k = dialog(`<h2>${T('Jual', 'Jual', 'Sell')} ${D(b).nama}?</h2><p>${T('Bangunan ini akan dirobohkan. Kamu dapat balik', 'Bangunan ini akan dibongkar. Kamu mendapat kembali', 'This building will be removed. You get back')} <span class="nilai">${warna('duit')}${angka(A.hargaJual(b))}</span></p><div class="dua"><button data-tutup>${T('Batal', 'Batal', 'Cancel')}</button><button class="bahaya" id="ya">${T('Jual', 'Jual', 'Sell')}</button></div>`, { kelas: 'kecil' })
  $('#ya', k).onclick = () => { tutup(); tutupMaklumat(); A.jual(b) }
}

/* ---------- jiran ---------- */
function lukisJiran() { $('#jiran').innerHTML = JIRAN.map(j => `<button data-jiran="${j.id}">${wajah(j.wajah)}<b>${j.nama}</b><small>${T('Tahap', 'Level', 'Level')} ${j.tahap}</small>${bakiBantu(j.id) ? '<i class="titik"></i>' : ''}</button>`).join('') }
bila('lawat', j => {
  document.body.classList.toggle('melawat', !!j); tutupMaklumat(); tutupLaci(); setAlat(null); lukisJiran(); const e = $('#lawat'); e.hidden = !j; if (!j) return
  const n = bakiBantu(j.id); e.innerHTML = `${wajah(j.wajah)}<div><b>${j.kota}</b><small>${n ? T(`Bantu ${n} kali lagi. Ketuk ikon hati`, `Bantu ${n} kali lagi. Ketuk ikon hati`, `Help ${n} more times. Tap a heart`) : `${T('Boleh bantu lagi dalam', 'Bisa bantu lagi dalam', 'Help again in')} ${lamaMasa(rehat(j.id))}`}</small></div><button class="utama" data-b="pulang">${garis('pulang')}${T('Pulang', 'Pulang', 'Go home')}</button>`
})

/* ---------- panel ---------- */
const panelJiran = () => { const k = dialog(`<h2>${T('Kota jiran', 'Kota tetangga', 'Neighbour cities')}</h2><p>${T('Jiran ini dikendalikan komputer. Bantu 5 kali setiap lawatan.', 'Tetangga ini dijalankan komputer. Bantu 5 kali tiap kunjungan.', 'These neighbours are run by the computer. Help 5 times per visit.')}</p><div class="senarai">${JIRAN.map(j => `<button data-jiran2="${j.id}">${wajah(j.wajah)}<span>${j.kota}<small>${T('Tahap', 'Level', 'Level')} ${j.tahap}</small></span>${garis('pulang', 'balik')}</button>`).join('')}</div>`, { kelas: 'kecil' }); $$('[data-jiran2]', k).forEach(e => e.onclick = () => { tutup(); lawat(e.dataset.jiran2) }) }
export function panelDagang(jenis = 'kereta') {
  const papar = jn => {
    const c = S[jn], jl = jn === 'kereta', h = A.hal(c)
    const k = dialog(`<div class="tabkecil"><button data-p="kereta" class="${jl ? 'on' : ''}">${garis('keretapi')}${T('Maglev: jual barang', 'Maglev: jual barang', 'Maglev: sell goods')}</button><button data-p="kapal" class="${jl ? '' : 'on'}">${garis('kapal')}${T('Kapal: beli barang', 'Kapal: beli barang', 'Ship: buy goods')}</button></div>
    ${c && h.tinggal > 0 ? `<div class="jalanan">${garis(jl ? 'keretapi' : 'kapal')}<b>${T('Sedang dalam perjalanan', 'Sedang dalam perjalanan', 'On the way')}</b><span id="dMasa">${lamaMasa(h.tinggal)}</span></div>` : c ? `<div class="jalanan"><b>${T('Sudah sampai', 'Sudah sampai', 'Arrived')}</b><button class="utama" id="terima">${T('Ambil hasil', 'Ambil hasil', 'Collect')}</button></div>` : `<div class="senarai">${KONTRAK.filter(q => q.jenis === (jl ? 'jual' : 'beli')).map(q => `<button data-k="${q.id}" ${S.lv < q.lv ? 'disabled' : ''}><span class="nilai">${jl ? warna('barang') + q.barang : warna('duit') + angka(A.nilaiKontrak(q))}</span><i class="anak">→</i><span class="nilai">${jl ? warna('duit') + angka(A.nilaiKontrak(q)) : warna('barang') + q.barang}</span><small>${S.lv < q.lv ? T('Tahap', 'Level', 'Level') + ' ' + q.lv : lamaMasa(q.masa)}</small></button>`).join('')}</div>`}
    <p class="nota">${T('Jawab soalan apabila ia pulang untuk dapat 1.5 kali ganda.', 'Jawab soal saat ia pulang untuk mendapat 1,5 kali lipat.', 'Answer the question when it returns to earn 1.5 times as much.')}</p>`, { kelas: 'sedang' })
    $$('[data-p]', k).forEach(e => e.onclick = () => papar(e.dataset.p)); $$('[data-k]', k).forEach(e => e.onclick = () => A.hantar(KONTRAK.find(q => q.id === e.dataset.k))); const t = $('#terima', k); if (t) t.onclick = () => { tutup(); A.terima(jn, null) }
    const j = setInterval(() => { const e = $('#dMasa'); if (!e || !S[jn]) return clearInterval(j); const s = A.hal(S[jn]).tinggal; if (s <= 0) { clearInterval(j); papar(jn) } else e.textContent = lamaMasa(s) }, 1000)
  }; papar(jenis)
}
function panelProfil() {
  const p = PANGKAT[S.pangkat], n = PANGKAT[S.pangkat + 1], q = pop()
  const k = dialog(`<div class="kepalaProfil">${wajah(5, 'besar')}<div><h2>${p.nama}</h2><p>${p.wilayah} ${esc(S.nama)}</p></div></div><ol class="tangga">${PANGKAT.map((a, i) => `<li class="${i < S.pangkat ? 'lepas' : i === S.pangkat ? 'kini' : ''}"><i>${i < S.pangkat ? garis('ya') : i + 1}</i><b>${a.nama}</b><small>${i ? angka(a.pop) + ' ' + T('penduduk', 'penduduk', 'residents') : T('Mula', 'Awal', 'Start')}</small></li>`).join('')}</ol>${n ? `<div class="naikjwt"><i class="bar"><i style="width:${Math.min(100, q / n.pop * 100)}%"></i></i><p>${q >= n.pop ? T(`Rakyat menyokong kamu menjadi ${n.nama}. Lulus ujian 5 soalan.`, `Warga mendukung kamu jadi ${n.nama}. Lulus ujian 5 soal.`, `The people back you as ${n.nama}. Pass a 5-question test.`) : T(`Perlu ${angka(n.pop - q)} penduduk lagi untuk menjadi ${n.nama}.`, `Perlu ${angka(n.pop - q)} penduduk lagi untuk jadi ${n.nama}.`, `${angka(n.pop - q)} more residents to become ${n.nama}.`)}</p><button class="utama" id="uji" ${q >= n.pop ? '' : 'disabled'}>${T('Mula Ujian Jawatan', 'Mulai Ujian Jabatan', 'Start Promotion Test')}</button></div>` : `<p>${T('Kamu memimpin seluruh negara. Teruskan membina!', 'Kamu memimpin seluruh negara. Terus membangun!', 'You lead the whole nation. Keep building!')}</p>`}`, { kelas: 'sedang' })
  const u = $('#uji', k); if (u) u.onclick = () => A.ujianPangkat()
}
bila('pangkat', p => { rai(innerWidth / 2, innerHeight * .4, 160); setTimeout(() => dialog(`<div class="kepalaProfil tengah">${wajah(5, 'besar')}</div><h2>${T('Tahniah', 'Selamat', 'Congratulations')}, ${p.nama}!</h2><p>${T(`${esc(S.nama)} kini bertaraf ${p.wilayah}.`, `${esc(S.nama)} sekarang berstatus ${p.wilayah}.`, `${esc(S.nama)} is now a ${p.wilayah}.`)}</p><div class="hadiah">${ganjaran({ duit: p.duit, kristal: p.kristal })}</div><button class="utama" data-tutup>${T('Teruskan', 'Lanjut', 'Continue')}</button>`, { kelas: 'kecil tengah' }), 300) })
bila('naikTahap', lv => { const baru = Object.values(BANGUNAN).filter(d => d.lv === lv), tnm = Object.values(TANAMAN).filter(t => t.lv === lv); bunyi('naik'); const e = () => { rai(); dialog(`<div class="lencana">${lv}</div><h2>${T('Tahap', 'Level', 'Level')} ${lv}</h2><p>${T('Tenaga penuh semula.', 'Energi terisi penuh.', 'Energy refilled.')}</p>${baru.length || tnm.length ? `<p class="kecilan">${T('Baharu dibuka', 'Baru terbuka', 'Newly unlocked')}</p><div class="baharu">${baru.map(d => `<span><img src="${gambarKecil[d.id] || ''}" alt="">${d.nama}</span>`).join('')}${tnm.map(t => `<span>${warna(Object.keys(TANAMAN).find(k => TANAMAN[k] === t))}${t.nama}</span>`).join('')}</div>` : ''}<div class="hadiah">${ganjaran({ duit: 100 * lv, kristal: 1 })}</div><button class="utama" data-tutup>${T('Teruskan', 'Lanjut', 'Continue')}</button>`, { kelas: 'kecil tengah' }) }; const tunggu = () => dialogBuka() ? setTimeout(tunggu, 500) : e(); setTimeout(tunggu, 1500) })
function panelKoleksi() { const k = dialog(`<h2>${T('Koleksi', 'Koleksi', 'Collections')}</h2><p>${T('Jatuh ketika mengutip hasil. Lengkapkan satu set untuk hadiah.', 'Jatuh saat mengambil hasil. Lengkapi satu set untuk hadiah.', 'They drop when you collect. Complete a set for a reward.')}</p>${KOLEKSI.map((s, i) => `<section class="set"><h3>${s.nama}<button data-s="${i}" ${s.isi.every(a => S.koleksi[a[0]]) ? '' : 'disabled'}>${T('Tukar', 'Tukar', 'Trade')} ${warna('kristal')}4</button></h3><div>${s.isi.map(([id, n, f]) => { const q = S.koleksi[id] || 0; return `<div class="${q ? '' : 'tiada'}">${garis(id)}<b>${n}${q > 1 ? ' ×' + q : ''}</b><small>${q ? f : '?'}</small></div>` }).join('')}</div></section>`).join('')}`, { kelas: 'lebar' }); $$('[data-s]', k).forEach(e => e.onclick = () => { A.tukarKoleksi(KOLEKSI[e.dataset.s]); panelKoleksi() }) }
function panelRapor() {
  const u = S.stat.soal ? Math.round(S.stat.betul / S.stat.soal * 100) : 0, isi = Object.keys(TOPIK).filter(t => S.topik[t])
  dialog(`<h2>${T('Rapor Matematik', 'Rapor Matematika', 'Maths Report')}</h2><div class="angkaBesar"><div><b>${angka(S.stat.betul)}</b><small>${T('jawapan betul', 'jawaban benar', 'right answers')}</small></div><div><b>${angka(S.stat.soal)}</b><small>${T('soalan dijawab', 'soal dijawab', 'questions answered')}</small></div><div><b>${u}%</b><small>${T('ketepatan', 'ketepatan', 'accuracy')}</small></div></div>${isi.length ? `<div class="topik">${isi.map(t => { const [a, b] = S.topik[t]; return `<div><span>${TOPIK[t]}</span><i class="bar"><i class="${a / b < .6 ? 'lemah' : ''}" style="width:${a / b * 100}%"></i></i><small>${a} / ${b}</small></div>` }).join('')}</div><p class="nota">${T('Topik yang kerap salah akan muncul lebih kerap.', 'Topik yang sering salah akan lebih sering muncul.', 'Topics you often miss will appear more often.')}</p>` : `<p>${T('Belum ada soalan dijawab. Cuba Stesen Tenaga dahulu.', 'Belum ada soal yang dijawab. Coba Stasiun Energi dulu.', 'No questions answered yet. Try the Power Station first.')}</p>`}`, { kelas: 'sedang' })
}
export const pilihTahap = () => `<div class="pilih" data-set="tahap">${[[1, T('Tahun 1–2', 'Kelas 1–2', 'Years 1–2'), T('tambah, tolak, darab mudah', 'tambah, kurang, kali mudah', 'adding, taking away, easy times')], [2, T('Tahun 3–4', 'Kelas 3–4', 'Years 3–4'), T('darab, bahagi, luas, pecahan', 'kali, bagi, luas, pecahan', 'times, sharing, area, fractions')], [3, T('Tahun 5–6', 'Kelas 5–6', 'Years 5–6'), T('peratus, purata, isi padu', 'persen, rata-rata, volume', 'percentages, averages, volume')]].map(([n, a, b]) => `<button data-v="${n}" class="${S.set.tahap === n ? 'on' : ''}"><b>${a}</b><small>${b}</small></button>`).join('')}</div>`
export function ikatTahap(k) { $$('[data-set=tahap] button', k).forEach(e => e.onclick = () => { S.set.tahap = +e.dataset.v; $$('[data-set=tahap] button', k).forEach(q => q.classList.toggle('on', q === e)); bunyi('ketuk'); simpan() }) }
export const pilihBahasa = () => `<label class="bahasa">${garis('globe')}<select id="bhs" aria-label="${T('Bahasa', 'Bahasa', 'Language')}">${LOKAL.map((l, i) => `<option value="${l}" ${l === lokal ? 'selected' : ''}>${['Bahasa Melayu', 'Bahasa Indonesia', 'English'][i]}</option>`).join('')}</select></label>`
function panelTetapan() {
  const sw = (id, n, v) => `<button class="suis ${v ? 'on' : ''}" data-suis="${id}" role="switch" aria-checked="${v}"><span>${n}</span><i></i></button>`
  const k = dialog(`<h2>${T('Tetapan', 'Pengaturan', 'Settings')}</h2><h3>${T('Tahap soalan', 'Tingkat soal', 'Question level')}</h3>${pilihTahap()}<h3>${T('Permainan', 'Permainan', 'Game')}</h3>${sw('bunyi', T('Kesan bunyi', 'Efek suara', 'Sound effects'), S.set.bunyi)}${sw('muzik', T('Muzik latar', 'Musik latar', 'Background music'), S.set.muzik)}${sw('kualiti', T('Grafik tinggi', 'Grafik tinggi', 'High graphics'), kualiti())}${pilihBahasa()}<p class="nota">${T('Kemajuan disimpan dalam pelayar ini. Bina jalan, rumah, dan kedai mengikut rentak sendiri.', 'Kemajuan disimpan di browser ini. Bangun jalan, rumah, dan usaha sesuai temponya sendiri.', 'Progress is saved in this browser. Build at your own pace.')}</p><button class="pautan" id="semula">${T('Mula kota baharu', 'Mulai kota baru', 'Start a new city')}</button><p class="kredit">Rectify · ${T('Kota Masa Depan', 'Kota Masa Depan', 'Future City')} · EduGame Labs</p>`, { kelas: 'sedang' })
  ikatTahap(k); $('#bhs', k).onchange = e => { simpan(true); tukarBahasa(e.target.value) }
  $$('[data-suis]', k).forEach(e => e.onclick = () => { const id = e.dataset.suis, v = !e.classList.contains('on'); e.classList.toggle('on', v); e.setAttribute('aria-checked', v); S.set[id] = v; if (id === 'kualiti') setKualiti(v); else setBunyi(S.set.bunyi, S.set.muzik); lukisCahaya(); simpan() })
  $('#semula', k).onclick = () => { const q = dialog(`<h2>${T('Mula kota baharu?', 'Mulai kota baru?', 'Start a new city?')}</h2><p>${T('Kota, duit, dan rapor sekarang akan dipadam dari pelayar ini.', 'Kota, koin, dan rapor sekarang akan dihapus dari browser ini.', 'Your current city, coins and report will be deleted from this browser.')}</p><div class="dua"><button data-tutup>${T('Batal', 'Batal', 'Cancel')}</button><button class="bahaya" id="ya">${T('Padam dan mula', 'Hapus dan mulai', 'Delete and start')}</button></div>`, { kelas: 'kecil' }); $('#ya', q).onclick = mulaSemula }
}
function lukisCahaya() { const m = S.set.cahaya; $('#bCahaya').innerHTML = garis({ auto: 'auto', siang: 'siang', malam: 'malam' }[m]); $('#bCahaya').setAttribute('aria-label', { auto: T('Siang malam automatik', 'Siang malam otomatis', 'Automatic day and night'), siang: T('Siang', 'Siang', 'Day'), malam: T('Malam', 'Malam', 'Night') }[m]); $('#bSenyap').innerHTML = garis(S.set.bunyi || S.set.muzik ? 'bunyi' : 'senyap'); $('#bSenyap').setAttribute('aria-label', T('Bunyi', 'Suara', 'Sound')) }
const info = (ik, n, s) => dialog(`<div class="ikonbesar">${warna(ik)}</div><h2>${n}</h2><p>${s}</p>`, { kelas: 'kecil tengah' })

const TEKAN = {
  profil: panelProfil, tetapan: panelTetapan, koleksi: panelKoleksi, rapor: panelRapor, jiran: panelJiran, dagang: () => panelDagang(), tenaga: () => A.stesenTenaga(),
  bina: () => laciBuka() ? tutupLaci() : bukaLaci(), tutupLaci, tutupMaklumat, pulang,
  'alat-pindah': () => setAlat('pindah'), 'alat-jual': () => setAlat('jual'), tutupAlat: () => setAlat(null), tutupBenih: () => { A.dagangan.benih = null; benih() },
  cahaya: () => { S.set.cahaya = { auto: 'siang', siang: 'malam', malam: 'auto' }[S.set.cahaya]; lukisCahaya(); toast($('#bCahaya').getAttribute('aria-label')); simpan() },
  senyap: () => { const v = !(S.set.bunyi || S.set.muzik); S.set.bunyi = S.set.muzik = v; setBunyi(v, v); lukisCahaya(); simpan() },
  infoDuit: () => info('duit', T('Syiling kota', 'Koin kota', 'City coins'), T('Kutip sewa rumah dan untung kedai. Hiasan berdekatan menambah peratus untung.', 'Ambil sewa rumah dan untung usaha. Hiasan di dekatnya menambah persen untung.', 'Collect rent and business profit. Nearby decorations add a percentage.')),
  infoKristal: () => info('kristal', T('Kristal', 'Kristal', 'Crystals'), T('Diperoleh daripada misi, naik tahap, dan koleksi. Guna untuk menyiapkan bangunan serta-merta.', 'Didapat dari misi, naik level, dan koleksi. Pakai untuk menyelesaikan bangunan seketika.', 'Earned from goals, levels and collections. Use them to finish buildings instantly.')),
  infoOrang: () => info('orang', T('Penduduk', 'Penduduk', 'Residents'), T('Rumah menambah penduduk. Bangunan awam menaikkan hadnya.', 'Rumah menambah penduduk. Bangunan publik menaikkan batasnya.', 'Homes add residents. Public buildings raise the limit.'))
}
export function ikatUI(letak) {
  Object.assign(TEKAN, letak)
  $('#hud').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset
    if (d.b) { bunyi('ketuk'); return TEKAN[d.b]?.() }
    if (d.kat) { bunyi('ketuk'); return bukaLaci(d.kat) }
    if (d.bina) { const x = A.bolehBeli(d.bina); if (x) { bunyi('tolak'); return toast(x) } if (S.duit < BANGUNAN[d.bina].biaya) { bunyi('tolak'); return toast(T('Duit belum cukup', 'Koin belum cukup', 'Not enough coins'), 'duit') } bunyi('ketuk'); return mulaLetak(d.bina, e.pointerType || lastPtr) }
    if (d.jiran) { bunyi('ketuk'); return lawat(d.jiran) }
    if (d.misi) { const m = misiAktif().find(q => q.id === d.misi), [a, n] = kemajuan(m); bunyi('ketuk'); return dialog(`<div class="ikonbesar garis">${garis(m.ikon)}</div><h2>${m.nama}</h2><p>${m.tip}</p><i class="bar tebal"><i style="width:${a / n * 100}%"></i></i><p class="kecilan">${angka(a)} / ${angka(n)}</p><div class="hadiah">${ganjaran(m.hadiah)}</div>`, { kelas: 'kecil tengah' }) }
    if (d.m && bKini) { const q = bKini; if (d.m === 'naik') A.naikTaraf(q); if (d.m === 'segera') { tutupMaklumat(); A.siapSegera(q) } if (d.m === 'jual') sahJual(q); if (d.m === 'pindah') { tutupMaklumat(); mulaLetak(q.j, lastPtr, q) } }
  })
}
let lastPtr = 'mouse'; addEventListener('pointerdown', e => lastPtr = e.pointerType || 'mouse', true)
