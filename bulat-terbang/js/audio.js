/* Bunyi disintesis dengan WebAudio — tanpa file luar. */
var Bunyi = (function () {
  var ctx = null, nyala = true;
  function siap() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function nada(f, dur, opsi) {
    if (!nyala) return; var c = siap(); if (!c) return;
    opsi = opsi || {}; var t = c.currentTime + (opsi.tunda || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = opsi.jenis || 'sine'; o.frequency.setValueAtTime(f, t);
    if (opsi.ke) o.frequency.exponentialRampToValueAtTime(opsi.ke, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(opsi.vol || 0.18, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  return {
    siap: siap,
    set nyala(v) { nyala = !!v; }, get nyala() { return nyala; },
    kepak: function () { nada(420, 0.09, { ke: 760, jenis: 'triangle', vol: 0.12 }); },
    poin: function () { nada(880, 0.08, { jenis: 'square', vol: 0.06 }); nada(1320, 0.12, { jenis: 'square', vol: 0.06, tunda: 0.07 }); },
    tabrak: function () { nada(220, 0.28, { ke: 60, jenis: 'sawtooth', vol: 0.16 }); nada(90, 0.3, { jenis: 'square', vol: 0.08 }); },
    gerbang: function () { [523, 659, 784].forEach(function (f, i) { nada(f, 0.14, { jenis: 'triangle', vol: 0.13, tunda: i * 0.08 }); }); },
    benar: function () { [659, 784, 1047, 1319].forEach(function (f, i) { nada(f, 0.16, { jenis: 'triangle', vol: 0.15, tunda: i * 0.07 }); }); },
    salah: function () { nada(330, 0.18, { jenis: 'square', vol: 0.08 }); nada(247, 0.3, { jenis: 'square', vol: 0.08, tunda: 0.16 }); },
    klik: function () { nada(660, 0.05, { jenis: 'triangle', vol: 0.08 }); }
  };
})();
