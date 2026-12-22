/* Pembuka BM. Guna: /ms/?g=<id>
   1. Tetapkan bahasa simpanan game kepada Bahasa Malaysia.
   2. Buka game dalam bingkai penuh, dan sorok pilihan bahasa Indonesia.
   Fail asal game tidak diubah. */
(function () {
  var K = 'kertas-tinta/games/';
  /* id: [folder, kunci simpanan, medan JSON (kosong = teks biasa), nilai BM] */
  var G = {
    'rectify': ['rectify/', 'rectify-language', '', 'ms-MY'],
    'rectify-kota': ['rectify-kota/', 'rectify-language', '', 'ms-MY'],
    'rectify-desa': ['rectify-desa/', 'rectify-language', '', 'ms-MY'],
    'arena-clawd-pro': [K + 'arena-clawd-pro/', 'arena-pro-lang'],
    'arena-astral': ['arena-astral/', 'arena-pro-lang'],
    'retakan-rune': ['retakan-rune/', 'arena-pro-lang'],
    'dunia-clawd': [K + 'dunia-clawd/', 'dunia-clawd-v1', 'bahasa'],
    'lari-clawd': [K + 'lari-clawd/', 'lari-clawd-bahasa'],
    'mahkota-clawd': [K + 'mahkota-clawd/', 'mahkota-clawd-bahasa'],
    'clawd-vs-zombi': [K + 'clawd-vs-zombi/', 'clawd-vs-zombi-bahasa'],
    'potong-tali-clawd': [K + 'potong-tali-clawd/', 'potong-tali-clawd', 'lang'],
    'catur-ajaib-clawd': [K + 'catur-ajaib-clawd/', 'catur-ajaib-bahasa'],
    'turbo-clawd': [K + 'turbo-clawd/', 'turbo-clawd-v1', 'bhs'],
    'pinball-clawd': [K + 'pinball-clawd/', 'pinball-clawd-v1', 'bhs'],
    'bola-hamster-clawd': [K + 'bola-hamster-clawd/', 'hb-lang'],
    'clawd-kilat': ['app/clawd-kilat/', 'clawd-kilat-v1', 'bhs'],
    'codinger': ['app/codinger/', 'codinger.v1', 'lang'],
    'kido-koda': ['app/kido-koda/', 'kido-lang'],
    'susun-syiling': ['app/susun-syiling/', 'susunSyiling.v1', 'bahasa'],
    'gabung-nombor': ['app/gabung-nombor/', 'gg.lang'],
    'kedai-pantas': ['app/kedai-pantas/', 'kedaipantas.v1.lang'],
    'letus-gelembung': ['app/letus-gelembung/', 'ctg.lang'],
    'rebut-wilayah': ['app/rebut-wilayah/', 'rw.v1', 'bahasa'],
    'gemi-tangram': ['app/gemi-tangram/', 'tg.lang'],
    'teka-ejaan-harian': ['app/teka-ejaan-harian/', 'teja-v1', 'lang'],
    'menara-si-bulat': ['app/menara-si-bulat/', 'jt.lang']
  };
  var g = new URLSearchParams(location.search).get('g');
  var a = Object.prototype.hasOwnProperty.call(G, g) ? G[g] : null;
  if (!a) { document.getElementById('tunggu').textContent = 'Game ini tidak dijumpai.'; return; }
  var ms = a[3] || 'ms', tiadaSimpanan = false;
  try {
    if (a[2]) {
      var o = {};
      try { o = JSON.parse(localStorage.getItem(a[1]) || '{}') || {}; } catch (e) {}
      o[a[2]] = ms;
      if (g === 'potong-tali-clawd' && !o.stars) o.stars = [];
      localStorage.setItem(a[1], JSON.stringify(o));
    } else localStorage.setItem(a[1], ms);
  } catch (e) { tiadaSimpanan = true; }

  var f = document.createElement('iframe');
  f.title = 'Game';
  f.allow = 'autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-write';
  f.allowFullscreen = true;
  if (!tiadaSimpanan) f.src = '../' + a[0];
  else sandaran();
  document.body.appendChild(f);

  /* Sandaran jika pelayar menyekat simpanan: muatkan game bersama simpanan sementara yang sudah ditetapkan kepada BM */
  function sandaran() {
    var asas = new URL('../' + a[0], location.href).href, mula = {}, o = {};
    if (a[2]) { o[a[2]] = ms; if (g === 'potong-tali-clawd') o.stars = []; mula[a[1]] = JSON.stringify(o); } else mula[a[1]] = ms;
    var skrip = '(function(){var s=' + JSON.stringify(mula) + ',p={getItem:function(k){return Object.prototype.hasOwnProperty.call(s,k)?s[k]:null},setItem:function(k,v){s[k]=String(v)},removeItem:function(k){delete s[k]},clear:function(){s={}},key:function(i){return Object.keys(s)[i]||null},get length(){return Object.keys(s).length}};try{Object.defineProperty(window,"localStorage",{value:p,configurable:true})}catch(e){}})()';
    fetch(asas).then(function (r) { return r.text(); }).then(function (h) {
      f.srcdoc = h.replace(/<head[^>]*>/i, function (m) { return m + '<base href="' + asas + '"><script>' + skrip + '<\/script>'; });
    }).catch(function () { f.src = asas; });
  }

  var INDO = /^((tukar ke )?(bahasa )?indonesia|id)$/i, SATU = '#btnLang,#btn-bahasa,#bBahasa';
  function sorok(d) {
    d.querySelectorAll('button,option,label,a,[role=button],[role=radio],[data-lang],[data-bhs]').forEach(function (e) {
      var l = e.getAttribute('aria-label') || '';
      if (l === 'Kecepatan') e.setAttribute('aria-label', 'Kelajuan');
      if (e.matches(SATU) || INDO.test((e.textContent || '').trim()) || INDO.test(l.trim())) {
        if (e.tagName === 'OPTION') { if (!e.selected) e.remove(); }
        else if (e.style.display !== 'none') e.style.setProperty('display', 'none', 'important');
      }
    });
  }
  var d0 = null;
  function pasang() {
    var d; try { d = f.contentDocument; } catch (e) { return; }
    if (!d || !d.body || d === d0 || (d.URL === 'about:blank')) return;
    d0 = d; sorok(d);
    var tunda = 0;
    new f.contentWindow.MutationObserver(function () { if (!tunda) tunda = setTimeout(function () { tunda = 0; sorok(d); }, 60); }).observe(d.body, { childList: true, subtree: true });
  }
  var j = setInterval(pasang, 60);
  f.addEventListener('load', function () { pasang(); clearInterval(j); try { document.title = f.contentDocument.title || 'Game'; f.contentWindow.focus(); } catch (e) {} });
  window.addEventListener('focus', function () { try { f.contentWindow.focus(); } catch (e) {} });
})();
