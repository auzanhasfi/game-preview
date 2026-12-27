// Halaman contoh: tombol beli hanya menggulir ke kotak harga, tidak ada data yang dikirim.
window.META = new Proxy({}, { get: () => () => {} });
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-beli]')) document.getElementById('bayar').scrollIntoView({ behavior: 'smooth' });
  const b = e.target.closest('[data-contoh]');
  if (b) { b.textContent = 'Ini halaman contoh'; setTimeout(() => { b.textContent = 'Ambil aksesnya'; }, 1800); }
});
