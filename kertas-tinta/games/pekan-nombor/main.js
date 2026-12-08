"use strict";

const tiles = [
  ["Mula", "⚑", "mula"], ["Lorong Herba", "🌱", "daerah", 0],
  ["Taman Bunga", "🌷", "daerah", 0], ["Cabaran", "➗", "cabaran"],
  ["Kebun Madu", "🍯", "daerah", 0], ["Pesta Pekan", "🎉", "bonus"],
  ["Gerai Buah", "🍊", "daerah", 1], ["Dataran Seni", "🎨", "daerah", 1],
  ["Cabaran", "✖", "cabaran"], ["Kedai Roti", "🥐", "daerah", 1],
  ["Tabung Pekan", "💰", "bonus"], ["Jeti Bulan", "⛵", "daerah", 2],
  ["Bukit Bintang", "🌙", "daerah", 2], ["Cabaran", "➕", "cabaran"],
  ["Teluk Angkasa", "🔭", "daerah", 2], ["Kapal Harta", "🛶", "bonus"],
  ["Pasar Tepi Air", "🧺", "daerah", 1], ["Dataran Ilmu", "📚", "daerah", 2],
  ["Cabaran", "➖", "cabaran"], ["Taman Hijau", "🌳", "daerah", 0]
];
const landmarks = [
  { name: "Rumah Hijau", icon: "🌿", cost: 180, rent: 24 },
  { name: "Pasar Sungai", icon: "🏘️", cost: 260, rent: 32 },
  { name: "Balai Cerap", icon: "🔭", cost: 340, rent: 40 }
];
const levels = { mudah: "Mudah", sedang: "Sederhana", sulit: "Sukar" };
const pipPositions = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
const key = "pekan-nombor-v1";
const $ = (id) => document.getElementById(id);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion.matches ? 0 : ms));
const count = new Intl.NumberFormat("ms-MY");
const newGame = (level = "sedang", sound = false) => ({
  level, sound, coins: 120, streak: 0, best: 0, correct: 0, attempts: 0,
  position: 0, rolls: 0, die: 5, built: [], pending: null
});

function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Object.hasOwn(levels, saved.level) && tiles[saved.position] &&
        pipPositions[saved.die]?.length && Number.isInteger(saved.coins) && Array.isArray(saved.built)) {
      return { ...newGame(), ...saved };
    }
  } catch { /* Storage may be unavailable. */ }
  return newGame();
}

let game = loadGame();
let moving = false;
let audio;
const cellElements = [];
const buildingButtons = [];
const tileCoordinates = [
  ...Array.from({ length: 6 }, (_, i) => [6, 1 + i]),
  ...Array.from({ length: 5 }, (_, i) => [5 - i, 6]),
  ...Array.from({ length: 5 }, (_, i) => [1, 5 - i]),
  ...Array.from({ length: 4 }, (_, i) => [2 + i, 1])
];

function save() {
  try { localStorage.setItem(key, JSON.stringify(game)); }
  catch { /* The current session stays playable. */ }
}

function chime(notes) {
  if (!game.sound) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audio ??= new Audio();
  audio.resume().catch(() => {});
  notes.forEach((frequency, i) => {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const start = audio.currentTime + i * 0.075;
    tone.type = "sine";
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.13, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.17);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.18);
  });
}

function makeBoard() {
  tiles.forEach(([name, icon, type, district], i) => {
    const cell = document.createElement("div");
    cell.className = "tile";
    cell.dataset.type = type;
    cell.style.gridArea = tileCoordinates[i].join(" / ");
    const words = name.split(" ");
    cell.innerHTML = '<span class="tile-symbol" aria-hidden="true">' + icon +
      '</span><span class="tile-name">' + words.shift() +
      (words.length ? "<small>" + words.join(" ") + "</small>" : "") + "</span>";
    cell.title = district === undefined ? name : name + " · " + landmarks[district].name;
    $("board").append(cell);
    cellElements.push(cell);
  });
}

function makeLandmarks() {
  landmarks.forEach((landmark, index) => {
    const row = document.createElement("div");
    row.className = "building";
    row.innerHTML = '<span class="building-art" aria-hidden="true">' + landmark.icon +
      '</span><div><strong>' + landmark.name + '</strong><small>Sewa +' + landmark.rent +
      ' syiling</small></div><button type="button"></button>';
    const button = row.querySelector("button");
    button.addEventListener("click", () => build(index));
    $("buildings").append(row);
    buildingButtons.push(button);
  });
}

function drawDice(value) {
  $("dice").setAttribute("aria-label", "Dadu menunjukkan " + value);
  $("dice").replaceChildren(...pipPositions[value].map((position) => {
    const pip = document.createElement("b");
    pip.style.gridArea = (Math.ceil(position / 3)) + " / " + ((position - 1) % 3 + 1);
    return pip;
  }));
}

function drawToken(position) {
  cellElements.forEach((cell, index) => {
    cell.classList.toggle("active", index === position);
    cell.setAttribute("aria-current", index === position ? "location" : "false");
    cell.classList.toggle("owned", game.built.includes(tiles[index][3]));
  });
  cellElements[position].append($("token"));
}

function render() {
  const won = game.built.length === landmarks.length;
  $("coins").textContent = count.format(game.coins);
  $("streak").textContent = count.format(game.streak);
  $("level").textContent = "Tahap " + levels[game.level];
  $("progress").value = game.built.length;
  $("progress-count").textContent = game.built.length + " / " + landmarks.length;
  $("roll").disabled = moving || !!game.pending;
  $("roll-label").textContent = won ? "Lihat keputusan" : game.pending ? "Jawab soalan" : "Baling dadu";
  $("sound").setAttribute("aria-pressed", String(game.sound));
  $("sound").title = game.sound ? "Senyapkan bunyi" : "Hidupkan bunyi";
  $("sound").innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3"/>' +
    (game.sound ? '<path d="M15 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>' : '<path d="m16 10 5 5m0-5-5 5"/>') + "</svg>";
  drawDice(game.die);
  drawToken(game.position);
  landmarks.forEach((landmark, index) => {
    const built = game.built.includes(index);
    const button = buildingButtons[index];
    button.textContent = built ? "✓ Siap" : "◈ " + landmark.cost;
    button.setAttribute("aria-label", built ? landmark.name + " siap" : "Bina " + landmark.name + " dengan " + landmark.cost + " syiling");
    button.disabled = moving || !!game.pending || built || game.coins < landmark.cost;
  });
}

function setTurn(title, message) {
  $("turn-title").textContent = title;
  $("turn-status").textContent = message;
}

function restoreTurn() {
  if (game.built.length === landmarks.length) {
    setTurn("Pekan anda siap!", "Ketiga-tiga mercu tanda sudah dibina.");
  } else if (game.pending) {
    setTurn(tiles[game.position][0], "Jawab soalan di tengah papan untuk menamatkan giliran.");
    showChallenge(false);
  } else if (game.rolls) {
    setTurn(tiles[game.position][0], "Bina mercu tanda atau baling dadu untuk bergerak lagi.");
  }
}

async function roll() {
  if (moving || game.pending) return;
  if (game.built.length === landmarks.length) {
    showResults();
    return;
  }
  moving = true;
  render();
  setTurn("Dadu berpusing…", "Lihat di petak mana anda akan berhenti.");
  $("dice").classList.add("rolling");
  const die = Math.floor(Math.random() * 6) + 1;
  chime([380, 460]);
  for (let i = 0; i < 5; i++) {
    drawDice(Math.floor(Math.random() * 6) + 1);
    await wait(64);
  }
  $("dice").classList.remove("rolling");
  drawDice(die);
  let next = game.position;
  let base = 0;
  for (let i = 0; i < die; i++) {
    next = (next + 1) % tiles.length;
    if (next === 0) base += 45;
    drawToken(next);
    await wait(105);
  }

  const [name, , type, district] = tiles[next];
  if (type === "bonus") base += 35;
  if (game.built.includes(district)) base += landmarks[district].rent;
  const question = buatSoal(type === "cabaran" && game.level === "sedang" ? "sulit" : game.level);
  game.position = next;
  game.die = die;
  game.rolls++;
  game.coins += base;
  game.pending = {
    question, base, value: type === "cabaran" ? 75 : 55, picked: null, earned: 0
  };
  moving = false;
  save();
  render();
  setTurn(name, (base ? "+" + base + " syiling daripada papan. " : "") + "Jawab soalan di tengah papan.");
  showChallenge(true);
}

function showChallenge(focusHeading) {
  const pending = game.pending;
  const { question, picked, earned } = pending;
  $("challenge").hidden = false;
  $("challenge-label").textContent = "CABARAN MATEMATIK · +" + pending.value + " SYILING";
  $("question").textContent = question.teks + " = ?";
  $("answers").replaceChildren(...question.pilihan.map((value, index) => {
    const answer = document.createElement("button");
    answer.type = "button";
    answer.textContent = value;
    answer.disabled = picked !== null;
    if (picked !== null && index === question.benar) answer.classList.add("correct");
    if (picked === index && index !== question.benar) answer.classList.add("wrong");
    answer.addEventListener("click", () => choose(index));
    return answer;
  }));
  $("feedback").replaceChildren();
  if (picked !== null) {
    const correct = picked === question.benar;
    const explanation = correct ? "Betul! +" + earned + " syiling." : "Jawapan betul ialah " + question.jwb + ".";
    $("feedback").append(explanation);
    const next = document.createElement("button");
    next.type = "button";
    next.className = "action";
    next.textContent = "Teruskan →";
    next.addEventListener("click", finishTurn);
    $("feedback").append(next);
    if (focusHeading) next.focus({ preventScroll: true });
  } else if (focusHeading) {
    $("challenge").scrollIntoView({ block: "nearest", behavior: "instant" });
    $("question").focus({ preventScroll: true });
  }
}

function choose(index) {
  const pending = game.pending;
  if (!pending || pending.picked !== null) return;
  pending.picked = index;
  game.attempts++;
  if (index === pending.question.benar) {
    game.correct++;
    game.streak++;
    game.best = Math.max(game.best, game.streak);
    pending.earned = pending.value + (game.streak % 3 === 0 ? 25 : 0);
    game.coins += pending.earned;
    chime([523, 659, 784]);
  } else {
    game.streak = 0;
    pending.earned = 12;
    game.coins += pending.earned;
    chime([330, 247]);
  }
  save();
  render();
  showChallenge(true);
}

function finishTurn() {
  const earned = game.pending.earned;
  const correct = game.pending.picked === game.pending.question.benar;
  game.pending = null;
  save();
  render();
  $("challenge").hidden = true;
  setTurn(tiles[game.position][0], correct ?
    "+" + earned + " syiling. Bina mercu tanda atau teruskan." :
    "+12 syiling usaha. Cuba lagi pada giliran seterusnya.");
  $("roll").focus();
}

function build(index) {
  const landmark = landmarks[index];
  if (moving || game.pending || game.built.includes(index) || game.coins < landmark.cost) return;
  game.coins -= landmark.cost;
  game.built.push(index);
  save();
  render();
  chime([440, 554, 659, 880]);
  if (game.built.length === landmarks.length) {
    restoreTurn();
    showResults();
  } else {
    setTurn(landmark.name + " siap!", "Singgah di daerahnya untuk mengutip sewa.");
    $("roll").focus();
  }
}

function openDialog(title, content) {
  $("dialog-title").textContent = title;
  $("dialog-body").innerHTML = content;
  if (!$("dialog").open) $("dialog").showModal();
}

function confirmRestart(level) {
  openDialog("Mulakan semula?", '<p>Ini akan memulakan permainan baharu dan memadam kemajuan pekan ini.</p><button class="action" type="button" id="confirm-reset">Mula permainan baharu</button>');
  $("confirm-reset").addEventListener("click", () => {
    game = newGame(level, game.sound);
    save();
    $("dialog").close();
    $("challenge").hidden = true;
    setTurn("Sedia untuk bermula?", "Baling dadu untuk bergerak di papan.");
    render();
    $("roll").focus();
  });
}

function showResults() {
  openDialog("Pekan anda siap!", "<p>Anda sudah membina ketiga-tiga mercu tanda.</p><p><strong>" +
    game.correct + " / " + game.attempts + "</strong> jawapan betul · <strong>" + game.best +
    "</strong> siri betul terbaik</p><button class='action' type='button' id='play-again'>Main lagi</button>");
  $("play-again").addEventListener("click", () => confirmRestart(game.level));
}

$("roll").addEventListener("click", roll);
$("sound").addEventListener("click", () => {
  game.sound = !game.sound;
  save();
  render();
  chime([440, 550]);
});
$("help").addEventListener("click", () => openDialog("Cara main", `<ol>
  <li>Baling dadu. Bidak bintang bergerak mengelilingi pekan.</li>
  <li>Jawab soalan di tengah papan untuk mendapat syiling. Setiap tiga jawapan betul berturut-turut memberi 25 syiling tambahan.</li>
  <li>Gunakan syiling untuk membina mercu tanda. Apabila anda singgah di daerah milik mercu tanda itu, anda mengutip sewa.</li>
  <li>Bina Rumah Hijau, Pasar Sungai dan Balai Cerap untuk menang.</li>
</ol>`));
$("settings").addEventListener("click", () => {
  openDialog("Tetapan", `<label for="difficulty">Tahap soalan<select id="difficulty">
    <option value="mudah">Mudah · Tambah dan tolak</option>
    <option value="sedang">Sederhana · Tambah, tolak dan darab</option>
    <option value="sulit">Sukar · Darab, bahagi dan operasi bergabung</option>
  </select></label><button class="action secondary" type="button" id="restart">Mulakan semula</button>`);
  $("difficulty").value = game.level;
  $("difficulty").addEventListener("change", (event) => {
    game.level = event.target.value;
    save();
    render();
  });
  $("restart").disabled = moving;
  $("restart").addEventListener("click", () => confirmRestart(game.level));
});

makeBoard();
makeLandmarks();
render();
restoreTurn();
