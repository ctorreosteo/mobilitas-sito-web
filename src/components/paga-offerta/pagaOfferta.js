import { useEffect, useMemo, useState } from 'react'
import { leggiPagina, urlImmagine } from '../checkout/checkoutApi'

// Offerte create dal marketing nella pagina «Offerte online» del gestionale: pagamento /paga/<slug> (PagaOfferta.jsx)
// e conferma /paga/<slug>/grazie (ConfermaPagaOfferta.jsx). Testi, prezzo, immagine e colore arrivano tutti dal
// gestionale (GET /api/sito/checkout/pagine/<slug>): per un'offerta nuova non si tocca il sito.

export const COLORE_BASE = '#72fa93'
export const TELEFONO = { href: 'tel:+393518198457', testo: '351 819 8457' }
export const waLink = (testo) => `https://wa.me/393518198457?text=${encodeURIComponent(testo)}`
export const OG_IMAGE = '/trattamenti/og/collo_cervicale-e-spalle-supino_02_orizzontale.jpg'

export const paginaPagamento = (slug) => `/paga/${slug}`
export const paginaGrazie = (slug) => `/paga/${slug}/grazie`
// Ricevuta in sessionStorage (ricevutaSalvata.js) e codice dell'ordine del link dell'email: una chiave per offerta
export const chiaveRicevuta = (slug) => `mobilitas_ricevuta_paga_${slug}`
export const chiaveOrdine = (slug) => `mobilitas_ordine_paga_${slug}`

// Solo indirizzi come li accetta il gestionale: minuscole, numeri e trattini
export const slugValido = (s) => (typeof s === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 80 ? s : null)

const COLORE = /^#[0-9a-fA-F]{6}$/

// Il colore d'accento dell'offerta al posto del verde di marca (.bfx usa --bfx-green ovunque)
export const stileAccento = (colore) => ({ '--bfx-green': COLORE.test(colore || '') ? colore : COLORE_BASE })

// L'offerta della pagina: { stato: carica | ok | assente | errore, offerta, immagine, riprova }
export function useOffertaPagina(slug) {
  const [stato, setStato] = useState({ stato: slug ? 'carica' : 'assente', offerta: null })
  const [giro, setGiro] = useState(0)

  useEffect(() => {
    if (!slug) return undefined
    let vivo = true
    setStato({ stato: 'carica', offerta: null })
    leggiPagina(slug).then(
      (o) => vivo && setStato({ stato: 'ok', offerta: o }),
      (e) => vivo && setStato({ stato: e.stato === 404 ? 'assente' : 'errore', offerta: null }),
    )
    return () => {
      vivo = false
    }
  }, [slug, giro])

  const immagine = useMemo(() => urlImmagine(stato.offerta?.pagina?.immagineUrl), [stato.offerta])
  return { ...stato, immagine, riprova: () => setGiro((g) => g + 1) }
}
