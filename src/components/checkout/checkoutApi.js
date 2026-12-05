// Pagina di pagamento: chiamate al gestionale (/api/sito/checkout). In sviluppo '' (proxy di Vite → gestionale
// locale, che non incassa mai soldi veri: pagamento simulato o sandbox PayPal), in produzione VITE_API_BASE come
// BookingPopup.jsx. L'importo lo decide il gestionale: qui non si manda mai un prezzo.
const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE ?? 'https://hq.studiomobilitas.it')
const BASE = `${API_BASE}/api/sito/checkout`

// Errore del gestionale col messaggio da mostrare; rifiutato = carta o PayPal hanno detto no (si può riprovare);
// stato = codice HTTP della risposta (0 senza connessione)
export class ErroreCheckout extends Error {
  constructor(message, { rifiutato = false, stato = 0 } = {}) {
    super(message)
    this.rifiutato = rifiutato
    this.stato = stato
  }
}

async function chiama(url, options) {
  let res
  try {
    res = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) } })
  } catch {
    throw new ErroreCheckout('Connessione assente. Controlla la rete e riprova.')
  }
  let body = null
  try {
    body = await res.json()
  } catch {
    body = null
  }
  if (!res.ok || !body?.success) {
    throw new ErroreCheckout(body?.message || 'Qualcosa non ha funzionato. Riprova tra poco.', {
      rifiutato: res.status === 402,
      stato: res.status,
    })
  }
  return body.data
}

// { codice, nome, descrizione, importo, valuta, validaFino, disponibile, motivo, esaurita, ambiente, paypalClientId }
// esaurita: vera quando l'offerta ha un tetto di ordini (max_ordini) e l'ha raggiunto; allora disponibile è falsa
export const leggiOfferta = (codice) => chiama(`${BASE}/offerte/${encodeURIComponent(codice)}`)

// dati: { offerta, pagatoCon (CARTA, PAYPAL, PAYPAL_RATE: il bottone scelto), nome, cognome, indirizzo, citta, cap, nazione, codiceFiscale, email, cellulare, consensoPrivacy }
// → { ordine, paypalOrderId, ambiente }
export const creaOrdine = (dati) => chiama(`${BASE}/ordini`, { method: 'POST', body: JSON.stringify(dati) })

// → { numero, stato, descrizione, importo, metodoPagamento (sempre «PayPal»), pagatoCon, nome, email, pagatoIl, ambiente }
export const confermaOrdine = (ordine, paypalOrderId, simulaRifiuto = false) =>
  chiama(`${BASE}/ordini/${encodeURIComponent(ordine)}/conferma`, {
    method: 'POST',
    body: JSON.stringify({ paypalOrderId, simulaRifiuto }),
  })

// ——— Prima visita di un ordine pagato ———
// Per le offerte che si prenotano da sole dopo il pagamento (oggi GPADEL_OVER60_2026, /lm-gpadel-over60): la pagina di
// conferma fa scegliere studio, giorno e ora della prima visita, che il gestionale mette sull'acquisto dell'ordine
// (niente prima visita da 49€). Il codice dell'ordine (`ordine`, quello di creaOrdine) fa da chiave.
// Da fare nel gestionale: docs/gestionale/prima-visita-ordini-online.md.

// → { valido, prenotabile, motivo, nome, prenotata: { studio, indirizzo, data, ora, oraFine } | null }
export const leggiPrimaVisita = (ordine) => chiama(`${BASE}/ordini/${encodeURIComponent(ordine)}/prima-visita`)

// dati: { studio (chiave di /api/sito/prenotazione, es. peyron54), data (AAAA-MM-GG), ora (HH:mm) }
// → { studio, indirizzo, data, ora, oraFine }; 409 se l'orario è stato preso o la prima visita c'è già
export const prenotaPrimaVisita = (ordine, dati) =>
  chiama(`${BASE}/ordini/${encodeURIComponent(ordine)}/prima-visita`, { method: 'POST', body: JSON.stringify(dati) })

// ——— Voucher gratuiti ———
// Offerte a 0€ (oggi GPADEL_TRATTAMENTO_GRATUITO_2026, /lm-gpadel-trattamento-gratuito): niente PayPal, si attiva il
// voucher con i dati della persona. Il gestionale crea l'ordine già concluso; poi la prima visita si prenota come sopra,
// col codice dell'ordine, e lì nascono paziente, acquisto con lo sconto totale e visita.
// Da fare nel gestionale: docs/gestionale/trattamento-gratuito-gpadel.md.

// dati: { offerta, nome, cognome, codiceFiscale, email, cellulare, indirizzo, cap, citta, nazione, consensoPrivacy }
// → { ordine, numero, descrizione, nome, email, ambiente }; stesso codice fiscale = stessa attivazione; 400 col
// messaggio (scaduto, dati non validi, …);
// 409 se le attivazioni dell'offerta sono finite (tetto max_ordini raggiunto)
export const attivaOmaggio = (dati) => chiama(`${BASE}/omaggi`, { method: 'POST', body: JSON.stringify(dati) })
