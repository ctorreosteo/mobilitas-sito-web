# Gestionale: Welcome Pack GPADEL, pagamento online e prima visita prenotata dal sito

Richiesta del sito al responsabile del gestionale (`mobilitas-hq`). Serve al Welcome Pack GPADEL, `/lm-gpadel-over60`, e vale per ogni offerta futura che si paga online e si prenota da soli. Anche il voucher gratuito GPADEL ([trattamento-gratuito-gpadel.md](trattamento-gratuito-gpadel.md)) usa le stesse colonne e le stesse API.

**Scadenza: in produzione entro venerdì 11/12/2026.** I voucher si consegnano sabato 12/12 e da lì in poi si può scansionare il QR.

## Perché

Al Master Finale Over 60 del 12/12/2026 (GPADEL Torino Cenisia) diamo 24 voucher numerati. Ogni voucher vale 5 trattamenti a 225€ invece di 450€. Le condizioni sono quelle stampate sul retro:

- si paga online entro il 31/12/2026, senza rate;
- dopo il pagamento si prenota online;
- i trattamenti si fanno entro 6 mesi dalla prima visita.

Il QR porta a `/lm-gpadel-over60`. Da lì si paga con gli ordini online che già esistono, poi si scelgono da soli studio, giorno e ora della prima visita.

**La prima visita si prenota solo online.** È la differenza rispetto alle altre offerte:

- nella prima visita a 49€ il calendario è facoltativo e la segreteria chiama comunque;
- nel Black Friday la segreteria chiama dopo il pagamento.

Qui la segreteria non chiama: sono indispensabili tanto le API della prima visita quanto l'email con il bottone.

Il calendario della prima visita che esiste oggi (`/api/sito/prenotazione`) non va bene, perché:

- forza il coupon `COUPON49`;
- crea un acquisto FV da 49€.

Chi ha già pagato 225€ si troverebbe una prima visita da pagare in studio. Servono quindi API che prenotano la prima visita **sull'acquisto dell'ordine** (punto 4).

Il sito è pronto (ramo `landing-gpadel-over60`) e usa già i nomi scritti qui: codice dell'offerta, percorsi delle API, campi JSON. Non vanno cambiati.

## In breve

| # | Cosa | Dove |
|---|------|------|
| 1 | Servizio `PC`, codice sconto `GPADELOVER60`, lead magnet `GPADEL_225`, offerta `GPADEL_OVER60_2026` | Migrazione |
| 1 | Colonne nuove di `offerte_online`: `max_ordini`, `rate_ammesse`, `prenota_prima_visita`, `url_prenotazione`, `lead_magnet_id`, `fonte_id` | Migrazione |
| 2 | Tetto di 24 ordini pagati, con il campo `esaurita` | Checkout del sito |
| 3 | Niente rate: rifiutare `PAYPAL_RATE` | Checkout del sito |
| 4 | `GET` e `POST /api/sito/checkout/ordini/{ordine}/prima-visita` | API nuove |
| 5 | Richiesta `COMPLETED` con fonte GPADEL e lead magnet `GPADEL_225`, per le statistiche marketing | Nella `POST` della prima visita |
| 6 | Email di conferma con il bottone «Prenota la prima visita», senza «la segreteria ti chiama» | `OrdineOnlineEmail` |
| 7 | Stato della prima visita nella scheda dell'ordine | Pagina Ordini online |
| 8 | PC1 trattata come prima visita, e `PC` nella legenda dei compensi | Cartella clinica, WhatsApp, statistiche, compensi |

Sono tutti indispensabili. È facoltativo solo il promemoria automatico del punto 7.

### Decisioni già prese (Riccardo, 5/12/2026)

- **Servizio.** Sigla `PC`, 5 visite, listino 450€.
  - Segue lo schema delle sigle: la seconda lettera dice quante visite (PS 6, PO 8, PD 10).
  - Le sigle che iniziano con «GP» vanno evitate: `GP` è già il percorso gravidanza e pediatria.
- **Tetto di 24 vendite:** sì.
- **Statistiche marketing:** sì, come pazienti arrivati da GPADEL.
- **Numero del voucher:** non si chiede al pagamento.
- **Prima visita:** solo online, la segreteria non chiama.

## 1. Migrazione

Va numerata dopo l'ultima (oggi V672) e scritta come V617/V619, cioè ripetibile senza danni.

Il trattamento gratuito aggiunge alcune delle stesse colonne. Con `ADD COLUMN IF NOT EXISTS` le due migrazioni si possono rilasciare in qualunque ordine.

| Cosa | Valore |
|------|--------|
| Servizio | `PC`, «Percorso di 5 visite osteopatiche (Welcome Pack GPADEL Over 60)». 5 visite da 60 minuti. Prezzo, anticipato e rate a 450€ (5 × 90€), 1 rata |
| Codice sconto | `GPADELOVER60`, FISSO = anticipato di `PC` − 225 (cioè 225). Vale solo per `PC` e solo `TUTTO_ANTICIPATO`, fino al 31/12/2026, `max_utilizzi` 24, una volta per paziente. Lo può usare anche la segreteria in studio |
| Lead magnet | `GPADEL_225`, «Welcome Pack GPADEL Over 60: 5 trattamenti a 225€ invece di 450€», valore commerciale 225. Il nome segue `GPADEL_39`. La fonte `GPADEL` esiste già |
| Offerta | `GPADEL_OVER60_2026`, importo 225, servizio `PC`, codice `GPADELOVER60`, valida fino al 31/12/2026 23:59:59 ora di Roma, `max_ordini` 24, `rate_ammesse` falso, `prenota_prima_visita` vero, `url_prenotazione` della pagina di conferma, lead magnet `GPADEL_225`, fonte `GPADEL` |

**Attenzione: il limite di 24 del codice sconto non ferma le vendite online.**

- `OrdineOnlineAcquisti` non ricontrolla date e utilizzi del codice.
- `motivoNonAcquistabile` guarda solo `attiva` e le date.

Il tetto online lo fa `offerte_online.max_ordini` (punto 2). Il `max_utilizzi` del codice vale solo per l'uso in studio.

```sql
-- Welcome Pack GPADEL · Master Finale Over 60 (12/12/2026, GPADEL Torino Cenisia): 24 voucher numerati, 5 trattamenti
-- a 225€ invece di 450€, da pagare online entro il 31/12/2026 senza rate. La prima visita si prenota solo dal sito,
-- sull'acquisto dell'ordine. Specifica: docs/gestionale/prima-visita-ordini-online.md del sito.

-- Colonne nuove delle offerte online (le usa anche il trattamento gratuito GPADEL)
ALTER TABLE offerte_online ADD COLUMN IF NOT EXISTS max_ordini INTEGER
    CONSTRAINT offerte_online_max_ordini_check CHECK (max_ordini IS NULL OR max_ordini > 0);
ALTER TABLE offerte_online ADD COLUMN IF NOT EXISTS rate_ammesse BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE offerte_online ADD COLUMN IF NOT EXISTS prenota_prima_visita BOOLEAN NOT NULL DEFAULT FALSE;
-- Pagina del sito dove si prenota: l'email aggiunge ?ordine={token}
ALTER TABLE offerte_online ADD COLUMN IF NOT EXISTS url_prenotazione VARCHAR(300);
-- Statistiche marketing: con lead magnet o fonte, la prima visita prenotata crea una richiesta COMPLETED
ALTER TABLE offerte_online ADD COLUMN IF NOT EXISTS lead_magnet_id BIGINT REFERENCES lead_magnets(id) ON DELETE SET NULL;
ALTER TABLE offerte_online ADD COLUMN IF NOT EXISTS fonte_id BIGINT REFERENCES fonti(id) ON DELETE SET NULL;

-- Servizio PC: 5 visite (come PS 6, PO 8, PD 10), listino 5 × 90€, niente rate
INSERT INTO servizi (nome, descrizione, numero_visite, prezzo, prezzo_anticipato, prezzo_rate, numero_rate, durata)
SELECT 'PC', 'Percorso di 5 visite osteopatiche (Welcome Pack GPADEL Over 60)', 5, 450.00, 450.00, 450.00, 1, 60
WHERE NOT EXISTS (SELECT 1 FROM servizi WHERE UPPER(TRIM(nome)) = 'PC');

-- Lead magnet per le statistiche, come GPADEL_39 (la fonte GPADEL esiste già)
INSERT INTO lead_magnets (nome, descrizione, valore_commerciale, data_inizio_validita, data_fine_validita, note, attivo, data_creazione)
SELECT 'GPADEL_225', 'Welcome Pack GPADEL Over 60: 5 trattamenti a 225€ invece di 450€', 225.00, NULL, NULL,
       'Voucher del Master Finale Over 60, GPADEL Torino Cenisia, 12/12/2026', TRUE, CURRENT_DATE
WHERE NOT EXISTS (SELECT 1 FROM lead_magnets WHERE nome = 'GPADEL_225');

DO $$
DECLARE
    v_servizio BIGINT;
    v_visite INTEGER;
    v_anticipato NUMERIC(10, 2);
    v_codice BIGINT;
BEGIN
    SELECT id, numero_visite, prezzo_anticipato INTO v_servizio, v_visite, v_anticipato
    FROM servizi WHERE UPPER(TRIM(nome)) = 'PC' ORDER BY id LIMIT 1;

    IF v_visite IS DISTINCT FROM 5 OR v_anticipato IS NULL OR v_anticipato <= 225 THEN
        RAISE EXCEPTION 'Il servizio PC esiste già ma non è il Welcome Pack (5 visite, anticipato sopra 225€): scegliere un''altra sigla';
    END IF;

    SELECT id INTO v_codice FROM codici_sconto WHERE UPPER(codice) = 'GPADELOVER60';
    IF v_codice IS NULL THEN
        -- Anticipato 450 - 225 = 225. max_utilizzi vale per l'uso in studio: le vendite online non lo ricontrollano,
        -- il loro tetto è offerte_online.max_ordini
        INSERT INTO codici_sconto (codice, descrizione, tipo_sconto, valore, data_inizio, data_fine, max_utilizzi,
                                   una_volta_per_paziente, attivo, created_at, updated_at)
        VALUES ('GPADELOVER60', 'Welcome Pack GPADEL Over 60: PC (5 visite) tutto anticipato a 225€', 'FISSO',
                v_anticipato - 225, NULL, DATE '2026-12-31', 24, TRUE, TRUE, NOW(), NOW())
        RETURNING id INTO v_codice;

        INSERT INTO codici_sconto_servizi (codice_sconto_id, servizio_id) VALUES (v_codice, v_servizio);
        INSERT INTO codici_sconto_metodi_pagamento (codice_sconto_id, metodo_pagamento) VALUES (v_codice, 'TUTTO_ANTICIPATO');
    END IF;

    INSERT INTO offerte_online (codice, nome, descrizione, importo, servizio_id, codice_sconto_id, valida_dal, valida_fino,
                                attiva, max_ordini, rate_ammesse, prenota_prima_visita, url_prenotazione,
                                lead_magnet_id, fonte_id)
    SELECT 'GPADEL_OVER60_2026',
           'Welcome Pack GPADEL Over 60 · 5 trattamenti',
           '5 trattamenti osteopatici a 225€ invece di 450€: voucher del Master Finale Over 60, GPADEL Torino Cenisia. La prima visita si prenota dal sito.',
           225.00, v_servizio, v_codice, NULL, TIMESTAMP '2026-12-31 23:59:59', TRUE,
           24, FALSE, TRUE, 'https://www.studiomobilitas.it/lm-gpadel-over60/grazie',
           (SELECT id FROM lead_magnets WHERE nome = 'GPADEL_225'),
           (SELECT id FROM fonti WHERE nome = 'GPADEL')
    WHERE NOT EXISTS (SELECT 1 FROM offerte_online WHERE UPPER(codice) = 'GPADEL_OVER60_2026');
END $$;
```

Le nuove colonne vanno aggiunte anche al modello `OffertaOnline`.

## 2. Tetto di 24 ordini (`max_ordini`)

Si contano gli ordini dell'offerta in stato `PAGATO` o `IN_VERIFICA`. Gli `IN_ATTESA` non si contano, altrimenti chi apre il pagamento e poi lascia perdere occupa un posto.

- **`GET /api/sito/checkout/offerte/{codice}`.** A tetto raggiunto risponde `disponibile: false`, `esaurita: true` e `motivo` «I 24 Welcome Pack sono esauriti». Il campo `esaurita` è nuovo, serve anche al trattamento gratuito e vale falso in tutti gli altri casi. Il sito mostra già il `motivo` al posto del form.
- **`POST /ordini`.** Stesso controllo: 400 con lo stesso messaggio. Il sito lo scrive sopra i bottoni di pagamento.
- **`POST /ordini/{ordine}/conferma`.**
  - Ricontrolla il tetto con la riga dell'offerta bloccata (`SELECT … FOR UPDATE`) **prima di incassare** con PayPal. Così due persone che pagano insieme non diventano 25.
  - Se il tetto è pieno non incassa e mette l'ordine `RIFIUTATO`.
  - Risponde 400: «I 24 Welcome Pack sono appena finiti: non ti abbiamo addebitato nulla.»

## 3. Niente rate (`rate_ammesse`)

Il sito per questa offerta mostra solo carta e PayPal. Il gestionale deve comunque rifiutare `pagatoCon: PAYPAL_RATE` in `POST /ordini` quando `rate_ammesse` è falso. Risponde 400: «Questa offerta si paga in un'unica soluzione, con carta o PayPal.»

## 4. API della prima visita

Sono indispensabili, perché la prima visita si prenota solo da qui.

Le due API sono pubbliche, come le altre di `/api/sito/checkout`:
- permitAll;
- CORS studiomobilitas.it;
- limiti per IP (proposta: 60/min la lettura, 20/min la prenotazione).

Il codice dell'ordine (`ordini_online.token`) fa da chiave e lo conosce solo chi ha pagato. Il sito lo riceve da `POST /ordini` e lo tiene in sessionStorage. Le API valgono solo per le offerte con `prenota_prima_visita`.

### `GET /api/sito/checkout/ordini/{ordine}/prima-visita`

Risponde sempre 200, anche quando il link non vale, come `GET /api/sito/percorso/{codice}`. Il sito tratta 404, 401, 403 e 405 come «API non ancora rilasciate».

```json
{
  "valido": true,
  "prenotabile": true,
  "motivo": null,
  "nome": "Mario",
  "prenotata": null
}
```

| Campo | Contenuto |
|-------|-----------|
| `valido` | `false` se: ordine sconosciuto, ordine non `PAGATO` né `IN_VERIFICA`, offerta senza `prenota_prima_visita`, paziente con rimozione GDPR |
| `prenotabile` | `false` col `motivo` da mostrare se la prima visita è già stata fatta. Il voucher non mette una scadenza alla prima visita: nessun controllo sulla data |
| `nome` | Nome di battesimo dai dati di fatturazione: la pagina aperta dal link dell'email lo usa per salutare |
| `prenotata` | La prima visita già prenotata sull'acquisto, non annullata: `{ studio, indirizzo, data, ora, oraFine }`. Altrimenti `null` |

### `POST /api/sito/checkout/ordini/{ordine}/prima-visita`

Corpo `{ studio, data, ora }`:
- `studio` è la stessa chiave di `/api/sito/prenotazione` (`peyron54`, `lamarmora35`);
- `data` è `AAAA-MM-GG`;
- `ora` è `HH:mm`.

Risposta `{ studio, indirizzo, data, ora, oraFine }`, come `PrenotazioneSitoDto`. Errori:

- **409** se l'orario è stato preso («Qualcuno ha appena preso questo orario. Scegline un altro.») o se la prima visita c'è già («Hai già prenotato la prima visita: ti aspettiamo!»). Con 409 il sito ricarica gli orari.
- **400** per gli altri errori, col messaggio da mostrare.

Cosa fa, con la riga dell'ordine bloccata come in `OrdineOnlineAcquisti.bloccato`:

1. **Orari.** Controlla l'orario con le stesse regole di `PrenotazioneSitoService`: candidati dello studio, scelta dell'osteopata con `scegliCandidato`, stanza libera. Il sito mostra le disponibilità di `GET /api/sito/prenotazione/disponibilita`, quindi le regole devono essere le stesse.
2. **Paziente.**
   - Se l'ordine non ha ancora il paziente, lo crea dai dati di fatturazione, come `POST /api/ordini-online/{id}/crea-paziente`. Il codice fiscale c'è sempre.
   - Se un solo paziente ha già quel codice fiscale, lo collega invece di crearlo.
3. **Acquisto.** Si assicura che l'acquisto e il pagamento ci siano (`OrdineOnlineAcquisti.registra`).
4. **Visita.**
   - Crea una visita `PRENOTATA` da 60 minuti **sull'acquisto dell'ordine**, con la nota «Prenotata dal paziente dal sito (Welcome Pack GPADEL, ordine n. X)».
   - Passa da `VisitaService.createVisita`, così la conferma WhatsApp è quella di sempre.
   - Non crea acquisti FV e non tocca `COUPON49`.
5. **Statistiche.** Crea la richiesta del punto 5.
6. **Cache.** Svuota la cache delle disponibilità dello studio, come fa `prenota`.

**Una sola prima visita per ordine.**
- «Trattamenti entro 6 mesi dalla 1ª visita»: se l'acquisto ha una scadenza, va messa a 6 mesi dalla prima visita.
- Dopo la prima visita l'acquisto ha un osteopata e uno studio di riferimento.
- Gli altri 4 trattamenti si prenotano come sempre: con il link del percorso che già esiste (`PrenotazionePercorsoService`, pagina `/prenota-percorso` del sito) o in studio.
- L'obbligo di prenotare online vale solo per la prima visita.

## 5. Statistiche marketing

Queste persone sono nuovi pazienti arrivati da GPADEL, ma non passano da `/api/richieste`. Per farle comparire nelle statistiche, la `POST` del punto 4 crea una richiesta già chiusa quando l'offerta ha `lead_magnet_id` o `fonte_id`:

- nome, cognome, email e cellulare dall'ordine;
- `fonte_id`: GPADEL (dall'offerta);
- `lead_magnet_id` e `lead_magnet_requested_id`: `GPADEL_225` (dall'offerta);
- `status_richiesta` `COMPLETED`, `paziente_id`, `prima_visita_id` (la visita appena creata), `data_conversione` adesso.

Se il paziente ha già una richiesta aperta, valgono le regole sui doppioni che il gestionale usa già per le richieste dal sito.

La richiesta nasce alla prenotazione, perché lì la persona diventa paziente. Dato che la prima visita è obbligatoria, la prenotano tutti quelli che pagano.

## 6. Email di conferma

È indispensabile, perché è l'unica strada per chi chiude la pagina prima di prenotare.

Per le offerte con `prenota_prima_visita` l'email **non** dice «Nei prossimi giorni la segreteria ti chiama…» (`OrdineOnlineEmail`, riga 47). Dice invece «Ora prenota la prima visita: scegli tu studio, giorno e ora» e ha un bottone **«Prenota la prima visita»** che apre `url_prenotazione` + `?ordine={token}`:

```text
https://www.studiomobilitas.it/lm-gpadel-over60/grazie?ordine={token}
```

Il sito accetta già questo link. Toglie il codice dalla barra degli indirizzi e mostra il calendario anche su un altro telefono.

## 7. Pagina Ordini online

Nella scheda dell'ordine si vede la prima visita:
- «Da prenotare»;
- oppure data, ora e studio.

La segreteria non chiama chi ha pagato.

**Facoltativo, da decidere:** un promemoria automatico per chi ha pagato e dopo qualche giorno (per esempio 3) non ha ancora prenotato. È la stessa email, con lo stesso bottone. Il voucher non dà una scadenza alla prima visita, quindi senza promemoria qualcuno potrebbe pagare e non prenotare mai.

## 8. PC1 è la prima visita

Nel gestionale chi compra il Welcome Pack ha:
- l'acquisto `PC`: 450€ − 225€ del codice `GPADELOVER60`, tutto anticipato, con il pagamento PayPal da 225€;
- la prima visita **`PC1`**.

`VisitaService.createVisita` ricalcola le sigle dell'acquisto (`SiglaVisitaService`), quindi le visite dopo saranno PC2…PC5. Le disdette non fanno avanzare il numero.

Molte regole del gestionale però riconoscono la prima visita solo dalla sigla `FV`. Per un paziente nuovo che inizia da PC1 servono quattro cose:

1. **Compensi.** `PC` non è in `legenda_compensi_osteopati`, quindi oggi le visite PC pagherebbero 0€ all'osteopata. Servono le righe di `PC` per ogni ruolo.
   - **Da decidere** gli importi, totali del percorso che il gestionale divide per 5.
   - Come riferimento a visita: FX 20–25€, PS 25–30€, PD 23–28€, a seconda del ruolo.
2. **Cartella clinica.** Il modello della prima visita (`CC_TEMPLATE_FV`, anamnesi completa) si usa solo con `FV` (`CartellaClinicaService`). PC1 deve usare il modello della prima visita, anche quello pediatrico se serve.
3. **WhatsApp di conferma.** `createVisita` manda il messaggio della prima visita solo per `FV` (`isVisitaFV`). PC1 deve ricevere quello della prima visita.
4. **Statistiche marketing.**
   - `RichiestaMarketingStatisticheCalculator.isFv` conta come prima visita solo `FV`. PC1 deve contare come prima visita della richiesta GPADEL, altrimenti nelle statistiche risulta un contatto senza visita.
   - `createVisita(visita, richiestaId)` collega la visita alla richiesta solo se è `FV`. La POST del punto 4 deve impostare da sé `prima_visita_id` sulla richiesta.

Proposta: una regola sola, «la prima visita di un acquisto `PC` vale come `FV`», nei punti 2, 3 e 4. Oppure, più in generale, «la prima visita di un paziente nuovo vale come `FV` qualunque sia l'acquisto»: servirebbe anche a chi è entrato con il Black Friday (PD1).

## Finché non è pronto

Non dovrebbe succedere, se backend e sito escono nell'ordine giusto. Senza le API della prima visita la pagina di conferma scrive «Ti scriviamo noi su WhatsApp entro un giorno lavorativo» e rimanda a WhatsApp. È una rete di sicurezza per chi ha già pagato, ma contraddice la regola «solo online». In quel caso la segreteria deve controllare a mano gli ordini GPADEL e scrivere a chi ha pagato.

## Prove e rilascio

### 1. In locale

Gestionale locale con pagamento `SIMULATO`, sito su `localhost:5173`.

- **Pagamento e prenotazione.** Paga da `/lm-gpadel-over60/pagamento`, poi prenota dalla conferma. Controlla:
  - la visita `PC1` sull'acquisto `PC` a 225€;
  - per PC1: cartella clinica con il modello della prima visita, WhatsApp della prima visita, compenso dell'osteopata diverso da 0;
  - nessun FV da 49€;
  - la richiesta `COMPLETED` con fonte GPADEL e `GPADEL_225`.
- **Link dell'email.** Apri `…/grazie?ordine=<token>` in un'altra finestra. Prova anche il 409, cioè due prenotazioni per lo stesso ordine.
- **Tetto.** Metti `max_ordini` a 1, paga una volta, poi controlla:
  - la `GET` dell'offerta dà `esaurita: true`;
  - `POST /ordini` dà 400;
  - due conferme insieme non superano il tetto.
- **Rate.** `POST /ordini` con `pagatoCon: PAYPAL_RATE` dà 400.
- **Email.** Il bottone c'è e non c'è più la frase sulla segreteria.

### 2. Ordine di rilascio

Prima il backend, poi il sito. Senza l'offerta la pagina di pagamento dice che non riesce a caricare.

### 3. In produzione

Fai un acquisto vero di prova, poi il rimborso da PayPal. Controlla:
- l'ordine con la visita sull'acquisto giusto;
- nessun FV da 49€;
- l'email con il bottone;
- la richiesta nelle statistiche.

L'ordine di prova occupa uno dei 24 posti: dopo il rimborso toglilo dal conteggio (per esempio stato `RIFIUTATO`), oppure fai la prova con `max_ordini` a 25 e rimettilo a 24. Cancella anche la richiesta e la visita di prova.
