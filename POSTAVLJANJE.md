# Postavljanje stranice na internet (jednokratno)

Stranica je statična (HTML, CSS, JS). Sadržaj je u `sadrzaj/*.json`, a uređuje se preko `/admin`
(Sveltia CMS, https://sveltiacms.app). Potrebna su tri besplatna računa: **GitHub**, **Netlify**
i domena kod **CARNET-a** (www.domene.hr).

Računi i lozinke su klupski – otvara ih klub ili osoba koja održava stranicu.

## 1. GitHub – spremište datoteka

1. Otvoriti račun na https://github.com (ako ga nema).
2. **New repository** → ime `gk-hrvatski-sokol-vinkovci` → *Public* ili *Private* → Create.
3. Učitati sve datoteke iz ove mape **osim** mape `_arhiva` (vidi `.gitignore`):
   na stranici repozitorija **Add file → Upload files**, povući datoteke i mape, **Commit changes**.
4. U `admin/config.yml` u retku `repo:` upisati `KORISNIK/gk-hrvatski-sokol-vinkovci`
   (KORISNIK = GitHub korisničko ime ili organizacija) i spremiti.
5. Ako stranicu uređuje više osoba: repozitorij → **Settings → Collaborators → Add people**
   (dovoljna je uloga *Write*).

## 2. Netlify – smještaj stranice

1. Otvoriti račun na https://www.netlify.com (prijava preko GitHuba).
2. **Add new project → Import an existing project → GitHub** → odabrati repozitorij.
3. Build command ostaviti prazno, *Publish directory* `.` (već je u `netlify.toml`) → **Deploy**.
4. Stranica je dostupna na privremenoj adresi `nešto.netlify.app`.

### Prijava u uređivač (/admin)

1. Na GitHubu: **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Application name: `GK Hrvatski sokol – uređivač`
   - Homepage URL: adresa stranice
   - Authorization callback URL: `https://api.netlify.com/auth/done`
   - **Register application** → kopirati *Client ID* → **Generate a new client secret** → kopirati *Client Secret*.
2. U Netlifyju: projekt → **Project configuration → Security → OAuth** (ne *Identity*) →
   **Install provider → GitHub** → upisati Client ID i Client Secret → Save.
3. Otvoriti `adresa-stranice/admin` → **Prijava putem usluge GitHub**.

Izvor: https://sveltiacms.app/docs/backends/github (odjeljak „Using Netlify").

### Prijave s pristupnice

1. Netlify → projekt → **Manage → Forms → Settings** → uključiti **Find forms on your pages**
   (*Form detection*). Uključeno 29. 11. 2026.
2. Netlify obrazac `pristupnica` prepoznaje tek pri **sljedećoj objavi** nakon uključivanja.
3. **Manage → Forms → Notifications** → dodati obavijest e-poštom za obrazac `pristupnica`.
   - Zasad: **magda1975@hotmail.com** (voditeljica) – dok ne potvrdi da prijave stižu.
   - Kasnije: klupska adresa **gkvinkovci.clanstvo@gmail.com** (vodi je trenerica, trenutno
     na porodiljnom) – kad klub odluči tko čita prijave.
4. Sve prijave vidljive su i u Netlifyju: **Manage → Forms → Submissions**.

Ne koristiti prijedloge s iskricom (*Add a contact form* i sl.) – oni pokreću Netlifyjevog
agenta, koji bi dodao novi obrazac i trošio kredite.

Napomena: podaci s pristupnice (OIB, zdravstvene napomene) pohranjuju se kod Netlifyja.
Tekst privole na pristupnici treba uskladiti s tim (klub kao voditelj obrade).

## 3. Domena

1. Registrirati besplatnu .hr domenu na www.domene.hr (vidi poruku voditeljici).
2. U Netlifyju: projekt → **Domain management → Add a domain** → upisati domenu →
   odabrati **Netlify DNS** → Netlify prikaže 4 NS poslužitelja.
3. Na www.domene.hr → **Moja domena** → ažuriranje podataka → upisati te NS poslužitelje.
4. Nakon nekoliko sati Netlify sam uključi HTTPS (certifikat Let's Encrypt).
5. U `admin/config.yml` provjeriti `site_url` i `display_url`.

## Troškovi

Sve navedeno je besplatno. Besplatni Netlify ima mjesečnu kvotu (300 kredita; objava ≈ 15,
promet ≈ 20 po GB). Za klupsku stranicu to bi trebalo biti dovoljno; potrošnja se vidi
u Netlifyju pod **Usage**. Ako se kvota potroši, stranica stoji do idućeg mjeseca.

## Lokalni pregled

Zbog učitavanja `sadrzaj/*.json` stranica se lokalno ne otvara dvoklikom, nego preko
malog poslužitelja, npr. u mapi stranice: `py -m http.server 8765` → http://127.0.0.1:8765
