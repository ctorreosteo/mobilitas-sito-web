import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { CalendarHeart, Check } from 'lucide-react'
import {
  EMAIL_STUDIO,
  ETA_MINIMA,
  PRENOTAZIONI_DATA,
  SCADENZA,
  SCADENZA_LETTERA,
  VALIDITA,
  mailLettera,
} from './offerta'

// «Da sapere» della landing /natale-2026: le condizioni del regalo, semplici e a colpo d'occhio.
// In alto chi può regalarlo, in una frase; poi le date in fila (con la prossima scadenza evidenziata, quelle passate
// spente). Date e testi da offerta.js.

const EASE = [0.16, 1, 0.3, 1]

const entra = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.8, ease: EASE, delay },
})

const giorno = (d) => d.toLocaleDateString('it-IT', { day: 'numeric', timeZone: 'Europe/Rome' })
const mese = (d) => d.toLocaleDateString('it-IT', { month: 'short', timeZone: 'Europe/Rome' }).replace('.', '')

const DATE = [
  { d: SCADENZA, ora: 'ore 23:59', t: 'Ultimo momento per regalarlo', s: 'È l’ultimo giorno per preparare il regalo: dopo non si potrà più acquistare.' },
  {
    d: SCADENZA_LETTERA,
    ora: 'ore 23:59',
    t: 'Lettera con parole tue',
    s: (
      <>
        Mandaci il testo a <a className="nat-link" href={mailLettera()}>{EMAIL_STUDIO}</a>: se non arriva entro questa data, ti inviamo la nostra.
      </>
    ),
  },
  { d: PRENOTAZIONI_DATA, ora: 'sorpresa salva', t: 'Contattiamo chi prenota', s: 'Contattiamo lui su WhatsApp o al telefono, oppure te, come preferisci, e fino a quel giorno non sveliamo niente.' },
  { d: VALIDITA, ora: 'anno 2027', t: 'Ultimo giorno per i trattamenti', s: 'Ha un anno intero per goderseli, con tutta la calma che desidera.' },
].sort((x, y) => x.d - y.d) // in ordine di data. Il 22/12 alle 23:59 scadono insieme regalo e lettera: prima il regalo (sort stabile)

export default function DaSapere() {
  // Prima data non ancora passata: è «la prossima»
  const prossima = useMemo(() => {
    const ora = Date.now()
    return DATE.findIndex((x) => x.d.getTime() > ora)
  }, [])

  return (
    <div className="nat-know">
      {/* ——— Chi può regalarlo, in una frase ——— */}
      <motion.p className="nat-body is-center nat-know__who" {...entra()}>
        Il regalo è pensato per chi è già nostro paziente e vuole farlo a una persona cara di almeno {ETA_MINIMA} anni che non è
        mai stata in trattamento da noi.
      </motion.p>

      {/* ——— Le date ——— */}
      <motion.div className="nat-know__dates" {...entra()}>
        <p className="nat-know__label"><CalendarHeart size={16} aria-hidden="true" /> Le date da segnare</p>
        <ol className="nat-timeline">
          {DATE.map((x, i) => {
            const stato = prossima === -1 || i < prossima ? 'is-past' : i === prossima ? 'is-next' : ''
            return (
              <li key={x.t} className={`nat-timeline__item ${stato}`}>
                <span className="nat-timeline__day" aria-hidden="true">
                  <b>{giorno(x.d)}</b>
                  <small>{mese(x.d)}</small>
                </span>
                <span className="nat-timeline__txt">
                  <span className="nat-timeline__meta">
                    {x.ora}
                    {stato === 'is-next' ? <em>Prossima</em> : null}
                    {stato === 'is-past' ? <em className="is-done"><Check size={11} strokeWidth={3} aria-hidden="true" /> Passata</em> : null}
                  </span>
                  <b>{x.t}</b>
                  <small>{x.s}</small>
                </span>
              </li>
            )
          })}
        </ol>
      </motion.div>
    </div>
  )
}
