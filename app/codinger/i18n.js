/* UI strings. English is the default; Malay (ms) is the secondary track. */
const STRINGS = {
  appName:        { en: 'codinger', ms: 'codinger' },
  tagline:        { en: 'LEARN VIBE CODING', ms: 'BELAJAR VIBE CODING' },

  navHome:        { en: 'HOME', ms: 'UTAMA' },
  navMap:         { en: 'MAP', ms: 'PETA' },
  navCode:        { en: 'CODE', ms: 'KOD' },
  navRank:        { en: 'RANK', ms: 'RANK' },
  navYou:         { en: 'YOU', ms: 'ANDA' },

  greeting:       { en: 'Hey {name},\nkeep the vibe.', ms: 'Hai {name},\nkekalkan vibe.' },
  resume:         { en: 'Resume', ms: 'Sambung' },
  start:          { en: 'Start', ms: 'Mula' },
  steps:          { en: '{a} / {b} STEPS', ms: '{a} / {b} LANGKAH' },
  dailyQuests:    { en: 'DAILY QUESTS', ms: 'MISI HARIAN' },
  questLessons:   { en: 'Finish 3 lessons', ms: 'Habiskan 3 pelajaran' },
  questShip:      { en: 'Ship one mini app', ms: 'Hantar satu mini app' },
  questPerfect:   { en: 'One perfect quiz set', ms: 'Satu set kuiz sempurna' },
  streakDays:     { en: '{n} day streak', ms: 'streak {n} hari' },
  xpLabel:        { en: 'XP', ms: 'XP' },

  mapTitle:       { en: 'VIBE MAP', ms: 'PETA VIBE' },
  unitOf:         { en: 'UNIT {a} / {b}', ms: 'UNIT {a} / {b}' },
  lessonsDone:    { en: '{n} lessons · done', ms: '{n} pelajaran · siap' },
  lessonsCount:   { en: '{n} lessons', ms: '{n} pelajaran' },
  inProgress:     { en: 'IN PROGRESS', ms: 'SEDANG BERJALAN' },
  locked:         { en: 'locked', ms: 'terkunci' },
  lockedCaps:     { en: 'LOCKED', ms: 'TERKUNCI' },
  bossProject:    { en: 'Boss project: portfolio site', ms: 'Projek bos: laman portfolio' },
  unitSix:        { en: 'UNIT 6', ms: 'UNIT 6' },
  finishPrev:     { en: 'Finish the unit before this one to unlock it.', ms: 'Habiskan unit sebelum ini untuk membukanya.' },

  continueBtn:    { en: 'Continue', ms: 'Teruskan' },
  checkBtn:       { en: 'Check', ms: 'Semak' },
  hintBtn:        { en: 'Hint', ms: 'Petunjuk' },
  runBtn:         { en: 'Run it', ms: 'Jalankan' },
  nextLesson:     { en: 'Next lesson', ms: 'Pelajaran seterusnya' },
  backToMap:      { en: 'Back to map', ms: 'Kembali ke peta' },
  skipBtn:        { en: 'Skip for now', ms: 'Langkau dahulu' },
  dragBlock:      { en: 'DRAG A BLOCK', ms: 'SERET SATU BLOK' },
  tapBlock:       { en: 'TAP A BLOCK', ms: 'KETUK SATU BLOK' },
  correctMsg:     { en: 'Correct.', ms: 'Betul.' },
  wrongMsg:       { en: 'Not quite.', ms: 'Belum tepat.' },
  tryAnother:     { en: 'Pick a different block.', ms: 'Pilih blok lain.' },
  hintText:       { en: 'Eliminate anything that cannot be checked by another person.', ms: 'Buang apa-apa yang tak boleh disemak oleh orang lain.' },

  resultStreak:   { en: '{n} day\nstreak!', ms: 'streak\n{n} hari!' },
  resultBlurb:    { en: 'Lesson complete. You out-shipped {p}% of your cohort today.', ms: 'Pelajaran selesai. Anda mendahului {p}% kohort anda hari ini.' },
  statXp:         { en: 'XP', ms: 'XP' },
  statCorrect:    { en: 'CORRECT', ms: 'BETUL' },
  statTime:       { en: 'TIME', ms: 'MASA' },
  shareClass:     { en: 'SHARE WITH CLASS', ms: 'KONGSI DENGAN KELAS' },
  shareCopied:    { en: 'RESULT COPIED', ms: 'KEPUTUSAN DISALIN' },

  lbTitle:        { en: 'Cohort\nleaderboard', ms: 'Papan\nkedudukan' },
  lbWeek:         { en: 'WEEK', ms: 'MINGGU' },
  lbMonth:        { en: 'MONTH', ms: 'BULAN' },
  lbAll:          { en: 'ALL TIME', ms: 'SEPANJANG MASA' },
  lbYou:          { en: 'You', ms: 'Anda' },
  lbToRank:       { en: '{n} XP TO RANK #{r}', ms: '{n} XP KE RANK #{r}' },
  lbTop:          { en: 'YOU ARE #1 — HOLD IT', ms: 'ANDA #1 — KEKALKAN' },

  profileLevel:   { en: "CS '27 · LEVEL {n} SHIPPER", ms: "CS '27 · TAHAP {n} SHIPPER" },
  totalXp:        { en: 'TOTAL XP', ms: 'JUMLAH XP' },
  streakCaps:     { en: 'STREAK', ms: 'STREAK' },
  shippedCaps:    { en: 'SHIPPED', ms: 'DIHANTAR' },
  achievements:   { en: 'ACHIEVEMENTS', ms: 'PENCAPAIAN' },
  thisWeek:       { en: 'THIS WEEK', ms: 'MINGGU INI' },

  shopTitle:      { en: 'Power-ups', ms: 'Kuasa tambahan' },
  buy:            { en: 'Buy', ms: 'Beli' },
  bought:         { en: 'OWNED', ms: 'DIMILIKI' },
  notEnoughXp:    { en: 'NOT ENOUGH XP', ms: 'XP TAK CUKUP' },
  purchased:      { en: 'Power-up added.', ms: 'Kuasa tambahan ditambah.' },

  settings:       { en: 'Settings', ms: 'Tetapan' },
  language:       { en: 'LANGUAGE', ms: 'BAHASA' },
  langEn:         { en: 'ENGLISH', ms: 'ENGLISH' },
  langMs:         { en: 'MELAYU', ms: 'MELAYU' },
  reminders:      { en: 'REMINDERS', ms: 'PERINGATAN' },
  dailyPing:      { en: 'Daily practice ping', ms: 'Peringatan latihan harian' },
  streakAlert:    { en: 'Streak at risk alert', ms: 'Amaran streak terancam' },
  cohortActivity: { en: 'Cohort activity', ms: 'Aktiviti kohort' },
  reminderTime:   { en: 'Reminder time', ms: 'Masa peringatan' },
  soundFx:        { en: 'Sound effects', ms: 'Kesan bunyi' },
  inbox:          { en: 'INBOX', ms: 'PETI MASUK' },
  manageAccount:  { en: 'Reset progress', ms: 'Set semula kemajuan' },
  logOut:         { en: 'Log out', ms: 'Log keluar' },
  resetConfirm:   { en: 'Tap again to erase all progress.', ms: 'Ketuk sekali lagi untuk padam semua kemajuan.' },
  resetDone:      { en: 'Progress reset.', ms: 'Kemajuan diset semula.' },

  emptyTitle:     { en: 'Nothing shipped\nyet', ms: 'Belum ada\nhantaran' },
  emptyBody:      { en: 'Your projects will show up here once you finish your first build mission.', ms: 'Projek anda akan muncul di sini selepas anda habiskan misi binaan pertama.' },
  startMission:   { en: 'Start mission 01', ms: 'Mula misi 01' },
  outOfHearts:    { en: 'Out of hearts', ms: 'Nyawa habis' },
  outOfHeartsBody:{ en: 'Refill now, or wait {m} minutes for one heart to come back.', ms: 'Isi semula sekarang, atau tunggu {m} minit untuk satu nyawa kembali.' },
  refillFor:      { en: 'Refill for 150 XP', ms: 'Isi semula 150 XP' },
  practiceInstead:{ en: 'Practice instead', ms: 'Berlatih sahaja' },
  connLost:       { en: 'CONNECTION LOST? PULL TO RETRY', ms: 'SAMBUNGAN HILANG? TARIK UNTUK CUBA LAGI' },

  kitTitle:       { en: 'UI Kit', ms: 'UI Kit' },
  kitSub:         { en: 'The system this app is built from.', ms: 'Sistem yang membina app ini.' },
  openKit:        { en: 'UI KIT', ms: 'UI KIT' },
  backToApp:      { en: 'BACK TO APP', ms: 'KEMBALI KE APP' },
  colorSec:       { en: 'COLOR', ms: 'WARNA' },
  typeSec:        { en: 'TYPE', ms: 'TAIP' },
  compSec:        { en: 'COMPONENTS', ms: 'KOMPONEN' },
  screensSec:     { en: 'SCREENS', ms: 'SKRIN' }
};

let LANG = 'en';

function t(key, vars) {
  const entry = STRINGS[key];
  let s = entry ? (entry[LANG] || entry.en) : key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
function tx(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[LANG] || obj.en || '';
}
