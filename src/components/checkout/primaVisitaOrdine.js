import { useEffect, useState } from 'react'
import { leggiPrimaVisita } from './checkoutApi'
import { STUDI } from '../../data/studi'

// Prima visita prenotata da soli su un ordine del gestionale (offerte pagate online o voucher gratuiti attivati dal
// sito): pezzi comuni alle pagine di conferma. Oggi lo usa /lm-gpadel-trattamento-gratuito/grazie;
// /lm-gpadel-over60/grazie ha ancora la sua copia della stessa logica (ConfermaPagamentoGpadelOver60.jsx).
// API: GET e POST /api/sito/checkout/ordini/<ordine>/prima-visita (checkoutApi.js), specifica in
// docs/gestionale/prima-visita-ordini-online.md.

export const codiceOrdineValido = (c) => (typeof c === 'string' && /^[A-Za-z0-9_-]{6,100}$/.test(c) ? c : null)

// Il codice dell'ordine arrivato dal link dell'email (?ordine=), tenuto per la scheda in `chiave`: regge il
// ricaricamento dopo che la pagina l'ha tolto dalla barra degli indirizzi
export function ordineDalLink(chiave, search) {
  const dalLink = codiceOrdineValido(new URLSearchParams(search).get('ordine'))
  try {
    if (dalLink) sessionStorage.setItem(chiave, dalLink)
    return codiceOrdineValido(dalLink || sessionStorage.getItem(chiave))
  } catch {
    return dalLink
  }
}

// Lo studio della visita dal gestionale (chiave o nome, es. «peyron54» o «Via Peyron 54») → studio del sito
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '')
export const studioDa = (v) =>
  STUDI.find((s) => norm(v) === norm(s.id) || norm(v) === norm(s.nome) || norm(v).includes(norm(s.id))) ?? null

// Stato della prima visita dell'ordine: verifica | calendario | prenotata | chiusa (link non valido o altro motivo, in
// `motivo`) | manuale (il gestionale non ha ancora le API: ci pensa la segreteria) | errore (rete, si riprova) | nessuno
export function usePrimaVisita(ordine) {
  const [stato, setStato] = useState(() => ({ stato: ordine ? 'verifica' : 'nessuno' }))
  const [giro, setGiro] = useState(0)

  useEffect(() => {
    if (!ordine) return undefined
    let vivo = true
    setStato({ stato: 'verifica' })
    leggiPrimaVisita(ordine).then(
      (d) => {
        if (!vivo) return
        if (!d?.valido) setStato({ stato: 'chiusa', motivo: d?.motivo })
        else if (d.prenotata) setStato({ stato: 'prenotata', nome: d.nome, visita: d.prenotata })
        else if (d.prenotabile) setStato({ stato: 'calendario', nome: d.nome })
        else setStato({ stato: 'chiusa', nome: d.nome, motivo: d.motivo })
      },
      (e) => {
        if (!vivo) return
        setStato({ stato: [401, 403, 404, 405].includes(e.stato) ? 'manuale' : 'errore' })
      },
    )
    return () => {
      vivo = false
    }
  }, [ordine, giro])

  return { ...stato, riprova: () => setGiro((g) => g + 1) }
}
