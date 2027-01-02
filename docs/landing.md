# Landing della prima visita

Pagine delle campagne Google e Meta per la prima visita scontata. Stanno in `src/pages/landing-prima-visita/`, una per problema.

## Regole sui testi

Valgono per le landing e per tutti i testi del sito.

**Mai nominare un farmaco o un integratore specifico**, né come principio attivo né come marchio: è una regola di compliance sulla pubblicità sanitaria. Si usano solo le categorie:

- FANS, antinfiammatori, antidolorifici
- cortisonici (non "cortisone")
- miorilassanti, antispastici, lassativi
- triptani, farmaci di profilassi
- integratori

Il testo della sezione `seo.faq` finisce nel JSON-LD: vanno controllati anche quelli.

## Come sono fatte

| Tipo | Pagine | Dove sta la struttura |
|------|--------|-----------------------|
| Fatte a mano | `Cervicalgia`, `OsteopataTorino` | Nel file della pagina |
| Solo contenuti | Tutte le altre 26 | `components/landing/PrimaVisitaLanding.jsx` |

`/black-friday-2026` (`pages/landing-pages/BlackFriday.jsx`) è fatta a mano: offerta per chi è già paziente, solo 10 trattamenti a 450€ invece di 900€ da **pagare online**, scadenza 29/11/2026. Nei testi si parla di «trattamenti», mai di «visite» (anche nelle grafiche, nel checkout e nella conferma). Grafica propria (`styles/pages/black-friday-2026.css`, pezzi in `components/black-friday-2026-sections/`). È in `noindex`; tutti i bottoni chiamano `usePagaOnline` in cima al file, che porta alla pagina di pagamento `/black-friday-2026/pagamento` (`pages/landing-pages/CheckoutBlackFriday.jsx`, vedi [integrazioni.md](integrazioni.md#pagamento-online) e la guida interna «Richieste API · Pagamento online (Black Friday 2026)»). L'indirizzo provvisorio `/black-friday-2026-PX` rimanda qui.

`/fine-anno-2026` (`pages/landing-pages/FineAnno2026.jsx`, dati in `components/fine-anno-2026/offerta.js`, stile `styles/pages/fine-anno-2026.css`, prefisso `fa-`) è l'offerta di fine anno: 10 trattamenti a 450€ invece di 900€, il 30 e il 31/12/2026, per i 40 pazienti invitati. Una sezione sola, sul blu scuro del sito: collage di foto dei trattamenti (cinque riquadri, tre foto ciascuno: ogni due secondi ne cambia uno; ferme con «riduci movimento»), quattro benefici con la spunta e il riquadro dell'offerta (conto alla rovescia in un banner rosso, prezzo, posti disponibili in rosso e «Acquista ora»). I posti sono `postiRimasti` del gestionale (tetto meno ordini pagati davvero, senza le prove), riletti ogni 30 secondi: nella pagina non si scrivono numeri di venduti, e «rimasti su 12» compare solo dopo la prima vendita vera. Se il gestionale non risponde il numero non compare; a posti finiti o dopo la scadenza, al posto del bottone c'è il rimando a WhatsApp. `noindex`.

`/black-friday-2026-amico` (`pages/landing-pages/PortaUnAmico.jsx`) è l'invito "porta un amico", rivolto all'**amico**: il paziente riceve per messaggio il suo link personale e lo inoltra. Formato del link: `/black-friday-2026-amico?code=K7P2M9QX4D`, con il codice personale del paziente. Segue la guida interna «Richieste API · Porta un amico»: la pagina legge `code` (maiuscolo, tenuto in sessionStorage e tolto dalla barra degli indirizzi), chiede al gestionale chi ha invitato (`GET /api/sito/invito/CODICE`, valido solo se `data.valido`) e mostra "Mario ti ha invitato", "Un nostro paziente ti ha invitato" (valido senza nome) o la pagina normale senza nome (codice assente, non valido o gestionale che non risponde). L'amico richiede il primo trattamento a 49€ con il form normale (sulla pagina si dice «trattamento», mai «visita») (`components/porta-un-amico/RichiestaInvito.jsx`): lead magnet `COUPON49`, tag `blackfriday` (la fonte non la manda il sito) e, solo con un invito valido, `codiceInvito` e in fondo alla nota la riga «Porta un amico — invitato da Mario (codice K7P2M9QX4D)»: il gestionale collega la richiesta a chi ha invitato e gli dà la fonte `PORTA_UN_AMICO` (vedi [integrazioni.md](integrazioni.md#porta-un-amico)). Dopo l'invio va a `/conferma-richiesta` con il calendario della prima visita. Chi invita riceve un trattamento gratis per ogni amico, fino a 3 (`MAX_AMICI`, lo stesso limite nel gestionale): lo prenota da `/porta-un-amico/prenota`, col link che gli arriva su WhatsApp dopo la prima visita dell'amico. Sotto il QR del biglietto sulle scrivanie è stampato `studiomobilitas.it/amico`, che rimanda qui tenendo i parametri: il rimando in `App.jsx` va tenuto finché il biglietto è in giro. Anche questa è in `noindex`. Scadenza, prezzi, conto alla rovescia, SEO ed elenco dei problemi sono comuni alle due pagine: `components/black-friday/`.

`/natale-2026` (`pages/landing-pages/Natale2026.jsx`) è fatta a mano: il regalo di Natale che un paziente fa a un genitore o a un nonno che non è mai stato da noi (75 anni o più). 4 trattamenti a 199€ invece di 360€, anche divisi tra due persone (2 a testa), con una lettera di auguri via email; si compra fino al 20/12/2026 alle 23:59. I testi seguono lo studio «Natale 75+ — Studio dei due target e benefici polarizzanti» (08/12/2026): la pagina parla a chi regala, la lettera (`components/natale-2026/Lettera.jsx`) a chi riceve. Parole da non usare: anziano, terza età, fragile, acciacchi, guarire, sbloccare, garantito; mai «raddrizza la schiena» né «previene le cadute», i benefici sono obiettivi con «può aiutare». Grafica e animazioni proprie (`styles/pages/natale-2026.css`, prefisso `nat-`; pezzi in `components/natale-2026/`): neve su tutta la pagina (spegnibile), ghirlanda, slitta, Torino con la Mole, palline, polaroid, finestrelle dell'avvento, busta, pacco regalo, conto alla rovescia, albero, Babbo Natale che sbircia; tutto fermo con «riduci movimento». La VSL arriva dal gestionale col codice `NATALE_2026_VSL`: finché non c'è, al suo posto c'è l'albero. Il modulo «Prepara il regalo» chiede per una o due persone nome, cognome, chi prenota e cellulare, li lascia in sessionStorage e porta a `/natale-2026/pagamento`, che li manda al gestionale nel campo `regalo` dell'ordine. Offerta, date e indirizzi: `components/natale-2026/offerta.js`. Cosa serve al gestionale: [gestionale/natale-2026.md](gestionale/natale-2026.md). È in `noindex`.

`/lm-gpadel-over60` (`pages/landing-pages/LmGpadelOver60.jsx`) è fatta a mano: il Welcome Pack per chi ha giocato il Master Finale Over 60 al GPADEL Torino Cenisia (12/12/2026). Ci si arriva dal QR dei 24 voucher numerati, quindi **l'indirizzo non va cambiato**. I testi seguono il voucher definitivo (fronte e retro): 5 trattamenti a 225€ invece di 450€, da pagare online **entro il 31/12/2026, senza rate**; nessuna scadenza né per la prima visita né per gli altri trattamenti, che si prenotano quando si vuole (i «6 mesi dalla prima visita» sono stati tolti il 06/12/2026, anche dal retro). Nei testi si parla di «trattamenti», mai di «pacchetto». Pagina corta: apertura con Mobilitas × GPADEL e il fronte del voucher (immagine esportata a 3× dal file di design, `public/partnership/gpadel/voucher-over60/`, componente `components/gpadel-over60/VoucherGpadel.jsx`) sopra la foto del campo, i giorni che restano per pagare; «Attivalo in 3 passi» come sul retro, poi le regole e le condizioni parola per parola; domande frequenti; WhatsApp. I tre passi sono tre schede grandi (`components/gpadel-passi/PassiVoucher.jsx`, prefisso `vpa-`, condiviso con il trattamento gratuito): in alto una mini schermata di quello che si vedrà (QR, pagamento, calendario), sotto un'azione per riga con le parole dei bottoni veri («Sì, voglio i miei 5 trattamenti», «Vai al pagamento», «Prenota la prima visita»), poi «E dopo?» con la conferma e la prima visita. Le mini schermate sono solo da guardare: non sono bottoni. Dopo il 31/12/2026 i bottoni portano a WhatsApp. Usa la grafica del Black Friday (`bfx-`) più `styles/pages/gpadel-over60.css` (prefisso `g60-`); prezzi, date, condizioni e indirizzi sono in `components/gpadel-over60/offerta.js`. È in `noindex`. Tutti i bottoni portano a `/lm-gpadel-over60/pagamento` (solo carta e PayPal); dopo il pagamento la conferma mostra il calendario della prima visita. Qui la prima visita **si prenota solo online**, come dice il retro del voucher: la segreteria non chiama. Nelle altre landing invece il calendario è facoltativo (prima visita) o non c'è (Black Friday), e chiama la segreteria. Vedi [integrazioni.md](integrazioni.md#pagamento-online); cosa serve al gestionale è in [gestionale/prima-visita-ordini-online.md](gestionale/prima-visita-ordini-online.md).

`/lm-gpadel-trattamento-gratuito` (`pages/landing-pages/LmGpadelTrattamentoGratuito.jsx`) è la gemella gratuita del Welcome Pack: il voucher Mobilitas × GPADEL che vale **un trattamento osteopatico gratuito**. Sono 3 voucher con due card diverse: «Campione.» per la coppia che vince il Master Finale Over 60 e «Hai vinto!» per il vincitore della lotteria. L'apertura **mostra tutte e due le card vere**, una sotto l'altra con sotto chi la riceve, così ognuno riconosce la sua (`components/gpadel-trattamento-gratuito/CardVoucher.jsx`, immagini in `public/partnership/gpadel/voucher-trattamento-gratuito/`, dati in `CARD` di `offerta.js`). I dati e la conferma non sanno quale card ha in mano chi compila: lì resta il voucher neutro disegnato in HTML (`VoucherOmaggio.jsx`, «0€ da pagare» nella pallina). Su telefono la barra «Prenotalo» c'è già all'arrivo, perché con le due card il bottone dell'apertura sta sotto la prima schermata. L'indirizzo è nel QR stampato: **non va cambiato**. Il voucher non ha un codice da scrivere: si prenota online con i propri dati entro il 31.12.2026, anche per una visita dopo quella data, e la FV a 0€ la dà il codice sconto `GPADELGRATUITO` del gestionale (niente offerta online). I testi seguono il retro definitivo (6/12/2026): «Ritiralo in 3 passi» (Inquadra il QR code · Prenota online · Vieni in studio, «Nessun voucher da presentare»), «premio», date scritte 31.12.2026, condizioni parola per parola; mai «attiva il voucher», né qui né nei dati e nella conferma (il bottone dei dati è «Continua», il timbro del voucher «A tuo nome»). Stessa struttura del Welcome Pack (apertura, «Ritiralo in 3 passi» con lo stesso `PassiVoucher` e le parole dei suoi bottoni, «Da sapere», domande frequenti), senza la foto nell'apertura. Classi `bfx-` e `g60-` più `styles/pages/gpadel-trattamento-gratuito.css` (prefisso `gtg-`); dati e condizioni in `components/gpadel-trattamento-gratuito/offerta.js`. Nei testi si dice «trattamento», come sul voucher; «prima visita» solo per spiegare com'è il primo appuntamento. Le condizioni sono quelle dei due retro: uguali tranne la prima («riservato al vincitore del Campionato Veterani Over 60 2026» e «riservato al biglietto estratto alla lotteria»), che qui sono unite con «o». È in `noindex`. Tutti i bottoni portano a `/lm-gpadel-trattamento-gratuito/attiva` (vedi [integrazioni.md](integrazioni.md#voucher-trattamento-gratuito-gpadel)). Il calendario propone solo Borgaro, Frizzi e Montin.

`/yt-postura` è fatta a mano (`pages/YtPostura.jsx` e `pages/yt-postura/`). Il vecchio template `ConditionLanding` è stato tolto il 02/11/2026: di `components/condition-landing/` restano solo i pezzi che usa `PrimaVisitaLanding` (foto, video, riquadro media dell'apertura, SEO).

Una pagina "solo contenuti" è un oggetto `PAGE` passato al template:

```jsx
const heroVideo = prefetchHeroVideo('SCIATALGIA_VSL') // null se il video non c'è ancora

const PAGE = {
  slug: 'sciatalgia',
  heroVideo,
  // hero, pain, mechanism, reviews, visit, faq, images
  seo: {
    dataPage: 'sciatalgia',
    path: '/sciatalgia',
    ogImage: '/trattamenti/og/anca_flessa-supino_07_orizzontale.jpg',
    // title, description, keywords, condition, therapy, breadcrumbName, faq...
  },
}

export default function Sciatalgia() {
  return <PrimaVisitaLanding page={PAGE} />
}
```

Lo `slug` è la chiave che collega tutto: `pageContext` del popup, `dolori.js`, zona delle foto e classe CSS.

## Aggiungere una landing

1. **Pagina.** Copia una landing simile in `src/pages/landing-prima-visita/<Nome>.jsx` e sostituisci i contenuti.
2. **Route.** In `src/App.jsx` importala e aggiungi `<Route path="/<slug>" element={<Layout hideWhatsApp><Nome /></Layout>} />`.
3. **Popup.** In `src/components/BookingPopup.jsx` aggiungi lo slug a `isLandingVisita` e a `tagsByContext`. Senza il primo passaggio la pagina di conferma non mostra il calendario. Con lo slug `gravidanza` o `pediatria` il calendario mostra solo gli orari degli osteopati di quel percorso (`PERCORSI` in `PrenotaVisita.jsx`).
4. **Dolore.** In `src/data/dolori.js` aggiungi la chiave con `ilTuo`, `per`, `tags` e `parole`. Senza, conferma e recensioni restano generiche.
5. **Foto.** In `src/data/fotoTrattamenti.js` aggiungi lo slug a `ZONE`.
6. **Gestionale.** Verifica che esistano il video `<NOME>_VSL` e il tag `TAG_DOLORE_<NOME>`. Il video lo carica il marketing in Marketing → Video sito, che mostra anche codice, API e URL del player da usare. Se la VSL ha l'audio, aggiungi `videoAudio: true` al `PAGE`: vedi [Video](#video).
7. **Google Ads.** Se la campagna misura la conversione, aggiungi lo slug a `CONVERSIONI_GOOGLE_ADS` in `src/pages/landing-pages/ThankYouRichiesta.jsx`.
8. **Controllo.** Prova su telefono popup, conferma e calendario, poi ricontrolla la [regola sui farmaci](#regole-sui-testi).

## Offerta

| Dato | Valore | Dove |
|------|--------|------|
| Prezzo e durata | 49€, visita di 1h | `landing/VisitaCtas.jsx`, `PrimaVisitaLanding.jsx` |
| Prezzo pieno | 90€ | `prenota-visita/PrenotaVisita.jsx` |
| Posti al mese | 40 | `POSTI_MESE` in `PrimaVisitaLanding.jsx` |
| Totale recensioni | 1000 | `RECENSIONI_TOTALI` in `data/studi.js` |
| Studi | Via Peyron 54, Via Lamarmora 35 | `data/studi.js`, `useConditionSeo.js` |

Se cambia il prezzo, cercalo in tutto `src/`: compare anche nei testi delle singole pagine e nei dati SEO.

## Video

La VSL dell'apertura arriva dal gestionale per codice (`prefetchHeroVideo('<NOME>_VSL')`): il video si cambia dal gestionale senza toccare il sito. Caricamento: file su Cloudflare Stream, poi il responsabile del gestionale registra codice e UID nella tabella `video_sito_web`.

| Tipo | Pagine | Comportamento |
|------|--------|---------------|
| Muta | Le altre landing con video | Autoplay muto in loop, si comporta come una foto |
| Con audio (`videoAudio: true`) | `cervicalgia`, `bruxismo`, `maldischiena`, `sciatalgia` | Parte muta in loop, ben visibile, con la pillola «Tocca per ascoltare» in alto a sinistra; il tocco funziona su tutto il video e lo fa ripartire da capo con audio e controlli. Evento `vsl_audio_on` su Google e `VslAudioOn` su Meta |

I browser non permettono un autoplay con audio: per questo si parte sempre muti. Il player con audio è `condition-landing/VslPlayer.jsx`. `/cervicalgia` è fatta a mano e lo usa direttamente.

In locale il sito chiede i video al gestionale acceso sul Mac (`localhost:8080`). Il suo database parte vuoto: per vedere i video bisogna registrarli anche lì.

## Foto

- Nei config si scrive `/trattamenti/<nome senza estensione>`: `ClImg` lo trasforma nelle versioni `public/trattamenti/web/<nome>-900.jpg` e `-1600.jpg`.
- Le immagini Open Graph sono in `public/trattamenti/og/`, a 1200×630.
- `creaSceltaFoto(slug)` evita di ripetere la stessa serie nella stessa landing. I primi piani intraorali compaiono solo dove la zona è `atm`.
- Il ritaglio di ogni foto è in `data/fuocoFoto.js`.
- Gli originali ad alta risoluzione stanno in `Immagini - dolori/`, cartella locale esclusa da Git.

## Landing dei quiz

Pagine del funnel «Quiz funnel ads»: l'inserzione porta a un quiz su un dolore, una landing per **livello di consapevolezza** (inconsapevole, consapevole del problema, consapevole della soluzione, pienamente consapevole). Ogni livello ha un solo quiz e più inserzioni, una per angolo. Stanno in `src/pages/landing-quiz/`, solo contenuti; struttura, grafica e logica sono in `components/quiz/` (`QuizLanding.jsx`, `QuizDomande.jsx`, `quizApi.js`, stile `quiz-landing.css`, prefisso `mx-qz-`).

| Route | File | Quiz nel gestionale | Angoli |
|-------|------|---------------------|--------|
| `/quiz-reflusso-inconsapevole` | `ReflussoInconsapevole.jsx` | «REFLUSSO - inconsapevole», indirizzo `reflusso-inconsapevole` (pubblicato il 31/12/2026, 8 domande) | `?angolo=normalita` (falsa normalità), `?angolo=causa` (falsa causa) |

- **Le domande arrivano dal gestionale** (Marketing → Quiz): si cambiano lì, senza toccare il sito. Non vanno copiate nel codice. Vedi [integrazioni.md](integrazioni.md#quiz).
- **Angoli.** Il parametro `angolo` nel link dell'inserzione cambia titolo, testo e citazione dell'apertura, che riprendono le parole di quell'inserzione, e mette per primi i suoi segnali in «Ti riconosci?». Senza parametro vale l'apertura `base`. Se cambia il testo di un'inserzione, va aggiornato nel config della pagina.
- **Livello inconsapevole:** nell'apertura la parola «reflusso» non c'è (chi arriva non sa di averlo): compare solo dopo l'ultima domanda. Il nome del quiz nel gestionale è interno e non si mostra mai.
- **Il quiz:** una domanda per schermata con la barra di avanzamento; scelta singola, Sì/No e scala passano da sole alla domanda dopo. Su telefono, quando il quiz parte resta solo la scheda del quiz; la riga con «Indietro» e «Avanti» resta attaccata al fondo dello schermo (una domanda con tante opzioni è più alta dello schermo) e ogni domanda nuova si vede dall'inizio. Un tipo di domanda che la pagina non conosce viene saltato.
- **Segnali d'allarme: il quiz si ferma.** La domanda «Negli ultimi mesi hai avuto uno di questi problemi? Se sì, parlane con il medico» (domanda 4 del gestionale) ferma il quiz: chi segna un'opzione diversa da «Nessuno di questi» non va avanti e vede la schermata «Fermiamoci qui: prima parlane con il tuo medico», con quello che ha segnato, **senza bottoni di prenotazione**. Con le opzioni da pronto soccorso o da 112 compare anche il riquadro «Se sta succedendo adesso, non aspettare» con «Chiama il 112». «Ho sbagliato risposta» riporta alla domanda. La regola è nel config della pagina (`arresto`: id della domanda, opzioni `libere`, opzioni `urgenti`, testi), perché il gestionale non ha un modo per dirlo. Ferma ogni opzione che non è tra le libere, anche una aggiunta dopo. **Se nel gestionale la domanda viene cancellata e rifatta gli id cambiano e il quiz smette di mostrarsi** (contenuto di riserva, errore in console) finché non si aggiorna `arresto`: cambiare i testi della domanda invece non tocca niente. I testi della schermata vanno approvati da chi ha la responsabilità clinica.
- **«Nessuno» sta da solo.** In una scelta multipla l'opzione «Nessuno…» toglie le altre e viceversa: `daSole` nel config (domanda 2) e le `libere` di `arresto`.
- **Contenuto di riserva:** quiz non trovato (indirizzo sbagliato o bozza) o gestionale che non risponde → messaggio, «Riprova» se è un errore, e i bottoni di prenotazione (popup condiviso con il contesto `reflusso`). La pagina non resta mai bianca.
- **Schermata finale provvisoria.** Le inserzioni promettono «un report personalizzato»: oggi non c'è, e non c'è nemmeno il modulo «Compila con i tuoi dati» della strategia, perché il gestionale non riceve ancora risposte e dati (vedi integrazioni). La schermata finale è uguale per tutti, non interpreta le risposte e propone la prima visita. **Le inserzioni non vanno accese finché questo pezzo manca.**
- Sono in `noindex`. Nessun evento nuovo verso Meta o Google.

Per aggiungere un livello o un dolore: copia `ReflussoInconsapevole.jsx`, cambia indirizzo del quiz, testi e angoli, e aggiungi la route in `App.jsx` (`<Layout hideWhatsApp hideFooterCta>`).

## Percorso dell'utente

Il flusso completo, con le chiamate al gestionale, è in [integrazioni.md](integrazioni.md#dalla-landing-alla-visita).
