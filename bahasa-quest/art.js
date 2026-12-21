/* ==========================================================================
   BAHASA QUEST — ILUSTRASI SVG ASAL
   Maskot Kancil + 5 Hero Bahasa + Raksasa Keliru + Kristal Bahasa.
   Gaya flat lembut ikut RBT App (navy #1F2A44, palet pastel).
   ========================================================================== */

const Art = (() => {
  let _n = 0;
  const uid = () => "bq" + ++_n;

  function kancil(mood, w) {
    w = w || 168;
    mood = mood || "idle";
    const u = uid();
    const id = (n) => u + "-" + n;

    const eyeOpen = (cx, cy, r) => `
      <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 1.14}" fill="#FFFDF7"/>
      <ellipse cx="${cx}" cy="${cy + 1}" rx="${r * 0.58}" ry="${r * 0.68}" fill="#1F2A44"/>
      <circle cx="${cx - r * 0.28}" cy="${cy - r * 0.35}" r="${r * 0.25}" fill="#fff"/>
      <circle cx="${cx + r * 0.25}" cy="${cy + r * 0.28}" r="${r * 0.12}" fill="#fff" opacity=".7"/>`;

    const eyeHappy = (cx, cy, r) => `
      <path d="M${cx - r} ${cy + 4}q${r} -${r * 1.2} ${r * 2} 0" fill="none" stroke="#1F2A44" stroke-width="5" stroke-linecap="round"/>`;

    const eyeWow = (cx, cy, r) => `
      <circle cx="${cx}" cy="${cy}" r="${r * 1.12}" fill="#FFFDF7"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.44}" fill="#1F2A44"/>
      <circle cx="${cx - 4}" cy="${cy - 4}" r="${r * 0.22}" fill="#fff"/>`;

    const eyeSad = (cx, cy, r) => `
      <ellipse cx="${cx}" cy="${cy + 2}" rx="${r * 0.95}" ry="${r}" fill="#FFFDF7"/>
      <circle cx="${cx}" cy="${cy + 4}" r="${r * 0.48}" fill="#1F2A44"/>
      <circle cx="${cx - 3}" cy="${cy + 1}" r="${r * 0.2}" fill="#fff"/>
      <path d="M${cx - r} ${cy - r * 0.9}L${cx + r} ${cy - r * 0.55}" stroke-linecap="round"/>`;

    const eyes =
      mood === "happy" ? `${eyeHappy(86, 102, 13)}${eyeHappy(138, 102, 13)}`
      : mood === "wow" ? `${eyeWow(86, 102, 13)}${eyeWow(138, 102, 13)}`
      : mood === "sad" ? `${eyeSad(86, 102, 13)}${eyeSad(138, 102, 13)}`
      : `${eyeOpen(86, 102, 13)}${eyeOpen(138, 102, 13)}`;

    const mouth =
      mood === "happy" ? `<path d="M97 132q15 17 30 0z" fill="#FF6B8B"/>`
      : mood === "wow" ? `<ellipse cx="112" cy="136" rx="10" ry="11" fill="#8E3A3A"/>`
      : mood === "sad" ? `<path d="M100 139q12 -10 24 0" fill="none" stroke="#1F2A44" stroke-width="3" stroke-linecap="round"/>`
      : `<path d="M100 132q12 11 24 0" fill="none" stroke="#1F2A44" stroke-width="3" stroke-linecap="round"/>`;

    return `<svg class="mascot" width="${w}" viewBox="0 0 224 224" aria-hidden="true">
      <defs>
        <radialGradient id="${id("fur")}" cx="40%" cy="28%" r="78%">
          <stop offset="0%" stop-color="#F2C48A"/>
          <stop offset="55%" stop-color="#E8A75C"/>
          <stop offset="100%" stop-color="#C4813C"/>
        </radialGradient>
        <linearGradient id="${id("scarf")}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#6E9FE8"/>
          <stop offset="100%" stop-color="#5B8DEF"/>
        </linearGradient>
      </defs>
      <ellipse cx="112" cy="204" rx="54" ry="11" fill="rgba(23,20,15,.16)"/>
      <!-- Telinga -->
      <path d="M62 72c-16-30-6-50 10-48 16 2 22 24 18 42z" fill="url(#${id("fur")})"/>
      <path d="M67 66c-9-18-3-30 6-29 9 1 12 14 10 26z" fill="#FFB2B2"/>
      <path d="M162 72c16-30 6-50-10-48-16 2-22 24-18 42z" fill="url(#${id("fur")})"/>
      <path d="M157 66c9-18 3-30-6-29-9 1-12 14-10 26z" fill="#FFB2B2"/>
      <!-- Badan -->
      <ellipse cx="112" cy="166" rx="46" ry="34" fill="url(#${id("fur")})"/>
      <ellipse cx="112" cy="171" rx="28" ry="22" fill="#FFF7E2"/>
      <!-- Tangan melambai -->
      <path class="wing-r" d="M152 148c18-16 32-10 34 4 2 14-16 22-30 14z" fill="url(#${id("fur")})"/>
      <path d="M72 152c-16 8-22 20-12 28 8 6 18 0 22-12z" fill="url(#${id("fur")})"/>
      <!-- Skaf / Tanjak kecil -->
      <path d="M72 144q40 16 80 0l-6 18q-34 14-68 0z" fill="url(#${id("scarf")})"/>
      <circle cx="112" cy="157" r="9" fill="#FFD54A"/>
      <!-- Kepala -->
      <ellipse cx="112" cy="103" rx="54" ry="47" fill="url(#${id("fur")})"/>
      <!-- Pipi & moncong cerah -->
      <ellipse cx="112" cy="126" rx="27" ry="18" fill="#FFF7E2"/>
      <ellipse cx="74" cy="120" rx="10" ry="6" fill="#FF8FA8" opacity=".65"/>
      <ellipse cx="150" cy="120" rx="10" ry="6" fill="#FF8FA8" opacity=".65"/>
      <!-- Mata -->
      ${eyes}
      <!-- Hidung & Mulut -->
      <ellipse cx="112" cy="120" rx="8" ry="5.5" fill="#1F2A44"/>
      ${mouth}
      <!-- Lencana bintang pada dahi -->
      <path d="M112 58l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#FFD54A"/>
    </svg>`;
  }

  function kristal(w, broken) {
    w = w || 160;
    const u = uid();
    const id = (n) => u + "-" + n;
    if (broken) {
      return `<svg width="${w}" viewBox="0 0 200 200" aria-hidden="true">
        <ellipse cx="100" cy="182" rx="60" ry="10" fill="rgba(23,20,15,.16)"/>
        <polygon points="78,34 42,96 66,162 94,142 86,88" fill="#9CE5F5" transform="rotate(-10 72 108)"/>
        <polygon points="124,42 158,98 134,164 108,138 118,90" fill="#FFE07D" transform="rotate(12 130 108)"/>
        <path d="M92 78l14 18-10 14 14 20" fill="none" stroke="#EF4B4B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="54" cy="46" r="6" fill="#EF4B4B"/><circle cx="152" cy="52" r="5" fill="#EF4B4B"/>
      </svg>`;
    }
    return `<svg width="${w}" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <linearGradient id="${id("g1")}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#A7F3D0"/>
          <stop offset="50%" stop-color="#3FC1E0"/>
          <stop offset="100%" stop-color="#7B54D3"/>
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="182" rx="56" ry="10" fill="rgba(23,20,15,.16)"/>
      <polygon points="100,22 152,86 130,164 70,164 48,86" fill="url(#${id("g1")})"/>
      <polygon points="100,22 126,86 100,164 74,86" fill="rgba(255,255,255,.32)"/>
      <polygon points="48,86 152,86 130,164 70,164" fill="rgba(255,255,255,.12)"/>
      <path d="M36 52l6 10 10 6-10 6-6 10-6-10-10-6 10-6z" fill="#FFD54A"/>
      <path d="M164 44l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#FFD54A"/>
    </svg>`;
  }

  function raksasa(w) {
    w = w || 156;
    return `<svg class="mascot" width="${w}" viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="100" cy="184" rx="54" ry="10" fill="rgba(23,20,15,.18)"/>
      <!-- Tanduk -->
      <path d="M58 58c-14-24-4-38 8-34 10 4 12 20 8 32z" fill="#FFD54A"/>
      <path d="M142 58c14-24 4-38-8-34-10 4-12 20-8 32z" fill="#FFD54A"/>
      <!-- Badan bulat -->
      <rect x="44" y="48" width="112" height="122" rx="48" fill="#7B54D3"/>
      <ellipse cx="100" cy="134" rx="34" ry="26" fill="#A98CE8"/>
      <!-- Mata garang kartun -->
      <circle cx="76" cy="92" r="15" fill="#FFFDF7"/>
      <circle cx="124" cy="92" r="15" fill="#FFFDF7"/>
      <circle cx="79" cy="94" r="7" fill="#EF4B4B"/>
      <circle cx="121" cy="94" r="7" fill="#EF4B4B"/>
      <path d="M58 76l26 8M142 76l-26 8" stroke-linecap="round"/>
      <!-- Mulut bergerigi -->
      <path d="M74 124q26 20 52 0" fill="#1F2A44"/>
      <polygon points="84,126 90,135 96,126" fill="#FFFDF7"/>
      <polygon points="104,126 110,135 116,126" fill="#FFFDF7"/>
      <!-- Tanda tanya keliru -->
      <text x="156" y="64" font-family="Fredoka, sans-serif" font-weight="800" font-size="30" fill="#FFD54A">?</text>
      <text x="30" y="76" font-family="Fredoka, sans-serif" font-weight="800" font-size="26" fill="#FF5B9E">!</text>
    </svg>`;
  }

  function hero(key, w) {
    w = w || 160;
    const cfg = {
      "kata-ganda": { bg: "#FBE7A1", bg2: "#E9B949", badge: "×2", label: "KEMBAR", accent: "#FFFDF7" },
      "sinonim":    { bg: "#BCD4F6", bg2: "#6E9FE8", badge: "=",  label: "SEERTI", accent: "#FFE488" },
      "antonim":    { bg: "#C9AEF7", bg2: "#8D63DC", badge: "⇄", label: "LAWAN",  accent: "#FF8FBE" },
      "penjodoh":   { bg: "#D9F075", bg2: "#8DB02A", badge: "#",  label: "SUKAT",  accent: "#FFD54A" },
      "simpulan":   { bg: "#FFB4A2", bg2: "#E8765F", badge: "★", label: "KIASAN", accent: "#FFFDF7" },
    }[key] || { bg: "#3FC1E0", bg2: "#6E9FE8", badge: "★", label: "HERO", accent: "#FFD54A" };

    const u = uid();
    return `<svg class="mascot" width="${w}" viewBox="0 0 210 210" aria-hidden="true">
      <defs>
        <linearGradient id="${u}-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${cfg.bg}"/>
          <stop offset="100%" stop-color="${cfg.bg2}"/>
        </linearGradient>
      </defs>
      <ellipse cx="105" cy="190" rx="54" ry="10" fill="rgba(23,20,15,.16)"/>
      <!-- Jubah -->
      <path d="M52 106c-18 28-14 58-2 68h110c12-10 16-40-2-68z" fill="${cfg.bg2}"/>
      <!-- Badan / Perisai Hero -->
      <circle cx="105" cy="110" r="56" fill="url(#${u}-g)"/>
      <circle cx="105" cy="110" r="42" fill="#FFFDF7"/>
      <!-- Mahkota / Topi hero -->
      <path d="M72 60l14-20 19 14 19-14 14 20z" fill="${cfg.accent}"/>
      <!-- Simbol kuasa -->
      <text x="105" y="120" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="800" font-size="44" fill="#1F2A44">${cfg.badge}</text>
      <!-- Pita bawah -->
      <rect x="52" y="150" width="106" height="28" rx="14" fill="${cfg.accent}"/>
      <text x="105" y="169" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="800" font-size="14" fill="#1F2A44">${cfg.label}</text>
    </svg>`;
  }

  return { kancil, kristal, raksasa, hero };
})();
