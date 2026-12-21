/* ==========================================================================
   BAHASA QUEST — ENJIN PERMAINAN & KUIZ MCQ PWA
   ========================================================================== */

(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const elScreen = $("#screen");
  const elHud = $("#hud");
  const elFooter = $("#footer");
  const elTabbar = $("#tabbar");
  const elPhone = $("#phone");
  const elToast = $("#toast");
  const elSide = $("#side-panel");

  /* ------------------------------------------------------------- KEADAAN */
  const G = {
    scr: "title",       // title | opening | map | story | hero | machine | drill | battle | bossIntro | boss | win | quick | quickRun | quickResult | kamus | badges
    ci: 0,              // indeks bab semasa
    di: 0,              // indeks dialog
    qi: 0,              // indeks soalan
    picked: null,
    right: 0,
    asked: 0,
    marks: [],
    machineIdx: 0,
    transformed: false,
    bossHp: 0,
    overlay: null,
    // Keadaan Kuiz Pantas MCQ
    qCat: "kata-ganda", // kata-ganda | sinonim | antonim | penjodoh | simpulan | all | wrong
    qCount: 10,
    qShowHint: true,
    qList: [],
    qAnswers: [],       // [{ q, opts, correct, picked, why, catName }]
    qTitle: "",
    // Keadaan Kamus
    kFilter: "all",
    kQuery: "",
    // PWA install prompt
    installPrompt: null,
  };

  const chapter = () => Quest.chapters[G.ci];
  const STORY_DRILL_LIMIT = 6;

  function storyDrills(c) {
    return c.drills.slice(0, STORY_DRILL_LIMIT);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* -------------------------------------------------------------- UTILITI */
  function art(key, w) {
    if (key === "kancil") return Art.kancil("idle", w);
    if (key === "kancil-happy") return Art.kancil("happy", w);
    if (key === "kancil-wow") return Art.kancil("wow", w);
    if (key === "kancil-sad") return Art.kancil("sad", w);
    if (key === "kristal") return Art.kristal(w, false);
    if (key === "kristal-broken") return Art.kristal(w, true);
    if (key === "raksasa") return Art.raksasa(w);
    return Art.hero(key, w);
  }

  function toast(msg) {
    elToast.textContent = msg;
    elToast.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => elToast.classList.remove("on"), 2400);
  }

  function confetti(n) {
    const colors = ["#D9F075", "#BCD4F6", "#C9AEF7", "#FFB4A2", "#1F2A44", "#FBE7A1"];
    const box = document.createElement("div");
    box.className = "confetti";
    let html = "";
    for (let i = 0; i < (n || 36); i++) {
      const left = Math.random() * 100;
      const dur = 1.4 + Math.random() * 1.3;
      const delay = Math.random() * 0.45;
      const c = colors[(Math.random() * colors.length) | 0];
      html += `<i style="left:${left}%;background:${c};animation-duration:${dur}s;animation-delay:${delay}s"></i>`;
    }
    box.innerHTML = html;
    elPhone.appendChild(box);
    setTimeout(() => box.remove(), 3300);
  }

  function starsFor(pct) {
    if (pct >= 90) return 3;
    if (pct >= 70) return 2;
    if (pct >= 40) return 1;
    return 0;
  }
  const starStr = (n) => "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n);

  function gradeFor(pct) {
    if (pct >= 85) return { g: "A · Cemerlang!", cls: "lime" };
    if (pct >= 70) return { g: "B · Baik!", cls: "cyan" };
    if (pct >= 50) return { g: "C · Memuaskan", cls: "gold" };
    return { g: "D · Usaha Lagi!", cls: "orange" };
  }

  /* ------------------------------------------------------------------- HUD */
  function renderHud() {
    if (G.scr === "title") { elHud.hidden = true; return; }
    elHud.hidden = false;
    const r = Save.rank();
    elHud.innerHTML = `
      <div class="hud-left">
        <button class="rankchip" data-act="go-badges" title="${esc(r.name)}">
          <span class="rk-em">${rankIk(r,16)}</span><b>${esc(r.short)}</b>
        </button>
      </div>
      <span class="pill fire" title="Rentetan harian"><em>${ik("api",14)}</em>${Save.streak()}</span>
      <span class="pill gold" title="Syiling"><em>${ik("syiling",14)}</em>${Save.coins()}</span>
      <span class="pill cyan" title="Kristal Bahasa"><em>${ik("permata",14)}</em>${Save.crystals()}/6</span>
      <button class="iconbtn ${Save.soundOn() ? "" : "off"}" data-act="sound" aria-label="Bunyi">${ik(Save.soundOn() ? "suara" : "bisu", 18)}</button>`;
  }

  function setFooter(html) {
    if (!html) { elFooter.hidden = true; elFooter.innerHTML = ""; return; }
    elFooter.hidden = false;
    elFooter.innerHTML = html;
  }

  function renderTabbar() {
    const hubScreens = ["map", "quick", "kamus", "badges"];
    if (hubScreens.indexOf(G.scr) < 0) {
      elTabbar.hidden = true;
      return;
    }
    elTabbar.hidden = false;
    const tabs = [
      { id: "map", ic: "peta", lbl: "Misi" },
      { id: "quick", ic: "petir", lbl: "Kuiz MCQ" },
      { id: "kamus", ic: "buku", lbl: "Nota" },
      { id: "badges", ic: "profil", lbl: "Profil" },
    ];
    elTabbar.innerHTML = tabs.map((t) => `
      <button class="tabbtn ${G.scr === t.id ? "on" : ""}" data-act="tab" data-tab="${t.id}">
        <span class="ti">${ik(t.ic, 22)}</span>
        <span>${t.lbl}</span>
      </button>`).join("");
  }

  function renderSidePanel() {
    if (!elSide) return;
    const r = Save.rank();
    const btns = [
      { id: "map", label: `${ik("peta",15)} Peta Misi` },
      { id: "quick", label: `${ik("petir",15)} Kuiz MCQ Pantas` },
      { id: "kamus", label: `${ik("buku",15)} Kamus & Nota` },
      { id: "badges", label: `${ik("pingat",15)} Lencana & Profil` },
      { id: "title", label: `${ik("utama",15)} Skrin Mula` },
    ];
    elSide.innerHTML = `
      <div class="sp-brand">Bahasa Quest</div>
      <p class="sp-desc">App kuiz MCQ &amp; pengembaraan <b>Bahasa Malaysia</b> untuk pelajar — Kata Ganda, Sinonim, Antonim, Penjodoh Bilangan &amp; Simpulan Bahasa.</p>
      <div class="sp-label">Lompat Pantas</div>
      <div class="side-jumps">
        ${btns.map((b) => `<button class="${G.scr === b.id ? "active" : ""}" data-act="side-go" data-scr="${b.id}">${b.label}</button>`).join("")}
      </div>
      <div class="side-stat">
        <div><b>Pelajar:</b> ${esc(Save.studentName())}</div>
        <div><b>Pangkat:</b> ${esc(r.name)}</div>
        <div><b>Ketepatan:</b> ${Save.accuracy()}% · <b>Kristal:</b> ${Save.crystals()}/6</div>
        <div><b>Soalan Perlu Ulang:</b> ${Save.wrongIds().length}</div>
      </div>
      ${G.installPrompt ? `<button class="btn sm yellow" style="margin-top:12px;width:100%" data-act="install-pwa">${ik("muat",15)} Pasang sebagai App</button>` : ""}
    `;
  }

  /* ================================================================== SKRIN */

  /* --------------------------------------------------------------- 1. TAJUK */
  function scrTitle() {
    setFooter("");
    return `
    <div class="stack center" style="padding-top:6px">
      <div>
        <div class="kicker">PWA Pendidikan Pelajar · Bahasa Malaysia</div>
        <h1 class="logo-text">Bahasa<span class="l2">Quest</span></h1>
      </div>
      <div class="art-stage" style="min-height:175px">${art("kancil", 162)}</div>
      <div class="dialog no-tail">
        <p><b>“Kata Tepat. Makna Jelas. Kuasai Bahasa!”</b></p>
        <p class="sub" style="margin-top:6px">Latihan MCQ <b>Kata Ganda</b>, <b>Sinonim</b>, <b>Antonim</b>, <b>Penjodoh Bilangan</b> &amp; <b>Simpulan Bahasa</b> bersama Kancil!</p>
      </div>
      <button class="btn lg yellow" data-act="start">${ik("main",16)} Mula Misi Cerita</button>
      <button class="btn cyan" data-act="go-quick">${ik("petir",16)} Terus ke Kuiz MCQ Pantas</button>
      ${G.installPrompt ? `<button class="btn sm teal" data-act="install-pwa" style="width:100%">${ik("muat",15)} Pasang App di Peranti</button>` : ""}
      ${Save.doneCount() > 0 || Save.seenOpening() ? `<button class="btn sm ghost" data-act="reset" style="width:100%">${ik("ulang",15)} Mula semula misi</button>` : ""}
    </div>`;
  }

  /* ------------------------------------------------------------ 2. PEMBUKAAN */
  function scrOpening() {
    const beat = Quest.opening[G.di];
    const last = G.di >= Quest.opening.length - 1;
    setFooter(`<button class="btn teal" data-act="op-next">${last ? `Lihat Peta Misi ${ik("panah",16)}` : "Seterusnya"}</button>`);
    return `
    <div class="stack" data-theme="teal">
      <div class="art-stage">${art(beat.art, 174)}</div>
      <div class="dialog">
        ${beat.who ? `<span class="speaker">${beat.who}</span>` : ""}
        <p>${beat.text}</p>
      </div>
      <div class="tiny center">${G.di + 1} / ${Quest.opening.length}</div>
    </div>`;
  }

  /* ----------------------------------------------------------------- 3. PETA */
  function scrMap() {
    setFooter(`<button class="btn green" data-act="continue">${ik("main",16)} Teruskan Misi Seterusnya</button>`);
    const nodes = Quest.chapters.map((c, i) => {
      const unlocked = Save.isChapterUnlocked(i);
      const st = Save.chapterState(c.id);
      return `
      <div class="map-node ${unlocked ? "" : "is-locked"}" data-theme="${c.theme}">
        <button class="node-btn ${unlocked ? "" : "locked"} ${st.done ? "done" : ""}"
                data-act="${unlocked ? "open-chapter" : "locked"}" data-i="${i}">
          ${unlocked ? ik(c.id, 24) : ik("kunci", 22)}
        </button>
        <div class="node-info">
          <div class="title">${c.short}</div>
          <div class="tiny">${c.rule} · ${c.drills.length} soalan</div>
          ${st.done ? `<div class="node-stars">${starStr(st.stars)} <span class="tiny">(${st.best}%)</span></div>` : ""}
        </div>
        ${unlocked ? `<button class="btn sm" data-act="open-chapter" data-i="${i}">${st.done ? "Ulang" : "Mula"}</button>` : ""}
      </div>`;
    }).join("");

    const bossUnlocked = Save.isBossUnlocked();
    const bossNode = `
      <div class="map-node ${bossUnlocked ? "" : "is-locked"}" data-theme="red">
        <button class="node-btn ${bossUnlocked ? "" : "locked"} ${Save.bossDone() ? "done" : ""}"
                data-act="${bossUnlocked ? "open-boss" : "locked-boss"}">
          ${bossUnlocked ? ik("raksasa", 24) : ik("kunci", 22)}
        </button>
        <div class="node-info">
          <div class="title">Raksasa Keliru</div>
          <div class="tiny">Pertarungan akhir · 10 soalan campuran</div>
          ${Save.bossDone() ? `<div class="node-stars">${starStr(starsFor(Save.bossBest()))}</div>` : ""}
        </div>
      </div>`;

    return `
    <div class="stack">
      <div class="between">
        <div>
          <div class="kicker">Peta Misi</div>
          <h2 class="title-lg">Kota Bahasa</h2>
        </div>
        <button class="btn sm cyan" data-act="go-quick">${ik("petir",14)} Kuiz MCQ</button>
      </div>
      <div class="card tint" data-theme="teal" style="padding:12px 14px">
        <div class="between">
          <div>
            <div class="tiny" style="color:var(--ink-2)">HAI, ${esc(Save.studentName().toUpperCase())}!</div>
            <div style="font-weight:700;font-size:15px">Pilih bab atau cuba Kuiz MCQ terus!</div>
          </div>
          <span class="rk-ic" style="width:44px;height:44px;border-radius:15px;background:#fff;display:grid;place-items:center">${ik("tunas",22)}</span>
        </div>
      </div>
      <div class="map-list">${nodes}${bossNode}</div>
    </div>`;
  }

  /* --------------------------------------------------------------- 4. CERITA */
  function scrStory() {
    const c = chapter();
    const beat = c.story[G.di];
    const last = G.di >= c.story.length - 1;
    setFooter(`<button class="btn theme" data-act="story-next">${last ? `Kenali Hero ${ik("panah",16)}` : "Seterusnya"}</button>`);
    const speakerArt = beat.who === "Kancil" ? "kancil" : c.art;
    return `
    <div class="stack" data-theme="${c.theme}">
      <div class="between">
        <button class="btn sm" data-act="map">${ik("balik",14)} Peta</button>
        <span class="pill">${ik(c.id, 14)} ${c.short}</span>
      </div>
      <div class="art-stage">${art(speakerArt, 170)}</div>
      <div class="dialog">
        <span class="speaker">${beat.who}</span>
        <p>${beat.text}</p>
      </div>
      <div class="tiny center">${G.di + 1} / ${c.story.length}</div>
    </div>`;
  }

  /* ---------------------------------------------------------- 5. KENALI HERO */
  function scrHero() {
    const c = chapter();
    const hasMachine = Array.isArray(c.machine) && c.machine.length > 0;
    const nextAct = hasMachine ? "to-machine" : "to-drill";
    setFooter(`<button class="btn theme" data-act="${nextAct}">${hasMachine ? `Cuba Mesin Ganda ${ik("ulang",16)}` : `Mula Latihan MCQ ${ik("panah",16)}`}</button>`);

    return `
    <div class="stack" data-theme="${c.theme}">
      <div class="hero-banner">
        <div>${art(c.art, 152)}</div>
        <div class="hero-name">${c.name}</div>
        <div class="hero-rule">${c.rule}</div>
      </div>

      <div class="power-badge">
        <span class="pe">${ik("maya",22)}</span>
        <div class="grow">
          <div class="tiny">KUASA</div>
          <div class="title" style="font-size:17px">${c.power}</div>
        </div>
      </div>

      <div class="card tint">
        <div class="kicker">${c.chipsLabel}</div>
        <div class="chip-grid" style="margin-top:8px">
          ${c.chips.map((l) => `<span class="chip-tile hot">${l}</span>`).join("")}
        </div>
      </div>

      <div class="card flat" style="box-shadow:var(--pop-sm)">
        <div class="kicker">Tip Mudah Ingat</div>
        <p class="sub" style="margin-top:4px;color:var(--ink)">${c.how}</p>
        <p class="tiny" style="margin-top:7px">Perwatakan: ${c.personality}</p>
      </div>

      <div class="example-card">
        <div class="kicker">Contoh Utama</div>
        <div class="big-word">${c.example.main}</div>
        <div class="sub"><b>${c.example.sub}</b></div>
        <div class="tiny">${c.example.note}</div>
      </div>

      ${c.moreExamples.map((e) => `
        <div class="card flat between" style="box-shadow:var(--pop-sm);padding:11px 14px">
          <div>
            <div class="title">${e.main}</div>
            <div class="tiny">${e.note}</div>
          </div>
          <span class="chip-tile">${e.sub}</span>
        </div>`).join("")}
    </div>`;
  }

  /* ------------------------------------------------------ 5b. MESIN GANDAAN */
  function scrMachine() {
    const c = chapter();
    const item = c.machine[G.machineIdx];
    setFooter(G.transformed
      ? `<button class="btn theme" data-act="to-drill">Mula Latihan MCQ ${ik("panah",16)}</button>`
      : `<button class="btn ghost" disabled>Tekan butang putar dahulu</button>`);

    return `
    <div class="stack center" data-theme="${c.theme}">
      <div>
        <div class="kicker">Kuasa Kapten Ganda</div>
        <h2 class="title-lg">Mesin Kata Ganda</h2>
      </div>
      <div class="dialog no-tail">
        <span class="speaker">Kapten Ganda</span>
        <p>${G.transformed
          ? `Hebat! <b>${item.base}</b> bertukar menjadi <b>${item.out}</b> (${item.jenis}). Tekan butang putar lagi untuk cuba perkataan lain!`
          : `Tekan butang putar di tengah… dan lihat bagaimana kata dasar <b>${item.base}</b> digandakan!`}</p>
      </div>
      <div class="machine">
        <div class="slot">${item.base}</div>
        <button class="mbtn ${G.transformed ? "" : "pulse"}" data-act="transform">${ik("ulang",24)}</button>
        <div class="slot ${G.transformed ? "out" : "empty"}">${G.transformed ? item.out : "?"}</div>
      </div>
      <div class="example-card">
        <div class="kicker">${G.transformed ? item.jenis : "Contoh Ayat"}</div>
        <div class="sub" style="margin-top:6px;color:var(--ink)"><b>${item.ayat}</b></div>
      </div>
    </div>`;
  }

  /* --------------------------------------------------------- 6. LATIHAN MCQ */
  function scrDrill() {
    const c = chapter();
    const list = storyDrills(c);
    const d = list[G.qi];
    const answered = G.picked !== null;
    const correct = answered && G.picked === d.correct;

    setFooter(answered
      ? `<button class="btn ${correct ? "green" : "orange"}" data-act="drill-next">${G.qi < list.length - 1 ? `Soalan Seterusnya ${ik("panah",16)}` : `Lawan Mini-Boss ${ik("pedang",16)}`}</button>`
      : `<button class="btn ghost" disabled>Pilih satu jawapan (A–D)</button>`);

    const opts = d.opts.map((o, i) => {
      let cls = "";
      if (answered) {
        if (i === d.correct) cls = "right";
        else if (i === G.picked) cls = "wrong";
        else cls = "dim";
      }
      return `
      <button class="opt ${cls}" data-act="drill-pick" data-i="${i}" ${answered ? "disabled" : ""}>
        <span class="oi">${"ABCD"[i]}</span>
        <span class="grow">${o}</span>
      </button>`;
    }).join("");

    return `
    <div class="stack" data-theme="${c.theme}">
      <div class="between">
        <span class="pill">${ik(c.id, 14)} Latihan ${G.qi + 1}/${list.length}</span>
        <div class="pips">${list.map((_, i) =>
          `<i class="${G.marks[i] === true ? "on" : G.marks[i] === false ? "bad" : ""}"></i>`).join("")}</div>
      </div>

      <div class="qbox"><div class="qtext">${d.q}</div></div>
      <div class="stack sm">${opts}</div>

      ${answered ? `
        <div class="feedback ${correct ? "ok" : "no"}">
          <span class="fh">${correct ? `${ik("semak",16)} Hebat! Jawapan tepat!` : `${ik("lampu",16)} Cuba ingat semula`}</span>
          ${d.why}
        </div>`
      : `<div class="card flat tiny" style="box-shadow:var(--pop-sm)"><b style="color:var(--ink)">Petunjuk:</b> ${d.hint}</div>`}
    </div>`;
  }

  /* --------------------------------------------------- 7. BATTLE MINI-BOSS */
  function scrBattle() {
    const c = chapter();
    const b = c.battle[G.qi];
    const answered = G.picked !== null;
    const correct = answered && G.picked === b.correct;

    setFooter(answered
      ? `<button class="btn ${correct ? "green" : "orange"}" data-act="battle-next">${G.qi < c.battle.length - 1 ? `Serang Lagi ${ik("pedang",16)}` : `Tamat Bab ${ik("panah",16)}`}</button>`
      : `<button class="btn ghost" disabled>Pilih jawapan untuk menyerang!</button>`);

    const opts = b.opts.map((o, i) => {
      let cls = "";
      if (answered) {
        if (i === b.correct) cls = "right";
        else if (i === G.picked) cls = "wrong";
        else cls = "dim";
      }
      return `
      <button class="opt ${cls}" data-act="battle-pick" data-i="${i}" ${answered ? "disabled" : ""}>
        <span class="oi">${"ABCD"[i]}</span>
        <span class="grow">${o}</span>
      </button>`;
    }).join("");

    return `
    <div class="stack" data-theme="red">
      <div class="vs-strip">
        <div class="who"><div class="vs-ic">${ik(c.id,26)}</div><div class="tiny">${c.short}</div></div>
        <div class="vs-badge">VS</div>
        <div class="who"><div class="vs-ic" style="background:#F6B9AD">${ik("raksasa",26)}</div><div class="tiny">Keliru</div></div>
      </div>

      <div class="dialog">
        <span class="speaker">Pengikut Raksasa Keliru</span>
        <p>Pusingan ${G.qi + 1}/${c.battle.length}: Jawab cabaran ini kalau berani!</p>
      </div>

      <div class="qbox" data-theme="${c.theme}">
        <div class="qtext">${b.q}</div>
      </div>

      <div class="stack sm">${opts}</div>

      ${answered ? `
        <div class="feedback ${correct ? "ok" : "no"}">
          <span class="fh">${correct ? `${ik("pedang",16)} Serangan tepat!` : `${ik("lampu",16)} Hampir kena!`}</span>
          ${b.why}
        </div>` : ""}
    </div>`;
  }

  /* ---------------------------------------------------------- 8. BOSS INTRO */
  function scrBossIntro() {
    const beat = Quest.boss.intro[G.di];
    const last = G.di >= Quest.boss.intro.length - 1;
    setFooter(`<button class="btn red" data-act="boss-next">${last ? `LAWAN RAKSASA ${ik("pedang",16)}` : "Seterusnya"}</button>`);
    return `
    <div class="stack" data-theme="red">
      <div class="art-stage">${art(beat.who === "Kancil" ? "kancil" : "raksasa", 174)}</div>
      <div class="dialog">
        <span class="speaker">${beat.who}</span>
        <p>${beat.text}</p>
      </div>
    </div>`;
  }

  /* ---------------------------------------------------------- 9. BOSS ROUND */
  function scrBoss() {
    const rounds = Quest.boss.rounds;
    const r = rounds[G.qi];
    const answered = G.picked !== null;
    const correct = answered && G.picked === r.correct;
    const hpPct = Math.round((G.bossHp / rounds.length) * 100);

    setFooter(answered
      ? `<button class="btn ${correct ? "green" : "orange"}" data-act="boss-round-next">${G.qi < rounds.length - 1 ? `Serang Lagi ${ik("pedang",16)}` : `Tamat Pertarungan ${ik("panah",16)}`}</button>`
      : `<button class="btn ghost" disabled>Pilih jawapan yang betul</button>`);

    const opts = r.opts.map((o, i) => {
      let cls = "";
      if (answered) {
        if (i === r.correct) cls = "right";
        else if (i === G.picked) cls = "wrong";
        else cls = "dim";
      }
      return `
      <button class="opt ${cls}" data-act="boss-pick" data-i="${i}" ${answered ? "disabled" : ""}>
        <span class="oi">${"ABCD"[i]}</span>
        <span class="grow">${o}</span>
      </button>`;
    }).join("");

    return `
    <div class="stack" data-theme="red">
      <div class="between">
        <span class="pill">${ik("raksasa", 14)} Pusingan ${G.qi + 1}/${rounds.length}</span>
        <span class="pill gold"><em>${ik("pedang",14)}</em>${G.right} tepat</span>
      </div>

      <div>
        <div class="between tiny" style="margin-bottom:4px">
          <span>Kuasa Raksasa Keliru</span>
          <span>${r.tag}</span>
        </div>
        <div class="hp-track"><div class="hp-fill" style="width:${hpPct}%"></div></div>
      </div>

      <div class="art-stage" style="min-height:110px">${art("raksasa", 116)}</div>

      <div class="dialog">
        <span class="speaker">Raksasa Keliru</span>
        <p>“${r.taunt}”</p>
      </div>

      <div class="qbox" data-theme="purple"><div class="qtext">${r.q}</div></div>
      <div class="stack sm">${opts}</div>

      ${answered ? `
        <div class="feedback ${correct ? "ok" : "no"}">
          <span class="fh">${correct ? `${ik("pedang",16)} Kena! Raksasa terundur!` : `${ik("lampu",16)} Salah — jangan tertipu!`}</span>
          ${r.why}
        </div>` : ""}
    </div>`;
  }

  /* -------------------------------------------------------------- 10. MENANG */
  function scrWin() {
    setFooter(`<button class="btn green" data-act="map">${ik("peta",16)} Kembali ke Peta Misi</button>`);
    return `
    <div class="stack center" data-theme="lime">
      <div class="art-stage">${art("kristal", 156)}</div>
      <div>
        <div class="kicker">Misi Selesai</div>
        <h2 class="title-xl">Kota Bahasa Selamat!</h2>
      </div>
      ${Quest.boss.win.map((b) => `
        <div class="dialog">
          <span class="speaker">${b.who}</span>
          <p>${b.text}</p>
        </div>`).join("")}
      <div class="card solid" data-theme="purple" style="color:#fff">
        <div class="kicker" style="color:rgba(255,255,255,.82)">Pangkat Tertinggi</div>
        <div class="title-lg" style="display:flex;align-items:center;justify-content:center;gap:10px">${ik("mahkota",24)} Juara Bahasa Malaysia</div>
      </div>
      <div class="art-stage" style="min-height:140px">${art("kancil-happy", 142)}</div>
    </div>`;
  }

  /* --------------------------------------------------- 11. KUIZ PANTAS (MCQ) */
  function scrQuick() {
    setFooter("");
    const wrongCount = Save.wrongIds().length;
    const cards = Quest.chapters.map((c) => `
      <button class="topic-card" data-theme="${c.theme}" data-act="quick-pick-cat" data-cat="${c.id}"
              style="${G.qCat === c.id ? "box-shadow:0 0 0 3px var(--ink)" : ""}">
        <span class="tc-em">${ik(c.id, 20)}</span>
        <span class="tc-title">${c.short}</span>
        <span class="tc-sub">${c.drills.length} soalan MCQ</span>
      </button>`).join("");

    return `
    <div class="stack">
      <div>
        <div class="kicker">Mod Lembaran Kerja &amp; Peperiksaan</div>
        <h2 class="title-lg">Kuiz MCQ Pantas</h2>
        <p class="sub" style="margin-top:3px">Pilih topik dan bilangan soalan untuk berlatih terus tanpa cerita.</p>
      </div>

      <div class="topic-grid">
        ${cards}
        <button class="topic-card" data-theme="teal" data-act="quick-pick-cat" data-cat="all"
                style="${G.qCat === "all" ? "box-shadow:0 0 0 3px var(--ink)" : ""}">
          <span class="tc-em">${ik("dadu",20)}</span>
          <span class="tc-title">Campuran Semua</span>
          <span class="tc-sub">62 soalan rawak</span>
        </button>
      </div>

      ${wrongCount > 0 ? `
        <button class="btn orange" data-act="quick-start-wrong">
          ${ik("ulang",16)} Ulang Kaji Soalan Salah (${wrongCount} soalan)
        </button>` : ""}

      <div class="card flat" style="box-shadow:var(--pop-sm)">
        <div class="kicker" style="margin-bottom:8px">Bilangan Soalan</div>
        <div class="seg-row">
          ${[5, 10, 999].map((n) => `
            <button class="seg-btn ${G.qCount === n ? "on" : ""}" data-act="quick-count" data-n="${n}">
              ${n === 999 ? "Semua" : n + " Soalan"}
            </button>`).join("")}
        </div>
        <div class="between" style="margin-top:12px">
          <span style="font-size:13.5px;font-weight:700">Papar petunjuk soalan</span>
          <button class="btn sm ${G.qShowHint ? "green" : ""}" data-act="toggle-hint">
            ${G.qShowHint ? "Hidup" : "Mati"}
          </button>
        </div>
      </div>

      <button class="btn lg yellow" data-act="quick-start">${ik("main",16)} Mula Kuiz Sekarang</button>
    </div>`;
  }

  function scrQuickRun() {
    const d = G.qList[G.qi];
    const answered = G.picked !== null;
    const correct = answered && G.picked === d.correct;

    setFooter(answered
      ? `<button class="btn ${correct ? "green" : "orange"}" data-act="qrun-next">${G.qi < G.qList.length - 1 ? `Soalan Seterusnya ${ik("panah",16)}` : `Lihat Slip Markah ${ik("panah",16)}`}</button>`
      : `<button class="btn ghost" disabled>Pilih satu jawapan (A–D)</button>`);

    const opts = d.opts.map((o, i) => {
      let cls = "";
      if (answered) {
        if (i === d.correct) cls = "right";
        else if (i === G.picked) cls = "wrong";
        else cls = "dim";
      }
      return `
      <button class="opt ${cls}" data-act="qrun-pick" data-i="${i}" ${answered ? "disabled" : ""}>
        <span class="oi">${"ABCD"[i]}</span>
        <span class="grow">${o}</span>
      </button>`;
    }).join("");

    return `
    <div class="stack" data-theme="${d.theme || "teal"}">
      <div class="between">
        <button class="btn sm" data-act="go-quick">${ik("tutup",13)} Keluar</button>
        <span class="pill">${ik(d.catId, 14)} ${d.catName} · ${G.qi + 1}/${G.qList.length}</span>
      </div>
      <div class="pips" style="justify-content:center">${G.qList.map((_, i) =>
        `<i class="${G.marks[i] === true ? "on" : G.marks[i] === false ? "bad" : ""}"></i>`).join("")}</div>

      <div class="qbox"><div class="qtext">${d.q}</div></div>
      <div class="stack sm">${opts}</div>

      ${answered ? `
        <div class="feedback ${correct ? "ok" : "no"}">
          <span class="fh">${correct ? `${ik("semak",16)} Betul! (+5 syiling)` : `${ik("lampu",16)} Kurang tepat`}</span>
          ${d.why}
        </div>`
      : (G.qShowHint ? `<div class="card flat tiny" style="box-shadow:var(--pop-sm)"><b style="color:var(--ink)">Petunjuk:</b> ${d.hint}</div>` : "")}
    </div>`;
  }

  function scrQuickResult() {
    const total = G.qList.length;
    const score = G.right;
    const pct = total ? Math.round((score / total) * 100) : 0;
    const g = gradeFor(pct);
    const wrongOnes = G.qAnswers.filter((a) => a.picked !== a.correct);

    setFooter(`
      <div class="btn-row">
        <button class="btn" data-act="go-quick">Topik Lain</button>
        <button class="btn yellow" data-act="quick-retry">${ik("ulang",16)} Cuba Lagi</button>
      </div>`);

    return `
    <div class="stack center">
      <div class="art-stage" style="min-height:130px">${art(pct >= 70 ? "kancil-happy" : "kancil", 128)}</div>

      <div class="score-slip">
        <div class="kicker">Slip Markah Pelajar · ${esc(G.qTitle)}</div>
        <div class="score-big" style="margin-top:6px">${score} / ${total} Markah</div>
        <div class="sub" style="margin-top:4px">Ketepatan: <b>${pct}%</b> · Pelajar: <b>${esc(Save.studentName())}</b></div>
        <div class="grade-pill">${g.g}</div>
      </div>

      ${wrongOnes.length > 0 ? `
        <button class="btn orange" data-act="quick-retry-wrong">
          ${ik("sasar",16)} Ulang ${wrongOnes.length} Soalan Yang Salah Sahaja
        </button>` : ""}

      <div class="kicker" style="text-align:left;margin-top:4px">Semakan Jawapan</div>
      <div class="stack sm">
        ${G.qAnswers.map((a, idx) => {
          const ok = a.picked === a.correct;
          return `
          <div class="review-row ${ok ? "ok" : "bad"}">
            <div style="font-weight:700">${idx + 1}. ${a.q}</div>
            <div style="margin-top:4px">
              ${ok
                ? `<span style="color:var(--lime-d);font-weight:700">Jawapan kamu: ${a.opts[a.picked]}</span>`
                : `<span style="color:var(--red-d);font-weight:700">Kamu pilih: ${a.opts[a.picked]}</span> · <span style="color:var(--lime-d);font-weight:700">Betul: ${a.opts[a.correct]}</span>`}
            </div>
            <div class="tiny" style="margin-top:2px;color:var(--ink-2)">${a.why}</div>
          </div>`;
        }).join("")}
      </div>
    </div>`;
  }

  /* ------------------------------------------------------ 12. KAMUS & NOTA */
  function scrKamus() {
    setFooter("");
    const cats = [
      { id: "all", label: "Semua" },
      { id: "kata-ganda", label: `${ik("kata-ganda",14)} Kata Ganda` },
      { id: "sinonim", label: `${ik("sinonim",14)} Sinonim` },
      { id: "antonim", label: `${ik("antonim",14)} Antonim` },
      { id: "penjodoh", label: `${ik("penjodoh",14)} Penjodoh` },
      { id: "simpulan", label: `${ik("simpulan",14)} Simpulan` },
    ];
    const q = G.kQuery.trim().toLowerCase();
    const list = Quest.kamus.filter((item) => {
      if (G.kFilter !== "all" && item.cat !== G.kFilter) return false;
      if (!q) return true;
      return item.term.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q);
    });

    return `
    <div class="stack">
      <div>
        <div class="kicker">Rujukan Pantas Pelajar</div>
        <h2 class="title-lg">Nota &amp; Kamus Bahasa</h2>
      </div>

      <input class="search-box" id="kamus-search" type="search" value="${esc(G.kQuery)}"
             placeholder="Cari perkataan (cth: calar, sekaki, ulat buku)…" autocomplete="off">

      <div class="filter-bar">
        ${cats.map((c) => `
          <button class="filter-pill ${G.kFilter === c.id ? "on" : ""}" data-act="k-filter" data-id="${c.id}">
            ${c.label}
          </button>`).join("")}
      </div>

      <div class="tiny">Menunjukkan ${list.length} entri</div>

      <div class="stack sm">
        ${list.length ? list.map((item) => `
          <div class="kamus-item">
            <div class="between">
              <div class="term">${esc(item.term)}</div>
              <span class="chip-tile" style="padding:3px 9px;font-size:11.5px">${esc(item.sub)}</span>
            </div>
            <div class="sub" style="margin-top:4px;font-size:13.5px">${esc(item.desc)}</div>
          </div>`).join("")
        : `<div class="card center sub">Tiada entri ditemui untuk “${esc(G.kQuery)}”.</div>`}
      </div>
    </div>`;
  }

  /* --------------------------------------------------- 13. LENCANA & PROFIL */
  function scrBadges() {
    setFooter("");
    const heroBadges = Quest.chapters.map((c) => {
      const on = Save.isChapterDone(c.id);
      return `<div class="badge ${on ? "" : "off"}"><span class="be">${on ? ik(c.id, 20) : ik("kunci", 18)}</span><span class="bn">${c.short}</span></div>`;
    }).join("");

    const extra = [
      { on: Save.seenOpening(), em: "nota", n: "Misi Bermula" },
      { on: Save.totalStars() >= 8, em: "bintang", n: "8 Bintang" },
      { on: Save.totalStars() >= 15, em: "bintang", n: "Bintang Penuh" },
      { on: Save.bossDone(), em: "mahkota", n: "Juara BM" },
      { on: Save.crystals() >= 6, em: "permata", n: "Kristal Pulih" },
      { on: Save.coins() >= 150, em: "syiling", n: "150 Syiling" },
    ].map((b) => `<div class="badge ${b.on ? "" : "off"}"><span class="be">${b.on ? ik(b.em, 20) : ik("kunci", 18)}</span><span class="bn">${b.n}</span></div>`).join("");

    const hist = Save.quizHistory().slice(0, 5);
    const r = Save.rank();

    return `
    <div class="stack">
      <div class="between">
        <div>
          <div class="kicker">Rekod &amp; Pencapaian</div>
          <h2 class="title-lg">Profil Pelajar</h2>
        </div>
        <button class="btn sm" data-act="edit-name">${ik("pensil",13)} Nama</button>
      </div>

      <div class="card tint" data-theme="cyan">
        <div class="row">
          <div style="width:54px;height:54px;border-radius:18px;background:#fff;display:grid;place-items:center">${rankIk(r,26)}</div>
          <div class="grow">
            <div class="title">${esc(Save.studentName())}</div>
            <div class="tiny" style="color:var(--ink-2)">${esc(r.name)} · Rentetan ${Save.streak()} hari</div>
          </div>
        </div>
        <div class="between" style="margin-top:12px;padding-top:10px;border-top:1.5px dashed rgba(31,42,68,.2)">
          <div><div class="tiny">BINTANG</div><div class="title">${Save.totalStars()}/15</div></div>
          <div><div class="tiny">KETEPATAN</div><div class="title">${Save.accuracy()}%</div></div>
          <div><div class="tiny">SYILING</div><div class="title">${Save.coins()}</div></div>
        </div>
      </div>

      <div class="kicker">Hero Bahasa Ditemui</div>
      <div class="badge-grid">${heroBadges}</div>

      <div class="kicker">Lencana Pencapaian</div>
      <div class="badge-grid">${extra}</div>

      ${hist.length ? `
        <div class="kicker">Rekod Kuiz Terkini</div>
        <div class="stack sm">
          ${hist.map((h) => `
            <div class="card flat between" style="box-shadow:var(--pop-sm);padding:10px 13px">
              <div>
                <div style="font-weight:700;font-size:14px">${esc(h.title)}</div>
                <div class="tiny">${esc(h.date)}</div>
              </div>
              <span class="pill ${h.pct >= 70 ? "gold" : ""}">${h.score}/${h.total} (${h.pct}%)</span>
            </div>`).join("")}
        </div>` : ""}

      ${G.installPrompt ? `<button class="btn teal" data-act="install-pwa">${ik("muat",16)} Pasang Bahasa Quest</button>` : ""}
      <button class="btn sm ghost" data-act="reset" style="width:100%;color:var(--red-d)">${ik("ulang",15)} Set Semula Progres</button>
    </div>`;
  }

  /* ================================================================ RENDER */
  const SCREENS = {
    title: scrTitle, opening: scrOpening, map: scrMap, story: scrStory,
    hero: scrHero, machine: scrMachine, drill: scrDrill, battle: scrBattle,
    bossIntro: scrBossIntro, boss: scrBoss, win: scrWin,
    quick: scrQuick, quickRun: scrQuickRun, quickResult: scrQuickResult,
    kamus: scrKamus, badges: scrBadges,
  };

  function currentTheme() {
    if (G.scr === "boss" || G.scr === "bossIntro" || G.scr === "battle") return "red";
    if (G.scr === "opening") return "teal";
    if (G.scr === "win") return "lime";
    if (["story", "hero", "machine", "drill"].indexOf(G.scr) >= 0) return chapter().theme;
    return "teal";
  }

  function render(skipAnim) {
    const html = (SCREENS[G.scr] || scrTitle)();
    elScreen.innerHTML = skipAnim ? `<div class="screen" style="animation:none">${html}</div>` : `<div class="screen">${html}</div>`;
    elFooter.dataset.theme = currentTheme();
    renderHud();
    renderTabbar();
    renderSidePanel();
    if (G.overlay) elPhone.appendChild(G.overlay);
    const scroller = $(".scroll");
    if (scroller && G.scr !== "kamus") scroller.scrollTop = 0;

    // Bind input carian kamus tanpa hilang fokus
    const searchEl = $("#kamus-search");
    if (searchEl) {
      searchEl.addEventListener("input", (e) => {
        const pos = e.target.selectionStart;
        G.kQuery = e.target.value;
        render(true);
        const el2 = $("#kamus-search");
        if (el2) { el2.focus(); el2.setSelectionRange(pos, pos); }
      });
    }
  }

  function go(scr) {
    G.scr = scr;
    render();
  }

  /* --------------------------------------------------------------- OVERLAY */
  function showOverlay(em, title, msg, rewards, act, label) {
    const box = document.createElement("div");
    box.className = "overlay";
    box.innerHTML = `
      <div class="ov-card">
        <div class="ov-em">${em}</div>
        <h2 class="title-lg" style="margin-top:6px">${title}</h2>
        <p class="sub" style="margin-top:6px">${msg}</p>
        ${rewards && rewards.length ? `<div class="reward-row">${rewards.map((r) => `<span class="reward">${r}</span>`).join("")}</div>` : ""}
        <button class="btn green" style="margin-top:14px" data-act="${act}">${label}</button>
      </div>`;
    G.overlay = box;
    elPhone.appendChild(box);
  }

  function closeOverlay() {
    if (G.overlay) { G.overlay.remove(); G.overlay = null; }
  }

  /* ============================================================== TINDAKAN */
  function openChapter(i) {
    G.ci = i; G.di = 0; G.qi = 0; G.picked = null;
    G.right = 0; G.asked = 0; G.marks = [];
    G.machineIdx = 0; G.transformed = false;
    Snd.sfx("pop");
    go("story");
  }

  function finishCurrentChapter() {
    const c = chapter();
    const pct = G.asked ? Math.round((G.right / G.asked) * 100) : 100;
    const stars = Math.max(1, starsFor(pct));
    const bonus = stars * 15;
    Save.addCoins(bonus);
    const first = Save.finishChapter(c.id, { stars, pct });
    Snd.sfx("unlock");
    confetti(34);
    const rewards = [`${starStr(stars)}`, `+${bonus} ${ik("syiling",13)}`];
    if (first) rewards.push(`+1 ${ik("permata",13)} Kristal`);
    showOverlay(
      ik(c.id, 34),
      `${c.short} Selesai!`,
      `Kamu memperoleh <b>${pct}%</b> markah dalam bab ${c.name}.`,
      rewards,
      "ov-map",
      "Teruskan"
    );
  }

  function finishBossBattle() {
    const total = Quest.boss.rounds.length;
    const pct = Math.round((G.right / total) * 100);
    Save.addCoins(50);
    Save.finishBoss(pct);
    Snd.sfx("win");
    confetti(60);
    go("win");
  }

  function startQuickQuiz(items, title) {
    if (!items.length) {
      toast("Tiada soalan tersedia untuk pilihan ini.");
      return;
    }
    G.qList = items;
    G.qTitle = title;
    G.qi = 0;
    G.picked = null;
    G.right = 0;
    G.marks = [];
    G.qAnswers = [];
    Snd.sfx("pop");
    go("quickRun");
  }

  function buildQuickPool(cat) {
    const all = Quest.allDrillsWithMeta();
    if (cat === "all") return shuffle(all);
    if (cat === "wrong") {
      const ids = Save.wrongIds();
      return shuffle(all.filter((x) => ids.indexOf(x.uid) >= 0));
    }
    return shuffle(all.filter((x) => x.catId === cat));
  }

  const ACTIONS = {
    start() {
      Snd.kick();
      Snd.sfx("pop");
      if (Save.seenOpening()) { go("map"); return; }
      G.di = 0;
      go("opening");
    },
    "op-next"() {
      Snd.sfx("tap");
      if (G.di < Quest.opening.length - 1) { G.di++; render(); return; }
      Save.markOpeningSeen();
      go("map");
    },
    continue() {
      const next = Save.nextChapterIndex();
      if (next >= 0) { openChapter(next); return; }
      if (!Save.bossDone()) { ACTIONS["open-boss"](); return; }
      openChapter(0);
    },
    "open-chapter"(el) { openChapter(Number(el.dataset.i)); },
    locked() { Snd.sfx("wrong"); toast("Selesaikan bab sebelumnya untuk membuka kunci!"); },
    "locked-boss"() { Snd.sfx("wrong"); toast("Kumpul kesemua 5 Hero dahulu untuk lawan Raksasa!"); },

    "story-next"() {
      Snd.sfx("tap");
      const c = chapter();
      if (G.di < c.story.length - 1) { G.di++; render(); return; }
      go("hero");
    },
    "to-machine"() { Snd.sfx("pop"); G.transformed = false; go("machine"); },
    transform() {
      if (G.transformed) {
        G.machineIdx = (G.machineIdx + 1) % chapter().machine.length;
      } else {
        G.transformed = true;
      }
      Snd.sfx("coin");
      render();
    },
    "to-drill"() { Snd.sfx("pop"); G.qi = 0; G.picked = null; G.marks = []; go("drill"); },

    "drill-pick"(el) {
      if (G.picked !== null) return;
      const i = Number(el.dataset.i);
      const c = chapter();
      const d = storyDrills(c)[G.qi];
      G.picked = i;
      G.asked++;
      const ok = i === d.correct;
      G.marks[G.qi] = ok;
      const uid = c.id + ":" + G.qi;
      Save.recordAnswer(uid, ok);
      if (ok) {
        G.right++;
        Save.addCoins(5);
        Snd.sfx("ok");
      } else {
        Snd.sfx("wrong");
        elPhone.classList.add("shake");
        setTimeout(() => elPhone.classList.remove("shake"), 420);
      }
      render();
    },
    "drill-next"() {
      Snd.sfx("tap");
      const list = storyDrills(chapter());
      if (G.qi < list.length - 1) { G.qi++; G.picked = null; render(); return; }
      G.qi = 0; G.picked = null;
      go("battle");
    },

    "battle-pick"(el) {
      if (G.picked !== null) return;
      const i = Number(el.dataset.i);
      const b = chapter().battle[G.qi];
      G.picked = i;
      G.asked++;
      const ok = i === b.correct;
      Save.recordAnswer(null, ok);
      if (ok) {
        G.right++;
        Save.addCoins(10);
        Snd.sfx("hit");
      } else {
        Snd.sfx("wrong");
        elPhone.classList.add("shake");
        setTimeout(() => elPhone.classList.remove("shake"), 420);
      }
      render();
    },
    "battle-next"() {
      Snd.sfx("tap");
      if (G.qi < chapter().battle.length - 1) { G.qi++; G.picked = null; render(); return; }
      finishCurrentChapter();
    },

    "open-boss"() {
      Snd.sfx("boss");
      G.di = 0; G.qi = 0; G.picked = null; G.right = 0;
      G.bossHp = Quest.boss.rounds.length;
      go("bossIntro");
    },
    "boss-next"() {
      Snd.sfx("tap");
      if (G.di < Quest.boss.intro.length - 1) { G.di++; render(); return; }
      go("boss");
    },
    "boss-pick"(el) {
      if (G.picked !== null) return;
      const i = Number(el.dataset.i);
      const r = Quest.boss.rounds[G.qi];
      G.picked = i;
      const ok = i === r.correct;
      Save.recordAnswer(null, ok);
      if (ok) {
        G.right++;
        G.bossHp = Math.max(0, G.bossHp - 1);
        Save.addCoins(10);
        Snd.sfx("hit");
      } else {
        Snd.sfx("wrong");
        elPhone.classList.add("shake");
        setTimeout(() => elPhone.classList.remove("shake"), 420);
      }
      render();
    },
    "boss-round-next"() {
      Snd.sfx("tap");
      if (G.qi < Quest.boss.rounds.length - 1) { G.qi++; G.picked = null; render(); return; }
      finishBossBattle();
    },

    /* Kuiz Pantas MCQ */
    "go-quick"() { Snd.kick(); Snd.sfx("pop"); go("quick"); },
    "quick-pick-cat"(el) { Snd.sfx("tap"); G.qCat = el.dataset.cat; render(); },
    "quick-count"(el) { Snd.sfx("tap"); G.qCount = Number(el.dataset.n); render(); },
    "toggle-hint"() { Snd.sfx("tap"); G.qShowHint = !G.qShowHint; render(); },
    "quick-start"() {
      Snd.kick();
      const pool = buildQuickPool(G.qCat);
      const chosen = G.qCount === 999 ? pool : pool.slice(0, G.qCount);
      const chap = Quest.chapters.find((c) => c.id === G.qCat);
      const title = G.qCat === "all" ? "Campuran Semua Topik" : (chap ? chap.short : "Kuiz MCQ");
      startQuickQuiz(chosen, title);
    },
    "quick-start-wrong"() {
      Snd.kick();
      const pool = buildQuickPool("wrong");
      startQuickQuiz(pool, "Ulang Kaji Soalan Salah");
    },
    "qrun-pick"(el) {
      if (G.picked !== null) return;
      const i = Number(el.dataset.i);
      const d = G.qList[G.qi];
      G.picked = i;
      const ok = i === d.correct;
      G.marks[G.qi] = ok;
      Save.recordAnswer(d.uid, ok);
      G.qAnswers.push({ q: d.q, opts: d.opts, correct: d.correct, picked: i, why: d.why, d });
      if (ok) {
        G.right++;
        Save.addCoins(5);
        Snd.sfx("ok");
      } else {
        Snd.sfx("wrong");
        elPhone.classList.add("shake");
        setTimeout(() => elPhone.classList.remove("shake"), 420);
      }
      render();
    },
    "qrun-next"() {
      Snd.sfx("tap");
      if (G.qi < G.qList.length - 1) { G.qi++; G.picked = null; render(); return; }
      const total = G.qList.length;
      const pct = total ? Math.round((G.right / total) * 100) : 0;
      Save.recordQuickQuiz(G.qTitle, G.right, total);
      if (pct >= 70) { Snd.sfx("win"); confetti(40); }
      else { Snd.sfx("pop"); }
      go("quickResult");
    },
    "quick-retry"() {
      const pool = shuffle(G.qList);
      startQuickQuiz(pool, G.qTitle);
    },
    "quick-retry-wrong"() {
      const wrongItems = G.qAnswers.filter((a) => a.picked !== a.correct).map((a) => a.d);
      startQuickQuiz(shuffle(wrongItems), "Ulang Soalan Salah");
    },

    /* Kamus & Navigasi */
    "k-filter"(el) { Snd.sfx("tap"); G.kFilter = el.dataset.id; render(); },
    tab(el) { Snd.sfx("tap"); go(el.dataset.tab); },
    "side-go"(el) { Snd.kick(); Snd.sfx("tap"); go(el.dataset.scr); },
    map() { Snd.sfx("tap"); go("map"); },
    "go-badges"() { Snd.sfx("tap"); go("badges"); },
    "ov-map"() { closeOverlay(); Snd.sfx("tap"); go("map"); },
    sound() {
      const on = !Save.soundOn();
      Save.setSound(on);
      Snd.setEnabled(on);
      if (on) Snd.sfx("tap");
      renderHud();
    },
    "edit-name"() {
      const baru = window.prompt("Masukkan nama pelajar:", Save.studentName());
      if (baru !== null) {
        Save.setStudentName(baru);
        toast("Nama dikemaskini!");
        render();
      }
    },
    reset() {
      if (window.confirm("Set semula semua bintang, kristal dan rekod misi?")) {
        Save.reset();
        Snd.sfx("tap");
        toast("Progres telah diset semula.");
        go("title");
      }
    },
    "install-pwa"() {
      if (!G.installPrompt) return;
      G.installPrompt.prompt();
      G.installPrompt.userChoice.then(() => {
        G.installPrompt = null;
        render();
      });
    },
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const fn = ACTIONS[btn.dataset.act];
    if (fn) fn(btn);
  });

  /* Sokongan papan kekunci untuk kuiz MCQ (kekunci 1–4 / A–D & Enter) */
  document.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const isMcq = ["drill", "battle", "boss", "quickRun"].indexOf(G.scr) >= 0;
    if (!isMcq) return;

    const mapKey = { "1": 0, "a": 0, "A": 0, "2": 1, "b": 1, "B": 1, "3": 2, "c": 2, "C": 2, "4": 3, "d": 3, "D": 3 };
    if (G.picked === null && e.key in mapKey) {
      const idx = mapKey[e.key];
      const act = G.scr === "drill" ? "drill-pick" : G.scr === "battle" ? "battle-pick" : G.scr === "boss" ? "boss-pick" : "qrun-pick";
      const btn = elScreen.querySelector(`[data-act="${act}"][data-i="${idx}"]`);
      if (btn) btn.click();
    } else if (G.picked !== null && (e.key === "Enter" || e.key === " ")) {
      const nextBtn = elFooter.querySelector("[data-act]");
      if (nextBtn && !nextBtn.disabled) {
        e.preventDefault();
        nextBtn.click();
      }
    }
  });

  /* PWA: tangkap butang pasang & daftar Service Worker */
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    G.installPrompt = e;
    render();
  });

  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  Snd.setEnabled(Save.soundOn());
  render();
})();
