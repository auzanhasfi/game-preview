// Ikon garis (gaya Lucide)
const IK={
 galeri:'<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="14" width="8" height="6" rx="1.5"/><rect x="13" y="14" width="8" height="6" rx="1.5"/>',
 abc:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12.5h.01M10 12.5h.01M14 12.5h.01M18 12.5h.01M8 16h8"/>',
 hapus:'<path d="M20 5H9l-7 7 7 7h11a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1ZM17 9.5l-5 5M12 9.5l5 5"/>',
 enter:'<path d="M20 5v6a3 3 0 0 1-3 3H4M9 9l-5 5 5 5"/>',
 bola:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.500 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18"/>',
 tempel:'<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2M12 11v6M9 14h6"/>',
 shift:'<path d="M12 4 4 12h4.500v7h7v-7H20Z"/>',
 kirim:'<path d="M21 3 10 14M21 3l-7 18-4-7-7-4Z"/>',
 tambah:'<path d="M12 5v14M5 12h14"/>',
 tutup:'<path d="M6 6l12 12M18 6 6 18"/>',
 lanjut:'<path d="m9 6 6 6-6 6"/>'};
const ik=n=>`<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`;
const aman=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
