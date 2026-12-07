// Welcome Pack GPADEL del Master Finale Over 60 (sabato 12/12/2026, GPADEL Torino Cenisia): dati comuni a landing
// (/lm-gpadel-over60), pagamento (/pagamento) e conferma con la prenotazione della prima visita (/grazie).
// Ci si arriva solo dal QR del voucher (24 voucher numerati). Tutto quello che c'è qui è scritto sul voucher
// definitivo (fronte e retro): se cambia l'offerta, cambiala qui, nel voucher stampato e nel gestionale (offerta
// GPADEL_OVER60_2026). L'importo che si paga lo decide sempre il gestionale.

export const SLUG = 'lm-gpadel-over60'
export const PAGINA = `/${SLUG}`
export const PAGINA_PAGAMENTO = `/${SLUG}/pagamento`
export const PAGINA_GRAZIE = `/${SLUG}/grazie`

// Codice dell'offerta nel gestionale (tabella offerte_online) e chiave della ricevuta in sessionStorage
export const OFFERTA = 'GPADEL_OVER60_2026'
export const CHIAVE_RICEVUTA = 'mobilitas_ricevuta_gpadel_over60'

// Gli unici osteopati del calendario della prima visita, per cognome (?osteopati= di /api/sito/prenotazione/disponibilita
// e nella prenotazione): negli studi dove lavorano, senza nomi, l'osteopata lo sceglie il gestionale fra loro (Carlos,
// 07/12/2026). Gli stessi del trattamento gratuito GPADEL.
export const OSTEOPATI = ['borgaro', 'frizzi', 'montin']

// Fronte: −50% su 5 trattamenti osteopatici specifici, 225€ invece di 450€. Nei testi «trattamenti», mai
// «pacchetto»; «prima visita» solo per il primo appuntamento (come sul voucher).
export const TRATTAMENTI = 5
export const PREZZO_PIENO = 450
export const PREZZO_OFFERTA = 225
export const PREZZO_TRATTAMENTO = 90
export const VOUCHER_TOTALI = 24

// Fronte: «Paga online entro il 31.12.2026 · senza rate». Dopo la scadenza la landing non porta più al pagamento.
// Nessun'altra scadenza: né per la prima visita né per gli altri trattamenti, che si prenotano quando si vuole. I «6 mesi
// dalla 1ª visita» sono stati tolti da Riccardo il 06/12/2026, anche dal retro del voucher: non rimetterli.
export const PAGA_ENTRO = '31.12.2026'
export const PAGA_ENTRO_ESTESO = '31 dicembre 2026'
export const SCADENZA = new Date('2026-12-31T23:59:59+01:00')

// Senza rate: il pagamento mostra solo carta e PayPal (MetodiPagamento, prop metodi)
export const METODI_PAGAMENTO = ['CARTA', 'PAYPAL']

// Retro: le condizioni, parola per parola. Sulla landing (in piccolo) e sul pagamento, prima di pagare.
export const CONDIZIONI = [
  'Nominativo, per 1 sola persona, non cedibile',
  'Pagamento entro il 31.12.2026, senza rate',
  'Prenotazione online dopo il pagamento',
  'Trattamenti da prenotare quando vuoi',
  'Appuntamenti secondo disponibilità',
  'Oltre le scadenze il voucher decade',
  'Seduta persa se non disdetta 24 h prima',
  'Non rimborsabile, salvo i casi di legge',
  'Non cumulabile né convertibile in denaro',
  'Numerato, valido solo in originale',
]

export const EVENTO = {
  nome: 'Master Finale Over 60',
  campionato: 'Campionato Veterani Over 60 2026',
  data: 'Sab 12.12.2026',
  luogo: 'GPADEL Torino Cenisia',
  indirizzo: 'Via Cesana 17, Torino',
}

// Il fronte del voucher, esportato a 3× dal file di design (VoucherGpadel.jsx): /partnership/gpadel/voucher-over60/
export const VOUCHER_IMG = '/partnership/gpadel/voucher-over60/fronte'

export const TELEFONO = { href: 'tel:+393518198457', testo: '351 819 8457' }
export const waLink = (testo) => `https://wa.me/393518198457?text=${encodeURIComponent(testo)}`

// Giorni rimasti per pagare, oggi compreso (1 l'ultimo giorno); null se il tempo per pagare è finito
export function giorniAlPagamento(ora = Date.now()) {
  const ms = SCADENZA.getTime() - ora
  if (ms < 0) return null
  return Math.max(1, Math.ceil(ms / 86400000))
}
