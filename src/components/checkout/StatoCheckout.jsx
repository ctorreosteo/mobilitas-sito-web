import { motion } from 'framer-motion'
import WhatsAppIcon from '../whatsapp/WhatsAppIcon'

// Riquadro per gli stati della pagina di pagamento che non sono il form: errore di caricamento, offerta finita, regalo
// non ancora preparato. Una scheda centrata con l'icona in un cerchio, titolo, testo, l'azione principale (facoltativa)
// e sempre il bottone verde per aprire la chat WhatsApp dello studio con un messaggio già scritto.
// Stile: styles/pages/checkout.css (.ckx-st).
//
//   icona        componente lucide per il cerchio in alto
//   tono         'errore' (rosso tenue) | 'info' (verde dell'offerta)
//   titolo, children   titolo e testo
//   azione       bottone o link principale, già pronto (nodo), es. «Riprova»
//   messaggio    testo precompilato della chat WhatsApp
//   piede        riga in fondo, es. il link per tornare al sito (nodo)

const WHATSAPP_NUMERO = '393518198457'
const WHATSAPP_TESTO = '351 819 8457'
const EASE = [0.16, 1, 0.3, 1]

const linkWhatsApp = (testo) => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(testo)}`

export default function StatoCheckout({ icona: Icona, tono = 'info', titolo, children, azione = null, messaggio, piede = null }) {
  return (
    <motion.section
      className={`ckx-st is-${tono}`}
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      {Icona ? (
        <span className="ckx-st__ico" aria-hidden="true">
          <span className="ckx-st__halo" />
          <Icona size={30} strokeWidth={1.8} />
        </span>
      ) : null}
      <h1 className="bfx-h ckx-state__title ckx-st__title">{titolo}</h1>
      <div className="ckx-st__txt">{children}</div>

      <div className="ckx-st__actions">
        <a className="ckx-st__wa" href={linkWhatsApp(messaggio)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon size={20} />
          <span>
            <b>Apri la chat su WhatsApp</b>
            <small>Ti risponde una persona dello studio</small>
          </span>
        </a>
        {azione}
      </div>

      <p className="ckx-st__num">Oppure chiamaci o scrivici al <a href={`tel:+${WHATSAPP_NUMERO}`}>{WHATSAPP_TESTO}</a></p>
      {piede ? <div className="ckx-st__foot">{piede}</div> : null}
    </motion.section>
  )
}
