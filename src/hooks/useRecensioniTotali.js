import { useEffect, useState } from 'react'

// Totale e media delle recensioni Google dei due studi, dal gestionale (GET /api/sito/recensioni/totali, pubblico).
// Restituisce { totale, media } oppure null finché non arriva o se il gestionale non risponde: chi lo usa mostra
// intanto RECENSIONI_TOTALI di data/studi.js («oltre 1000»). Stesso indirizzo del carosello RecensioniTag: in
// sviluppo passa dal proxy di Vite.

const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE ?? 'https://hq.studiomobilitas.it')

export default function useRecensioniTotali() {
  const [totali, setTotali] = useState(null)
  useEffect(() => {
    const ctrl = new AbortController()
    fetch(`${API_BASE}/api/sito/recensioni/totali`, { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const d = json?.data
        if (d?.totale > 0) setTotali({ totale: d.totale, media: d.media })
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [])
  return totali
}
