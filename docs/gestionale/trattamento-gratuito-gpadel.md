# Gestionale: trattamento gratuito GPADEL prenotato dal sito

Nota del sito per il responsabile del gestionale (`mobilitas-hq`). Serve a `/lm-gpadel-trattamento-gratuito`.

**Decisione del 7/12/2026 (Riccardo e Carlos): niente offerta online, niente attivazione né ordine.** Il sito usa quello che il gestionale ha già:
- la richiesta;
- il calendario della prima visita;
- il codice sconto `GPADELGRATUITO`, che Riccardo ha creato a mano il 6/12/2026: −100% solo `FV`, tutte le modalità, fino al 31/12/2026, 3 utilizzi, una volta per paziente.

La versione precedente di questa richiesta (offerta `GPADEL_TRATTAMENTO_GRATUITO_2026`, `POST /api/sito/checkout/omaggi`, osteopati legati all'offerta) **non va fatta**.

## Perché

Con GPADEL diamo **3 voucher** che valgono **un trattamento osteopatico gratuito**:
- due alla coppia che vince il Master Finale Over 60 (12/12/2026, GPADEL Torino Cenisia);
- uno al vincitore della lotteria.

Il QR porta a `https://www.studiomobilitas.it/lm-gpadel-trattamento-gratuito`: l'indirizzo è già stampato e non cambia. Lì la persona lascia i suoi dati e prenota da sola, entro il 31/12/2026. La visita può essere anche dopo.

## Cosa manda il sito (pronto)

1. **Richiesta**, da `/lm-gpadel-trattamento-gratuito/attiva`: `POST /api/richieste` con nome, cognome, email, cellulare e:
   - `fonteString: "GPADEL"`;
   - `leadMagnetString: "FREE"` e `leadMagnetRequestedString: "FREE"`;
   - `tag: "PADEL"`;
   - la nota «Pagina: lm-gpadel-trattamento-gratuito. Premio del Master Finale Over 60 GPADEL: trattamento gratuito. Alla FV va il codice sconto GPADELGRATUITO (0€).»
2. **Orari**, da `/lm-gpadel-trattamento-gratuito/grazie`: `GET /api/sito/prenotazione/disponibilita?studio=…&osteopati=borgaro,frizzi,montin`. È il gruppo di osteopati di `f5b32657`, già in produzione. Al 7/12/2026 risponde Borgaro a Peyron 54 e Frizzi e Montin a Lamarmora 35.
3. **Prenotazione**: `POST /api/sito/prenotazione` con `{ richiestaId, token, studio, data, ora, osteopati: ["borgaro", "frizzi", "montin"], codiceSconto: "GPADELGRATUITO" }`.

## Cosa fa il gestionale (fatto da Carlos il 7/12/2026, `a3941b8f`)

La prenotazione crea paziente, FV e visita come per ogni prima visita dal sito. Con `codiceSconto: "GPADELGRATUITO"`:
- `PrenotazioneSitoService` non mette `COUPON49` e lascia alla richiesta il suo lead magnet (FREE);
- applica il codice alla FV con le sue regole (attivo, fino al 31/12/2026, 3 utilizzi, una volta per paziente): la FV va a **0€**;
- accetta dal sito solo questo codice (`CODICI_SCONTO_SITO`), gli altri danno 400 «Codice sconto non valido.»;
- se il codice non si può usare (per esempio i 3 posti sono finiti) annulla tutta la prenotazione e risponde 400 con «Il trattamento gratuito non è più prenotabile online: scrivici su WhatsApp e ti aiutiamo.», che il sito mostra nel calendario.

Provato da Riccardo il 7/12/2026 sul gestionale online: visita prenotata e FV a 0€ con `GPADELGRATUITO`.

## Prove

- **Si può provare contro la produzione anche prima di pubblicare il sito**: basta un Vite locale che manda `/api` al gestionale online (proxy, come quello di `vite.config.js` verso `localhost:8080`). Il gestionale online accetta queste chiamate anche da `localhost` (verificato il 7/12/2026). Meglio togliere dall'`index.html` di quella prova Google Ads, Clarity e il Pixel di Meta, così la prova non conta come conversione.
- **In produzione**, con dati di prova:
  1. lascia i dati e prenota, poi controlla:
     - la richiesta con fonte GPADEL e FREE;
     - la visita con Borgaro, Frizzi o Montin;
     - la FV con `GPADELGRATUITO` a 0€.
  2. Alla fine cancella visita, acquisto, paziente e richiesta di prova.
  3. **Ridai l'utilizzo al codice**, altrimenti la prova occupa uno dei 3 posti. Va fatto prima del 12/12, quando i vincitori ricevono i voucher.
