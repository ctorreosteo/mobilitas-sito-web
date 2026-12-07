// Trattamento gratuito Mobilitas × GPADEL: dati comuni a landing (/lm-gpadel-trattamento-gratuito), attivazione
// (/attiva) e conferma con la prenotazione (/grazie). Ci si arriva dal QR dei voucher «Trattamento gratuito».
// Lo stesso trattamento si dà con due voucher diversi (oggi 3 voucher: «Campione.» alla coppia che vince il Master
// Finale Over 60 del 12/12/2026, «Hai vinto!» al vincitore della lotteria). La landing mostra le due card vere, così
// ognuno riconosce la sua (Riccardo, 05/12/2026); attivazione e conferma restano uguali per tutti, col voucher neutro
// (VoucherOmaggio), perché non sappiamo quale dei due ha in mano chi compila. La pagina dell'offerta esaurita spiega
// a chi arriva dopo chi l'ha già usata.
// Gemella del Welcome Pack (/lm-gpadel-over60), ma a 0€: niente pagamento, si attiva il voucher con i propri dati e poi
// si prenota da soli. Nessun codice sul voucher (Riccardo, 05/12/2026): basta il tetto. Nel gestionale: offerta
// GPADEL_TRATTAMENTO_GRATUITO_2026 (una FV, prima visita, con sconto totale), al massimo 3 attivazioni, una per codice fiscale, da
// attivare e prenotare entro il 31/12/2026. Il calendario propone solo Borgaro, Frizzi e Montin (OSTEOPATI). Specifica
// per il gestionale: docs/gestionale/trattamento-gratuito-gpadel.md.
// Nei testi si parla di «trattamento», come sul voucher; «prima visita» solo per spiegare com'è il primo appuntamento.
// Parole del retro (definitivo, 06/12/2026): «Ritiralo in 3 passi» · Inquadra il QR code (si apre la pagina del tuo
// premio) · Prenota online (entro il 31.12.2026: la visita può essere fissata anche dopo) · Vieni in studio (nessun
// voucher da presentare). Mai «attiva il voucher» nei testi: per chi lo usa, i dati sono l'inizio di «Prenota online».
// Le URL /attiva e i nomi nel codice restano: non si vedono.

export const SLUG = 'lm-gpadel-trattamento-gratuito'
export const PAGINA = `/${SLUG}`
export const PAGINA_ATTIVA = `/${SLUG}/attiva`
export const PAGINA_GRAZIE = `/${SLUG}/grazie`

// Codice dell'offerta nel gestionale (offerte_online, importo 0) e chiavi in sessionStorage: l'attivazione appena
// fatta (per la conferma) e l'ordine arrivato dal link dell'email
export const OFFERTA = 'GPADEL_TRATTAMENTO_GRATUITO_2026'
export const CHIAVE_ATTIVAZIONE = 'mobilitas_attivazione_gpadel_gratuito'
export const CHIAVE_ORDINE = 'mobilitas_ordine_gpadel_gratuito'

// Gli unici osteopati del calendario della conferma, per cognome (?osteopati= di /api/sito/prenotazione/disponibilita):
// negli studi dove lavorano, senza nomi, l'osteopata lo sceglie il gestionale fra loro (Carlos, 07/12/2026)
export const OSTEOPATI = ['borgaro', 'frizzi', 'montin']

// Prezzo pieno di un trattamento (la prima visita), barrato accanto allo 0€
export const VALORE = 90

// Scadenza, scritta come sul retro: si prenota online entro il 31.12.2026, la visita può essere fissata anche dopo. La
// controlla il gestionale (valida_fino dell'offerta, 31/12/2026 23:59 ora di Roma): qui serve solo ai testi. Se
// cambia, va cambiata anche lì (ma il retro è già stampato).
export const ENTRO = '31.12.2026'

// Retro dei due voucher, parola per parola (definitivi, 06/12/2026). Sono uguali tranne la prima condizione: «riservato
// al vincitore del Campionato Veterani Over 60 2026» (card «Campione.») e «riservato al biglietto estratto alla
// lotteria» (card «Hai vinto!»). La pagina vale per tutti e due: qui unite con «o». Sulla landing (in piccolo) e
// nell'attivazione, sotto il bottone.
export const CONDIZIONI = [
  'Riservato al vincitore del Campionato Veterani Over 60 2026 o al biglietto estratto alla lotteria',
  'Nominativo, per 1 sola persona, non cedibile',
  '1 trattamento osteopatico specifico gratuito',
  'Da prenotare online entro il 31.12.2026, anche per una visita in data successiva',
  'Appuntamenti secondo disponibilità',
  'Seduta persa se non disdetta 24 h prima',
  'Non convertibile in denaro',
]

// Le due card stampate, il fronte come lo ricevono i vincitori (immagini date da Riccardo il 05/12/2026), in
// public/partnership/gpadel/voucher-trattamento-gratuito/: WebP a tre larghezze più un JPG di riserva. Se cambia il
// design, vanno riesportate con gli stessi nomi (e le misure qui sotto, se cambiano le proporzioni).
const CARTELLA_CARD = '/partnership/gpadel/voucher-trattamento-gratuito'
export const CARD = {
  vincitore: {
    img: `${CARTELLA_CARD}/vincitore`,
    larghezze: [800, 1200, 1506],
    w: 1506,
    h: 708,
    alt: 'Il voucher «Campione.» del premio vincitore del Master Finale Over 60: trattamento gratuito, da prenotare entro il 31.12.2026',
    didascalia: 'Coppia vincitrice del torneo',
  },
  lotteria: {
    img: `${CARTELLA_CARD}/lotteria`,
    larghezze: [800, 1200, 1762],
    w: 1762,
    h: 822,
    alt: 'Il voucher «Hai vinto!» dell’estrazione della lotteria del Master Finale Over 60: trattamento gratuito, da prenotare entro il 31.12.2026',
    didascalia: 'Vincitore della lotteria',
  },
}

export const TELEFONO = { href: 'tel:+393518198457', testo: '351 819 8457' }
export const waLink = (testo) => `https://wa.me/393518198457?text=${encodeURIComponent(testo)}`
