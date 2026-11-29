// GK Hrvatski sokol Vinkovci – izbornik, sadržaj iz mape sadrzaj/, galerija, animacije
// Sadržaj (novosti, galerija, treneri, raspored, podaci kluba) uređuje se preko /admin
// i sprema u sadrzaj/*.json. Stranica ga ovdje učitava i prikazuje.
document.documentElement.classList.add('js');
(function () {
  var MJ = ['siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'];
  var MJ_N = ['siječanj', 'veljača', 'ožujak', 'travanj', 'svibanj', 'lipanj', 'srpanj', 'kolovoz', 'rujan', 'listopad', 'studeni', 'prosinac'];
  function dio(s) { return String(s || '').slice(0, 10).split('-'); }
  function hrDatum(s) { var p = dio(s); return p.length === 3 ? (+p[2]) + '. ' + MJ[+p[1] - 1] + ' ' + p[0] + '.' : ''; }
  function hrMjesec(s) { var p = dio(s); return p.length >= 2 ? MJ_N[+p[1] - 1] + ' ' + p[0] + '.' : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function put(p) { return String(p || '').replace(/^\//, ''); }   // /img/… -> img/… (radi i lokalno)
  function inicijali(ime) { return String(ime).split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join('').slice(0, 3).toUpperCase(); }
  function ucitaj(ime) { return fetch('sadrzaj/' + ime + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); }

  // ---- Izbornik
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('izbornik');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }
  var g = document.getElementById('godina');
  if (g) g.textContent = new Date().getFullYear();

  // ---- Novosti (prikaz kao podijeljena objava)
  var boxN = document.querySelectorAll('[data-novosti]');
  if (boxN.length) ucitaj('novosti').then(function (d) {
    var sve = (d.novosti || []).slice().sort(function (a, b) { return String(a.datum) < String(b.datum) ? 1 : -1; });
    boxN.forEach(function (box) {
      var n = parseInt(box.getAttribute('data-novosti'), 10) || sve.length;
      box.innerHTML = sve.slice(0, n).map(function (v) {
        var src = put(v.slika);
        var mala = src && src.indexOf('img/galerija/') === 0 && /\.jpg$/.test(src) && !/-mala\.jpg$/.test(src) ? src.replace(/\.jpg$/, '-mala.jpg') : src;
        var slika = src
          ? '<span class="share-img"><img src="' + esc(mala) + '" alt="' + esc(v.naslov) + '" loading="lazy" onerror="if(this.src.indexOf(\'-mala\')>0)this.src=\'' + esc(src) + '\'"></span>'
          : '<span class="share-img news-ph" aria-hidden="true"><span class="brand-logo"><img src="img/logo.jpg" alt=""></span><b>' + esc(String(v.datum).slice(0, 4)) + '</b></span>';
        var meta = '<span class="share-meta"><small>' + esc(v.izvorNaziv || 'GK HRVATSKI SOKOL') + '</small><strong>' + esc(v.naslov) + '</strong></span>';
        var kartica = v.izvor
          ? '<a class="share" href="' + esc(v.izvor) + '" target="_blank" rel="noopener" title="Otvori izvornu objavu">' + slika + meta + '</a>'
          : '<div class="share">' + slika + meta + '</div>';
        return '<article class="news-item post reveal in">' +
          '<header class="post-head"><span class="brand-logo"><img src="img/logo.jpg" alt=""></span>' +
          '<span><strong>GK „Hrvatski sokol" Vinkovci</strong><time datetime="' + esc(v.datum) + '">' + hrDatum(v.datum) + '</time></span></header>' +
          '<p class="post-text">' + esc(v.tekst) + '</p>' + kartica + '</article>';
      }).join('');
    });
  }).catch(function () {
    boxN.forEach(function (box) { box.innerHTML = '<p class="small">Novosti trenutno nije moguće učitati. Pratite nas u <a href="https://www.facebook.com/groups/247378768691708" target="_blank" rel="noopener">Facebook grupi kluba</a>.</p>'; });
  });

  // ---- Galerija
  var boxG = document.querySelectorAll('[data-galerija]');
  if (boxG.length) ucitaj('galerija').then(function (d) {
    var sve = d.fotografije || [];
    boxG.forEach(function (box) {
      var n = parseInt(box.getAttribute('data-galerija'), 10) || sve.length;
      box.innerHTML = sve.slice(0, n).map(function (f) {
        var src = put(f.slika), mala = put(f.mala) || src;
        return '<figure class="reveal in"><a href="' + esc(src) + '" data-lightbox="' + esc(f.opis) + '"' + (f.izvor ? ' data-izvor="' + esc(f.izvor) + '"' : '') + '>' +
          '<img src="' + esc(mala) + '" alt="' + esc(f.opis) + '" loading="lazy"></a>' +
          '<figcaption>' + esc(f.opis) + '<span>' + hrMjesec(f.datum) + '</span></figcaption></figure>';
      }).join('');
    });
  }).catch(function () {});

  // ---- Treneri
  var boxT = document.querySelector('[data-treneri]');
  if (boxT) ucitaj('treneri').then(function (d) {
    if (!(d.treneri || []).length) return;
    boxT.innerHTML = d.treneri.map(function (t) {
      return '<article class="coach"><div class="avatar" aria-hidden="true">' + esc(inicijali(t.ime)) + '</div>' +
        '<h3>' + esc(t.ime) + '</h3><p class="role">' + esc(t.uloga) + '</p><p class="small">' + esc(t.program) + '</p></article>';
    }).join('');
  }).catch(function () {});

  // ---- Raspored
  var boxR = document.querySelector('[data-raspored]');
  if (boxR) ucitaj('raspored').then(function (d) {
    var dani = ['pon', 'uto', 'sri', 'cet', 'pet', 'sub'];
    if ((d.grupe || []).length) boxR.innerHTML = d.grupe.map(function (r) {
      return '<tr><th>' + esc(r.naziv) + (r.opis ? '<small>' + esc(r.opis) + '</small>' : '') + '</th>' +
        dani.map(function (k) { return r[k] ? '<td class="on"><span>' + esc(r[k]) + '</span></td>' : '<td>–</td>'; }).join('') + '</tr>';
    }).join('');
    document.querySelectorAll('[data-sezona]').forEach(function (e) { if (d.sezona) e.textContent = d.sezona; });
    document.querySelectorAll('[data-dvorana]').forEach(function (e) { if (d.dvorana) e.textContent = d.dvorana; });
    document.querySelectorAll('[data-napomena]').forEach(function (e) { if (d.napomena) e.textContent = d.napomena; });
  }).catch(function () {});

  // ---- Podaci kluba (kontakt, članarina, IBAN)
  if (document.querySelector('[data-klub]')) ucitaj('klub').then(function (d) {
    document.querySelectorAll('[data-klub]').forEach(function (e) {
      var k = e.getAttribute('data-klub'), v = d[k];
      if (k === 'telefon' && v) { e.innerHTML = '<a href="tel:+385' + esc(String(v).replace(/\D/g, '').replace(/^0/, '')) + '">' + esc(v) + '</a>'; }
      else if (k === 'email' && v) { e.innerHTML = '<a href="mailto:' + esc(v) + '">' + esc(v) + '</a>'; }
      else if (k === 'iban') {
        if (v) { e.textContent = v; e.classList.remove('todo'); }
        else { document.querySelectorAll('[data-iban-red]').forEach(function (x) { x.remove(); }); }   // bez IBAN-a red se ne prikazuje
      }
      else if (v) { e.textContent = v; }
    });
  }).catch(function () {});

  // ---- Preglednik fotografija (lightbox)
  var lb, lbImg, lbCap, lista = [], idx = 0;
  function otvori(i) {
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = '<button class="lb-close" aria-label="Zatvori">×</button>' +
        '<button class="lb-prev" aria-label="Prethodna">‹</button><figure><img alt=""><figcaption></figcaption></figure>' +
        '<button class="lb-next" aria-label="Sljedeća">›</button>';
      document.body.appendChild(lb);
      lbImg = lb.querySelector('img'); lbCap = lb.querySelector('figcaption');
      lb.addEventListener('click', function (e) {
        if (e.target === lb || e.target.classList.contains('lb-close')) zatvori();
        if (e.target.classList.contains('lb-prev')) pomak(-1);
        if (e.target.classList.contains('lb-next')) pomak(1);
      });
      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape') zatvori();
        if (e.key === 'ArrowLeft') pomak(-1);
        if (e.key === 'ArrowRight') pomak(1);
      });
    }
    idx = i; prikazi();
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }
  function prikazi() {
    var a = lista[idx], izvor = a.getAttribute('data-izvor');
    lbImg.src = a.getAttribute('href'); lbImg.alt = a.getAttribute('data-lightbox');
    lbCap.textContent = a.getAttribute('data-lightbox') + '  ·  ' + (idx + 1) + ' / ' + lista.length;
    if (izvor) {
      var l = document.createElement('a');
      l.href = izvor; l.target = '_blank'; l.rel = 'noopener'; l.className = 'lb-src'; l.textContent = 'Izvorna objava →';
      lbCap.appendChild(document.createTextNode('  ·  ')); lbCap.appendChild(l);
    }
  }
  function pomak(d) { idx = (idx + d + lista.length) % lista.length; prikazi(); }
  function zatvori() { lb.classList.remove('open'); document.body.style.overflow = ''; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lightbox]');
    if (!a) return;
    e.preventDefault();
    var grupa = a.closest('[data-galerija], [data-novosti]') || document;
    lista = Array.prototype.slice.call(grupa.querySelectorAll('a[data-lightbox]'));
    otvori(lista.indexOf(a));
  });

  // ---- Blago pojavljivanje pri pomicanju stranice
  var items = document.querySelectorAll('.prog, .coach, .feature, .table-wrap, .split-img');
  items.forEach(function (el, i) { el.classList.add('reveal'); el.style.transitionDelay = (i % 4) * 70 + 'ms'; });
  if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();
