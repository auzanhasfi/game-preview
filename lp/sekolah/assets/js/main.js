// Ikon: isi setiap [data-icon] dengan SVG dari icons.js
document.querySelectorAll('[data-icon]').forEach((el) => {
  const name = el.getAttribute('data-icon');
  const size = Number(el.getAttribute('data-size')) || 16;
  if (typeof Icons !== 'undefined' && Icons[name]) {
    el.innerHTML = Icons[name]({ size });
  }
});

// Tab Reguler / Pengayaan (hanya mengganti tombol aktif; konten sama)
document.querySelectorAll('.tg').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tg').forEach((b) => b.classList.remove('is-on'));
    btn.classList.add('is-on');
  });
});
