/* ==========================================================================
   BAHASA QUEST — BUNYI (WebAudio sepenuhnya, berfungsi offline)
   ========================================================================== */

const Snd = (() => {
  let ctx = null, master = null, ready = false, enabled = true;

  function init() {
    if (ready) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.24;
    master.connect(ctx.destination);
    ready = true;
  }

  function resume() {
    if (ctx && ctx.state === "suspended") ctx.resume();
  }

  function tone(midi, at, dur, vol, type) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "triangle";
    o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    const t = ctx.currentTime + at;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol || 0.28, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  const PATTERNS = {
    tap:    [[76, 0, 0.08, 0.18]],
    pop:    [[81, 0, 0.09, 0.20], [88, 0.06, 0.12, 0.14]],
    ok:     [[72, 0, 0.11, 0.24], [76, 0.08, 0.11, 0.24], [79, 0.16, 0.13, 0.24], [84, 0.25, 0.28, 0.22]],
    wrong:  [[59, 0, 0.15, 0.20], [54, 0.12, 0.24, 0.18]],
    coin:   [[88, 0, 0.07, 0.20], [93, 0.06, 0.10, 0.18], [97, 0.12, 0.16, 0.16]],
    unlock: [[67, 0, 0.10, 0.20], [72, 0.08, 0.10, 0.20], [76, 0.16, 0.10, 0.20], [79, 0.24, 0.12, 0.20], [84, 0.34, 0.30, 0.22]],
    hit:    [[48, 0, 0.11, 0.24], [43, 0.08, 0.18, 0.20]],
    win:    [[72, 0, 0.13, 0.26], [76, 0.12, 0.13, 0.26], [79, 0.24, 0.13, 0.26], [84, 0.36, 0.15, 0.26], [88, 0.48, 0.15, 0.26], [91, 0.60, 0.44, 0.24]],
    boss:   [[40, 0, 0.20, 0.22], [43, 0.16, 0.20, 0.20], [39, 0.34, 0.36, 0.20]],
  };

  function sfx(name) {
    if (!enabled) return;
    init(); resume();
    if (!ctx) return;
    const p = PATTERNS[name] || PATTERNS.tap;
    p.forEach((x) => tone(x[0], x[1], x[2], x[3], name === "wrong" || name === "boss" ? "sawtooth" : "triangle"));
  }

  function kick() { init(); resume(); }
  function setEnabled(v) { enabled = !!v; }
  function isEnabled() { return enabled; }

  return { sfx, kick, setEnabled, isEnabled };
})();
