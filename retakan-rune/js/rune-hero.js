/* Hero Retakan Rune: statistik, keterampilan, dan kostum yang dipakai di semua layar. */
'use strict';

function runeSkill(n, ms, i, cd, t, tm, effect) {
  return { n: [n, ms], i: i, cd: cd, t: [t, tm], effect: effect };
}

var RUNE_HEROES = {
  bara: {
    nama: ['Bara', 'Bara'], role: ['Petarung · garis depan', 'Pejuang · barisan depan'],
    asal: 'pahlawan', col: '#f78859', colH: '#983938', c2: '#ab3830', acc: ['tanduk', 'syal'],
    hp: 1200, hpL: 126, atk: 61, atkL: 8, range: 105, atkCd: 0.8, spd: 252, melee: true,
    attr: [73, 78, 63, 48], fx: ['dash', 'spin', 'slam'],
    sk: [
      runeSkill('Berlari di Bara', 'Larian Bara', 'dash', 7, 'Terjang dan perlambat musuh yang dilewati.', 'Mara dan perlahankan musuh yang dilalui.', { dash: 235, base: 95, slow: 1 }),
      runeSkill('Bara Balik', 'Bara Balik', 'spin', 10, 'Pukul musuh di sekitar dan pulihkan 12% nyawa.', 'Pukul musuh sekitar dan pulihkan 12% nyawa.', { radius: 145, base: 80, heal: 0.12 }),
      runeSkill('Letusan Kawah', 'Letusan Kawah', 'slam', 30, 'Lompat dan hantam area sasaran.', 'Lompat dan hentam kawasan sasaran.', { leap: 330, base: 260 })
    ]
  },
  benteng: {
    nama: ['Obsidian', 'Obsidian'], role: ['Tank · pelindung jalur', 'Kebal · pelindung lorong'],
    asal: 'perisai', col: '#839fa7', colH: '#3f526b', c2: '#548b86', acc: ['helm', 'antena'],
    hp: 1580, hpL: 147, atk: 43, atkL: 6, range: 95, atkCd: 0.9, spd: 232, melee: true,
    attr: [98, 37, 72, 39], fx: ['slam', 'shield', 'ring'],
    sk: [
      runeSkill('Retak Cadas', 'Retak Batu', 'slam', 7, 'Hantam area di depan dan buat musuh tertegun.', 'Hentam kawasan di depan dan buat musuh terpegun.', { reach: 155, radius: 120, base: 88, stun: 0.85 }),
      runeSkill('Zirah Kaca', 'Zirah Kaca', 'shield', 14, 'Dapatkan perisai sebesar 37% nyawa maksimum.', 'Dapatkan perisai 37% daripada nyawa maksimum.', { shield: 0.37 }),
      runeSkill('Benteng Gerhana', 'Benteng Gerhana', 'fortress', 33, 'Beri perisai dan hentikan musuh di sekitar.', 'Berikan perisai dan hentikan musuh sekitar.', { radius: 285, base: 155, stun: 1.8, shield: 0.2 })
    ]
  },
  prisma: {
    nama: ['Prisma', 'Prisma'], role: ['Penembak · bombardir', 'Penembak · jarak jauh'],
    asal: 'pemanah', col: '#61d6c0', colH: '#247f81', c2: '#d7ffb2', acc: ['kacamata', 'antena'],
    hp: 845, hpL: 91, atk: 54, atkL: 8, range: 292, atkCd: 0.66, spd: 250,
    attr: [36, 89, 60, 63], fx: ['bolt', 'dash', 'rain'],
    sk: [
      runeSkill('Tembakan Bias', 'Tembakan Bias', 'arrow', 6, 'Tembakan lurus yang menembus musuh.', 'Tembakan lurus yang menembusi musuh.', { shot: 710, base: 97 }),
      runeSkill('Pijakan Cahaya', 'Pijakan Cahaya', 'wind', 10, 'Meluncur dan perkuat dua serangan biasa.', 'Luncur dan kuatkan dua serangan biasa.', { dash: 180, emp: 2 }),
      runeSkill('Pecah Spektrum', 'Pecah Spektrum', 'arrows', 32, 'Tiga gelombang menghambat musuh di titik sasaran.', 'Tiga gelombang memperlahankan musuh di sasaran.', { reach: 580, radius: 184, base: 108, waves: 3 })
    ]
  },
  nila: {
    nama: ['Nila', 'Nila'], role: ['Penyihir · pengendali area', 'Ahli sihir · pengawal kawasan'],
    asal: 'sihir', col: '#b497fa', colH: '#6358a0', c2: '#7464c5', acc: ['halo', 'kilau'],
    hp: 795, hpL: 86, atk: 42, atkL: 7, range: 255, atkCd: 0.87, spd: 250, sp: 1.25,
    attr: [33, 52, 96, 75], fx: ['bolt', 'ring', 'storm'],
    sk: [
      runeSkill('Serpih Bulan', 'Serpih Bulan', 'orb', 5, 'Ledakkan energi di sekitar sasaran.', 'Letupkan tenaga di sekeliling sasaran.', { reach: 410, radius: 135, base: 105 }),
      runeSkill('Lingkar Dingin', 'Lingkar Dingin', 'bubble', 11, 'Beri perisai dan perlambat lawan di sekitar.', 'Berikan perisai dan perlahankan lawan sekitar.', { radius: 180, base: 65, slow: 1.8, shield: 0.16 }),
      runeSkill('Malam Terbelah', 'Malam Terbelah', 'storm', 35, 'Dua gelombang luas. Gelombang kedua membuat musuh tertegun.', 'Dua gelombang luas. Gelombang kedua membuat musuh terpegun.', { reach: 600, radius: 230, base: 145, waves: 2, stun: 1.2 })
    ]
  },
  teras: {
    nama: ['Teras', 'Teras'], role: ['Pendukung · penggerak pasukan', 'Sokongan · penggerak pasukan'],
    asal: 'penyembuh', col: '#abd583', colH: '#527649', c2: '#65be99', acc: ['telinga', 'halo'],
    hp: 970, hpL: 100, atk: 40, atkL: 6, range: 230, atkCd: 0.82, spd: 253,
    attr: [57, 32, 82, 40], fx: ['heal', 'shield', 'summon'],
    sk: [
      runeSkill('Napas Rimba', 'Nafas Rimba', 'heal', 8, 'Pulihkan dirimu dan minion kawan di sekitar.', 'Pulihkan diri dan minion kawan sekitar.', { radius: 280, heal: 0.15, allies: 0.25 }),
      runeSkill('Kulit Lumut', 'Kulit Lumut', 'shield', 12, 'Lindungi dirimu dan minion sekitar selama 5 detik.', 'Lindungi diri dan minion sekitar selama 5 saat.', { radius: 260, shield: 0.23, guard: 5 }),
      runeSkill('Arak Rimba', 'Arak Rimba', 'banner', 35, 'Panggil 2 minion super, atau 4 dengan jawaban benar.', 'Panggil 2 minion super, atau 4 dengan jawapan betul.', { summon: true })
    ]
  }
};

Object.keys(RUNE_HEROES).forEach(function (id) {
  HEROES[id] = RUNE_HEROES[id];
  HERO_IDS.push(id);
});

function castRune(n, mult) {
  var h = G.hero, H = HEROES[h.id], effect = H.sk[n].effect;
  var a = aimDir(effect.reach || effect.shot || effect.leap || 320);
  var reach = effect.reach || effect.leap || 0;
  var step = Math.min(reach, effect.leap || 315);
  var x = reach && a.t ? a.t.x : h.x + a.x * step;
  var y = reach && a.t ? a.t.y : h.y + a.y * step;
  x = Math.max(40, Math.min(WS - 40, x));
  y = Math.max(60, Math.min(WS - 30, y));
  var damage = effect.base ? skillDmg(effect.base, n === 2 ? 1.4 : 1.05, n) : 0;
  var control = { slow: effect.slow, stun: effect.stun };
  var r = effect.radius || 140;
  if (effect.dash) {
    h.face = a.x >= 0 ? 1 : -1;
    h.dash = { vx: a.x * effect.dash / 0.2, vy: a.y * effect.dash / 0.2, t: 0.2, hits: damage ? [] : null, dmg: damage, slow: effect.slow };
    h.emp = Math.max(h.emp, effect.emp || 0);
    sfx('dash');
    return;
  }
  if (effect.leap) {
    h.leap = { x0: h.x, y0: h.y, x1: x, y1: y, t: 0, dur: 0.5, dmg: damage };
    sfx('ult');
    return;
  }
  if (effect.shot) {
    G.proj.push({ kind: 'bigarrow', x: h.x, y: h.y - 26, vx: a.x * 1000, vy: a.y * 1000, life: effect.shot / 1000, dmg: damage, src: h, team: 0, hits: [], r: 23 });
    sfx('shot');
    return;
  }
  if (effect.waves) {
    for (var i = 0; i < effect.waves; i++) {
      var kind = effect.stun ? 'mstorm' : 'volley';
      G.fx.push({ kind: kind, x: x, y: y, t: -i * 0.55, r: r, dmg: damage, last: i === effect.waves - 1 });
    }
    sfx('ult');
    return;
  }
  if (effect.shield) h.shield = Math.max(h.shield, h.max * effect.shield);
  if (effect.heal) h.hp = Math.min(h.max, h.hp + h.max * effect.heal);
  if (effect.summon) spawnAtHero('super', mult >= 1.5 ? 4 : 2, 1 + 0.25 * (h.sl[2] - 1));
  if (effect.allies || effect.guard) {
    G.units.forEach(function (unit) {
      if (unit.team !== 0 || unit.kind !== 'minion' || !alive(unit) || !nearHero(unit, r)) return;
      if (effect.allies) unit.hp = Math.min(unit.max, unit.hp + unit.max * effect.allies);
      if (effect.guard) unit.bubT = Math.max(unit.bubT || 0, effect.guard);
    });
  }
  if (damage) areaDmg(x, y, r, damage, control);
  G.fx.push({ kind: 'ring', x: x, y: y, t: 0, r: r, col: H.col });
  burst(x, y, 12, damage ? 'chip' : 'star');
  sfx(damage ? 'slam' : 'heal');
}
