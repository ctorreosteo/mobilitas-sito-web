# Gestionale: voucher «Trattamento gratuito» GPADEL attivato dal sito

Richiesta del sito al responsabile del gestionale (`mobilitas-hq`). Serve a `/lm-gpadel-trattamento-gratuito` e vale per ogni voucher gratuito futuro. Si appoggia agli ordini online e alle API della prima visita di [prima-visita-ordini-online.md](prima-visita-ordini-online.md): va fatta dopo, o insieme.

## Perché

Con GPADEL diamo **3 voucher** che valgono **un trattamento osteopatico gratuito**: due alla coppia che vince il Master Finale Over 60 (12/12/2026, GPADEL Torino Cenisia) e uno al vincitore della lotteria. Il QR del voucher porta a `https://www.studiomobilitas.it/lm-gpadel-trattamento-gratuito` (indirizzo già stampato: non cambia). Lì la persona attiva il voucher col codice stampato sopra e i suoi dati, poi prenota da sola il trattamento, senza passare dalla segreteria.

Nel gestionale serve **un acquisto VS con lo sconto totale**, e la visita prenotata su quell'acquisto, con un osteopata preciso per studio (punto 4). Gli ordini online di oggi non bastano: passano sempre da PayPal, e PayPal non incassa 0€. Serve quindi un'attivazione senza pagamento (punto 3). Il sito è pronto (ramo `landing-gpadel-over60`).

Il codice del voucher è l'unica protezione: senza, chiunque abbia il link (che gira facilmente su WhatsApp) può prendersi un trattamento gratis.

## 1. Offerta `GPADEL_TRATTAMENTO_GRATUITO_2026`

Nuova riga in `offerte_online`, come `GPADEL_OVER60_2026`. Le colonne `max_ordini`, `prenota_prima_visita`, `url_prenotazione`, `lead_magnet_id` e `fonte_id` le aggiunge la migrazione di [prima-visita-ordini-online.md](prima-visita-ordini-online.md). Se questa migrazione esce prima, le aggiunge con lo stesso `ADD COLUMN IF NOT EXISTS`, così l'ordine di rilascio non conta.

| Campo | Valore | Da decidere |
|-------|--------|-------------|
| `codice` | `GPADEL_TRATTAMENTO_GRATUITO_2026` | No: il sito usa questo codice |
| `nome` | Trattamento gratuito GPADEL | |
| `importo` | 0.00 | No |
| `servizio_id` | `VS` («1 visita osteopatica») | No: deciso da Riccardo |
| `valida_dal` | Dal rilascio | |
| `valida_fino` | Scadenza del voucher, ora di Roma | **Sì**: Riccardo deve decidere la data, che va anche sul retro del voucher |
| `codice_sconto_id` | `GPADELGRATUITO`: PERCENTUALE 100, solo `VS`, `max_utilizzi` 3. Come `PORTA_UN_AMICO_BLACK_FRIDAY_2026` (V624), che è già una VS a 0€ | |
| `prenota_prima_visita` | vera (colonna proposta in prima-visita-ordini-online.md) | |
| `max_ordini` | 3 (la stessa colonna del tetto di 24 Welcome Pack) | No: deciso da Riccardo |
| `url_prenotazione` | `https://www.studiomobilitas.it/lm-gpadel-trattamento-gratuito/grazie` | |
| `fonte_id` | `GPADEL` (esiste già) | |
| `lead_magnet_id` | Nuovo `GPADEL_GRATUITO`, «Trattamento gratuito GPADEL», valore commerciale 0 | **Sì**: lead magnet a parte o solo la fonte |

**Al massimo 3 attivazioni: è obbligatorio.** Si contano gli ordini dell'offerta `PAGATO` o `IN_VERIFICA`, come per il Welcome Pack. Gli omaggi nascono già `PAGATO`. Raggiunto il tetto, `GET /api/sito/checkout/offerte/{codice}` risponde `disponibile: false`, `esaurita: true` e `motivo` «I trattamenti gratuiti sono esauriti». Il campo `esaurita` è lo stesso del Welcome Pack. Con `esaurita` vera il sito non mostra il form ma una pagina che spiega perché: la coppia vincitrice del torneo e il vincitore della lotteria hanno già attivato il loro voucher.

`GET /api/sito/checkout/offerte/{codice}` deve funzionare anche senza PayPal quando l'importo è 0. Oggi `motivoNonAcquistabile` risponde «I pagamenti online non sono disponibili» se `paypal.ambiente()` è null: per le offerte a 0€ va saltato. `ambiente` vale `LIVE` in produzione e `SIMULATO` altrove, così gli ordini di prova restano marcati come oggi.

## 2. Codici dei voucher

Un codice univoco per voucher, stampato sul voucher. Proposta: tabella `voucher_offerte`.

| Colonna | Contenuto |
|---------|-----------|
| `id` | |
| `offerta_id` | FK `offerte_online` |
| `codice` | UNIQUE. 6 caratteri senza quelli che si confondono: `23456789ABCDEFGHJKMNPQRSTUVWXYZ` (niente 0, O, 1, I, L) |
| `nota` | Uso interno, es. «Vincitore Master Over 60», «Lotteria n. 3». Il sito non la vede |
| `ordine_id` | FK `ordini_online`, null finché il voucher non è attivato |
| `attivato_il` | |

**3 voucher, quindi 3 codici**: due per la coppia vincitrice del torneo (`nota` «Vincitore Master Over 60 (1)» e «(2)») e uno per la lotteria (`nota` «Lotteria»). I codici li genera la migrazione, o uno script del gestionale, e la lista va a chi stampa i voucher **prima del 12/12**. I codici e il tetto di 3 servono entrambi. Il codice impedisce che uno sconosciuto col link prenda il posto di un vincitore. Il tetto tiene il limite anche se un giorno si aggiungono codici, e fa vedere la pagina «esaurita».

Il sito accetta anche il codice nel QR: `/lm-gpadel-trattamento-gratuito?codice=K7P2MQ` lo compila da solo. Serve solo se si stampa un QR diverso per voucher. Altrimenti si stampa il QR generico e il codice a parte.

## 3. API di attivazione: `POST /api/sito/checkout/omaggi`

Pubblica come le altre di `/api/sito/checkout` (permitAll, CORS studiomobilitas.it). Limiti per IP: 10/min, come la creazione degli ordini, e in più un tetto ai codici sbagliati (proposta: 10 all'ora per IP), così i codici non si possono indovinare per tentativi.

Corpo, con gli stessi dati e gli stessi controlli di `POST /ordini` (`compilaFatturazione`), più il codice:

```json
{
  "offerta": "GPADEL_TRATTAMENTO_GRATUITO_2026",
  "codiceVoucher": "K7P2MQ",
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

Cosa fa, con la riga dell'offerta bloccata (`SELECT … FOR UPDATE` su `offerte_online`, poi sulla riga del codice), così due persone insieme non superano il tetto e lo stesso codice non si attiva due volte:

1. **Controlli.** L'offerta esiste, ha importo 0 ed è nelle date. Il codice, maiuscolo e senza spazi né trattini, esiste per quell'offerta.
2. **Doppio invio.** Se il codice è già attivato **con lo stesso codice fiscale**, risponde 200 con la stessa attivazione: doppio clic, ricaricamento, rete lenta. Questo controllo viene prima del tetto: chi ha preso il terzo posto e ricarica la pagina non deve vedere «esaurito».
3. **Tetto.** Se gli ordini `PAGATO` o `IN_VERIFICA` dell'offerta sono già 3 (`max_ordini`), risponde **409** col messaggio «I trattamenti gratuiti sono esauriti». Il sito, col 409, mostra la pagina dell'offerta esaurita.
4. **Codice usato.** Se il codice è già attivato da un altro codice fiscale, risponde 400.
5. **Ordine.** Crea l'ordine già concluso: `importo` 0, `stato` `PAGATO`, `pagato_il` adesso, dati di fatturazione, `consenso_privacy_il`, IP, ambiente. Niente PayPal. Per `pagato_con` e `metodo_pagamento` serve un valore che dica «omaggio» (es. `pagato_con = OMAGGIO`): **da decidere** come stare nei vincoli di V618.
6. **Codice.** Segna `ordine_id` e `attivato_il` sul codice.
7. **Email** di conferma (punto 5).

L'attivazione **non** crea paziente né acquisto: nascono alla prenotazione, insieme alla visita (punto 4).

Errori: **400** col messaggio da mostrare (il sito lo scrive sopra il bottone), **409** solo per l'offerta esaurita, **404** se l'offerta non c'è. Messaggi proposti per i 400:

- «Questo codice non esiste: controlla di averlo scritto come sul voucher.»
- «Questo voucher è già stato attivato. Se non sei stato tu, scrivici su WhatsApp.»
- «Questo voucher è scaduto il 31 marzo 2027.» (con la data vera)
- «Hai già attivato un trattamento gratuito: ti aspettiamo in studio!» (**da decidere**: un solo voucher per codice fiscale)

## 4. Prenotazione: VS a sconto totale, un solo osteopata per studio

Due regole di Riccardo (5/12/2026), **obbligatorie**:

- **Acquisto VS a sconto totale.** Quando la persona prenota, nasce l'acquisto `VS` con lo sconto `GPADELGRATUITO` (totale 0, nessun pagamento) e la visita va su quell'acquisto. Mai una FV da 49€, mai `COUPON49`, mai un acquisto da pagare.
- **Un solo osteopata per studio.** A Peyron 54 si prenota solo con **Enrico Borgaro**, a Lamarmora 35 solo con **Marco Montin**.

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

### Prenotazione: `POST …/prima-visita`

Con la riga dell'ordine bloccata, nella stessa transazione:

1. **Orario.** Candidati dello studio (`candidati`), filtrati sugli osteopati dell'offerta in quello studio, poi `scegliCandidato`. Se l'orario non è più libero per quell'osteopata, risponde 409 come oggi.
2. **Paziente.** Lo collega col codice fiscale. Se non c'è, lo crea dai dati di fatturazione, come `POST /api/ordini-online/{id}/crea-paziente`.
3. **Acquisto.** Crea l'acquisto `VS` con `GPADELGRATUITO` (`OrdineOnlineAcquisti.registra`). Con importo 0 il pagamento da 0€ si salta. Da verificare che un acquisto a totale 0 risulti saldato e non «da saldare».
4. **Visita.** `PRENOTATA`, 60 minuti, sull'acquisto VS, con l'osteopata scelto al punto 1 e la nota «Prenotata dal paziente dal sito (voucher trattamento gratuito GPADEL, codice K7P2MQ)». Passa da `VisitaService.createVisita`, così la conferma WhatsApp è quella di sempre.
5. **Statistiche.** La richiesta `COMPLETED` con fonte e lead magnet dell'offerta, come il punto 5 di prima-visita-ordini-online.md.

Se un passo fallisce, non resta niente: niente acquisto senza visita. Una sola visita per ordine.

**Anche chi è già nostro paziente prenota da qui**, con l'osteopata dello studio che sceglie: la regola di Riccardo vale per tutti, quindi non serve un caso a parte.

**Voucher scaduto** (solo se Riccardo decide una scadenza: oltre `valida_fino`, senza visita prenotata): nella `GET`, `prenotabile: false` col motivo e la data.

**Da verificare:** Enrico Borgaro ha disponibilità a Peyron 54 e Marco Montin a Lamarmora 35. Quella di Montin è ricorrente dal 18/06/2026 (V173). Senza disponibilità nelle prossime tre settimane, il calendario dice che quello studio è pieno.

## 5. Email di conferma

Per le offerte a 0€: niente totale, PayPal o fattura. L'email dice «Il tuo trattamento gratuito è attivo», col codice del voucher, e ha un bottone **«Prenota il trattamento»** che apre:

```text
https://www.studiomobilitas.it/lm-gpadel-trattamento-gratuito/grazie?ordine={token}
```

Il sito accetta già questo link, anche da un altro telefono. Va bene la colonna `offerte_online.url_prenotazione` proposta per il Welcome Pack.

## 6. Pagina Ordini online

Gli omaggi si vedono come gli altri ordini, con l'etichetta «Omaggio», il codice del voucher e la sua `nota`. Hanno importo 0, quindi non spostano i totali. Nelle statistiche entrano con la richiesta `COMPLETED` del punto 4, con fonte GPADEL. **Da decidere**: se serve anche un lead magnet a parte (`GPADEL_GRATUITO`) o basta la fonte.

## Finché non è pronto

- **Landing.** `/lm-gpadel-trattamento-gratuito` funziona già: non chiama il gestionale.
- **Attivazione.** Senza l'offerta (404) `/attiva` non mostra il form ma «Attiviamo insieme il tuo voucher» con il bottone WhatsApp. Chi scrive va gestito a mano: paziente, acquisto VS con sconto 100% e visita, con Enrico Borgaro a Peyron 54 o Marco Montin a Lamarmora 35. Anche a mano, al massimo 3.
- **Calendario.** Se l'attivazione c'è ma le API della prima visita no, la conferma dice «Ti scriviamo noi su WhatsApp entro un giorno lavorativo».

## Prove e rilascio

1. **In locale** (ambiente `SIMULATO`, sito su `localhost:5173`):
   - attiva un codice e prenota dalla conferma, poi controlla l'acquisto `VS` a totale 0 con `GPADELGRATUITO`, la visita su quell'acquisto e nessun pagamento;
   - controlla che il calendario di Peyron 54 abbia solo gli orari di Enrico Borgaro e quello di Lamarmora 35 solo quelli di Marco Montin, e che la visita prenotata sia loro;
   - riprova lo stesso codice con un altro codice fiscale (400) e con lo stesso (200, stessa attivazione);
   - attiva 3 codici, poi controlla che la `GET` dell'offerta dia `esaurita: true` e che un quarto codice valido riceva 409, mentre il terzo codice reinviato col suo codice fiscale riceva ancora 200;
   - porta uno dei 3 ordini fuori da `PAGATO` e `IN_VERIFICA` (es. `RIFIUTATO`) e controlla che l'offerta torni attivabile;
   - prova un codice inventato;
   - apri il link `…/grazie?ordine=<token>` in un'altra finestra;
   - prova un codice fiscale di un paziente già seguito: prenota come gli altri, con l'osteopata dello studio.
2. **Ordine di rilascio.** Prima il backend, poi il sito.
3. **In produzione.** Attiva un codice di prova e prenota, poi controlla: l'ordine a 0€ in Ordini online, l'acquisto `VS` a totale 0 senza pagamento, la visita sull'acquisto con Borgaro o Montin, nessun FV da 49€ né `COUPON49`, l'email col bottone. Alla fine togli l'ordine dal conteggio (es. `RIFIUTATO`), cancella visita, acquisto, richiesta e codice di prova. **Va fatto prima che i vincitori attivino i loro voucher**: finché l'ordine di prova conta, occupa uno dei 3 posti.
