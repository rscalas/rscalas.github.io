# Sito personale · Roberto Scalas

Sito di presentazione realizzato con **Jekyll 4.4.1**: catalogo di temi con **anteprima dal vivo**,
lavori online, progetti fondati, chi sono, domande frequenti, blog e contatti.

## Struttura in breve
| Pagina | Indirizzo | Da dove prende i dati |
|---|---|---|
| Home | `/` | `_data/profilo.yml` + `_temi/` + `_posts/` |
| Catalogo temi (filtri e ricerca) | `/temi/` | `_temi/*.md` |
| Scheda di un tema | `/temi/nome-tema/` | il file `_temi/nome-tema.md` |
| Anteprima dal vivo | `/anteprima/?tema=nome-tema` | i temi con `demo` compilato |
| Demo navigabili | `/demo/nome-tema/` | cartelle create dallo script (non toccarle a mano) |
| Blog | `/blog/` | `_posts/` |
| Cookie policy | `/cookie-policy/` | `_data/profilo.yml` |

## Aggiungere un tema al catalogo (con demo da provare)
Servono: la cartella del tema Jekyll, Python 3, Jekyll e (per le immagini) Node + Playwright.

1. **Pubblica la demo** (compila il tema dentro `demo/`, ospita i caratteri in locale, la nasconde a Google):
   ```bash
   python3 strumenti/pubblica_demo.py ../cartella-del-tema nome-tema
   ```
   Se il tema richiede le sue gemme precise: `USA_BUNDLE=1 python3 strumenti/pubblica_demo.py …`
2. **Crea le immagini** (con il sito acceso in un altro terminale: `bundle exec jekyll serve`):
   ```bash
   node strumenti/screenshot.js nome-tema http://localhost:4000
   python3 strumenti/ottimizza_immagini.py
   ```
   (Playwright si installa una volta sola con `npm i -D playwright && npx playwright install chromium`.)
3. **Crea la scheda**: copia un file di `_temi/` (es. `_temi/bancone.md`) in `_temi/nome-tema.md` e aggiorna
   nome, categoria, descrizione, `demo: "/demo/nome-tema/"`, le tre immagini, colori, caratteristiche e sezioni.
   Il testo sotto le `---` compare nella scheda.

Il tema appare da solo in home, nel catalogo, nel menu a tendina dell'anteprima, nel piè di pagina e nel modulo di contatto.
Un tema senza demo (`demo: ""`) resta nel catalogo con lo screenshot e senza il pulsante «Prova dal vivo».

**Categorie dei filtri:** `catalogo.categorie` in `_data/profilo.yml` (devono coincidere con il campo `categoria` dei temi).
**Quanti temi in home:** `catalogo.in_home`. **Prezzo indicativo:** `catalogo.prezzo_da` (vuoto = nascosto).

## Anteprima dal vivo
`/anteprima/?tema=nome-tema` apre la demo a schermo intero con:
selettore Computer / Tablet / Telefono (`&vista=tablet` o `&vista=mobile` nel link), cambio tema dal menu a tendina,
apertura in una nuova scheda e pulsante **«Voglio questo tema»**, che porta al modulo di contatto con il tema già scelto.
Su telefono l'anteprima occupa tutto lo schermo. Puoi mandare il link a un cliente: es. `https://rscalas.it/anteprima/?tema=toga&vista=mobile`.

## Contatti
In `_data/profilo.yml`: compila **`email`** (il modulo apre il programma di posta con i dati già scritti)
oppure **`contatti.form_action`** con l'indirizzo di un servizio come Formspree (il modulo invia direttamente).
Se entrambi sono vuoti, al posto del modulo compare un promemoria e il collegamento a GitHub.

## Altri contenuti
- **Testi, lavori, progetti, FAQ, blog:** `_data/profilo.yml` (i campi vuoti `""` vengono nascosti).
- **Nuovo articolo:** file `_posts/AAAA-MM-GG-titolo.md` con `title`, `description`, `categoria`, `immagine` (facoltativa).
  Formula in evidenza: paragrafo a sé seguito dalla riga `{: .formula}`.
- **Apertura, settori, servizi, metodo, chi sono:** blocchi `hero`, `settori`, `offerta`, `metodo`, `chi_sono` in `_data/profilo.yml`.
  I temi mostrati accanto al titolo sono in `hero.vetrina` (nomi dei file in `_temi/`).
- **Colori e caratteri:** in cima a `_sass/_base.scss` (verde `--accento` e pastelli `--menta`, `--burro`, `--pesca`, `--lavanda`, `--cielo`).
  Gli altri stili: `_layout.scss` (testata, piè di pagina), `_home.scss`, `_temi.scss` (catalogo, scheda, anteprima), `_pagine.scss` (articoli, cookie).

## Compilazione
```bash
bundle install
bundle exec jekyll serve                         # anteprima su http://localhost:4000
JEKYLL_ENV=production bundle exec jekyll build   # sito compresso in _site/
```
Si carica online solo il contenuto di `_site/`. Le demo in `demo/` vengono copiate così come sono.

## Privacy e cookie
- Google Analytics parte solo dopo «Accetta» (`assets/js/consenso.js`); con `google_analytics: ""` niente banner e niente cookie.
- Le demo non contattano servizi esterni: i caratteri sono ospitati in locale e le mappe si caricano solo su richiesta.
- `/demo/` e `/anteprima/` sono escluse da sitemap e motori di ricerca (`robots.txt` e `noindex`).
- Caratteri del sito ospitati in `assets/fonts/`: Plus Jakarta Sans e Instrument Serif (licenza SIL OFL). Pulsanti con `data-magnetic` seguono il mouse. Con «riduci movimento» le animazioni si fermano.
