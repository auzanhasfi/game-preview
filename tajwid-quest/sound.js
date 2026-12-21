/* ==========================================================================
   TAJWID QUEST — BUNYI
   WebAudio sepenuhnya (tiada fail luar) supaya app kekal ringan & offline.
   ========================================================================== */

const Snd = (() => {
  let ctx = null, master = null, ready = false, enabled = true;

  function init() {
    if (ready) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.26;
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
    g.gain.linearRampToValueAtTime(vol || 0.3, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  /* dengung ringkas — untuk demo bunyi ghunnah */
  function hum(dur) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.value = 150;
    f.type = "lowpass"; f.frequency.value = 700;
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.06);
    g.gain.setValueAtTime(0.16, t + dur - 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  const PATTERNS = {
    tap:    [[76, 0, .09, .20]],
    pop:    [[81, 0, .09, .22], [88, .06, .12, .14]],
    ok:     [[72, 0, .12, .26], [76, .09, .12, .26], [79, .18, .14, .26], [84, .27, .30, .24]],
    wrong:  [[59, 0, .16, .22], [54, .13, .26, .20]],
    coin:   [[88, 0, .07, .22], [93, .06, .10, .20], [97, .13, .18, .18]],
    unlock: [[67, 0, .10, .22], [72, .08, .10, .22], [76, .16, .10, .22], [79, .24, .12, .22], [84, .34, .34, .24]],
    hit:    [[48, 0, .12, .26], [43, .09, .20, .22]],
    swoosh: [[84, 0, .05, .12], [79, .04, .05, .12], [74, .08, .05, .12], [69, .12, .10, .12]],
    win:    [[72, 0, .14, .28], [76, .13, .14, .28], [79, .26, .14, .28], [84, .39, .16, .28], [88, .52, .16, .28], [91, .65, .5, .26]],
    boss:   [[40, 0, .22, .24], [43, .18, .22, .22], [39, .38, .40, .22]],
  };

  function sfx(name) {
    if (!enabled) return;
    init(); resume();
    if (!ctx) return;
    if (name === "ghunnah") { hum(0.7); return; }
    const p = PATTERNS[name] || PATTERNS.tap;
    p.forEach((x) => tone(x[0], x[1], x[2], x[3], name === "wrong" || name === "boss" ? "sawtooth" : "triangle"));
  }

  function kick() { init(); resume(); }
  function setEnabled(v) { enabled = !!v; }
  function isEnabled() { return enabled; }

  return { sfx, kick, setEnabled, isEnabled };
})();
