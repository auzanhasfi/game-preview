/* Kotak dialog dan kotak soalan matematik */
import { T, angka } from './00-bahasa.js'
import { warna, garis } from './04-ikon.js'
import { soalan, TOPIK } from './02-soal.js'
import { S, catatSoal, topikLemah, simpan, siar, misiAktif } from './09-simpan.js'
import { bunyi } from './03-bunyi.js'
export const $ = (s, a = document) => a.querySelector(s)
export const $$ = (s, a = document) => [...a.querySelectorAll(s)]
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const tabir = $('#tabir')
let tutupKini = null
export const dialogBuka = () => !tabir.hidden
export function dialog(html, { kelas = '', kunci = false, bilaTutup } = {}) {
  tutupKini?.(true); tutupKini = null; siar('dialog')
  tabir.innerHTML = `<div class="kad ${kelas}" role="dialog" aria-modal="true">${kunci ? '' : `<button class="tutup" data-tutup aria-label="${T('Tutup', 'Tutup', 'Close')}">${garis('tutup')}</button>`}${html}</div>`
  tabir.hidden = false; tabir.dataset.kunci = kunci ? 1 : ''
  tutupKini = ganti => { tutupKini = null; if (!ganti) { tabir.hidden = true; tabir.innerHTML = '' } bilaTutup?.() }
  bunyi('buka'); return $('.kad', tabir)
}
export function tutup() { tutupKini?.() }
tabir.addEventListener('click', e => { if (e.target.closest('[data-tutup]') || e.target === tabir && !tabir.dataset.kunci) { bunyi('ketuk'); tutup() } })
addEventListener('keydown', e => { if (e.key === 'Escape' && dialogBuka() && !tabir.dataset.kunci) tutup() })

let roti
export function toast(s, ikon) { const e = $('#toast'); e.innerHTML = (ikon ? warna(ikon) : '') + `<span>${s}</span>`; e.className = 'ada'; clearTimeout(roti); roti = setTimeout(() => e.className = '', 2600) }

/* Satu sesi soalan.
   n = bilangan soalan, lulus = minimum betul (ujian), sampaiBetul = ulang hingga cukup betul,
   tanpaHenti = Stesen Tenaga. Pulangkan {betul, jumlah, batal} */
export function sesiSoal({ konteks, tajuk, ikon = 'otak', ganjaran = '', n = 1, sampaiBetul = false, tanpaHenti = false, bilaJawab, bolehTutup = false }) {
  return new Promise(selesai => {
    let ke = 0, betul = 0, tamat = false, pemasa
    const habis = batal => { if (tamat) return; tamat = true; clearTimeout(pemasa); removeEventListener('keydown', kekunci); selesai({ betul, jumlah: ke, batal }) }
    const kekunci = e => { if (/^[1-4]$/.test(e.key)) $$('.opsi button', tabir)[e.key - 1]?.click(); if (e.key === 'Enter') $('.lanjut', tabir)?.click() }
    addEventListener('keydown', kekunci)
    const k = dialog('<div class="isi"></div>', { kelas: 'soal', kunci: !bolehTutup, bilaTutup: () => habis(true) })
    const papar = () => {
      const q = soalan(S.set.tahap, konteks, topikLemah())
      const jejak = tanpaHenti ? '' : n > 1 ? `<div class="jejak">${Array.from({ length: n }, (_, i) => `<i class="${i < (sampaiBetul ? betul : ke) ? 'on' : ''}"></i>`).join('')}</div>` : ''
      $('.isi', k).innerHTML = `<header>${warna(ikon)}<div><h2>${tajuk}</h2><p>${TOPIK[q.topik]}</p></div></header>${jejak}
        <p class="teks">${esc(q.teks)}</p>
        <div class="opsi">${q.opsi.map((o, i) => `<button data-o="${esc(o)}"><small>${i + 1}</small>${pecah(o)}</button>`).join('')}</div>
        <div class="balas" aria-live="polite">${ganjaran ? `<span class="ganjaran">${typeof ganjaran === 'function' ? ganjaran(betul) : ganjaran}</span>` : ''}</div>`
      window.__soal = q
      let sudah = false
      $('.opsi', k).onclick = e => {
        const b = e.target.closest('button'); if (!b || sudah) return; sudah = true; ke++
        const ok = b.dataset.o === q.jawab; if (ok) betul++
        catatSoal(q.topik, ok); bunyi(ok ? 'betul' : 'salah'); siar('soal', ok); simpan()
        $$('.opsi button', k).forEach(x => { x.disabled = true; if (x.dataset.o === q.jawab) x.classList.add('betul'); else if (x === b) x.classList.add('salah') })
        const lagi = tanpaHenti || (sampaiBetul ? betul < n : ke < n), nota = bilaJawab?.(ok, betul) || ''
        $('.balas', k).innerHTML = ok ? `<div class="ya">${garis('ya')}<b>${T('Betul', 'Benar', 'Correct')}</b><span>${nota || esc(q.cara)}</span></div>`
          : `<div class="tidak"><b>${T('Jawapannya', 'Jawabannya', 'The answer is')} ${pecah(q.jawab)}</b><span>${esc(q.cara)}</span><button class="lanjut utama">${lagi ? T('Soalan seterusnya', 'Soal berikutnya', 'Next question') : T('Faham', 'Mengerti', 'Got it')}</button></div>`
        const maju = () => { if (tamat) return; lagi ? papar() : (habis(false), tutup()) }
        if (ok) pemasa = setTimeout(maju, 1250); else $('.lanjut', k).onclick = maju
      }
    }
    papar()
  })
}
const pecah = o => /^\d+\/\d+$/.test(o) ? `<span class="pecahan"><i>${o.split('/')[0]}</i><i>${o.split('/')[1]}</i></span>` : esc(o)
