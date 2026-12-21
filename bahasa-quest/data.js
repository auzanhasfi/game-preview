/* ==========================================================================
   BAHASA QUEST — KANDUNGAN PENDIDIKAN BAHASA MALAYSIA
   Topik: Kata Ganda, Sinonim, Antonim, Penjodoh Bilangan & Simpulan Bahasa.
   Menampilkan soalan MCQ lembaran kerja pelajar + mod misi cerita & boss.
   ========================================================================== */

const Quest = (() => {

  /* --------------------------------------------------- CERITA PEMBUKAAN */
  const opening = [
    { art: "kristal", who: null, text: "Di <b>Kota Bahasa</b>, semua pelajar pandai menggunakan perkataan yang indah dan tepat." },
    { art: "kristal-broken", who: null, text: "Tiba-tiba… 💥 <b>Kristal Bahasa</b> retak! Raksasa Keliru mengacau-bilaukan makna kata." },
    { art: "kancil-sad", who: "Kancil", text: "Aduh! Kata ganda jadi tunggang-langgang, sinonim tertukar dengan antonim, penjodoh bilangan pula salah!" },
    { art: "kancil", who: "Kancil", text: "Jom bantu Kancil mencari <b>5 Hero Bahasa</b> dan pulihkan Kristal Bahasa bersama-sama!" },
  ];

  /* ------------------------------------------------------------- BAB / HERO */
  const chapters = [
    /* ======================================================= 1. KATA GANDA */
    {
      id: "kata-ganda",
      art: "kata-ganda",
      emoji: "👯",
      name: "Kapten Ganda",
      short: "Kata Ganda",
      rule: "Menggandakan Kata Dasar",
      power: "Kuasa Gandaan ×2",
      powerEmoji: "✨",
      theme: "gold",
      chips: ["Penuh", "Separa", "Berentak", "Berimbuhan"],
      chipsLabel: "4 Jenis Kata Ganda",
      personality: "Bersemangat, kemas dan suka berpasangan.",
      how: "Kata ganda terbentuk apabila <b>kata dasar diulang</b> sama ada penuh (<i>kedai-kedai</i>), berentak (<i>bengkang-bengkok</i>), separa (<i>lelabah</i>) atau berimbuhan (<i>bercakap-cakap</i>).",
      story: [
        { who: "Kapten Ganda", text: "Salam pelajar pintar! Saya <b>Kapten Ganda</b>, penjaga kata yang berulang." },
        { who: "Kancil", text: "Kenapa perkataan ada tanda sempang <b>(-)</b> di tengah-tengah?" },
        { who: "Kapten Ganda", text: "Itu tanda <b>Kata Ganda</b>! Kadang-kadang bunyinya sama seperti <i>kedai-kedai</i>, kadang-kadang berirama seperti <i>kurus-kering</i> dan <i>calar-balar</i>!" },
      ],
      example: { main: "bengkang-bengkok", sub: "Kata Ganda Berentak", note: "Maksud: berbelok-belok atau tidak lurus." },
      moreExamples: [
        { main: "kedai-kedai", sub: "Kata Ganda Penuh", note: "Menunjukkan bilangan lebih daripada satu." },
        { main: "berulang-alik", sub: "Kata Ganda Berimbuhan", note: "Pergi dan balik berulang kali." },
        { main: "kurus-kering", sub: "Kata Ganda Berentak", note: "Sangat kurus kerana kurang makan." },
      ],
      machine: [
        { base: "kedai", out: "kedai-kedai", jenis: "Kata Ganda Penuh", ayat: "Kedai-kedai itu dibangunkan untuk peniaga." },
        { base: "kurus", out: "kurus-kering", jenis: "Kata Ganda Berentak", ayat: "Badannya kurus-kering kerana kurang makan." },
        { base: "bengkang", out: "bengkang-bengkok", jenis: "Kata Ganda Berentak", ayat: "Sungai Brunei kelihatan bengkang-bengkok." },
        { base: "berulang", out: "berulang-alik", jenis: "Kata Ganda Berimbuhan", ayat: "Ali berulang-alik ke sekolah berjalan kaki." },
      ],
      drills: [
        {
          q: "1. <u>Kedai</u> - ______ itu dibangunkan untuk peniaga-peniaga bumiputera.",
          hint: "Gandaan penuh bagi perkataan 'kedai'.",
          opts: ["kedai", "kedaian", "kekedai", "berkedai"], correct: 0,
          why: "<b>Kedai-kedai</b> ialah kata ganda penuh yang menunjukkan banyak kedai.",
        },
        {
          q: "2. <u>Tanah</u> - ______ di kebun itu sangat subur.",
          hint: "Pasangan kata ganda berentak bagi 'tanah'.",
          opts: ["tanahan", "tanih", "tani", "tanah-tanah"], correct: 1,
          why: "<b>Tanah-tanih</b> ialah kata ganda berentak yang bermaksud pelbagai jenis tanah.",
        },
        {
          q: "3. Semua tawanan perang itu <u>kurus</u> - ______ kerana tidak diberi makanan yang cukup.",
          hint: "Pasangan berentak bagi 'kurus' ialah sesuatu yang menunjukkan sangat kurus.",
          opts: ["kurusan", "kering", "kurus", "kekurusan"], correct: 1,
          why: "<b>Kurus-kering</b> bermaksud terlalu kurus hingga menampakkan tulang.",
        },
        {
          q: "4. Sungai Brunei kelihatan <u>bengkang</u> - ______ apabila dilihat dari udara.",
          hint: "Bentuk sungai yang berbelok-belok.",
          opts: ["bengkok", "bengkung", "bengkang", "belok"], correct: 0,
          why: "<b>Bengkang-bengkok</b> ialah kata ganda berentak yang bermaksud berkelok-kelok.",
        },
        {
          q: "5. Walaupun umurnya sudah lima belas tahun tetapi perangainya masih <u>kebudak</u> - ______.",
          hint: "Perlu imbuhan akhiran '-an' pada kata kedua.",
          opts: ["budak", "kebudak", "budakan", "membudak"], correct: 2,
          why: "<b>Kebudak-budakan</b> ialah kata ganda berimbuhan bermaksud bersikap seperti kanak-kanak.",
        },
        {
          q: "6. Pak Ali <u>bercakap</u> - ______ dengan orang itu sebelum pergi ke masjid.",
          hint: "Imbuhan 'ber-' kekal di hadapan kata pertama sahaja.",
          opts: ["bercakap", "cakap", "cakapan", "percakap"], correct: 1,
          why: "<b>Bercakap-cakap</b> bermaksud berbual-bual mesra antara satu sama lain.",
        },
        {
          q: "7. Rumah besar itu diperbuat daripada <u>batu</u> - ______.",
          hint: "Bahan binaan dinding rumah.",
          opts: ["batuan", "bata", "membatu", "batu"], correct: 1,
          why: "<b>Batu-bata</b> ialah kata ganda berentak yang merujuk kepada blok bata binaan.",
        },
        {
          q: "8. Mula-mula mereka bertengkar, kemudian mereka <u>bertolak</u> - ______.",
          hint: "Menunjukkan perbuatan saling menolak.",
          opts: ["tolakan", "ansur", "tarikan", "pukulan"], correct: 0,
          why: "<b>Bertolak-tolakan</b> ialah kata ganda berimbuhan yang bermaksud saling menolak antara satu sama lain.",
        },
        {
          q: "9. Kulitnya <u>calar</u> - ______ akibat ditusuk oleh duri-duri pokok bunga di halaman rumah itu.",
          hint: "Pasangan berentak bagi 'calar' yang bermaksud banyak kesan goresan.",
          opts: ["calaran", "balar", "bercalar", "calar"], correct: 1,
          why: "<b>Calar-balar</b> ialah kata ganda berentak yang bermaksud penuh dengan kesan calar.",
        },
        {
          q: "10. Ali <u>berulang</u> - ______ ke sekolah hanya dengan berjalan kaki.",
          hint: "Pergi dan pulang setiap hari.",
          opts: ["ulangan", "ulang", "alik", "balik"], correct: 2,
          why: "<b>Berulang-alik</b> bermaksud pergi dan datang kembali berulang kali.",
        },
        {
          q: "Penduduk kampung bekerjasama ______ membersihkan kawasan surau.",
          hint: "Kata ganda berentak yang bermaksud melakukan kerja secara berkumpulan.",
          opts: ["gotong-royong", "kacau-bilau", "hiruk-pikuk", "lintang-pukang"], correct: 0,
          why: "<b>Gotong-royong</b> bermaksud melakukan sesuatu pekerjaan secara bersama-sama.",
        },
        {
          q: "Suasana di pasar malam itu sungguh ______ dengan suara penjual dan pembeli.",
          hint: "Bising dan riuh-rendah.",
          opts: ["sunyi-sepi", "hiruk-pikuk", "lemah-lembut", "warna-warni"], correct: 1,
          why: "<b>Hiruk-pikuk</b> bermaksud keadaan yang sangat bising atau riuh-rendah.",
        },
        {
          q: "Pencuri itu lari ______ apabila dikejar oleh pihak polis.",
          hint: "Lari dengan tidak tentu arah kerana ketakutan.",
          opts: ["lintang-pukang", "compang-camping", "gundah-gulana", "mundar-mandir"], correct: 0,
          why: "<b>Lintang-pukang</b> bermaksud berlari dengan tidak menentu arah kerana cemas.",
        },
        {
          q: "Ibu membeli pelbagai jenis ______ tradisional untuk jamuan petang.",
          hint: "Pelbagai jenis kuih.",
          opts: ["sayur-mayur", "kuih-muih", "lauk-pauk", "rempah-ratus"], correct: 1,
          why: "<b>Kuih-muih</b> bermaksud bermacam-macam jenis kuih.",
        },
      ],
      battle: [
        { q: "Pilih kata ganda berentak yang betul: 'Pakaian pengemis itu ______.'", opts: ["compang-camping", "riuh-rendah", "mandi-manda", "saki-baki"], correct: 0, why: "<b>Compang-camping</b> bermaksud koyak-rabak dan tidak terurus." },
        { q: "Pilih ayat menggunakan kata ganda yang betul:", opts: ["Gunung-ganang di negeri itu sangat tinggi.", "Buku-buku-buku itu tersusun kemas.", "Mereka berlari-larikan di padang.", "Kereta-keretan bergerak laju."], correct: 0, why: "<b>Gunung-ganang</b> ialah kata ganda berentak yang tepat untuk banyak gunung." },
      ],
    },

    /* ========================================================== 2. SINONIM */
    {
      id: "sinonim",
      art: "sinonim",
      emoji: "🪞",
      name: "Pendekar Cermin",
      short: "Sinonim",
      rule: "Perkataan Seerti (Sama Makna)",
      power: "Kuasa Cermin Makna",
      powerEmoji: "🔁",
      theme: "cyan",
      chips: ["cantik = indah", "gembira = riang", "bijak = pintar", "pantas = laju"],
      chipsLabel: "Contoh Pasangan Seerti",
      personality: "Teliti, bijaksana dan suka memadankan makna.",
      how: "<b>Sinonim</b> ialah perkataan yang berbeza ejaan dan bunyinya tetapi mempunyai <b>makna yang sama atau hampir sama</b>.",
      story: [
        { who: "Pendekar Cermin", text: "Hai sahabat! Saya <b>Pendekar Cermin</b>. Cermin saya memantulkan kata yang seerti!" },
        { who: "Kancil", text: "Maksudnya dua perkataan berbeza tapi maksudnya serupa?" },
        { who: "Pendekar Cermin", text: "Betul! Contohnya <i>cantik</i> sama erti dengan <i>indah</i>, dan <i>rajin</i> sama erti dengan <i>tekun</i>. Mari berlatih!" },
      ],
      example: { main: "bijak = pintar", sub: "Sinonim", note: "Kedua-duanya bermaksud pandai atau cerdik." },
      moreExamples: [
        { main: "gembira = riang", sub: "Perasaan", note: "Berasa senang hati dan ceria." },
        { main: "gigih = tekun", sub: "Sifat", note: "Bersungguh-sungguh melakukan usaha." },
        { main: "nampak = lihat", sub: "Perbuatan", note: "Menggunakan mata untuk memandang." },
      ],
      drills: [
        {
          q: "Pilih <b>sinonim</b> bagi perkataan <u>cantik</u> dalam ayat: 'Pemandangan di tepi pantai itu sangat cantik.'",
          hint: "Perkataan yang bermaksud elok dipandang.",
          opts: ["buruk", "indah", "suram", "kotor"], correct: 1,
          why: "<b>Indah</b> sama erti dengan <b>cantik</b> atau menarik dipandang.",
        },
        {
          q: "Apakah <b>sinonim</b> bagi perkataan <u>gembira</u>?",
          hint: "Perasaan hati yang ceria.",
          opts: ["sedih", "riang", "marah", "kecewa"], correct: 1,
          why: "<b>Riang</b> ialah sinonim bagi <b>gembira</b> atau suka hati.",
        },
        {
          q: "Amin seorang murid yang <u>tekun</u> mengulang kaji pelajaran. Sinonim bagi <u>tekun</u> ialah…",
          hint: "Bersungguh-sungguh dan tidak mudah putus asa.",
          opts: ["malas", "rajin", "cuai", "lalai"], correct: 1,
          why: "<b>Rajin</b> bermaksud suka bekerja atau belajar dengan bersungguh-sungguh, sama erti dengan <b>tekun</b>.",
        },
        {
          q: "Pilih perkataan seerti bagi <u>pantas</u>: 'Harimau itu berlari dengan pantas.'",
          hint: "Bergerak dalam masa yang singkat.",
          opts: ["laju", "lambat", "perlahan", "lemah"], correct: 0,
          why: "<b>Laju</b> dan <b>pantas</b> sama-sama bermaksud cepat.",
        },
        {
          q: "Apakah <b>sinonim</b> bagi perkataan <u>bijak</u>?",
          hint: "Cepat faham dan banyak akal.",
          opts: ["pintar", "dungu", "jahil", "keliru"], correct: 0,
          why: "<b>Pintar</b> bermaksud cerdik atau pandai, sama erti dengan <b>bijak</b>.",
        },
        {
          q: "Penduduk desa itu hidup <u>aman</u> dan harmoni. Perkataan seerti bagi <u>aman</u> ialah…",
          hint: "Tiada pergaduhan atau kekacauan.",
          opts: ["kacau", "damai", "bising", "huru-hara"], correct: 1,
          why: "<b>Damai</b> bermaksud tenteram dan sejahtera, sama erti dengan <b>aman</b>.",
        },
        {
          q: "Apakah <b>sinonim</b> bagi perkataan <u>berani</u>?",
          hint: "Tidak gentar menghadapi cabaran.",
          opts: ["gentar", "pengecut", "gagah", "takut"], correct: 2,
          why: "<b>Gagah</b> atau perkasa membawa maksud berani dan kuat semangat.",
        },
        {
          q: "Ibu <u>membantu</u> nenek menyediakan makan tengah hari. Sinonim bagi <u>membantu</u> ialah…",
          hint: "Memberi pertolongan.",
          opts: ["menghalang", "menolong", "mengganggu", "menolak"], correct: 1,
          why: "<b>Menolong</b> bermaksud memberi bantuan, sama erti dengan <b>membantu</b>.",
        },
        {
          q: "Suasana di perpustakaan itu sangat <u>sunyi</u>. Perkataan seerti bagi <u>sunyi</u> ialah…",
          hint: "Tidak bising dan tenang.",
          opts: ["riuh", "sepi", "sesak", "ramai"], correct: 1,
          why: "<b>Sepi</b> bermaksud sunyi atau senyap.",
        },
        {
          q: "Datuk masih <u>sihat</u> walaupun usianya sudah lanjut. Sinonim bagi <u>sihat</u> ialah…",
          hint: "Cergas dan tidak sakit.",
          opts: ["uzur", "afiat", "lesu", "lemah"], correct: 1,
          why: "<b>Afiat</b> bermaksud sihat dan sejahtera.",
        },
        {
          q: "Pilih <b>sinonim</b> bagi perkataan <u>kawan</u>.",
          hint: "Orang yang rapat dan selalu bersama kita.",
          opts: ["musuh", "sahabat", "lawan", "asing"], correct: 1,
          why: "<b>Sahabat</b> ialah sinonim bagi <b>kawan</b> atau teman.",
        },
        {
          q: "Kakak <u>gemar</u> membaca novel pada masa lapang. Sinonim bagi <u>gemar</u> ialah…",
          hint: "Menaruh minat terhadap sesuatu.",
          opts: ["benci", "suka", "enggan", "jemu"], correct: 1,
          why: "<b>Suka</b> sama erti dengan <b>gemar</b> atau minat.",
        },
      ],
      battle: [
        { q: "Raksasa cuba menipu: 'Sinonim bagi <u>besar</u> ialah <u>kecil</u>!' Pilih pasangan sinonim yang SEBENAR:", opts: ["luas = lapang", "tinggi = rendah", "panas = sejuk", "gelap = terang"], correct: 0, why: "<b>Luas</b> dan <b>lapang</b> ialah pasangan sinonim. Yang lain semuanya antonim!" },
        { q: "Cari perkataan seerti bagi <u>tamat</u>: 'Perlawanan bola sepak itu telah tamat.'", opts: ["selesai", "mula", "tangguh", "batal"], correct: 0, why: "<b>Selesai</b> atau berakhir bermaksud <b>tamat</b>." },
      ],
    },

    /* ========================================================== 3. ANTONIM */
    {
      id: "antonim",
      art: "antonim",
      emoji: "⚖️",
      name: "Ninja Timbang",
      short: "Antonim",
      rule: "Perkataan Berlawanan Makna",
      power: "Kuasa Imbang Lawan",
      powerEmoji: "⚔️",
      theme: "purple",
      chips: ["tinggi ↔ rendah", "rajin ↔ malas", "luas ↔ sempit", "mahal ↔ murah"],
      chipsLabel: "Contoh Pasangan Berlawan",
      personality: "Tangkas, seimbang dan pantas membezakan arah bertentangan.",
      how: "<b>Antonim</b> ialah perkataan yang mempunyai makna yang <b>berlawanan</b> antara satu sama lain (contohnya <i>terang ↔ gelap</i>).",
      story: [
        { who: "Ninja Timbang", text: "Zasss! ⚖️ Saya <b>Ninja Timbang</b>. Tugas saya mengimbangi dua sisi yang bertentangan!" },
        { who: "Kancil", text: "Kalau satu berat, satu ringan… kalau satu atas, satu bawah?" },
        { who: "Ninja Timbang", text: "Tepat sekali! <i>Atas ↔ Bawah</i>, <i>Awal ↔ Lewat</i>, <i>Kasar ↔ Halus</i>. Itulah rahsia Antonim!" },
      ],
      example: { main: "luas ↔ sempit", sub: "Antonim", note: "Ruang yang besar berlawanan dengan ruang yang kecil." },
      moreExamples: [
        { main: "cetek ↔ dalam", sub: "Ukuran air", note: "Air sungai yang tidak dalam berlawanan dengan dalam." },
        { main: "ketat ↔ longgar", sub: "Pakaian", note: "Baju yang sendat berlawanan dengan longgar." },
        { main: "jujur ↔ curang", sub: "Sikap", note: "Bercakap benar berlawanan dengan menipu." },
      ],
      drills: [
        {
          q: "Pilih <b>antonim</b> bagi perkataan <u>rajin</u>.",
          hint: "Sifat orang yang tidak mahu berusaha.",
          opts: ["tekun", "malas", "gigih", "cekap"], correct: 1,
          why: "Lawan bagi <b>rajin</b> ialah <b>malas</b>.",
        },
        {
          q: "Bilik darjah itu sangat <u>luas</u>. Perkataan berlawan bagi <u>luas</u> ialah…",
          hint: "Tidak cukup ruang dan bersesak-sesak.",
          opts: ["lebar", "lapang", "sempit", "besar"], correct: 2,
          why: "<b>Sempit</b> ialah antonim bagi <b>luas</b>.",
        },
        {
          q: "Air di tepi sungai itu <u>cetek</u>, manakala di tengahnya sangat…",
          hint: "Jauh jaraknya dari permukaan ke dasar.",
          opts: ["tohor", "dalam", "keruh", "jernih"], correct: 1,
          why: "<b>Dalam</b> berlawanan makna dengan <b>cetek</b>.",
        },
        {
          q: "Apakah <b>antonim</b> bagi perkataan <u>moden</u>?",
          hint: "Berkaitan dengan adat atau zaman dahulu.",
          opts: ["canggih", "baharu", "tradisional", "terkini"], correct: 2,
          why: "<b>Tradisional</b> (atau lama/kuno) berlawanan dengan <b>moden</b>.",
        },
        {
          q: "Kasut sekolah adik sudah <u>ketat</u> kerana kakinya semakin membesar. Antonim bagi <u>ketat</u> ialah…",
          hint: "Mempunyai ruang lebih dan tidak sendat.",
          opts: ["sendat", "longgar", "sempit", "keras"], correct: 1,
          why: "<b>Longgar</b> ialah perkataan berlawan bagi <b>ketat</b>.",
        },
        {
          q: "Ali datang <u>awal</u> ke sekolah pada setiap hari. Antonim bagi <u>awal</u> ialah…",
          hint: "Tiba selepas waktu yang ditetapkan.",
          opts: ["pantas", "lewat", "segera", "cepat"], correct: 1,
          why: "<b>Lewat</b> (atau lambat) berlawanan dengan <b>awal</b>.",
        },
        {
          q: "Permukaan batu itu sangat <u>kasar</u>. Apakah antonim bagi <u>kasar</u>?",
          hint: "Licin dan lembut apabila disentuh.",
          opts: ["keras", "tajam", "halus", "kesat"], correct: 2,
          why: "<b>Halus</b> (atau licin) ialah antonim bagi <b>kasar</b>.",
        },
        {
          q: "Peniaga itu seorang yang <u>jujur</u> dalam perniagaannya. Lawan bagi <u>jujur</u> ialah…",
          hint: "Tidak amanah dan suka menipu.",
          opts: ["ikhlas", "amanah", "curang", "tulus"], correct: 2,
          why: "<b>Curang</b> atau tidak jujur ialah lawan bagi <b>jujur</b>.",
        },
        {
          q: "Harga jam tangan berjenama itu terlalu <u>mahal</u>. Antonim bagi <u>mahal</u> ialah…",
          hint: "Harganya rendah dan mampu dibeli.",
          opts: ["tinggi", "murah", "bernilai", "mewah"], correct: 1,
          why: "<b>Murah</b> berlawanan dengan <b>mahal</b>.",
        },
        {
          q: "Buah mangga yang masih muda itu berasa <u>masam</u>. Apakah antonim bagi <u>masam</u>?",
          hint: "Rasa seperti gula atau madu.",
          opts: ["kelat", "pahit", "manis", "masin"], correct: 2,
          why: "<b>Manis</b> ialah antonim yang paling tepat bagi <b>masam</b>.",
        },
        {
          q: "Lampu jalan dipasang supaya lorong yang <u>gelap</u> menjadi…",
          hint: "Penuh cahaya.",
          opts: ["malap", "suram", "terang", "kelam"], correct: 2,
          why: "<b>Terang</b> berlawanan dengan <b>gelap</b>.",
        },
        {
          q: "Pahlawan yang <u>berani</u> tidak akan bersikap seperti seorang…",
          hint: "Orang yang takut menghadapi bahaya.",
          opts: ["wira", "pengecut", "jaguh", "perwira"], correct: 1,
          why: "<b>Pengecut</b> ialah lawan bagi orang yang <b>berani</b>.",
        },
      ],
      battle: [
        { q: "Pilih pasangan <b>antonim</b> yang BETUL:", opts: ["kaya ↔ miskin", "cantik ↔ jelita", "kuat ↔ gagah", "pandai ↔ bijak"], correct: 0, why: "<b>Kaya ↔ Miskin</b> berlawanan makna. Tiga pasangan lain ialah sinonim!" },
        { q: "Apakah antonim bagi <u>masak</u> (buah)?", opts: ["mentah", "ranum", "manis", "lazat"], correct: 0, why: "Buah yang belum masak disebut <b>mentah</b> (atau muda)." },
      ],
    },

    /* =============================================== 4. PENJODOH BILANGAN */
    {
      id: "penjodoh",
      art: "penjodoh",
      emoji: "🧮",
      name: "Panglima Bilang",
      short: "Penjodoh Bilangan",
      rule: "Kata Penyukat Benda & Haiwan",
      power: "Kuasa Sukatan Tepat",
      powerEmoji: "📏",
      theme: "lime",
      chips: ["batang", "buah", "ekor", "helai", "kaki", "pucuk", "rumpun", "pasang"],
      chipsLabel: "Penjodoh Bilangan Utama",
      personality: "Sistematik, cermat dan tidak pernah tersilap membilang.",
      how: "<b>Penjodoh bilangan</b> digunakan sebelum kata nama selepas kata bilangan untuk menyatakan bentuk, rupa atau jenis benda.",
      story: [
        { who: "Panglima Bilang", text: "Hormat! Saya <b>Panglima Bilang</b>. Dalam Bahasa Malaysia, kita tidak boleh kata 'dua kucing' begitu sahaja!" },
        { who: "Kancil", text: "Betul! Mesti kata <b>dua ekor kucing</b> dan <b>sebatang pensel</b>!" },
        { who: "Panglima Bilang", text: "Tepat! Setiap benda ada penjodoh bilangannya: <i>kaki</i> untuk payung, <i>pucuk</i> untuk surat, <i>rumpun</i> untuk serai." },
      ],
      example: { main: "sekaki payung", sub: "Penjodoh Bilangan", note: "Digunakan untuk benda yang bertangkai seperti payung & cendawan." },
      moreExamples: [
        { main: "sepucuk surat", sub: "Surat & senjata api", note: "Juga untuk jarum dan meriam." },
        { main: "serumpun serai", sub: "Tumbuhan berkelompok", note: "Juga untuk buluh, tebu dan lalang." },
        { main: "seutas rantai", sub: "Panjang & lembut", note: "Juga untuk tali dan jam tangan." },
      ],
      drills: [
        {
          q: "Ayah membeli ______ kereta baharu berwarna putih.",
          hint: "Digunakan untuk benda yang besar dan tiada bentuk khusus.",
          opts: ["sebatang", "sebuah", "sekeping", "sehelai"], correct: 1,
          why: "<b>Sebuah</b> digunakan untuk kenderaan, bangunan dan benda bersaiz besar.",
        },
        {
          q: "Adik memelihara dua ______ kucing yang sangat comel.",
          hint: "Digunakan untuk semua jenis haiwan.",
          opts: ["biji", "batang", "ekor", "pasang"], correct: 2,
          why: "<b>Ekor</b> ialah penjodoh bilangan untuk haiwan.",
        },
        {
          q: "Kakak membawa ______ payung kerana hari hendak hujan.",
          hint: "Benda yang bertangkai panjang dan boleh dibuka.",
          opts: ["sekaki", "sebatang", "sebuah", "sehelai"], correct: 0,
          why: "<b>Sekaki</b> digunakan untuk benda bertangkai seperti payung dan cendawan.",
        },
        {
          q: "Ibu menanam tiga ______ serai di belakang rumah.",
          hint: "Tumbuhan yang tumbuh berkumpul dalam satu kelompok.",
          opts: ["batang", "rumpun", "pucuk", "ikat"], correct: 1,
          why: "<b>Rumpun</b> digunakan untuk tumbuhan yang tumbuh berumpun seperti serai, buluh dan tebu.",
        },
        {
          q: "Posmen itu menyerahkan ______ surat berdaftar kepada Encik Ahmad.",
          hint: "Untuk surat, jarum atau senjata api.",
          opts: ["sekeping", "sehelai", "sepucuk", "sebuah"], correct: 2,
          why: "<b>Sepucuk</b> digunakan untuk surat, jarum dan senjata api.",
        },
        {
          q: "Cikgu menulis di papan putih sambil memegang ______ pen penanda.",
          hint: "Benda yang panjang, lurus dan keras.",
          opts: ["sebiji", "sebatang", "seutas", "sebilah"], correct: 1,
          why: "<b>Sebatang</b> digunakan untuk benda panjang dan keras seperti pensel, pen dan kayu.",
        },
        {
          q: "Puan Aminah menjemur beberapa ______ baju kurung di ampaian.",
          hint: "Benda yang nipis, lebar dan lembut.",
          opts: ["keping", "helai", "bidang", "gulung"], correct: 1,
          why: "<b>Helai</b> digunakan untuk benda yang nipis dan lembut seperti baju, kertas dan daun.",
        },
        {
          q: "Nenek menghadiahkan ______ rantai emas kepada ibu sempena hari jadinya.",
          hint: "Benda yang panjang dan berangkai/lembut.",
          opts: ["seutas", "sebatang", "sebiji", "sekeping"], correct: 0,
          why: "<b>Seutas</b> digunakan untuk rantai, tali dan jam tangan.",
        },
        {
          q: "Aiman memakai ______ kasut sukan baharu ke padang.",
          hint: "Benda yang digunakan berdua (kiri dan kanan).",
          opts: ["sebuah", "sepasang", "sebiji", "seketul"], correct: 1,
          why: "<b>Sepasang</b> digunakan untuk benda yang berpasangan seperti kasut, stokin dan anting-anting.",
        },
        {
          q: "Tukang kayu itu menggunakan ______ gergaji untuk memotong papan.",
          hint: "Digunakan untuk senjata atau alat yang tajam/bermata.",
          opts: ["sebilah", "sebatang", "sebuah", "sepucuk"], correct: 0,
          why: "<b>Sebilah</b> digunakan untuk benda yang tajam seperti pisau, parang, gunting dan gergaji.",
        },
        {
          q: "Abang makan dua ______ telur separuh masak untuk sarapan.",
          hint: "Benda yang kecil dan berbentuk bulat.",
          opts: ["ketul", "biji", "buah", "keping"], correct: 1,
          why: "<b>Biji</b> digunakan untuk buah-buahan dan benda kecil berbentuk bulat seperti telur dan bola.",
        },
        {
          q: "Pak Hamid menebas semak di atas ______ tanah pusaka miliknya.",
          hint: "Untuk tanah, tikar, sawah atau permaidani yang luas dan rata.",
          opts: ["sekeping", "sebidang", "sebuah", "sehelai"], correct: 1,
          why: "<b>Sebidang</b> digunakan untuk benda yang luas dan rata seperti tanah, sawah dan tikar.",
        },
        {
          q: "Sarapan pagi adik ialah dua ______ roti bakar dan segelas susu.",
          hint: "Benda yang nipis dan berbentuk kepingan.",
          opts: ["biji", "keping", "buah", "ketul"], correct: 1,
          why: "<b>Keping</b> digunakan untuk roti, gambar, kad dan papan.",
        },
        {
          q: "Penghulu kampung menerima ______ keris pusaka daripada datuknya.",
          hint: "Senjata tradisional yang tajam.",
          opts: ["sebatang", "sepucuk", "sebilah", "seutas"], correct: 2,
          why: "<b>Sebilah</b> digunakan untuk keris, pedang dan pisau.",
        },
      ],
      battle: [
        { q: "Pilih ayat yang menggunakan penjodoh bilangan yang BETUL:", opts: ["Saya membeli sekaki cendawan dan seikat kangkung.", "Saya membeli sebatang cendawan dan sebiji kangkung.", "Saya membeli sehelai cendawan dan sebutir kangkung.", "Saya membeli sebuah cendawan dan sekeping kangkung."], correct: 0, why: "Cendawan menggunakan <b>kaki</b>, manakala sayur berbatang panjang seperti kangkung menggunakan <b>ikat</b>." },
        { q: "Di dalam bakul itu ada ______ anggur yang masih segar.", opts: ["segugus", "sebiji", "sekeping", "sebatang"], correct: 0, why: "Buah yang bertangkai banyak seperti anggur dan rambutan menggunakan <b>gugus</b> atau <b>ikat</b>." },
      ],
    },

    /* ================================================= 5. SIMPULAN BAHASA */
    {
      id: "simpulan",
      art: "simpulan",
      emoji: "🌸",
      name: "Srikandi Kias",
      short: "Simpulan Bahasa",
      rule: "Ungkapan Kiasan Indah",
      power: "Kuasa Bahasa Kiasan",
      powerEmoji: "🌺",
      theme: "pink",
      chips: ["ulat buku", "ringan tulang", "buah tangan", "kaki bangku"],
      chipsLabel: "Simpulan Bahasa Popular",
      personality: "Kreatif, puitis dan kaya dengan warisan peribahasa.",
      how: "<b>Simpulan bahasa</b> ialah ungkapan dua atau tiga patah kata yang mempunyai <b>makna tersirat (kiasan)</b>, bukan makna literal.",
      story: [
        { who: "Srikandi Kias", text: "Selamat datang ke Taman Kiasan! 🌸 Saya <b>Srikandi Kias</b>." },
        { who: "Kancil", text: "Adakah 'ulat buku' bermaksud ulat yang makan kertas?" },
        { who: "Srikandi Kias", text: "Haha, bukan! <b>Ulat buku</b> ialah kiasan untuk orang yang sangat gemar membaca buku!" },
      ],
      example: { main: "ulat buku", sub: "Simpulan Bahasa", note: "Maksud: orang yang sangat rajin dan gemar membaca." },
      moreExamples: [
        { main: "ringan tulang", sub: "Sikap rajin", note: "Maksud: orang yang rajin bekerja dan suka menolong." },
        { main: "buah tangan", sub: "Pemberian", note: "Maksud: hadiah atau oleh-oleh ketika melawat." },
        { main: "kaki bangku", sub: "Sukan", note: "Maksud: orang yang tidak pandai bermain bola sepak." },
      ],
      drills: [
        {
          q: "Farah digelar ______ kerana dia sentiasa membaca di mana-mana sahaja.",
          hint: "Seseorang yang sangat suka membaca.",
          opts: ["kaki bangku", "ulat buku", "anak emas", "tangkai jering"], correct: 1,
          why: "<b>Ulat buku</b> bermaksud orang yang sangat gemar membaca buku.",
        },
        {
          q: "Abang membawa ______ berupa kek lapis ketika melawat nenek di kampung.",
          hint: "Hadiah yang dibawa semasa menziarahi seseorang.",
          opts: ["buah hati", "buah tangan", "buah mulut", "cahaya mata"], correct: 1,
          why: "<b>Buah tangan</b> bermaksud hadiah atau cenderamata yang dibawa apabila melawat.",
        },
        {
          q: "Zaki sangat ______ kerana dia rajin membantu guru menyusun buku di bilik guru.",
          hint: "Rajin dan pantas bekerja.",
          opts: ["berat tulang", "ringan tulang", "panjang tangan", "besar kepala"], correct: 1,
          why: "<b>Ringan tulang</b> bermaksud rajin bekerja dan suka menolong.",
        },
        {
          q: "Walaupun Danish seorang ______, dia tetap turun ke padang untuk menyokong pasukannya.",
          hint: "Tidak pandai bermain bola.",
          opts: ["kaki ayam", "kaki bangku", "kaki lima", "bekas tangan"], correct: 1,
          why: "<b>Kaki bangku</b> bermaksud seseorang yang tidak pandai bermain bola sepak.",
        },
        {
          q: "Semua murid perlu ______ ketika cikgu menerangkan topik penting di hadapan kelas.",
          hint: "Mendengar dengan teliti.",
          opts: ["pasang telinga", "angkat kaki", "tutup mulut", "gulung tikar"], correct: 0,
          why: "<b>Pasang telinga</b> bermaksud mendengar dengan penuh perhatian.",
        },
        {
          q: "Puan Salma sangat ______ kerana sering menderma kepada rumah anak yatim.",
          hint: "Suka memberi bantuan dan tidak kedekut.",
          opts: ["tangkai jering", "murah hati", "keras hati", "iri hati"], correct: 1,
          why: "<b>Murah hati</b> bermaksud pemurah dan suka memberi bantuan.",
        },
        {
          q: "Pekerja itu bekerja pantas seperti ______ menyiapkan tugasan sebelum petang.",
          hint: "Pantas dan tangkas bergerak.",
          opts: ["lipas kudung", "mati kutu", "kera sumbang", "rusa masuk kampung"], correct: 0,
          why: "<b>Lipas kudung</b> bermaksud membuat kerja dengan sangat pantas.",
        },
        {
          q: "Setelah mendapat kejayaan besar, janganlah kita bersikap ______ dan sombong.",
          hint: "Sombong atau degil kerana kejayaan.",
          opts: ["rendah diri", "besar kepala", "hati emas", "anak buah"], correct: 1,
          why: "<b>Besar kepala</b> bermaksud bersikap sombong atau bongkak.",
        },
        {
          q: "Encik Karim dan isterinya sangat gembira menyambut kelahiran ______ pertama mereka.",
          hint: "Maksudnya anak.",
          opts: ["cahaya mata", "buah mulut", "darah daging", "anak angkat"], correct: 0,
          why: "<b>Cahaya mata</b> ialah simpulan bahasa yang bermaksud anak.",
        },
        {
          q: "Kita tidak patut bersikap ______ dengan tidak mahu bergaul dengan jiran tetangga.",
          hint: "Orang yang suka menyendiri dan tidak bergaul.",
          opts: ["kera sumbang", "otak cair", "anjing dengan kucing", "harapkan pagar"], correct: 0,
          why: "<b>Kera sumbang</b> bermaksud orang yang tidak suka bergaul dengan orang lain.",
        },
      ],
      battle: [
        { q: "Apakah maksud simpulan bahasa <b>otak cair</b>?", opts: ["Cerdik dan mudah faham pelajaran", "Suka berfikir perkara sedih", "Pelupa dan cuai", "Terlalu letih bekerja"], correct: 0, why: "<b>Otak cair</b> bermaksud pandai atau cepat menangkap pelajaran." },
        { q: "Lawan kepada sikap <b>murah hati</b> ialah…", opts: ["tangkai jering", "ringan mulut", "baik sangka", "hati terbuka"], correct: 0, why: "<b>Tangkai jering</b> bermaksud orang yang kedekut." },
      ],
    },
  ];

  /* -------------------------------------------------------------- BOSS AKHIR */
  const boss = {
    intro: [
      { who: "Raksasa Keliru", text: "Hahahaha! Berani kamu menjejakkan kaki ke Istana Keliru? Biar saya campur adukkan semua soalan Bahasa Malaysia!" },
      { who: "Kancil", text: "Jangan takut! Kita sudah belajar dengan kelima-lima Hero Bahasa. Mari kalahkan Raksasa Keliru dan pulihkan Kristal Bahasa!" },
    ],
    rounds: [
      { tag: "Kata Ganda", taunt: "Cuba lengkapkan ayat dari lembaran kerja ini!", q: "Sungai Brunei kelihatan <u>bengkang</u> - ______ apabila dilihat dari udara.", opts: ["bengkok", "bengkung", "belok", "bengkang"], correct: 0, why: "<b>Bengkang-bengkok</b> ialah kata ganda berentak bermaksud berbelok-belok." },
      { tag: "Sinonim", taunt: "Mana satu kata seerti yang tepat?", q: "Apakah <b>sinonim</b> bagi perkataan <u>bijak</u>?", opts: ["dungu", "pintar", "malas", "lemah"], correct: 1, why: "<b>Pintar</b> bermaksud cerdik atau pandai, seerti dengan <b>bijak</b>." },
      { tag: "Antonim", taunt: "Awas, jangan tertukar dengan sinonim!", q: "Apakah <b>antonim</b> bagi perkataan <u>cetek</u>?", opts: ["tohor", "dalam", "sempit", "pendek"], correct: 1, why: "<b>Dalam</b> berlawanan makna dengan <b>cetek</b>." },
      { tag: "Penjodoh Bilangan", taunt: "Boleh kamu sukat benda bertangkai?", q: "Kakak membawa ______ payung sebelum keluar rumah.", opts: ["sebatang", "sebuah", "sekaki", "sehelai"], correct: 2, why: "Payung dan cendawan menggunakan penjodoh bilangan <b>kaki</b>." },
      { tag: "Kata Ganda", taunt: "Jangan salah ejaan imbuhan!", q: "Perangainya masih <u>kebudak</u> - ______ walaupun sudah remaja.", opts: ["budak", "budakan", "kebudak", "berbudak"], correct: 1, why: "<b>Kebudak-budakan</b> bermaksud bersikap seperti kanak-kanak." },
      { tag: "Simpulan Bahasa", taunt: "Apa maksud kiasan ini?!", q: "Orang yang sangat gemar membaca buku digelar…", opts: ["kaki bangku", "ulat buku", "tangkai jering", "lipas kudung"], correct: 1, why: "<b>Ulat buku</b> bermaksud orang yang rajin membaca." },
      { tag: "Penjodoh Bilangan", taunt: "Cuba kira tumbuhan berkelompok ini!", q: "Nenek menanam dua ______ serai di belakang dapur.", opts: ["batang", "rumpun", "pucuk", "keping"], correct: 1, why: "Tumbuhan yang tumbuh berkelompok seperti serai menggunakan <b>rumpun</b>." },
      { tag: "Antonim", taunt: "Lawan kepada kasar?", q: "Permukaan kain sutera itu sangat ______, tidak seperti guni yang kasar.", opts: ["keras", "halus", "tajam", "kesat"], correct: 1, why: "<b>Halus</b> berlawanan makna dengan <b>kasar</b>." },
      { tag: "Kata Ganda", taunt: "Selesai atau tidak?", q: "Kulitnya <u>calar</u> - ______ akibat terkena duri pokok bunga.", opts: ["balar", "calaran", "calar", "belar"], correct: 0, why: "<b>Calar-balar</b> bermaksud penuh dengan kesan calar." },
      { tag: "Sinonim", taunt: "Pusingan penentu!", q: "Perkataan seerti bagi <u>aman</u> ialah…", opts: ["kacau", "damai", "riuh", "resah"], correct: 1, why: "<b>Damai</b> sama erti dengan <b>aman</b> dan tenteram." },
    ],
    win: [
      { who: "Kristal Bahasa", text: "✨ Kringgg! Kristal Bahasa kembali bercahaya dengan sempurna!" },
      { who: "Kancil", text: "Syabas! Kamu telah menewaskan Raksasa Keliru dan menguasai semua 5 cabang Bahasa Malaysia!" },
    ],
  };

  /* --------------------------------------------------- KAMUS & NOTA RINGKAS */
  const kamus = [
    { cat: "kata-ganda", term: "kedai-kedai", sub: "Kata Ganda Penuh", desc: "Menunjukkan banyak kedai." },
    { cat: "kata-ganda", term: "tanah-tanih", sub: "Kata Ganda Berentak", desc: "Pelbagai jenis tanah." },
    { cat: "kata-ganda", term: "kurus-kering", sub: "Kata Ganda Berentak", desc: "Terlalu kurus kerana kurang makan." },
    { cat: "kata-ganda", term: "bengkang-bengkok", sub: "Kata Ganda Berentak", desc: "Berbelok-belok atau berkelok-kelok." },
    { cat: "kata-ganda", term: "kebudak-budakan", sub: "Kata Ganda Berimbuhan", desc: "Bersikap seperti kanak-kanak." },
    { cat: "kata-ganda", term: "bercakap-cakap", sub: "Kata Ganda Berimbuhan", desc: "Berbual-bual antara satu sama lain." },
    { cat: "kata-ganda", term: "batu-bata", sub: "Kata Ganda Berentak", desc: "Blok bata yang digunakan untuk membina rumah." },
    { cat: "kata-ganda", term: "bertolak-tolakan", sub: "Kata Ganda Berimbuhan", desc: "Saling menolak antara satu sama lain." },
    { cat: "kata-ganda", term: "calar-balar", sub: "Kata Ganda Berentak", desc: "Penuh dengan kesan goresan atau calar." },
    { cat: "kata-ganda", term: "berulang-alik", sub: "Kata Ganda Berimbuhan", desc: "Pergi dan balik berulang kali." },

    { cat: "sinonim", term: "cantik = indah", sub: "Sinonim", desc: "Elok dipandang dan menarik hati." },
    { cat: "sinonim", term: "gembira = riang", sub: "Sinonim", desc: "Berasa senang dan suka hati." },
    { cat: "sinonim", term: "tekun = rajin", sub: "Sinonim", desc: "Bersungguh-sungguh melakukan usaha." },
    { cat: "sinonim", term: "pantas = laju", sub: "Sinonim", desc: "Cepat dalam pergerakan." },
    { cat: "sinonim", term: "bijak = pintar", sub: "Sinonim", desc: "Cerdik dan cepat memahami sesuatu." },
    { cat: "sinonim", term: "aman = damai", sub: "Sinonim", desc: "Tenteram dan bebas daripada kekacauan." },

    { cat: "antonim", term: "luas ↔ sempit", sub: "Antonim", desc: "Ruang yang lapang berlawanan dengan ruang terhad." },
    { cat: "antonim", term: "cetek ↔ dalam", sub: "Antonim", desc: "Air yang tohor berlawanan dengan air yang dalam." },
    { cat: "antonim", term: "ketat ↔ longgar", sub: "Antonim", desc: "Sendat berlawanan dengan tidak ketat." },
    { cat: "antonim", term: "jujur ↔ curang", sub: "Antonim", desc: "Amanah berlawanan dengan suka menipu." },
    { cat: "antonim", term: "kasar ↔ halus", sub: "Antonim", desc: "Kesat berlawanan dengan licin dan lembut." },
    { cat: "antonim", term: "moden ↔ tradisional", sub: "Antonim", desc: "Terkini berlawanan dengan cara lama/warisan." },

    { cat: "penjodoh", term: "sekaki", sub: "Penjodoh Bilangan", desc: "Untuk benda bertangkai seperti payung dan cendawan." },
    { cat: "penjodoh", term: "sepucuk", sub: "Penjodoh Bilangan", desc: "Untuk surat, jarum dan senjata api." },
    { cat: "penjodoh", term: "serumpun", sub: "Penjodoh Bilangan", desc: "Untuk tumbuhan berkelompok seperti serai, tebu dan buluh." },
    { cat: "penjodoh", term: "seutas", sub: "Penjodoh Bilangan", desc: "Untuk benda panjang & lembut seperti rantai, tali dan jam tangan." },
    { cat: "penjodoh", term: "sebilah", sub: "Penjodoh Bilangan", desc: "Untuk senjata atau alat tajam seperti pisau, keris dan gergaji." },
    { cat: "penjodoh", term: "sebidang", sub: "Penjodoh Bilangan", desc: "Untuk kawasan rata dan luas seperti tanah, sawah dan tikar." },

    { cat: "simpulan", term: "ulat buku", sub: "Simpulan Bahasa", desc: "Orang yang sangat gemar membaca." },
    { cat: "simpulan", term: "ringan tulang", sub: "Simpulan Bahasa", desc: "Rajin bekerja dan suka membantu." },
    { cat: "simpulan", term: "buah tangan", sub: "Simpulan Bahasa", desc: "Hadiah yang dibawa semasa melawat seseorang." },
    { cat: "simpulan", term: "kaki bangku", sub: "Simpulan Bahasa", desc: "Orang yang tidak pandai bermain bola sepak." },
    { cat: "simpulan", term: "lipas kudung", sub: "Simpulan Bahasa", desc: "Membuat sesuatu kerja dengan sangat pantas." },
    { cat: "simpulan", term: "tangkai jering", sub: "Simpulan Bahasa", desc: "Orang yang sangat kedekut." },
  ];

  /* --------------------------------------------------------------- PANGKAT */
  const ranks = [
    { min: 0, emoji: "🌱", name: "Pelatih Bahasa", short: "Pelatih" },
    { min: 1, emoji: "⭐", name: "Pemburu Kata", short: "Pemburu Kata" },
    { min: 2, emoji: "🔎", name: "Pengkaji Makna", short: "Pengkaji" },
    { min: 3, emoji: "🤝", name: "Sahabat Hero", short: "Sahabat Hero" },
    { min: 4, emoji: "🛡️", name: "Panglima Bahasa", short: "Panglima" },
    { min: 5, emoji: "🏅", name: "Pendekar Tatabahasa", short: "Pendekar" },
    { min: 6, emoji: "👑", name: "Juara Bahasa Malaysia", short: "Juara BM" },
  ];

  function rankFor(done) {
    let r = ranks[0];
    ranks.forEach((x) => { if (done >= x.min) r = x; });
    return r;
  }

  function allDrillsWithMeta() {
    const out = [];
    chapters.forEach((c) => {
      c.drills.forEach((d, idx) => {
        out.push({
          ...d,
          uid: c.id + ":" + idx,
          catId: c.id,
          catName: c.short,
          emoji: c.emoji,
          theme: c.theme,
        });
      });
    });
    return out;
  }

  return { opening, chapters, boss, kamus, ranks, rankFor, allDrillsWithMeta };
})();
