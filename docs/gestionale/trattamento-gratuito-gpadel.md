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

## Cosa fa il gestionale oggi

La prenotazione crea paziente, FV e visita come per ogni prima visita dal sito. **La FV però nasce con `COUPON49`, cioè 49€**: `PrenotazioneSitoService` sostituisce il lead magnet della richiesta con `COUPON_PRIMA_VISITA`, e `codiceSconto` viene ignorato perché `PrenotazioneSitoDto` non ce l'ha.

Il paziente non vede mai 49€:
- il sito dice 0€;
- la conferma WhatsApp della prima visita (`MESSAGGIO_CONFERMA_FV`) non ha il prezzo.

La FV va comunque portata a 0€ prima della visita, in uno dei due modi qui sotto.

## Due modi: sceglierne uno

**A. A mano, nessuna modifica.** Per ogni prenotazione da questa pagina, la segreteria apre l'acquisto FV del paziente e applica `GPADELGRATUITO`: la FV va a 0€. Si riconosce dalla richiesta, con fonte GPADEL, lead magnet richiesto FREE e la nota. Il codice tiene da solo il tetto di 3 e «una volta per paziente». Sono al massimo 3 persone.

**B. Automatico, piccola modifica.**
- Aggiungere `codiceSconto` a `PrenotazioneSitoDto`.
- In `PrenotazioneSitoService`, se arriva `GPADELGRATUITO`, creare la FV con quel codice al posto di `COUPON49`, con le regole del codice (valido, non esaurito, mai usato da quel paziente). Accettare dal sito **solo** quel codice.
- Se il codice non si può usare, rispondere 400 col messaggio da mostrare, per esempio «I trattamenti gratuiti sono esauriti: scrivici su WhatsApp». Il sito lo mostra nel calendario.

## Prove

- **Si può provare contro la produzione anche prima di pubblicare il sito**: basta un Vite locale che manda `/api` al gestionale online (proxy, come quello di `vite.config.js` verso `localhost:8080`). Il gestionale online accetta queste chiamate anche da `localhost` (verificato il 7/12/2026). Meglio togliere dall'`index.html` di quella prova Google Ads, Clarity e il Pixel di Meta, così la prova non conta come conversione.
- **In produzione**, con dati di prova:
  1. lascia i dati e prenota, poi controlla:
     - la richiesta con fonte GPADEL e FREE;
     - la visita con Borgaro, Frizzi o Montin;
     - la FV con `GPADELGRATUITO` a 0€: a mano con A, da sola con B.
  2. Alla fine cancella visita, acquisto, paziente e richiesta di prova.
  3. **Ridai l'utilizzo al codice**, altrimenti la prova occupa uno dei 3 posti. Va fatto prima del 12/12, quando i vincitori ricevono i voucher.
