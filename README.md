# GK „Hrvatski sokol" Vinkovci – web stranica

Službena web stranica Gimnastičkog kluba „Hrvatski sokol" Vinkovci (od 1905.).

- **Stranica:** https://gk-hrvatski-sokol-vinkovci.netlify.app
- **Uređivanje sadržaja:** adresa stranice + `/admin` (prijava GitHub računom s pristupom ovom repozitoriju)
- **Upute za uređivanje:** [UPUTE-ZA-UREDNIKA.md](UPUTE-ZA-UREDNIKA.md)
- **Postavljanje (GitHub, Netlify, domena):** [POSTAVLJANJE.md](POSTAVLJANJE.md)

## Struktura

| Mapa / datoteka | Sadržaj |
|---|---|
| `index.html`, `novosti.html`, `galerija.html`, `pristupnica.html` | stranice |
| `sadrzaj/*.json` | novosti, galerija, treneri, raspored, kontakt – uređuje se preko `/admin` |
| `img/` | logo i fotografije |
| `css/`, `js/` | izgled i skripte |
| `admin/` | uređivač sadržaja (Sveltia CMS) |
| `netlify.toml` | postavke objave na Netlifyju |

Stranica je statična (bez izgradnje). Svaka promjena na grani `main` automatski se objavljuje.
