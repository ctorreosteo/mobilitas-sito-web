import { useEffect, useState } from 'react'
import { leggiOfferta } from '../checkout/checkoutApi'

// Offerta di fine anno 2026: 10 trattamenti a 450€ invece di 900€, il 30 e il 31 dicembre, per i 40 pazienti invitati.
// Landing /fine-anno-2026, pagamento /fine-anno-2026/pagamento, conferma /fine-anno-2026/grazie.
// Prezzo, scadenza, solo pazienti e posti li decide il gestionale (offerta FINE_ANNO_2026, migrazione V799): i posti
// sono il tetto dell'offerta e scalano con gli ordini pagati davvero. Qui non si scrive mai un numero di venduti.

export const CODICE_OFFERTA = 'FINE_ANNO_2026'
export const TRATTAMENTI = 10
export const INVITATI = 40
// Tetto dell'offerta nel gestionale: qui serve solo a disegnare i segni dei posti, il numero lo dà il gestionale
export const POSTI = 12
export const PREZZO = 450
export const PREZZO_PIENO = 900
export const PREZZO_TRATTAMENTO = 90

// Come valida_fino nel gestionale, che dopo blocca il pagamento
export const SCADENZA = new Date('2026-12-31T23:59:59+01:00')

export const PATH = '/fine-anno-2026'
export const PATH_PAGAMENTO = '/fine-anno-2026/pagamento'
export const PATH_GRAZIE = '/fine-anno-2026/grazie'
export const CHIAVE_RICEVUTA = 'mobilitas_ricevuta_fine_anno_2026'

export const OG_IMAGE = '/trattamenti/og/collo_cervicale-e-spalle-supino_02_orizzontale.jpg'
export const waLink = (testo) => `https://wa.me/393518198457?text=${encodeURIComponent(testo)}`

const OGNI_MS = 30000

// L'offerta letta dal gestionale, riletta ogni mezzo minuto e quando si torna sulla scheda: i posti restano veri.
// null finché non risponde (o se non risponde): la pagina allora non mostra nessun numero di posti.
export function useOfferta() {
  const [offerta, setOfferta] = useState(null)
  useEffect(() => {
    let vivo = true
    const leggi = () => {
      if (document.hidden) return
      leggiOfferta(CODICE_OFFERTA).then((o) => vivo && setOfferta(o), () => {})
    }
    leggi()
    const timer = window.setInterval(leggi, OGNI_MS)
    document.addEventListener('visibilitychange', leggi)
    return () => {
      vivo = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', leggi)
    }
  }, [])
  return offerta
}
