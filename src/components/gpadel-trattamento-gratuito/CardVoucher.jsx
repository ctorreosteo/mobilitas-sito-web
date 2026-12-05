import { motion, useReducedMotion } from 'framer-motion'
import { Ticket, Trophy } from 'lucide-react'
import { CARD } from './offerta'

// Una delle due card stampate del trattamento gratuito (tipo 'vincitore' o 'lotteria'), identica a quella che hai in
// mano, con sotto chi la riceve. Come la card del Welcome Pack (gpadel-over60/VoucherGpadel.jsx): srcset con le
// larghezze vere e niente rotazioni o scale continue, che sfocherebbero il testo dell'immagine. Solo l'entrata, una
// volta, e un lampo di luce che passa sopra.
// Props: sizes come nell'attributo HTML; priorita per la prima card dell'apertura; ritardo dell'entrata, in secondi.
const ICONE = { vincitore: Trophy, lotteria: Ticket }

export default function CardVoucher({
  tipo,
  className = '',
  sizes = '(min-width: 1024px) 500px, 82vw',
  priorita = false,
  ritardo = 0.2,
}) {
  const reduce = useReducedMotion()
  const card = CARD[tipo]
  const Icona = ICONE[tipo]
  return (
    <motion.figure
      className={`gtg-card gtg-card--${tipo} ${className}`}
      initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 90, damping: 18, mass: 0.9, delay: ritardo }}
    >
      <div className="gtg-card__face">
        <picture>
          <source type="image/webp" srcSet={card.larghezze.map((w) => `${card.img}-${w}.webp ${w}w`).join(', ')} sizes={sizes} />
          <img
            src={`${card.img}-1200.jpg`}
            alt={card.alt}
            width={card.w}
            height={card.h}
            decoding="async"
            loading={priorita ? 'eager' : 'lazy'}
            fetchPriority={priorita ? 'high' : undefined}
          />
        </picture>
        <span className="gtg-card__sweep" aria-hidden="true" />
      </div>
      <figcaption className="gtg-card__cap">
        <Icona size={15} aria-hidden="true" />
        {card.didascalia}
      </figcaption>
    </motion.figure>
  )
}
