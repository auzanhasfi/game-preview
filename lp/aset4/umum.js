// Dipakai keempat halaman: klip hanya diputar saat terlihat, tombol beli melayang di HP.
{
  const pelan = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const lihat = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: ya }) => {
    if (!ya) return v.pause();
    if (!v.src) v.src = v.dataset.src;
    if (!pelan) v.play().catch(() => {});
  }), { rootMargin: '80px' });
  window.pantauKlip = (akar) => akar.querySelectorAll('video[data-src]').forEach((v) => lihat.observe(v));
  pantauKlip(document);

  const bilah = document.querySelector('.bilah'), awal = document.querySelector('[data-awal]'), bayar = document.getElementById('bayar');
  const cek = () => {
    const b = bayar.getBoundingClientRect();
    bilah.classList.toggle('tampil', awal.getBoundingClientRect().bottom < 0 && (b.top > innerHeight || b.bottom < 0));
  };
  addEventListener('scroll', cek, { passive: true }); cek();
}
