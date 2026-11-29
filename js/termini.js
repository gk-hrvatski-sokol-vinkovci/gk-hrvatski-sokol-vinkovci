// Termini treninga na karticama programa i u pristupnici – čitaju se iz sadrzaj/raspored.json,
// pa se mijenjaju sami kad se u uređivaču (/admin → Raspored treninga) promijeni raspored.
// Element <span data-termin="Gombaonica"> dobiva termine grupe čiji naziv počinje tom riječju.
(function () {
  var mjesta = document.querySelectorAll('[data-termin]');
  if (!mjesta.length || !window.fetch) return;
  var DANI = [['pon', 'pon'], ['uto', 'uto'], ['sri', 'sri'], ['cet', 'čet'], ['pet', 'pet'], ['sub', 'sub']];

  function spoji(dani) { return dani.length < 2 ? dani.join('') : dani.slice(0, -1).join(', ') + ' i ' + dani[dani.length - 1]; }

  // npr. "uto i čet · 19:30–20:30" ili "pon i sri 19:30–21:30, sub 10:00–12:00"
  function opisTermina(g) {
    var poVremenu = {}, redoslijed = [];
    DANI.forEach(function (d) {
      var t = String(g[d[0]] || '').trim();
      if (!t) return;
      if (!poVremenu[t]) { poVremenu[t] = []; redoslijed.push(t); }
      poVremenu[t].push(d[1]);
    });
    if (!redoslijed.length) return '';
    if (redoslijed.length === 1) return spoji(poVremenu[redoslijed[0]]) + ' · ' + redoslijed[0];
    return redoslijed.map(function (t) { return spoji(poVremenu[t]) + ' ' + t; }).join(', ');
  }

  fetch('sadrzaj/raspored.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
    .then(function (d) {
      var grupe = d.grupe || [];
      mjesta.forEach(function (el) {
        var kljuc = el.getAttribute('data-termin').toLowerCase();
        var g = grupe.filter(function (x) { return String(x.naziv || '').toLowerCase().indexOf(kljuc) === 0; })[0];
        var tekst = g ? opisTermina(g) : '';
        if (tekst) el.textContent = tekst;   // ako grupa nije nađena, ostaje upisani tekst
      });
    })
    .catch(function () {});
})();
