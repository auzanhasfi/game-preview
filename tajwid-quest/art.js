/* ==========================================================================
   TAJWID QUEST — ILUSTRASI (SVG asal, warna-warni & mesra kanak-kanak)
   Maskot Mimi + 5 hero adik-beradik Nun Sakinah + Syaitan Keliru.
   Setiap ilustrasi guna id unik supaya boleh muncul beberapa kali serentak.
   ========================================================================== */

const Art = (() => {
  let _n = 0;
  const uid = () => "a" + ++_n;

  /* ---------------------------------------------------------------- MIMI */
  function mimi(mood, w) {
    w = w || 170;
    mood = mood || "idle";
    const u = uid();
    const id = (n) => u + "-" + n;

    const eyeOpen = (cx, cy, r) => `
      <ellipse cx="${cx}" cy="${cy}" rx="${r * 1.02}" ry="${r * 1.12}" fill="url(#${id("sclera")})"/>
      <ellipse cx="${cx}" cy="${cy + r * 0.06}" rx="${r * 0.8}" ry="${r * 0.88}" fill="url(#${id("iris")})"/>
      <ellipse cx="${cx}" cy="${cy + r * 0.1}" rx="${r * 0.46}" ry="${r * 0.52}" fill="#150E08"/>
      <ellipse cx="${cx - r * 0.3}" cy="${cy - r * 0.36}" rx="${r * 0.28}" ry="${r * 0.34}" fill="#fff" opacity=".95"/>
      <circle cx="${cx + r * 0.34}" cy="${cy + r * 0.34}" r="${r * 0.13}" fill="#fff" opacity=".55"/>`;
    const eyeArc = (cx, cy, r) => `
      <path d="M${cx - r} ${cy + r * 0.28}q${r} -${r * 1.25} ${r * 2} 0" fill="none" stroke="#2A1C08" stroke-width="${r * 0.4}" stroke-linecap="round"/>`;
    const eyeWow = (cx, cy, r) => `
      <ellipse cx="${cx}" cy="${cy}" rx="${r * 1.1}" ry="${r * 1.3}" fill="#fff" stroke="#2A1C08" stroke-width="2"/>
      <ellipse cx="${cx}" cy="${cy + r * 0.12}" rx="${r * 0.62}" ry="${r * 0.72}" fill="#150E08"/>
      <ellipse cx="${cx - r * 0.28}" cy="${cy - r * 0.4}" rx="${r * 0.26}" ry="${r * 0.3}" fill="#fff"/>`;

    const eyes =
      mood === "happy" ? `${eyeArc(84, 104, 15)}${eyeArc(140, 104, 15)}`
      : mood === "wow" ? `${eyeWow(84, 104, 14)}${eyeWow(140, 104, 14)}`
      : `${eyeOpen(84, 105, 15.5)}${eyeOpen(140, 105, 15.5)}`;

    const beak =
      mood === "happy" || mood === "wow"
        ? `<path d="M99 128q13 -8 26 0l-5 6q-8 4 -16 0z" fill="url(#${id("beakT")})" stroke="#C9761A" stroke-width="1.6"/>
           <path d="M99 133q13 15 26 0q-5 14 -13 14t-13 -14z" fill="url(#${id("beakB")})" stroke="#B4650F" stroke-width="1.6"/>
           <ellipse cx="112" cy="140" rx="6" ry="4" fill="#8E3A3A" opacity=".8"/>`
        : `<path d="M101 128q11 -7 22 0l-4 7q-7 4 -14 0z" fill="url(#${id("beakT")})" stroke="#C9761A" stroke-width="1.6"/>
           <path d="M101 134q11 9 22 0q-4 9 -11 9t-11 -9z" fill="url(#${id("beakB")})" stroke="#B4650F" stroke-width="1.6"/>`;

    return `<svg class="mascot" width="${w}" viewBox="0 0 224 224" aria-hidden="true">
    <defs>
      <radialGradient id="${id("body")}" cx="38%" cy="26%" r="82%">
        <stop offset="0%" stop-color="#FFF3C4"/><stop offset="42%" stop-color="#FFDC72"/>
        <stop offset="78%" stop-color="#F7BE33"/><stop offset="100%" stop-color="#E09C12"/>
      </radialGradient>
      <radialGradient id="${id("wing")}" cx="34%" cy="24%" r="86%">
        <stop offset="0%" stop-color="#FFE58F"/><stop offset="60%" stop-color="#F5BE38"/><stop offset="100%" stop-color="#D9930C"/>
      </radialGradient>
      <radialGradient id="${id("sclera")}" cx="38%" cy="32%" r="76%">
        <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#E6E0D2"/>
      </radialGradient>
      <radialGradient id="${id("iris")}" cx="36%" cy="30%" r="78%">
        <stop offset="0%" stop-color="#8A5A22"/><stop offset="55%" stop-color="#5A3510"/><stop offset="100%" stop-color="#2E1B06"/>
      </radialGradient>
      <linearGradient id="${id("beakT")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFC46B"/><stop offset="100%" stop-color="#F0902A"/>
      </linearGradient>
      <linearGradient id="${id("beakB")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F0942F"/><stop offset="100%" stop-color="#D2700F"/>
      </linearGradient>
      <linearGradient id="${id("foot")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFB755"/><stop offset="100%" stop-color="#E07C1A"/>
      </linearGradient>
      <radialGradient id="${id("blush")}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FF8FA8" stop-opacity=".75"/><stop offset="100%" stop-color="#FF8FA8" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id("shade")}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#5A4A24" stop-opacity=".32"/><stop offset="100%" stop-color="#5A4A24" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <ellipse cx="112" cy="205" rx="52" ry="11" fill="url(#${id("shade")})"/>
    <path d="M40 128c-14-10-24-4-27 3 8-1 12 3 12 8-1 7 6 12 14 9z" fill="url(#${id("wing")})" stroke="#1F1608" stroke-width="3" stroke-linejoin="round"/>

    <g>
      <path d="M96 172v14M130 172v14" stroke="#E58A1E" stroke-width="7" stroke-linecap="round"/>
      <path d="M96 186l-11 7M96 186l11 7M96 186v9" stroke="url(#${id("foot")})" stroke-width="7" stroke-linecap="round"/>
      <path d="M130 186l-11 7M130 186l11 7M130 186v9" stroke="url(#${id("foot")})" stroke-width="7" stroke-linecap="round"/>
    </g>

    <path d="M112 26c34 0 60 26 62 58 1 14-4 26-11 35 10 10 15 24 12 36-4 15-25 25-63 25s-59-10-63-25c-3-12 2-26 12-36-7-9-12-21-11-35 2-32 28-58 62-58z"
          fill="url(#${id("body")})" stroke="#1F1608" stroke-width="3.4" stroke-linejoin="round"/>
    <ellipse cx="86" cy="62" rx="30" ry="18" fill="#FFF6D2" opacity=".5" transform="rotate(-22 86 62)"/>

    <g>
      <path d="M104 30c-3-13 5-22 11-21-3 6 0 11 4 13" fill="none" stroke="#1F1608" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M116 27c2-12 12-18 17-15-5 5-5 11-2 15" fill="none" stroke="#1F1608" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M104 30c-3-13 5-22 11-21-3 6 0 11 4 13" fill="none" stroke="#F2BB2E" stroke-width="4" stroke-linecap="round"/>
      <path d="M116 27c2-12 12-18 17-15-5 5-5 11-2 15" fill="none" stroke="#FFD54A" stroke-width="4" stroke-linecap="round"/>
    </g>

    <ellipse cx="66" cy="128" rx="17" ry="12" fill="url(#${id("blush")})"/>
    <ellipse cx="158" cy="128" rx="17" ry="12" fill="url(#${id("blush")})"/>

    ${eyes}${beak}

    <path d="M46 108c-12 4-16 20-9 34 6 12 18 17 26 12 5-3 6-10 3-18-4-12-9-24-20-28z"
          fill="url(#${id("wing")})" stroke="#1F1608" stroke-width="3" stroke-linejoin="round"/>
    <g class="wing-r">
      <path d="M178 108c12 4 16 20 9 34-6 12-18 17-26 12-5-3-6-10-3-18 4-12 9-24 20-28z"
            fill="url(#${id("wing")})" stroke="#1F1608" stroke-width="3" stroke-linejoin="round"/>
    </g>
  </svg>`;
  }

  /* ------------------------------------------------ pembantu wajah comel */
  function cuteEyes(u, cx1, cx2, cy, r, style) {
    if (style === "shine") {
      return `
      <ellipse cx="${cx1}" cy="${cy}" rx="${r}" ry="${r * 1.15}" fill="#fff" stroke="#1F1608" stroke-width="2.6"/>
      <ellipse cx="${cx2}" cy="${cy}" rx="${r}" ry="${r * 1.15}" fill="#fff" stroke="#1F1608" stroke-width="2.6"/>
      <circle cx="${cx1}" cy="${cy + r * 0.14}" r="${r * 0.55}" fill="#1F1608"/>
      <circle cx="${cx2}" cy="${cy + r * 0.14}" r="${r * 0.55}" fill="#1F1608"/>
      <circle cx="${cx1 - r * 0.24}" cy="${cy - r * 0.3}" r="${r * 0.22}" fill="#fff"/>
      <circle cx="${cx2 - r * 0.24}" cy="${cy - r * 0.3}" r="${r * 0.22}" fill="#fff"/>`;
    }
    return `
      <circle cx="${cx1}" cy="${cy}" r="${r * 0.55}" fill="#1F1608"/>
      <circle cx="${cx2}" cy="${cy}" r="${r * 0.55}" fill="#1F1608"/>
      <circle cx="${cx1 - r * 0.2}" cy="${cy - r * 0.24}" r="${r * 0.2}" fill="#fff"/>
      <circle cx="${cx2 - r * 0.2}" cy="${cy - r * 0.24}" r="${r * 0.2}" fill="#fff"/>`;
  }

  function blush(u, cx1, cx2, cy) {
    return `<ellipse cx="${cx1}" cy="${cy}" rx="11" ry="7" fill="#FF7BA3" opacity=".55"/>
            <ellipse cx="${cx2}" cy="${cy}" rx="11" ry="7" fill="#FF7BA3" opacity=".55"/>`;
  }

  const shadow = (u) => `<ellipse cx="110" cy="204" rx="54" ry="10" fill="#1F1608" opacity=".16"/>`;

  /* ----------------------------------------------- 1. KAPTEN IZHAR HALQI */
  function izhar(w) {
    const u = uid(), id = (n) => u + "-" + n;
    return `<svg class="hero-art" width="${w || 190}" viewBox="0 0 220 220" aria-hidden="true">
    <defs>
      <radialGradient id="${id("glow")}" cx="50%" cy="46%" r="55%">
        <stop offset="0%" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset="100%" stop-color="#FFD54A" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id("suit")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFE07A"/><stop offset="100%" stop-color="#F0A81E"/>
      </linearGradient>
      <linearGradient id="${id("cape")}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FF9C3D"/><stop offset="100%" stop-color="#E0640E"/>
      </linearGradient>
      <linearGradient id="${id("skin")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFE0BE"/><stop offset="100%" stop-color="#F5C596"/>
      </linearGradient>
      <linearGradient id="${id("shield")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFF3C8"/><stop offset="100%" stop-color="#FFC93D"/>
      </linearGradient>
    </defs>

    <circle cx="110" cy="100" r="92" fill="url(#${id("glow")})"/>
    <g stroke="#FFD54A" stroke-width="5" stroke-linecap="round" opacity=".85">
      <path d="M110 12v14M110 186v-10M22 100h14M198 100h-14M46 40l10 10M174 40l-10 10M46 160l10-10M174 160l-10-10"/>
    </g>
    ${shadow(u)}

    <path d="M74 92c-22 10-30 44-26 78 18 8 26 4 30-6z" fill="url(#${id("cape")})" stroke="#1F1608" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M146 92c22 10 30 44 26 78-18 8-26 4-30-6z" fill="url(#${id("cape")})" stroke="#1F1608" stroke-width="3.4" stroke-linejoin="round"/>

    <path d="M110 92c24 0 38 14 41 40 2 20 0 34-4 40H73c-4-6-6-20-4-40 3-26 17-40 41-40z"
          fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M96 94l14 16 14-16" fill="none" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>

    <circle cx="110" cy="126" r="15" fill="#FFF6D2" stroke="#1F1608" stroke-width="3"/>
    <path d="M110 116l3.4 6.9 7.6 1.1-5.5 5.3 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6-5.5-5.3 7.6-1.1z" fill="#F0A81E" stroke="#1F1608" stroke-width="2"/>

    <g transform="translate(158 122) rotate(12)">
      <path d="M0-26c12 4 20 6 24 6 2 16-4 34-24 44-20-10-26-28-24-44 4 0 12-2 24-6z"
            fill="url(#${id("shield")})" stroke="#1F1608" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M-9 6l7 8 13-16" fill="none" stroke="#1F1608" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <path d="M72 132c-10 4-14 12-12 22 8 4 16 2 20-4z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>

    <ellipse cx="110" cy="66" rx="34" ry="32" fill="url(#${id("skin")})" stroke="#1F1608" stroke-width="3.4"/>
    <path d="M76 58c2-20 16-30 34-30s32 10 34 30c-6 4-16-2-34-2s-28 6-34 2z" fill="#2C2116" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M70 56h80c2-6-2-12-8-12H78c-6 0-10 6-8 12z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <circle cx="110" cy="48" r="6" fill="#FFF6D2" stroke="#1F1608" stroke-width="2.6"/>
    ${cuteEyes(u, 99, 121, 68, 8, "shine")}
    ${blush(u, 87, 133, 80)}
    <path d="M102 84q8 7 16 0" fill="none" stroke="#1F1608" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
  }

  /* ------------------------------------------------ 2. NINJA IKHFA' HAKIKI */
  function ikhfa(w) {
    const u = uid(), id = (n) => u + "-" + n;
    return `<svg class="hero-art" width="${w || 190}" viewBox="0 0 220 220" aria-hidden="true">
    <defs>
      <linearGradient id="${id("suit")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#A97BEA"/><stop offset="100%" stop-color="#6B3FC4"/>
      </linearGradient>
      <radialGradient id="${id("smoke")}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#D9CBF5" stop-opacity=".9"/><stop offset="100%" stop-color="#D9CBF5" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id("skin")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFE0BE"/><stop offset="100%" stop-color="#F0BC8A"/>
      </linearGradient>
    </defs>

    <ellipse cx="60" cy="150" rx="42" ry="30" fill="url(#${id("smoke")})"/>
    <ellipse cx="164" cy="132" rx="38" ry="26" fill="url(#${id("smoke")})"/>
    <ellipse cx="110" cy="182" rx="70" ry="26" fill="url(#${id("smoke")})"/>
    ${shadow(u)}

    <path d="M148 84c16-4 28 4 30 14-10-2-16 2-16 8 4 10-4 18-16 14z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>

    <path d="M110 92c24 0 38 14 41 40 2 20 0 34-4 40H73c-4-6-6-20-4-40 3-26 17-40 41-40z"
          fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M66 134h88c2 8 2 14 1 18H65c-1-4-1-10 1-18z" fill="#3F2378" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <circle cx="110" cy="143" r="8" fill="#FFD54A" stroke="#1F1608" stroke-width="2.6"/>

    <g transform="translate(64 128) rotate(-14)">
      <path d="M0 0c-12 2-18 10-16 20 8 4 16 2 20-4z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    </g>

    <ellipse cx="110" cy="66" rx="34" ry="32" fill="url(#${id("skin")})" stroke="#1F1608" stroke-width="3.4"/>
    <path d="M76 62c0-22 16-34 34-34s34 12 34 34c-4 2-10 0-14-2H90c-4 2-10 4-14 2z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M76 74c8 4 20 6 34 6s26-2 34-6c1 12-2 20-6 24-8 6-20 8-28 8s-20-2-28-8c-4-4-7-12-6-24z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M144 66l30-8c2 6 0 12-4 16z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3" stroke-linejoin="round"/>
    ${cuteEyes(u, 99, 121, 68, 8, "shine")}
    <g stroke="#1F1608" stroke-width="3" stroke-linecap="round" fill="none">
      <path d="M90 57l14 4M130 57l-14 4"/>
    </g>
    <g fill="#EDE3FB" opacity=".9">
      <circle cx="52" cy="66" r="7"/><circle cx="40" cy="82" r="5"/><circle cx="172" cy="72" r="6"/><circle cx="184" cy="88" r="4"/>
    </g>
  </svg>`;
  }

  /* -------------------------------------------- 3. KEMBAR GHUNNA (dengung) */
  function ghunna(w) {
    const u = uid(), id = (n) => u + "-" + n;
    return `<svg class="hero-art" width="${w || 190}" viewBox="0 0 220 220" aria-hidden="true">
    <defs>
      <linearGradient id="${id("suit")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#A5E88C"/><stop offset="100%" stop-color="#49A83C"/>
      </linearGradient>
      <linearGradient id="${id("leaf")}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#8FE07A"/><stop offset="100%" stop-color="#3E9330"/>
      </linearGradient>
      <linearGradient id="${id("skin")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFE0BE"/><stop offset="100%" stop-color="#F5C596"/>
      </linearGradient>
    </defs>

    <g stroke="#3E9330" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8">
      <path d="M24 78q10-12 20 0t20 0"/><path d="M156 62q10-12 20 0t20 0"/><path d="M160 156q10-12 20 0t20 0"/>
    </g>
    <g fill="#49A83C">
      <path d="M40 118a7 7 0 1 0 8 7v-18l14-3v13a7 7 0 1 0 8 7V96l-30 6z"/>
      <path d="M168 106a6 6 0 1 0 7 6V96l12-3v13a6 6 0 1 0 7 6V84l-26 6z" opacity=".85"/>
    </g>
    ${shadow(u)}

    <path d="M110 92c24 0 38 14 41 40 2 20 0 34-4 40H73c-4-6-6-20-4-40 3-26 17-40 41-40z"
          fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M84 96q26 18 52 0" fill="none" stroke="#1F1608" stroke-width="3.2" stroke-linecap="round"/>
    <g transform="translate(110 132)">
      <circle r="16" fill="#FFF6D2" stroke="#1F1608" stroke-width="3"/>
      <path d="M-6 6a4.5 4.5 0 1 0 5 4.5V-2l9-2v7.5a4.5 4.5 0 1 0 5 4.5V-10l-19 4z" fill="#3E9330"/>
    </g>

    <path d="M70 128c-11 3-15 12-13 22 9 4 17 2 21-4z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M150 128c11 3 15 12 13 22-9 4-17 2-21-4z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>

    <ellipse cx="110" cy="66" rx="34" ry="32" fill="url(#${id("skin")})" stroke="#1F1608" stroke-width="3.4"/>
    <path d="M78 52c4-18 16-26 32-26s28 8 32 26c-8 6-18-4-32-4s-24 10-32 4z" fill="#5B3A16" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M110 26c-4-12 4-18 10-16-4 4-4 8-2 12z" fill="url(#${id("leaf")})" stroke="#1F1608" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M118 30c10-10 22-8 24-2-8 0-14 4-16 10z" fill="url(#${id("leaf")})" stroke="#1F1608" stroke-width="2.8" stroke-linejoin="round"/>
    ${cuteEyes(u, 99, 121, 66, 8, "shine")}
    ${blush(u, 86, 134, 78)}
    <path d="M100 82q10 10 20 0" fill="none" stroke="#1F1608" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`;
  }

  /* ------------------------------------- 4. KEMBAR LAGHUNNAH (tanpa dengung) */
  function laghunnah(w) {
    const u = uid(), id = (n) => u + "-" + n;
    return `<svg class="hero-art" width="${w || 190}" viewBox="0 0 220 220" aria-hidden="true">
    <defs>
      <linearGradient id="${id("suit")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7FD9F2"/><stop offset="100%" stop-color="#2A93BC"/>
      </linearGradient>
      <linearGradient id="${id("blade")}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFFFFF"/><stop offset="60%" stop-color="#D6EEF8"/><stop offset="100%" stop-color="#9CC9DE"/>
      </linearGradient>
      <linearGradient id="${id("skin")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFE0BE"/><stop offset="100%" stop-color="#EEBB8A"/>
      </linearGradient>
    </defs>

    <g stroke="#3FC1E0" stroke-width="4.5" stroke-linecap="round" opacity=".7">
      <path d="M30 52l12 12M188 52l-12 12M26 130h14M182 130h-14"/>
    </g>
    ${shadow(u)}

    <g transform="translate(168 96) rotate(24)">
      <rect x="-5" y="-58" width="10" height="66" rx="4" fill="url(#${id("blade")})" stroke="#1F1608" stroke-width="3"/>
      <rect x="-18" y="6" width="36" height="9" rx="4" fill="#F0A81E" stroke="#1F1608" stroke-width="3"/>
      <rect x="-5" y="15" width="10" height="20" rx="4" fill="#C9761A" stroke="#1F1608" stroke-width="3"/>
      <circle cx="0" cy="38" r="6" fill="#FFD54A" stroke="#1F1608" stroke-width="2.6"/>
    </g>

    <path d="M110 92c24 0 38 14 41 40 2 20 0 34-4 40H73c-4-6-6-20-4-40 3-26 17-40 41-40z"
          fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M84 96q26 18 52 0" fill="none" stroke="#1F1608" stroke-width="3.2" stroke-linecap="round"/>
    <g transform="translate(110 132)">
      <circle r="16" fill="#FFF6D2" stroke="#1F1608" stroke-width="3"/>
      <path d="M-9 -6l18 12M9 -6l-18 12" stroke="#2A93BC" stroke-width="4" stroke-linecap="round"/>
    </g>

    <path d="M70 128c-11 3-15 12-13 22 9 4 17 2 21-4z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M148 124c12 2 17 11 16 21-9 5-17 3-22-3z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>

    <ellipse cx="110" cy="66" rx="34" ry="32" fill="url(#${id("skin")})" stroke="#1F1608" stroke-width="3.4"/>
    <path d="M78 54c4-18 16-28 32-28s28 10 32 28c-8 4-16-6-32-6s-24 10-32 6z" fill="#3A2A4E" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M74 52h72" stroke="#1F1608" stroke-width="3.2" stroke-linecap="round"/>
    ${cuteEyes(u, 99, 121, 68, 8, "shine")}
    <g stroke="#1F1608" stroke-width="3" stroke-linecap="round" fill="none">
      <path d="M91 56l14 3M129 56l-14 3"/>
    </g>
    <path d="M102 85h16" stroke="#1F1608" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`;
  }

  /* ------------------------------------------------------- 5. EJEN IQLAB */
  function iqlab(w) {
    const u = uid(), id = (n) => u + "-" + n;
    return `<svg class="hero-art" width="${w || 190}" viewBox="0 0 220 220" aria-hidden="true">
    <defs>
      <linearGradient id="${id("suit")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FF8FBE"/><stop offset="100%" stop-color="#D62F76"/>
      </linearGradient>
      <linearGradient id="${id("glass")}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4A3A5E"/><stop offset="100%" stop-color="#1F1830"/>
      </linearGradient>
      <linearGradient id="${id("skin")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFE0BE"/><stop offset="100%" stop-color="#F5C596"/>
      </linearGradient>
      <linearGradient id="${id("gadget")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFE07A"/><stop offset="100%" stop-color="#F0A81E"/>
      </linearGradient>
    </defs>

    <g opacity=".85">
      <path d="M28 60a22 22 0 1 1 6 15" fill="none" stroke="#FF5B9E" stroke-width="5" stroke-linecap="round"/>
      <path d="M30 82l6-10 10 5z" fill="#FF5B9E"/>
      <path d="M192 148a22 22 0 1 0-6-15" fill="none" stroke="#FF5B9E" stroke-width="5" stroke-linecap="round"/>
      <path d="M190 126l-6 10-10-5z" fill="#FF5B9E"/>
    </g>
    ${shadow(u)}

    <path d="M110 92c24 0 38 14 41 40 2 20 0 34-4 40H73c-4-6-6-20-4-40 3-26 17-40 41-40z"
          fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M92 92l18 22 18-22-6-4-12 12-12-12z" fill="#FFF6D2" stroke="#1F1608" stroke-width="3" stroke-linejoin="round"/>
    <path d="M104 112h12l4 14-10 8-10-8z" fill="#1F1608"/>

    <g transform="translate(158 130)">
      <rect x="-20" y="-16" width="40" height="32" rx="9" fill="url(#${id("gadget")})" stroke="#1F1608" stroke-width="3.2"/>
      <circle cx="0" cy="0" r="9" fill="#FFF6D2" stroke="#1F1608" stroke-width="2.6"/>
      <path d="M-4 -3a4.5 4.5 0 1 1 1.6 5.4" fill="none" stroke="#D62F76" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-3.5 3.4l-2.6 2.6 3.6 1z" fill="#D62F76"/>
    </g>
    <path d="M70 128c-11 3-15 12-13 22 9 4 17 2 21-4z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>

    <ellipse cx="110" cy="66" rx="34" ry="32" fill="url(#${id("skin")})" stroke="#1F1608" stroke-width="3.4"/>
    <path d="M76 56c2-20 16-30 34-30s32 10 34 30c-8 4-18-6-34-6s-26 10-34 6z" fill="#2C2116" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M64 40h92c2-8-4-14-12-14H76c-8 0-14 6-12 14z" fill="url(#${id("suit")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="78" y="58" width="64" height="18" rx="8" fill="url(#${id("glass")})" stroke="#1F1608" stroke-width="3.2"/>
    <path d="M84 62l10 4M116 62l10 4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".65"/>
    ${blush(u, 84, 136, 82)}
    <path d="M100 86q10 8 20 0" fill="none" stroke="#1F1608" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`;
  }

  /* ---------------------------------------------------- 6. SYAITAN KELIRU */
  function syaitan(w) {
    const u = uid(), id = (n) => u + "-" + n;
    return `<svg class="hero-art" width="${w || 190}" viewBox="0 0 220 220" aria-hidden="true">
    <defs>
      <radialGradient id="${id("body")}" cx="40%" cy="30%" r="78%">
        <stop offset="0%" stop-color="#FF8E7A"/><stop offset="60%" stop-color="#EF4B4B"/><stop offset="100%" stop-color="#B92626"/>
      </radialGradient>
      <linearGradient id="${id("horn")}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFD08A"/><stop offset="100%" stop-color="#D07A2A"/>
      </linearGradient>
    </defs>

    <g stroke="#FFD54A" stroke-width="5" stroke-linecap="round" opacity=".7" fill="none">
      <path d="M26 56q8-10 16 0M180 44q8-10 16 0M188 120q8-10 16 0"/>
    </g>
    ${shadow(u)}

    <path d="M50 150c-16 6-24 20-20 30 12 2 22-4 26-14z" fill="url(#${id("body")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M170 150c16 6 24 20 20 30-12 2-22-4-26-14z" fill="url(#${id("body")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>

    <path d="M110 40c40 0 66 30 66 70 0 34-26 58-66 58s-66-24-66-58c0-40 26-70 66-70z"
          fill="url(#${id("body")})" stroke="#1F1608" stroke-width="3.6" stroke-linejoin="round"/>

    <path d="M66 46c-6-16-2-28 4-30 2 10 8 16 16 20z" fill="url(#${id("horn")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M154 46c6-16 2-28-4-30-2 10-8 16-16 20z" fill="url(#${id("horn")})" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>

    <ellipse cx="88" cy="92" rx="17" ry="19" fill="#FFF6D2" stroke="#1F1608" stroke-width="3"/>
    <ellipse cx="134" cy="92" rx="17" ry="19" fill="#FFF6D2" stroke="#1F1608" stroke-width="3"/>
    <circle cx="91" cy="95" r="8" fill="#1F1608"/><circle cx="137" cy="95" r="8" fill="#1F1608"/>
    <circle cx="88" cy="91" r="2.6" fill="#fff"/><circle cx="134" cy="91" r="2.6" fill="#fff"/>
    <path d="M68 70l24 10M152 70l-24 10" stroke="#1F1608" stroke-width="4" stroke-linecap="round"/>

    <path d="M84 128q26 22 52 0q-4 24 -26 24t-26 -24z" fill="#7A1B1B" stroke="#1F1608" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M96 133l5 8 5-8M114 133l5 8 5-8" fill="#FFF6D2"/>
    <ellipse cx="70" cy="122" rx="12" ry="8" fill="#FF8FBE" opacity=".5"/>
    <ellipse cx="152" cy="122" rx="12" ry="8" fill="#FF8FBE" opacity=".5"/>
  </svg>`;
  }

  /* --------------------------------------------- KRISTAL TAJWID (prop cerita) */
  function kristal(w, broken) {
    const u = uid(), id = (n) => u + "-" + n;
    const glow = `<radialGradient id="${id("g")}" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="#9FF0FF" stop-opacity=".95"/><stop offset="100%" stop-color="#3FC1E0" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id("c")}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#D7FBFF"/><stop offset="50%" stop-color="#5FD8F0"/><stop offset="100%" stop-color="#2A93BC"/>
      </linearGradient>`;
    if (!broken) {
      return `<svg width="${w || 150}" viewBox="0 0 160 180" aria-hidden="true"><defs>${glow}</defs>
        <circle cx="80" cy="88" r="76" fill="url(#${id("g")})"/>
        <path d="M80 14l44 40-16 82H52L36 54z" fill="url(#${id("c")})" stroke="#1F1608" stroke-width="4" stroke-linejoin="round"/>
        <path d="M80 14L52 136M80 14l28 122M36 54h88" stroke="#1F1608" stroke-width="3" opacity=".55" fill="none"/>
        <path d="M64 40l10 20-6 30" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/>
      </svg>`;
    }
    return `<svg width="${w || 150}" viewBox="0 0 160 180" aria-hidden="true"><defs>${glow}</defs>
      <circle cx="80" cy="88" r="70" fill="url(#${id("g")})" opacity=".5"/>
      <g transform="rotate(-14 60 90)">
        <path d="M80 14L44 52l14 84h22z" fill="url(#${id("c")})" stroke="#1F1608" stroke-width="4" stroke-linejoin="round"/>
      </g>
      <g transform="rotate(16 108 92)">
        <path d="M84 18l38 38-16 80H88z" fill="url(#${id("c")})" stroke="#1F1608" stroke-width="4" stroke-linejoin="round"/>
      </g>
      <g stroke="#FFD54A" stroke-width="5" stroke-linecap="round">
        <path d="M22 40l14 10M138 36l-14 12M20 120l16-6M140 124l-16-6"/>
      </g>
    </svg>`;
  }

  /* --------------------------------------------------------- PETA / IKON */
  const HERO_ART = { izhar, ikhfa, ghunna, laghunnah, iqlab, syaitan };

  function hero(key, w) {
    const fn = HERO_ART[key];
    return fn ? fn(w) : "";
  }

  return { mimi, hero, kristal, izhar, ikhfa, ghunna, laghunnah, iqlab, syaitan };
})();
