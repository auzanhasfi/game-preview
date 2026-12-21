'use strict';
/* ---------- suara: kesan bunyi + muzik latar disintesis (tiada fail audio) ---------- */
var ac = null, muted = false;
function audioInit() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
}
function toneAt(f1, f2, t, dur, type, vol) {
  var o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'square';
  o.frequency.setValueAtTime(f1, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.06, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t + dur + 0.03);
}
function tone(f1, f2, dur, type, vol, delay) { if (!ac || muted) return; toneAt(f1, f2, ac.currentTime + (delay || 0), dur, type, vol); }
var SFX = {
  jump: function () { tone(320, 640, 0.13, 'triangle', 0.08); },
  land: function () { tone(130, 80, 0.07, 'triangle', 0.07); },
  ting: function () { tone(1760, 0, 0.2, 'sine', 0.07); tone(2637, 0, 0.28, 'sine', 0.045, 0.05); },
  bump: function () { tone(170, 100, 0.1, 'triangle', 0.1); },
  correct: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0, 0.22, 'triangle', 0.08, i * 0.07); tone(f * 2, 0, 0.3, 'sine', 0.03, i * 0.07); }); },
  wrong: function () { tone(220, 90, 0.35, 'sawtooth', 0.05); },
  stomp: function () { tone(440, 70, 0.14, 'triangle', 0.1); },
  hurt: function () { tone(330, 80, 0.3, 'sawtooth', 0.05); },
  open: function () { [392, 523, 659].forEach(function (f, i) { tone(f, f * 1.01, 0.3, 'sine', 0.06, i * 0.09); }); },
  zoom: function () { tone(200, 1600, 0.9, 'sine', 0.05); tone(300, 2400, 0.9, 'triangle', 0.02, 0.05); },
  clear: function () { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0, 0.16, 'triangle', 0.075, i * 0.09); }); },
  over: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0, 0.2, 'triangle', 0.08, i * 0.16); }); },
  pop: function () { tone(600, 900, 0.06, 'sine', 0.05); }
};
function sfx(n) { try { SFX[n](); } catch (e) { /* tanpa bunyi */ } }

/* musik: arpeggio pentatonik lembut, kunci nada bertukar setiap bab */
var mus = { timer: null, next: 0, step: 0, key: 0 };
var PROG = [[0, 4, 7, 12], [9, 12, 16, 21], [5, 9, 12, 17], [7, 11, 14, 19]];
var ARP = [0, 1, 2, 3, 2, 1, 2, 1];
function musTick() {
  if (!ac || muted) return;
  var spb = 60 / 96 / 2;
  while (mus.next < ac.currentTime + 0.2) {
    var st = mus.step, bar = Math.floor(st / 8) % 4, ch = PROG[bar], k = st % 8, base = 261.63 * Math.pow(2, mus.key / 12);
    var n = ch[ARP[k]];
    toneAt(base * Math.pow(2, n / 12), 0, mus.next, 0.22, 'triangle', 0.018);
    if (k % 4 === 0) toneAt(base / 2 * Math.pow(2, ch[0] / 12), 0, mus.next, 0.5, 'sine', 0.045);
    if (k === 6 && bar % 2) toneAt(base * 2 * Math.pow(2, ch[2] / 12), 0, mus.next, 0.3, 'sine', 0.012);
    mus.next += spb; mus.step++;
  }
}
function musicStart(key) {
  mus.key = key || 0;
  if (!ac || muted || mus.timer) return;
  mus.next = ac.currentTime + 0.08; mus.timer = setInterval(musTick, 50);
}
function musicStop() { if (mus.timer) { clearInterval(mus.timer); mus.timer = null; } }