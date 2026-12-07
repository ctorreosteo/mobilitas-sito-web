import { motion, useReducedMotion } from 'framer-motion'

// Il voucher «Trattamento gratuito» disegnato in HTML, sulla grafica del voucher stampato (notte, campo da padel,
// «Trattamento» pieno e «gratuito.» a contorno verde, la pallina gialla a destra). È la versione neutra: niente
// «Premio vincitore», niente «1° classificato», niente lotteria, perché la pagina vale per tutti i voucher.
// Nella pallina «0€ da pagare» al posto della posizione in classifica.
// Misure in em: tutto scala con --w (font-size = --w / 20). Solo l'entrata e il lampo di luce, mai animazioni continue
// sul testo. attivo = timbro «A tuo nome» (conferma: il premio è nominativo, come sul retro). alt vuoto = decorativo
// (l'offerta è già scritta nella pagina).

export default function VoucherOmaggio({ className = '', attivo = false, alt = '' }) {
  const reduce = useReducedMotion()
  return (
    <div
      className={`gtg-voucher ${attivo ? 'is-active' : ''} ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      <motion.div
        className="gtg-voucher__enter"
        initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 90, damping: 18, mass: 0.9, delay: 0.2 }}
      >
        <div className="gtg-voucher__face">
          <span className="gtg-voucher__court" />
          <div className="gtg-voucher__body">
            <p className="gtg-voucher__lock">
              <img className="gtg-voucher__mob" src="/logo_verde.png" alt="" width="4915" height="676" />
              <span>×</span>
              <img className="gtg-voucher__gp" src="/partnership/gpadel/logo-gpadel.svg" alt="" width="120" height="40" />
            </p>
            <p className="gtg-voucher__kicker">Il tuo premio</p>
            <p className="gtg-voucher__title">
              <b>Trattamento</b>
              <i>gratuito.</i>
            </p>
            <p className="gtg-voucher__text">
              Un trattamento osteopatico specifico offerto da <b>Mobilitas</b>.
            </p>
          </div>
          <span className="gtg-voucher__ball">
            <b>0€</b>
            <small>da pagare</small>
          </span>
          <span className="gtg-voucher__sweep" />
          {attivo ? <span className="gtg-voucher__stamp">A tuo nome</span> : null}
        </div>
      </motion.div>
    </div>
  )
}
