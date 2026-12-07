# Integrazioni

## Gestionale (mobilitas-hq)

È l'unico backend del sito. L'API è pubblica, senza credenziali.

| Ambiente | Indirizzo |
|----------|-----------|
| Produzione | `VITE_API_BASE`, altrimenti `https://hq.studiomobilitas.it` |
| Sviluppo | `/api` su `localhost:5173`, inoltrato dal proxy di Vite a `localhost:8080` |
| Sviluppo, recensioni e video | `VITE_API_BASE`, così carosello e VSL funzionano senza gestionale locale |

`VITE_API_BASE` viene letta durante la build: il valore del `.env` della macchina che fa il deploy finisce nel bundle.

| Metodo | Endpoint | Uso |
|--------|----------|-----|
| POST | `/api/richieste` | Crea la richiesta (lead) |
| GET | `/api/sito/prenotazione/disponibilita?studio=<id>&percorso=<p>&osteopati=<cognomi>&nomi=true` | Giorni e orari liberi. `percorso` (`gravidanza` o `pediatria`, facoltativo): solo gli osteopati con la spunta «Prenotabile dal sito per gravidanza e pediatria» nel gestionale. `osteopati` (facoltativo, prop `osteopati` di `PrenotaVisita`): solo quegli osteopati, per cognome separati da virgola (`borgaro,frizzi,montin`; `nome-cognome` se due hanno lo stesso cognome), negli studi dove lavorano; cognome sconosciuto = nessun orario. `nomi=true` (prop `conNomi`): anche `osteopati[{ chiave, nome, cognome }]` e, per ogni giorno, `perOsteopata[{ chiave, orari }]`, così il paziente sceglie l'osteopata |
| POST | `/api/sito/prenotazione` | Prenota: `{ richiestaId, token, studio, data, ora, percorso?, osteopati?, osteopata? }`. `osteopati` è lo stesso elenco della `GET`: il gestionale sceglie solo fra loro. `osteopata` è la `chiave` scelta dal paziente (calendario con i nomi); la risposta ha allora `osteopata` con nome e cognome. 409 se l'orario è stato preso. Il percorso vale anche se la richiesta ha il tag `TAG_DOLORE_GRAVIDANZA` o `TAG_DOLORE_PEDIATRIA` |
| GET | `/api/sito/porta-un-amico/<codice>?osteopata=<codice osteopata>` | Trattamento omaggio «porta un amico»: `{ valido, nome, osteopata { codice, nome, cognome, genere }, prenotata, studi[{ studio, giorni[{ data, orari }] }] }`. Sempre 200; link sconosciuto o non ancora attivo: `valido: false` |
| POST | `/api/sito/porta-un-amico/<codice>/prenota` | Prenota il trattamento omaggio: `{ osteopata, studio, data, ora }`. 409 se l'orario è stato preso o l'omaggio è già prenotato |
| GET | `/api/sito/percorso/<codice>?osteopata=<codice osteopata>` | Prossima visita di un percorso (il codice osteopata non conta: osteopata e studio li decide il gestionale): `{ valido, nome, percorso { servizio, numeroVisite, effettuate, rimanenti }, osteopata { codice, nome, cognome, genere }, studio { nome, indirizzo }, prossima, completato, giorni, studi[{ studio, giorni[{ data, orari }] }] }`. Sempre 200; link sconosciuto: `valido: false` |
| POST | `/api/sito/percorso/<codice>/prenota` | Prenota la prossima visita del percorso: `{ osteopata, studio, data, ora }`. 409 se l'orario è stato preso, c'è già una visita futura prenotata o il giorno è fuori dai 15 giorni |
| GET | `/api/sito/video/codice/<codice>` | Video per codice: `cloudflareUid`, `anteprimaUrl`. 404 se non esiste |
| GET | `/api/sito/recensioni?tag=<tag>&limite=<n>` | Recensioni per tag, `tag` ripetibile |
| GET | `/api/sito/recensioni/totali` | Totale recensioni Google |
| GET | `/api/sito/checkout/offerte/<codice>` | Offerta da pagare online: `nome`, `importo`, `validaFino`, `disponibile` (e `motivo` se no), `esaurita` (tetto di ordini raggiunto), `ambiente`, `paypalClientId`. Vedi [Pagamento online](#pagamento-online) |
| POST | `/api/sito/checkout/ordini` | Crea l'ordine con i dati di fatturazione e `pagatoCon` (`CARTA`, `PAYPAL`, `PAYPAL_RATE`) → `{ ordine, paypalOrderId, ambiente }`. 400 col motivo, anche se l'offerta è esaurita o non ammette `PAYPAL_RATE` |
| POST | `/api/sito/checkout/ordini/<ordine>/conferma` | Incassa dopo PayPal: `{ paypalOrderId, simulaRifiuto? }` → ricevuta. 402 se il pagamento è rifiutato |
| GET | `/api/sito/checkout/ordini/<ordine>/prima-visita` | Se l'ordine può prenotare la prima visita: `{ valido, prenotabile, motivo, nome, prenotata }`, sempre 200. Specifica in `docs/gestionale/prima-visita-ordini-online.md`, nel gestionale `docs/features/ORDINI_ONLINE.md` |
| POST | `/api/sito/checkout/omaggi` | **Da fare nel gestionale.** Attiva un voucher di un'offerta a 0€, senza PayPal: `{ offerta, nome, cognome, codiceFiscale, email, cellulare, indirizzo, cap, citta, nazione, consensoPrivacy }` → `{ ordine, numero, descrizione, nome, email, ambiente }`. Stesso codice fiscale = stessa attivazione. 400 col messaggio, 409 se l'offerta è esaurita. Richiesta completa in `docs/gestionale/trattamento-gratuito-gpadel.md` |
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

La conferma `/lm-gpadel-over60/grazie` (`ConfermaPagamentoGpadelOver60.jsx`) fa prenotare la prima visita da soli. Usa il calendario di sempre (`PrenotaVisita`, con `prenotaCon`, `testi` e `prenotataIniziale`), ma prenota con `POST /api/sito/checkout/ordini/<ordine>/prima-visita`: la visita va sull'acquisto FV dell'ordine (FV 45€ + FX 180€ nel gestionale), senza il 49€ né `COUPON49`. Il calendario propone solo Borgaro, Frizzi e Montin, senza nomi (`OSTEOPATI` in `components/gpadel-over60/offerta.js`, prop `osteopati`): l'osteopata lo sceglie il gestionale fra loro (Carlos, 07/12/2026). Il codice dell'ordine arriva dalla ricevuta o dal link dell'email (`?ordine=<codice>`, tenuto in `sessionStorage` e tolto dalla barra degli indirizzi). Cosa mostra:

- `valido` e `prenotabile`: il calendario;
- prima visita già prenotata: data, ora e studio;
- `valido: false` o `prenotabile: false`: il motivo;
- API che risponde 404, 401, 403 o 405 (gestionale senza le API: non dovrebbe più succedere): «Ti scriviamo noi su WhatsApp entro un giorno lavorativo»;
- gestionale che non risponde: «Riprova» e WhatsApp.

### Voucher trattamento gratuito GPADEL

`/lm-gpadel-trattamento-gratuito/attiva` (`AttivaGpadelTrattamentoGratuito.jsx`) attiva un voucher dell'offerta a 0€ `GPADEL_TRATTAMENTO_GRATUITO_2026`, senza pagamento: gli stessi dati, tutti obbligatori, del pagamento, che servono per creare il paziente. Il voucher non ha un codice (decisione di Riccardo): le protezioni sono il tetto di 3 e un'attivazione per codice fiscale. Si prenota entro il 31.12.2026 (`ENTRO` in `offerta.js`, `valida_fino` nel gestionale); la visita può essere anche dopo. Per chi la usa la pagina è l'inizio di «Prenota online», come sul retro del voucher: titolo «Prenota il tuo trattamento gratuito», mai «attiva». Il form ricalca `CheckoutOfferta` senza `MetodiPagamento`: al posto dei bottoni di PayPal c'è «Continua», che chiama `POST /api/sito/checkout/omaggi` (`attivaOmaggio` in `checkoutApi.js`). Il gestionale controlla date e tetto e crea l'ordine a 0€ già concluso; il messaggio di un errore compare sopra il bottone. **Al massimo 3 attivazioni** (`max_ordini` dell'offerta nel gestionale): dopo, la `GET` dell'offerta risponde `esaurita: true`, e la `POST` 409 se l'ultimo posto se ne va mentre si compila. In entrambi i casi la pagina non mostra il form ma «Il trattamento gratuito è già stato usato da tutti e tre i vincitori», con WhatsApp. Se l'offerta (`GET`) o l'attivazione (`POST`) risponde 404, 401, 403 o 405, cioè il gestionale non è ancora pronto, la pagina non mostra il form ma «Prenotiamo insieme il tuo trattamento» e WhatsApp. Il riepilogo e la barra in basso dicono sempre «Totale 0€» (valore 90€, voucher −90€): li decide la pagina, non l'`importo` della `GET`, perché il voucher è gratis comunque. Se nel gestionale l'offerta ha un prezzo, cioè è configurata male, lo dice solo la striscia di prova («Attenzione: nel gestionale questa offerta costa…»); in produzione non si vede, e la `POST` la rifiuta. La striscia di prova di attivazione e conferma non parla di pagamento (prop `prova` di `CheckoutShell`). In alto c'è «Dati protetti» al posto di «Pagamento sicuro» (prop `sicuro` di `CheckoutShell`).

L'attivazione va in `sessionStorage` (`mobilitas_attivazione_gpadel_gratuito`, con `ricevutaSalvata.js`) e porta a `/lm-gpadel-trattamento-gratuito/grazie` (`ConfermaGpadelTrattamentoGratuito.jsx`). Lì ci sono il voucher col timbro «A tuo nome» e lo stesso calendario del Welcome Pack, con `osteopati=borgaro,frizzi,montin` (`OSTEOPATI` in `offerta.js`) e senza nomi: solo gli orari di Enrico Borgaro, Lorenzo Frizzi e Marco Montin, negli studi dove lavorano, e l'osteopata lo sceglie il gestionale fra loro (Carlos, 07/12/2026). Alla prenotazione il gestionale crea paziente, acquisto `FV` a sconto totale (0€) e visita. Per il resto: stesse API della prima visita, stessi casi (calendario, già prenotata, motivo, «Ti scriviamo noi», «Riprova»), anche dal link dell'email `?ordine=<codice>`. La logica comune è in `components/checkout/primaVisitaOrdine.js`; la conferma del Welcome Pack ne ha ancora una copia sua. Nessuna conversione Meta o Google Ads, perché non c'è un acquisto e chi arriva viene da un voucher di carta: resta solo `Schedule` del calendario. Richiesta completa per il gestionale: `docs/gestionale/trattamento-gratuito-gpadel.md`.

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

## Altri servizi

| Servizio | Uso | Dove |
|----------|-----|------|
| Cloudflare Stream | Video delle landing, per codice dal gestionale (anche `/cervicalgia`: `CERVICALGIA_VSL`). Si caricano e si sostituiscono in Marketing → Video sito, dove c'è anche tutto per integrarli | `condition-landing/heroVideo.js` |
| Cloudflare Stream | VSL con audio al tocco (HLS nativo, iframe su Chrome e Firefox da computer) | `condition-landing/VslPlayer.jsx` |
| Vimeo | Video di `/mal-di-schiena` | `mal-di-schiena-sections/VSLSection.jsx` |
| Wistia | Video di `/gravidanza` | `gravidanza-sections/VSLSection.jsx` |
| Stripe Payment Links | Pagamento di `/mal-di-schiena` | `mal-di-schiena-sections/OfferSection.jsx` |
| PayPal | Pagamento di `/black-friday-2026/pagamento` (carta, PayPal, 3 rate) e `/lm-gpadel-over60/pagamento` (carta e PayPal, senza rate) | `components/checkout/` |
| OpenFreeMap | Tile della mappa | `studi-map/mapStyle.js` |
| Iubenda | Testo dell'informativa privacy (letto da `https://www.iubenda.com/api/privacy-policy/67925714/no-markup` a ogni build da `scripts/privacy-policy.mjs`, che genera la pagina statica `/privacy-policy`) e cookie policy (link diretto) | Footer, form e checkout puntano a `/privacy-policy` |
| WhatsApp | Contatto, numero +39 351 819 8457 | Footer, header, FAB, conferma |
| Google Fonts | Montserrat | `index.html`, `index.css` |
