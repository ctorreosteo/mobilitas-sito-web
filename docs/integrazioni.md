# Integrazioni

## Gestionale (mobilitas-hq)

È l'unico backend del sito. L'API è pubblica, senza credenziali.

| Ambiente | Indirizzo |
|----------|-----------|
| Produzione | `VITE_API_BASE`, altrimenti `https://hq.studiomobilitas.it` |
| Sviluppo | `/api` su `localhost:5173`, inoltrato dal proxy di Vite a `localhost:8080` |
| Sviluppo, recensioni, video e quiz | `VITE_API_BASE`, così carosello, VSL e quiz funzionano senza gestionale locale |

`VITE_API_BASE` viene letta durante la build: il valore del `.env` della macchina che fa il deploy finisce nel bundle.

| Metodo | Endpoint | Uso |
|--------|----------|-----|
| POST | `/api/richieste` | Crea la richiesta (lead) |
| GET | `/api/sito/prenotazione/disponibilita?studio=<id>&percorso=<p>&osteopati=<cognomi>&nomi=true` | Giorni e orari liberi. `percorso` (`gravidanza` o `pediatria`, facoltativo): solo gli osteopati con la spunta «Prenotabile dal sito per gravidanza e pediatria» nel gestionale. `osteopati` (facoltativo, prop `osteopati` di `PrenotaVisita`): solo quegli osteopati, per cognome separati da virgola (`borgaro,frizzi,montin`; `nome-cognome` se due hanno lo stesso cognome), negli studi dove lavorano; cognome sconosciuto = nessun orario. Dalle 19, per il giorno dopo, con ogni osteopata solo le ore dopo la sua prima visita già fissata (chi domani non ha visite non compare per domani): lo decide il gestionale, il sito mostra ciò che riceve. `nomi=true` (prop `conNomi`): anche `osteopati[{ chiave, nome, cognome }]` e, per ogni giorno, `perOsteopata[{ chiave, orari }]`, così il paziente sceglie l'osteopata |
| POST | `/api/sito/prenotazione` | Prenota: `{ richiestaId, token, studio, data, ora, percorso?, osteopati?, osteopata? }` più i campi di `datiPrenotazione` (il trattamento gratuito GPADEL manda `codiceSconto: "GPADELGRATUITO"`). `osteopati` è lo stesso elenco della `GET`: il gestionale sceglie solo fra loro. `osteopata` è la `chiave` scelta dal paziente (calendario con i nomi); la risposta ha allora `osteopata` con nome e cognome. 409 se l'orario è stato preso. Il percorso vale anche se la richiesta ha il tag `TAG_DOLORE_GRAVIDANZA` o `TAG_DOLORE_PEDIATRIA`. Senza `codiceSconto` il gestionale crea la FV con `COUPON49` (49€); con `GPADELGRATUITO`, l'unico che accetta, la FV prende quel codice (0€) |
| GET | `/api/sito/porta-un-amico/<codice>?osteopata=<codice osteopata>` | Trattamento omaggio «porta un amico»: `{ valido, nome, osteopata { codice, nome, cognome, genere }, prenotata, studi[{ studio, giorni[{ data, orari }] }] }`. Sempre 200; link sconosciuto o non ancora attivo: `valido: false` |
| POST | `/api/sito/porta-un-amico/<codice>/prenota` | Prenota il trattamento omaggio: `{ osteopata, studio, data, ora }`. 409 se l'orario è stato preso o l'omaggio è già prenotato |
| GET | `/api/sito/percorso/<codice>?osteopata=<codice osteopata>` | Prossima visita di un percorso (il codice osteopata non conta: osteopata e studio li decide il gestionale): `{ valido, nome, percorso { servizio, numeroVisite, effettuate, rimanenti }, osteopata { codice, nome, cognome, genere }, studio { nome, indirizzo }, prossima, completato, giorni, studi[{ studio, giorni[{ data, orari }] }] }`. Sempre 200; link sconosciuto: `valido: false` |
| POST | `/api/sito/percorso/<codice>/prenota` | Prenota la prossima visita del percorso: `{ osteopata, studio, data, ora }`. 409 se l'orario è stato preso, c'è già una visita futura prenotata o il giorno è fuori dai 15 giorni |
| GET | `/api/sito/video/codice/<codice>` | Video per codice: `cloudflareUid`, `anteprimaUrl`. 404 se non esiste |
| GET | `/api/sito/recensioni?tag=<tag>&limite=<n>` | Recensioni per tag, `tag` ripetibile |
| GET | `/api/sito/recensioni/totali` | Totale recensioni Google |
| GET | `/api/sito/quiz/<indirizzo>` | Un quiz pubblicato con le sue domande: `{ id, slug, nome, domande[{ id, testo, tipo, obbligatoria, opzioni[{ id, testo }], scala }] }`. 404 se l'indirizzo è sbagliato o il quiz è una bozza. Vedi [Quiz](#quiz) |
| GET | `/api/sito/quiz` | Elenco dei quiz pubblicati (`id`, `slug`, `nome`, `numeroDomande`). Il sito oggi non lo usa |
| GET | `/api/sito/checkout/offerte/<codice>` | Offerta da pagare online: `nome`, `importo`, `validaFino`, `disponibile` (e `motivo` se no), `esaurita` (tetto di ordini raggiunto), `ambiente`, `paypalClientId`, e `rateAmmesse`, `prenotaPrimaVisita`, `prezzoPieno`, `pagina` (testi, immagine e colore della pagina generica). Vedi [Pagamento online](#pagamento-online) |
| GET | `/api/sito/checkout/pagine/<slug>` | La stessa risposta per indirizzo: è l'offerta della pagina generica `/paga/<slug>`, creata nel gestionale. 404 se l'indirizzo non c'è. Vedi [Offerte dal gestionale](#offerte-dal-gestionale) |
| GET | `/api/sito/checkout/immagini/<token>` | Immagine della pagina di un'offerta (il percorso arriva in `pagina.immagineUrl`), in cache immutabile |
| POST | `/api/sito/checkout/ordini` | Crea l'ordine con i dati di fatturazione e `pagatoCon` (`CARTA`, `PAYPAL`, `PAYPAL_RATE`) → `{ ordine, paypalOrderId, ambiente }`. 400 col motivo, anche se l'offerta è esaurita o non ammette `PAYPAL_RATE` |
| POST | `/api/sito/checkout/ordini/<ordine>/conferma` | Incassa dopo PayPal: `{ paypalOrderId, simulaRifiuto? }` → ricevuta. 402 se il pagamento è rifiutato |
| GET | `/api/sito/checkout/ordini/<ordine>/prima-visita` | Se l'ordine può prenotare la prima visita: `{ valido, prenotabile, motivo, nome, prenotata }`, sempre 200. Specifica in `docs/gestionale/prima-visita-ordini-online.md`, nel gestionale `docs/features/ORDINI_ONLINE.md` |
| POST | `/api/sito/checkout/ordini/<ordine>/prima-visita` | Prenota la prima visita sull'acquisto dell'ordine: `{ studio, data, ora, osteopati?, osteopata? }` (gli ultimi due come in `POST /api/sito/prenotazione`, se la pagina passa `osteopati` o `conNomi`) → `{ studio, indirizzo, data, ora, oraFine }`. 409 se l'orario è stato preso o la visita c'è già |

Le risposte hanno la forma `{ success, data, message }`.

### Campi di `/api/richieste`

| Campo | Contenuto |
|-------|-----------|
| `nome`, `cognome` | Normalizzati con le iniziali maiuscole |
| `prefissoCellulare`, `cellulare` | Da `parseCellulare` in `utils/phone.js` |
| `statusRichiesta` | Sempre `LEAD` |
| `leadMagnetString` | Offerta, es. `COUPON49` o `LISTA_ATTESA_YT_POSTURA` |
| `leadMagnetRequestedString` | Sulle landing dei dolori: `COUPON49` o `CT_GRATUITA` (consulto) |
| `fonteString` | `YOUTUBE`, `SOCIAL_ADS`, `GOOGLE_ADS` o assente |
| `tags` | Chiavi `TAG_DOLORE_*` |
| `tag` | Vecchio campo testuale, per le landing senza chiave dolore |
| ID annunci | Vedi sotto |
| `note` | Orario preferito per la chiamata |

### ID degli annunci

`BookingPopup` legge gli ID dall'URL della landing, tiene solo quelli numerici e ne ricava la fonte.

| Campo | Parametro URL | Da impostare in |
|-------|---------------|-----------------|
| `metaAdCampaignId` | `campaign_id={{campaign.id}}` | Parametri URL dell'inserzione Meta |
| `metaAdsetCampaignId` | `adset_id={{adset.id}}` | Parametri URL dell'inserzione Meta |
| `metaAdId` | `ad_id={{ad.id}}` | Parametri URL dell'inserzione Meta |
| `googleAdCampaignId` | `campaignid={campaignid}` o `gad_campaignid` | Suffisso URL finale Google (il secondo arriva dal tagging automatico) |
| `googleAdsetCampaignId` | `adgroupid={adgroupid}` | Suffisso URL finale Google |
| `googleAdId` | `creative={creative}` | Suffisso URL finale Google |

## Dalla landing alla visita

1. L'utente apre il popup con la CTA "Prima visita" o "Consulto gratuito".
2. `BookingPopup` invia `POST /api/richieste`.
3. Il gestionale risponde con `id` e `tokenPrenotazione`.
4. Il popup salva `pageContext`, `id`, `token`, `tipo` e `nome` in `sessionStorage` (`richiestaSalvata.js`) e porta a `/conferma-richiesta`. L'URL è uguale per tutte le landing: è lo storage a dire da dove arriva l'utente.
5. `ThankYouRichiesta` parte con testi e recensioni del dolore e, se ha `id` e `token`, mostra il calendario `PrenotaVisita`. Se `pageContext` è `gravidanza` o `pediatria`, il calendario lo manda come `percorso`.
6. L'utente sceglie studio, giorno e ora. L'osteopata lo assegna il gestionale.

Un'altra pagina può restringere il calendario a un gruppo di osteopati con la prop `osteopati` di `PrenotaVisita` (cognomi, es. `['borgaro', 'frizzi', 'montin']`) e decidere se mostrare i nomi con `conNomi`. Senza nomi il paziente vede solo giorni e ore del gruppo e l'osteopata lo sceglie il gestionale fra loro. Con i nomi, dopo lo studio compare «Scegli l'osteopata»: «Il primo libero» oppure uno di quelli liberi in quello studio; giorni e ore diventano quelli suoi, e la conferma dice «Con <nome>».

Senza dati in `sessionStorage` (storage bloccato, pagina aperta direttamente) la conferma resta generica e senza calendario. Lista d'attesa e pacchetti non salvano la richiesta.

## Dove vanno i form

| Form | Destinazione | Dopo l'invio |
|------|--------------|--------------|
| `BookingPopup`: landing prima visita, `/first-walk` | Gestionale | `/conferma-richiesta` |
| `yt-postura/richiesta.js` (va sempre al gestionale pubblicato, anche in locale; `?gestionale=locale` per quello locale) | Gestionale | `/conferma-richiesta` |
| `GpadelInfortuniPopup` | Gestionale | `/lm-gpadel-infortuni-grazie` |
| `OffertaInfluencer` | Gestionale | `/offerta-influencer-conferma` |
| `OffertaYT` | Zapier | `/conferma-richiesta` |
| `gravidanza-sections/BookingPopup` | Zapier | Messaggio nel popup, che si chiude dopo 3 secondi |

## Quiz

Le landing dei quiz (`components/quiz/`, vedi [landing.md](landing.md#landing-dei-quiz)) seguono la guida interna «Richieste API · 4. Quiz» (aggiornata al 29/12/2026). Il marketing prepara e pubblica il quiz in Marketing → Quiz; la pagina lo chiede per indirizzo una volta sola all'apertura (`quizApi.js`, `leggiQuiz`) e mostra le domande nell'ordine in cui arrivano.

| `tipo` | Campo | Risposta tenuta |
|--------|-------|-----------------|
| `SCELTA_SINGOLA` | Le opzioni, se ne sceglie una | `id` dell'opzione |
| `SCELTA_MULTIPLA` | Le opzioni, anche più di una | elenco di `id` |
| `SI_NO` | Sì e No | `true` o `false` |
| `SCALA` | I numeri da `min` a `max` (cursore oltre 11 valori), etichette sotto gli estremi se ci sono | numero |
| `TESTO_BREVE`, `TESTO_LUNGO` | Campo di una riga, campo su più righe | testo |
| `NUMERO` | Campo con la tastiera dei numeri | numero |
| `DATA` | Calendario | `AAAA-MM-GG` |

- Le risposte stanno in un oggetto con chiave l'`id` della domanda (`{ 40: 102, 41: 7 }`), mai il testo. Una domanda saltata non ha la sua chiave.
- Domanda obbligatoria: non si va avanti senza risposta. Facoltativa: c'è «Salta».
- Tipo sconosciuto, o domanda senza i dati che il suo tipo richiede (scelta senza opzioni, scala senza estremi): la domanda viene saltata.
- 404 o nessuna domanda mostrabile → contenuto di riserva; 500, rete assente o risposta non valida → contenuto di riserva con «Riprova».

**Cosa dice la pagina e non il gestionale.** Il gestionale non ha un modo per dire che una risposta ferma il quiz (segnali d'allarme) né che un'opzione «Nessuno» esclude le altre: lo dice il config della pagina con gli id di domanda e opzioni (`arresto` e `daSole`, vedi [landing.md](landing.md#landing-dei-quiz)). Se un giorno il gestionale avrà questi due segni sulle opzioni, la regola va letta da lì.

**Cosa manca.** Il gestionale non ha ancora la richiesta per ricevere le risposte con nome, cognome, email e cellulare, e dà solo le domande: nessun punteggio, nessun esito. Per questo oggi le risposte restano nello stato della pagina: niente storage, niente note di `POST /api/richieste`, niente strumenti esterni. Risposte su un disturbo più il nome di una persona sono **dati sulla salute**: informativa e consenso li decide la direzione prima di collegare l'invio. Quando ci sarà la richiesta, il modulo dei dati va tra l'ultima domanda e la schermata finale (`suFine` in `QuizLanding.jsx`).

In locale il gestionale acceso sul Mac può non avere ancora i quiz (risponde 403: la pagina mostra il contenuto di riserva). Per vedere il quiz vero: `VITE_API_BASE=<indirizzo del backend di produzione> npm run dev`, che manda solo recensioni, video e quiz in produzione (sola lettura).

## Porta un amico

Il form della landing `/black-friday-2026-amico` (`components/porta-un-amico/invito.js`) manda con la richiesta, se l'invito è valido, `codiceInvito` (il `code` del link): il gestionale collega la richiesta al paziente che invita, le dà la fonte `PORTA_UN_AMICO`, lo avvisa su WhatsApp e, quando l'amico ha fatto la prima visita, gli manda un messaggio col bottone «Prenota ora il trattamento». Il bottone apre `/porta-un-amico/prenota/<codice osteopata>/<codice invito>` (`pages/landing-pages/PortaUnAmicoPrenota.jsx`): codice pubblico del suo osteopata di riferimento (mai l'id) e codice casuale dell'invito. La pagina li tiene in `sessionStorage` (`portaUnAmicoPrenota`) e li toglie dall'indirizzo, chiede al gestionale gli orari liberi di quell'osteopata (`GET /api/sito/porta-un-amico/...`) e prenota (`POST .../prenota`) con le classi del calendario della conferma (`prenota-visita.css`). Il trattamento è gratis (VS a 0€ nel gestionale) e la conferma arriva su WhatsApp dal gestionale. Va bene anche `/porta-un-amico/prenota?osteopata=…&codice=…`. Link non valido, osteopata senza posti o gestionale che non risponde: rimando a WhatsApp.

### Prenotazione della prossima visita di un percorso

La segreteria manda dal gestionale (scheda dell'acquisto) il messaggio WhatsApp `prenota_prossima_visita_percorso`, il cui bottone «Prenota prossima visita» apre `/prenota-percorso/<codice osteopata>/<codice del percorso>` (`pages/landing-pages/PrenotaPercorso.jsx`). Come per Porta un amico la pagina tiene i due codici in `sessionStorage` (`prenotaPercorso`) e li toglie dall'indirizzo, chiede al gestionale percorso, osteopata e studio di riferimento e gli orari liberi da domani a 15 giorni (`GET /api/sito/percorso/...`), mostra osteopata e studio come informazione (non si scelgono: niente passo dello studio, solo giorno e ora), propone fino a tre scelte rapide calcolate dal `ritmo` (primo posto libero; «come al solito» = stesso giorno della settimana all'ora più vicina a quella abituale, entro un'ora e mezza; «al ritmo del percorso» = primo posto dall'ultima visita + cadenza, entro tre giorni, segnato anche nella griglia) e prenota (`POST .../prenota`) con le classi del calendario della conferma (`prenota-visita.css`); lo stile è tutto in `styles/pages/prenota-percorso.css` (la barra di conferma è montata nel body, con i colori del sito definiti su di sé, perché dentro la pagina il footer la coprirebbe). Dopo la prenotazione: file .ics (iPhone, Outlook, con promemoria due ore prima), Google Calendar, indicazioni e «come arrivare» dello studio, «Devi spostarla?» su WhatsApp col messaggio già scritto. Con una visita futura già prenotata mostra quella («È già in calendario»); percorso finito, link non valido, osteopata senza posti o gestionale che non risponde: rimando a WhatsApp. Va bene anche `/prenota-percorso?osteopata=…&codice=…`. Dettagli nel gestionale: `docs/features/PRENOTAZIONE_PERCORSO.md` del backend.

## Pagamento online

`/black-friday-2026/pagamento` (`pages/landing-pages/CheckoutBlackFriday.jsx`, pezzi in `components/checkout/`, stile `styles/pages/checkout.css`, prefisso `ckx-`) vende l'offerta `BLACK_FRIDAY_2026` del gestionale. Prezzo, scadenza e disponibilità li decide il gestionale: la pagina li legge e non manda mai un importo.

1. Legge l'offerta. Se non è disponibile (scaduta o pagamenti spenti) mostra il motivo e niente form.
2. Dati di fatturazione, tutti obbligatori: nome, cognome, codice fiscale (controllato col carattere di controllo, `components/checkout/validazione.js`), email, cellulare, indirizzo, CAP, città, nazione, consenso privacy. I bottoni di pagamento compaiono solo a dati completi.
3. Come pagare: carta (form della carta di PayPal, senza conto), PayPal o PayPal in 3 rate. Il bottone scelto va al gestionale come `pagatoCon`; il metodo di pagamento dell'ordine è sempre «PayPal». Sono i bottoni di PayPal (`components/checkout/paypalSdk.js`, script `paypal.com/sdk/js` col client id che dà il gestionale), uno per metodo: il bottone crea l'ordine nel gestionale, PayPal fa approvare, la pagina conferma. Carta rifiutata: PayPal fa riprovare.
In alto i tre passi (dati, pagamento, fatto) avanzano da soli; i campi sono in tre gruppi con la spunta quando sono giusti e un contatore; su telefono il riepilogo sta in cima e una barra fissa in basso mostra il totale e porta al primo dato mancante, o al pagamento. Solo Montserrat, anche per codice fiscale e numeri. Pagamento e conferma usano la carta Black Friday nella variante blu Mobilitas (`CartaBlack variante="blu"`, stile `.bfx-card--blu` in `black-friday-2026.css`), come la landing.

4. A pagamento riuscito la pagina salva la ricevuta in `sessionStorage` (`components/checkout/ricevutaSalvata.js`, valida un giorno) e porta a `/black-friday-2026/grazie` (`ConfermaPagamentoBlackFriday.jsx`): coriandoli all'arrivo (non con «riduci movimento»), la carta Black Friday col timbro «Pagata», lo scontrino (numero, intestatario, data, metodo, totale) con «Stampa la ricevuta» che stampa solo quello, i prossimi passi e i due studi con le indicazioni. Regge il ricaricamento finché la scheda è aperta. Aperta senza ricevuta (link diretto, altro browser) mostra un ringraziamento generico, senza dati e senza conversioni. Il gestionale ha già mandato l'email di conferma e l'ordine è nella sua pagina Ordini online. Cornice comune alle due pagine: `components/checkout/CheckoutShell.jsx`, passi in `Passi.jsx`.

### Welcome Pack GPADEL Over 60

`/lm-gpadel-over60/pagamento` (`CheckoutGpadelOver60.jsx`) vende l'offerta `GPADEL_OVER60_2026` con lo stesso form, ma **senza rate** come dice il voucher: solo carta e PayPal (prop `metodi` di `CheckoutOfferta`/`MetodiPagamento`; senza `PAYPAL_RATE` lo script di PayPal si carica con `disable-funding=paylater`). Sotto i bottoni le condizioni del retro del voucher (prop `condizioni`). il form è in `components/checkout/CheckoutOfferta.jsx`, che usa anche il Black Friday, e ogni pagina gli passa codice dell'offerta, testi, riepilogo, passi e indirizzi. I pezzi comuni delle conferme (coriandoli, scontrino, studi) sono in `components/checkout/ConfermaKit.jsx`, i formati in `formato.js`. La ricevuta ha una chiave sua in `sessionStorage` (`mobilitas_ricevuta_gpadel_over60`) e porta il codice dell'ordine.

La conferma `/lm-gpadel-over60/grazie` (`ConfermaPagamentoGpadelOver60.jsx`) fa prenotare la prima visita da soli. Usa il calendario di sempre (`PrenotaVisita`, con `prenotaCon`, `testi` e `prenotataIniziale`), ma prenota con `POST /api/sito/checkout/ordini/<ordine>/prima-visita`: la visita va sull'acquisto FV dell'ordine (FV 45€ + FX 180€ nel gestionale), senza il 49€ né `COUPON49`. Il calendario è completo, con tutti gli osteopati e senza nomi: l'osteopata lo sceglie il gestionale (Riccardo, 07/12/2026; il gruppo Borgaro, Frizzi e Montin è solo del trattamento gratuito). Il codice dell'ordine arriva dalla ricevuta o dal link dell'email (`?ordine=<codice>`, tenuto in `sessionStorage` e tolto dalla barra degli indirizzi). Cosa mostra:

- `valido` e `prenotabile`: il calendario;
- prima visita già prenotata: data, ora e studio;
- `valido: false` o `prenotabile: false`: il motivo;
- API che risponde 404, 401, 403 o 405 (gestionale senza le API: non dovrebbe più succedere): «Ti scriviamo noi su WhatsApp entro un giorno lavorativo»;
- gestionale che non risponde: «Riprova» e WhatsApp.

### Regalo di Natale 2026

`/natale-2026/pagamento` usa `CheckoutOfferta` con l'offerta `NATALE_2026` (solo carta e PayPal) e la prop `datiExtra`, che aggiunge all'ordine il campo `regalo` (chi riceve il regalo e chi prenota). Il gestionale oggi lo ignora: cosa deve farne è in [gestionale/natale-2026.md](gestionale/natale-2026.md).

### Offerta di fine anno 2026

`/fine-anno-2026/pagamento` (`CheckoutFineAnno2026.jsx`) usa `CheckoutOfferta` con l'offerta `FINE_ANNO_2026`, tutti e tre i metodi. È riservata ai pazienti (`soloPazienti`): si chiede solo il codice fiscale, con cui il gestionale trova il paziente e gli crea acquisto (PD, codice sconto `FINEANNO2026`) e pagamento. Ricevuta in `mobilitas_ricevuta_fine_anno_2026`, conferma `/fine-anno-2026/grazie` con Meta `Purchase` (solo pagamenti veri, una volta per ordine), senza conversione Google Ads. La landing legge `postiRimasti` da `GET /api/sito/checkout/offerte/FINE_ANNO_2026`.

### Offerte dal gestionale

Le offerte nuove non si scrivono più nel sito: il marketing le crea nella pagina «Offerte online» del gestionale (Marketing), con prezzo, date, tetto di ordini, rate sì o no, cosa si compra e la pagina di pagamento. Con un indirizzo l'offerta ha subito la sua pagina, senza toccare il codice:

- `/paga/<slug>` (`pages/landing-pages/PagaOfferta.jsx`): legge l'offerta da `GET /api/sito/checkout/pagine/<slug>` e passa tutto a `CheckoutOfferta` (`precaricata`, così non la rilegge per codice). Titolo (`titolo` più `titoloEvidenza` nel colore dell'offerta), sottotitolo (vuoto: una frase con prezzo e metodi), riepilogo con foto, «Risparmi» e prezzo barrato se c'è `prezzoPieno`, «cosa comprende» (`puntiForza`), totale; sotto i bottoni le `condizioni`, chiuse. Metodi: carta e PayPal, più le 3 rate se `rateAmmesse`. Terzo passo «Prima visita» se `prenotaPrimaVisita`, altrimenti «Fatto». Indirizzo sconosciuto: «Questa offerta non esiste»; gestionale che non risponde: «Riprova».
- `/paga/<slug>/grazie` (`ConfermaPagaOfferta.jsx`): come la conferma del Welcome Pack. Ricevuta in `sessionStorage` con una chiave per offerta (`mobilitas_ricevuta_paga_<slug>`), coriandoli, Meta `Purchase` una volta per ordine e solo per i pagamenti veri, scontrino e foto. Titolo `titoloGrazie` (vuoto: «è tutto pagato.»), testo `testoGrazie` (vuoto: l'email a cui è andata la conferma). Con `prenotaPrimaVisita` il calendario della prima visita sull'ordine pagato, anche dal link dell'email (`?ordine=`, tenuto in `sessionStorage` e tolto dalla barra), con gli stessi avvisi del Welcome Pack; senza, i `prossimiPassi` in «Cosa succede ora». Niente conversione Google Ads.
- Il colore dell'offerta (`pagina.colore`) sostituisce `--bfx-green` sulla cornice (`stileAccento` in `components/paga-offerta/pagaOfferta.js`), quindi accenti, bottoni e calendario prendono quel colore. Stile proprio in `styles/pages/paga-offerta.css` (prefisso `pgo-`).
- Le landing portano a `/paga/<slug>`: il gestionale mostra il link da copiare nella scheda dell'offerta. Black Friday e Welcome Pack restano pagine fatte a mano (senza `slug`).

Specifica del gestionale: `docs/features/OFFERTE_ONLINE.md` del backend.

### Voucher trattamento gratuito GPADEL

Niente offerta online, attivazione o ordine (decisione di Riccardo e Carlos, 7/12/2026): il trattamento gratuito usa la richiesta e il calendario della prima visita, come le altre landing, più il codice sconto `GPADELGRATUITO` che Riccardo ha creato nel gestionale (FV −100%, 3 utilizzi, una volta per paziente, fino al 31/12/2026).

1. **Dati.** `/lm-gpadel-trattamento-gratuito/attiva` (`AttivaGpadelTrattamentoGratuito.jsx`): nome, cognome, email, cellulare e consenso privacy, con i controlli di `validazione.js`. Per chi la usa la pagina è l'inizio di «Prenota online», come sul retro del voucher: titolo «Prenota il tuo trattamento gratuito», bottone «Continua», mai «attiva». «Continua» crea la richiesta: `POST /api/richieste` con fonte `GPADEL`, lead magnet `FREE` (anche richiesto), tag `PADEL` e la nota «Alla FV va il codice sconto GPADELGRATUITO (0€)» (`components/gpadel-trattamento-gratuito/richiesta.js`). Il riepilogo e la barra in basso dicono sempre «Totale 0€» (valore 90€, voucher −90€). In alto c'è «Dati protetti» al posto di «Pagamento sicuro» (prop `sicuro` di `CheckoutShell`).
2. **Calendario.** La richiesta (id e token) va in `sessionStorage` (`mobilitas_richiesta_gpadel_gratuito`, 14 giorni come il token) e porta a `/lm-gpadel-trattamento-gratuito/grazie` (`ConfermaGpadelTrattamentoGratuito.jsx`): il voucher col timbro «A tuo nome» e il calendario della prima visita (`PrenotaVisita`) con `osteopati={['borgaro', 'frizzi', 'montin']}`, cioè solo i loro orari (in produzione, al 7/12/2026: Borgaro a Peyron 54, Frizzi e Montin a Lamarmora 35), e `datiPrenotazione={{ codiceSconto: 'GPADELGRATUITO' }}`. Senza richiesta (link aperto a mano) la pagina rimanda ai dati e a WhatsApp.
3. **Prenotazione.** `POST /api/sito/prenotazione` crea paziente, FV e visita. Con `codiceSconto: "GPADELGRATUITO"` il gestionale mette il codice sulla FV, che va a 0€, invece dei 49€ di `COUPON49` (Carlos, 7/12/2026, provato online). Il tetto di 3 e «una volta per paziente» li tiene il codice: quando non si può usare, il gestionale annulla la prenotazione e il calendario mostra il suo messaggio («…scrivici su WhatsApp»).

Nessuna conversione Meta o Google Ads, perché non c'è un acquisto e chi arriva viene da un voucher di carta: resta solo `Schedule` del calendario. Cosa fa il gestionale: `docs/gestionale/trattamento-gratuito-gpadel.md`.

**In locale non si paga mai davvero**: il proxy di Vite manda le chiamate al gestionale locale, che non usa mai PayPal vero. Senza credenziali sandbox nel gestionale locale il pagamento è simulato (bottone di prova e «Prova un pagamento rifiutato»); con `PAYPAL_SANDBOX_CLIENT_ID/SECRET` nel gestionale locale ci sono i bottoni veri della sandbox PayPal, con carte e conti di prova. Una striscia azzurra in cima dice quando è una prova. Dettagli e API: `docs/features/ORDINI_ONLINE.md` del gestionale.

## Tracciamento

Gli script sono in `index.html`.

| Servizio | ID | Note |
|----------|----|------|
| Google Ads | `AW-16532564533` | |
| Meta Pixel | `983687211094705` | `/mentorship` usa anche `751362634658136` |
| Microsoft Clarity | `umgujv253c` | Disattivato su localhost e reti locali |

| Evento | Quando |
|--------|--------|
| Meta `PageView` | Solo al primo caricamento del sito, non ai cambi di route |
| Meta `Lead` | Apertura di `/conferma-richiesta` |
| Meta `Schedule` | Prenotazione dal calendario |
| Meta `Purchase` | Apertura di `/black-friday-2026/grazie` con la ricevuta di un pagamento vero (`value`, `currency` EUR, `eventID` `ordine-<numero>`), una volta sola per ordine anche ricaricando |
| Conversione Google Ads | `/black-friday-2026/grazie`, alle stesse condizioni di Meta `Purchase` (`transaction_id` `ordine-<numero>`): parte solo quando `CONVERSIONE_GOOGLE_ADS` in `ConfermaPagamentoBlackFriday.jsx` ha l'etichetta dell'azione «Acquisto» (oggi vuota) |
| Meta `Purchase` | Apertura di `/lm-gpadel-over60/grazie` con la ricevuta di un pagamento vero, alle stesse condizioni del Black Friday (`content_name` «Welcome Pack GPADEL Over 60 5 trattamenti»). Anche qui `CONVERSIONE_GOOGLE_ADS` è vuota |
| Conversione Google Ads | `/conferma-richiesta`, solo per le landing in `CONVERSIONI_GOOGLE_ADS` |
| Conversione Google Ads | `/offerta-influencer-conferma` |
| Conversione Google Ads «Click WhatsApp - Sito» | Ogni clic che apre WhatsApp, su tutto il sito (`utils/whatsappTracking.js`): i link `<a>` sono presi da soli, i pulsanti che aprono la chat da codice devono usare `apriLink(url)` al posto di `window.open` |

## Altri servizi

| Servizio | Uso | Dove |
|----------|-----|------|
| Cloudflare Stream | Video delle landing, per codice dal gestionale (anche `/cervicalgia`: `CERVICALGIA_VSL`). Si caricano e si sostituiscono in Marketing → Video sito, dove c'è anche tutto per integrarli | `condition-landing/heroVideo.js` |
| Cloudflare Stream | VSL con audio al tocco (HLS nativo, iframe su Chrome e Firefox da computer) | `condition-landing/VslPlayer.jsx` |
| Vimeo | Video di `/mal-di-schiena` | `mal-di-schiena-sections/VSLSection.jsx` |
| Wistia | Video di `/gravidanza` | `gravidanza-sections/VSLSection.jsx` |
| Stripe Payment Links | Pagamento di `/mal-di-schiena` | `mal-di-schiena-sections/OfferSection.jsx` |
| PayPal | Pagamento di `/black-friday-2026/pagamento` (carta, PayPal, 3 rate), `/fine-anno-2026/pagamento` (carta, PayPal, 3 rate), `/lm-gpadel-over60/pagamento` (carta e PayPal, senza rate) e `/paga/<slug>` (offerte del gestionale) | `components/checkout/` |
| OpenFreeMap | Tile della mappa | `studi-map/mapStyle.js` |
| Iubenda | Testo dell'informativa privacy (letto da `https://www.iubenda.com/api/privacy-policy/67925714/no-markup` a ogni build da `scripts/privacy-policy.mjs`, che genera la pagina statica `/privacy-policy`) e cookie policy (link diretto) | Footer, form e checkout puntano a `/privacy-policy` |
| WhatsApp | Contatto, numero +39 351 819 8457 | Footer, header, FAB, conferma |
| Google Fonts | Montserrat | `index.html`, `index.css` |
