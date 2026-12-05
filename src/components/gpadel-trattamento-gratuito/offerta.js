// Trattamento gratuito Mobilitas × GPADEL: dati comuni a landing (/lm-gpadel-trattamento-gratuito), attivazione
// (/attiva) e conferma con la prenotazione (/grazie). Ci si arriva dal QR dei voucher «Trattamento gratuito».
// Lo stesso voucher si dà in occasioni diverse (oggi 3 voucher: la coppia che vince il Master Finale Over 60 del
// 12/12/2026 e il vincitore della lotteria): le pagine valgono per tutti e non nominano mai torneo, lotteria o motivo
// del premio. Unica eccezione, voluta: la pagina dell'offerta esaurita, che spiega a chi arriva dopo chi l'ha già usata.
// Gemella del Welcome Pack (/lm-gpadel-over60), ma a 0€: niente pagamento, si attiva il voucher col suo codice e poi si
// prenota da soli. Nel gestionale: offerta GPADEL_TRATTAMENTO_GRATUITO_2026 (una VS con sconto totale), un codice
// univoco per ogni voucher, un tetto di 3 attivazioni e un solo osteopata per studio (Enrico Borgaro a Peyron 54, Marco
// Montin a Lamarmora 35). Specifica per il gestionale: docs/gestionale/trattamento-gratuito-gpadel.md.
// Nei testi si parla di «trattamento», come sul voucher; «prima visita» solo per spiegare com'è il primo appuntamento.

export const SLUG = 'lm-gpadel-trattamento-gratuito'
export const PAGINA = `/${SLUG}`
export const PAGINA_ATTIVA = `/${SLUG}/attiva`
export const PAGINA_GRAZIE = `/${SLUG}/grazie`

// Codice dell'offerta nel gestionale (offerte_online, importo 0) e chiavi in sessionStorage: l'attivazione appena
// fatta (per la conferma), l'ordine arrivato dal link dell'email, il codice del voucher arrivato dal QR (?codice=)
export const OFFERTA = 'GPADEL_TRATTAMENTO_GRATUITO_2026'
export const CHIAVE_ATTIVAZIONE = 'mobilitas_attivazione_gpadel_gratuito'
export const CHIAVE_ORDINE = 'mobilitas_ordine_gpadel_gratuito'
export const CHIAVE_CODICE = 'mobilitas_codice_gpadel_gratuito'

// Prezzo pieno di un trattamento (la prima visita), barrato accanto allo 0€
export const VALORE = 90

// Condizioni del voucher: bozza, da allineare parola per parola al retro quando c'è (stesse regole del Welcome Pack,
// dove valgono). La scadenza non c'è ancora: quando è decisa va qui, sul retro e in valida_fino dell'offerta.
export const CONDIZIONI = [
  'Nominativo, per 1 sola persona, non cedibile',
  'Codice valido una sola volta',
  'Prenotazione online dopo l’attivazione',
  'Appuntamenti secondo disponibilità',
  'Seduta persa se non disdetta 24 h prima',
  'Non cumulabile né convertibile in denaro',
  'Valido solo in originale',
]

// Il codice stampato sul retro del voucher: lettere e numeri, senza spazi né trattini (il gestionale lo ricontrolla)
export const pulisciCodiceVoucher = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)

export function erroreCodiceVoucher(v) {
  if (!v) return 'Scrivi il codice del voucher'
  if (v.length < 4) return 'Il codice non sembra giusto: controllalo sul retro del voucher'
  return undefined
}

// Il codice arrivato dal QR (?codice=), tenuto per la scheda: la pagina di attivazione lo trova già scritto
export function salvaCodice(codice) {
  try {
    if (codice) sessionStorage.setItem(CHIAVE_CODICE, codice)
  } catch {
    // storage bloccato: si riscrive a mano
  }
}

export function codiceSalvato() {
  try {
    return sessionStorage.getItem(CHIAVE_CODICE) || ''
  } catch {
    return ''
  }
}

export function dimenticaCodice() {
  try {
    sessionStorage.removeItem(CHIAVE_CODICE)
  } catch {
    // niente da fare
  }
}

export const TELEFONO = { href: 'tel:+393518198457', testo: '351 819 8457' }
export const waLink = (testo) => `https://wa.me/393518198457?text=${encodeURIComponent(testo)}`
