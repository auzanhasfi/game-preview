/* Semua ikon game (SVG). warna() = ikon sumber berwarna, garis() = ikon garis */
const W = {
  duit: '<circle cx="16" cy="16.8" r="13" fill="#C87A08"/><circle cx="16" cy="15.2" r="13" fill="#FFC53D"/><circle cx="16" cy="15.2" r="9.4" fill="#F0A51B"/><path d="M16 8.6l2 4.3 4.6.5-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.5z" fill="#FFF3C4"/>',
  kristal: '<path d="M8.5 5h15L30 13 16 29 2 13z" fill="#6C4BD8"/><path d="M8.5 5L2 13h8z" fill="#B9A3FF"/><path d="M23.5 5L30 13h-8z" fill="#8A6BF0"/><path d="M8.5 5L10 13l6-8z" fill="#DCD0FF"/><path d="M23.5 5L22 13l-6-8z" fill="#A78BFF"/><path d="M10 13h12l-6 16z" fill="#8F72F5"/><path d="M10 13l6-8 6 8z" fill="#C6B4FF"/>',
  barang: '<path d="M16 2.5l12.5 6.2v14.6L16 29.5 3.500 23.300V8.700z" fill="#B7672B"/><path d="M16 2.500L28.500 8.700 16 15 3.500 8.700z" fill="#F2B56B"/><path d="M16 15v14.500L3.500 23.300V8.700z" fill="#D98B45"/><path d="M9.200 5.900l12.600 6.300v5l-3 1.500v-5L6.300 7.400z" fill="#FFE2B0"/>',
  tenaga: '<path d="M18.500 1.500L5 18h8.500L11.500 30.500 27 12.800h-9z" fill="#0A8F86"/><path d="M18 1.500L5 17h8.500l-1.800 11L25 12.800h-8.500z" fill="#2BE0C8"/><path d="M18 1.500L5 17h4.500z" fill="#A6FFF0"/>',
  xp: '<path d="M16 2l4.200 8.700 9.500 1.300-6.900 6.600 1.700 9.500L16 23.500 7.500 28.100l1.700-9.500L2.300 12l9.500-1.300z" fill="#3E86F5"/><path d="M16 2l4.200 8.700L16 23.500z" fill="#7FB2FF"/><path d="M16 23.500L7.500 28.100l1.700-9.500z" fill="#7FB2FF"/>',
  orang: '<circle cx="11" cy="10" r="5" fill="#FF8A5B"/><path d="M2 27c0-6 4-10 9-10s9 4 9 10z" fill="#FF8A5B"/><circle cx="21.500" cy="11.500" r="4.500" fill="#FFC2A3"/><path d="M14.500 27c.300-5.500 3-8.800 7-8.800s7.700 3.300 8.500 8.800z" fill="#FFC2A3"/>',
  otak: '<rect x="3" y="4" width="26" height="24" rx="6" fill="#FF7A4D"/><path d="M9 11h6M12 8v6M18.500 11h5M9.700 18.700l4.600 4.600M14.300 18.700l-4.600 4.600M18.500 21h5" stroke="#fff" stroke-width="2.300" stroke-linecap="round"/><circle cx="21" cy="17.800" r="1.200" fill="#fff"/><circle cx="21" cy="24.200" r="1.200" fill="#fff"/>',
  dron: '<rect x="9" y="11" width="14" height="10" rx="5" fill="#33425A"/><circle cx="16" cy="16" r="3" fill="#FF5D5D"/><path d="M9 13L4 9M23 13l5-4M9 19l-4 5M23 19l4 5" stroke="#33425A" stroke-width="2.200"/><ellipse cx="5" cy="8.500" rx="4.500" ry="1.600" fill="#8CA3C4"/><ellipse cx="27" cy="8.500" rx="4.500" ry="1.600" fill="#8CA3C4"/>',
  bantu: '<path d="M16 28S3 20.500 3 11.500A7 7 0 0116 8a7 7 0 0113 3.500C29 20.500 16 28 16 28z" fill="#F2507B"/><path d="M8 7.500c-2 1-3 2.800-3 5" stroke="#FFC0D1" stroke-width="2" stroke-linecap="round" fill="none"/>',
  jalanX: '<circle cx="16" cy="16" r="14" fill="#E5484D"/><path d="M12 25l2-18h4l2 18z" fill="#fff"/><path d="M16 9v3M16 15v3M16 21v2" stroke="#E5484D" stroke-width="1.600"/>',
  tanam: '<circle cx="16" cy="16" r="14" fill="#4CAF50"/><path d="M16 25v-9M16 17c0-4-3-6-7-6 0 4 3 6 7 6zM16 15c0-3.500 2.500-6 7-6 0 4-3 6-7 6z" stroke="#fff" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
  bina: '<circle cx="16" cy="16" r="14" fill="#FFB020"/><path d="M10 23l7.500-7.500M15 10.500l6.500 6.500 2-2L17 8.500z" stroke="#4A2D00" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  niaga2: '<circle cx="16" cy="16" r="14" fill="#3E86F5"/><path d="M9 14l1.500-5h11l1.500 5M10 14v9h12v-9M9 14h14M14 23v-5h4v5" stroke="#fff" stroke-width="2" stroke-linejoin="round" fill="none"/>',
  tanah: '<path d="M7 29V4" stroke="#33425A" stroke-width="2.600" stroke-linecap="round"/><path d="M7 5h20l-4 5.500 4 5.500H7z" fill="#FF7A4D"/>',
  strawberi: '<path d="M16 29C9 26 5 19 6 13c.700-4 5-5 10-3 5-2 9.300-1 10 3 1 6-3 13-10 16z" fill="#E8354A"/><path d="M16 10c-3-1-5-3-6-5 3 0 5 .500 6 2 1-1.500 3-2 6-2-1 2-3 4-6 5z" fill="#3E9B45"/><path d="M11 15v1M16 17v1M21 15v1M13 21v1M19 21v1" stroke="#FFD5A8" stroke-width="1.600" stroke-linecap="round"/>',
  lobak: '<path d="M5 28C8 19 11 13 17 11c3 1 4 2 5 5-3 5-9 9-17 12z" fill="#FF8A1F"/><path d="M18 13c0-4 2-8 5-10 1 2 1 4 0 6 2-1 4-1 6 0-2 3-6 5-10 5z" fill="#3E9B45"/><path d="M12 18l3 3M9 23l2 2" stroke="#D96A0A" stroke-width="1.600" stroke-linecap="round"/>',
  padi: '<path d="M8 29c4-7 6-13 7-23M16 29c1-7 2-14 6-21M4 27c3-4 5-9 5-15" stroke="#8DA33B" stroke-width="1.800" fill="none" stroke-linecap="round"/><g fill="#F0BE46"><ellipse cx="15" cy="6" rx="2" ry="3.500"/><ellipse cx="12.500" cy="11" rx="1.800" ry="3"/><ellipse cx="17" cy="12" rx="1.800" ry="3"/><ellipse cx="23" cy="8" rx="2" ry="3.500" transform="rotate(25 23 8)"/><ellipse cx="22.500" cy="14" rx="1.800" ry="3"/><ellipse cx="9" cy="12" rx="1.800" ry="3.200"/></g>',
  jagung: '<path d="M16 2c4 3 6 8 6 14 0 5-2 9-6 11-4-2-6-6-6-11 0-6 2-11 6-14z" fill="#FFCF3F"/><path d="M13 9h6M12 13h8M12 17h8M13 21h6M16 4v22" stroke="#E0A21A" stroke-width="1.200"/><path d="M16 30C9 28 6 21 7 13c5 3 8 9 9 17zM16 30c7-2 10-9 9-17-5 3-8 9-9 17z" fill="#4CA64F"/>',
  tembikai: '<path d="M3 11a13.500 13.500 0 0026 0z" fill="#2F8F46"/><path d="M5.500 11a11 11 0 0021 0z" fill="#EAF7D8"/><path d="M7.500 11a9 9 0 0017 0z" fill="#F0485B"/><path d="M12 14v1.500M16 15.500V17M20 14v1.500" stroke="#3A1A1A" stroke-width="1.700" stroke-linecap="round"/>'
}
const L = {
  rumah: '<path d="M3 10.500L12 3l9 7.500V20a1 1 0 01-1 1H4a1 1 0 01-1-1z"/><path d="M9.500 21v-7h5v7"/>',
  niaga: '<path d="M4 9l1.500-5h13L20 9M4 9v11h16V9M4 9a2.700 2.700 0 005.300 0 2.700 2.700 0 005.400 0A2.700 2.700 0 0020 9"/><path d="M9.500 20v-5h5v5"/>',
  awam: '<path d="M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M12 3l9 5H3z"/>',
  ladang: '<path d="M12 21v-9M12 13c0-4-3-6-8-6 0 5 3 6 8 6zM12 11c0-4 3-7 8-7 0 5-3 7-8 7z"/>',
  hias: '<path d="M12 21v-6M7 15a4 4 0 01-1.500-7.700 6.500 6.500 0 0113 0A4 4 0 0117 15z"/>',
  bina: '<path d="M14 6l4 4M15.500 4.500l4 4a1.500 1.500 0 010 2L17 13l-6-6 2.500-2.500a1.500 1.500 0 012 0zM13 9L4 18l2 2 9-9"/>',
  tutup: '<path d="M6 6l12 12M18 6L6 18"/>', ya: '<path d="M4 12.500l5 5L20 6.500"/>', tambah: '<path d="M12 5v14M5 12h14"/>', tolak: '<path d="M5 12h14"/>',
  pusing: '<path d="M20 12a8 8 0 11-2.500-5.800M20 3v4.500h-4.500"/>', pindah: '<path d="M12 3v18M3 12h18M12 3L9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  jual: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>', naiktaraf: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  tetapan: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',
  bunyi: '<path d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>', senyap: '<path d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4zM16 9.500l5 5M21 9.500l-5 5"/>',
  malam: '<path d="M20 14.500A8.500 8.500 0 119.500 4 7 7 0 0020 14.500z"/>', siang: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>', auto: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  misi: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.500 11l1.500 1.500L13 9.500M8.500 16.500h7"/>',
  keretapi: '<path d="M4 16V9c0-3 2-4 5-4h4c5 0 8 5 8 9 0 1.500-1 2-2 2zM4 11h13M10 5v6M3 20h18"/>', kapal: '<path d="M3 14h18l-3 6H6zM6 14V9h12v5M10 9V5h4v4"/>',
  jiran: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 5a3.500 3.500 0 010 6.500M18 14c2.200.800 3.500 3 3.500 6"/>',
  pangkat: '<path d="M12 3l2.500 5 5.500.800-4 3.900.900 5.500L12 15.600l-4.900 2.600.900-5.500-4-3.900 5.500-.800z"/><path d="M8 21h8"/>',
  koleksi: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>', rapor: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
  angin: '<path d="M12 12v9M12 12L8 4.500M12 12l8.500.500M12 12l-5 6"/><circle cx="12" cy="12" r="1.500"/>', tanah: '<path d="M6 21V4h12l-2.500 4 2.500 4H6"/>', otak: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h4M10 7v4M14 9h3M8 15.500h4M14 14.500h3M14 16.500h3"/>',
  dron: '<rect x="8" y="9" width="8" height="6" rx="3"/><path d="M8 10L5 7M16 10l3-3M8 14l-3 3M16 14l3 3M3 7h4M17 7h4M3 17h4M17 17h4"/>', orang: '<circle cx="12" cy="8" r="4"/><path d="M4.500 21c0-4.500 3.300-7.500 7.500-7.500s7.500 3 7.500 7.500"/>',
  duit: '<circle cx="12" cy="12" r="9"/><path d="M12 7l1.500 3 3.500.500-2.500 2.400.600 3.500L12 14.800l-3.100 1.600.600-3.500L7 10.500l3.500-.500z"/>', barang: '<path d="M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10M8 5l8 4"/>',
  kunci: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>', pulang: '<path d="M9 5l-6 6 6 6M3 11h11a7 7 0 017 7"/>', sasar: '<circle cx="12" cy="12" r="8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>', globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  bantuan: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 115 0c0 1.800-2.500 2-2.500 4M12 17v.200"/>', masa: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', kamera: '<path d="M4 8h4l1.500-3h5L16 8h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  /* koleksi */
  segitiga: '<path d="M12 4l9 16H3z"/>', segiempat: '<rect x="4" y="4" width="16" height="16"/>', segienam: '<path d="M7 3.500h10L22 12l-5 8.500H7L2 12z"/>', bulat: '<circle cx="12" cy="12" r="9"/><path d="M12 12h9"/>',
  kubus: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>', silinder: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.700 3 3 7 3s7-1.300 7-3V6"/>', kon: '<path d="M12 3L5 18c0 1.700 3 3 7 3s7-1.300 7-3z"/><path d="M5 18c0-1.700 3-3 7-3s7 1.300 7 3"/>', piramid: '<path d="M12 3L3 16l8 5 10-6zM12 3l-1 18"/>',
  pembaris: '<rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>', jam: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>', timbang: '<path d="M12 4v16M7 20h10M4 7h16M4 7l-2.500 6h5zM20 7l-2.500 6h5z"/>', termometer: '<path d="M10 14V5a2 2 0 014 0v9a4 4 0 11-4 0zM12 9v8"/>',
  roket: '<path d="M12 2c4 3 5 8 4 13H8C7 10 8 5 12 2zM8 11l-3 4v3l3-3M16 11l3 4v3l-3-3M12 18v4"/><circle cx="12" cy="9" r="1.500"/>', planet: '<circle cx="12" cy="12" r="5"/><path d="M7.500 9.500C3 12 1.500 15 2.500 16.500c1.500 2 8 .500 13-2.500s8-7 6.500-9c-1-1.300-3.500-1-6 .200"/>', satelit: '<rect x="9" y="9" width="6" height="6" transform="rotate(45 12 12)"/><path d="M3 8l5-5 3 3-5 5zM13 18l5-5 3 3-5 5zM5 19a4 4 0 004 2"/>', bintang: '<path d="M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z"/>'
}
export const warna = (n, k = '') => `<svg class="iw ${k}" viewBox="0 0 32 32" aria-hidden="true" fill="none">${W[n]}</svg>`
export const garis = (n, k = '') => `<svg class="ig ${k}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.750" stroke-linecap="round" stroke-linejoin="round">${L[n]}</svg>`
/* gambar siap lukis untuk kanvas lapisan atas */
const kes = {}
export function imej(n) {
  if (kes[n]) return kes[n]
  const im = new Image()
  im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 32 32" fill="none">${W[n]}</svg>`)
  return kes[n] = im
}
export function imejKoleksi(n) {
  if (kes['k' + n]) return kes['k' + n]
  const im = new Image()
  im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="-4 -4 32 32"><circle cx="12" cy="12" r="15.500" fill="#6C4BD8"/><g transform="translate(3 3) scale(.750)" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${L[n]}</g></svg>`)
  return kes['k' + n] = im
}
for (const n in W) imej(n)
export { L as _garis, W as _warna }
