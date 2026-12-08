import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Armchair, Footprints, HandHeart, Shirt, Sparkles, UsersRound } from 'lucide-react'

// «Cosa può aiutarlo a fare»: i benefici come le finestrelle di un calendario dell'avvento. Al tocco la porticina si
// apre e dietro c'è la scena. Benefici dallo studio «Natale 75+» (i più forti per chi regala: 1, 2, 3, 4, 10, più
// l'11). Regole: sempre «può aiutare», mai «raddrizza la schiena» né «previene le cadute», mai la parola «cadute».

const EASE = [0.16, 1, 0.3, 1]

const PORTE = [
  { n: 3, I: Shirt, titolo: 'Fare da sé i gesti di ogni giorno', testo: 'Vestirsi, lavarsi, chinarsi a prendere qualcosa. Senza dover chiedere.', colore: 'is-red' },
  { n: 8, I: Footprints, titolo: 'Un passo più sicuro', testo: 'Sentirsi più stabile in piedi e camminando: in casa, al mercato, sulle scale.', colore: 'is-green' },
  { n: 12, I: Sparkles, titolo: 'Sentirsi più dritto', testo: 'Il torace più aperto, lo sguardo all’altezza degli altri. Come ci si sente, dentro.', colore: 'is-gold' },
  { n: 17, I: Armchair, titolo: 'Alzarsi con meno fatica', testo: 'Dal letto, dalla sedia, dalla poltrona. Il gesto che noti di più a tavola.', colore: 'is-sky' },
  { n: 21, I: UsersRound, titolo: 'Esserci, a tavola e con i nipoti', testo: 'Restare al pranzo fino al panettone. Prendere in braccio un nipotino.', colore: 'is-red' },
  { n: 24, I: HandHeart, titolo: 'Un’ora tutta per sé', testo: 'Qualcuno che ascolta con calma e se ne prende cura, quando tu non puoi esserci.', colore: 'is-green' },
]

// La prima finestrella si apre da sola quando arriva sullo schermo, per far capire il gioco
function Porta({ p, i }) {
  const [aperta, setAperta] = useState(false)
  const toccata = useRef(false)
  const Icona = p.I
  return (
    <motion.li
      className={`nat-door ${p.colore} ${aperta ? 'is-open' : ''}`}
      initial={{ opacity: 0, y: 30, rotate: i % 2 ? 2 : -2 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: EASE, delay: (i % 3) * 0.08 }}
      onViewportEnter={i === 0 ? () => window.setTimeout(() => !toccata.current && setAperta(true), 1100) : undefined}
    >
      <div className="nat-door__inside">
        <span className="nat-door__ico"><Icona size={26} aria-hidden="true" /></span>
        <h3>{p.titolo}</h3>
        <p>{p.testo}</p>
      </div>
      <button type="button" className="nat-door__front" onClick={() => { toccata.current = true; setAperta((a) => !a) }} aria-expanded={aperta} aria-label={`Apri la finestrella ${p.n}: ${p.titolo}`}>
        <span className="nat-door__deco" aria-hidden="true"><Icona size={18} /></span>
        <span className="nat-door__num">{p.n}</span>
        <span className="nat-door__hint">Apri</span>
        <span className="nat-door__knob" aria-hidden="true" />
      </button>
    </motion.li>
  )
}

export default function Avvento() {
  return (
    <div className="nat-advent-board">
      <p className="nat-advent-board__head" aria-hidden="true">
        <span>Calendario dell’avvento</span>
        <b>Dicembre 2026</b>
      </p>
      <ul className="nat-advent">
        {PORTE.map((p, i) => (
          <Porta key={p.n} p={p} i={i} />
        ))}
      </ul>
    </div>
  )
}
