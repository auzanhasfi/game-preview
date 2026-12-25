/* Ikon dan ilustrasi, semuanya SVG */
const IKON = {
  nadi: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', hati: '<path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20Z"/>',
  bayi: '<circle cx="12" cy="12" r="8.5"/><path d="M9 11h.01M15 11h.01M9.5 15c1.5 1.3 3.5 1.3 5 0M12 3.5c-1 1.5 0 3 1.5 2.5"/>',
  perisai: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6Z"/><path d="m9 12 2 2 4-4"/>', titis: '<path d="M12 3s6.5 6.8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 9.8 12 3 12 3Z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  suntik: '<path d="m18 2 4 4M20 4l-3 3M9 7l8 8M15 5l4 4L9 19H5v-4ZM5 19l-3 3"/>', plaster: '<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M10.5 12h.01M13.5 12h.01M12 10.5h.01M12 13.5h.01"/>',
  ulang: '<path d="M20 11a8 8 0 1 0-2.3 6"/><path d="M20 5v6h-6"/>', semak: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', sembang: '<path d="m4 20 1.3-4A8 8 0 1 1 8.5 19Z"/>',
  kalendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', jam: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', pin: '<path d="M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  telefon: '<path d="M6 3h3l1.5 5-2 1.5a12 12 0 0 0 6 6l1.5-2 5 1.5v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2Z"/>', kiri: '<path d="m14.5 6-6 6 6 6"/>', kanan: '<path d="m9.5 6 6 6-6 6"/>', silang: '<path d="M6 6l12 12M18 6 6 18"/>', orang: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>', beg: '<rect x="3.5" y="7.5" width="17" height="12.5" rx="3"/><path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2"/>'
};
const ik = n => `<svg class="ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(IKON[n] || IKON.nadi).replace(/\.(\d)00/g, '.$1')}</svg>`;

/* bangunan klinik: lampu dan papan tanda ikut waktu operasi sebenar */
const bangunan = buka => { const k = buka ? '#FFE3A3' : '#6F8578', p = buka ? '#2E7D32' : '#8A5147';
  const tingkap = (x, y) => `<rect x="${x}" y="${y}" width="66" height="56" rx="8" fill="${k}"/><path d="M${x + 33} ${y}v56M${x} ${y + 28}h66" stroke="#FFFDF7" stroke-width="5"/>`;
  return `<svg viewBox="0 0 520 400" role="img" aria-label="Ilustrasi klinik, sekarang ${buka ? 'buka' : 'tutup'}">
  <ellipse cx="260" cy="362" rx="246" ry="24" fill="#CFE0C4"/>
  <g fill="#8DBB7E"><circle cx="62" cy="236" r="44"/><circle cx="36" cy="266" r="32"/><circle cx="90" cy="268" r="34"/></g><path d="M62 252v108" stroke="#7A5B3E" stroke-width="10" stroke-linecap="round"/>
  <rect x="110" y="106" width="300" height="256" rx="16" fill="#FFFDF7"/><rect x="110" y="106" width="300" height="256" rx="16" fill="none" stroke="#E3D8C1" stroke-width="3"/>
  <path d="M96 112a16 16 0 0 1 16-16h296a16 16 0 0 1 16 16v14H96Z" fill="#2E7D32"/>
  <rect x="222" y="44" width="76" height="76" rx="22" fill="#fff" stroke="#2E7D32" stroke-width="6"/><path d="M260 63v38M241 82h38" stroke="#2E7D32" stroke-width="12" stroke-linecap="round"/>
  ${tingkap(134, 152)}${tingkap(320, 152)}
  <path d="M126 236h82v20a10 10 0 0 1-20.5 0 10 10 0 0 1-20.5 0 10 10 0 0 1-20.5 0 10 10 0 0 1-20.5 0ZM312 236h82v20a10 10 0 0 1-20.5 0 10 10 0 0 1-20.5 0 10 10 0 0 1-20.5 0 10 10 0 0 1-20.5 0Z" fill="#C8E6B4"/>
  <rect x="134" y="274" width="66" height="50" rx="8" fill="${k}"/><rect x="320" y="274" width="66" height="50" rx="8" fill="${k}"/>
  <rect x="218" y="216" width="84" height="146" rx="10" fill="#1D2A1B"/><rect x="226" y="224" width="32" height="138" rx="5" fill="${k}"/><rect x="262" y="224" width="32" height="138" rx="5" fill="${k}"/>
  <path d="M253 290v18M267 290v18" stroke="#1D2A1B" stroke-width="4" stroke-linecap="round"/>
  <g class="papan"><path d="M240 164 260 150l20 14" fill="none" stroke="#7A6B59" stroke-width="3"/><rect x="216" y="164" width="88" height="34" rx="10" fill="${p}"/><text x="260" y="187" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="700" font-size="18" fill="#fff" letter-spacing="1">${buka ? 'BUKA' : 'TUTUP'}</text></g>
  <path d="M204 362h112l10 12H194Z" fill="#DCCFB5"/>
  <g transform="translate(432 288)"><rect y="42" width="50" height="32" rx="8" fill="#C98B6B"/><path d="M25 42V12M25 30C8 30 4 18 4 8c14 0 21 8 21 22ZM25 24c0-14 7-22 21-22 0 12-6 22-21 22Z" fill="#6FA45F" stroke="#4E8146" stroke-width="3" stroke-linejoin="round"/></g>
  </svg>`; };

const potret = r => `<svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMax meet" style="background:${{ tudung: '#E4EDDD', panjang: '#FBE4E7', pendek: '#E3EEF0' }[r]}" aria-hidden="true">
  ${r === 'panjang' ? '<path d="M32 88V50a28 28 0 0 1 56 0v38Z" fill="#33261F"/>' : ''}
  <path d="M14 120c2-26 20-34 46-34s44 8 46 34Z" fill="#fff"/><path d="M46 86 60 106 74 86Z" fill="#7FB3A6"/>
  ${r === 'tudung' ? '<path d="M28 98c2-14 3-22 3-44a29 29 0 0 1 58 0c0 22 1 30 3 44-18 10-46 10-64 0Z" fill="#4F8A5B"/>' : `<rect x="51" y="72" width="18" height="20" rx="8" fill="${r === 'pendek' ? '#A8704B' : '#E9B994'}"/>`}
  <ellipse cx="60" cy="56" rx="20" ry="24" fill="${{ tudung: '#DDA77F', panjang: '#F1C7A4', pendek: '#B87D56' }[r]}"/>
  ${r === 'panjang' ? '<path d="M39 54c2-18 14-24 24-22 12 1 18 10 18 22-10-2-16-6-20-13-5 8-12 12-22 13Z" fill="#33261F"/>' : ''}${r === 'pendek' ? '<path d="M38 52c-3-20 9-29 23-29s24 9 21 29c-3-8-6-12-10-14-8 3-18 3-25 0-4 3-7 7-9 14Z" fill="#231B17"/>' : ''}
  <path d="M52 57h.01M68 57h.01" stroke="#2A2119" stroke-width="5" stroke-linecap="round"/><path d="M53 67c4 4 10 4 14 0" fill="none" stroke="#2A2119" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M38 92c0 14 6 18 12 18M82 91v9" fill="none" stroke="#2F5E66" stroke-width="3.5" stroke-linecap="round"/><circle cx="82" cy="104" r="5" fill="#2F5E66"/></svg>`;
