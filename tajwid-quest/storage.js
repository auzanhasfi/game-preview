/* ==========================================================================
   TAJWID QUEST — PROGRES (localStorage, tiada backend)
   ========================================================================== */

const Save = (() => {
  const KEY = "tajwid-quest-v1";

  function fresh() {
    return {
      seenOpening: false,
      coins: 0,
      crystals: 0,          // serpihan Kristal Tajwid (1 setiap bab selesai)
      chapters: {},         // { [id]: { done:true, stars:0-3, best:0-100 } }
      bossDone: false,
      bossBest: 0,
      soundOn: true,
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

  /* ---------------------------------------------------------------- BACA */
  const get = () => s;
  const coins = () => s.coins;
  const crystals = () => s.crystals;
  const soundOn = () => s.soundOn !== false;
  const seenOpening = () => !!s.seenOpening;

  function chapterState(id) {
    return s.chapters[id] || { done: false, stars: 0, best: 0 };
  }
  function isChapterDone(id) {
    return chapterState(id).done;
  }
  function doneCount() {
    return Quest.chapters.filter((c) => isChapterDone(c.id)).length;
  }
  function allChaptersDone() {
    return doneCount() >= Quest.chapters.length;
  }
  function totalStars() {
    return Quest.chapters.reduce((n, c) => n + chapterState(c.id).stars, 0);
  }

  /* Bab dibuka mengikut urutan; bab pertama sentiasa terbuka. */
  function isChapterUnlocked(index) {
    if (index <= 0) return true;
    return isChapterDone(Quest.chapters[index - 1].id);
  }
  function isBossUnlocked() {
    return allChaptersDone();
  }
  function nextChapterIndex() {
    for (let i = 0; i < Quest.chapters.length; i++) {
      if (!isChapterDone(Quest.chapters[i].id)) return i;
    }
    return -1; // semua selesai → boss
  }

  const rank = () => Quest.rankFor(doneCount() + (s.bossDone ? 1 : 0));

  /* --------------------------------------------------------------- TULIS */
  function markOpeningSeen() { s.seenOpening = true; save(); }

  function addCoins(n) { s.coins += n; save(); }

  function finishChapter(id, { stars, pct }) {
    const prev = chapterState(id);
    const firstTime = !prev.done;
    s.chapters[id] = {
      done: true,
      stars: Math.max(prev.stars, stars),
      best: Math.max(prev.best, pct),
    };
    if (firstTime) s.crystals += 1;
    save();
    return firstTime;
  }

  function finishBoss(pct) {
    const firstTime = !s.bossDone;
    s.bossDone = true;
    s.bossBest = Math.max(s.bossBest, pct);
    /* serpihan terakhir — Kristal Tajwid pulih sepenuhnya (6/6) */
    if (firstTime) s.crystals += 1;
    save();
    return firstTime;
  }
  const bossDone = () => s.bossDone;
  const bossBest = () => s.bossBest;

  function setSound(v) { s.soundOn = !!v; save(); }

  function reset() { s = fresh(); save(); }

  return {
    get, coins, crystals, soundOn, seenOpening,
    chapterState, isChapterDone, doneCount, allChaptersDone, totalStars,
    isChapterUnlocked, isBossUnlocked, nextChapterIndex, rank,
    markOpeningSeen, addCoins, finishChapter, finishBoss, bossDone, bossBest,
    setSound, reset,
  };
})();
