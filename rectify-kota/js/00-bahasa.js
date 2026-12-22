/* Bahasa: BM (asal), Indonesia, English.
   Kunci simpanan sama dengan game Rectify yang lain: rectify-language */
export const LOKAL = ['ms-MY', 'id-ID', 'en']
const KUNCI = 'rectify-language'
let pilih = 'ms-MY'
try {
  const s = localStorage.getItem(KUNCI)
  const url = new URLSearchParams(location.search).get('lang')
  const dariUrl = { ms: 'ms-MY', id: 'id-ID', en: 'en' }[url]
  if (dariUrl) pilih = dariUrl
  else if (LOKAL.includes(s)) pilih = s
  else if (s === 'en-US' || s === 'en-GB') pilih = 'en'
  else if (/^id/i.test(navigator.language || '')) pilih = 'id-ID'
} catch (e) {}
export const lokal = pilih
export const iB = LOKAL.indexOf(lokal)
/* T(melayu, indonesia, inggris) → teks ikut bahasa terpilih */
export const T = (...a) => a[iB] ?? a[0]
export const angka = n => Math.round(n).toLocaleString(lokal === 'en' ? 'en-GB' : lokal === 'id-ID' ? 'id-ID' : 'en-MY')
/* angka perpuluhan: koma untuk Indonesia, titik untuk BM & English */
export const desimal = (n, d = 1) => {
  const s = (Math.round(n * 10 ** d) / 10 ** d).toString()
  return lokal === 'id-ID' ? s.replace('.', ',') : s
}
export function tukarBahasa(l) {
  try { localStorage.setItem(KUNCI, l) } catch (e) {}
  const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u)
  location.reload()
}
export function lamaMasa(s) {
  s = Math.max(0, Math.ceil(s))
  if (s < 60) return s + T(' saat', ' dtk', 's')
  const m = Math.floor(s / 60), d = s % 60
  if (m < 60) return m + T(' min', ' mnt', 'm') + (d ? ' ' + d + T('s', 'd', 's') : '')
  return Math.floor(m / 60) + T(' jam ', ' jam ', 'h ') + (m % 60) + T(' min', ' mnt', 'm')
}
document.documentElement.lang = lokal
