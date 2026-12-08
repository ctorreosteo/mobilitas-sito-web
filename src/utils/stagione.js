import { useEffect, useState } from 'react'

// Periodo di Natale del sito: header e footer natalizi (components/natale-sito/) su tutte le pagine, dall'8 dicembre
// 2026 al 6 gennaio 2027 compresi, ora italiana. Fuori da queste date il sito è quello di sempre: per il prossimo
// Natale basta cambiare le due date.
//
// Per provarlo fuori stagione: ?natale=1 su qualsiasi pagina (resta acceso finché la scheda è aperta), ?natale=0 per
// spegnerlo.

export const NATALE_SITO = { dal: '2026-12-08', al: '2027-01-06' }

const CHIAVE = 'mobilitas_natale_sito'

// Data di oggi a Roma come «AAAA-MM-GG» (si confronta come testo)
const oggiRoma = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)

export function isNataleSito(d = new Date()) {
  if (typeof window !== 'undefined') {
    try {
      const forza = new URLSearchParams(window.location.search).get('natale')
      if (forza === '1' || forza === '0') window.sessionStorage.setItem(CHIAVE, forza)
      const salvato = window.sessionStorage.getItem(CHIAVE)
      if (salvato === '1') return true
      if (salvato === '0') return false
    } catch {
      // sessionStorage bloccato: vale solo la data
    }
  }
  const oggi = oggiRoma(d)
  return oggi >= NATALE_SITO.dal && oggi <= NATALE_SITO.al
}

// Si ricontrolla ogni ora: chi tiene il sito aperto a mezzanotte del 6 gennaio vede tornare quello di sempre
export function useNataleSito() {
  const [on, setOn] = useState(() => isNataleSito())
  useEffect(() => {
    const t = window.setInterval(() => setOn(isNataleSito()), 60 * 60 * 1000)
    return () => window.clearInterval(t)
  }, [])
  return on
}
