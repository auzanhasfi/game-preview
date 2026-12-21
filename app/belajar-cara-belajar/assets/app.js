(() => {
  const K = window.KEBIASAAN;
  const ART = window.ART;
  const bySlug = Object.fromEntries(K.map((k, i) => [k.slug, { ...k, no: i + 1 }]));
  const $ = (s) => document.querySelector(s);
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const KAMUS = {
    pembelajar: "Orang yang sedang belajar. Siapa saja bisa jadi pembelajar: anak, orang tua, juga guru.",
    strategi: "Cara yang sengaja kamu pilih untuk mengerjakan sesuatu, misalnya menggambar, membuat daftar, atau bertanya.",
    pola: "Sesuatu yang terus berulang dengan cara yang sama, seperti merah-biru-merah-biru.",
    aturan: "Kalimat yang menjelaskan sebuah pola dan selalu berlaku, setiap kali.",
    keterampilan: "Hal yang makin pandai kamu lakukan kalau dilatih, seperti bersepeda atau membaca.",
    renungkan: "Pikirkan kembali dengan tenang apa yang sudah terjadi.",
    tujuan: "Hal yang ingin kamu capai. Paling baik kalau jelas dan ada batas waktunya.",
    celah: "Bagian yang masih kosong. Di sini artinya hal yang belum kamu pahami.",
    buntu: "Sudah mencoba tapi tidak tahu harus melakukan apa lagi.",
    rencana: "Daftar apa yang akan dikerjakan dan urutannya, dibuat sebelum mulai.",
  };

  // {kata} → kata berpenjelasan, *kata* → penekanan
  const kaya = (s) => esc(s)
    .replace(/\{([^}]+)\}/g, (_, w) => `<button type="button" class="kata" data-kata="${w.toLowerCase()}" aria-expanded="false">${w}</button>`)
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");

  // Simpanan per penonton (boleh gagal di mode privat)
  const simpan = {
    baca(k, awal) { try { return JSON.parse(localStorage.getItem(k)) ?? awal; } catch { return awal; } },
    tulis(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* abaikan */ } },
  };
  let dikunjungi = new Set(simpan.baca("bcb-dikunjungi", []));
  const tanda = simpan.baca("bcb-tanda", {});

  const layar = { sampul: $("#sampul"), jalur: $("#jalur"), topik: $("#topik") };
  const tampil = (nama) => {
    for (const [k, el] of Object.entries(layar)) {
      const aktif = k === nama;
      el.hidden = !aktif;
      el.inert = !aktif;
    }
    tutupKamus();
    window.scrollTo(0, 0);
  };

  /* ---------- Sampul ---------- */
  $("#art-sampul").innerHTML = ART.sampul();
  document.querySelectorAll("[data-kata]:not(button)").forEach((el) => {
    el.outerHTML = `<button type="button" class="kata" data-kata="${el.dataset.kata}" aria-expanded="false">${el.textContent}</button>`;
  });
  $("#mulai").addEventListener("click", () => { location.hash = "#jalur"; });

  /* ---------- Jalur ---------- */
  const peta = $("#peta");
  const garis = $("#peta-garis");
  const batu = K.map((k, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `batu pita-${k.usia[0]}`;
    b.style.setProperty("--i", i);
    b.setAttribute("role", "listitem");
    b.dataset.slug = k.slug;
    b.setAttribute("aria-label", `${i + 1}. ${k.nama}, usia ${k.usia[0]} sampai ${k.usia[1]} tahun`);
    b.innerHTML = `<span class="bola" aria-hidden="true">${i + 1}</span><span class="label" aria-hidden="true">${esc(k.nama)}</span>`;
    b.addEventListener("click", () => { location.hash = `#k/${k.slug}`; });
    b.addEventListener("mouseenter", () => sorot(k.slug));
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) sorot(k.slug); });
    b.addEventListener("mouseleave", () => sorot(null));
    b.addEventListener("blur", () => sorot(null));
    peta.appendChild(b);
    return b;
  });

  let posisi = [];
  function tataPeta() {
    const W = peta.clientWidth;
    const sempit = window.innerWidth <= 800;
    const kol = W >= 1180 ? 6 : W >= 960 ? 5 : W >= 801 ? 4 : 2;
    const baris = Math.ceil(K.length / kol);
    const tepi = sempit ? 76 : Math.max(100, W * 0.08);
    const tinggiBaris = sempit ? 168 : 172;
    const atas = sempit ? 56 : 70;
    const H = atas + (baris - 1) * tinggiBaris + 110;
    peta.style.height = `${H}px`;
    if (!sempit) {
      const sisa = window.innerHeight - 220;
      peta.style.height = `${Math.max(H, sisa)}px`;
    }
    const langkahX = (W - tepi * 2) / (kol - 1);
    posisi = K.map((_, i) => {
      const r = Math.floor(i / kol);
      let c = i % kol;
      if (r % 2) c = kol - 1 - c;
      const gelombang = sempit ? 0 : Math.sin(c * 1.3 + r) * 12;
      return [tepi + c * langkahX, atas + r * tinggiBaris + gelombang];
    });
    batu.forEach((b, i) => { b.style.left = `${posisi[i][0]}px`; b.style.top = `${posisi[i][1]}px`; });

    // Jalan berkelok melewati semua kelereng (Catmull-Rom → Bézier)
    const p = posisi;
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const t = 0.22;
      const c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
      const c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
      // Belokan antarbaris dibuat melengkung keluar
      if (p1[1] !== p2[1] && Math.abs(p1[0] - p2[0]) < 4) {
        const keluar = p1[0] > W / 2 ? 60 : -60;
        c1[0] = p1[0] + keluar; c2[0] = p2[0] + keluar; c1[1] = p1[1] + 10; c2[1] = p2[1] - 10;
      }
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    let svg = `<path class="jalan-luar" d="${d}" stroke-width="${sempit ? 26 : 30}"/>
      <path class="jalan-dalam" d="${d}" stroke-width="${sempit ? 20 : 24}"/>
      <path class="jalan-titik" d="${d}"/>`;

    // Label rentang usia di awal setiap pita
    let pitaLalu = null;
    K.forEach((k, i) => {
      if (k.usia[0] !== pitaLalu) {
        pitaLalu = k.usia[0];
        svg += `<text class="pita-label" x="${p[i][0]}" y="${p[i][1] - 52}" text-anchor="middle">usia ${k.usia[0]}–${k.usia[1]}</text>`;
      }
    });

    // Benang prasyarat (tampil saat kelereng disorot)
    const idx = Object.fromEntries(K.map((k, i) => [k.slug, i]));
    K.forEach((k, i) => k.butuh.forEach((b) => {
      const a = p[idx[b.slug]], z = p[i];
      const mx = (a[0] + z[0]) / 2, my = (a[1] + z[1]) / 2;
      const dx = z[0] - a[0], dy = z[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const lengkung = Math.min(90, len * 0.28);
      const cx = mx - (dy / len) * lengkung, cy = my + (dx / len) * lengkung;
      svg += `<path class="benang" data-dari="${b.slug}" data-ke="${k.slug}" d="M${a[0]} ${a[1]} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${z[0]} ${z[1]}"/>`;
    }));
    garis.innerHTML = svg;
    garis.setAttribute("viewBox", `0 0 ${W} ${peta.clientHeight}`);
  }

  const alisJalur = $("#jalur-alis"), teksJalur = $("#jalur-teks");
  function sorot(slug) {
    const benang = garis.querySelectorAll(".benang");
    if (!slug) {
      benang.forEach((b) => b.classList.remove("nyala", "buka"));
      batu.forEach((b) => b.classList.remove("redup", "aktif"));
      alisJalur.textContent = `18 kebiasaan · usia 5–11 tahun${dikunjungi.size ? ` · ${dikunjungi.size} sudah dibuka` : ""}`;
      teksJalur.textContent = "Ketuk satu kelereng untuk melihat kebiasaannya.";
      return;
    }
    const k = bySlug[slug];
    const terkait = new Set([slug]);
    benang.forEach((b) => {
      const ke = b.dataset.ke === slug, dari = b.dataset.dari === slug;
      b.classList.toggle("nyala", ke || dari);
      b.classList.toggle("buka", dari);
      if (ke) terkait.add(b.dataset.dari);
      if (dari) terkait.add(b.dataset.ke);
    });
    batu.forEach((b) => {
      b.classList.toggle("redup", !terkait.has(b.dataset.slug));
      b.classList.toggle("aktif", b.dataset.slug === slug);
    });
    const info = [`Usia ${k.usia[0]}–${k.usia[1]} tahun`];
    if (k.butuh.length) info.push(`ungu: dibangun dari ${k.butuh.length}`);
    if (k.membuka.length) info.push(`hijau: membuka ${k.membuka.length}`);
    alisJalur.textContent = info.join(" · ");
    teksJalur.textContent = `${k.no}. ${k.nama}`;
  }

  /* ---------- Topik ---------- */
  const LANGKAH = ["Ide utamanya", "Contohnya", "Tanda sudah bisa", "Untuk orang tua", "Jalurnya"];
  let kini = null, langkah = 0, sudahJalan = false;
  const slotIsi = $("#slot-isi"), slotAlis = $("#slot-alis");
  const titik = $("#titik");
  titik.innerHTML = LANGKAH.map((l) => `<li><span class="ml-sr-only">${l}</span></li>`).join("");

  const chipKebiasaan = (slug) => {
    const t = bySlug[slug];
    return `<button type="button" class="ml-control chip-link pita-${t.usia[0]}" data-ke="${slug}">
      <span class="bulat" aria-hidden="true"></span><span class="ml-button-label">${esc(t.nama)}</span></button>`;
  };

  function isiLangkah() {
    const k = kini;
    let h = "";
    if (langkah === 0) h = `<p class="ml-instruction">${kaya(k.desk)}</p>`;
    if (langkah === 1) h = `<p class="ml-instruction sedang">${kaya(k.contoh)}</p>`;
    if (langkah === 2) {
      const cek = tanda[k.slug] || [];
      h = `<p class="ml-instruction sedang">Centang yang sudah terlihat pada si kecil.</p>
        <ul class="tanda">${k.tanda.map((t, i) => `<li><button type="button" class="ml-control" data-tanda="${i}" aria-pressed="${cek[i] ? "true" : "false"}">
          <span class="kotak" aria-hidden="true"><svg><use href="#i-centang"/></svg></span><span class="ml-button-label">${kaya(t)}</span></button></li>`).join("")}</ul>
        <p class="hitung" id="hitung"></p>`;
    }
    if (langkah === 3) {
      h = `<p class="ml-instruction sedang">${kaya(k.tanya)}</p>`;
      if (k.riset.length) h += `<p class="riset">Dasar riset: ${k.riset.map(esc).join(" · ")}</p>`;
    }
    if (langkah === 4) {
      let g = "";
      if (k.butuh.length || k.lainButuh.length) {
        g += `<div class="tautan-grup"><h3>Dibangun dari</h3>`;
        g += k.butuh.map((b) => `<div class="chips">${chipKebiasaan(b.slug)}</div><p class="alasan">${esc(b.alasan)}</p>`).join("");
        if (k.lainButuh.length) g += `<p class="mapel">${k.lainButuh.map((x) => `<b>${esc(x.mapel)}:</b> ${esc(x.nama)}`).join("<br>")}</p>`;
        g += `</div>`;
      } else {
        g += `<div class="tautan-grup"><h3>Dibangun dari</h3><p class="alasan">Ini salah satu kebiasaan paling awal. Bisa mulai kapan saja.</p></div>`;
      }
      if (k.membuka.length) g += `<div class="tautan-grup"><h3>Membuka jalan ke</h3><div class="chips">${k.membuka.map((m) => chipKebiasaan(m.slug)).join("")}</div></div>`;
      if (k.dipakai.length) {
        const per = {};
        k.dipakai.forEach((x) => (per[x.mapel] ||= []).push(x.nama));
        g += `<div class="tautan-grup"><h3>Juga dipakai di pelajaran lain</h3>${Object.entries(per).map(([m, n]) => `<p class="mapel"><b>${esc(m)}:</b> ${n.map(esc).join(", ")}</p>`).join("")}</div>`;
      }
      h = `<div class="gulir">${g}</div>`;
    }
    slotAlis.textContent = `${LANGKAH[langkah]} · usia ${k.usia[0]}–${k.usia[1]} tahun`;
    slotIsi.classList.remove("ungkap");
    slotIsi.innerHTML = h;
    void slotIsi.offsetWidth;
    slotIsi.classList.add("ungkap");
    hitungTanda();

    titik.querySelectorAll("li").forEach((li, i) => {
      li.className = i === langkah ? "kini" : i < langkah ? "isi" : "";
      li.setAttribute("aria-current", i === langkah ? "step" : "false");
    });
    const akhir = langkah === LANGKAH.length - 1;
    const nomor = K.findIndex((x) => x.slug === k.slug);
    $("#maju-label").textContent = akhir ? (nomor < K.length - 1 ? "Kebiasaan berikutnya" : "Selesai, ke jalur") : "Lanjut";
    $("#mundur .ml-button-label").textContent = langkah === 0 ? "Jalur" : "Sebelumnya";
  }

  function hitungTanda() {
    const el = $("#hitung");
    if (!el) return;
    const n = (tanda[kini.slug] || []).filter(Boolean).length;
    el.textContent = n === 0 ? "Belum ada yang dicentang. Tidak apa-apa, ini untuk diamati pelan-pelan."
      : n === kini.tanda.length ? "Semua tanda sudah terlihat. Hebat!" : `${n} dari ${kini.tanda.length} tanda sudah terlihat.`;
  }

  slotIsi.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tanda]");
    if (t && !e.target.closest(".kata")) {
      const i = Number(t.dataset.tanda);
      const arr = tanda[kini.slug] || [];
      arr[i] = !arr[i];
      tanda[kini.slug] = arr;
      simpan.tulis("bcb-tanda", tanda);
      t.setAttribute("aria-pressed", arr[i] ? "true" : "false");
      hitungTanda();
      return;
    }
    const c = e.target.closest("[data-ke]");
    if (c) location.hash = `#k/${c.dataset.ke}`;
  });

  function bukaTopik(slug, mulaiDi = 0) {
    const k = bySlug[slug];
    if (!k) { location.hash = "#jalur"; return; }
    const ganti = !kini || kini.slug !== slug;
    kini = k;
    if (ganti) {
      langkah = 0;
      $("#judul-topik").textContent = `${k.no}. ${k.nama}`;
      document.title = `${k.nama} · Belajar Cara Belajar`;
      const gb = $(".topik-gambar");
      $("#art-topik").innerHTML = ART[slug]();
      gb.classList.remove("ganti"); void gb.offsetWidth; gb.classList.add("ganti");
    }
    if (mulaiDi) langkah = Math.min(Math.max(0, mulaiDi), LANGKAH.length - 1);
    dikunjungi.add(slug);
    simpan.tulis("bcb-dikunjungi", [...dikunjungi]);
    tampil("topik");
    isiLangkah();
    if (sudahJalan) $("#maju").focus({ preventScroll: true });
  }

  $("#maju").addEventListener("click", () => {
    if (langkah < LANGKAH.length - 1) { langkah++; isiLangkah(); return; }
    const i = K.findIndex((x) => x.slug === kini.slug);
    location.hash = i < K.length - 1 ? `#k/${K[i + 1].slug}` : "#jalur";
  });
  $("#mundur").addEventListener("click", () => {
    if (langkah > 0) { langkah--; isiLangkah(); return; }
    location.hash = "#jalur";
  });
  $("#ke-jalur").addEventListener("click", () => { location.hash = "#jalur"; });
  document.addEventListener("keydown", (e) => {
    if (layar.topik.hidden || $("#catatan").open) return;
    if (e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight") $("#maju").click();
    if (e.key === "ArrowLeft" && langkah > 0) $("#mundur").click();
  });

  /* ---------- Penjelasan kata ---------- */
  const kamus = $("#kamus");
  let kataAktif = null, dipin = false, tutupNanti;
  function bukaKamus(btn, pin = false) {
    clearTimeout(tutupNanti);
    if (kataAktif === btn) { dipin = dipin || pin; return; }
    dipin = pin;
    tutupKamus();
    const w = btn.dataset.kata;
    if (!KAMUS[w]) return;
    kataAktif = btn;
    btn.setAttribute("aria-expanded", "true");
    $("#kamus-kata").textContent = btn.textContent;
    $("#kamus-arti").textContent = KAMUS[w];
    kamus.hidden = false;
    const r = btn.getBoundingClientRect();
    const kw = kamus.offsetWidth, kh = kamus.offsetHeight;
    let x = Math.min(Math.max(16, r.left + r.width / 2 - kw / 2), window.innerWidth - kw - 16);
    let y = r.bottom + 12;
    if (y + kh > window.innerHeight - 16) y = Math.max(16, r.top - kh - 12);
    kamus.style.left = `${x}px`;
    kamus.style.top = `${y}px`;
  }
  function tutupKamus() {
    if (!kataAktif) return;
    kataAktif.setAttribute("aria-expanded", "false");
    kataAktif = null;
    kamus.hidden = true;
  }
  document.addEventListener("click", (e) => {
    const k = e.target.closest(".kata");
    if (k) { e.stopPropagation(); e.preventDefault(); kataAktif === k && dipin ? tutupKamus() : bukaKamus(k, true); return; }
    if (!e.target.closest("#kamus") || e.target.closest(".kamus-tutup")) tutupKamus();
  }, true);
  document.addEventListener("mouseover", (e) => {
    const k = e.target.closest(".kata");
    if (k && matchMedia("(hover: hover)").matches) bukaKamus(k);
    else if (e.target.closest("#kamus")) clearTimeout(tutupNanti);
  });
  document.addEventListener("mouseout", (e) => {
    if (!kataAktif || dipin) return;
    if (e.target.closest(".kata, #kamus")) tutupNanti = setTimeout(tutupKamus, 260);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && kataAktif) { const k = kataAktif; tutupKamus(); k.focus(); }
  });
  window.addEventListener("scroll", tutupKamus, { passive: true });

  /* ---------- Catatan orang tua ---------- */
  const catatan = $("#catatan");
  document.querySelectorAll("[data-buka-catatan]").forEach((b) => b.addEventListener("click", () => catatan.showModal()));
  catatan.querySelector("[data-tutup-catatan]").addEventListener("click", () => catatan.close());
  catatan.addEventListener("click", (e) => { if (e.target === catatan) catatan.close(); });
  $("#ke-sampul").addEventListener("click", () => { catatan.close(); location.hash = ""; tampilkanRute(); });

  /* ---------- Rute ---------- */
  function tampilkanRute() {
    const h = location.hash;
    if (h.startsWith("#k/")) {
      const [slug, n] = decodeURIComponent(h.slice(3)).split("/");
      bukaTopik(slug, Number(n) || 0);
      return;
    }
    if (h === "#jalur") {
      document.title = "Belajar Cara Belajar";
      tampil("jalur");
      batu.forEach((b) => b.classList.toggle("dikunjungi", dikunjungi.has(b.dataset.slug)));
      tataPeta();
      sorot(null);
      const asal = kini && batu.find((b) => b.dataset.slug === kini.slug);
      if (sudahJalan) (asal || batu[0]).focus({ preventScroll: true });
      sorot(null);
      return;
    }
    document.title = "Belajar Cara Belajar";
    tampil("sampul");
  }
  window.addEventListener("hashchange", () => { sudahJalan = true; tampilkanRute(); });
  let tunda;
  window.addEventListener("resize", () => {
    clearTimeout(tunda);
    tunda = setTimeout(() => { if (!layar.jalur.hidden) tataPeta(); tutupKamus(); }, 120);
  });
  document.fonts?.ready.then(() => { if (!layar.jalur.hidden) tataPeta(); });
  tampilkanRute();
})();
