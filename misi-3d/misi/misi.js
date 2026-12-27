/* Lapisan misi Edu Game Labs. Satu fail ini dipakai oleh semua game; isi soalan ada dalam data.js.
   Jenis misi: pilih (butang jawapan) | eja (susun jubin) | klik (tekan kawalan asal) | semak (keadaan karya asal). */
(() => {
  const slug = document.currentScript.dataset.game, G = window.EGL_DATA[slug], M = G.misi;
  const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
  const ikon = {
    rumah: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', kecil: '<path d="M6 12h12"/>', besar: '<path d="M6 12h12M12 6v12"/>',
    bintang: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.500 9.700l5.900-.8z"/>', dengar: '<path d="M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 010 6"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ikon[k]}</svg>`;
  const host = document.createElement('div'); host.id = 'egl-misi';
  const S = host.attachShadow({ mode: 'open' });
  S.innerHTML = `<style>
  :host{all:initial;position:fixed;inset:0;z-index:2147483000;pointer-events:none;font:500 15px/1.45 "Avenir Next","Segoe UI",system-ui,sans-serif;color:#fff}
  *{box-sizing:border-box}[hidden]{display:none!important}button{font:inherit;color:inherit;cursor:pointer;border:0;min-height:44px}
  svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
  :focus-visible{outline:3px solid #ffd58a;outline-offset:2px}
  .kad,.mula,.hasil{pointer-events:auto}
  .kad{position:absolute;left:max(14px,env(safe-area-inset-left));top:calc(14px + var(--atas,0px));width:min(340px,calc(100vw - 28px));background:#12304ef2;border-radius:16px;padding:10px 14px 14px;box-shadow:0 10px 30px #04101f55}
  .atas{display:flex;align-items:center;gap:6px}.atas b{flex:1;font-weight:650;font-size:14px;color:#cfe3f6}.atas a,.atas button{display:grid;place-items:center;width:44px;height:44px;margin:-4px -8px -4px 0;color:#cfe3f6;background:none;border-radius:10px}.atas a{margin:-4px 0 -4px -10px}
  .bar{display:flex;gap:4px;margin:4px 0 10px}.bar i{flex:1;height:4px;border-radius:4px;background:#ffffff2e}.bar i.y{background:#9cc9f0}.bar i.n{background:#ffd58a}
  .t{font-size:17px;line-height:1.35;font-weight:600;margin:0;text-wrap:pretty}.h{margin:6px 0 0;color:#bdd3e8;font-size:14px}.papar{margin:8px 0 0;font-size:24px;font-weight:700;font-variant-numeric:tabular-nums}
  .btn{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.btn button{flex:1 1 40%;background:#ffffff1c;border-radius:11px;padding:8px 12px;font-weight:600}.btn button:hover{background:#ffffff30}.btn .utama{background:#a9d2f5;color:#0d2740}.btn .utama:hover{background:#c3e0f9}
  .btn button:disabled{opacity:.35}.petak{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.petak span{min-width:38px;height:44px;padding:0 8px;border-radius:9px;background:#0b2039;display:grid;place-items:center;font-size:20px;font-weight:700}
  .jubin button{flex:0 0 auto;min-width:46px;font-size:18px}
  .f{margin:10px 0 0;font-weight:600;min-height:22px}.f.y{color:#b9e6c9}.f.n{color:#ffd58a}
  .kecil .isi{display:none}.kecil .bar{margin-bottom:0}
  .mula,.hasil{position:absolute;inset:0;display:grid;place-items:center;padding:20px;text-align:center;background:#dceaf7;color:#12304e;transition:opacity .4s}
  .hasil{background:#0b203999}.hasil>div,.mula>div{max-width:440px}.hasil>div{background:#f4f9fe;color:#12304e;border-radius:20px;padding:28px 24px}
  .jenama{font-weight:700;color:#3c78ad;margin:0 0 18px}h1{font-size:clamp(32px,8vw,46px);line-height:1.08;margin:0 0 10px;letter-spacing:-.02em;font-weight:750;text-wrap:balance}
  .sp{margin:0 0 6px;color:#3b5a78}.besar{display:block;width:100%;margin:22px 0 0;background:#1f5f96;color:#fff;border-radius:13px;font-weight:650;font-size:17px;padding:13px;text-decoration:none}.besar:disabled{background:#8fb0cd}
  .lain{display:inline-block;margin-top:14px;color:#1f5f96;min-height:44px;padding:10px}.bint{display:flex;justify-content:center;gap:8px;margin:4px 0 12px}.bint svg{width:46px;height:46px;color:#a9bfd4}.bint .on{color:#e0a030;fill:#ffd58a}
  .label{position:absolute;transform:translate(-50%,-130%);background:#12304ef2;padding:3px 9px;border-radius:8px;font-weight:700;font-size:15px;font-variant-numeric:tabular-nums}
  @media(max-width:560px){.kad.bawah{top:auto!important;bottom:calc(10px + env(safe-area-inset-bottom))}.kad{top:calc(8px + var(--atasHp,var(--atas,0px)));left:8px;width:calc(100vw - 16px);padding:6px 12px 12px}.t{font-size:16px}.bar{margin:2px 0 8px}.btn{margin-top:10px}.f:empty{display:none}.label{font-size:11px;padding:2px 4px;border-radius:6px}}
  @media(prefers-reduced-motion:reduce){*{transition:none!important}}
  </style><div class="labels"></div>
  <section class="kad" hidden aria-live="polite"><div class="atas"><a href="../../index.html" aria-label="Semua game">${svg('rumah')}</a><b></b><button class="dengar" hidden aria-label="Listen">${svg('dengar')}</button><button class="lipat" aria-label="Lipat kad misi">${svg('kecil')}</button></div>
  <div class="bar"></div><div class="isi"><p class="t"></p><p class="h"></p><p class="papar"></p><div class="petak"></div><div class="btn"></div><p class="f"></p></div></section>
  <section class="mula"><div><p class="jenama">Edu Game Labs</p><h1>${G.judul}</h1><p class="sp">${G.mp}, ${G.tahap}. SP ${G.sp}</p><p class="sp">${G.cara}</p><button class="besar" disabled data-uji="mula">${G.en ? 'Loading' : G.berat ? 'Memuatkan, boleh ambil masa 1 minit' : 'Memuatkan'}</button><a class="lain" href="../../index.html">${G.en ? 'All games' : 'Semua game'}</a></div></section>
  <section class="hasil" hidden><div><div class="bint"></div><h1></h1><p class="sp"></p><button class="besar" data-uji="ulang">${G.en ? 'Play again' : 'Main semula'}</button><a class="lain" href="../../index.html">${G.en ? 'All games' : 'Semua game'}</a></div></section>`;
  document.body.appendChild(host);
  const $ = (q) => S.querySelector(q), kad = $('.kad'); if (G.bawahHp) kad.classList.add('bawah');
  host.style.setProperty('--atas', (G.atas || 0) + 'px'); if (G.atasHp != null) host.style.setProperty('--atasHp', G.atasHp + 'px');
  for (const e of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'wheel', 'keydown', 'keyup']) host.addEventListener(e, (x) => x.stopPropagation());
  if (G.sorok) { const c = document.createElement('style'); c.textContent = G.sorok + '{display:none!important}'; document.head.appendChild(c); }

  // Terjemahan label asal: padanan teks tepat sahaja.
  const bm = G.bm || {};
  const terjemah = () => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const k = n.nodeValue.trim(); if (k && Object.hasOwn(bm, k) && !['SCRIPT', 'STYLE'].includes(n.parentNode.nodeName)) n.nodeValue = n.nodeValue.replace(k, bm[k]); }
  };
  if (G.bm) { terjemah(); setInterval(terjemah, 600); }

  let ac; const nota = (f, t = 0, d = 0.16) => { try { ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(0.09, a + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, a + d); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + d); } catch {} };
  const st = { keadaan: 'muat', i: 0, skor: 0, salah: 0, kunci: true, susun: [], hasil: [] };
  const kata = G.en ? { y: 'Correct!', n: 'Not yet. Try again.', s: 'Check', p: 'Clear', akhir: (a, b) => `${a} of ${b} correct on the first try.` } : { y: 'Betul!', n: 'Belum tepat. Cuba lagi.', s: 'Semak', p: 'Padam', akhir: (a, b) => `${a} daripada ${b} betul pada cubaan pertama.` };
  const f = (t, c = '') => { $('.f').textContent = t; $('.f').className = 'f ' + c; };
  const sebut = (t) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = 0.85; speechSynthesis.speak(u); } catch {} };

  function butang(teks, fn, utama) { const b = document.createElement('button'); b.textContent = teks; if (utama) b.className = 'utama'; b.onclick = fn; $('.btn').appendChild(b); return b; }
  function lukisEja(m) { $('.petak').innerHTML = m.eja.map((_, k) => `<span>${st.susun[k]?.v ?? ''}</span>`).join(''); }
  async function papar() {
    const m = M[st.i]; Object.assign(st, { salah: 0, susun: [], kunci: true, klikBetul: false });
    $('.bar').innerHTML = M.map((_, k) => `<i class="${st.hasil[k] ?? ''}"></i>`).join('');
    $('.btn').innerHTML = $('.petak').innerHTML = $('.papar').textContent = ''; $('.btn').className = 'btn'; f('');
    if (m.bila && !m.bila()) { $('.t').textContent = m.tunggu; $('.h').textContent = ''; while (!m.bila()) await tidur(120); }
    m.buka?.(); $('.t').textContent = m.t; $('.h').textContent = m.h || ''; kad.classList.remove('kecil');
    $('.dengar').hidden = !G.dengar; if (G.dengar && !navigator.webdriver) sebut(m.t);
    if (m.pilih) m.pilih.forEach((p, k) => butang(p, () => jawab(k === m.b)).dataset.uji = 'p' + k);
    if (m.eja) {
      lukisEja(m); $('.btn').classList.add('jubin');
      const j = [...m.eja, ...(m.ganggu || [])].map((v, k) => ({ v, r: Math.sin((k + 1) * 99.7 + st.i) })).sort((a, b) => a.r - b.r);
      const els = j.map((o) => butang(o.v, () => { if (st.susun.length >= m.eja.length) return; o.el.disabled = true; st.susun.push(o); nota(440 + st.susun.length * 40, 0, 0.08); lukisEja(m); if (st.susun.length === m.eja.length) jawab(st.susun.every((x, k) => x.v === m.eja[k])); }));
      j.forEach((o, k) => (o.el = els[k])); butang(kata.p, () => { st.susun = []; els.forEach((e) => (e.disabled = false)); lukisEja(m); f(''); });
    }
    if (m.semak) { butang(kata.s, async () => { if (m.sibuk?.()) { f(m.sibukTeks); while (m.sibuk()) await tidur(100); f(''); } jawab(!!m.semak()); }, true).dataset.uji = 'semak'; if (m.alat) butang(m.alat[0], m.alat[1]); }
    st.kunci = false;
  }
  async function jawab(ok) {
    if (st.kunci) return; const m = M[st.i];
    if (!ok) { st.salah++; f(st.salah > 1 && m.bantu ? m.bantu : kata.n, 'n'); nota(220, 0, 0.2); m.salah?.(); return; }
    st.kunci = true; st.hasil[st.i] = st.salah ? 'n' : 'y'; if (!st.salah) st.skor++;
    f(m.y || kata.y, 'y'); [523, 659, 784].forEach((n, k) => nota(n, k * 0.08)); m.lepas?.();
    $('.bar').children[st.i].className = st.hasil[st.i];
    await tidur(m.jeda || (window.EGL_UJI ? 350 : 1900)); st.i++; st.i < M.length ? papar() : tamat();
  }
  function tamat() {
    st.keadaan = 'hasil'; const b = st.skor === M.length ? 3 : st.skor >= M.length * 0.6 ? 2 : 1;
    $('.bint').innerHTML = [1, 2, 3].map((k) => svg('bintang').replace('<svg', `<svg class="${k <= b ? 'on' : ''}"`)).join('');
    $('.hasil h1').textContent = G.en ? 'Mission complete' : 'Misi selesai'; $('.hasil .sp').textContent = kata.akhir(st.skor, M.length);
    kad.hidden = true; $('.hasil').hidden = false; $('.hasil .besar').focus();
  }
  document.addEventListener('click', (e) => { const m = M[st.i]; if (st.keadaan !== 'main' || st.kunci || !m?.klik || e.composedPath().includes(host)) return; const el = e.target.closest?.(m.klik); if (el) jawab(!!m.betul(el)); }, true);
  $('.lipat').onclick = () => { const k = kad.classList.toggle('kecil'); $('.lipat').innerHTML = svg(k ? 'besar' : 'kecil'); $('.lipat').setAttribute('aria-label', k ? 'Buka kad misi' : 'Lipat kad misi'); };
  $('.dengar').onclick = () => sebut(M[st.i].t);
  $('.hasil .besar').onclick = () => location.reload();
  $('.atas b').textContent = G.judul;
  const mula = $('.mula .besar');
  mula.onclick = async () => {
    nota(523); G.mula?.(); $('.mula').style.opacity = 0; $('.mula').style.pointerEvents = 'none'; await tidur(400); $('.mula').hidden = true; kad.hidden = false; st.keadaan = 'main'; papar();
    if (G.label) setInterval(() => { $('.labels').innerHTML = G.label().map(([t, x, y]) => `<div class="label" style="left:${x}px;top:${y}px">${t}</div>`).join(''); }, 100);
    setInterval(() => { const m = M[st.i]; if (m?.papar && !st.kunci) $('.papar').textContent = m.papar(); }, 100);
  };
  (async () => { const t0 = Date.now(); for (;;) { let ok = false; if (Date.now() - t0 > (G.berat ? 180000 : 90000)) { mula.disabled = false; mula.textContent = G.en ? 'Slow connection. Load again' : 'Muatan lambat. Muat semula'; mula.onclick = () => location.reload(); return; } try { ok = document.readyState === 'complete' && (!G.siap || G.siap()); } catch {} if (ok) break; await tidur(200); } mula.disabled = false; mula.textContent = G.en ? 'Start' : 'Mula'; st.keadaan = 'menu'; })();
  // Untuk ujian automatik: jalankan misi semasa melalui kawalan asal, bukan jalan pintas.
  window.__game = { get keadaan() { return st.keadaan; }, get skor() { return st.skor; }, get i() { return st.i; }, get kunci() { return st.kunci; }, misi: M, S };
})();
