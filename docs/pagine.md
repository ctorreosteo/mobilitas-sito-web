# Pagine

Mappa delle route definite in [src/App.jsx](../src/App.jsx). I percorsi dei file sono relativi a `src/pages/`.

## Sito

Tutte con `Layout`.

| Route | File (`sito-web/`) | Note |
|-------|--------------------|------|
| `/` | `Home` | Senza bottone WhatsApp |
| `/chi-siamo` | `ChiSiamo` | |
| `/la-nostra-storia` | `LaNostraStoria` | |
| `/testimonianze` | `Testimonianze` | |
| `/contatti` | `Contatti` | |
| `/faq` | `FAQ` | |
| `/blog` | `Blog` | |
| `/magazine` | `Magazine` | |
| `/risorse` | `Risorse` | |
| `/newsletter` | `Newsletter` | Mobilitas Insider |
| `/carta-fedelta` | `MobilitasCard` | |
| `/mobilitas-fitness` | `MobilitasFitness` | |
| `/mentorship` | `Mentorship` | Ha un Meta Pixel proprio |
| `/links` | `Links` | |
| `/lavora-con-noi` | `LavoraConNoi` | |
| `/lavora-con-noi/segretaria` | redirect a `/lavora-con-noi#posizioni` | Posizione chiusa |
| `/lavora-con-noi/video-maker` | redirect a `/lavora-con-noi#posizioni` | Posizione chiusa |
| `/lavora-con-noi/nutrizionista` | redirect a `/lavora-con-noi#posizioni` | Posizione chiusa |
| `/lavora-con-noi/social-media-manager` | redirect a `/lavora-con-noi#posizioni` | Posizione chiusa |
| `/influencer` | `posizioni/Influencer` | |
| `/partnership/gpadel` | `partnership/GPADEL` | |
| `/partnership/stampa-subalpina` | `partnership/StampaSubalpina` | |
| `/partnership/robogest` | `partnership/Robogest` | |
| `/partnership/edenred` | `partnership/Edenred` | |
| `/partnership/allianz` | `partnership/Allianz` | |
| `/supporto-app` | `SupportoApp` | App Mobilitas Academy |
| `/privacy-policy` | `dist/privacy-policy.html`, generata da `scripts/privacy-policy.mjs` | **Pagina HTML statica, fuori dalla SPA**: la crea la build (`npm run build`) e Firebase la serve con una rewrite in `firebase.json`, prima di quella della SPA, così il testo si legge anche senza JavaScript (i controlli di Google sull'app OAuth del gestionale vedevano la home). Contiene l'informativa di iubenda, letta dalla sua API a ogni build e ripulita da script e stili (se iubenda non risponde, un link a iubenda e un avviso nel log della build), con il rimando all'informativa dell'app (`/privacy-policy-hq`). Con `npm run dev` non esiste: si prova con `npm run build` e il file. È il link «Privacy» di footer, form e checkout |
| `/privacy-policy-hq` | `dist/privacy-policy-hq.html`, generata da `scripts/privacy-policy.mjs` | Pagina statica come `/privacy-policy`: informativa dell'app Mobilitas HQ (gestionale) per i dati di Google e YouTube, quella indicata nella schermata di consenso OAuth di Google e nella login del gestionale. Testo nello script, senza iubenda: va riletto dal consulente privacy e aggiornato se il gestionale cambia i dati Google che usa |
| `/mobilitas-hq` | `dist/mobilitas-hq.html`, generata da `scripts/privacy-policy.mjs` | Pagina statica: home page pubblica dell'app Mobilitas HQ per la schermata di consenso di Google (cos'è il gestionale, a cosa serve, uso dei dati Google e YouTube, link all'informativa). Google non accetta `hq.studiomobilitas.it` perché è la pagina di accesso |
| `/privacy-policy-applicazione` | `PrivacyPolicyApplicazione` | App Mobilitas Academy |
| `/login` | `../Login` | Finta, vedi [problemi noti](architettura.md#problemi-noti) |

## Landing della prima visita

Tutte con `Layout hideWhatsApp`, tranne `/osteopata-torino`. Dettagli in [landing.md](landing.md).

| Template | Route |
|----------|-------|
| Fatte a mano | `/cervicalgia`, `/osteopata-torino` |
| `PrimaVisitaLanding` | `/acufeni`, `/bruxismo`, `/cicatrici-cesareo`, `/cicatrici-seno`, `/ciclo-doloroso`, `/colon-irritabile`, `/dolori-mandibolari`, `/emicrania`, `/epicondilite`, `/epitrocleite`, `/ernia-del-disco`, `/fascite-plantare`, `/fibromialgia`, `/gonfiore-addominale`, `/lombalgia`, `/maldischiena`, `/menopausa`, `/pubalgia`, `/reflusso`, `/sciatalgia`, `/scoliosi`, `/sinusite-cronica`, `/stitichezza`, `/tendinite`, `/tunnel-carpale`, `/vertigini` |

`/maldischiena` e `/mal-di-schiena` sono due pagine diverse: la seconda è la vecchia landing a pagamento.

## Altre landing

| Route | File | Layout | Note |
|-------|------|--------|------|
| `/yt-postura` | `YtPostura` | Sì | Percorso posturale dal video YouTube, richieste in `yt-postura/richiesta.js` (percorso o telefonata gratuita) |
| `/yt-postura-v2` | — | — | Vecchio indirizzo: porta su `/yt-postura` tenendo i parametri del link |
| `/iter-selezione-osteopata` | `landing-pages/IterSelezioneOsteopata` | Sì | Video dal gestionale |
| `/offerta-yt` | `sito-web/OffertaYT` | Sì | Form su Zapier |
| `/offerta-influencer` | `sito-web/OffertaInfluencer` | Sì | |
| `/first-walk` | `landing-pages/FirstWalk` | No | |
| `/mal-di-schiena` | `landing-pages/MalDiSchiena` | No | Pagamento Stripe |
| `/gravidanza` | `landing-pages/Gravidanza` | No | Form su Zapier |
| `/cofanetto-natale` | `landing-pages/CofanettoNatale` | No | Stagionale |
| `/lm-gpadel-infortuni` | `landing-pages/LmGPadelInfortuni` | No | Lead magnet |
| `/lm-gpadel-sconto39-generico` | `landing-pages/LmGpadelSconto39` | No | |
| `/lm-gpadel-over60` | `landing-pages/LmGpadelOver60` | Sì, senza WhatsApp né CTA nel piè di pagina | Welcome Pack del Master Finale Over 60: è l'indirizzo del QR stampato sui voucher, non cambiarlo. Tutti i bottoni portano a `/lm-gpadel-over60/pagamento`. Vedi [landing.md](landing.md) |
| `/lm-gpadel-over60/pagamento` | `landing-pages/CheckoutGpadelOver60` | No: intestazione e piè di pagina propri | Pagamento online dell'offerta `GPADEL_OVER60_2026`, senza rate (carta o PayPal). Vedi [integrazioni.md](integrazioni.md#pagamento-online) |
| `/lm-gpadel-over60/grazie` | `landing-pages/ConfermaPagamentoGpadelOver60` | No: stessa cornice del pagamento | Conferma del pagamento e calendario della prima visita. Apre anche il link dell'email, `?ordine=<codice>` |
| `/lm-gpadel-trattamento-gratuito` | `landing-pages/LmGpadelTrattamentoGratuito` | Sì, senza WhatsApp né CTA nel piè di pagina | Voucher «Trattamento gratuito» GPADEL (3: la coppia vincitrice del torneo e il vincitore della lotteria; l'apertura mostra le due card vere). È l'indirizzo del QR stampato sui voucher, non cambiarlo. Da prenotare entro il 31/12/2026. Tutti i bottoni portano a `/lm-gpadel-trattamento-gratuito/attiva`. Vedi [landing.md](landing.md) |
| `/lm-gpadel-trattamento-gratuito/attiva` | `landing-pages/AttivaGpadelTrattamentoGratuito` | No: intestazione e piè di pagina propri | Dati della persona (nome, cognome, email, cellulare), senza pagamento: diventano una richiesta del gestionale (fonte GPADEL, lead magnet FREE). Vedi [integrazioni.md](integrazioni.md#voucher-trattamento-gratuito-gpadel) |
| `/lm-gpadel-trattamento-gratuito/grazie` | `landing-pages/ConfermaGpadelTrattamentoGratuito` | No: stessa cornice dell'attivazione | Calendario del trattamento (solo Borgaro, Frizzi e Montin) con il codice sconto `GPADELGRATUITO` |
| `/natale-2026` | `landing-pages/Natale2026` | Sì, senza WhatsApp né CTA nel piè di pagina | Regalo di Natale per un genitore o un nonno: 4 trattamenti a 199€ invece di 360€, per una o due persone, fino al 20/12/2026. Il modulo «Prepara il regalo» porta a `/natale-2026/pagamento`. Vedi [landing.md](landing.md) e [gestionale/natale-2026.md](gestionale/natale-2026.md) |
| `/natale-2026/pagamento` | `landing-pages/CheckoutNatale2026` | No: intestazione e piè di pagina propri | Pagamento dell'offerta `NATALE_2026` (carta o PayPal) con il campo `regalo`. Senza regalo compilato rimanda alla landing |
| `/natale-2026/grazie` | `landing-pages/ConfermaNatale2026` | No: stessa cornice del pagamento | Conferma: ricevuta, chi riceve il regalo, lettera e contatto per prenotare dal 4/1/2027, conversione Meta |
| `/fine-anno-2026` | `landing-pages/FineAnno2026` | Sì, senza WhatsApp né CTA nel piè di pagina | Offerta di fine anno, 30 e 31/12/2026: 10 trattamenti a 450€ per i 40 pazienti invitati, 12 posti. Una sezione sola. Vedi [landing.md](landing.md) |
| `/fine-anno-2026/pagamento` | `landing-pages/CheckoutFineAnno2026` | No: intestazione e piè di pagina propri | Pagamento dell'offerta `FINE_ANNO_2026` (carta, PayPal, 3 rate) col solo codice fiscale |
| `/fine-anno-2026/grazie` | `landing-pages/ConfermaFineAnno2026` | No: stessa cornice del pagamento | Conferma: ricevuta, prossimi passi, conversione Meta |
| `/black-friday-2026` | `landing-pages/BlackFriday` | Sì, senza WhatsApp né CTA nel piè di pagina | Tutti i bottoni portano a `/black-friday-2026/pagamento`. Vedi [landing.md](landing.md) |
| `/black-friday-2026/pagamento` | `landing-pages/CheckoutBlackFriday` | No: intestazione e piè di pagina propri | Pagamento online con PayPal (carta, PayPal, 3 rate). Vedi [integrazioni.md](integrazioni.md#pagamento-online) |
| `/black-friday-2026/grazie` | `landing-pages/ConfermaPagamentoBlackFriday` | No: stessa cornice del pagamento | Conferma del pagamento: ricevuta e conversioni. Aperta senza un pagamento appena fatto, ringraziamento generico |
| `/paga/:slug` | `landing-pages/PagaOfferta` | No: intestazione e piè di pagina propri | Pagamento di un'offerta creata nel gestionale (pagina «Offerte online»): testi, prezzo, foto e colore arrivano dal gestionale. Indirizzo sconosciuto: «Questa offerta non esiste». Vedi [integrazioni.md](integrazioni.md#offerte-dal-gestionale) |
| `/paga/:slug/grazie` | `landing-pages/ConfermaPagaOfferta` | No: stessa cornice del pagamento | Conferma del pagamento: ricevuta e conversione Meta; con la prima visita da prenotare, il calendario (anche dal link dell'email, `?ordine=`) |
| `/porta-un-amico/prenota/:osteopata/:codice` e `/porta-un-amico/prenota` | `landing-pages/PortaUnAmicoPrenota` | Sì, senza CTA nel piè di pagina | Trattamento omaggio «porta un amico»: calendario dell'osteopata di riferimento di chi ha invitato. Ci si arriva dal messaggio WhatsApp del gestionale. `noindex`. Vedi [integrazioni.md](integrazioni.md#porta-un-amico) |
| `/prenota-percorso/:osteopata/:codice` e `/prenota-percorso` | `landing-pages/PrenotaPercorso` | Sì, senza CTA nel piè di pagina | Prossima visita di un percorso: a che punto è il percorso, osteopata e studio già fissati (non si scelgono), scelte rapide (primo posto, come al solito, al ritmo del percorso), i 15 giorni in griglia, le ore per fascia e la barra di conferma fissa in basso; dopo, riepilogo con calendario (.ics e Google), indicazioni e come arrivare. Senza bottone WhatsApp fisso e con il footer essenziale (`footerEssenziale`: niente elenco degli studi). Ci si arriva dal messaggio WhatsApp mandato dal gestionale. `noindex`. Vedi [integrazioni.md](integrazioni.md#prenotazione-della-prossima-visita-di-un-percorso) |

## Landing dei quiz

Con `Layout`, senza bottone WhatsApp né CTA nel piè di pagina. Dettagli in [landing.md](landing.md#landing-dei-quiz).

| Route | File | Note |
|-------|------|------|
| `/quiz-reflusso-inconsapevole` | `landing-quiz/ReflussoInconsapevole` | Quiz sul reflusso, livello «Inconsapevole»: le domande arrivano dal gestionale (quiz «Reflusso - inconsapevole»). Angoli delle inserzioni: `?angolo=normalita`, `?angolo=causa`. `noindex`. Le risposte per ora restano nella pagina |

## Conferme e redirect

| Route | Comportamento |
|-------|---------------|
| `/conferma-richiesta` | Conferma unica: `ThankYouRichiesta` |
| `/conferma` | Stessa pagina, l'URL resta per i link già in giro |
| `/cervicalgia/conferma` | Redirect a `/conferma-richiesta` |
| `/osteopata-torino-conferma` | Redirect a `/conferma-richiesta` |
| `/offerta-influencer-conferma` | Conferma propria, con conversione Google Ads |
| `/lm-gpadel-infortuni-grazie` | Conferma del lead magnet GPADEL |
| `*` | `NotFound` |
