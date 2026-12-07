import { parseCellulare } from '../../utils/phone'
import { CHIAVE_RICHIESTA, CODICE_SCONTO, FONTE, LEAD_MAGNET, SLUG } from './offerta'

// Richiesta del trattamento gratuito GPADEL: i dati della persona diventano una richiesta normale del gestionale
// (POST /api/richieste, come i form delle landing: BookingPopup, GpadelInfortuniPopup), con fonte GPADEL e lead magnet
// FREE. Il gestionale risponde con id e token: servono al calendario di /grazie per prenotare (POST /api/sito/prenotazione).
// La richiesta passa a /grazie in sessionStorage (regge il ricaricamento) e nello stato della navigazione (se lo
// storage è bloccato). Se la persona non prenota, la richiesta resta alla segreteria come ogni altra.

// In sviluppo /api va al gestionale locale (proxy di Vite), come il calendario
const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE ?? 'https://hq.studiomobilitas.it')
const VALIDITA_MS = 14 * 24 * 60 * 60 * 1000 // il token della richiesta vale 14 giorni

const nomeProprio = (s) =>
  s
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')

// campi: { nome, cognome, email, cellulare } già controllati → { id, token, nome, tipo, pageContext }
export async function inviaRichiesta(campi) {
  const { prefissoCellulare, cellulare } = parseCellulare(campi.cellulare)
  const nome = nomeProprio(campi.nome)
  const res = await fetch(`${API_BASE}/api/richieste`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome,
      cognome: nomeProprio(campi.cognome),
      email: campi.email.trim(),
      prefissoCellulare,
      cellulare,
      statusRichiesta: 'LEAD',
      fonteString: FONTE,
      leadMagnetString: LEAD_MAGNET,
      leadMagnetRequestedString: LEAD_MAGNET,
      tag: 'PADEL',
      note: `Pagina: ${SLUG}. Premio del Master Finale Over 60 GPADEL: trattamento gratuito. Alla FV va il codice sconto ${CODICE_SCONTO} (0€).`,
    }),
  })
  let json = null
  try {
    json = await res.json()
  } catch {
    // risposta non JSON: sotto il messaggio generico
  }
  if (!res.ok || !json?.success || !json.data?.id) {
    throw new Error(json?.message || json?.error || 'Non siamo riusciti a inviare i tuoi dati. Riprova tra qualche secondo.')
  }
  return { id: json.data.id, token: json.data.tokenPrenotazione ?? null, nome, tipo: 'primaVisita', pageContext: SLUG }
}

export function salvaRichiesta(richiesta) {
  try {
    sessionStorage.setItem(CHIAVE_RICHIESTA, JSON.stringify({ ...richiesta, salvataIl: Date.now() }))
  } catch {
    // storage bloccato: la conferma usa lo stato della navigazione
  }
}

export function leggiRichiesta() {
  try {
    const r = JSON.parse(sessionStorage.getItem(CHIAVE_RICHIESTA) || 'null')
    return r?.id && Date.now() - (r.salvataIl || 0) < VALIDITA_MS ? r : null
  } catch {
    return null
  }
}
