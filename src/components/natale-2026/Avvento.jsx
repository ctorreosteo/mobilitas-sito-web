import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Armchair, Footprints, Hand, HandHeart, Shirt, Sparkles, UsersRound, X } from 'lucide-react'

// «Cosa può aiutarlo a fare»: i benefici come le finestrelle di un calendario dell'avvento. Al tocco la porticina si
// apre e dietro c'è la scena. Benefici dallo studio «Natale 75+» (i più forti per chi regala: 1, 2, 3, 4, 10, più
// l'11). Regole: sempre «può aiutare», mai «raddrizza la schiena» né «previene le cadute», mai la parola «cadute».

const EASE = [0.16, 1, 0.3, 1]

const PORTE = [
  { n: 3, I: Shirt, titolo: 'Fare da sé i gesti di ogni giorno', testo: 'Vestirsi, lavarsi o chinarsi a raccogliere qualcosa con più libertà, senza dover chiedere aiuto ogni volta.', colore: 'is-red' },
  { n: 8, I: Footprints, titolo: 'Un passo più sicuro', testo: 'Sentirsi più stabile in piedi e mentre cammina, in casa, al mercato o sulle scale, con un po’ di serenità in più anche per te.', colore: 'is-green' },
  { n: 12, I: Sparkles, titolo: 'Sentirsi più dritto', testo: 'Il torace più aperto e lo sguardo all’altezza di chi gli sta accanto, che è prima di tutto una sensazione che si prova dentro.', colore: 'is-gold' },
  { n: 17, I: Armchair, titolo: 'Alzarsi con meno fatica', testo: 'Alzarsi dal letto, dalla sedia o dalla poltrona con meno sforzo, proprio il gesto in cui a tavola noti di più la fatica.', colore: 'is-sky' },
  { n: 21, I: UsersRound, titolo: 'Esserci, a tavola e con i nipoti', testo: 'Restare a tavola con tutti fino al panettone e avere ancora la voglia di prendere in braccio un nipotino.', colore: 'is-red' },
  { n: 24, I: HandHeart, titolo: 'Le piccole gioie di sempre', testo: 'Cucinare per tutta la famiglia, curare l’orto, una passeggiata mano nella mano: le cose che lo fanno sentire ancora se stesso.', colore: 'is-green' },
]

// La prima finestrella si apre da sola quando arriva sullo schermo, per far capire il gioco. Chiuse, le porticine
// tremano ogni tanto (sfalsate) e hanno il bottoncino «Apri»; aperte, un tocco ovunque sul riquadro le richiude.
function Porta({ p, i }) {
  const [aperta, setAperta] = useState(false)
  const toccata = useRef(false)
  const chiudi = useRef(null)
  const fronte = useRef(null)
  const Icona = p.I
  const apri = () => {
    toccata.current = true
    setAperta(true)
    // da tastiera il fuoco passa al bottone che la richiude
    window.setTimeout(() => chiudi.current?.focus({ preventScroll: true }), 50)
  }
  const richiudi = () => {
    toccata.current = true
    setAperta(false)
    window.setTimeout(() => fronte.current?.focus({ preventScroll: true }), 50)
  }
  return (
    <motion.li
      className={`nat-door ${p.colore} ${aperta ? 'is-open' : ''}`}
      style={{ '--shake-delay': `${(i * 1.3) % 5}s` }}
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
      <button
        ref={chiudi}
        type="button"
        className="nat-door__close"
        onClick={richiudi}
        tabIndex={aperta ? 0 : -1}
        aria-hidden={!aperta}
        aria-label={`Chiudi la finestrella ${p.n}`}
      >
        <span className="nat-door__close-chip"><X size={12} strokeWidth={3} aria-hidden="true" /> Chiudi</span>
      </button>
      <button
        ref={fronte}
        type="button"
        className="nat-door__front"
        onClick={apri}
        tabIndex={aperta ? -1 : 0}
        aria-expanded={aperta}
        aria-label={`Apri la finestrella ${p.n}: ${p.titolo}`}
      >
        <span className="nat-door__deco" aria-hidden="true"><Icona size={18} /></span>
        <span className="nat-door__num">{p.n}</span>
        <span className="nat-door__hint" aria-hidden="true">
          <span className="nat-door__hint-shine" />
          <Hand size={13} strokeWidth={2.4} /> Apri
        </span>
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
