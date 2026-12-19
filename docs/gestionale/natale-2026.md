# Gestionale: regalo di Natale 2026

Nota del sito per il responsabile del gestionale (`mobilitas-hq`). Serve a `/natale-2026`, `/natale-2026/pagamento` e `/natale-2026/grazie`.

## L'offerta

Un nostro paziente regala a un genitore o a un nonno **4 trattamenti a 199€ invece di 360€**, con una lettera di auguri che riceve per email e stampa. Chi riceve il regalo ha almeno 75 anni e non è mai stato da noi. Il regalo vale per una persona (4 trattamenti) o per due (2 a testa: FV + VS e FV + VS).

| Dato | Valore |
|------|--------|
| Codice dell'offerta online | `NATALE_2026` |
| Prezzo | 199€, solo carta e PayPal (niente 3 rate) |
| Si compra fino a | martedì 22/12/2026 alle 23:59 (spostata il 19/12 da domenica 20/12) |
| Trattamenti validi fino a | 31/12/2027 |
| Lettera personalizzata | testo a studio@studiomobilitas.it entro martedì 22/12 alle 23:59 (era alle 14:00: dal 19/12 coincide con la fine dell'offerta), altrimenti lettera standard |
| Contatto per prenotare | dal 4/1/2027, su WhatsApp o con una telefonata. Mai prima: il regalo è una sorpresa |
| Calendari | Palazzolo e Marcello Rizzi |
| VSL della landing | codice video `NATALE_2026_VSL` (Marketing → Video sito) |

Testi, date e prezzi sul sito sono in `src/components/natale-2026/offerta.js`.

## Solo pazienti: basta il codice fiscale (fatto, backend V744)

Il regalo lo compra solo chi è già nostro paziente, quindi nella pagina di pagamento si chiede **solo il codice fiscale** (più il consenso privacy): nome, email, cellulare e indirizzo dell'ordine il gestionale li copia dall'anagrafica del paziente.

- L'offerta ha `solo_pazienti = TRUE` (migrazione `V744__offerte_solo_pazienti.sql`); `GET /offerte/{codice}` lo dice al sito con `soloPazienti`.
- `POST /api/sito/checkout/offerte/{codice}/paziente` con `{ codiceFiscale }` → `{ paziente: true|false }`, nessun dato del paziente. Massimo 5 tentativi al minuto per IP, perché non si possa scorrere l'anagrafica a colpi di codici fiscali (sapere che una persona è nostra paziente è un dato sanitario). Il sito la chiama appena il codice è completo e valido; se non è un paziente mostra «L'offerta è riservata ai nostri pazienti: questo codice fiscale non ci risulta.» e il pagamento resta bloccato.
- `POST /ordini` per queste offerte accetta solo `codiceFiscale`, `pagatoCon`, `consensoPrivacy` (e `regalo`); se il codice non è di un paziente rifiuta con lo stesso messaggio. Indirizzo: quello di fatturazione, se no residenza, se no domicilio. Quello che l'anagrafica non ha resta vuoto e va completato dalla pagina Ordini online: **se il paziente non ha l'email in scheda, l'email di conferma con la lettera non parte** (resta l'errore sull'ordine).

## Cosa manda il sito (pronto)

L'ordine parte con la solita `POST /api/sito/checkout/ordini` (offerta `NATALE_2026`, il codice fiscale di chi regala: vedi sopra) **più un campo `regalo`**:

```json
{
  "offerta": "NATALE_2026",
  "pagatoCon": "CARTA",
  "codiceFiscale": "…", "consensoPrivacy": true,
  "regalo": {
    "persone": 2,
    "dichiarazione": true,
    "consensoPrivacy": true,
    "destinatari": [
      { "nome": "Maria", "cognome": "Rossi", "relazione": "MAMMA", "cellulare": "3331234567", "prenota": "DESTINATARIO", "trattamenti": 2 },
      { "nome": "Giuseppe", "cognome": "Rossi", "relazione": "PAPA", "cellulare": "", "prenota": "ACQUIRENTE", "trattamenti": 2 }
    ]
  }
}
```

- `relazione`: chi è per chi regala, una tra `MAMMA`, `PAPA`, `NONNO` (nonno o nonna), `PARENTE`, `AMICO`. Il gestionale la salva nel regalo e la mostra nel riquadro Regalo della pagina Ordini online.
- `prenota`: `DESTINATARIO` = prenota da sé (il cellulare c'è sempre); `ACQUIRENTE` = prenota chi regala, a nome di chi riceve (il cellulare può mancare).
- `consensoPrivacy`: chi regala ha accettato l'informativa privacy per i dati di chi riceve il regalo (nome, cognome, cellulare), usati per preparare il regalo e contattare chi prenota. Il consenso di chi regala per i propri dati è il solito `consensoPrivacy` dell'ordine, dato nella pagina di pagamento.
- `dichiarazione`: chi regala conferma che chi riceve ha almeno 75 anni e non è mai stato in trattamento da noi.

**Oggi il gestionale ignora `regalo`** (Jackson scarta i campi sconosciuti): senza le modifiche sotto, i dati di chi riceve si perdono.

## Cosa deve fare il gestionale (da fare)

1. **Offerta** `NATALE_2026` nella pagina Offerte online: 199€, scadenza 22/12/2026 23:59 (era 20/12), senza rate.
2. **Leggere e salvare `regalo`** sull'ordine online e mostrarlo nella pagina Ordini online.
3. **Pazienti**: per ogni destinatario creare (o trovare) il paziente con nome, cognome e cellulare. Controllare che non sia già paziente.
4. **Fattura e pagamento** a nome di chi regala; **allocazione del pagamento, acquisti e visite** a nome di chi riceve. Per una persona: FV + PA con i codici sconto dell'offerta. Per due persone: FV + VS per ciascuno.
5. **Email di conferma** a chi regala con la lettera di auguri (standard, o personalizzata se arriva il testo entro il 22/12 alle 23:59).
6. **Contatto per prenotare dal 4/1/2027, mai prima** (chi riceve non deve sapere niente prima di Natale): a chi riceve se `prenota` è `DESTINATARIO`, su WhatsApp o con una telefonata (non tutti sanno usare WhatsApp da soli); a chi regala se è `ACQUIRENTE`, dicendo che la prenotazione è a nome di chi riceve. Calendari di Palazzolo e Marcello Rizzi.

Codici sconto, FV e PA del punto 4 sono quelli che il marketing crea dal gestionale: vanno solo collegati all'offerta.
