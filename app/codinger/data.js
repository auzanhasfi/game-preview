/* Codinger — course content. Every string is bilingual: { en, ms }.
   English is the primary output; Malay is the secondary track. */

const COURSE = [
  {
    id: 'u1', num: '01', color: '#67D98A',
    title: { en: 'What is vibe coding', ms: 'Apa itu vibe coding' },
    blurb: { en: 'The mindset, the loop, the guardrails.', ms: 'Pemikiran, kitaran kerja, dan garis panduan.' },
    lessons: [
      {
        id: 'u1l1', tag: { en: 'MINDSET', ms: 'MINDA' },
        title: { en: 'The vibe coding loop', ms: 'Kitaran vibe coding' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'You direct,\nthe model drafts', ms: 'Anda mengarah,\nmodel merangka' },
            body: { en: 'Vibe coding is not "AI writes my app". It is a loop: you describe intent, the model drafts, you read, you correct. You stay the engineer.', ms: 'Vibe coding bukan "AI tulis app saya". Ia satu kitaran: anda nyatakan hasrat, model merangka, anda baca, anda betulkan. Anda kekal jurutera.' },
            code: { title: { en: 'THE LOOP', ms: 'KITARAN' }, lines: [
              { c: '#67D98A', t: '// 1 — intent' }, { t: 'say what "done" looks like' },
              { c: '#FFC93A', t: '// 2 — draft' }, { t: 'let the model write it' },
              { c: '#8B6BF0', t: '// 3 — read' }, { t: 'check every line you keep' },
              { c: '#FF6A2B', t: '// 4 — correct' }, { t: 'ship or re-prompt' }
            ]},
            tip: { en: 'Never paste code you cannot explain out loud.', ms: 'Jangan tampal kod yang anda tak boleh jelaskan sendiri.' } },
          { type: 'concept', label: { en: 'CONCEPT 02', ms: 'KONSEP 02' },
            title: { en: 'Small steps beat\none giant ask', ms: 'Langkah kecil\nkalahkan satu permintaan besar' },
            body: { en: 'A model is most accurate on one file, one function, one behaviour. Big asks hide bugs inside code you never read.', ms: 'Model paling tepat pada satu fail, satu fungsi, satu tingkah laku. Permintaan besar menyembunyikan pepijat dalam kod yang anda tak baca.' },
            tip: { en: 'If the reply is longer than your screen, your ask was too big.', ms: 'Jika jawapan lebih panjang dari skrin, permintaan anda terlalu besar.' } },
          { type: 'quiz',
            q: { en: 'What makes a session "vibe coding" rather than copy-paste?', ms: 'Apa yang jadikan sesi ini "vibe coding" dan bukan salin-tampal?' },
            options: [
              { t: { en: 'You never read the generated code.', ms: 'Anda tak pernah baca kod yang dijana.' }, correct: false },
              { t: { en: 'You keep a loop: intent, draft, read, correct.', ms: 'Anda kekalkan kitaran: hasrat, rangka, baca, betulkan.' }, correct: true },
              { t: { en: 'You use the most expensive model.', ms: 'Anda guna model paling mahal.' }, correct: false },
              { t: { en: 'You ask for the whole app at once.', ms: 'Anda minta seluruh app sekali gus.' }, correct: false }
            ],
            why: { en: 'The loop is the whole method — the model drafts, you stay accountable.', ms: 'Kitaran itulah kaedahnya — model merangka, anda yang bertanggungjawab.' } },
          { type: 'code',
            prompt: { en: 'Finish the intent line so the model knows what "done" means.', ms: 'Lengkapkan baris hasrat supaya model tahu maksud "siap".' },
            lines: [
              { n: 1, t: 'Build a signup form' },
              { n: 2, t: 'Stack: React + Tailwind' },
              { n: 3, blank: true, t: 'Done when: ' },
              { n: 4, t: 'No extra libraries.' }
            ],
            blocks: [
              { t: 'it looks nice', correct: false },
              { t: 'email + password validate inline', correct: true },
              { t: 'you feel good about it', correct: false }
            ],
            explain: { en: '"Done" must be checkable by someone else, not a feeling.', ms: '"Siap" mesti boleh disemak orang lain, bukan sekadar perasaan.' } }
        ]
      },
      {
        id: 'u1l2', tag: { en: 'GUARDRAILS', ms: 'GARIS PANDUAN' },
        title: { en: 'Guardrails that keep you safe', ms: 'Garis panduan yang melindungi anda' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Version control is\nyour undo button', ms: 'Kawalan versi ialah\nbutang undo anda' },
            body: { en: 'Commit before every AI-driven change. If a draft goes sideways you throw away one commit, not one evening.', ms: 'Commit sebelum setiap perubahan bantuan AI. Jika rangka tersasar, anda buang satu commit, bukan satu malam.' },
            code: { title: { en: 'SAFE HABIT', ms: 'TABIAT SELAMAT' }, lines: [
              { c: '#6B6B7C', t: '$ git switch -c ai/signup-form' },
              { c: '#6B6B7C', t: '$ git commit -am "before AI pass"' },
              { c: '#67D98A', t: '// now let it draft' }
            ]},
            tip: { en: 'One branch per experiment. Merge only what you understand.', ms: 'Satu cabang untuk satu eksperimen. Gabung hanya yang anda faham.' } },
          { type: 'concept', label: { en: 'CONCEPT 02', ms: 'KONSEP 02' },
            title: { en: 'Secrets never go\nin the prompt', ms: 'Rahsia jangan sekali\nmasuk dalam prompt' },
            body: { en: 'API keys, passwords, customer data and private repos stay out of the chat box. Describe the shape of the data instead.', ms: 'Kunci API, kata laluan, data pelanggan dan repo peribadi jangan masuk ke kotak chat. Terangkan bentuk data sahaja.' },
            tip: { en: 'Say "a token in process.env.API_KEY" — never the token itself.', ms: 'Sebut "token dalam process.env.API_KEY" — jangan token itu sendiri.' } },
          { type: 'quiz',
            q: { en: 'Your app fails in production after an AI-written change. First move?', ms: 'App anda gagal di produksi selepas perubahan tulisan AI. Langkah pertama?' },
            options: [
              { t: { en: 'Ask the model to "fix everything".', ms: 'Minta model "baiki semua".' }, correct: false },
              { t: { en: 'Revert to the last commit you understood.', ms: 'Kembali ke commit terakhir yang anda faham.' }, correct: true },
              { t: { en: 'Delete the repository and restart.', ms: 'Padam repositori dan mula semula.' }, correct: false },
              { t: { en: 'Wait for it to fix itself.', ms: 'Tunggu ia baik sendiri.' }, correct: false }
            ],
            why: { en: 'Get back to a known-good state first, then investigate calmly.', ms: 'Kembali ke keadaan yang diketahui baik dahulu, kemudian siasat dengan tenang.' } }
        ]
      },
      {
        id: 'u1l3', tag: { en: 'WORKFLOW', ms: 'ALIRAN KERJA' },
        title: { en: 'Picking the right task for AI', ms: 'Memilih tugas yang sesuai untuk AI' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Great fit vs\npoor fit', ms: 'Sesuai vs\ntidak sesuai' },
            body: { en: 'Models shine at boilerplate, conversions, tests and explanations. They struggle with product taste, security decisions and anything needing real data you have not shown them.', ms: 'Model hebat untuk kod asas, penukaran format, ujian dan penerangan. Ia lemah pada citarasa produk, keputusan keselamatan dan apa-apa yang perlukan data sebenar yang anda tak tunjukkan.' },
            code: { title: { en: 'FIT CHECK', ms: 'SEMAK KESESUAIAN' }, lines: [
              { c: '#67D98A', t: '// good' }, { t: 'write tests for cart.js' },
              { t: 'convert this CSS to Tailwind' },
              { c: '#FF6A2B', t: '// risky' }, { t: 'design our auth model' },
              { t: 'decide what users want' }
            ]},
            tip: { en: 'Delegate typing. Keep judgement.', ms: 'Wakilkan kerja menaip. Kekalkan pertimbangan.' } },
          { type: 'code',
            prompt: { en: 'Pick the task that is the best fit for an AI first draft.', ms: 'Pilih tugas paling sesuai untuk draf pertama AI.' },
            lines: [
              { n: 1, t: 'const task = (' },
              { n: 2, blank: true, t: '  ' },
              { n: 3, t: ')' }
            ],
            blocks: [
              { t: '"choose our pricing"', correct: false },
              { t: '"write unit tests for cart.js"', correct: true },
              { t: '"store the admin password"', correct: false }
            ],
            explain: { en: 'Tests are checkable, bounded, and low risk — an ideal first draft.', ms: 'Ujian boleh disemak, terhad skopnya, dan berisiko rendah — draf pertama yang ideal.' } }
        ]
      }
    ]
  },

  {
    id: 'u2', num: '02', color: '#67D98A',
    title: { en: 'Reading AI output', ms: 'Membaca output AI' },
    blurb: { en: 'Review like a senior, not like a fan.', ms: 'Semak macam senior, bukan macam peminat.' },
    lessons: [
      {
        id: 'u2l1', tag: { en: 'REVIEW', ms: 'SEMAKAN' },
        title: { en: 'Read the diff, not the vibe', ms: 'Baca diff, bukan vibe' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Confident prose,\nuncertain code', ms: 'Ayat yakin,\nkod belum tentu' },
            body: { en: 'A model never sounds unsure. Tone tells you nothing about correctness — the diff does. Read what changed, line by line.', ms: 'Model tak pernah bunyi ragu. Nada tak beritahu apa-apa tentang ketepatan — diff yang beritahu. Baca apa yang berubah, baris demi baris.' },
            code: { title: { en: 'REVIEW ORDER', ms: 'URUTAN SEMAKAN' }, lines: [
              { c: '#FFC93A', t: '1. what files changed?' },
              { c: '#FFC93A', t: '2. what got deleted?' },
              { c: '#FFC93A', t: '3. any new dependency?' },
              { c: '#FFC93A', t: '4. does it run?' }
            ]},
            tip: { en: 'Deletions are where silent bugs hide.', ms: 'Bahagian yang dipadam ialah tempat pepijat senyap bersembunyi.' } },
          { type: 'concept', label: { en: 'CONCEPT 02', ms: 'KONSEP 02' },
            title: { en: 'Invented APIs are\nthe classic trap', ms: 'API rekaan ialah\nperangkap klasik' },
            body: { en: 'When a model does not know a library it will produce a method that looks perfect and does not exist. Check the real docs before you keep it.', ms: 'Bila model tak tahu sesuatu pustaka, ia akan hasilkan kaedah yang nampak sempurna tetapi tidak wujud. Semak dokumentasi sebenar sebelum simpan.' },
            tip: { en: 'Unknown method name? Search the docs before you trust it.', ms: 'Nama kaedah asing? Cari dalam dokumentasi sebelum percaya.' } },
          { type: 'quiz',
            q: { en: 'Generated code calls db.findAllFast(). It is not in the docs. What now?', ms: 'Kod yang dijana panggil db.findAllFast(). Ia tiada dalam dokumentasi. Apa sekarang?' },
            options: [
              { t: { en: 'Keep it — the model sounded sure.', ms: 'Simpan — model bunyi yakin.' }, correct: false },
              { t: { en: 'Treat it as invented and replace it with a documented call.', ms: 'Anggap ia rekaan dan ganti dengan panggilan yang berdokumentasi.' }, correct: true },
              { t: { en: 'Wrap it in try/catch and move on.', ms: 'Balut dengan try/catch dan teruskan.' }, correct: false },
              { t: { en: 'Ship it and watch the logs.', ms: 'Hantar ke produksi dan perhati log.' }, correct: false }
            ],
            why: { en: 'A method that is not in the docs does not exist at runtime either.', ms: 'Kaedah yang tiada dalam dokumentasi juga tiada ketika runtime.' } }
        ]
      },
      {
        id: 'u2l2', tag: { en: 'TESTING', ms: 'PENGUJIAN' },
        title: { en: 'Prove it with a test', ms: 'Buktikan dengan ujian' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'A test is a claim\nyou can run', ms: 'Ujian ialah dakwaan\nyang boleh dijalankan' },
            body: { en: 'Ask for the test before the implementation. If the test is wrong you spot it in five lines instead of fifty.', ms: 'Minta ujian sebelum pelaksanaan. Jika ujian salah, anda nampak dalam lima baris, bukan lima puluh.' },
            code: { title: { en: 'TEST FIRST', ms: 'UJIAN DAHULU' }, lines: [
              { c: '#6B6B7C', t: 'test("empty cart totals 0", () => {' },
              { t: '  expect(total([])).toBe(0)' },
              { c: '#6B6B7C', t: '})' },
              { c: '#67D98A', t: '// now ask for total()' }
            ]},
            tip: { en: 'Red, green, then let the model refactor.', ms: 'Merah, hijau, kemudian biar model susun semula.' } },
          { type: 'code',
            prompt: { en: 'Complete the assertion so the test actually checks something.', ms: 'Lengkapkan penegasan supaya ujian benar-benar menyemak sesuatu.' },
            lines: [
              { n: 1, t: 'test("adds one item", () => {' },
              { n: 2, t: '  const c = add([], "apple")' },
              { n: 3, blank: true, t: '  ' },
              { n: 4, t: '})' }
            ],
            blocks: [
              { t: 'console.log(c)', correct: false },
              { t: 'expect(c.length).toBe(1)', correct: true },
              { t: 'expect(true).toBe(true)', correct: false }
            ],
            explain: { en: 'An assertion must be able to fail — otherwise it proves nothing.', ms: 'Penegasan mesti boleh gagal — jika tidak, ia tak buktikan apa-apa.' } },
          { type: 'quiz',
            q: { en: 'The model says "all tests pass". You should…', ms: 'Model kata "semua ujian lulus". Anda patut…' },
            options: [
              { t: { en: 'Run them yourself.', ms: 'Jalankan sendiri.' }, correct: true },
              { t: { en: 'Believe it and deploy.', ms: 'Percaya dan hantar ke produksi.' }, correct: false },
              { t: { en: 'Ask it again to be sure.', ms: 'Tanya sekali lagi untuk pasti.' }, correct: false },
              { t: { en: 'Delete the failing test.', ms: 'Padam ujian yang gagal.' }, correct: false }
            ],
            why: { en: 'The model cannot run your suite. Only your terminal knows.', ms: 'Model tak boleh jalankan suite anda. Hanya terminal anda yang tahu.' } }
        ]
      },
      {
        id: 'u2l3', tag: { en: 'QUALITY', ms: 'KUALITI' },
        title: { en: 'Keeping the codebase yours', ms: 'Pastikan kod kekal milik anda' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Match the house\nstyle, always', ms: 'Ikut gaya rumah,\nsentiasa' },
            body: { en: 'Generated code arrives in a generic style. Tell the model the conventions of your repo so the diff reads like the file next to it.', ms: 'Kod yang dijana datang dalam gaya generik. Beritahu model konvensyen repo anda supaya diff itu nampak sama dengan fail sebelahnya.' },
            tip: { en: 'Paste one existing file as the style reference.', ms: 'Tampal satu fail sedia ada sebagai rujukan gaya.' } },
          { type: 'quiz',
            q: { en: 'Which instruction produces code that fits an existing repo best?', ms: 'Arahan mana hasilkan kod paling sesuai dengan repo sedia ada?' },
            options: [
              { t: { en: '"Write it the best way."', ms: '"Tulis dengan cara terbaik."' }, correct: false },
              { t: { en: '"Match utils/date.js: named exports, no default export, JSDoc."', ms: '"Ikut utils/date.js: named export, tiada default export, JSDoc."' }, correct: true },
              { t: { en: '"Use modern syntax."', ms: '"Guna sintaks moden."' }, correct: false },
              { t: { en: '"Make it clean."', ms: '"Buat kemas."' }, correct: false }
            ],
            why: { en: 'Naming a real file gives the model a concrete pattern to copy.', ms: 'Menamakan fail sebenar beri model corak konkrit untuk ditiru.' } }
        ]
      }
    ]
  },

  {
    id: 'u3', num: '03', color: '#2E7BF6',
    title: { en: 'Prompting with context', ms: 'Prompt dengan konteks' },
    blurb: { en: 'Context beats clever wording.', ms: 'Konteks kalahkan ayat bijak.' },
    lessons: [
      {
        id: 'u3l1', tag: { en: 'CONTEXT', ms: 'KONTEKS' },
        title: { en: 'Three facts before one request', ms: 'Tiga fakta sebelum satu permintaan' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 04', ms: 'KONSEP 04' },
            title: { en: 'Context beats\nclever wording', ms: 'Konteks kalahkan\nayat bijak' },
            body: { en: 'A model cannot read your screen. Tell it the stack, the file, and what "done" looks like — then let it draft.', ms: 'Model tak boleh baca skrin anda. Beritahu stack, fail mana, dan rupa "siap" — kemudian biar ia merangka.' },
            code: { title: { en: 'WEAK VS STRONG', ms: 'LEMAH VS KUAT' }, lines: [
              { c: '#67D98A', t: '// weak' },
              { t: '"make a login page"' },
              { c: '#FFC93A', t: '// strong' },
              { t: '"Next.js + Tailwind login page,' },
              { t: 'email + magic link, matches' },
              { t: 'our dark theme, no libs"' }
            ]},
            tip: { en: 'Rule of thumb: 3 facts before 1 request.', ms: 'Petua: 3 fakta sebelum 1 permintaan.' } },
          { type: 'quiz',
            q: { en: 'Which prompt gives the model enough context?', ms: 'Prompt mana beri konteks mencukupi kepada model?' },
            options: [
              { t: { en: '"Make it pretty."', ms: '"Buat cantik."' }, correct: false },
              { t: { en: '"React + Tailwind card, 3 props, dark mode."', ms: '"Kad React + Tailwind, 3 props, mod gelap."' }, correct: true },
              { t: { en: '"Fix my code pls."', ms: '"Tolong baiki kod saya."' }, correct: false },
              { t: { en: '"Do the whole app."', ms: '"Buat seluruh app."' }, correct: false }
            ],
            why: { en: 'Stack, shape and mode are three checkable facts — the model has no guesswork left.', ms: 'Stack, bentuk dan mod ialah tiga fakta yang boleh disemak — model tak perlu meneka.' } },
          { type: 'code',
            prompt: { en: 'Fix the prompt so the button actually renders.', ms: 'Betulkan prompt supaya butang benar-benar terpapar.' },
            lines: [
              { n: 1, t: 'const btn = (' },
              { n: 2, t: '  <button ', hl: 'className', after: '=' },
              { n: 3, blank: true, t: '    ' },
              { n: 4, t: '  >Ship it</button>' },
              { n: 5, t: ')' }
            ],
            blocks: [
              { t: '"btn-primary"', correct: true },
              { t: 'btn-primary', correct: false },
              { t: '{btnPrimary}', correct: false }
            ],
            explain: { en: 'Nice — strings need quotes in JSX.', ms: 'Bagus — string perlukan tanda petik dalam JSX.' } }
        ]
      },
      {
        id: 'u3l2', tag: { en: 'CONSTRAINTS', ms: 'KEKANGAN' },
        title: { en: 'Constraints are a feature', ms: 'Kekangan itu satu ciri' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Say what you\ndo not want', ms: 'Nyatakan apa yang\nanda tak mahu' },
            body: { en: 'Negative constraints cut the search space fast: no new dependencies, no CSS frameworks, no comments, under 40 lines.', ms: 'Kekangan negatif memendekkan ruang carian dengan cepat: tiada pustaka baharu, tiada rangka kerja CSS, tiada komen, bawah 40 baris.' },
            code: { title: { en: 'CONSTRAINT BLOCK', ms: 'BLOK KEKANGAN' }, lines: [
              { c: '#FFC93A', t: 'Constraints:' },
              { t: '- vanilla JS only' },
              { t: '- no new deps' },
              { t: '- < 40 lines' },
              { t: '- keep existing names' }
            ]},
            tip: { en: 'Constraints are cheaper than corrections.', ms: 'Kekangan lebih murah daripada pembetulan.' } },
          { type: 'code',
            prompt: { en: 'Add the constraint that keeps the bundle small.', ms: 'Tambah kekangan yang memastikan bundle kekal kecil.' },
            lines: [
              { n: 1, t: 'Task: date formatter' },
              { n: 2, t: 'Stack: vanilla JS' },
              { n: 3, blank: true, t: 'Constraint: ' }
            ],
            blocks: [
              { t: 'use any library you like', correct: false },
              { t: 'no external dependencies', correct: true },
              { t: 'make it fast', correct: false }
            ],
            explain: { en: '"No external dependencies" is checkable. "Make it fast" is not.', ms: '"Tiada pergantungan luaran" boleh disemak. "Buat laju" tidak.' } },
          { type: 'quiz',
            q: { en: 'Why add "under 40 lines" to a prompt?', ms: 'Kenapa tambah "bawah 40 baris" dalam prompt?' },
            options: [
              { t: { en: 'Short code is always correct.', ms: 'Kod pendek sentiasa betul.' }, correct: false },
              { t: { en: 'It keeps the draft small enough to actually review.', ms: 'Ia pastikan draf cukup kecil untuk benar-benar disemak.' }, correct: true },
              { t: { en: 'It makes the model answer faster.', ms: 'Ia buat model jawab lebih laju.' }, correct: false },
              { t: { en: 'It saves disk space.', ms: 'Ia jimat ruang cakera.' }, correct: false }
            ],
            why: { en: 'Reviewability is the point — code you skim is code you do not own.', ms: 'Kebolehsemakan itu intinya — kod yang anda baca sepintas lalu bukan milik anda.' } }
        ]
      },
      {
        id: 'u3l3', tag: { en: 'EXAMPLES', ms: 'CONTOH' },
        title: { en: 'Show one example', ms: 'Tunjuk satu contoh' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'One example beats\na paragraph', ms: 'Satu contoh kalahkan\nsatu perenggan' },
            body: { en: 'Give the input and the exact output you expect. The model matches shapes far better than it follows adjectives.', ms: 'Beri input dan output tepat yang anda mahu. Model padankan bentuk jauh lebih baik daripada mengikut kata sifat.' },
            code: { title: { en: 'SHAPE EXAMPLE', ms: 'CONTOH BENTUK' }, lines: [
              { c: '#6B6B7C', t: 'in:  "2026-08-21"' },
              { c: '#67D98A', t: 'out: "21 Aug 2026"' },
              { c: '#6B6B7C', t: 'in:  ""' },
              { c: '#67D98A', t: 'out: "—"' }
            ]},
            tip: { en: 'Include the edge case in your example, not in prose.', ms: 'Masukkan kes tepi dalam contoh, bukan dalam ayat.' } },
          { type: 'quiz',
            q: { en: 'You want dates as "21 Aug 2026". Best way to ask?', ms: 'Anda mahu tarikh sebagai "21 Aug 2026". Cara terbaik untuk minta?' },
            options: [
              { t: { en: 'Say "format dates nicely".', ms: 'Kata "formatkan tarikh dengan kemas".' }, correct: false },
              { t: { en: 'Give two input→output pairs including an empty value.', ms: 'Beri dua pasangan input→output termasuk nilai kosong.' }, correct: true },
              { t: { en: 'Mention the country.', ms: 'Sebut negara.' }, correct: false },
              { t: { en: 'Ask for "ISO-ish" output.', ms: 'Minta output "gaya ISO".' }, correct: false }
            ],
            why: { en: 'Pairs pin down both the happy path and the edge case.', ms: 'Pasangan contoh menetapkan laluan normal dan kes tepi sekali gus.' } }
        ]
      },
      {
        id: 'u3l4', tag: { en: 'ITERATION', ms: 'LELARAN' },
        title: { en: 'Re-prompt, do not argue', ms: 'Prompt semula, jangan berbalah' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Correct with facts,\nnot frustration', ms: 'Betulkan dengan fakta,\nbukan rasa geram' },
            body: { en: '"That is wrong" gives the model nothing. Paste the error, the line number, and what you expected instead.', ms: '"Itu salah" tak beri model apa-apa. Tampal ralat, nombor baris, dan apa yang anda jangkakan.' },
            code: { title: { en: 'GOOD CORRECTION', ms: 'PEMBETULAN BAIK' }, lines: [
              { c: '#FF6A2B', t: 'TypeError: total is not a function' },
              { c: '#6B6B7C', t: 'at cart.js:14' },
              { c: '#67D98A', t: 'expected: total(items) => number' }
            ]},
            tip: { en: 'Error text + line + expectation = one clean retry.', ms: 'Teks ralat + baris + jangkaan = satu cubaan semula yang bersih.' } },
          { type: 'code',
            prompt: { en: 'Build the follow-up message that will actually fix it.', ms: 'Bina mesej susulan yang benar-benar akan membetulkannya.' },
            lines: [
              { n: 1, t: 'It failed. Details:' },
              { n: 2, blank: true, t: '  ' }
            ],
            blocks: [
              { t: 'still broken, try again', correct: false },
              { t: 'TypeError at cart.js:14, total is not a function', correct: true },
              { t: 'you are wrong', correct: false }
            ],
            explain: { en: 'Exact error plus location narrows the fix to one line.', ms: 'Ralat tepat dan lokasinya memfokuskan pembaikan kepada satu baris.' } }
        ]
      }
    ]
  },

  {
    id: 'u4', num: '04', color: '#8B6BF0',
    title: { en: 'Debugging the vibe', ms: 'Nyahpepijat vibe' },
    blurb: { en: 'When the draft breaks, work the evidence.', ms: 'Bila draf rosak, ikut bukti.' },
    lessons: [
      {
        id: 'u4l1', tag: { en: 'EVIDENCE', ms: 'BUKTI' },
        title: { en: 'Reproduce before you repair', ms: 'Hasilkan semula sebelum baiki' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'A bug you cannot\nrepeat is a rumour', ms: 'Pepijat yang tak boleh\ndiulang ialah khabar angin' },
            body: { en: 'Write down the exact steps, the input, and the wrong output. Half of all bugs explain themselves while you write that down.', ms: 'Catat langkah tepat, input, dan output yang salah. Separuh daripada pepijat menerangkan dirinya sendiri semasa anda menulisnya.' },
            code: { title: { en: 'REPRO NOTE', ms: 'NOTA ULANGAN' }, lines: [
              { c: '#FFC93A', t: 'steps: add item, remove item' },
              { t: 'input: []' },
              { c: '#FF6A2B', t: 'got: NaN' },
              { c: '#67D98A', t: 'want: 0' }
            ]},
            tip: { en: 'Give the model your repro note, not your feelings.', ms: 'Beri model nota ulangan anda, bukan perasaan anda.' } },
          { type: 'quiz',
            q: { en: 'Which detail helps a model debug fastest?', ms: 'Butiran mana bantu model nyahpepijat paling laju?' },
            options: [
              { t: { en: 'How long you have been stuck.', ms: 'Berapa lama anda tersekat.' }, correct: false },
              { t: { en: 'The exact input, the actual output, the expected output.', ms: 'Input tepat, output sebenar, output dijangka.' }, correct: true },
              { t: { en: 'That the code "used to work".', ms: 'Yang kod itu "dulu berfungsi".' }, correct: false },
              { t: { en: 'Your framework preference.', ms: 'Keutamaan rangka kerja anda.' }, correct: false }
            ],
            why: { en: 'Input, actual, expected — that triple is a debuggable statement.', ms: 'Input, sebenar, dijangka — tiga serangkai itu ialah pernyataan yang boleh dinyahpepijat.' } },
          { type: 'code',
            prompt: { en: 'Guard the empty case so the total stops returning NaN.', ms: 'Lindungi kes kosong supaya jumlah berhenti memulangkan NaN.' },
            lines: [
              { n: 1, t: 'function total(items) {' },
              { n: 2, blank: true, t: '  ' },
              { n: 3, t: '  return items.reduce((a,b) => a+b.price, 0)' },
              { n: 4, t: '}' }
            ],
            blocks: [
              { t: 'if (!items?.length) return 0', correct: true },
              { t: 'console.log(items)', correct: false },
              { t: 'items = items || undefined', correct: false }
            ],
            explain: { en: 'Return the neutral value early — no branch left to produce NaN.', ms: 'Pulangkan nilai neutral lebih awal — tiada cabang tinggal untuk hasilkan NaN.' } }
        ]
      },
      {
        id: 'u4l2', tag: { en: 'ISOLATE', ms: 'ASINGKAN' },
        title: { en: 'Shrink the surface', ms: 'Kecilkan permukaan' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Cut until the\nbug stands alone', ms: 'Potong sehingga\npepijat berdiri sendiri' },
            body: { en: 'Delete half the code and test again. Repeat. A twenty-line reproduction gets a correct answer where a whole repo gets a guess.', ms: 'Padam separuh kod dan uji semula. Ulang. Ulangan dua puluh baris dapat jawapan tepat, sedangkan seluruh repo hanya dapat tekaan.' },
            tip: { en: 'The smallest failing case is the best prompt you can send.', ms: 'Kes gagal terkecil ialah prompt terbaik yang boleh anda hantar.' } },
          { type: 'quiz',
            q: { en: 'Your bug only appears in the full app. Best next step?', ms: 'Pepijat hanya muncul dalam app penuh. Langkah terbaik seterusnya?' },
            options: [
              { t: { en: 'Paste the entire repo into the chat.', ms: 'Tampal seluruh repo ke dalam chat.' }, correct: false },
              { t: { en: 'Halve the code repeatedly until the failure isolates.', ms: 'Potong kod separuh berulang kali sehingga kegagalan terasing.' }, correct: true },
              { t: { en: 'Rewrite the app from scratch.', ms: 'Tulis semula app dari awal.' }, correct: false },
              { t: { en: 'Add more logging everywhere.', ms: 'Tambah log di merata tempat.' }, correct: false }
            ],
            why: { en: 'Bisecting turns a vague failure into a specific one in a few rounds.', ms: 'Membelah dua mengubah kegagalan kabur jadi spesifik dalam beberapa pusingan.' } }
        ]
      },
      {
        id: 'u4l3', tag: { en: 'ROOT CAUSE', ms: 'PUNCA' },
        title: { en: 'Fix causes, not symptoms', ms: 'Baiki punca, bukan gejala' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'A patch that hides\nthe error is a bug', ms: 'Tampalan yang sembunyi\nralat itu pepijat' },
            body: { en: 'Empty catch blocks, optional chaining everywhere and silent fallbacks make failures invisible instead of gone. Ask why the value was missing.', ms: 'Blok catch kosong, optional chaining di merata tempat dan fallback senyap menjadikan kegagalan halimunan, bukan hilang. Tanya kenapa nilai itu tiada.' },
            code: { title: { en: 'SYMPTOM VS CAUSE', ms: 'GEJALA VS PUNCA' }, lines: [
              { c: '#FF6A2B', t: '// symptom patch' },
              { t: 'try { pay() } catch {}' },
              { c: '#67D98A', t: '// cause fix' },
              { t: 'validate cart before pay()' }
            ]},
            tip: { en: 'If you cannot say why it broke, you have not fixed it.', ms: 'Jika anda tak boleh jelaskan kenapa ia rosak, anda belum baikinya.' } },
          { type: 'code',
            prompt: { en: 'Replace the symptom patch with a real cause fix.', ms: 'Ganti tampalan gejala dengan pembaikan punca sebenar.' },
            lines: [
              { n: 1, t: 'function checkout(cart) {' },
              { n: 2, blank: true, t: '  ' },
              { n: 3, t: '  return pay(cart)' },
              { n: 4, t: '}' }
            ],
            blocks: [
              { t: 'try { pay(cart) } catch {}', correct: false },
              { t: 'if (!cart.items.length) throw new Error("empty cart")', correct: true },
              { t: 'cart = cart ?? {}', correct: false }
            ],
            explain: { en: 'Failing loudly at the boundary beats a silent wrong payment.', ms: 'Gagal secara jelas di sempadan lebih baik daripada pembayaran salah yang senyap.' } }
        ]
      }
    ]
  },

  {
    id: 'u5', num: '05', color: '#FF6A2B',
    title: { en: 'Ship & deploy', ms: 'Hantar & lancar' },
    blurb: { en: 'A build nobody can open is not shipped.', ms: 'Binaan yang tiada siapa boleh buka belum dihantar.' },
    lessons: [
      {
        id: 'u5l1', tag: { en: 'SHIPPING', ms: 'PENGHANTARAN' },
        title: { en: 'Static first, clever later', ms: 'Statik dahulu, canggih kemudian' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Plain files deploy\nanywhere', ms: 'Fail biasa boleh\nlancar di mana-mana' },
            body: { en: 'HTML, CSS and JS with no build step will run on any static host. Add tooling only when a real problem asks for it.', ms: 'HTML, CSS dan JS tanpa langkah binaan boleh berjalan di mana-mana hos statik. Tambah alat hanya bila ada masalah sebenar.' },
            code: { title: { en: 'DEPLOY SHAPE', ms: 'BENTUK LANCAR' }, lines: [
              { c: '#67D98A', t: 'index.html' },
              { c: '#67D98A', t: 'styles.css' },
              { c: '#67D98A', t: 'app.js' },
              { c: '#6B6B7C', t: 'drag folder → host → live' }
            ]},
            tip: { en: 'No build step means no build failure at 2am.', ms: 'Tiada langkah binaan bermakna tiada kegagalan binaan pukul 2 pagi.' } },
          { type: 'quiz',
            q: { en: 'What makes a project easiest to publish on a static host?', ms: 'Apa yang jadikan projek paling mudah diterbitkan di hos statik?' },
            options: [
              { t: { en: 'A folder of plain HTML, CSS and JS.', ms: 'Satu folder HTML, CSS dan JS biasa.' }, correct: true },
              { t: { en: 'A database and a background worker.', ms: 'Pangkalan data dan pekerja latar.' }, correct: false },
              { t: { en: 'A custom server runtime.', ms: 'Runtime pelayan tersuai.' }, correct: false },
              { t: { en: 'Ten build plugins.', ms: 'Sepuluh plugin binaan.' }, correct: false }
            ],
            why: { en: 'Static hosts serve files. Fewer moving parts, fewer deploy failures.', ms: 'Hos statik menyajikan fail. Kurang bahagian bergerak, kurang kegagalan lancar.' } }
        ]
      },
      {
        id: 'u5l2', tag: { en: 'CHECKLIST', ms: 'SENARAI SEMAK' },
        title: { en: 'The pre-ship checklist', ms: 'Senarai semak sebelum hantar' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Five checks before\nyou press deploy', ms: 'Lima semakan sebelum\nanda tekan lancar' },
            body: { en: 'Open it on a phone. Click every button. Reload the page. Check the console. Try it offline. Anything that survives all five is shippable.', ms: 'Buka pada telefon. Klik setiap butang. Muat semula halaman. Semak konsol. Cuba luar talian. Apa yang lepas kelima-limanya boleh dihantar.' },
            code: { title: { en: 'CHECKLIST', ms: 'SENARAI SEMAK' }, lines: [
              { c: '#FFC93A', t: '[ ] phone width' },
              { c: '#FFC93A', t: '[ ] every button' },
              { c: '#FFC93A', t: '[ ] reload keeps state' },
              { c: '#FFC93A', t: '[ ] console is clean' },
              { c: '#FFC93A', t: '[ ] offline is graceful' }
            ]},
            tip: { en: 'A clean console is the cheapest quality signal you have.', ms: 'Konsol yang bersih ialah petunjuk kualiti paling murah yang anda ada.' } },
          { type: 'code',
            prompt: { en: 'Persist progress so a reload does not wipe the streak.', ms: 'Simpan kemajuan supaya muat semula tak memadam streak.' },
            lines: [
              { n: 1, t: 'function save(state) {' },
              { n: 2, blank: true, t: '  ' },
              { n: 3, t: '}' }
            ],
            blocks: [
              { t: 'window.state = state', correct: false },
              { t: 'localStorage.setItem("codinger", JSON.stringify(state))', correct: true },
              { t: 'return state', correct: false }
            ],
            explain: { en: 'Only storage survives a reload — memory does not.', ms: 'Hanya storan yang bertahan selepas muat semula — memori tidak.' } },
          { type: 'quiz',
            q: { en: 'The console shows one red error but the app "looks fine". Ship?', ms: 'Konsol tunjuk satu ralat merah tetapi app "nampak elok". Hantar?' },
            options: [
              { t: { en: 'Yes — users cannot see the console.', ms: 'Ya — pengguna tak nampak konsol.' }, correct: false },
              { t: { en: 'No — read it first; it is a failure you have not met yet.', ms: 'Tidak — baca dahulu; itu kegagalan yang anda belum temui.' }, correct: true },
              { t: { en: 'Hide it with a try/catch.', ms: 'Sembunyikan dengan try/catch.' }, correct: false },
              { t: { en: 'Ship and fix on Monday.', ms: 'Hantar dan baiki hari Isnin.' }, correct: false }
            ],
            why: { en: 'Errors in the console are bugs your users will meet on a slower device.', ms: 'Ralat dalam konsol ialah pepijat yang pengguna akan temui pada peranti lebih perlahan.' } }
        ]
      },
      {
        id: 'u5l3', tag: { en: 'BOSS RUN', ms: 'CABARAN AKHIR' },
        title: { en: 'Ship one small thing today', ms: 'Hantar satu benda kecil hari ini' },
        steps: [
          { type: 'concept', label: { en: 'CONCEPT 01', ms: 'KONSEP 01' },
            title: { en: 'Done and public\nbeats perfect', ms: 'Siap dan terbuka\nkalahkan sempurna' },
            body: { en: 'Pick something you can finish in one sitting: one page, one purpose, one link you can send. Then let feedback set the next scope.', ms: 'Pilih sesuatu yang boleh disiapkan dalam satu duduk: satu halaman, satu tujuan, satu pautan yang boleh dihantar. Kemudian biar maklum balas tentukan skop seterusnya.' },
            tip: { en: 'A live link teaches you more than another refactor.', ms: 'Pautan yang hidup mengajar lebih daripada satu lagi refactor.' } },
          { type: 'quiz',
            q: { en: 'Best first shipped project for a beginner?', ms: 'Projek pertama terbaik untuk pemula?' },
            options: [
              { t: { en: 'A social network with chat and payments.', ms: 'Rangkaian sosial dengan chat dan pembayaran.' }, correct: false },
              { t: { en: 'A one-page tool that does exactly one useful thing.', ms: 'Alat satu halaman yang buat tepat satu perkara berguna.' }, correct: true },
              { t: { en: 'A rewrite of an existing framework.', ms: 'Tulis semula rangka kerja sedia ada.' }, correct: false },
              { t: { en: 'Nothing until the design is perfect.', ms: 'Tiada apa-apa sehingga reka bentuk sempurna.' }, correct: false }
            ],
            why: { en: 'One page, one purpose — finished, public, and honest about its scope.', ms: 'Satu halaman, satu tujuan — siap, terbuka, dan jujur tentang skopnya.' } }
        ]
      }
    ]
  }
];

const SHOP_ITEMS = [
  { id: 'freeze', featured: true, price: 400, bg: '#FF6A2B', fg: '#fff',
    badge: { en: 'LIMITED', ms: 'TERHAD' },
    title: { en: 'Streak freeze ×2', ms: 'Beku streak ×2' },
    desc: { en: 'Miss a day without losing the run.', ms: 'Terlepas sehari tanpa hilang streak.' } },
  { id: 'hearts', price: 150, shape: 'circle', color: '#FF3B57',
    title: { en: 'Refill hearts', ms: 'Isi semula nyawa' },
    desc: { en: 'Back to 3 · instant', ms: 'Kembali ke 3 · serta-merta' } },
  { id: 'xp2x', price: 300, shape: 'square', color: '#8B6BF0',
    title: { en: 'XP double · 30 min', ms: 'XP berganda · 30 min' },
    desc: { en: 'Best before a study block', ms: 'Terbaik sebelum sesi belajar' } },
  { id: 'hint', price: 220, shape: 'diamond', color: '#67D98A',
    title: { en: 'Hint token ×5', ms: 'Token petunjuk ×5' },
    desc: { en: 'Reveal one code block', ms: 'Dedah satu blok kod' } },
  { id: 'theme', price: 0, locked: true, shape: 'square', color: '#EFEFEF',
    title: { en: 'Custom theme', ms: 'Tema tersuai' },
    desc: { en: 'Unlocks at level 10', ms: 'Terbuka pada tahap 10' } }
];

const LEADERBOARD = [
  { name: 'Dika P.', initials: 'DK', xp: 3890, color: '#8B6BF0', fg: '#fff' },
  { name: 'Aruna R.', initials: 'AR', xp: 3120, color: '#67D98A', fg: '#0D0D12' },
  { name: 'Joel M.', initials: 'JO', xp: 2940, color: '#FF6A2B', fg: '#fff' },
  { name: 'Sri W.', initials: 'SR', xp: 2210, color: '#F1F4FF', fg: '#0D0D12' },
  { name: 'Nadia H.', initials: 'NH', xp: 1980, color: '#FFC93A', fg: '#0D0D12' },
  { name: 'Farid Z.', initials: 'FZ', xp: 1640, color: '#2E7BF6', fg: '#fff' }
];

const ACHIEVEMENTS = [
  { id: 'week1', icon: '7d', bg: '#FFC93A', fg: '#0D0D12', label: { en: 'WEEK ONE', ms: 'MINGGU SATU' }, need: s => s.streak >= 7 },
  { id: 'ship1', icon: '</>', bg: '#67D98A', fg: '#0D0D12', label: { en: 'FIRST SHIP', ms: 'HANTARAN PERTAMA' }, need: s => s.shipped >= 1 },
  { id: 'perfect', icon: '10', bg: '#2E7BF6', fg: '#fff', label: { en: 'PERFECT SET', ms: 'SET SEMPURNA' }, need: s => s.perfect >= 1 },
  { id: 'xp1k', icon: '1K', bg: '#8B6BF0', fg: '#fff', label: { en: '1000 XP', ms: '1000 XP' }, need: s => s.xp >= 1000 },
  { id: 'unit3', icon: 'U3', bg: '#FF6A2B', fg: '#fff', label: { en: 'UNIT THREE', ms: 'UNIT TIGA' }, need: s => (s.done['u3l1'] || false) },
  { id: 'night', icon: '★', bg: '#0D0D12', fg: '#fff', label: { en: 'ALL UNITS', ms: 'SEMUA UNIT' }, need: s => Object.keys(s.done).length >= 16 }
];

const INBOX = [
  { unread: true, title: { en: 'Dika passed you by 640 XP', ms: 'Dika mendahului anda 640 XP' }, time: { en: '2h ago', ms: '2j lalu' } },
  { unread: false, title: { en: 'New unit unlocked: Debugging', ms: 'Unit baharu dibuka: Nyahpepijat' }, time: { en: 'yesterday', ms: 'semalam' } },
  { unread: false, title: { en: 'Weekly recap is ready', ms: 'Ringkasan mingguan sudah sedia' }, time: { en: '3 days ago', ms: '3 hari lalu' } }
];
