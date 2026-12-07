# Gestionale: Welcome Pack GPADEL, pagamento online e prima visita prenotata dal sito

Richiesta del sito al responsabile del gestionale (`mobilitas-hq`). Serve al Welcome Pack GPADEL, `/lm-gpadel-over60`, e vale per ogni offerta futura che si paga online e si prenota da soli. **Fatto da Carlos il 7/12/2026** (`6fa21d88`, migrazione V683). Il trattamento gratuito GPADEL invece non usa offerte né queste API: vedi [trattamento-gratuito-gpadel.md](trattamento-gratuito-gpadel.md).

**Fatto nel gestionale il 07/12/2026** (migrazione V683, `PrimaVisitaOrdineService`; documentazione nel gestionale: `docs/features/ORDINI_ONLINE.md`). Differenze rispetto a questa richiesta:

- il gestionale accetta un gruppo di osteopati mandato dal sito (`osteopati` in orari e prenotazione), ma il Welcome Pack non lo manda: **calendario completo, con tutti gli osteopati**, senza nomi (Riccardo, 07/12/2026; il gruppo Borgaro, Frizzi e Montin vale solo per il trattamento gratuito). La riga «Il sito del Welcome Pack propone solo Borgaro, Frizzi e Montin» di `docs/features/ORDINI_ONLINE.md` del gestionale non è più vera;
- il messaggio dell'offerta esaurita è generico («Sono esauriti: tutti i 24 posti di questa offerta sono già stati presi.»);
- la richiesta per le statistiche nasce sempre nuova, senza le regole sui doppioni delle richieste dal sito;
- il promemoria automatico (punto 7, facoltativo) non c'è: la scheda dell'ordine propone di scrivere al cliente su WhatsApp.

**Scadenza: in produzione entro venerdì 11/12/2026.** I voucher si consegnano sabato 12/12 e da lì in poi si può scansionare il QR.

## Perché

Al Master Finale Over 60 del 12/12/2026 (GPADEL Torino Cenisia) diamo 24 voucher numerati. Ogni voucher vale 5 trattamenti a 225€ invece di 450€. Le condizioni sono quelle stampate sul retro:

- si paga online entro il 31/12/2026, senza rate;
- dopo il pagamento si prenota online;
- gli altri trattamenti si prenotano quando si vuole, senza scadenza.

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
| 1 | Codici sconto `GPADELOVER60FV` e `GPADELOVER60FX`, lead magnet `GPADEL_225`, offerta `GPADEL_OVER60_2026` con due righe (FV e FX). Nessun servizio nuovo | Migrazione |
| 1 | Colonne nuove di `offerte_online`: `max_ordini`, `rate_ammesse`, `prenota_prima_visita`, `url_prenotazione`, `lead_magnet_id`, `fonte_id`. Tabelle nuove `offerte_online_servizi` e `ordini_online_acquisti` | Migrazione |
| 2 | Tetto di 24 ordini pagati, con il campo `esaurita` | Checkout del sito |
| 3 | Niente rate: rifiutare `PAYPAL_RATE` | Checkout del sito |
| 4 | `GET` e `POST /api/sito/checkout/ordini/{ordine}/prima-visita` | API nuove |
| 5 | Richiesta `COMPLETED` con fonte GPADEL e lead magnet `GPADEL_225`, per le statistiche marketing | Nella `POST` della prima visita |
| 6 | Email di conferma con il bottone «Prenota la prima visita», senza «la segreteria ti chiama» | `OrdineOnlineEmail` |
| 7 | Stato della prima visita nella scheda dell'ordine | Pagina Ordini online |
| 8 | Un ordine, due acquisti: FV a 45€ e FX a 180€, con un pagamento PayPal da 225€ diviso sui due | `OrdineOnlineAcquisti`, pagina Ordini online |

Sono tutti indispensabili. È facoltativo solo il promemoria automatico del punto 7.

### Decisioni già prese (Riccardo, 5 e 6/12/2026)

- **Acquisti: FV + FX, nessun servizio nuovo** (6/12, al posto del servizio `PC` previsto il 5/12). I 5 trattamenti sono la prima visita `FV` più il percorso `FX`. `FX` è un servizio solo, da 4 visite: FX1…FX4 sono le sue visite.

  | | Listino anticipato | Sconto | Prezzo |
  |---|---|---|---|
  | `FV` | 90€ | −50% (`GPADELOVER60FV`) | 45€ |
  | `FX` | 280€ | −100€ fisso (`GPADELOVER60FX`) | 180€ |
  | **Totale** | 370€ | | **225€** |

  - Il 50% su tutti e due farebbe 185€, non i 225€ del voucher: per questo `FX` ha uno sconto fisso.
  - Il «450€» del voucher è il valore di 5 trattamenti a 90€: nel gestionale non serve.
  - La prima visita è una `FV` vera: cartella clinica, WhatsApp, statistiche e compensi la trattano già come prima visita. Le visite dopo sono FX1…FX4, come in ogni `FX`. Per questo non c'è più niente da cambiare in cartella clinica, WhatsApp, statistiche e compensi.
- **Tetto di 24 vendite:** sì.
- **Statistiche marketing:** sì, come pazienti arrivati da GPADEL.
- **Numero del voucher:** non si chiede al pagamento.
- **Prima visita:** solo online, la segreteria non chiama.

## 1. Migrazione

Va numerata dopo l'ultima (oggi V672) e scritta come V617/V619, cioè ripetibile senza danni.

(Il trattamento gratuito non aggiunge più colonne: dal 7/12/2026 non usa le offerte online.)

| Cosa | Valore |
|------|--------|
| Servizi | Quelli che esistono: `FV` (anticipato 90€) e `FX` (4 visite, anticipato 280€). La migrazione si ferma se i prezzi sono diversi, perché i conti 45 + 180 non tornerebbero più |
| Codici sconto | `GPADELOVER60FV`: PERCENTUALE 50, solo `FV`. `GPADELOVER60FX`: FISSO 100, solo `FX`. Tutti e due solo `TUTTO_ANTICIPATO`, fino al 31/12/2026, `max_utilizzi` 24, una volta per paziente. Li può usare anche la segreteria in studio |
| Lead magnet | `GPADEL_225`, «Welcome Pack GPADEL Over 60: 5 trattamenti a 225€ invece di 450€», **valore commerciale 45**. Il nome segue `GPADEL_39`. La fonte `GPADEL` esiste già |
| Offerta | `GPADEL_OVER60_2026`, importo 225, servizio `FV` e codice `GPADELOVER60FV` (la riga della prima visita), valida fino al 31/12/2026 23:59:59 ora di Roma, `max_ordini` 24, `rate_ammesse` falso, `prenota_prima_visita` vero, `url_prenotazione` della pagina di conferma, lead magnet `GPADEL_225`, fonte `GPADEL` |
| Righe dell'offerta (`offerte_online_servizi`) | `FV` con `GPADELOVER60FV`, `prima_visita` vero (45€). `FX` con `GPADELOVER60FX` (180€). La somma fa l'importo, 225€ |

**I due codici esistono già in produzione:** li ha creati Riccardo a mano dalla pagina Codici sconto del gestionale il 6/12/2026, con i valori di questa tabella (prezzi verificati: FV 90€, FX 280€ «Tutto anticipato»). La migrazione li cerca per nome: se ci sono già non li ricrea e non tocca servizi e modalità. Prima di lanciarla, quindi, controlla che siano così: `GPADELOVER60FV` −50% solo `FV`, `GPADELOVER60FX` −100,00 € solo `FX`, tutti e due solo «Tutto anticipato», fino al 31/12/2026, 24 utilizzi, una volta per paziente.

**Attenzione al valore commerciale del lead magnet: 45, non 225.** Nel gestionale il valore commerciale di un lead magnet è il prezzo della `FV`:
- `RichiestaService.creaAcquistoFVPerPaziente`, quando si crea il paziente da una richiesta;
- il cambio di lead magnet su una richiesta, sempre in `RichiestaService`;
- il prezzo della prossima visita in `VisitaService`, se la FV non ha sconto.

Con 225, una FV ricalcolata da una di queste strade costerebbe 225€.

**Attenzione: il limite di 24 del codice sconto non ferma le vendite online.**

- `OrdineOnlineAcquisti` non ricontrolla date e utilizzi del codice.
- `motivoNonAcquistabile` guarda solo `attiva` e le date.

Il tetto online lo fa `offerte_online.max_ordini` (punto 2). Il `max_utilizzi` dei codici vale solo per l'uso in studio.

```sql
-- Welcome Pack GPADEL · Master Finale Over 60 (12/12/2026, GPADEL Torino Cenisia): 24 voucher numerati, 5 trattamenti
-- a 225€ invece di 450€, da pagare online entro il 31/12/2026 senza rate. Nel gestionale: FV a 45€ (−50%) + FX a 180€
-- (−100€), due acquisti dallo stesso ordine. La prima visita si prenota solo dal sito, sull'acquisto FV.
-- Specifica: docs/gestionale/prima-visita-ordini-online.md del sito.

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

-- Righe dell'offerta: un ordine pagato crea un acquisto per riga. Le offerte senza righe (Black Friday, trattamento
-- gratuito) restano come oggi: un acquisto con servizio e codice dell'offerta.
CREATE TABLE IF NOT EXISTS offerte_online_servizi (
    id BIGSERIAL PRIMARY KEY,
    offerta_id BIGINT NOT NULL REFERENCES offerte_online(id) ON DELETE CASCADE,
    servizio_id BIGINT NOT NULL REFERENCES servizi(id),
    codice_sconto_id BIGINT REFERENCES codici_sconto(id) ON DELETE SET NULL,
    prima_visita BOOLEAN NOT NULL DEFAULT FALSE, -- la prima visita prenotata dal sito va su questo acquisto
    posizione INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT offerte_online_servizi_unica UNIQUE (offerta_id, servizio_id)
);

-- Gli acquisti nati da un ordine. ordini_online.acquisto_id resta quello della prima visita.
CREATE TABLE IF NOT EXISTS ordini_online_acquisti (
    ordine_id BIGINT NOT NULL REFERENCES ordini_online(id) ON DELETE CASCADE,
    acquisto_id BIGINT NOT NULL REFERENCES acquisti(id) ON DELETE CASCADE,
    PRIMARY KEY (ordine_id, acquisto_id)
);

-- Lead magnet per le statistiche, come GPADEL_39 (la fonte GPADEL esiste già). Valore commerciale 45: nel gestionale
-- è il prezzo della FV (creaAcquistoFVPerPaziente e simili), e la FV del Welcome Pack costa 45€.
INSERT INTO lead_magnets (nome, descrizione, valore_commerciale, data_inizio_validita, data_fine_validita, note, attivo, data_creazione)
SELECT 'GPADEL_225', 'Welcome Pack GPADEL Over 60: 5 trattamenti a 225€ invece di 450€', 45.00, NULL, NULL,
       'Voucher del Master Finale Over 60, GPADEL Torino Cenisia, 12/12/2026. FV 45€ + FX 180€', TRUE, CURRENT_DATE
WHERE NOT EXISTS (SELECT 1 FROM lead_magnets WHERE nome = 'GPADEL_225');

DO $$
DECLARE
    v_fv BIGINT;
    v_fv_ant NUMERIC(10, 2);
    v_fx BIGINT;
    v_fx_ant NUMERIC(10, 2);
    v_fx_visite INTEGER;
    v_cod_fv BIGINT;
    v_cod_fx BIGINT;
    v_offerta BIGINT;
BEGIN
    SELECT id, prezzo_anticipato INTO v_fv, v_fv_ant FROM servizi WHERE UPPER(TRIM(nome)) = 'FV' ORDER BY id LIMIT 1;
    SELECT id, prezzo_anticipato, numero_visite INTO v_fx, v_fx_ant, v_fx_visite
    FROM servizi WHERE UPPER(TRIM(nome)) = 'FX' ORDER BY id LIMIT 1;

    -- I conti del voucher: FV 90 − 50% = 45, FX 280 − 100 = 180, totale 225. Con altri prezzi non tornano più.
    IF v_fv IS NULL OR v_fv_ant IS DISTINCT FROM 90.00 OR v_fx IS NULL OR v_fx_ant IS DISTINCT FROM 280.00
       OR v_fx_visite IS DISTINCT FROM 4 THEN
        RAISE EXCEPTION 'FV (anticipato 90€) o FX (4 visite, anticipato 280€) non sono quelli attesi: rifare i conti del Welcome Pack GPADEL (45 + 180 = 225)';
    END IF;

    -- max_utilizzi vale per l'uso in studio: le vendite online non lo ricontrollano, il loro tetto è max_ordini
    SELECT id INTO v_cod_fv FROM codici_sconto WHERE UPPER(codice) = 'GPADELOVER60FV';
    IF v_cod_fv IS NULL THEN
        INSERT INTO codici_sconto (codice, descrizione, tipo_sconto, valore, data_inizio, data_fine, max_utilizzi,
                                   una_volta_per_paziente, attivo, created_at, updated_at)
        VALUES ('GPADELOVER60FV', 'Welcome Pack GPADEL Over 60: prima visita FV al 50% (45€), tutto anticipato', 'PERCENTUALE',
                50, NULL, DATE '2026-12-31', 24, TRUE, TRUE, NOW(), NOW())
        RETURNING id INTO v_cod_fv;
        INSERT INTO codici_sconto_servizi (codice_sconto_id, servizio_id) VALUES (v_cod_fv, v_fv);
        INSERT INTO codici_sconto_metodi_pagamento (codice_sconto_id, metodo_pagamento) VALUES (v_cod_fv, 'TUTTO_ANTICIPATO');
    END IF;

    SELECT id INTO v_cod_fx FROM codici_sconto WHERE UPPER(codice) = 'GPADELOVER60FX';
    IF v_cod_fx IS NULL THEN
        INSERT INTO codici_sconto (codice, descrizione, tipo_sconto, valore, data_inizio, data_fine, max_utilizzi,
                                   una_volta_per_paziente, attivo, created_at, updated_at)
        VALUES ('GPADELOVER60FX', 'Welcome Pack GPADEL Over 60: percorso FX (4 visite) a 180€, tutto anticipato', 'FISSO',
                100, NULL, DATE '2026-12-31', 24, TRUE, TRUE, NOW(), NOW())
        RETURNING id INTO v_cod_fx;
        INSERT INTO codici_sconto_servizi (codice_sconto_id, servizio_id) VALUES (v_cod_fx, v_fx);
        INSERT INTO codici_sconto_metodi_pagamento (codice_sconto_id, metodo_pagamento) VALUES (v_cod_fx, 'TUTTO_ANTICIPATO');
    END IF;

    INSERT INTO offerte_online (codice, nome, descrizione, importo, servizio_id, codice_sconto_id, valida_dal, valida_fino,
                                attiva, max_ordini, rate_ammesse, prenota_prima_visita, url_prenotazione,
                                lead_magnet_id, fonte_id)
    SELECT 'GPADEL_OVER60_2026',
           'Welcome Pack GPADEL Over 60 · 5 trattamenti',
           '5 trattamenti osteopatici a 225€ invece di 450€: prima visita FV (45€) e percorso FX (180€). Voucher del Master Finale Over 60, GPADEL Torino Cenisia. La prima visita si prenota dal sito.',
           225.00, v_fv, v_cod_fv, NULL, TIMESTAMP '2026-12-31 23:59:59', TRUE,
           24, FALSE, TRUE, 'https://www.studiomobilitas.it/lm-gpadel-over60/grazie',
           (SELECT id FROM lead_magnets WHERE nome = 'GPADEL_225'),
           (SELECT id FROM fonti WHERE nome = 'GPADEL')
    WHERE NOT EXISTS (SELECT 1 FROM offerte_online WHERE UPPER(codice) = 'GPADEL_OVER60_2026');

    SELECT id INTO v_offerta FROM offerte_online WHERE UPPER(codice) = 'GPADEL_OVER60_2026';
    INSERT INTO offerte_online_servizi (offerta_id, servizio_id, codice_sconto_id, prima_visita, posizione)
    VALUES (v_offerta, v_fv, v_cod_fv, TRUE, 1),
           (v_offerta, v_fx, v_cod_fx, FALSE, 2)
    ON CONFLICT ON CONSTRAINT offerte_online_servizi_unica DO NOTHING;
END $$;
```

Le nuove colonne e le righe dell'offerta vanno aggiunte anche al modello `OffertaOnline` (e gli acquisti a `OrdineOnline`).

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
3. **Acquisti.** Si assicura che gli acquisti `FV` e `FX` e il pagamento ci siano (`OrdineOnlineAcquisti.registra`, punto 8).
4. **Visita.**
   - Crea una visita `PRENOTATA` da 60 minuti **sull'acquisto `FV` dell'ordine** (la riga con `prima_visita`), con la nota «Prenotata dal paziente dal sito (Welcome Pack GPADEL, ordine n. X)».
   - Passa da `VisitaService.createVisita`: la sigla è `FV` e la conferma WhatsApp è quella della prima visita, come sempre.
   - Non crea un'altra FV (da 49€ o da `creaPazienteDaRichiesta`) e non tocca `COUPON49`.
5. **Statistiche.** Crea la richiesta del punto 5.
6. **Cache.** Svuota la cache delle disponibilità dello studio, come fa `prenota`.

**Una sola prima visita per ordine.**
- Nessuna scadenza per i trattamenti (il limite dei 6 mesi è stato tolto il 6/12/2026, anche dal voucher): l'acquisto `FX` non deve avere una data di scadenza.
- Dopo la prima visita gli acquisti hanno un osteopata e uno studio di riferimento.
- Gli altri 4 trattamenti (FX1…FX4, sull'acquisto `FX`) si prenotano come sempre: con il link del percorso che già esiste (`PrenotazionePercorsoService`, pagina `/prenota-percorso` del sito) o in studio.
- L'obbligo di prenotare online vale solo per la prima visita.

## 5. Statistiche marketing

Queste persone sono nuovi pazienti arrivati da GPADEL, ma non passano da `/api/richieste`. Per farle comparire nelle statistiche, la `POST` del punto 4 crea una richiesta già chiusa quando l'offerta ha `lead_magnet_id` o `fonte_id`:

- nome, cognome, email e cellulare dall'ordine;
- `fonte_id`: GPADEL (dall'offerta);
- `lead_magnet_id` e `lead_magnet_requested_id`: `GPADEL_225` (dall'offerta);
- `status_richiesta` `COMPLETED`, `paziente_id`, `prima_visita_id` (la visita appena creata), `data_conversione` adesso.

Se il paziente ha già una richiesta aperta, valgono le regole sui doppioni che il gestionale usa già per le richieste dal sito.

Con la `FV`, `createVisita(visita, richiestaId)` collega da sé la prima visita alla richiesta (`prima_visita_id`), e le statistiche la contano come prima visita.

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

## 8. Un ordine, due acquisti (FV + FX)

Oggi `OrdineOnlineAcquisti.registra` crea **un** acquisto (servizio e codice dell'offerta) e **un** pagamento allocato tutto su quell'acquisto. Per le offerte con righe in `offerte_online_servizi`:

1. **Un acquisto per riga**, `TUTTO_ANTICIPATO`, con il codice della riga e la stessa nota di oggi:
   - `FV` con `GPADELOVER60FV`: 90€ − 50% = 45€;
   - `FX` con `GPADELOVER60FX`: 280€ − 100€ = 180€.
2. **Un solo pagamento** PayPal da 225€ con due allocazioni: 45€ sulla `FV`, 180€ sulla `FX`. Tutti e due gli acquisti risultano pagati, e la riconciliazione PayPal ritrova un pagamento solo, come oggi.
3. **Controllo dei conti.** La somma dei prezzi degli acquisti deve fare l'importo pagato. Se non torna non crea niente e lo scrive in `acquistoErrore`, come oggi quando manca il servizio, così la segreteria lo vede in Ordini online.
4. **Riferimenti.** `ordini_online.acquisto_id` resta l'acquisto della prima visita (`FV`). Tutti e due vanno in `ordini_online_acquisti`.
5. **Cambio di paziente.** Cambiando o scollegando il paziente si spostano o si eliminano tutti e due, con le regole di oggi: niente visite, niente fattura.
6. **Pagina Ordini online.** Nella scheda dell'ordine si vedono tutti e due gli acquisti.

Le offerte senza righe, come il Black Friday e il trattamento gratuito, restano come oggi.

Non serve altro. La prima visita è una `FV` e il percorso è un `FX`, quindi cartella clinica, WhatsApp, statistiche e compensi li trattano già come sempre: `legenda_compensi_osteopati` ha già `FX`.

## Finché non è pronto

Non dovrebbe succedere, se backend e sito escono nell'ordine giusto. Senza le API della prima visita la pagina di conferma scrive «Ti scriviamo noi su WhatsApp entro un giorno lavorativo» e rimanda a WhatsApp. È una rete di sicurezza per chi ha già pagato, ma contraddice la regola «solo online». In quel caso la segreteria deve controllare a mano gli ordini GPADEL e scrivere a chi ha pagato.

## Prove e rilascio

### 1. In locale

Gestionale locale con pagamento `SIMULATO`, sito su `localhost:5173`.

- **Pagamento e prenotazione.** Paga da `/lm-gpadel-over60/pagamento`, poi prenota dalla conferma. Controlla:
  - l'acquisto `FV` a 45€ con `GPADELOVER60FV` e l'acquisto `FX` a 180€ con `GPADELOVER60FX`, tutti e due pagati;
  - un pagamento da 225€ diviso 45 + 180;
  - la visita `FV` sull'acquisto `FV`;
  - nessuna FV da 49€ né `COUPON49`;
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
- l'ordine con i due acquisti (`FV` 45€, `FX` 180€) e la visita sulla `FV`;
- nessuna FV da 49€;
- l'email con il bottone;
- la richiesta nelle statistiche.

L'ordine di prova occupa uno dei 24 posti: dopo il rimborso toglilo dal conteggio (per esempio stato `RIFIUTATO`), oppure fai la prova con `max_ordini` a 25 e rimettilo a 24. Cancella anche la richiesta e la visita di prova.
