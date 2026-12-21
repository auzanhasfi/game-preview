/* ============================================================
   Bahasa Quest — set ikon SVG (gaya RBT App: stroke bulat, grid 24x24)
   Pengganti emoji supaya antara muka kekal kemas dan konsisten.
   ============================================================ */

const IKON = {
  /* navigasi */
  peta:    '<path d="M9 4.5 4 6.5v13l5-2 6 2 5-2v-13l-5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
  petir:   '<path d="M13.4 3.2 5.8 13.4h5.2l-.8 7.4 7.6-10.2h-5.2z" stroke-linejoin="round"/>',
  buku:    '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2.5 2.5 0 0 1 2 1 2.5 2.5 0 0 1 2-1h4.5A1.5 1.5 0 0 1 20 5.5v12a1.5 1.5 0 0 1-1.5 1.5H14a2.5 2.5 0 0 0-2 1 2.5 2.5 0 0 0-2-1H5.5A1.5 1.5 0 0 1 4 17.5z"/><path d="M12 6.5v13"/>',
  profil:  '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20a7.4 7.4 0 0 1 14.4 0"/>',
  utama:   '<path d="M3.5 10.6 12 4l8.5 6.6V19a1.5 1.5 0 0 1-1.5 1.5h-4v-5.5h-6V20.5h-4A1.5 1.5 0 0 1 3.5 19z"/>',

  /* tindakan */
  main:    '<path d="M8.4 5.6 18 12l-9.6 6.4z" fill="currentColor" stroke-linejoin="round"/>',
  panah:   '<path d="M4.8 12h14M13.5 6.8 18.8 12l-5.3 5.2"/>',
  balik:   '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  tutup:   '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>',
  semak:   '<path d="M5 12.6 10 17.5 19.2 7"/>',
  ulang:   '<path d="M19 12a7 7 0 1 1-2.4-5.3"/><path d="M19.5 4.6V9h-4.4"/>',
  kunci:   '<rect x="5" y="10.5" width="14" height="9" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0"/>',
  pensil:  '<path d="M4.5 19.5 5.4 15 15.8 4.6a1.9 1.9 0 0 1 2.7 0l.9.9a1.9 1.9 0 0 1 0 2.7L9 18.6z" stroke-linejoin="round"/><path d="m14 6.5 3.5 3.5"/>',
  lampu:   '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.6 5.6 0 0 0-3.4 10.1c.6.5.9 1.2.9 1.9v.5h5v-.5c0-.7.3-1.4.9-1.9A5.6 5.6 0 0 0 12 3.5z"/>',
  muat:    '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
  suara:   '<path d="M4 9.6h3.2L12 5.5v13l-4.8-4.1H4z" stroke-linejoin="round"/><path d="M15.4 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.4 7.4 0 0 1 0 10.4"/>',
  bisu:    '<path d="M4 9.6h3.2L12 5.5v13l-4.8-4.1H4z" stroke-linejoin="round"/><path d="m16 9.5 4.5 5M20.5 9.5l-4.5 5"/>',
  dadu:    '<rect x="4.5" y="4.5" width="15" height="15" rx="3.5"/><path d="M8.8 8.8h.1M15.2 8.8h.1M12 12h.1M8.8 15.2h.1M15.2 15.2h.1" stroke-width="2.6"/>',
  nota:    '<path d="M7 3.8h7.5L19 8.3v11a1.2 1.2 0 0 1-1.2 1.2H7A1.2 1.2 0 0 1 5.8 19.3V5A1.2 1.2 0 0 1 7 3.8z" stroke-linejoin="round"/><path d="M14.5 3.8v4.5H19M8.8 12.5h6.4M8.8 16h6.4"/>',
  sasar:   '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".9" fill="currentColor" stroke="none"/>',
  pedang:  '<path d="M5 19 16.5 7.5M14.5 4.5h5v5"/><path d="m7.5 13.5 3 3M4.5 16.5 7.5 19.5"/>',
  api:     '<path d="M12 3.5s4.6 3.6 4.6 8.1a4.6 4.6 0 0 1-9.2 0c0-1.4.6-2.6 1.4-3.6.2 1.3 1 2.1 1.9 2.1 1.3 0 1.9-1.6 1.3-6.6z"/>',
  syiling: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.6"/>',
  permata: '<path d="M7.2 4.5h9.6l3.7 5-8.5 10-8.5-10z" stroke-linejoin="round"/><path d="M3.5 9.5h17M9.5 4.5 8 9.5l4 10 4-10-1.5-5"/>',
  bintang: '<path d="m12 4 2.5 5.2 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z" stroke-linejoin="round"/>',
  mahkota: '<path d="M4 8.5 8 12l4-6.5 4 6.5 4-3.5-1.5 9.5h-13z" stroke-linejoin="round"/>',
  pingat:  '<circle cx="12" cy="14" r="5.5"/><path d="M9 8.6 7 3.5M15 8.6l2-5.1"/>',
  tunas:   '<path d="M12 20.4v-7.6"/><path d="M12 12.8C12 9.4 9.4 6.6 5.6 6.6c0 3.6 2.8 6.2 6.4 6.2z" stroke-linejoin="round"/><path d="M12 12.8c0-3.4 2.6-6.2 6.4-6.2 0 3.6-2.8 6.2-6.4 6.2z" stroke-linejoin="round"/>',
  cari:    '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4 20 20"/>',
  jabat:   '<path d="M3.5 12.5 8 8l4 2 4-2 4.5 4.5-5 5.5-3-2.5-1 1a1.8 1.8 0 0 1-2.6 0L3.5 12.5z" stroke-linejoin="round"/>',
  perisai: '<path d="M12 3.6 19 6.2v5.4c0 4.2-2.9 7.3-7 8.9-4.1-1.6-7-4.7-7-8.9V6.2z" stroke-linejoin="round"/>',
  raksasa: '<path d="M5 19.5v-8a7 7 0 0 1 14 0v8l-2.3-1.6-2.4 1.6L12 17.9l-2.3 1.6-2.4-1.6z" stroke-linejoin="round"/><path d="M9.4 11.2h.1M14.6 11.2h.1" stroke-width="2.6"/><path d="M9.8 14.4c1.4-.9 3-.9 4.4 0"/>',
  maya:    '<path d="M12 3.5v2.4M12 18.1v2.4M3.5 12h2.4M18.1 12h2.4M6 6l1.7 1.7M16.3 16.3 18 18M18 6l-1.7 1.7M7.7 16.3 6 18"/><circle cx="12" cy="12" r="2.4"/>',

  /* ikon bab */
  "kata-ganda": '<rect x="4" y="4" width="10.5" height="10.5" rx="2.6"/><rect x="9.5" y="9.5" width="10.5" height="10.5" rx="2.6" fill="currentColor" fill-opacity=".14"/>',
  "sinonim":    '<path d="M4 9h13M13.5 5.5 17 9l-3.5 3.5M20 15H7M10.5 11.5 7 15l3.5 3.5"/>',
  "antonim":    '<path d="M12 4v16M7 7.5h10M5 7.5 3 13a3 3 0 0 0 4 0zM19 7.5 17 13a3 3 0 0 0 4 0zM8.5 20h7"/>',
  "penjodoh":   '<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15"/><circle cx="8" cy="6.5" r="1.7" fill="currentColor"/><circle cx="14" cy="12" r="1.7" fill="currentColor"/><circle cx="10" cy="17.5" r="1.7" fill="currentColor"/>',
  "simpulan":   '<circle cx="12" cy="12" r="2.4"/><path d="M12 9.6c-1.6-1.2-1.8-4-0-5.6 1.8 1.6 1.6 4.4 0 5.6zM14.4 12c1.2-1.6 4-1.8 5.6 0-1.6 1.8-4.4 1.6-5.6 0zM12 14.4c1.6 1.2 1.8 4 0 5.6-1.8-1.6-1.6-4.4 0-5.6zM9.6 12c-1.2 1.6-4 1.8-5.6 0 1.6-1.8 4.4-1.6 5.6 0z" stroke-linejoin="round"/>'
};

/* ikon satu SVG. nama: kunci IKON | saiz: px */
function ik(nama, saiz, kelas) {
  const d = IKON[nama];
  if (!d) return "";
  return '<svg class="ik ' + (kelas || "") + '" viewBox="0 0 24 24" width="' + (saiz || 20) +
    '" height="' + (saiz || 20) + '" fill="none" stroke="currentColor" stroke-width="1.9" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
}

/* ikon pangkat mengikut indeks (min) pada Quest.ranks */
const RANK_IK = ["tunas", "bintang", "cari", "jabat", "perisai", "pingat", "mahkota"];
function rankIk(r, saiz) { return ik(RANK_IK[(r && r.min) || 0] || "bintang", saiz || 16); }
