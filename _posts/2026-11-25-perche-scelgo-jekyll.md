---
title: "Perché scelgo Jekyll per i siti vetrina"
description: "Niente database, niente aggiornamenti di sicurezza ogni settimana, pagine che si aprono subito: ecco perché per un piccolo sito un generatore statico è spesso la scelta più semplice."
categoria: "Web"
---

Quando un'attività mi chiede un sito, la prima domanda che faccio non riguarda i colori ma la manutenzione: **chi lo aggiornerà, e quanto spesso?** Per la maggior parte dei siti vetrina la risposta è «poco, e possibilmente senza pensarci». È qui che Jekyll dà il meglio.

## Cos'è un sito statico

Un CMS come WordPress o Drupal costruisce ogni pagina nel momento in cui qualcuno la visita: legge il database, assembla i pezzi, poi risponde. Jekyll fa lo stesso lavoro **una volta sola**, quando pubblico il sito, e produce semplici file HTML pronti da servire.

Il risultato pratico:

- **Velocità.** Il server non deve calcolare niente: consegna un file e basta.
- **Sicurezza.** Senza database e pannello di amministrazione online, la superficie d'attacco è minima.
- **Costi.** Un sito statico si può ospitare gratis su GitHub Pages o con pochi euro l'anno.
- **Nessun aggiornamento obbligato.** Non ci sono plugin da aggiornare ogni settimana per non restare esposti.

## Tutto in un file di testo

Nei miei temi orari, servizi, contatti e testi stanno in un unico file YAML. Cambiare un orario significa modificare una riga:

```yaml
orari:
  - giorno: "Lunedì"
    apertura: "09:00"
    chiusura: "13:00"
```

Al salvataggio il sito si ricompila da solo e la modifica è online.

## Quando *non* lo consiglio

Jekyll non è la risposta a tutto. Per un portale con migliaia di contenuti, più redattori e aree riservate — come [Pimath](https://www.pimath.xyz) — uso un CMS completo. Per un ambulatorio, uno studio o un negozio che vuole farsi trovare e dare informazioni chiare, un sito statico è più rapido, più sicuro e più economico da mantenere.

> La soluzione migliore è quasi sempre la più semplice che risolve davvero il problema.
