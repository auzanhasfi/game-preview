/* ==========================================================================
   TAJWID QUEST — enjin permainan (skrin, cerita, latihan, pertarungan)
   ========================================================================== */

(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const elScreen = $("#screen");
  const elHud = $("#hud");
  const elFooter = $("#footer");
  const elPhone = $("#phone");
  const elToast = $("#toast");

  /* ------------------------------------------------------------- KEADAAN */
  const G = {
    scr: "title",
    ci: 0,              // indeks bab semasa
    di: 0,              // indeks dialog
    qi: 0,              // indeks soalan (latihan / battle / boss)
    picked: null,       // pilihan semasa (null = belum jawab)
    right: 0,           // jawapan betul terkumpul dalam bab
    asked: 0,           // jumlah soalan dijawab dalam bab
    marks: [],          // rekod betul/salah untuk pips
    transformed: false, // mesin Iqlab
    bossHp: 0,
    overlay: null,
  };

  const chapter = () => Quest.chapters[G.ci];

  /* -------------------------------------------------------------- UTILITI */
  function art(key, w) {
    if (key === "mimi") return Art.mimi("idle", w);
    if (key === "mimi-happy") return Art.mimi("happy", w);
    if (key === "mimi-wow") return Art.mimi("wow", w);
    if (key === "mimi-sad") return Art.mimi("idle", w);
    if (key === "kristal") return Art.kristal(w, false);
    if (key === "kristal-broken") return Art.kristal(w, true);
    return Art.hero(key, w);
  }

  /* Teks Arab yang disisipkan dalam ayat Melayu perlu dibalut <bdi> supaya
     urutan huruf & tanda kurungan tidak terbalik. Kita imbas nod teks selepas
     render supaya semua skrin terlindung tanpa perlu tanda manual. */
  const ARABIC_RUN = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿](?:[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿\s]*[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿])?/g;

  function fixBidi(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!ARABIC_RUN.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        ARABIC_RUN.lastIndex = 0;
        /* elemen yang memang sudah RTL tidak perlu dibalut */
        if (node.parentElement && node.parentElement.closest(".ar, .letter-tile, .slot, .ar-opt")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const targets = [];
    let n;
    while ((n = walker.nextNode())) targets.push(n);

    targets.forEach((node) => {
      const frag = document.createDocumentFragment();
      let last = 0;
      const text = node.nodeValue;
      ARABIC_RUN.lastIndex = 0;
      let m;
      while ((m = ARABIC_RUN.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const bdi = document.createElement("bdi");
        bdi.dir = "rtl";
        bdi.style.whiteSpace = "nowrap";
        bdi.textContent = m[0];
        frag.appendChild(bdi);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  function toast(msg) {
    elToast.textContent = msg;
    elToast.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => elToast.classList.remove("on"), 2400);
  }

  function confetti(n) {
    const colors = ["#FFD54A", "#7BC96F", "#FF5B9E", "#3FC1E0", "#7B54D3", "#F4913C"];
    const box = document.createElement("div");
    box.className = "confetti";
    let html = "";
    for (let i = 0; i < (n || 34); i++) {
      const left = Math.random() * 100;
      const dur = 1.5 + Math.random() * 1.4;
      const delay = Math.random() * 0.5;
      const c = colors[(Math.random() * colors.length) | 0];
      html += `<i style="left:${left}%;background:${c};animation-duration:${dur}s;animation-delay:${delay}s"></i>`;
    }
    box.innerHTML = html;
    elPhone.appendChild(box);
    setTimeout(() => box.remove(), 3400);
  }

  function starsFor(pct) {
    if (pct >= 90) return 3;
    if (pct >= 70) return 2;
    if (pct >= 40) return 1;
    return 0;
  }
  const starStr = (n) => "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n);

  /* ------------------------------------------------------------------ HUD */
  function renderHud() {
    if (G.scr === "title") { elHud.hidden = true; return; }
    elHud.hidden = false;
    const r = Save.rank();
    elHud.innerHTML = `
      <div class="hud-left">
        <div class="rankchip" title="${r.name}"><span class="rk-em">${r.emoji}</span><b>${r.short || r.name}</b></div>
      </div>
      <span class="pill gold"><em>🪙</em>${Save.coins()}</span>
      <span class="pill cyan"><em>💎</em>${Save.crystals()}/6</span>
      <button class="iconbtn ${Save.soundOn() ? "" : "off"}" data-act="sound" aria-label="Bunyi">${Save.soundOn() ? "🔊" : "🔇"}</button>`;
  }

  /* --------------------------------------------------------------- FOOTER */
  function setFooter(html) {
    if (!html) { elFooter.hidden = true; elFooter.innerHTML = ""; return; }
    elFooter.hidden = false;
    elFooter.innerHTML = html;
  }

  /* ================================================================ SKRIN */

  /* ---------------------------------------------------------- 1. TAJUK */
  function scrTitle() {
    setFooter("");
    return `
    <div class="stack center" style="padding-top:6px">
      <div>
        <div class="kicker">Legenda 5 Adik-Beradik</div>
        <h1 class="logo-text">Tajwid<span class="l2">Quest</span></h1>
      </div>
      <div class="art-stage" style="min-height:190px">${art("mimi", 168)}</div>
      <div class="dialog no-tail">
        <p><b>“Kenal Huruf. Kenal Hero. Kuasai Tajwid.”</b></p>
        <p class="sub" style="margin-top:6px">Bantu Mimi cari 5 hero Nun Sakinah dan selamatkan Kerajaan Tilawah!</p>
      </div>
      <button class="btn lg yellow" data-act="start">▶️ Mula Misi</button>
      ${Save.doneCount() > 0 || Save.seenOpening() ? `<button class="btn sm ghost" data-act="reset" style="width:100%">🔁 Mula semula dari awal</button>` : ""}
    </div>`;
  }

  /* ------------------------------------------------------- 2. PEMBUKAAN */
  function scrOpening() {
    const beat = Quest.opening[G.di];
    const last = G.di >= Quest.opening.length - 1;
    setFooter(`<button class="btn teal" data-act="op-next">${last ? "Misi Bermula! 🚀" : "Seterusnya ▸"}</button>`);
    return `
    <div class="stack" data-theme="teal">
      <div class="art-stage">${art(beat.art, 180)}</div>
      <div class="dialog">
        ${beat.who ? `<span class="speaker">${beat.who}</span>` : ""}
        <p>${beat.text}</p>
      </div>
      <div class="tiny center">${G.di + 1} / ${Quest.opening.length}</div>
    </div>`;
  }

  /* ------------------------------------------------------------ 3. PETA */
  function scrMap() {
    setFooter(`<button class="btn green" data-act="continue">▶️ Teruskan Misi</button>`);
    const nodes = Quest.chapters.map((c, i) => {
      const unlocked = Save.isChapterUnlocked(i);
      const st = Save.chapterState(c.id);
      return `
      <div class="map-node ${unlocked ? "" : "is-locked"}" data-theme="${c.theme}">
        <button class="node-btn ${unlocked ? "" : "locked"} ${st.done ? "done" : ""}"
                data-act="${unlocked ? "open-chapter" : "locked"}" data-i="${i}">
          ${unlocked ? c.emoji : "🔒"}
        </button>
        <div class="node-info">
          <div class="title">${c.short}</div>
          <div class="tiny">${c.rule} · ${c.lettersLabel}</div>
          ${st.done ? `<div class="node-stars">${starStr(st.stars)}</div>` : ""}
        </div>
      </div>`;
    }).join("");

    const bossUnlocked = Save.isBossUnlocked();
    const bossNode = `
      <div class="map-node ${bossUnlocked ? "" : "is-locked"}" data-theme="red">
        <button class="node-btn ${bossUnlocked ? "" : "locked"} ${Save.bossDone() ? "done" : ""}"
                data-act="${bossUnlocked ? "open-boss" : "locked-boss"}">
          ${bossUnlocked ? "👹" : "🔒"}
        </button>
        <div class="node-info">
          <div class="title">Syaitan Keliru</div>
          <div class="tiny">Pertarungan akhir · semua hukum</div>
          ${Save.bossDone() ? `<div class="node-stars">${starStr(starsFor(Save.bossBest()))}</div>` : ""}
        </div>
      </div>`;

    return `
    <div class="stack">
      <div class="between">
        <div>
          <div class="kicker">Peta Misi</div>
          <h2 class="title-lg">Kerajaan Tilawah</h2>
        </div>
        <button class="btn sm purple" data-act="badges">🏅 Lencana</button>
      </div>
      <div class="map-list">${nodes}${bossNode}</div>
    </div>`;
  }

  /* ------------------------------------------------ 4. CERITA BAB (hero) */
  function scrStory() {
    const c = chapter();
    const beat = c.story[G.di];
    const last = G.di >= c.story.length - 1;
    setFooter(`<button class="btn theme" data-act="story-next">${last ? "Kenali Hero ▸" : "Seterusnya ▸"}</button>`);
    const speakerArt = beat.who === "Mimi" ? "mimi" : c.art;
    return `
    <div class="stack" data-theme="${c.theme}">
      <div class="art-stage">${art(speakerArt, 176)}</div>
      <div class="dialog">
        <span class="speaker">${beat.who}</span>
        <p>${beat.text}</p>
      </div>
      <div class="tiny center">${G.di + 1} / ${c.story.length}</div>
    </div>`;
  }

  /* ------------------------------------------------------ 5. KENALI HERO */
  function scrHero() {
    const c = chapter();
    const nextAct = c.transform ? "to-machine" : "to-drill";
    setFooter(`<button class="btn theme" data-act="${nextAct}">${c.transform ? "Cuba Kuasa 🔄" : "Mula Latihan ▸"}</button>`);
    const soundBtn = (c.id === "ghunna" || c.id === "ikhfa")
      ? `<button class="btn sm yellow" data-act="hear">🔈 Dengar dengung</button>` : "";
    return `
    <div class="stack" data-theme="${c.theme}">
      <div class="hero-banner">
        <div>${art(c.art, 168)}</div>
        <div class="hero-name">${c.emoji} ${c.name}</div>
        <div class="hero-rule">${c.rule}</div>
      </div>

      <div class="power-badge">
        <span class="pe">${c.powerEmoji}</span>
        <div class="grow">
          <div class="tiny">KUASA</div>
          <div class="title" style="font-size:17px">${c.power}</div>
        </div>
      </div>

      <div class="card tint">
        <div class="kicker">${c.lettersLabel}</div>
        <div class="letter-grid" style="margin-top:9px">
          ${c.letters.map((l) => `<span class="letter-tile hot">${l}</span>`).join("")}
        </div>
      </div>

      <div class="card flat" style="box-shadow:var(--pop-sm)">
        <div class="kicker">Cara baca</div>
        <p class="sub" style="margin-top:4px;color:var(--ink)">${c.how}</p>
        <p class="tiny" style="margin-top:8px">Perwatakan: ${c.personality}</p>
      </div>

      <div class="example-card">
        <div class="kicker">Contoh</div>
        <div class="ar ar-xl">${c.example.arabic}</div>
        <div class="sub"><b>${c.example.latin}</b></div>
        <div class="tiny">${c.example.note}</div>
      </div>

      ${c.moreExamples.map((e) => `
        <div class="card flat between" style="box-shadow:var(--pop-sm);padding:12px 14px">
          <div class="ar ar-lg">${e.arabic}</div>
          <div style="text-align:right">
            <div class="sub" style="font-size:14px"><b>${e.latin}</b></div>
            <div class="tiny">${e.note}</div>
          </div>
        </div>`).join("")}

      ${soundBtn ? `<div class="center">${soundBtn}</div>` : ""}
    </div>`;
  }

  /* --------------------------------------------- 5b. MESIN IQLAB (khas) */
  function scrMachine() {
    const c = chapter();
    setFooter(G.transformed
      ? `<button class="btn theme" data-act="to-drill">Mula Latihan ▸</button>`
      : `<button class="btn ghost" disabled>Tekan butang 🔄 dahulu</button>`);
    return `
    <div class="stack center" data-theme="${c.theme}">
      <div>
        <div class="kicker">Kuasa Ejen Iqlab</div>
        <h2 class="title-lg">Mesin Perubahan</h2>
      </div>
      <div class="dialog no-tail">
        <span class="speaker">Ejen Iqlab</span>
        <p>${G.transformed
          ? "Hebat! Kamu sudah menguasai <b>Kuasa Iqlab</b>! ✨ Setiap kali Nun Sakinah bertemu <b>ب</b>, tukar bunyinya jadi <b>Mim</b>."
          : "Tekan butang perubahan… dan lihat apa jadi pada huruf <b>ن</b>!"}</p>
      </div>
      <div class="machine">
        <div class="slot">ن</div>
        <button class="mbtn ${G.transformed ? "" : "pulse"}" data-act="transform">🔄</button>
        <div class="slot ${G.transformed ? "out" : "empty"}">${G.transformed ? "م" : "?"}</div>
      </div>
      <div class="example-card">
        <div class="ar ar-xl">مِنْ بَعْدِ</div>
        <div class="sub"><b>${G.transformed ? "mim ba'di" : "min ba'di ❓"}</b></div>
        <div class="tiny">Nun Sakinah bertemu ب</div>
      </div>
    </div>`;
  }

  /* -------------------------------------------------------- 6. LATIHAN */
  function scrDrill() {
    const c = chapter();
    const d = c.drills[G.qi];
    const answered = G.picked !== null;
    const correct = answered && G.picked === d.correct;

    setFooter(answered
      ? `<button class="btn ${correct ? "green" : "orange"}" data-act="drill-next">${G.qi < c.drills.length - 1 ? "Soalan Seterusnya ▸" : "Lawan Syaitan! ⚔️"}</button>`
      : `<button class="btn ghost" disabled>Pilih satu jawapan</button>`);

    const opts = d.opts.map((o, i) => {
      let cls = "";
      if (answered) {
        if (i === d.correct) cls = "right";
        else if (i === G.picked) cls = "wrong";
        else cls = "dim";
      }
      return `
      <button class="opt ${d.arabic ? "ar-opt" : ""} ${cls}" data-act="drill-pick" data-i="${i}" ${answered ? "disabled" : ""}>
        <span class="oi">${"ABCD"[i]}</span>
        <span class="otext grow">${o}</span>
      </button>`;
    }).join("");

    return `
    <div class="stack" data-theme="${c.theme}">
      <div class="between">
        <span class="pill">${c.emoji} Latihan</span>
        <div class="pips">${c.drills.map((_, i) =>
          `<i class="${G.marks[i] === true ? "on" : G.marks[i] === false ? "bad" : ""}"></i>`).join("")}</div>
      </div>

      <div class="qbox"><div class="qtext">${d.q}</div></div>
      <div class="stack sm">${opts}</div>

      ${answered ? `
        <div class="feedback ${correct ? "ok" : "no"}">
          <span class="fh">${correct ? "✨ Hebat! Betul!" : "💡 Cuba ingat semula"}</span>
          ${d.why}
        </div>`
      : `<div class="card flat tiny" style="box-shadow:var(--pop-sm)">💡 ${d.hint}</div>`}
    </div>`;
  }

  /* --------------------------------------------------- 7. BATTLE (bab) */
  function scrBattle() {
    const c = chapter();
    const b = c.battle[G.qi];
    const answered = G.picked !== null;
    const correct = answered && G.picked === c.id;

    setFooter(answered
      ? `<button class="btn ${correct ? "green" : "orange"}" data-act="battle-next">${G.qi < c.battle.length - 1 ? "Serang Lagi! ⚔️" : "Tamat Pertarungan ▸"}</button>`
      : `<button class="btn ghost" disabled>Pilih hero yang betul</button>`);

    const picks = Quest.heroPickList.map((h) => {
      let cls = "";
      if (answered) {
        if (h.id === c.id) cls = "right";
        else cls = "wrong";
      }
      return `
      <button class="pick-btn ${cls}" data-theme="${h.theme}" data-act="battle-pick" data-id="${h.id}" ${answered ? "disabled" : ""}>
        <span class="pe">${h.emoji}</span><span class="pn">${h.short}</span>
      </button>`;
    }).join("");

    return `
    <div class="stack" data-theme="red">
      <div class="vs-strip">
        <div class="who"><div style="font-size:34px">${c.emoji}</div><div class="tiny">${c.short}</div></div>
        <div class="vs-badge">VS</div>
        <div class="who"><div style="font-size:34px">👹</div><div class="tiny">Syaitan</div></div>
      </div>

      <div class="dialog">
        <span class="speaker">Syaitan Keliru</span>
        <p>Bacaan ini… mesti hukum yang <b>salah</b>! Cuba kamu pilih hero yang betul — kalau berani!</p>
      </div>

      <div class="qbox" data-theme="${c.theme}">
        <div class="ar ar-xl" style="color:#fff">${b.arabic}</div>
        <div class="sub" style="color:#fff;opacity:.92"><b>${b.latin}</b></div>
      </div>

      <div class="hero-pick wide">${picks}</div>

      ${answered ? `
        <div class="feedback ${correct ? "ok" : "no"}">
          <span class="fh">${correct ? "⚔️ Serangan tepat!" : "😵 Syaitan berjaya mengelirukan!"}</span>
          ${b.why}
        </div>` : ""}
    </div>`;
  }

  /* ------------------------------------------------------ 8. BOSS INTRO */
  function scrBossIntro() {
    const beat = Quest.boss.intro[G.di];
    const last = G.di >= Quest.boss.intro.length - 1;
    setFooter(`<button class="btn red" data-act="boss-next">${last ? "LAWAN! ⚔️" : "Seterusnya ▸"}</button>`);
    return `
    <div class="stack" data-theme="red">
      <div class="art-stage">${art(beat.who === "Mimi" ? "mimi" : "syaitan", 180)}</div>
      <div class="dialog">
        <span class="speaker">${beat.who}</span>
        <p>${beat.text}</p>
      </div>
    </div>`;
  }

  /* ------------------------------------------------------ 9. BOSS ROUND */
  function scrBoss() {
    const rounds = Quest.boss.rounds;
    const r = rounds[G.qi];
    const answered = G.picked !== null;
    const correct = answered && G.picked === r.answer;
    const hpPct = Math.round((G.bossHp / rounds.length) * 100);

    setFooter(answered
      ? `<button class="btn ${correct ? "green" : "orange"}" data-act="boss-round-next">${G.qi < rounds.length - 1 ? "Serang Lagi! ⚔️" : "Tamat! ▸"}</button>`
      : `<button class="btn ghost" disabled>Pilih hero yang betul</button>`);

    const picks = Quest.heroPickList.map((h) => {
      let cls = "";
      if (answered) cls = h.id === r.answer ? "right" : "wrong";
      return `
      <button class="pick-btn ${cls}" data-theme="${h.theme}" data-act="boss-pick" data-id="${h.id}" ${answered ? "disabled" : ""}>
        <span class="pe">${h.emoji}</span><span class="pn">${h.short}</span>
      </button>`;
    }).join("");

    return `
    <div class="stack" data-theme="red">
      <div class="between">
        <span class="pill">👹 Pusingan ${G.qi + 1}/${rounds.length}</span>
        <span class="pill gold"><em>⚔️</em>${G.right}</span>
      </div>

      <div>
        <div class="tiny" style="margin-bottom:4px">Kuasa Syaitan Keliru</div>
        <div class="hp-track"><div class="hp-fill" style="width:${hpPct}%"></div></div>
      </div>

      <div class="art-stage" style="min-height:118px">${Art.syaitan(126)}</div>

      <div class="dialog">
        <span class="speaker">Syaitan Keliru</span>
        <p>“${r.taunt}” 😈</p>
      </div>

      <div class="qbox" data-theme="purple">
        <div class="ar ar-xl" style="color:#fff">${r.arabic}</div>
        <div class="sub" style="color:#fff;opacity:.92"><b>${r.latin}</b></div>
      </div>

      <div class="hero-pick wide">${picks}</div>

      ${answered ? `
        <div class="feedback ${correct ? "ok" : "no"}">
          <span class="fh">${correct ? "💥 Kena! Syaitan terundur!" : "😵 Salah — jangan tertipu!"}</span>
          ${r.why}
        </div>` : ""}
    </div>`;
  }

  /* --------------------------------------------------------- 10. MENANG */
  function scrWin() {
    setFooter(`<button class="btn green" data-act="map">🗺️ Kembali ke Peta</button>`);
    return `
    <div class="stack center" data-theme="lime">
      <div class="art-stage">${art("kristal", 160)}</div>
      <div>
        <div class="kicker">Misi Selesai</div>
        <h2 class="title-xl">Kerajaan Tilawah Selamat! 🎉</h2>
      </div>
      ${Quest.boss.win.map((b) => `
        <div class="dialog">
          <span class="speaker">${b.who}</span>
          <p>${b.text}</p>
        </div>`).join("")}
      <div class="card solid" data-theme="purple" style="color:#fff">
        <div class="kicker" style="color:rgba(255,255,255,.8)">Pangkat Akhir</div>
        <div class="title-lg">👑 Master Nun Sakinah</div>
      </div>
      <div class="art-stage" style="min-height:150px">${art("mimi-happy", 150)}</div>
    </div>`;
  }

  /* -------------------------------------------------------- 11. LENCANA */
  function scrBadges() {
    setFooter(`<button class="btn teal" data-act="map">🗺️ Kembali ke Peta</button>`);
    const heroBadges = Quest.chapters.map((c) => {
      const on = Save.isChapterDone(c.id);
      return `<div class="badge ${on ? "" : "off"}"><span class="be">${on ? c.emoji : "🔒"}</span><span class="bn">${c.short}</span></div>`;
    }).join("");
    const extra = [
      { on: Save.seenOpening(), em: "📜", n: "Kisah Bermula" },
      { on: Save.totalStars() >= 9, em: "⭐", n: "9 Bintang" },
      { on: Save.totalStars() >= 15, em: "🌟", n: "Bintang Penuh" },
      { on: Save.bossDone(), em: "👑", n: "Master Nun" },
      { on: Save.crystals() >= 5, em: "💎", n: "Kristal Pulih" },
      { on: Save.coins() >= 200, em: "🪙", n: "200 Syiling" },
    ].map((b) => `<div class="badge ${b.on ? "" : "off"}"><span class="be">${b.on ? b.em : "🔒"}</span><span class="bn">${b.n}</span></div>`).join("");

    return `
    <div class="stack">
      <div>
        <div class="kicker">Koleksi</div>
        <h2 class="title-lg">🏅 Peti Lencana</h2>
      </div>
      <div class="card tint" data-theme="cyan">
        <div class="between">
          <div><div class="tiny">BINTANG</div><div class="title">${Save.totalStars()} / 15</div></div>
          <div><div class="tiny">KRISTAL</div><div class="title">${Save.crystals()} / 6</div></div>
          <div><div class="tiny">SYILING</div><div class="title">${Save.coins()}</div></div>
        </div>
      </div>
      <div class="kicker">Hero Dijumpai</div>
      <div class="badge-grid">${heroBadges}</div>
      <div class="kicker">Pencapaian</div>
      <div class="badge-grid">${extra}</div>
    </div>`;
  }

  /* ============================================================== RENDER */
  const SCREENS = {
    title: scrTitle, opening: scrOpening, map: scrMap, story: scrStory,
    hero: scrHero, machine: scrMachine, drill: scrDrill, battle: scrBattle,
    bossIntro: scrBossIntro, boss: scrBoss, win: scrWin, badges: scrBadges,
  };

  /* Tema semasa supaya butang footer sepadan dengan warna hero di skrin. */
  function currentTheme() {
    if (G.scr === "boss" || G.scr === "bossIntro" || G.scr === "battle") return "red";
    if (G.scr === "opening") return "teal";
    if (G.scr === "win") return "lime";
    if (["story", "hero", "machine", "drill"].indexOf(G.scr) >= 0) return chapter().theme;
    return "teal";
  }

  function render() {
    elScreen.innerHTML = (SCREENS[G.scr] || scrTitle)();
    elFooter.dataset.theme = currentTheme();
    fixBidi(elScreen);
    fixBidi(elFooter);
    renderHud();
    if (G.overlay) elPhone.appendChild(G.overlay);
    $(".scroll").scrollTop = 0;
  }

  function go(scr) {
    G.scr = scr;
    render();
  }

  /* ------------------------------------------------------------- OVERLAY */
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

  /* ------------------------------------------------ ALIRAN / PENGENDALI */
  function startChapter(i) {
    G.ci = i; G.di = 0; G.qi = 0; G.picked = null;
    G.right = 0; G.asked = 0; G.marks = []; G.transformed = false;
    go("story");
  }

  function finishChapter() {
    const c = chapter();
    const pct = G.asked ? Math.round((G.right / G.asked) * 100) : 0;
    const stars = starsFor(pct);
    const coins = G.right * 10 + stars * 15;
    const firstTime = Save.finishChapter(c.id, { stars, pct });
    Save.addCoins(coins);
    renderHud();
    Snd.sfx("unlock");
    confetti(40);
    const rewards = [`⭐ ${starStr(stars)}`, `🪙 +${coins}`];
    if (firstTime) rewards.push("💎 +1 Kristal");
    showOverlay(
      c.emoji,
      `${c.short} Menyertai Kamu!`,
      `Ketepatan <b>${pct}%</b> — ${G.right}/${G.asked} betul. Kuasa <b>${c.power}</b> kini milik kamu!`,
      rewards, "ov-map", "🗺️ Kembali ke Peta"
    );
  }

  function finishBoss() {
    const total = Quest.boss.rounds.length;
    const pct = Math.round((G.right / total) * 100);
    const coins = G.right * 20;
    Save.finishBoss(pct);
    Save.addCoins(coins);
    renderHud();
    Snd.sfx("win");
    confetti(70);
    showOverlay("👑", "Kristal Tajwid Pulih!",
      `Kamu kalahkan Syaitan Keliru dengan <b>${G.right}/${total}</b> serangan tepat!`,
      [`🪙 +${coins}`, "💎 Kristal 6/6", "👑 Master Nun Sakinah"], "ov-win", "🎉 Tamat Misi");
  }

  /* ------------------------------------------------------------ TINDAKAN */
  const ACTIONS = {
    /* --- tajuk / pembukaan --- */
    start() {
      Snd.kick(); Snd.sfx("pop");
      if (Save.seenOpening()) { go("map"); return; }
      G.di = 0; go("opening");
    },
    reset() {
      if (!confirm("Padam semua progres dan mula semula dari awal?")) return;
      Save.reset(); Snd.sfx("pop"); go("title");
    },
    "op-next"() {
      Snd.sfx("tap");
      if (G.di < Quest.opening.length - 1) { G.di++; render(); return; }
      Save.markOpeningSeen();
      Snd.sfx("unlock");
      go("map");
    },

    /* --- peta --- */
    "open-chapter"(el) {
      Snd.sfx("pop");
      startChapter(Number(el.dataset.i));
    },
    locked() { Snd.sfx("wrong"); toast("Selesaikan hero sebelum ini dahulu!"); },
    "locked-boss"() { Snd.sfx("wrong"); toast("Kumpulkan kelima-lima hero dahulu!"); },
    "open-boss"() {
      Snd.sfx("boss");
      G.di = 0; G.qi = 0; G.picked = null; G.right = 0;
      G.bossHp = Quest.boss.rounds.length;
      go("bossIntro");
    },
    continue() {
      Snd.sfx("pop");
      const i = Save.nextChapterIndex();
      if (i >= 0) { startChapter(i); return; }
      if (!Save.bossDone()) { ACTIONS["open-boss"](); return; }
      go("badges");
    },
    badges() { Snd.sfx("tap"); go("badges"); },
    map() { closeOverlay(); Snd.sfx("tap"); go("map"); },

    /* --- cerita bab --- */
    "story-next"() {
      Snd.sfx("tap");
      const c = chapter();
      if (G.di < c.story.length - 1) { G.di++; render(); return; }
      go("hero");
    },
    hear() { Snd.sfx("ghunnah"); },

    /* --- mesin iqlab --- */
    "to-machine"() { Snd.sfx("tap"); go("machine"); },
    transform(el) {
      Snd.sfx("swoosh");
      el.classList.add("spin");
      G.transformed = true;
      setTimeout(() => { Snd.sfx("coin"); render(); }, 420);
    },

    /* --- latihan --- */
    "to-drill"() { Snd.sfx("tap"); G.qi = 0; G.picked = null; go("drill"); },
    "drill-pick"(el) {
      const c = chapter();
      const i = Number(el.dataset.i);
      G.picked = i;
      const ok = i === c.drills[G.qi].correct;
      G.marks[G.qi] = ok;
      G.right += ok ? 1 : 0;
      G.asked += 1;
      Snd.sfx(ok ? "ok" : "wrong");
      if (!ok) el.classList.add("shake");
      render();
    },
    "drill-next"() {
      Snd.sfx("tap");
      const c = chapter();
      if (G.qi < c.drills.length - 1) { G.qi++; G.picked = null; render(); return; }
      G.qi = 0; G.picked = null;
      go("battle");
    },

    /* --- battle bab --- */
    "battle-pick"(el) {
      const c = chapter();
      const id = el.dataset.id;
      G.picked = id;
      const ok = id === c.id;
      G.right += ok ? 1 : 0;
      G.asked += 1;
      Snd.sfx(ok ? "hit" : "wrong");
      if (!ok) el.classList.add("shake");
      render();
    },
    "battle-next"() {
      Snd.sfx("tap");
      const c = chapter();
      if (G.qi < c.battle.length - 1) { G.qi++; G.picked = null; render(); return; }
      finishChapter();
    },

    /* --- boss --- */
    "boss-next"() {
      Snd.sfx("tap");
      if (G.di < Quest.boss.intro.length - 1) { G.di++; render(); return; }
      G.qi = 0; G.picked = null; G.right = 0;
      G.bossHp = Quest.boss.rounds.length;
      go("boss");
    },
    "boss-pick"(el) {
      const r = Quest.boss.rounds[G.qi];
      const id = el.dataset.id;
      G.picked = id;
      const ok = id === r.answer;
      if (ok) { G.right += 1; G.bossHp = Math.max(0, G.bossHp - 1); }
      Snd.sfx(ok ? "hit" : "wrong");
      if (!ok) el.classList.add("shake");
      render();
    },
    "boss-round-next"() {
      Snd.sfx("tap");
      if (G.qi < Quest.boss.rounds.length - 1) { G.qi++; G.picked = null; render(); return; }
      finishBoss();
    },

    /* --- overlay --- */
    "ov-map"() { closeOverlay(); Snd.sfx("tap"); go("map"); },
    "ov-win"() { closeOverlay(); Snd.sfx("tap"); go("win"); },

    /* --- hud --- */
    sound() {
      const next = !Save.soundOn();
      Save.setSound(next);
      Snd.setEnabled(next);
      if (next) { Snd.kick(); Snd.sfx("pop"); }
      renderHud();
    },
  };

  /* --------------------------------------------------- DELEGASI PERISTIWA */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const fn = ACTIONS[el.dataset.act];
    if (fn) fn(el);
  });

  /* --------------------------------------------------------------- MULA */
  Snd.setEnabled(Save.soundOn());
  render();
})();
