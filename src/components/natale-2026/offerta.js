// Natale 2026: il regalo per un genitore o un nonno. Lo compra un nostro paziente, lo usa chi non è mai stato da noi
// (75 anni o più). 4 trattamenti a 199€ invece di 360€, divisibili tra due persone (2 a testa: prima visita +
// seconda), con una lettera di auguri a suo nome che mandiamo per email a chi regala e che lui stampa.
// Landing /natale-2026, pagamento /natale-2026/pagamento, conferma /natale-2026/grazie.
// Cosa serve al gestionale (offerta, codici sconto, dati di chi riceve, contatto per prenotare dal 4/1/2027):
// docs/gestionale/natale-2026.md. Se cambia l'offerta, cambiala qui.

// Offerta del gestionale (pagina Offerte online): prezzo e disponibilità li decide lui, qui si mostrano soltanto
export const CODICE_OFFERTA = 'NATALE_2026'
export const VSL = 'NATALE_2026_VSL'

export const TRATTAMENTI = 4
export const PREZZO = 199
export const PREZZO_PIENO = 360
export const PREZZO_TRATTAMENTO = 90
export const MAX_PERSONE = 2
export const ETA_MINIMA = 75

// Fine dell'offerta: martedì 22 dicembre 2026 alle 23:59 (ora italiana). Spostata il 19/12 da domenica 20:
// va cambiata anche nel gestionale (Offerte online, NATALE_2026), che blocca il pagamento dopo la sua data
export const SCADENZA = new Date('2026-12-22T23:59:59+01:00')
export const SCADENZA_TESTO = 'martedì 22 dicembre alle 23:59'
// Lettera personalizzata: il testo va mandato per email entro la fine dell'offerta (22/12 alle 23:59, prima era
// alle 14:00: dal 19/12 le due scadenze coincidono), altrimenti parte quella standard
export const SCADENZA_LETTERA = SCADENZA
export const SCADENZA_LETTERA_TESTO = SCADENZA_TESTO
export const EMAIL_STUDIO = 'studio@studiomobilitas.it'
// Da quando contattiamo chi prenota (WhatsApp o telefonata). Prima mai: il regalo è una sorpresa
export const PRENOTAZIONI_DATA = new Date('2027-01-04T09:00:00+01:00')
export const PRENOTAZIONI_DAL = 'lunedì 4 gennaio'
// Trattamenti utilizzabili fino a
export const VALIDITA = new Date('2027-12-31T23:59:59+01:00')
export const VALIDITA_TESTO = '31 dicembre 2027'

export const PATH = '/natale-2026'
export const PATH_PAGAMENTO = '/natale-2026/pagamento'
export const PATH_GRAZIE = '/natale-2026/grazie'
export const CHIAVE_RICEVUTA = 'mobilitas_ricevuta_natale_2026'
const CHIAVE_REGALO = 'mobilitas_regalo_natale_2026'

export const TELEFONO = { href: 'tel:+393518198457', testo: '351 819 8457' }
export const waLink = (testo) => `https://wa.me/393518198457?text=${encodeURIComponent(testo)}`
export const mailLettera = (nome) =>
  `mailto:${EMAIL_STUDIO}?subject=${encodeURIComponent('Lettera di Natale personalizzata')}&body=${encodeURIComponent(
    `Ciao, ho regalato i trattamenti di Natale${nome ? ` a ${nome}` : ''}.\n\nQuesto è il testo che vorrei nella lettera:\n\n`,
  )}`

export const OG_IMAGE = '/trattamenti/og/collo_cervicale-e-spalle-supino_02_orizzontale.jpg'

// Chi prenota i trattamenti: la persona che li riceve (la contattiamo noi) o chi regala, a suo nome
export const PRENOTA = { LUI: 'DESTINATARIO', IO: 'ACQUIRENTE' }

// Il regalo compilato sulla landing, passato alla pagina di pagamento in sessionStorage come la ricevuta
// regalo = { persone: 1 | 2, destinatari: [{ nome, cognome, relazione, cellulare, prenota }], dichiarazione: true, consensoPrivacy: true }
export function salvaRegalo(regalo) {
  try {
    sessionStorage.setItem(CHIAVE_REGALO, JSON.stringify({ ...regalo, salvatoIl: Date.now() }))
    return true
  } catch {
    return false
  }
}

export function leggiRegalo() {
  try {
    const r = JSON.parse(sessionStorage.getItem(CHIAVE_REGALO) || 'null')
    if (!r || !Array.isArray(r.destinatari) || !r.destinatari.length) return null
    return r
  } catch {
    return null
  }
}

// Divide i trattamenti tra le persone: 4 a una, oppure 2 e 2
export const trattamentiPer = (persone) => Math.floor(TRATTAMENTI / Math.max(1, persone))

export const nomeCompleto = (d) => `${d.nome} ${d.cognome}`.trim()
