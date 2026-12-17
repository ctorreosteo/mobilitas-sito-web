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

// { codice, nome, descrizione, importo, valuta, validaFino, disponibile, motivo, esaurita, ambiente, paypalClientId, soloPazienti }
// esaurita: vera quando l'offerta ha un tetto di ordini (max_ordini) e l'ha raggiunto; allora disponibile è falsa
export const leggiOfferta = (codice) => chiama(`${BASE}/offerte/${encodeURIComponent(codice)}`)

// L'offerta della pagina generica /paga/<slug>, creata dal marketing nella pagina Offerte online del gestionale: stessa
// risposta di leggiOfferta più rateAmmesse, prenotaPrimaVisita, prezzoPieno e pagina { slug, titolo, titoloEvidenza,
// sottotitolo, puntiForza[], condizioni[], colore, immagineUrl (percorso sul gestionale), immagineAlt, titoloGrazie,
// testoGrazie, prossimiPassi[] }. 404 (stato 404) se l'indirizzo non è di nessuna offerta.
export const leggiPagina = (slug) => chiama(`${BASE}/pagine/${encodeURIComponent(slug)}`)

// L'immagine della pagina (immagineUrl è un percorso del gestionale, /api/sito/checkout/immagini/<token>)
export const urlImmagine = (percorso) => (percorso ? `${API_BASE}${percorso}` : null)

// Offerte riservate ai pazienti (offerta.soloPazienti, es. NATALE_2026): il codice fiscale è di un nostro paziente?
// → { paziente: true|false }, nessun dato del paziente. Il gestionale limita i tentativi al minuto (429).
export const verificaPaziente = (codice, codiceFiscale) =>
  chiama(`${BASE}/offerte/${encodeURIComponent(codice)}/paziente`, { method: 'POST', body: JSON.stringify({ codiceFiscale }) })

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
