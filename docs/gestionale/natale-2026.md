# Gestionale: regalo di Natale 2026

Nota del sito per il responsabile del gestionale (`mobilitas-hq`). Serve a `/natale-2026`, `/natale-2026/pagamento` e `/natale-2026/grazie`.

## L'offerta

Un nostro paziente regala a un genitore o a un nonno **4 trattamenti a 199€ invece di 360€**, con una lettera di auguri che riceve per email e stampa. Chi riceve il regalo ha almeno 65 anni e non è mai stato da noi. Il regalo vale per una persona (4 trattamenti) o per due (2 a testa: FV + VS e FV + VS).

| Dato | Valore |
|------|--------|
| Codice dell'offerta online | `NATALE_2026` |
| Prezzo | 199€, solo carta e PayPal (niente 3 rate) |
| Si compra fino a | 23/12/2026 alle 23:59 |
| Trattamenti validi fino a | 31/12/2027 |
| Lettera personalizzata | testo a studio@studiomobilitas.it entro il 23/12 alle 14:00, altrimenti lettera standard |
| Contatto per prenotare | dal 27/12/2026, su WhatsApp o con una telefonata. Mai prima: il regalo è una sorpresa |
| Calendari | Palazzolo e Marcello Rizzi |
| VSL della landing | codice video `NATALE_2026_VSL` (Marketing → Video sito) |

Testi, date e prezzi sul sito sono in `src/components/natale-2026/offerta.js`.

## Cosa manda il sito (pronto)

L'ordine parte con la solita `POST /api/sito/checkout/ordini` (offerta `NATALE_2026`, dati di fatturazione di chi regala) **più un campo `regalo`**:

```json
{
  "offerta": "NATALE_2026",
  "pagatoCon": "CARTA",
  "nome": "…", "cognome": "…", "codiceFiscale": "…", "email": "…", "cellulare": "…",
  "indirizzo": "…", "cap": "…", "citta": "…", "nazione": "Italia", "consensoPrivacy": true,
  "regalo": {
    "persone": 2,
    "dichiarazione": true,
    "destinatari": [
      { "nome": "Maria", "cognome": "Rossi", "cellulare": "3331234567", "prenota": "DESTINATARIO", "trattamenti": 2 },
      { "nome": "Giuseppe", "cognome": "Rossi", "cellulare": "", "prenota": "ACQUIRENTE", "trattamenti": 2 }
    ]
  }
}
```

- `prenota`: `DESTINATARIO` = prenota da sé (il cellulare c'è sempre); `ACQUIRENTE` = prenota chi regala, a nome di chi riceve (il cellulare può mancare).
- `dichiarazione`: chi regala conferma che chi riceve ha almeno 65 anni e non è mai stato in trattamento da noi.

**Oggi il gestionale ignora `regalo`** (Jackson scarta i campi sconosciuti): senza le modifiche sotto, i dati di chi riceve si perdono.

## Cosa deve fare il gestionale (da fare)

1. **Offerta** `NATALE_2026` nella pagina Offerte online: 199€, scadenza 23/12/2026 23:59, senza rate.
2. **Leggere e salvare `regalo`** sull'ordine online e mostrarlo nella pagina Ordini online.
3. **Pazienti**: per ogni destinatario creare (o trovare) il paziente con nome, cognome e cellulare. Controllare che non sia già paziente.
4. **Fattura e pagamento** a nome di chi regala; **allocazione del pagamento, acquisti e visite** a nome di chi riceve. Per una persona: FV + PA con i codici sconto dell'offerta. Per due persone: FV + VS per ciascuno.
5. **Email di conferma** a chi regala con la lettera di auguri (standard, o personalizzata se arriva il testo entro il 23/12 alle 14:00).
6. **Contatto per prenotare dal 27/12/2026, mai prima** (chi riceve non deve sapere niente prima di Natale): a chi riceve se `prenota` è `DESTINATARIO`, su WhatsApp o con una telefonata (non tutti sanno usare WhatsApp da soli); a chi regala se è `ACQUIRENTE`, dicendo che la prenotazione è a nome di chi riceve. Calendari di Palazzolo e Marcello Rizzi.

Codici sconto, FV e PA del punto 4 sono quelli che il marketing crea dal gestionale: vanno solo collegati all'offerta.
