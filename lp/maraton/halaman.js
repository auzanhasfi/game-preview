// Baterai di atas mengikuti jam yang sedang dibaca.
{
  const s = [...document.querySelectorAll('.s')], $ = (i) => document.getElementById(i); let kini;
  const cek = () => {
    const a = s.filter((e) => e.getBoundingClientRect().top < innerHeight * .55).pop() || s[0];
    if (a === kini) return; kini = a; const b = +a.dataset.b;
    $('jam').textContent = a.dataset.j; $('persen').textContent = b + '%';
    $('isiB').style.transform = `scaleX(${b / 100})`; $('isiB').style.background = b < 15 ? '#c9382c' : b < 40 ? '#d98324' : '#3f8f5b';
  };
  addEventListener('scroll', cek, { passive: true }); cek();
}
