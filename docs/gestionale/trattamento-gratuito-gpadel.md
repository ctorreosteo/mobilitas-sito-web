# Gestionale: voucher «Trattamento gratuito» GPADEL attivato dal sito

Richiesta del sito al responsabile del gestionale (`mobilitas-hq`). Serve a `/lm-gpadel-trattamento-gratuito` e vale per ogni voucher gratuito futuro. Si appoggia agli ordini online e alle API della prima visita di [prima-visita-ordini-online.md](prima-visita-ordini-online.md): va fatta dopo, o insieme.

## In breve

1. Offerta `GPADEL_TRATTAMENTO_GRATUITO_2026` a 0€: servizio `FV`, sconto 100%, al massimo 3, fino al 31/12/2026, fonte GPADEL.
2. Attivazione senza pagamento: `POST /api/sito/checkout/omaggi`, una per codice fiscale, 409 dopo la terza.
3. Prenotazione dal sito: paziente, acquisto `FV` a 0€ e visita, solo entro il 31/12/2026. La visita può essere anche dopo.
4. Osteopati fissi: Peyron 54 solo Enrico Borgaro, Lamarmora 35 solo Marco Montin, sia negli orari sia nella prenotazione.
5. Email di conferma col bottone «Prenota il trattamento».
6. Gli omaggi in Ordini online, con l'etichetta «Omaggio».

## Perché

Con GPADEL diamo **3 voucher** che valgono **un trattamento osteopatico gratuito**: due alla coppia che vince il Master Finale Over 60 (12/12/2026, GPADEL Torino Cenisia) e uno al vincitore della lotteria. Il QR del voucher porta a `https://www.studiomobilitas.it/lm-gpadel-trattamento-gratuito` (indirizzo già stampato: non cambia). Lì la persona attiva il voucher con i suoi dati e prenota da sola il trattamento, senza passare dalla segreteria.

Nel gestionale serve **un acquisto FV con lo sconto totale** (FV e non VS: decisione di Riccardo del 06/12/2026), e la visita prenotata su quell'acquisto, con un osteopata preciso per studio (punto 3). Gli ordini online di oggi non bastano: passano sempre da PayPal, e PayPal non incassa 0€. Serve quindi un'attivazione senza pagamento (punto 2). Il sito è pronto (ramo `landing-gpadel-over60`).

**Niente codice sul voucher** (decisione di Riccardo, 5/12/2026): al cliente si chiedono solo i dati. Le protezioni sono il tetto di 3 e una sola attivazione per codice fiscale. Chi ha il link può comunque prendersi un posto: la segreteria guarda i nomi in Ordini online (punto 5) e, se uno non è un vincitore, lo toglie dal conteggio.

## 1. Offerta `GPADEL_TRATTAMENTO_GRATUITO_2026`

Nuova riga in `offerte_online`, come `GPADEL_OVER60_2026`. Le colonne `max_ordini`, `prenota_prima_visita`, `url_prenotazione`, `lead_magnet_id` e `fonte_id` le aggiunge la migrazione di [prima-visita-ordini-online.md](prima-visita-ordini-online.md). Se questa migrazione esce prima, le aggiunge con lo stesso `ADD COLUMN IF NOT EXISTS`, così l'ordine di rilascio non conta.

| Campo | Valore |
|-------|--------|
| `codice` | `GPADEL_TRATTAMENTO_GRATUITO_2026` (il sito usa questo codice) |
| `nome` | Trattamento gratuito GPADEL |
| `importo` | 0.00 |
| `servizio_id` | `FV` («Prima visita in studio», 90€) |
| `valida_dal` | Dal rilascio |
| `valida_fino` | 31/12/2026 23:59:59 ora di Roma: ultimo momento per attivare **e** per prenotare |
| `codice_sconto_id` | `GPADELGRATUITO`: PERCENTUALE 100, solo `FV`, tutte le modalità di pagamento, fino al 31/12/2026, `max_utilizzi` 3, una volta per paziente. Stesso meccanismo di `PORTA_UN_AMICO_BLACK_FRIDAY_2026` (V624), che dà una VS a 0€. **Esiste già in produzione:** l'ha creato Riccardo a mano dalla pagina Codici sconto il 6/12/2026. L'offerta usa quello, non va ricreato |
| `prenota_prima_visita` | vera |
| `max_ordini` | 3 (la stessa colonna del tetto di 24 Welcome Pack) |
| `url_prenotazione` | `https://www.studiomobilitas.it/lm-gpadel-trattamento-gratuito/grazie` |
| `fonte_id` | `GPADEL` (esiste già) |
| `lead_magnet_id` | Nessuno: per le statistiche basta la fonte (Riccardo) |

**Al massimo 3 attivazioni: è obbligatorio.** Si contano gli ordini dell'offerta `PAGATO` o `IN_VERIFICA`, come per il Welcome Pack. Gli omaggi nascono già `PAGATO`. Raggiunto il tetto, `GET /api/sito/checkout/offerte/{codice}` risponde `disponibile: false`, `esaurita: true` e `motivo` «I trattamenti gratuiti sono esauriti». Con `esaurita` vera il sito non mostra il form ma una pagina che spiega perché: la coppia vincitrice del torneo e il vincitore della lotteria hanno già attivato il loro voucher.

**Dopo il 31/12/2026** la stessa `GET` risponde `disponibile: false` col `motivo` «Il trattamento gratuito andava prenotato entro il 31.12.2026». Il sito lo mostra al posto del form. I testi verso il cliente usano le parole del retro del voucher («Prenota online», «premio»): mai «attivare».

`GET /api/sito/checkout/offerte/{codice}` deve funzionare anche senza PayPal quando l'importo è 0. Oggi `motivoNonAcquistabile` risponde «I pagamenti online non sono disponibili» se `paypal.ambiente()` è null: per le offerte a 0€ va saltato. `ambiente` vale `LIVE` in produzione e `SIMULATO` altrove, così gli ordini di prova restano marcati come oggi.

## 2. Attivazione: `POST /api/sito/checkout/omaggi`

Pubblica come le altre di `/api/sito/checkout`: permitAll, CORS studiomobilitas.it, al massimo 10 richieste al minuto per IP, come la creazione degli ordini.

Corpo, con gli stessi dati e gli stessi controlli di `POST /ordini` (`compilaFatturazione`):

```json
{
  "offerta": "GPADEL_TRATTAMENTO_GRATUITO_2026",
  "nome": "Mario", "cognome": "Rossi", "codiceFiscale": "RSSMRA80A01L219M",
  "email": "mario.rossi@example.com", "cellulare": "333 123 4567",
  "indirizzo": "Via Roma 1", "cap": "10100", "citta": "Torino", "nazione": "Italia",
  "consensoPrivacy": true
}
```

Risposta (il sito la usa come la ricevuta di un pagamento; `ordine` è il token, il resto si mostra):

```json
{ "ordine": "<token>", "numero": 702, "descrizione": "Trattamento gratuito GPADEL", "nome": "Mario", "email": "mario.rossi@example.com", "ambiente": "LIVE" }
```

Cosa fa, con la riga dell'offerta bloccata (`SELECT … FOR UPDATE` su `offerte_online`), così due persone insieme non superano il tetto:

1. **Controlli.** L'offerta esiste, ha importo 0 ed è nelle date (`valida_fino`). Dopo il 31/12: 400 «Il trattamento gratuito andava prenotato entro il 31.12.2026».
2. **Stessa persona.** Se c'è già un ordine dell'offerta, `PAGATO` o `IN_VERIFICA`, **con lo stesso codice fiscale**, risponde 200 con quella stessa attivazione. Copre il doppio clic, il ricaricamento e chi riattiva da un altro telefono, e impedisce a una persona di prendere due posti. Questo controllo viene prima del tetto: chi ha preso il terzo posto e ricarica la pagina non deve vedere «esaurito».
3. **Tetto.** Se gli ordini `PAGATO` o `IN_VERIFICA` dell'offerta sono già 3 (`max_ordini`), risponde **409** col messaggio «I trattamenti gratuiti sono esauriti». Il sito, col 409, mostra la pagina dell'offerta esaurita.
4. **Ordine.** Crea l'ordine già concluso: `importo` 0, `stato` `PAGATO`, `pagato_il` adesso, dati di fatturazione, `consenso_privacy_il`, IP, ambiente. Niente PayPal. Per `pagato_con` e `metodo_pagamento` serve un valore che dica «omaggio» (es. `pagato_con = OMAGGIO`): **da decidere** come stare nei vincoli di V618.
5. **Email** di conferma (punto 4).

L'attivazione **non** crea paziente né acquisto: nascono alla prenotazione, insieme alla visita (punto 3).

Errori: **400** col messaggio da mostrare (il sito lo scrive sopra il bottone), **409** solo per l'offerta esaurita, **404** se l'offerta non c'è.

## 3. Prenotazione: FV a sconto totale, un solo osteopata per studio, entro il 31/12

Tre regole di Riccardo (5/12/2026), **obbligatorie**:

- **Acquisto FV a sconto totale.** Quando la persona prenota, nasce l'acquisto `FV` con lo sconto `GPADELGRATUITO` (totale 0, nessun pagamento) e la visita va su quell'acquisto. Mai una seconda FV da 49€ (`creaPazienteDaRichiesta`, `COUPON49`), mai un acquisto da pagare. Vale anche per chi è già paziente.
- **Un solo osteopata per studio.** A Peyron 54 si prenota solo con **Enrico Borgaro**, a Lamarmora 35 solo con **Marco Montin**.
- **Prenotare entro il 31/12/2026.** Conta il giorno in cui si prenota, non quello della visita: il 30/12 si può prenotare un trattamento a gennaio.

Le API sono quelle di [prima-visita-ordini-online.md](prima-visita-ordini-online.md) (`GET`/`POST /api/sito/checkout/ordini/{ordine}/prima-visita`), con le differenze qui sotto.

### Osteopati dell'offerta

Tabella nuova, generale, così un'altra offerta può avere i suoi osteopati senza toccare il codice:

```sql
CREATE TABLE IF NOT EXISTS offerte_online_osteopati (
    id           BIGSERIAL PRIMARY KEY,
    offerta_id   BIGINT NOT NULL REFERENCES offerte_online(id) ON DELETE CASCADE,
    studio_id    BIGINT NOT NULL REFERENCES studi(id),
    osteopata_id BIGINT NOT NULL REFERENCES osteopati(id),
    UNIQUE (offerta_id, studio_id, osteopata_id)
);
```

Due righe per `GPADEL_TRATTAMENTO_GRATUITO_2026`: Peyron 54 con Enrico Borgaro, Lamarmora 35 con Marco Montin (`m.montin@studiomobilitas.it`, l'unico Montin). Se un'offerta ha righe, si prenota solo con quegli osteopati. Uno studio senza righe per quell'offerta non ha orari. Le offerte senza righe restano come oggi. Il filtro si aggiunge a `prenotabile_sito`, che oggi è vero per tutti e due.

### Orari: `GET /api/sito/prenotazione/disponibilita?studio=…&offerta=…`

Parametro nuovo `offerta`, come `percorso` per gravidanza e pediatria. Con un'offerta che ha osteopati, la risposta contiene solo i loro orari liberi in quello studio. Con un'offerta sconosciuta, o senza osteopati, la risposta è la stessa di oggi. La chiave della cache diventa studio + percorso + offerta. Il sito manda già `offerta=GPADEL_TRATTAMENTO_GRATUITO_2026` dal calendario della conferma (prop `offerta` di `PrenotaVisita`).

### Scadenza nella `GET …/prima-visita`

Dopo `valida_fino` (31/12/2026 23:59:59), se l'ordine non ha ancora una visita prenotata: `prenotabile: false`, `motivo` «Il trattamento gratuito andava prenotato entro il 31.12.2026». Il sito mostra il motivo e il bottone WhatsApp. Se la visita c'è già, la `GET` la restituisce come sempre, anche se è dopo il 31/12. Nessun controllo sulla data della visita.

### Prenotazione: `POST …/prima-visita`

Con la riga dell'ordine bloccata, nella stessa transazione:

1. **Scadenza.** Dopo `valida_fino`, risponde 400 col motivo qui sopra.
2. **Orario.** Candidati dello studio (`candidati`), filtrati sugli osteopati dell'offerta in quello studio, poi `scegliCandidato`. Se l'orario non è più libero per quell'osteopata, risponde 409 come oggi. La data della visita può essere dopo il 31/12.
3. **Paziente.** Lo collega col codice fiscale. Se non c'è, lo crea dai dati di fatturazione, come `POST /api/ordini-online/{id}/crea-paziente`.
4. **Acquisto.** Crea l'acquisto `FV` con `GPADELGRATUITO` (`OrdineOnlineAcquisti.registra`). Con importo 0 il pagamento da 0€ si salta. Da verificare che un acquisto a totale 0 risulti saldato e non «da saldare».
5. **Visita.** `PRENOTATA`, 60 minuti, sull'acquisto FV, con l'osteopata scelto al punto 2 e la nota «Prenotata dal paziente dal sito (voucher trattamento gratuito GPADEL, ordine n. X)». Passa da `VisitaService.createVisita`, così la conferma WhatsApp è quella di sempre.
6. **Statistiche.** La richiesta `COMPLETED` con la fonte GPADEL dell'offerta, senza lead magnet, come il punto 5 di prima-visita-ordini-online.md.

Se un passo fallisce, non resta niente: niente acquisto senza visita. Una sola visita per ordine.

**Anche chi è già nostro paziente prenota da qui**, con l'osteopata dello studio che sceglie: la regola di Riccardo vale per tutti.

**Da verificare:** Enrico Borgaro ha disponibilità a Peyron 54 e Marco Montin a Lamarmora 35. Quella di Montin è ricorrente dal 18/06/2026 (V173). Senza disponibilità nelle prossime tre settimane, il calendario dice che quello studio è pieno.

## 4. Email di conferma

Per le offerte a 0€: niente totale, PayPal o fattura. L'email usa le parole del retro del voucher: «Ora prenota il tuo trattamento gratuito», «Prenota online entro il 31.12.2026: la visita può essere fissata anche dopo» e «Nessun voucher da presentare». Ha un bottone **«Prenota il trattamento»** che apre `url_prenotazione` + `?ordine={token}`:

```text
https://www.studiomobilitas.it/lm-gpadel-trattamento-gratuito/grazie?ordine={token}
```

Il sito accetta già questo link, anche da un altro telefono.

## 5. Pagina Ordini online

Gli omaggi si vedono come gli altri ordini, con l'etichetta «Omaggio». Hanno importo 0, quindi non spostano i totali.

Senza codice sul voucher, la segreteria controlla che i 3 nomi siano quelli dei vincitori. Se uno non lo è, porta l'ordine fuori dal conteggio (es. `RIFIUTATO`) e annulla la sua visita: il posto torna libero.

## Finché non è pronto

- **Landing.** `/lm-gpadel-trattamento-gratuito` funziona già: non chiama il gestionale.
- **Attivazione.** Senza l'offerta (404) `/attiva` non mostra il form ma «Prenotiamo insieme il tuo trattamento» con il bottone WhatsApp. Chi scrive va gestito a mano: paziente, acquisto FV con sconto 100% e visita, con Enrico Borgaro a Peyron 54 o Marco Montin a Lamarmora 35. Anche a mano: al massimo 3 e entro il 31/12.
- **Calendario.** Se l'attivazione c'è ma le API della prima visita no, la conferma dice «Ti scriviamo noi su WhatsApp entro un giorno lavorativo».

## Prove e rilascio

1. **In locale** (ambiente `SIMULATO`, sito su `localhost:5173`):
   - attiva e prenota dalla conferma, poi controlla l'acquisto `FV` a totale 0 con `GPADELGRATUITO`, la visita su quell'acquisto e nessun pagamento;
   - controlla che il calendario di Peyron 54 abbia solo gli orari di Enrico Borgaro e quello di Lamarmora 35 solo quelli di Marco Montin, e che la visita prenotata sia loro;
   - riattiva con lo stesso codice fiscale: 200 con la stessa attivazione, nessun ordine nuovo;
   - attiva con 3 codici fiscali diversi, poi controlla che la `GET` dell'offerta dia `esaurita: true`, che un quarto codice fiscale riceva 409 e che il terzo, rimandato, riceva ancora 200;
   - porta uno dei 3 ordini fuori da `PAGATO` e `IN_VERIFICA` (es. `RIFIUTATO`) e controlla che l'offerta torni attivabile;
   - con `valida_fino` nel passato: la `GET` dell'offerta non è disponibile, la `POST /omaggi` dà 400, la `GET …/prima-visita` di un ordine senza visita dà `prenotabile: false`;
   - con `valida_fino` domani, prenota una visita fra un mese: va bene;
   - apri il link `…/grazie?ordine=<token>` in un'altra finestra;
   - prova un codice fiscale di un paziente già seguito: prenota come gli altri, con l'osteopata dello studio.
2. **Ordine di rilascio.** Prima il backend, poi il sito.
3. **In produzione.** Attiva e prenota con dati di prova, poi controlla: l'ordine a 0€ in Ordini online, l'acquisto `FV` a totale 0 senza pagamento, la visita sull'acquisto con Borgaro o Montin, nessuna FV da 49€ né `COUPON49`, l'email col bottone. Alla fine togli l'ordine dal conteggio (es. `RIFIUTATO`) e cancella visita, acquisto e richiesta di prova. **Va fatto prima che i vincitori attivino i loro voucher**: finché l'ordine di prova conta, occupa uno dei 3 posti.
