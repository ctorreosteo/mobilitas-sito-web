// Trattamento gratuito Mobilitas × GPADEL: dati comuni a landing (/lm-gpadel-trattamento-gratuito), dati della persona
// (/attiva) e calendario (/grazie). Ci si arriva dal QR dei voucher «Trattamento gratuito».
// Lo stesso trattamento si dà con due voucher diversi (oggi 3 voucher: «Campione.» alla coppia che vince il Master
// Finale Over 60 del 12/12/2026, «Hai vinto!» al vincitore della lotteria). La landing mostra le due card vere, così
// ognuno riconosce la sua (Riccardo, 05/12/2026); dati e calendario restano uguali per tutti, col voucher neutro
// (VoucherOmaggio), perché non sappiamo quale dei due ha in mano chi compila.
// Come funziona (Riccardo e Carlos, 07/12/2026: niente offerta online, niente attivazione né ordine): la persona lascia
// i suoi dati come in ogni landing (POST /api/richieste: fonte GPADEL, lead magnet FREE), poi prenota da sola con il
// calendario della prima visita (POST /api/sito/prenotazione) mandando anche il codice sconto GPADELGRATUITO (FV −100%,
// creato da Riccardo nel gestionale: 3 utilizzi, una volta per paziente, fino al 31/12/2026). Il sito manda solo il nome
// del codice: il gestionale al 07/12 lo ignora e crea la FV con COUPON49, quindi la segreteria applica GPADELGRATUITO a
// mano finché il gestionale non lo legge (opzioni A e B nella specifica).
// Il calendario propone solo Borgaro, Frizzi e Montin (OSTEOPATI, parametro osteopati del calendario del sito).
// Specifica per il gestionale: docs/gestionale/trattamento-gratuito-gpadel.md.
// Nei testi si parla di «trattamento», come sul voucher; «prima visita» solo per spiegare com'è il primo appuntamento.
// Parole del retro (definitivo, 06/12/2026): «Ritiralo in 3 passi» · Inquadra il QR code (si apre la pagina del tuo
// premio) · Prenota online (entro il 31.12.2026: la visita può essere fissata anche dopo) · Vieni in studio (nessun
// voucher da presentare). Mai «attiva il voucher» nei testi. L'URL /attiva e i nomi nel codice restano: non si vedono.

export const SLUG = 'lm-gpadel-trattamento-gratuito'
export const PAGINA = `/${SLUG}`
export const PAGINA_ATTIVA = `/${SLUG}/attiva`
export const PAGINA_GRAZIE = `/${SLUG}/grazie`

// Nel gestionale: la richiesta (fonte e lead magnet, per le statistiche), il codice sconto della FV a 0€ e gli osteopati
// del calendario (per cognome, come li legge il gestionale). La richiesta appena inviata va a /grazie in sessionStorage.
export const FONTE = 'GPADEL'
export const LEAD_MAGNET = 'FREE'
export const CODICE_SCONTO = 'GPADELGRATUITO'
export const OSTEOPATI = ['borgaro', 'frizzi', 'montin']
export const CHIAVE_RICHIESTA = 'mobilitas_richiesta_gpadel_gratuito'

// Prezzo pieno di un trattamento (la prima visita), barrato accanto allo 0€
export const VALORE = 90

// Scadenza, scritta come sul retro: si prenota online entro il 31.12.2026, la visita può essere fissata anche dopo. La
// controlla il gestionale (data_fine del codice GPADELGRATUITO, 31/12/2026): qui serve solo ai testi.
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
