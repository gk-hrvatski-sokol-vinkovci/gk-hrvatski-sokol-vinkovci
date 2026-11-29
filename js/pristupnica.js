// Pristupnica – provjera, slanje e-poštom i ispis
(function () {
  var KLUB_EMAIL = 'magda1975@hotmail.com'; // promijeniti ako klub ima drugu adresu
  var form = document.getElementById('pristupnica');
  var msg = form.querySelector('.form-msg');
  var datum = document.getElementById('datum');
  var rodPolja = form.querySelectorAll('.rod');
  var rodZvjezdice = form.querySelectorAll('.req-rod');

  document.getElementById('godina').textContent = new Date().getFullYear();
  if (datum && !datum.value) datum.value = new Date().toISOString().slice(0, 10);

  function dob() {
    var v = form.datum_rodjenja.value;
    if (!v) return null;
    var d = new Date(v), t = new Date();
    var g = t.getFullYear() - d.getFullYear();
    if (t.getMonth() < d.getMonth() || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate())) g--;
    return g;
  }

  // Podaci roditelja obvezni samo za maloljetne
  function osvjeziRoditelja() {
    var g = dob();
    var maloljetan = g === null || g < 18;
    rodPolja.forEach(function (i) { i.required = maloljetan; });
    rodZvjezdice.forEach(function (b) { b.style.visibility = maloljetan ? 'visible' : 'hidden'; });
    document.getElementById('maloljetan-napomena').textContent =
      g === null ? '(obvezno za maloljetne članove)' :
      maloljetan ? '(obvezno – član ima ' + g + ' god.)' : '(nije obvezno – punoljetni član)';
  }
  form.datum_rodjenja.addEventListener('change', osvjeziRoditelja);
  osvjeziRoditelja();

  // OIB – provjera kontrolne znamenke (ISO 7064, MOD 11,10)
  function oibIspravan(oib) {
    if (!/^\d{11}$/.test(oib)) return false;
    var a = 10;
    for (var i = 0; i < 10; i++) {
      a = (a + parseInt(oib[i], 10)) % 10;
      if (a === 0) a = 10;
      a = (a * 2) % 11;
    }
    var k = 11 - a;
    if (k === 10) k = 0;
    return k === parseInt(oib[10], 10);
  }

  form.addEventListener('input', function (e) {
    if (e.target.classList.contains('invalid') && e.target.checkValidity()) e.target.classList.remove('invalid');
    if (e.target.name === 'oib') e.target.setCustomValidity('');
  });

  function provjeri() {
    form.oib.setCustomValidity(form.oib.value && !oibIspravan(form.oib.value) ? 'OIB nije ispravan' : '');
    var prvi = null;
    form.querySelectorAll('input, textarea, select').forEach(function (el) {
      var ok = el.checkValidity();
      if (el.type !== 'radio' && el.type !== 'checkbox') el.classList.toggle('invalid', !ok);
      if (!ok && !prvi) prvi = el;
    });
    if (prvi) {
      var poruka = prvi.name === 'oib' && prvi.value ? 'OIB nije ispravan – provjerite znamenke.' :
        'Molimo ispunite sva obvezna polja (*) i potvrdite izjave.';
      msg.textContent = poruka;
      msg.className = 'form-msg err';
      prvi.closest('fieldset').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { prvi.focus({ preventScroll: true }); }, 400);
      return false;
    }
    return true;
  }

  function v(n) { var el = form.elements[n]; return el && el.value ? el.value : '-'; }
  function hrDatum(s) { if (!s || s === '-') return '-'; var p = s.split('-'); return p[2] + '. ' + p[1] + '. ' + p[0] + '.'; }
  function da(n) { return form.elements[n].checked ? 'DA' : 'NE'; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!provjeri()) return;
    var t =
      'PRISTUPNICA – GK „Hrvatski sokol" Vinkovci\n\n' +
      '1. NOVI ČLAN\n' +
      'Ime i prezime: ' + v('ime') + ' ' + v('prezime') + '\n' +
      'Datum rođenja: ' + hrDatum(v('datum_rodjenja')) + '\n' +
      'Spol: ' + v('spol') + '\n' +
      'OIB: ' + v('oib') + '\n' +
      'Adresa: ' + v('adresa') + ', ' + v('postanski') + ' ' + v('mjesto') + '\n' +
      'Škola i razred: ' + v('skola') + '\n\n' +
      '2. PROGRAM: ' + v('program') + '\n' +
      'Iskustvo: ' + v('iskustvo') + '\n\n' +
      '3. RODITELJ / SKRBNIK\n' +
      'Ime i prezime: ' + v('roditelj') + ' (' + v('odnos') + ')\n' +
      'Mobitel: ' + v('telefon') + '\n' +
      'E-pošta: ' + v('email') + '\n' +
      'Drugi kontakt: ' + v('kontakt2') + '\n\n' +
      '4. ZDRAVLJE\n' + v('zdravlje') + '\n\n' +
      '5. IZJAVE\n' +
      'Pristupa klubu, prihvaća Statut i članarinu: ' + da('pristup') + '\n' +
      'Upoznat s rizikom: ' + da('odgovornost') + '\n' +
      'Privola za obradu podataka: ' + da('gdpr') + '\n' +
      'Objava fotografija i rezultata: ' + v('foto') + '\n\n' +
      'Mjesto i datum: ' + v('mjesto_potpisa') + ', ' + hrDatum(v('datum')) + '\n' +
      'Podnositelj: ' + v('potpisnik') + '\n';
    var subj = 'Pristupnica – ' + v('ime') + ' ' + v('prezime');

    function posaljiMailom() {
      window.location.href = 'mailto:' + KLUB_EMAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(t);
      msg.textContent = 'Otvara se vaš program za e-poštu – provjerite podatke i pošaljite poruku. Hvala i dobro došli među Sokole!';
      msg.className = 'form-msg ok';
    }

    // Na objavljenoj stranici (Netlify) prijava se šalje izravno klubu.
    // Lokalno (otvoreno s diska ili na računalu) koristi se e-pošta.
    var lokalno = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    if (lokalno) { posaljiMailom(); return; }

    var gumb = form.querySelector('button[type="submit"]');
    gumb.disabled = true;
    msg.textContent = 'Šaljem prijavu…';
    msg.className = 'form-msg';
    var podaci = new URLSearchParams(new FormData(form));
    podaci.set('form-name', 'pristupnica');
    podaci.set('sazetak', t);
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: podaci.toString() })
      .then(function (r) {
        if (!r.ok) throw r.status;
        // Obrazac se namjerno ne čisti – podaci ostaju za ispis potpisane pristupnice.
        msg.textContent = 'Hvala! Prijava je poslana klubu. Javit ćemo vam se uskoro – dobro došli među Sokole! Sada možete kliknuti „Ispiši / spremi PDF" i potpisanu pristupnicu donijeti na prvi trening.';
        msg.className = 'form-msg ok';
        gumb.textContent = 'Prijava poslana ✓';
        poslano = true;
        msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      })
      .catch(function () {
        msg.textContent = 'Slanje nije uspjelo – otvaram e-poštu kao zamjenu.';
        msg.className = 'form-msg err';
        setTimeout(posaljiMailom, 1200);
      })
      .then(function () { gumb.disabled = poslano; });   // nakon uspjeha gumb ostaje isključen (nema dvostruke prijave)
  });
  var poslano = false;

  document.getElementById('ispis').addEventListener('click', function () { window.print(); });

  form.addEventListener('reset', function () {
    setTimeout(function () {
      form.querySelectorAll('.invalid').forEach(function (el) { el.classList.remove('invalid'); });
      msg.textContent = '';
      poslano = false;
      var g = form.querySelector('button[type="submit"]'); g.disabled = false; g.textContent = 'Pošalji prijavu';
      datum.value = new Date().toISOString().slice(0, 10);
      osvjeziRoditelja();
    }, 0);
  });
})();
