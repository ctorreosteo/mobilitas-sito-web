import { useState } from 'react'
import { motion } from 'framer-motion'
import { Agrifoglio, Fiocco } from './Decori'

// La lettera di auguri che accompagna il regalo: una busta che si apre quando arriva sullo schermo e la lettera che
// sale. È il testo per chi riceve (seconda persona, mai parole su età, acciacchi o prevenzione): cos'è il
// trattamento, che è dolce e adattato, come si prenota. Il testo vero lo manda il gestionale per email: se cambia,
// cambiare anche questo esempio.

export default function Lettera() {
  const [aperta, setAperta] = useState(false)
  return (
    <motion.div
      className={`nat-letter ${aperta ? 'is-open' : ''}`}
      onViewportEnter={() => window.setTimeout(() => setAperta(true), 300)}
      viewport={{ once: true, margin: '-120px' }}
    >
      <div className="nat-letter__env" aria-hidden="true">
        <span className="nat-letter__back" />
        <span className="nat-letter__flap" />
        <span className="nat-letter__seal"><Fiocco size={22} /></span>
        <Agrifoglio className="nat-letter__holly" size={92} />
      </div>
      <article className="nat-letter__paper" aria-label="Esempio della lettera che accompagna il regalo">
        <p className="nat-letter__to">Cara mamma,</p>
        <p>
          quest'anno sotto l'albero c'è un regalo un po' diverso: <b>quattro ore tutte per te</b>, con un osteopata
          dello studio Mobilitas, dove ti accoglieranno con calma e con tanta cura.
        </p>
        <p>
          È un trattamento con le mani, dolce e su misura per te: prima ti ascolta, poi lavora con calma, senza movimenti
          bruschi, perché tu possa continuare a muoverti con scioltezza e a fare le tue cose come piace a te.
        </p>
        <p>Dopo le feste fissiamo insieme il primo appuntamento, quando ti è comodo.</p>
        <p className="nat-letter__sign">
          Buon Natale,
          <br />
          <span>con tanto affetto</span>
        </p>
        <span className="nat-letter__stamp" aria-hidden="true">
          <Fiocco size={18} />
          <small>Natale 2026</small>
        </span>
      </article>
    </motion.div>
  )
}
