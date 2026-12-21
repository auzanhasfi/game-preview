/* Halaman depan dan pintasan dari portal ke layar game yang sudah ada. */
'use strict';

var portal = document.getElementById('portal');

function renderPortal() {
  document.documentElement.lang = lang;
  document.getElementById('menu').hidden = true;
  portal.hidden = false;
  portal.innerHTML =
    '<header class="rune-nav"><a href="#" class="rune-brand" aria-label="Arena Clawd Pro">' +
    '<span class="rune-mark">' + ic('swords', 23) + '</span><span>ARENA CLAWD<small>PRO</small></span></a>' +
    '<nav aria-label="' + L('Navigasi utama', 'Navigasi utama') + '"><a href="#cara-main">' + L('Cara Main', 'Cara Bermain') +
    '</a><button id="runeTeacher">' + L('Untuk Guru', 'Untuk Guru') + '</button></nav>' +
    '<button class="rune-lang" id="runeLang" aria-label="' + L('Tukar ke Bahasa Melayu', 'Tukar ke Bahasa Indonesia') + '">' +
    (lang === 'ms' ? 'MS' : 'ID') + '</button></header>' +
    '<div class="rune-hero"><div class="rune-copy"><p class="rune-kicker">' + L('ARENA CLAWD PRO / MOBA MATEMATIKA', 'ARENA CLAWD PRO / MOBA MATEMATIK') + '</p>' +
    '<h1>RETAKAN<br><em>RUNE</em></h1><p class="rune-pitch">' +
    L('Pilih hero. Pecahkan soal untuk menghantam turret, lalu hancurkan inti lawan.', 'Pilih hero. Selesaikan soalan untuk menghentam menara, kemudian musnahkan teras lawan.') +
    '</p><div class="rune-actions"><button class="rune-primary" id="ldGo" data-uji="masuk-game">' + ic('swords', 20) + ' ' +
    (AKUN.nama ? L('Lanjut ke lobi', 'Terus ke lobi') : L('Masuk arena', 'Masuk arena')) +
    '</button><a href="#cara-main" class="rune-secondary">' + L('Cara main', 'Cara bermain') + '</a></div></div>' +
    '<p class="rune-caption"><b>' + L('Penjaga Retakan', 'Penjaga Retakan') + '</b><span>' + L('Ilustrasi dunia Arena Clawd', 'Ilustrasi dunia Arena Clawd') + '</span></p></div>' +
    '<section id="cara-main" class="rune-features" aria-label="' + L('Cara main', 'Cara bermain') + '">' +
    runeFeature('target', L('Satu atau tiga jalur', 'Satu atau tiga lorong'), L('Dorong minion, hancurkan turret, dan buka perisai inti markas.', 'Bawa minion ke hadapan, runtuhkan menara dan pecahkan perisai teras.')) +
    runeFeature('user', L(HERO_IDS.length + ' hero', HERO_IDS.length + ' hero'), L('Pilih dari enam peran dan sesuaikan build sebelum battle.', 'Pilih daripada enam peranan dan sesuaikan build sebelum berlawan.')) +
    runeFeature('zap', L('Soal jadi serangan', 'Soalan jadi serangan'), L('Jawaban benar mengaktifkan Gempur dan memperkuat ultimate.', 'Jawapan betul mengaktifkan Gempur dan menguatkan ultimate.')) +
    '</section>';
  document.getElementById('ldGo').onclick = function () {
    audioInit(); sfx('ult');
    if (AKUN.nama) mlLobi(); else mlLogin();
  };
  document.getElementById('runeTeacher').onclick = function () {
    audioInit(); mlLogin(!!AKUN.nama); document.getElementById('lgGuru').click();
  };
  document.getElementById('runeLang').onclick = function () {
    lang = lang === 'id' ? 'ms' : 'id';
    try { localStorage.setItem('arena-pro-lang', lang); } catch (error) {}
    buildMap(SET.mode); renderPortal(); document.getElementById('runeLang').focus();
  };
}
function runeFeature(icon, title, description) {
  return '<article><span>' + ic(icon, 24) + '</span><div><h2>' + title + '</h2><p>' + description + '</p></div></article>';
}
