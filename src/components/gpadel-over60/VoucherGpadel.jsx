import { motion, useReducedMotion } from 'framer-motion'
import { VOUCHER_IMG } from './offerta'

// Il fronte del voucher stampato (Welcome Pack · Master Finale Over 60), identico a quello che hai in mano: è
// l'esportazione a 3× del file di design (794 × 374 → 2382 × 1122), in WebP a quattro larghezze più un JPG di riserva.
// Nitido su ogni schermo: srcset con le larghezze vere e niente animazioni continue (ruotare o scalare un'immagine
// con testo la sfoca). Solo l'entrata, una volta, e un lampo di luce che passa sopra.
// Usato in landing, pagamento e conferma (con il timbro «Pagato»).
// Props: sizes come nell'attributo HTML (di base la larghezza massima con cui lo usiamo); alt vuoto = decorativo
// (prezzo e offerta sono già nel testo della pagina); priorita per l'apertura della landing.
const LARGHEZZE = [800, 1200, 1600, 2382]

export default function VoucherGpadel({
  className = '',
  pagato = false,
  alt = '',
  sizes = '(min-width: 1024px) 470px, 92vw',
  priorita = false,
}) {
  const reduce = useReducedMotion()
  return (
    <div className={`g60-voucher ${pagato ? 'is-paid' : ''} ${className}`} aria-hidden={alt ? undefined : true}>
      <motion.div
        className="g60-voucher__enter"
        initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 90, damping: 18, mass: 0.9, delay: 0.2 }}
      >
        <div className="g60-voucher__face">
          <picture>
            <source type="image/webp" srcSet={LARGHEZZE.map((w) => `${VOUCHER_IMG}-${w}.webp ${w}w`).join(', ')} sizes={sizes} />
            <img
              src={`${VOUCHER_IMG}-1200.jpg`}
              alt={alt}
              width="2382"
              height="1122"
              decoding="async"
              loading={priorita ? 'eager' : 'lazy'}
              fetchPriority={priorita ? 'high' : undefined}
            />
          </picture>
          <span className="g60-voucher__sweep" />
          {pagato ? <span className="g60-voucher__stamp">Pagato</span> : null}
        </div>
      </motion.div>
    </div>
  )
}
