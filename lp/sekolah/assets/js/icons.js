/* ==========================================================================
   MULKA TAJWID — set ikon SVG boleh guna semula
   Gaya: garis tebal (stroke ~2.4), hujung bulat, guna currentColor supaya
   ikut warna teks induk melainkan dinyatakan lain.
   ========================================================================== */

const Icons = (() => {
  function svg(inner, { size = 24, viewBox = "0 0 24 24", cls = "" } = {}) {
    return `<svg class="${cls}" width="${size}" height="${size}" viewBox="${viewBox}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  }
  const S = 'stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"';

  return {
    home: (o) => svg(`<path d="M4 11.5 12 4l8 7.5" ${S}/><path d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9" ${S}/>`, o),

    map: (o) => svg(`<path d="M9 4 4 6v14l5-2 6 2 5-2V4l-5 2-6-2Z" ${S}/><path d="M9 4v14M15 6v14" ${S}/>`, o),

    badge: (o) => svg(`<circle cx="12" cy="9.5" r="5.5" ${S}/><path d="M9 14.2 7.3 21l4.7-2.6 4.7 2.6-1.7-6.8" ${S}/><path d="M9.6 9.5 11 11l3-3.2" ${S}/>`, o),

    profile: (o) => svg(`<circle cx="12" cy="8.3" r="3.6" ${S}/><path d="M4.8 20c1-3.8 4-5.8 7.2-5.8s6.2 2 7.2 5.8" ${S}/>`, o),

    lock: (o) => svg(`<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.4" ${S}/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" ${S}/>`, o),

    check: (o) => svg(`<path d="M5 12.5 9.5 17 19 6.5" ${S}/>`, o),

    checkCircle: (o) => svg(`<circle cx="12" cy="12" r="8.5" ${S}/><path d="M8.2 12.3 10.8 15 15.8 9.3" ${S}/>`, o),

    cross: (o) => svg(`<path d="M6 6l12 12M18 6 6 18" ${S}/>`, o),

    crossCircle: (o) => svg(`<circle cx="12" cy="12" r="8.5" ${S}/><path d="M9 9l6 6M15 9l-6 6" ${S}/>`, o),

    star: (o) => svg(`<path d="M12 3.6 14.6 9l6 .8-4.3 4.1 1 5.9L12 16.9 6.7 19.8l1-5.9L3.4 9.8l6-.8Z" ${S} stroke-linejoin="round" fill="${(o && o.filled) ? 'currentColor' : 'none'}"/>`, o),

    flame: (o) => svg(`<path d="M12 3.5c.6 2.3-2.6 3.6-2.6 6.6a2.6 2.6 0 0 0 5.2 0c1 1 1.4 2 1.4 3.1a4 4 0 0 1-8 0c0-4.3 3.6-5.8 4-9.7Z" ${S} stroke-linejoin="round"/>`, o),

    close: (o) => svg(`<path d="M6 6l12 12M18 6 6 18" ${S}/>`, o),

    chevronRight: (o) => svg(`<path d="m9 5 7 7-7 7" ${S}/>`, o),
    chevronLeft: (o) => svg(`<path d="m15 5-7 7 7 7" ${S}/>`, o),
    chevronDown: (o) => svg(`<path d="m5 9 7 7 7-7" ${S}/>`, o),

    arrowRight: (o) => svg(`<path d="M4 12h15.5M13 5.5 19.5 12 13 18.5" ${S}/>`, o),

    book: (o) => svg(`<path d="M5 5.2c2.3-1 5-1 7 .3 2-1.3 4.7-1.3 7-.3v13c-2.3-1-5-1-7 .3-2-1.3-4.7-1.3-7-.3Z" ${S} stroke-linejoin="round"/><path d="M12 5.5v13" ${S}/>`, o),

    play: (o) => svg(`<path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11-7.2a1 1 0 0 0 0-1.7l-11-7.2C7.9 3.5 7 4 7 4.8Z" ${S} stroke-linejoin="round"/>`, o),

    clock: (o) => svg(`<circle cx="12" cy="12.5" r="8" ${S}/><path d="M12 8v4.7l3.2 2" ${S}/><path d="M9.5 3.5h5" ${S}/>`, o),

    target: (o) => svg(`<circle cx="12" cy="12" r="8" ${S}/><circle cx="12" cy="12" r="4" ${S}/><circle cx="12" cy="12" r="0.6" fill="currentColor" ${S}/>`, o),

    sparkle: (o) => svg(`<path d="M12 3v4.2M12 16.8V21M3 12h4.2M16.8 12H21M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" ${S}/>`, o),

    chest: (o) => svg(`<rect x="4" y="10.3" width="16" height="9" rx="2" ${S}/><path d="M4 13.5h16" ${S}/><path d="M6.5 10.3a5.5 5.5 0 0 1 11 0" ${S}/><circle cx="12" cy="14.6" r="1.15" fill="currentColor"/>`, o),

    settings: (o) => svg(`<circle cx="12" cy="12" r="3" ${S}/><path d="M12 3.6v2.3M12 18.1v2.3M20.4 12h-2.3M5.9 12H3.6M17.5 6.5l-1.6 1.6M8.1 15.9l-1.6 1.6M17.5 17.5l-1.6-1.6M8.1 8.1 6.5 6.5" ${S}/>`, o),

    globe: (o) => svg(`<circle cx="12" cy="12" r="8.3" ${S}/><path d="M3.7 12h16.6M12 3.7c2.2 2.3 3.4 5.2 3.4 8.3s-1.2 6-3.4 8.3c-2.2-2.3-3.4-5.2-3.4-8.3s1.2-6 3.4-8.3Z" ${S}/>`, o),

    help: (o) => svg(`<circle cx="12" cy="12" r="8.5" ${S}/><path d="M9.6 9.6a2.4 2.4 0 1 1 3.4 2.2c-.9.4-1.4 1-1.4 2" ${S}/><circle cx="12" cy="17" r="0.9" fill="currentColor"/>`, o),

    logout: (o) => svg(`<path d="M14 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2" ${S}/><path d="M9 12h11.5M17 8.3 20.5 12 17 15.7" ${S}/>`, o),

    google: (o) => svg(`<path d="M21 12.2c0-.7-.06-1.4-.18-2H12v3.9h5.05c-.22 1.2-.9 2.2-1.9 2.9v2.4h3.1c1.8-1.66 2.75-4.1 2.75-7.2Z" fill="#4285F4"/><path d="M12 21c2.4 0 4.5-.8 6-2.16l-3.1-2.4c-.86.58-1.96.92-2.9.92-2.24 0-4.13-1.5-4.8-3.55H4V16c1.5 2.98 4.6 5 8 5Z" fill="#34A853"/><path d="M7.2 13.8a5.4 5.4 0 0 1 0-3.6V7.8H4a9 9 0 0 0 0 8.4l3.2-2.4Z" fill="#FBBC05"/><path d="M12 6.7c1.3 0 2.5.45 3.4 1.33l2.55-2.5C16.5 3.9 14.4 3 12 3 8.6 3 5.5 5 4 8l3.2 2.4c.67-2.05 2.56-3.7 4.8-3.7Z" fill="#EA4335"/>`, { ...o, viewBox: "0 0 24 24" }),

    mascot: (o) => svg(`<path d="M18 43V22.5c0-1.5 1.5-2.5 3-1.5L32 30l11-9c1.5-1 3 0 3 1.5V43" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="47" r="3.5" fill="currentColor"/>`, { size: (o && o.size) || 48, viewBox: "0 0 64 64", cls: (o && o.cls) || "" }),

    dots: (o) => svg(`<circle cx="6" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18" cy="12" r="1.6" fill="currentColor"/>`, o),

    /* Ilustrasi asal: mascot burung "Mulka" duduk membaca kitab, dihias
       bulan sabit & bintang. Dilukis khas guna palet 4-warna sahaja. */
    onboardingArt: () => `
<svg viewBox="0 0 280 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mulka membaca kitab">
  <ellipse cx="140" cy="200" rx="92" ry="9" fill="#16241D" opacity="0.1"/>

  <path d="M226 34c6 0 12 3 15 8-8-2-15 2-15 10s7 12 15 10c-3 5-9 8-15 8-10 0-18-9-18-18s8-18 18-18Z" fill="#F0B23D"/>
  <path d="M40 52l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5Z" fill="#F0B23D"/>
  <path d="M232 100l2.6 6 6 2.6-6 2.6-2.6 6-2.6-6-6-2.6 6-2.6Z" fill="#2FC77A"/>
  <path d="M54 140l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2Z" fill="#2FC77A"/>

  <path d="M50 190c4-14 16-18 24-14-2-10 6-18 14-16-4-10 8-16 16-10" fill="none" stroke="#16241D" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
  <path d="M20 155c10-2 16 4 16 4s2-9 12-10" fill="none" stroke="#2FC77A" stroke-width="3" stroke-linecap="round"/>

  <polygon points="98,150 140,143 140,183 96,189" fill="#F6F1E3" stroke="#16241D" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="140,143 183,150 185,189 140,183" fill="#F6F1E3" stroke="#16241D" stroke-width="3" stroke-linejoin="round"/>
  <line x1="140" y1="143" x2="140" y2="183" stroke="#16241D" stroke-width="2.5"/>
  <line x1="106" y1="160" x2="128" y2="156" stroke="#16241D" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
  <line x1="106" y1="169" x2="132" y2="165" stroke="#16241D" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
  <line x1="106" y1="178" x2="126" y2="174" stroke="#16241D" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
  <line x1="152" y1="156" x2="174" y2="160" stroke="#16241D" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
  <line x1="148" y1="165" x2="174" y2="169" stroke="#16241D" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
  <line x1="154" y1="174" x2="174" y2="178" stroke="#16241D" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>

  <ellipse cx="100" cy="118" rx="17" ry="23" transform="rotate(-18 100 118)" fill="#1F9C5E" stroke="#16241D" stroke-width="3"/>
  <ellipse cx="180" cy="118" rx="17" ry="23" transform="rotate(18 180 118)" fill="#1F9C5E" stroke="#16241D" stroke-width="3"/>

  <ellipse cx="140" cy="107" rx="54" ry="50" fill="#2FC77A" stroke="#16241D" stroke-width="3.2"/>
  <path d="M118 58c4-9 14-13 22-10-6 2-10 7-10 13" fill="#F0B23D" stroke="#16241D" stroke-width="2.6" stroke-linejoin="round"/>
  <ellipse cx="140" cy="122" rx="32" ry="27" fill="#F6F1E3" stroke="#16241D" stroke-width="2.8"/>

  <circle cx="119" cy="97" r="10" fill="#F6F1E3" stroke="#16241D" stroke-width="2.8"/>
  <circle cx="161" cy="97" r="10" fill="#F6F1E3" stroke="#16241D" stroke-width="2.8"/>
  <circle cx="121" cy="100" r="4.2" fill="#16241D"/>
  <circle cx="163" cy="100" r="4.2" fill="#16241D"/>
  <circle cx="123" cy="98" r="1.3" fill="#F6F1E3"/>
  <circle cx="165" cy="98" r="1.3" fill="#F6F1E3"/>

  <circle cx="104" cy="112" r="7" fill="#F0B23D" opacity="0.55"/>
  <circle cx="176" cy="112" r="7" fill="#F0B23D" opacity="0.55"/>

  <polygon points="129,120 151,120 140,134" fill="#F0B23D" stroke="#16241D" stroke-width="2.6" stroke-linejoin="round"/>
</svg>`,
  };
})();
