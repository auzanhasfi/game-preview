// Ilustrasi SVG: garis gelap, warna datar, satu tokoh bulat yang sama di setiap adegan.
(() => {
  const O = "#242722";
  const C = {
    cream: "#FDFCFA", paper: "#F4EFE4", sand: "#EADBB8", sandD: "#D9C597",
    honey: "#E9BE56", honeyD: "#C9973A", sage: "#9AAE8C", sageD: "#6F8763",
    sky: "#8BC8FA", skyD: "#5A9BD0", coral: "#F08A6B", coralD: "#C9654A",
    lav: "#B9A5E0", lavD: "#8D76BF", pink: "#F2A0B8", red: "#F42324", green: "#1FA20D",
  };
  const st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const font = `font-family="'Baloo 2', sans-serif" font-weight="600"`;

  // Bentuk latar lembut tanpa garis, seperti bercak cat.
  const blob = (cx, cy, rx, ry, fill, op = 1) => {
    const p = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const k = 1 + 0.07 * Math.sin(i * 2.3 + cx);
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < 8; i++) {
      const a = p[i], b = p[(i + 1) % 8];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      d += ` Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
    }
    const a0 = p[0], m0 = [(p[7][0] + a0[0]) / 2, (p[7][1] + a0[1]) / 2];
    d = `M${m0[0].toFixed(1)} ${m0[1].toFixed(1)}` + d.slice(d.indexOf(" Q"));
    return `<path d="${d} Z" fill="${fill}" opacity="${op}"/>`;
  };

  const daun = (x, y, rot = 0, s = 1, fill = C.sage) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <path d="M0 0 C14 -18 40 -22 56 -6 C40 10 14 10 0 0 Z" fill="${fill}" ${st(2.2)}/>
      <path d="M2 -1 C18 -6 34 -7 50 -6" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
    </g>`;

  const bunga = (x, y, s = 1) => {
    let d = "";
    for (let i = 0; i < 5; i++) {
      d += `<ellipse cx="0" cy="-11" rx="7" ry="11" transform="rotate(${i * 72})" fill="#F7EDC8" ${st(1.8)}/>`;
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${d}<circle r="7" fill="${C.honey}" ${st(1.8)}/></g>`;
  };

  // Tokoh bulat (kelereng). mood: senang | bingung | fokus | o | ceria
  const anak = (x, y, s = 1, warna = C.honey, o = {}) => {
    const r = 40;
    const mood = o.mood || "senang";
    let mulut = "";
    if (mood === "senang") mulut = `<path d="M-9 9 Q0 17 9 9" fill="none" ${st(2.6)}/>`;
    if (mood === "ceria") mulut = `<path d="M-11 7 Q0 22 11 7 Z" fill="#7A2A2A" ${st(2.4)}/>`;
    if (mood === "bingung") mulut = `<path d="M-9 12 Q-4 7 0 12 Q4 17 9 11" fill="none" ${st(2.6)}/>`;
    if (mood === "fokus") mulut = `<path d="M-7 12 H7" fill="none" ${st(2.6)}/>`;
    if (mood === "o") mulut = `<ellipse cx="0" cy="12" rx="4.5" ry="5.5" fill="#7A2A2A" ${st(2.2)}/>`;
    const mata = o.mata === "tutup"
      ? `<path d="M-17 -5 Q-12 -10 -7 -5 M7 -5 Q12 -10 17 -5" fill="none" ${st(2.6)}/>`
      : `<ellipse cx="-12" cy="-5" rx="4.6" ry="6" fill="${O}"/><ellipse cx="12" cy="-5" rx="4.6" ry="6" fill="${O}"/>
         <circle cx="-10.5" cy="-7.5" r="1.7" fill="#fff"/><circle cx="13.5" cy="-7.5" r="1.7" fill="#fff"/>`;
    const lengan = (o.lengan || []).map(([sx, sy, ex, ey]) => {
      const d = `M${sx} ${sy} Q${(sx + ex) / 2 + (ex > sx ? 6 : -6)} ${(sy + ey) / 2 + 6} ${ex} ${ey}`;
      return `<path d="${d}" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/>
       <path d="${d}" fill="none" stroke="${warna}" stroke-width="4.4" stroke-linecap="round"/>
       <circle cx="${ex}" cy="${ey}" r="7.5" fill="${warna}" ${st(2.6)}/>`;
    }).join("");
    const keringat = o.keringat ? `<path d="M44 -30 Q50 -20 44 -15 Q38 -20 44 -30 Z" fill="${C.sky}" ${st(2)}/>` : "";
    return `<g transform="translate(${x} ${y}) scale(${s})" class="${o.kelas || ""}">
      <ellipse cx="0" cy="${r + 6}" rx="${r * 0.9}" ry="7" fill="#000" opacity=".10"/>
      <ellipse cx="-15" cy="${r - 1}" rx="10" ry="6" fill="${O}"/><ellipse cx="15" cy="${r - 1}" rx="10" ry="6" fill="${O}"/>
      ${o.lenganBelakang ? lengan : ""}
      <circle r="${r}" fill="${warna}" ${st(3)}/>
      <path d="M-${r - 1.5} 4 A${r - 1.5} ${r - 1.5} 0 0 0 ${r - 1.5} 4 A${r - 1.5} ${r * 0.62} 0 0 1 -${r - 1.5} 4 Z" fill="#000" opacity=".11"/>
      <ellipse cx="-17" cy="-21" rx="9" ry="5.5" transform="rotate(-35 -17 -21)" fill="#fff" opacity=".55"/>
      ${mata}
      <ellipse cx="-22" cy="7" rx="6" ry="3.6" fill="${C.pink}" opacity=".75"/><ellipse cx="22" cy="7" rx="6" ry="3.6" fill="${C.pink}" opacity=".75"/>
      ${mulut}${keringat}
      ${o.lenganBelakang ? "" : lengan}
    </g>`;
  };

  const kaca = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <path d="M26 26 L58 58" ${st(11)} stroke="${O}"/><path d="M28 28 L56 56" stroke="${C.coralD}" stroke-width="6" stroke-linecap="round"/>
      <circle r="34" fill="#DDF0FF" fill-opacity=".55" ${st(5)}/>
      <path d="M-18 -14 A22 22 0 0 1 -4 -24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    </g>`;

  const kertas = (x, y, w, h, rot = 0, isi = "") =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="6" y="8" width="${w}" height="${h}" rx="10" fill="#000" opacity=".08"/>
      <rect width="${w}" height="${h}" rx="10" fill="${C.cream}" ${st(3)}/>${isi}</g>`;

  const centang = (x, y, s = 1, warna = C.green) =>
    `<path d="M${x - 9 * s} ${y} L${x - 2 * s} ${y + 8 * s} L${x + 11 * s} ${y - 9 * s}" fill="none" stroke="${warna}" stroke-width="${5 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;

  const roda = (cx, cy, r, gigi, fill, rot = 0, kelas = "") => {
    const pts = [];
    const ro = r + 12, ri = r;
    for (let i = 0; i < gigi; i++) {
      const a = (i / gigi) * Math.PI * 2, w = Math.PI / gigi;
      const seq = [[ri, a - w * 0.62], [ro, a - w * 0.36], [ro, a + w * 0.36], [ri, a + w * 0.62]];
      for (const [rr, aa] of seq) pts.push(`${(Math.cos(aa) * rr).toFixed(1)},${(Math.sin(aa) * rr).toFixed(1)}`);
    }
    return `<g transform="translate(${cx} ${cy})"><g class="${kelas}" style="transform-origin:0 0" transform="rotate(${rot})">
      <polygon points="${pts.join(" ")}" fill="${fill}" ${st(3)}/>
      <circle r="${r * 0.42}" fill="${C.cream}" ${st(3)}/><circle r="${r * 0.13}" fill="${O}"/></g></g>`;
  };

  const kelereng = (x, y, r, warna) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="${r + 3}" rx="${r * .85}" ry="${r * .22}" fill="#000" opacity=".1"/>
      <circle r="${r}" fill="${warna}" ${st(2.6)}/>
      <path d="M-${r - 1} 2 A${r - 1} ${r - 1} 0 0 0 ${r - 1} 2 A${r - 1} ${r * .6} 0 0 1 -${r - 1} 2 Z" fill="#000" opacity=".12"/>
      <ellipse cx="-${r * .38}" cy="-${r * .42}" rx="${r * .26}" ry="${r * .15}" transform="rotate(-35 -${r * .38} -${r * .42})" fill="#fff" opacity=".7"/></g>`;

  const bintang = (x, y, r, fill = C.honey) => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
      p.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
    }
    return `<polygon points="${p.join(" ")}" fill="${fill}" ${st(2.4)}/>`;
  };

  const kilau = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})" class="kilau"><path d="M0 -14 V-6 M0 6 V14 M-14 0 H-6 M6 0 H14" ${st(3)}/></g>`;

  const kepingKanan = (x, y, w, h, fill) =>
    `<path d="M${x} ${y} H${x + w} V${y + h / 2 - 22} A22 22 0 1 1 ${x + w} ${y + h / 2 + 22} V${y + h} H${x} Z" fill="${fill}" ${st(3)}/>`;
  const kepingKiri = (x, y, w, h, fill) =>
    `<path d="M${x} ${y} H${x + w} V${y + h} H${x} V${y + h / 2 + 22} A22 22 0 1 0 ${x} ${y + h / 2 - 22} Z" fill="${fill}" ${st(3)}/>`;

  const lampu = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})" class="kilau">
      <path d="M-46 -10 H-34 M34 -10 H46 M-32 -44 L-24 -36 M32 -44 L24 -36 M0 -62 V-50" ${st(3.4)} stroke="${C.honeyD}"/>
      <path d="M-24 -8 A26 26 0 1 1 24 -8 C18 2 13 8 13 18 H-13 C-13 8 -18 2 -24 -8 Z" fill="#FFE27A" ${st(3)}/>
      <rect x="-14" y="18" width="28" height="14" rx="4" fill="${C.sand}" ${st(3)}/>
      <path d="M-8 4 Q0 -8 8 4" fill="none" stroke="${C.honeyD}" stroke-width="3" stroke-linecap="round"/></g>`;

  const bubble = (x, y, w, h, ekorX, ekorY, isi = "") =>
    `<g><path d="M${x + 18} ${y} H${x + w - 18} Q${x + w} ${y} ${x + w} ${y + 18} V${y + h - 18} Q${x + w} ${y + h} ${x + w - 18} ${y + h}
      H${x + w * 0.42} L${ekorX} ${ekorY} L${x + w * 0.3} ${y + h} H${x + 18} Q${x} ${y + h} ${x} ${y + h - 18} V${y + 18} Q${x} ${y} ${x + 18} ${y} Z"
      fill="${C.cream}" ${st(3)}/>${isi}</g>`;

  const awan = (x, y, s = 1, fill = C.cream) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 20 C-96 20 -96 -16 -66 -14 C-66 -46 -22 -52 -12 -26 C0 -56 52 -50 50 -16 C82 -20 88 22 58 22 Z" fill="${fill}" ${st(3)}/></g>`;

  const ART = {};

  ART["minta-bantuan"] = () => `
    ${blob(250, 240, 210, 160, C.sky, .28)}
    ${daun(40, 360, -30, 1.1)}${daun(430, 120, 200, .9)}
    ${kepingKanan(214, 318, 54, 44, C.coral)}${kepingKiri(282, 330, 50, 40, C.sky)}
    ${anak(145, 268, 1.05, C.honey, { mood: "bingung", lengan: [[30, -16, 48, -70]] })}
    ${anak(355, 252, 1.4, C.lav, { mood: "senang", lengan: [[-34, -6, -66, -24]] })}
    ${bubble(60, 72, 120, 92, 132, 196, `<text x="120" y="140" text-anchor="middle" font-size="64" ${font} fill="${C.red}">?</text>`)}`;

  ART["memeriksa-hasil-kerja"] = () => {
    let baris = "";
    const ys = [52, 104, 156, 208];
    ys.forEach((y, i) => {
      baris += `<path d="M30 ${y} H${i === 2 ? 150 : 170}" stroke="#C9C1AE" stroke-width="7" stroke-linecap="round"/>`;
      baris += i === 2
        ? `<ellipse cx="196" cy="${y}" rx="22" ry="18" fill="none" stroke="${C.red}" stroke-width="4"/><text x="196" y="${y + 9}" text-anchor="middle" font-size="26" ${font} fill="${C.red}">12</text>`
        : centang(198, y, 1.1);
    });
    return `${blob(240, 230, 220, 170, C.sage, .25)}
      ${daun(410, 360, 210, 1.1)}${bunga(70, 90, 1.1)}
      ${kertas(110, 70, 240, 260, -4, baris)}
      ${kaca(300, 200, 1.05, 0)}
      ${anak(400, 300, .95, C.coral, { mood: "fokus", lengan: [[-36, -10, -50, -42]] })}`;
  };

  ART["tetap-mencoba"] = () => {
    let anakTangga = "";
    const tangga = [[60, 320, 90], [150, 270, 140], [240, 220, 190], [330, 170, 240]];
    tangga.forEach(([x, y, h]) => {
      anakTangga += `<rect x="${x}" y="${y}" width="92" height="${h}" rx="6" fill="${C.honey}" ${st(3)}/>
        <path d="M${x + 4} ${y + 18} H${x + 88}" stroke="${C.honeyD}" stroke-width="5" opacity=".7"/>`;
    });
    return `${blob(250, 250, 220, 150, C.sand, .6)}
      ${anakTangga}
      <path d="M376 170 V64" ${st(4)}/><path d="M378 66 L436 82 L378 102 Z" fill="${C.red}" ${st(3)}/>
      ${bintang(420, 140, 14)}
      ${anak(196, 222, 1, C.sky, { mood: "fokus", keringat: true, lengan: [[34, -4, 60, -26], [-34, 0, -54, 16]] })}
      <path d="M110 200 H140 M100 222 H132 M114 244 H140" ${st(3)} opacity=".55"/>`;
  };

  ART["sadar-belum-paham"] = () => `
    ${blob(250, 220, 210, 170, C.lav, .26)}
    ${awan(270, 92, 1.05, "#EEE7FA")}
    <text x="250" y="112" text-anchor="middle" font-size="58" ${font} fill="${C.lavD}">?</text>
    <path d="M170 120 Q182 100 196 118 T222 118" fill="none" stroke="${C.lavD}" stroke-width="4" stroke-linecap="round"/>
    <path d="M300 120 Q312 100 326 118 T352 118" fill="none" stroke="${C.lavD}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="214" cy="170" r="7" fill="#EEE7FA" ${st(2.4)}/><circle cx="200" cy="190" r="4.5" fill="#EEE7FA" ${st(2)}/>
    ${anak(240, 250, 1.1, C.honey, { mood: "bingung", lengan: [[-36, 10, -70, 64], [36, 10, 70, 64]] })}
    <path d="M240 318 C200 300 150 300 120 312 V372 C150 360 200 360 240 378 Z" fill="${C.cream}" ${st(3)}/>
    <path d="M240 318 C280 300 330 300 360 312 V372 C330 360 280 360 240 378 Z" fill="${C.cream}" ${st(3)}/>
    <path d="M140 330 Q180 322 222 334 M140 346 Q180 338 222 350 M258 334 Q300 322 340 330 M258 350 Q300 338 340 346" fill="none" stroke="#C9C1AE" stroke-width="4" stroke-linecap="round"/>
    <path d="M300 345 Q308 338 316 346 Q324 354 330 346" fill="none" stroke="${C.red}" stroke-width="3.4" stroke-linecap="round"/>`;

  ART["merencanakan-tugas"] = () => {
    const warna = [C.coral, C.honey, C.sky];
    let isi = `<rect x="70" y="-14" width="80" height="30" rx="8" fill="${C.sandD}" ${st(3)}/>`;
    [70, 132, 194].forEach((y, i) => {
      isi += `<circle cx="44" cy="${y}" r="17" fill="${warna[i]}" ${st(2.6)}/>
        <text x="44" y="${y + 8}" text-anchor="middle" font-size="22" ${font} fill="${O}">${i + 1}</text>
        <path d="M76 ${y} H${180 - i * 22}" stroke="#C9C1AE" stroke-width="7" stroke-linecap="round"/>`;
    });
    return `${blob(250, 230, 220, 165, C.coral, .2)}
      ${daun(30, 120, 20, 1)}${bunga(440, 340, 1)}
      ${kertas(140, 60, 220, 260, 3, isi)}
      <g transform="translate(330 250) rotate(38)"><rect x="-10" y="-90" width="20" height="120" fill="${C.honey}" ${st(3)}/>
        <path d="M-10 30 L0 54 L10 30 Z" fill="${C.sand}" ${st(3)}/><rect x="-10" y="-106" width="20" height="18" rx="4" fill="${C.pink}" ${st(3)}/></g>
      ${anak(100, 300, .95, C.sage, { mood: "senang", lengan: [[34, -10, 56, -38]] })}
      <rect x="390" y="150" width="22" height="70" rx="6" fill="${C.sky}" ${st(3)}/><rect x="390" y="140" width="22" height="16" rx="4" fill="${C.cream}" ${st(3)}/>`;
  };

  ART["berpikir-sebelum-mulai"] = () => `
    ${blob(250, 210, 215, 175, C.honey, .22)}
    ${awan(250, 120, 1.55)}
    <g transform="translate(160 118)">${[0, 1, 2, 3].map((i) => `<circle cx="${i * 15}" cy="${i % 2 ? -4 : 2}" r="10" fill="${C.sage}" ${st(2.2)}/>`).join("")}
      <circle cx="56" cy="-6" r="11" fill="${C.sageD}" ${st(2.2)}/><circle cx="59" cy="-9" r="2" fill="${O}"/></g>
    <g transform="translate(246 112)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-11" rx="7" ry="11" transform="rotate(${a})" fill="${C.pink}" ${st(1.8)}/>`).join("")}<circle r="6" fill="${C.honey}" ${st(1.8)}/></g>
    <g transform="translate(330 112)"><path d="M0 0 C-30 -32 -40 6 -6 6 C-36 22 -18 40 0 8 Z" fill="${C.sky}" ${st(2.4)}/>
      <path d="M0 0 C30 -32 40 6 6 6 C36 22 18 40 0 8 Z" fill="${C.sky}" ${st(2.4)}/><path d="M0 -10 V14" ${st(3)}/></g>
    <circle cx="232" cy="214" r="9" fill="${C.cream}" ${st(2.4)}/><circle cx="226" cy="238" r="6" fill="${C.cream}" ${st(2.2)}/>
    ${anak(230, 300, 1.1, C.coral, { mood: "fokus", mata: "tutup", lengan: [[30, -14, 44, -32]] })}
    ${daun(40, 360, -20, 1)}${daun(430, 300, 200, 1)}`;

  ART["menghubungkan-ide"] = () => `
    ${blob(250, 220, 215, 160, C.sky, .22)}
    <g class="geser-kiri">${kepingKanan(90, 120, 130, 150, C.honey)}${bintang(150, 195, 26, C.cream)}</g>
    <g class="geser-kanan">${kepingKiri(232, 120, 130, 150, C.sky)}${kilau(305, 195, 1.5)}</g>
    <path d="M226 92 V110 M206 100 L216 114 M246 100 L236 114" ${st(3)}/>
    <text x="155" y="306" text-anchor="middle" font-size="22" ${font} fill="${O}">lama</text>
    <text x="300" y="306" text-anchor="middle" font-size="22" ${font} fill="${O}">baru</text>
    ${anak(410, 300, .9, C.coral, { mood: "ceria", lengan: [[-34, -12, -60, -40]] })}
    ${daun(40, 360, -30, 1)}`;

  ART["melihat-pola"] = () => {
    const bentuk = (i, x, y) => i % 2 === 0
      ? `<circle cx="${x}" cy="${y}" r="26" fill="${C.coral}" ${st(3)}/>`
      : `<path d="M${x} ${y - 28} L${x + 28} ${y + 22} L${x - 28} ${y + 22} Z" fill="${C.honey}" ${st(3)}/>`;
    let deret = "";
    for (let i = 0; i < 5; i++) deret += bentuk(i, 56 + i * 70, 130);
    return `${blob(250, 220, 220, 160, C.coral, .16)}
      <path d="M40 130 H440" stroke="${O}" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round" opacity=".5"/>
      ${deret}
      <g class="denyut"><path d="M406 102 L434 152 L378 152 Z" fill="none" stroke="${O}" stroke-width="3" stroke-dasharray="7 7" stroke-linejoin="round"/>
      <text x="406" y="146" text-anchor="middle" font-size="30" ${font} fill="${O}">?</text></g>
      ${anak(320, 300, 1.15, C.lav, { mood: "o", lengan: [[30, -20, 66, -78]] })}
      ${bunga(90, 320, 1.1)}${daun(150, 350, -20, 1)}`;
  };

  ART["mengajarkan-kembali"] = () => `
    ${blob(250, 230, 220, 165, C.sage, .22)}
    <rect x="200" y="58" width="220" height="150" rx="12" fill="#C79A63" ${st(3)}/>
    <rect x="214" y="72" width="192" height="122" rx="6" fill="#3F5A4A" ${st(2.4)}/>
    <circle cx="262" cy="118" r="22" fill="none" stroke="#F7EDC8" stroke-width="4"/>
    <path d="M262 84 V90 M262 146 V152 M228 118 H234 M290 118 H296" stroke="#F7EDC8" stroke-width="4" stroke-linecap="round"/>
    <circle cx="352" cy="138" r="24" fill="none" stroke="#F7EDC8" stroke-width="4"/><path d="M332 128 Q352 118 372 130" fill="none" stroke="#F7EDC8" stroke-width="3"/>
    <path d="M298 104 Q320 92 334 112" fill="none" stroke="#F7EDC8" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round"/>
    <path d="M250 208 L236 246 M370 208 L384 246" ${st(4)}/>
    ${anak(150, 270, 1.05, C.honey, { mood: "ceria", lengan: [[34, -14, 92, -94]] })}
    <path d="M186 172 L246 118" stroke="#8A6A3A" stroke-width="5" stroke-linecap="round"/>
    <g transform="translate(360 312)">
      <circle cx="-26" cy="-50" r="13" fill="#B98552" ${st(2.6)}/><circle cx="26" cy="-50" r="13" fill="#B98552" ${st(2.6)}/>
      <ellipse cx="0" cy="12" rx="40" ry="34" fill="#B98552" ${st(2.8)}/>
      <circle cx="0" cy="-30" r="30" fill="#B98552" ${st(2.8)}/>
      <ellipse cx="0" cy="-20" rx="13" ry="10" fill="#E8C89B" ${st(2.2)}/><ellipse cx="0" cy="-24" rx="4.5" ry="3.4" fill="${O}"/>
      <circle cx="-11" cy="-38" r="3.6" fill="${O}"/><circle cx="11" cy="-38" r="3.6" fill="${O}"/>
      <ellipse cx="0" cy="18" rx="20" ry="16" fill="#E8C89B" opacity=".8"/></g>`;

  ART["mencoba-cara-baru"] = () => `
    ${blob(250, 220, 220, 170, C.honey, .2)}
    <path d="M110 330 C150 250 200 240 230 210" fill="none" stroke="${O}" stroke-width="40" stroke-linecap="round"/>
    <path d="M110 330 C150 250 200 240 230 210" fill="none" stroke="${C.sand}" stroke-width="33" stroke-linecap="round"/>
    <path d="M230 210 C250 180 250 140 230 100" fill="none" stroke="${O}" stroke-width="40" stroke-linecap="round"/>
    <path d="M230 210 C250 180 250 140 230 100" fill="none" stroke="${C.sand}" stroke-width="33" stroke-linecap="round"/>
    <path d="M230 210 C290 220 330 200 380 150" fill="none" stroke="${O}" stroke-width="40" stroke-linecap="round"/>
    <path d="M230 210 C290 220 330 200 380 150" fill="none" stroke="${C.sand}" stroke-width="33" stroke-linecap="round"/>
    <g transform="translate(206 66)">${[0, 1, 2].map((r) => [0, 1].map((c) => `<rect x="${c * 28 + (r % 2) * 14}" y="${r * 16}" width="28" height="16" fill="${C.coral}" ${st(2.2)}/>`).join("")).join("")}</g>
    <path d="M196 54 L268 120 M268 54 L196 120" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>
    <path d="M272 214 C310 214 336 196 360 168" fill="none" stroke="${C.green}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" class="aliran"/>
    ${bintang(398, 128, 30)}
    ${anak(124, 300, .95, C.sky, { mood: "fokus", lengan: [[34, -16, 62, -40]] })}
    ${daun(420, 330, 200, 1.1)}`;

  ART["merumuskan-aturan"] = () => {
    const kartu = (x, y, t, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-74" y="-30" width="148" height="60" rx="12" fill="${C.cream}" ${st(3)}/>
      <text y="12" text-anchor="middle" font-size="32" ${font} fill="${O}">${t}</text></g>`;
    return `${blob(250, 220, 220, 165, C.lav, .2)}
      ${kartu(130, 90, "3 + 0 = 3", -5)}${kartu(140, 170, "8 + 0 = 8", 3)}${kartu(126, 250, "125 + 0 = ?", -2)}
      <path d="M220 170 C250 170 254 170 276 170" ${st(4)} fill="none"/><path d="M266 158 L280 170 L266 182" ${st(4)} fill="none"/>
      <g transform="translate(370 170)"><rect x="-84" y="-58" width="168" height="116" rx="16" fill="${C.honey}" ${st(3)}/>
        <rect x="-84" y="-58" width="168" height="30" rx="14" fill="${C.honeyD}" ${st(3)}/>
        <text y="-36" text-anchor="middle" font-size="18" ${font} fill="${O}">aturan</text>
        <text y="24" text-anchor="middle" font-size="34" ${font} fill="${O}">n + 0 = n</text></g>
      ${centang(420, 290, 2.2)}
      ${anak(320, 318, .85, C.sage, { mood: "senang", lengan: [[34, -10, 56, -30]] })}`;
  };

  ART["belajar-dari-kesalahan"] = () => {
    const isi = `<path d="M30 60 H150" stroke="#C9C1AE" stroke-width="7" stroke-linecap="round"/>${centang(180, 60, 1)}
      <path d="M30 120 H150" stroke="#C9C1AE" stroke-width="7" stroke-linecap="round"/>
      <path d="M170 108 L192 132 M192 108 L170 132" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/>
      <path d="M30 180 H150" stroke="#C9C1AE" stroke-width="7" stroke-linecap="round"/>${centang(180, 180, 1)}`;
    return `${blob(240, 230, 220, 165, C.honey, .2)}
      ${kertas(60, 100, 220, 240, -3, isi)}
      ${kaca(236, 222, .9, 10)}
      ${lampu(370, 130, 1.1)}
      ${anak(380, 300, 1, C.coral, { mood: "o", lengan: [[-34, -12, -60, -30]] })}
      ${daun(30, 90, 20, .9)}`;
  };

  ART["memindahkan-keterampilan"] = () => {
    const pintu = (x, fill, ikon) => `<g transform="translate(${x} 110)"><rect width="110" height="190" rx="54" fill="${fill}" ${st(3)}/>
      <rect x="14" y="16" width="82" height="160" rx="42" fill="#fff" opacity=".22"/>${ikon}
      <circle cx="86" cy="112" r="7" fill="${C.honey}" ${st(2.4)}/><rect x="74" y="122" width="24" height="30" rx="6" fill="${C.cream}" ${st(2.4)}/>
      <circle cx="86" cy="134" r="4" fill="${O}"/></g>`;
    return `${blob(250, 230, 225, 160, C.sage, .22)}
      ${pintu(40, C.sky, `<path d="M40 64 H70 M55 49 V79" ${st(6)} stroke="${C.cream}"/><path d="M40 64 H70 M55 49 V79" ${st(3)}/>`)}
      ${pintu(330, C.sage, `${daun(30, 70, -20, .9, C.cream)}`)}
      <path d="M130 140 C190 40 290 40 350 140" fill="none" stroke="${O}" stroke-width="3" stroke-dasharray="3 12" stroke-linecap="round" class="aliran"/>
      <g transform="translate(240 92) rotate(-15)" class="melayang">
        <circle cx="-30" cy="0" r="22" fill="${C.honey}" ${st(3)}/><circle cx="-30" cy="0" r="8" fill="${C.cream}" ${st(2.4)}/>
        <path d="M-8 -7 H48 V7 H40 V20 H30 V7 H20 V16 H10 V7 H-8 Z" fill="${C.honey}" ${st(3)}/></g>
      ${anak(240, 300, 1, C.lav, { mood: "ceria", lengan: [[-34, -12, -62, -36], [34, -12, 62, -36]] })}`;
  };

  ART["memahami-alasan"] = () => `
    ${blob(250, 220, 220, 170, C.sky, .2)}
    ${roda(190, 170, 62, 12, C.honey, 0, "putar")}
    ${roda(312, 114, 40, 8, C.sky, 22, "putar-balik")}
    ${roda(318, 236, 36, 8, C.coral, 10, "putar-balik")}
    ${anak(110, 310, .95, C.sage, { mood: "o", lengan: [[30, -18, 50, -42]] })}
    ${bubble(36, 150, 64, 60, 96, 248, `<text x="68" y="196" text-anchor="middle" font-size="42" ${font} fill="${C.red}">?</text>`)}
    ${lampu(410, 300, .8)}`;

  ART["memilih-strategi"] = () => {
    const kartu = (x, y, rot, fill, ikon, pilih) => `<g transform="translate(${x} ${y}) rotate(${rot})" class="${pilih ? "melayang" : ""}">
      <rect x="-62" y="-80" width="124" height="160" rx="16" fill="${pilih ? "#FFDA72" : C.cream}" ${st(3)}/>
      ${pilih ? `<rect x="-55" y="-73" width="110" height="146" rx="12" fill="none" stroke="#fff" stroke-width="3"/>` : ""}
      <g fill="${fill}">${ikon}</g></g>`;
    const peta = `<circle r="16" fill="${C.coral}" ${st(2.6)}/>${[[-36, -36], [36, -36], [-36, 36], [36, 36]].map(([a, b]) => `<path d="M0 0 L${a * .7} ${b * .7}" ${st(2.6)}/><circle cx="${a}" cy="${b}" r="10" fill="${C.sky}" ${st(2.4)}/>`).join("")}`;
    const kartu2 = `<rect x="-34" y="-30" width="62" height="44" rx="6" fill="${C.sage}" ${st(2.6)}/><rect x="-24" y="-16" width="62" height="44" rx="6" fill="${C.cream}" ${st(2.6)}/><path d="M-12 6 H26" ${st(2.4)}/>`;
    const gambar = `<rect x="-36" y="-30" width="72" height="56" rx="6" fill="${C.cream}" ${st(2.6)}/><path d="M-30 18 L-8 -6 L8 10 L18 0 L30 18 Z" fill="${C.sage}" ${st(2.2)}/><circle cx="18" cy="-16" r="7" fill="${C.honey}" ${st(2)}/>`;
    return `${blob(250, 220, 225, 165, C.lav, .2)}
      ${kartu(130, 170, -12, C.sky, kartu2, false)}
      ${kartu(370, 170, 12, C.sky, gambar, false)}
      ${kartu(250, 140, 0, C.sky, peta, true)}
      ${anak(250, 320, .95, C.honey, { mood: "ceria", lengan: [[0, -36, 0, -60]] })}
      ${kilau(330, 60, 1)}`;
  };

  ART["merenung-setelah-belajar"] = () => {
    const isi = `<path d="M110 0 V250" stroke="#E4C7B8" stroke-width="3"/>
      <g transform="translate(36 52)"><path d="M-8 6 V-6 H-2 L4 -16 Q10 -16 8 -6 H16 Q20 -6 18 0 L14 10 H-8 Z" fill="${C.honey}" ${st(2.4)}/></g>
      <path d="M66 52 H96" stroke="#C9C1AE" stroke-width="6" stroke-linecap="round"/>
      <g transform="translate(36 122)">${awan(0, 0, .26, C.lav)}<text y="8" text-anchor="middle" font-size="18" ${font} fill="${O}">?</text></g>
      <path d="M66 122 H96" stroke="#C9C1AE" stroke-width="6" stroke-linecap="round"/>
      <g transform="translate(36 192)"><path d="M10 -10 A14 14 0 1 0 14 6" fill="none" ${st(3.2)}/><path d="M6 -16 L12 -9 L4 -4" fill="none" ${st(3)}/></g>
      <path d="M66 192 H96" stroke="#C9C1AE" stroke-width="6" stroke-linecap="round"/>
      <path d="M130 52 H200 M130 122 H190 M130 192 H200" stroke="#C9C1AE" stroke-width="6" stroke-linecap="round"/>`;
    return `${blob(250, 220, 220, 170, C.coral, .16)}
      <path d="M390 80 A80 80 0 1 1 330 52" fill="none" stroke="${C.lavD}" stroke-width="6" stroke-linecap="round" opacity=".55" class="putar-lambat" style="transform-origin:360px 130px"/>
      ${kertas(70, 80, 230, 250, -3, isi)}
      ${anak(380, 280, 1.05, C.sky, { mood: "fokus", lengan: [[-34, -6, -66, -20]] })}
      <g transform="translate(302 254) rotate(-40)"><rect x="-7" y="-50" width="14" height="70" fill="${C.honey}" ${st(2.6)}/><path d="M-7 20 L0 36 L7 20 Z" fill="${C.sand}" ${st(2.4)}/></g>
      ${bunga(440, 90, .9)}`;
  };

  ART["menemukan-celah"] = () => {
    const warna = [[C.sage, C.sage, C.honey], [C.sage, null, C.honey], [C.honey, C.sage, null]];
    let grid = "";
    warna.forEach((baris, r) => baris.forEach((w, c) => {
      const x = 110 + c * 86, y = 64 + r * 86;
      grid += w
        ? `<rect x="${x}" y="${y}" width="78" height="78" rx="12" fill="${w}" ${st(3)}/>${w === C.sage ? centang(x + 39, y + 39, 1.3, O) : `<path d="M${x + 22} ${y + 42} Q${x + 30} ${y + 30} ${x + 39} ${y + 42} T${x + 56} ${y + 42}" fill="none" ${st(3.4)}/>`}`
        : `<rect x="${x}" y="${y}" width="78" height="78" rx="12" fill="${C.cream}" stroke="${O}" stroke-width="3" stroke-dasharray="8 8"/>`;
    }));
    return `${blob(250, 210, 220, 170, C.sky, .2)}
      <rect x="96" y="50" width="270" height="270" rx="20" fill="${C.paper}" ${st(3)}/>
      ${grid}
      ${kaca(312, 240, .7, -10)}
      ${anak(410, 300, .95, C.lav, { mood: "fokus", lengan: [[-34, -10, -58, -28]] })}
      ${daun(30, 330, -20, 1)}`;
  };

  ART["menetapkan-tujuan"] = () => {
    let kal = `<rect width="150" height="160" rx="14" fill="${C.cream}" ${st(3)}/><rect width="150" height="38" rx="14" fill="${C.red}" ${st(3)}/>
      <path d="M36 -10 V12 M114 -10 V12" ${st(4)}/>`;
    for (let i = 0; i < 5; i++) {
      const x = 16 + (i % 3) * 44, y = 54 + Math.floor(i / 3) * 48;
      kal += i === 4
        ? `<rect x="${x}" y="${y}" width="34" height="38" rx="8" fill="#FFDA72" ${st(2.6)}/>${bintang(x + 17, y + 19, 12)}`
        : `<rect x="${x}" y="${y}" width="34" height="38" rx="8" fill="${C.paper}" ${st(2.2)}/>${centang(x + 17, y + 19, .9)}`;
    }
    return `${blob(250, 220, 225, 165, C.honey, .2)}
      <g transform="translate(160 160)">
        <circle r="100" fill="${C.cream}" ${st(3)}/><circle r="72" fill="${C.coral}" ${st(3)}/><circle r="44" fill="${C.cream}" ${st(3)}/><circle r="18" fill="${C.red}" ${st(3)}/>
        <g class="tancap"><path d="M0 0 L96 -70" ${st(5)}/><path d="M96 -70 L118 -70 L106 -86 Z M96 -70 L96 -48 L112 -60 Z" fill="${C.sky}" ${st(2.6)}/></g></g>
      <g transform="translate(300 160) rotate(4)">${kal}</g>
      ${anak(250, 320, .95, C.sage, { mood: "ceria", lengan: [[-30, -24, -54, -60], [30, -24, 54, -60]] })}`;
  };

  // Sampul: jalan berkelok naik bukit dengan kelereng warna-warni.
  ART.sampul = () => {
    const titik = [[140, 520], [250, 470], [360, 450], [430, 380], [360, 320], [270, 270], [300, 200], [400, 160], [490, 110]];
    let jalan = `M${titik[0][0]} ${titik[0][1]}`;
    for (let i = 1; i < titik.length; i++) {
      const [x0, y0] = titik[i - 1], [x1, y1] = titik[i];
      jalan += ` Q${x0 + (x1 - x0) * .5 + (i % 2 ? 40 : -40)} ${y0 + (y1 - y0) * .5} ${x1} ${y1}`;
    }
    const pita = ["#F7C948", "#F08A6B", "#9AD0A0", "#8BC8FA", "#B9A5E0", "#F2A0B8"];
    const kel = titik.slice(1, 8).map(([x, y], i) => kelereng(x, y, 22 - i * 1.4, pita[i % 6])).join("");
    return `${blob(380, 330, 290, 250, C.sand, .75)}
      <path d="M90 600 C180 440 300 380 640 300 V600 Z" fill="#E1CFA6" opacity=".7"/>
      <path d="${jalan}" fill="none" stroke="${O}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${jalan}" fill="none" stroke="${C.cream}" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${jalan}" fill="none" stroke="${C.sandD}" stroke-width="3" stroke-dasharray="2 16" stroke-linecap="round"/>
      ${kel}
      <path d="M490 110 V20" ${st(4)}/><path d="M492 22 L556 40 L492 60 Z" fill="${C.red}" ${st(3)}/>
      ${anak(112, 462, 1.45, C.honey, { mood: "ceria", lengan: [[36, -8, 68, -36]], kelas: "melompat" })}
      ${daun(30, 300, -40, 1.4)}${daun(20, 360, -10, 1.1, "#B6C4A8")}${daun(590, 470, 200, 1.3)}
      ${bunga(70, 250, 1.3)}${bunga(600, 410, 1.1)}${bunga(560, 540, .9)}
      ${kilau(560, 120, 1.2)}`;
  };

  window.ART = ART;
  window.KELERENG = kelereng;
})();
