/* ==========================================================================
   BAHASA QUEST — PENYIMPANAN PROGRES (localStorage, 100% luar talian)
   ========================================================================== */

const Save = (() => {
  const KEY = "bahasa-quest-v1";

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function fresh() {
    return {
      studentName: "Pelajar Hebat",
      seenOpening: false,
      coins: 0,
      crystals: 0,
      chapters: {},         // { [id]: { done, stars, best } }
      bossDone: false,
      bossBest: 0,
      soundOn: true,
      streak: 1,
      lastDay: todayKey(),
      totalAnswered: 0,
      totalCorrect: 0,
      wrongIds: [],         // senarai uid soalan yang pernah salah untuk ulang kaji
      quizHistory: [],      // [{ date, title, score, total, pct }]
    };
  }

  let s;
  try {
    const raw = localStorage.getItem(KEY);
    s = raw ? { ...fresh(), ...JSON.parse(raw) } : fresh();
  } catch (e) {
    s = fresh();
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* abaikan */ }
  }

  // Kemas kini streak harian
  (function touchDay() {
    const t = todayKey();
    if (s.lastDay !== t) {
      const y = new Date(Date.now() - 86400000);
      const yk = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
      s.streak = (s.lastDay === yk) ? (s.streak || 0) + 1 : 1;
      s.lastDay = t;
      save();
    }
  })();

  const get = () => s;
  const studentName = () => s.studentName || "Pelajar Hebat";
  const coins = () => s.coins || 0;
  const crystals = () => s.crystals || 0;
  const streak = () => s.streak || 1;
  const soundOn = () => s.soundOn !== false;
  const seenOpening = () => !!s.seenOpening;
  const wrongIds = () => s.wrongIds || [];
  const quizHistory = () => s.quizHistory || [];

  function chapterState(id) {
    return s.chapters[id] || { done: false, stars: 0, best: 0 };
  }
  function isChapterDone(id) { return !!chapterState(id).done; }
  function doneCount() { return Quest.chapters.filter((c) => isChapterDone(c.id)).length; }
  function allChaptersDone() { return doneCount() >= Quest.chapters.length; }
  function totalStars() { return Quest.chapters.reduce((n, c) => n + chapterState(c.id).stars, 0); }

  /* Semua bab boleh diakses atau ikut urutan? Dalam mod pendidikan pelajar,
     bab pertama terbuka & semua bab lain juga boleh dicuba terus dari Kuiz Pantas,
     manakala Peta Misi membuka bab mengikut urutan atau terus jika mahu cuba!
     Untuk mesra pelajar seperti Akidah Kita + Tajwid Quest: kita buka Bab 1 dahulu
     dan buka bab seterusnya apabila selesai, atau pelajar boleh buka terus di tab Kuiz! */
  function isChapterUnlocked(index) {
    if (index <= 0) return true;
    return isChapterDone(Quest.chapters[index - 1].id);
  }
  function isBossUnlocked() { return allChaptersDone(); }

  function nextChapterIndex() {
    for (let i = 0; i < Quest.chapters.length; i++) {
      if (!isChapterDone(Quest.chapters[i].id)) return i;
    }
    return -1;
  }

  const rank = () => Quest.rankFor(doneCount() + (s.bossDone ? 1 : 0));

  function accuracy() {
    if (!s.totalAnswered) return 0;
    return Math.round((s.totalCorrect / s.totalAnswered) * 100);
  }

  function setStudentName(name) {
    const clean = String(name || "").trim().slice(0, 24);
    s.studentName = clean || "Pelajar Hebat";
    save();
  }

  function markOpeningSeen() { s.seenOpening = true; save(); }
  function addCoins(n) { s.coins = (s.coins || 0) + n; save(); }

  function recordAnswer(uid, isCorrect) {
    s.totalAnswered = (s.totalAnswered || 0) + 1;
    if (isCorrect) {
      s.totalCorrect = (s.totalCorrect || 0) + 1;
      if (uid) s.wrongIds = (s.wrongIds || []).filter((x) => x !== uid);
    } else if (uid) {
      if (!s.wrongIds) s.wrongIds = [];
      if (s.wrongIds.indexOf(uid) < 0) s.wrongIds.push(uid);
    }
    save();
  }

  function recordQuickQuiz(title, score, total) {
    const pct = total ? Math.round((score / total) * 100) : 0;
    if (!s.quizHistory) s.quizHistory = [];
    s.quizHistory.unshift({ date: todayKey(), title, score, total, pct });
    s.quizHistory = s.quizHistory.slice(0, 15);
    save();
  }

  function finishChapter(id, { stars, pct }) {
    const prev = chapterState(id);
    const firstTime = !prev.done;
    s.chapters[id] = {
      done: true,
      stars: Math.max(prev.stars, stars),
      best: Math.max(prev.best, pct),
    };
    if (firstTime) s.crystals = Math.min(6, (s.crystals || 0) + 1);
    save();
    return firstTime;
  }

  function finishBoss(pct) {
    const firstTime = !s.bossDone;
    s.bossDone = true;
    s.bossBest = Math.max(s.bossBest || 0, pct);
    if (firstTime) s.crystals = Math.min(6, (s.crystals || 0) + 1);
    save();
    return firstTime;
  }

  const bossDone = () => !!s.bossDone;
  const bossBest = () => s.bossBest || 0;

  function setSound(v) { s.soundOn = !!v; save(); }
  function reset() {
    const name = studentName();
    s = fresh();
    s.studentName = name;
    save();
  }

  return {
    get, studentName, coins, crystals, streak, soundOn, seenOpening, wrongIds, quizHistory,
    chapterState, isChapterDone, doneCount, allChaptersDone, totalStars,
    isChapterUnlocked, isBossUnlocked, nextChapterIndex, rank, accuracy,
    setStudentName, markOpeningSeen, addCoins, recordAnswer, recordQuickQuiz,
    finishChapter, finishBoss, bossDone, bossBest, setSound, reset,
  };
})();
