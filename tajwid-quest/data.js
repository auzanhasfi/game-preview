/* ==========================================================================
   TAJWID QUEST — KANDUNGAN
   Legenda 5 Adik-Beradik Nun Sakinah. Bahasa Malaysia, sasaran 8–12 tahun.
   Setiap bab: STORY → KENALI HERO → LATIHAN → BATTLE.
   ========================================================================== */

const Quest = (() => {

  /* --------------------------------------------------- CERITA PEMBUKAAN */
  const opening = [
    { art: "kristal", who: null, text: "Di sebuah kerajaan yang jauh… <b>Kerajaan Tilawah</b> pernah mempunyai bacaan yang paling indah." },
    { art: "kristal-broken", who: null, text: "Tetapi suatu hari… 💥 <b>Kristal Tajwid</b> pecah! Bunyi huruf mula bercampur-campur." },
    { art: "mimi-sad", who: "Mimi", text: "Ada yang perlu dibaca jelas. Ada yang perlu disamarkan. Ada yang bertukar. Semuanya jadi keliru!" },
    { art: "mimi", who: "Mimi", text: "Saya mesti mencari mereka! Saya mesti selamatkan Kerajaan Tilawah!" },
    { art: "izhar", who: "Kapten Izhar", text: "💥 BOOM! Berhenti! Kalau kamu mahu menyelamatkan Kerajaan Tilawah, kamu mesti mencari <b>kami berlima</b>!" },
    { art: "mimi-wow", who: "Mimi", text: "Berlima? Siapa kamu semua?" },
    { art: "izhar", who: "Kapten Izhar", text: "Kami ialah <b>5 ADIK-BERADIK NUN SAKINAH</b> — penjaga bacaan Nun Sakinah &amp; Tanwin!" },
  ];

  /* ------------------------------------------------------------- BAB / HERO */
  const chapters = [
    {
      id: "izhar",
      art: "izhar",
      emoji: "🛡️",
      name: "Kapten Izhar Halqi",
      short: "Kapten Izhar",
      rule: "Izhar Halqi",
      power: "Baca Jelas",
      powerEmoji: "🔊",
      theme: "gold",
      letters: ["ء", "ه", "ع", "ح", "غ", "خ"],
      lettersLabel: "6 huruf Halqi",
      personality: "Tegas, jelas dan berani.",
      how: "Baca bunyi Nun dengan <b>JELAS</b> — tiada dengung, tiada samar.",
      story: [
        { who: "Kapten Izhar", text: "Sayalah yang pertama! Saya tidak suka bunyi Nun disembunyikan." },
        { who: "Kapten Izhar", text: "Kalau selepas Nun Sakinah atau Tanwin datang huruf <b>kerongkong</b>… saya akan muncul!" },
        { who: "Mimi", text: "Huruf kerongkong? Yang mana satu?" },
        { who: "Kapten Izhar", text: "Enam sahaja: <b>ء ه ع ح غ خ</b>. Jika huruf Halqi datang, jangan sembunyikan bunyi Nun. Baca dengan JELAS!" },
      ],
      example: { arabic: "مَنْ آمَنَ", latin: "man āmana", note: "Nun Sakinah bertemu ء" },
      moreExamples: [
        { arabic: "مِنْهُمْ", latin: "minhum", note: "bertemu ه" },
        { arabic: "عَلِيمٌ حَكِيمٌ", latin: "'alīmun ḥakīm", note: "Tanwin bertemu ح" },
      ],
      drills: [
        {
          q: "Cari huruf Halqi yang betul!",
          hint: "Ingat 6 huruf kerongkong.",
          opts: ["ء", "ب", "م", "ت"], correct: 0, arabic: true,
          why: "ء ialah huruf Halqi pertama. ب itu Iqlab, م itu Idgham, ت itu Ikhfa'.",
        },
        {
          q: "Yang manakah BUKAN huruf Kapten Izhar?",
          hint: "ء ه ع ح غ خ sahaja milik Izhar.",
          opts: ["ح", "غ", "س", "خ"], correct: 2, arabic: true,
          why: "س bukan huruf kerongkong — ia milik Ninja Ikhfa'.",
        },
        {
          q: "مَنْ آمَنَ — bagaimana bunyi Nun dibaca?",
          hint: "Kapten Izhar tidak suka sembunyi.",
          opts: ["Jelas &amp; terang", "Samar dengan dengung", "Bertukar jadi Mim", "Digabung terus"], correct: 0,
          why: "Nun Sakinah bertemu ء (huruf Halqi) ➜ Izhar: baca JELAS.",
        },
        {
          q: "Berapa huruf yang dijaga Kapten Izhar?",
          hint: "Kira: ء ه ع ح غ خ",
          opts: ["4", "6", "15", "1"], correct: 1,
          why: "Enam huruf kerongkong: ء ه ع ح غ خ.",
        },
      ],
      battle: [
        { arabic: "مِنْ خَوْفٍ", latin: "min khaufin", why: "نْ bertemu خ ➜ huruf Halqi ➜ Izhar!" },
        { arabic: "أَنْعَمْتَ", latin: "an'amta", why: "نْ bertemu ع ➜ huruf Halqi ➜ Izhar!" },
      ],
    },

    {
      id: "ikhfa",
      art: "ikhfa",
      emoji: "🥷",
      name: "Ninja Ikhfa' Hakiki",
      short: "Ninja Ikhfa'",
      rule: "Ikhfa' Hakiki",
      power: "Samar + Dengung",
      powerEmoji: "🌫️",
      theme: "purple",
      letters: ["ت","ث","ج","د","ذ","ز","س","ش","ص","ض","ط","ظ","ف","ق","ك"],
      lettersLabel: "15 huruf Ikhfa'",
      personality: "Senyap, pantas dan suka bersembunyi.",
      how: "Jangan terlalu jelas… jangan pula hilang. <b>Samarkan</b> bunyi Nun dengan dengung.",
      story: [
        { who: "Ninja Ikhfa'", text: "Ssshhhhh… 🌫️" },
        { who: "Mimi", text: "Eh! Dari mana kamu datang?!" },
        { who: "Ninja Ikhfa'", text: "Saya paling ramai hurufnya — <b>15 huruf</b>! Saya suka bersembunyi dalam bayang-bayang." },
        { who: "Ninja Ikhfa'", text: "Jangan terlalu jelas… jangan pula hilangkan bunyinya… <b>samarkan</b> bunyi Nun dengan dengung!" },
      ],
      example: { arabic: "مَنْ تَابَ", latin: "man tāba", note: "Nun Sakinah bertemu ت" },
      moreExamples: [
        { arabic: "مِنْ قَبْلُ", latin: "min qablu", note: "bertemu ق" },
        { arabic: "رِيحٍ صَرْصَرٍ", latin: "rīḥin ṣarṣar", note: "Tanwin bertemu ص" },
      ],
      drills: [
        {
          q: "Ninja muncul! Bagaimana bunyi Nun dibaca?",
          hint: "Bukan jelas, bukan hilang.",
          opts: ["🟢 Baca jelas", "🟡 Baca samar dengan dengung", "🔴 Hilangkan bunyi Nun"], correct: 1,
          why: "Ikhfa' bermaksud menyembunyikan — bunyi Nun disamarkan, bukan dibuang.",
        },
        {
          q: "Berapa huruf Ninja Ikhfa'?",
          hint: "Dia paling ramai!",
          opts: ["6", "15", "2", "1"], correct: 1,
          why: "15 huruf — paling banyak antara semua adik-beradik.",
        },
        {
          q: "Yang manakah huruf Ninja Ikhfa'?",
          hint: "Bukan Halqi, bukan ي ن م و ل ر, bukan ب.",
          opts: ["ء", "ق", "ي", "ب"], correct: 1, arabic: true,
          why: "ق ialah huruf Ikhfa'. ء=Izhar, ي=Idgham, ب=Iqlab.",
        },
        {
          q: "مَنْ تَابَ — hukum apa?",
          hint: "ت milik siapa?",
          opts: ["Izhar Halqi", "Ikhfa' Hakiki", "Iqlab", "Idgham"], correct: 1,
          why: "نْ bertemu ت ➜ salah satu 15 huruf ➜ Ikhfa' Hakiki.",
        },
      ],
      battle: [
        { arabic: "أَنْتُمْ", latin: "antum", why: "نْ bertemu ت ➜ Ikhfa'!" },
        { arabic: "مِنْ شَرِّ", latin: "min syarri", why: "نْ bertemu ش ➜ Ikhfa'!" },
      ],
    },

    {
      id: "ghunna",
      art: "ghunna",
      emoji: "🌿",
      name: "Kembar Ghunna",
      short: "Ghunna",
      rule: "Idgham Bighunnah",
      power: "Gabung + Dengung",
      powerEmoji: "🎵",
      theme: "lime",
      letters: ["ي", "ن", "م", "و"],
      lettersLabel: "4 huruf (ي ن م و)",
      personality: "Ceria, lembut dan suka berdengung.",
      how: "Bunyi Nun <b>dimasukkan</b> ke huruf selepasnya, dibaca dengan <b>dengung 2 harakat</b>.",
      story: [
        { who: "Kapten Izhar", text: "Adik-beradik ketiga sebenarnya bukan seorang…" },
        { who: "Mimi", text: "Hah? Jadi siapa?" },
        { who: "Ghunna", text: "👯 Kembar Idgham! Kami sentiasa bergerak bersama — tetapi kuasa kami berbeza!" },
        { who: "Ghunna", text: "Saya <b>Ghunna</b>. Saya suka bergabung… tetapi jangan lupa — saya mesti <b>berdengung</b>! 🎵" },
      ],
      example: { arabic: "مَنْ يَعْمَلْ", latin: "may ya'mal", note: "Nun Sakinah bertemu ي" },
      moreExamples: [
        { arabic: "مِنْ مَاءٍ", latin: "mim mā'in", note: "bertemu م" },
        { arabic: "خَيْرًا نَرَهُ", latin: "khairan narahu", note: "Tanwin bertemu ن" },
      ],
      drills: [
        {
          q: "Pilih kuasa yang betul untuk مَنْ يَعْمَلْ",
          hint: "ي milik kembar yang mana?",
          opts: ["⚔️ Jelas", "🌫️ Samar", "🎵 Gabung + dengung"], correct: 2,
          why: "نْ bertemu ي ➜ Idgham Bighunnah ➜ gabung dengan dengung.",
        },
        {
          q: "Huruf Ghunna ialah?",
          hint: "Empat huruf sahaja.",
          opts: ["ل ر", "ي ن م و", "ء ه ع", "ب"], correct: 1, arabic: true,
          why: "ي ن م و — mudah diingat sebagai perkataan 'YANMU'.",
        },
        {
          q: "Berapa harakat dengung Ghunna?",
          hint: "Sama seperti kebanyakan dengung.",
          opts: ["1 harakat", "2 harakat", "4 harakat", "Tiada dengung"], correct: 1,
          why: "Dengung Idgham Bighunnah ialah 2 harakat.",
        },
        {
          q: "Bila Nun Sakinah &amp; huruf idgham dalam SATU perkataan (contoh دُنْيَا)?",
          hint: "Ini pengecualian istimewa.",
          opts: ["Tetap Idgham", "Jadi Izhar", "Jadi Iqlab", "Jadi Ikhfa'"], correct: 1,
          why: "Dalam satu kalimah, bacaannya Izhar Mutlaq — bukan Idgham. Contoh: دُنْيَا, بُنْيَان.",
        },
      ],
      battle: [
        { arabic: "مَنْ وَجَدَ", latin: "maw wajada", why: "نْ bertemu و ➜ Idgham Bighunnah!" },
        { arabic: "مِنْ نُورٍ", latin: "min nūrin", why: "نْ bertemu ن ➜ Idgham Bighunnah!" },
      ],
    },

    {
      id: "laghunnah",
      art: "laghunnah",
      emoji: "⚔️",
      name: "Kembar Laghunnah",
      short: "Laghunnah",
      rule: "Idgham Bilaghunnah",
      power: "Gabung Tanpa Dengung",
      powerEmoji: "🚫🎵",
      theme: "cyan",
      letters: ["ل", "ر"],
      lettersLabel: "2 huruf sahaja (ل ر)",
      personality: "Tenang, pantas dan tidak suka membuang masa.",
      how: "Bunyi Nun dimasukkan ke huruf selepasnya — <b>tanpa dengung</b>.",
      story: [
        { who: "Laghunnah", text: "Saya kembar kedua. Saya juga suka bergabung…" },
        { who: "Laghunnah", text: "…tetapi saya <b>tidak berdengung</b>! ⚔️ Terus sahaja, tiada buang masa." },
        { who: "Mimi", text: "Kamu ada berapa huruf?" },
        { who: "Laghunnah", text: "Dua sahaja: <b>ل</b> dan <b>ر</b>. Ingat baik-baik!" },
      ],
      example: { arabic: "مِنْ رَبِّهِمْ", latin: "mir rabbihim", note: "Nun Sakinah bertemu ر" },
      moreExamples: [
        { arabic: "هُدًى لِّلْمُتَّقِينَ", latin: "hudal lilmuttaqīn", note: "Tanwin bertemu ل" },
        { arabic: "مِنْ لَدُنْهُ", latin: "mil ladunhu", note: "bertemu ل" },
      ],
      drills: [
        {
          q: "Laghunnah ada dua huruf sahaja. Siapa mereka?",
          hint: "Bukan ي ن م و.",
          opts: ["ي ن", "م و", "ل ر", "ء ه"], correct: 2, arabic: true,
          why: "ل dan ر sahaja — gabung tanpa dengung.",
        },
        {
          q: "مِنْ رَبِّهِمْ dibaca 'mir rabbihim'. Ada dengung?",
          hint: "Nama dia 'Bila-ghunnah'.",
          opts: ["Ada dengung 2 harakat", "Tiada dengung", "Dengung 4 harakat"], correct: 1,
          why: "Bila- bermaksud 'tanpa'. Jadi Bilaghunnah = gabung TANPA dengung.",
        },
        {
          q: "Apa beza Ghunna dengan Laghunnah?",
          hint: "Dua-dua bergabung, tapi…",
          opts: ["Ghunna berdengung, Laghunnah tidak", "Laghunnah berdengung, Ghunna tidak", "Dua-dua berdengung", "Dua-dua tidak berdengung"], correct: 0,
          why: "Kembar yang sama-sama bergabung, cuma Ghunna sahaja yang berdengung.",
        },
        {
          q: "نْ bertemu ل — kuasa siapa?",
          hint: "Lihat huruf dengan teliti.",
          opts: ["🌿 Ghunna", "⚔️ Laghunnah", "🥷 Ninja Ikhfa'", "🛡️ Kapten Izhar"], correct: 1,
          why: "ل milik Laghunnah ➜ gabung tanpa dengung.",
        },
      ],
      battle: [
        { arabic: "غَفُورٌ رَحِيمٌ", latin: "ghafūrur raḥīm", why: "Tanwin bertemu ر ➜ Idgham Bilaghunnah!" },
        { arabic: "مِنْ لَدُنْهُ", latin: "mil ladunhu", why: "نْ bertemu ل ➜ Idgham Bilaghunnah!" },
      ],
    },

    {
      id: "iqlab",
      art: "iqlab",
      emoji: "🔄",
      name: "Ejen Iqlab",
      short: "Ejen Iqlab",
      rule: "Iqlab",
      power: "Tukar ن → م",
      powerEmoji: "🔄",
      theme: "pink",
      letters: ["ب"],
      lettersLabel: "1 huruf rahsia (ب)",
      personality: "Bijak, pantas dan mempunyai kuasa perubahan.",
      how: "Bunyi Nun <b>berubah menjadi Mim</b>, disertai dengung, bibir tertutup ringan.",
      story: [
        { who: "Ejen Iqlab", text: "Jangan panik! 🕶️ Saya ejen terakhir." },
        { who: "Ejen Iqlab", text: "Saya ada <b>satu huruf rahsia</b> sahaja…" },
        { who: "Mimi", text: "Huruf apa?!" },
        { who: "Ejen Iqlab", text: "Huruf <b>ب</b>! Apabila saya melihat ب… saya akan mengubah Nun! ✨ <b>ن → م</b>" },
      ],
      example: { arabic: "مِنْ بَعْدِ", latin: "mim ba'di", note: "Nun Sakinah bertemu ب" },
      moreExamples: [
        { arabic: "سَمِيعٌ بَصِيرٌ", latin: "samī'um baṣīr", note: "Tanwin bertemu ب" },
        { arabic: "أَنْبِئْهُمْ", latin: "ambi'hum", note: "نْ bertemu ب" },
      ],
      transform: true,
      drills: [
        {
          q: "Nun Sakinah bertemu ب — bunyi Nun bertukar jadi apa?",
          hint: "Bibir tertutup…",
          opts: ["Bunyi ن kekal", "Bunyi م", "Bunyi ب", "Hilang terus"], correct: 1,
          why: "Iqlab = menukar. Bunyi Nun ditukar jadi Mim + dengung.",
        },
        {
          q: "Berapa huruf Ejen Iqlab?",
          hint: "Rahsia — sedikit sahaja!",
          opts: ["1", "2", "6", "15"], correct: 0,
          why: "Satu sahaja: ب.",
        },
        {
          q: "مِنْ بَعْدِ dibaca sebagai?",
          hint: "n bertukar jadi m.",
          opts: ["min ba'di", "mim ba'di", "mib ba'di", "ming ba'di"], correct: 1,
          why: "Bunyi n ➜ m sebab bertemu ب.",
        },
        {
          q: "Dalam mashaf, apa tanda Iqlab?",
          hint: "Huruf kecil di atas Nun.",
          opts: ["Sukun besar", "Mim kecil di atas huruf", "Garis merah", "Tiada tanda"], correct: 1,
          why: "Mashaf biasanya letak mim kecil (ـمـ) di atas Nun/Tanwin.",
        },
      ],
      battle: [
        { arabic: "أَنْبِئْهُمْ", latin: "ambi'hum", why: "نْ bertemu ب ➜ Iqlab!" },
        { arabic: "سَمِيعٌ بَصِيرٌ", latin: "samī'um baṣīr", why: "Tanwin bertemu ب ➜ Iqlab!" },
      ],
    },
  ];

  /* ------------------------------------------------------- BOSS: SYAITAN */
  const boss = {
    id: "boss",
    art: "syaitan",
    emoji: "👹",
    name: "Syaitan Keliru",
    theme: "red",
    intro: [
      { who: "Syaitan Keliru", text: "Hahaha! Kamu sudah jumpa kelima-lima hero… tetapi saya sudah <b>mencampurkan semua hukum</b>!" },
      { who: "Mimi", text: "Tidak! Kami akan betulkan semuanya!" },
      { who: "Syaitan Keliru", text: "Buktikan! Pilih hero yang betul untuk setiap bacaan — kalau kamu berani!" },
    ],
    rounds: [
      { arabic: "مَنْ تَابَ", latin: "man tāba", answer: "ikhfa", taunt: "Ini Izhar!", why: "نْ bertemu ت ➜ salah satu 15 huruf ➜ Ikhfa' Hakiki." },
      { arabic: "مِنْ بَعْدِ", latin: "mim ba'di", answer: "iqlab", taunt: "Ini Idgham!", why: "نْ bertemu ب ➜ Iqlab ➜ ن bertukar jadi م." },
      { arabic: "مِنْ رَبِّهِمْ", latin: "mir rabbihim", answer: "laghunnah", taunt: "Mesti Bighunnah!", why: "نْ bertemu ر ➜ Idgham Bilaghunnah ➜ tiada dengung." },
      { arabic: "مَنْ آمَنَ", latin: "man āmana", answer: "izhar", taunt: "Ini Ikhfa'!", why: "نْ bertemu ء ➜ huruf Halqi ➜ Izhar: baca jelas." },
      { arabic: "مَنْ يَعْمَلْ", latin: "may ya'mal", answer: "ghunna", taunt: "Ini Iqlab!", why: "نْ bertemu ي ➜ Idgham Bighunnah ➜ gabung + dengung." },
      { arabic: "أَنْعَمْتَ", latin: "an'amta", answer: "izhar", taunt: "Ini Idgham!", why: "نْ bertemu ع ➜ huruf Halqi ➜ Izhar." },
      { arabic: "مِنْ قَبْلُ", latin: "min qablu", answer: "ikhfa", taunt: "Iqlab! Sebab ada ب!", why: "Yang penting huruf SELEPAS Nun ialah ق ➜ Ikhfa', bukan ب." },
      { arabic: "غَفُورٌ رَحِيمٌ", latin: "ghafūrur raḥīm", answer: "laghunnah", taunt: "Izhar!", why: "Tanwin bertemu ر ➜ Idgham Bilaghunnah." },
    ],
    win: [
      { who: "Syaitan Keliru", text: "Tidaaak! Bacaan kamu terlalu tepat! 💥" },
      { who: "Mimi", text: "Kristal Tajwid sudah bercantum semula! Kerajaan Tilawah selamat! ✨" },
    ],
  };

  /* --------------------------------------------------------------- PANGKAT */
  /* `min` dikira daripada bilangan hero dikumpul + 1 jika boss dikalahkan.
     Pangkat 👑 hanya terbuka selepas Syaitan Keliru tumpas (5 hero + boss = 6). */
  const ranks = [
    { min: 0, emoji: "🌱", name: "Pelatih Tajwid",     short: "Pelatih" },
    { min: 1, emoji: "⭐", name: "Pemburu Huruf",      short: "Pemburu Huruf" },
    { min: 2, emoji: "⭐", name: "Kenalan Nun",        short: "Kenalan Nun" },
    { min: 3, emoji: "⭐", name: "Sahabat 5 Hero",     short: "Sahabat Hero" },
    { min: 4, emoji: "⭐", name: "Panglima Tajwid",    short: "Panglima" },
    { min: 6, emoji: "👑", name: "Master Nun Sakinah", short: "Master Nun" },
  ];

  function rankFor(score) {
    let r = ranks[0];
    ranks.forEach((x) => { if (score >= x.min) r = x; });
    return r;
  }

  /* --------------------------------------------------------------- HELPERS */
  function chapter(id) {
    return chapters.find((c) => c.id === id);
  }
  const heroPickList = chapters.map((c) => ({ id: c.id, emoji: c.emoji, short: c.short, rule: c.rule, theme: c.theme }));

  return { opening, chapters, boss, ranks, rankFor, chapter, heroPickList };
})();
