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
| `/lm-gpadel-trattamento-gratuito` | `landing-pages/LmGpadelTrattamentoGratuito` | Sì, senza WhatsApp né CTA nel piè di pagina | Voucher «Trattamento gratuito» GPADEL (3: la coppia vincitrice del torneo e il vincitore della lotteria; l'apertura mostra le due card vere). È l'indirizzo del QR stampato sui voucher, non cambiarlo. Da attivare e prenotare entro il 31/12/2026. Tutti i bottoni portano a `/lm-gpadel-trattamento-gratuito/attiva`. Vedi [landing.md](landing.md) |
| `/lm-gpadel-trattamento-gratuito/attiva` | `landing-pages/AttivaGpadelTrattamentoGratuito` | No: intestazione e piè di pagina propri | Attivazione del voucher con i dati della persona, senza codice né pagamento (offerta `GPADEL_TRATTAMENTO_GRATUITO_2026`). Al massimo 3 attivazioni: dopo, spiega che l'offerta è esaurita. Vedi [integrazioni.md](integrazioni.md#voucher-trattamento-gratuito-gpadel) |
| `/lm-gpadel-trattamento-gratuito/grazie` | `landing-pages/ConfermaGpadelTrattamentoGratuito` | No: stessa cornice dell'attivazione | Voucher attivo e calendario del trattamento. Apre anche il link dell'email, `?ordine=<codice>` |
| `/black-friday-2026` | `landing-pages/BlackFriday` | Sì, senza WhatsApp né CTA nel piè di pagina | Tutti i bottoni portano a `/black-friday-2026/pagamento`. Vedi [landing.md](landing.md) |
| `/black-friday-2026/pagamento` | `landing-pages/CheckoutBlackFriday` | No: intestazione e piè di pagina propri | Pagamento online con PayPal (carta, PayPal, 3 rate). Vedi [integrazioni.md](integrazioni.md#pagamento-online) |
| `/black-friday-2026/grazie` | `landing-pages/ConfermaPagamentoBlackFriday` | No: stessa cornice del pagamento | Conferma del pagamento: ricevuta e conversioni. Aperta senza un pagamento appena fatto, ringraziamento generico |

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
