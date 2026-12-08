import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { CalendarHeart, Check, HeartHandshake, MessageCircle, UserCheck } from 'lucide-react'
import {
  EMAIL_STUDIO,
  ETA_MINIMA,
  PRENOTAZIONI_DATA,
  SCADENZA,
  SCADENZA_LETTERA,
  VALIDITA,
  mailLettera,
  waLink,
} from './offerta'

// «Da sapere» della landing /natale-2026: le condizioni del regalo divise per argomento invece di un elenco unico.
// In alto le date in fila (con la prossima scadenza evidenziata, quelle passate spente), poi chi può regalarlo e in
// fondo cosa succede se il trattamento non è indicato. Date e testi da offerta.js.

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
  {
    d: SCADENZA_LETTERA,
    ora: 'ore 14:00',
    t: 'Lettera con parole tue',
    s: (
      <>
        Mandaci il testo a <a className="nat-link" href={mailLettera()}>{EMAIL_STUDIO}</a>. Dopo, arriva la nostra.
      </>
    ),
  },
  { d: SCADENZA, ora: 'ore 23:59', t: 'Ultimo momento per regalarlo', s: 'Dopo questa data il regalo non si può più acquistare.' },
  { d: PRENOTAZIONI_DATA, ora: 'sorpresa salva', t: 'Contattiamo chi prenota', s: 'Lui, su WhatsApp o al telefono, oppure te: lo scegli tu. Prima non sveliamo niente.' },
  { d: VALIDITA, ora: 'anno 2027', t: 'Ultimo giorno per i trattamenti', s: 'Un anno intero per usarli, con calma.' },
]

const SCHEDE = [
  {
    I: UserCheck,
    t: 'Chi può regalarlo',
    punti: ['Chi regala è già paziente di Mobilitas.', `Chi riceve ha almeno ${ETA_MINIMA} anni e non è mai stato in trattamento da noi.`],
  },
]

export default function DaSapere() {
  // Prima data non ancora passata: è «la prossima»
  const prossima = useMemo(() => {
    const ora = Date.now()
    return DATE.findIndex((x) => x.d.getTime() > ora)
  }, [])

  return (
    <div className="nat-know">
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

      {/* ——— Le regole, per argomento ——— */}
      <ul className="nat-know__grid">
        {SCHEDE.map((c, i) => {
          const Icona = c.I
          return (
            <motion.li key={c.t} className="nat-know__card" {...entra(i * 0.08)}>
              <span className="nat-know__ico"><Icona size={22} aria-hidden="true" /></span>
              <h3>{c.t}</h3>
              <ul>
                {c.punti.map((p) => (
                  <li key={p}><Check size={15} strokeWidth={3} aria-hidden="true" /> {p}</li>
                ))}
              </ul>
            </motion.li>
          )
        })}
      </ul>

      {/* ——— Se il trattamento non è indicato ——— */}
      <motion.div className="nat-know__promise" {...entra()}>
        <span className="nat-know__promise-ico"><HeartHandshake size={28} aria-hidden="true" /></span>
        <div>
          <h3>E se il trattamento non fosse indicato per lui?</h3>
          {/* DA CONFERMARE con lo studio e il consulente legale: regole di recesso e rimborso (proposta dello studio «Natale 75+») */}
          <p>
            Se alla prima seduta l’osteopata vede che il trattamento non è indicato, i trattamenti rimasti possono passare a un altro
            familiare, oppure ti rimborsiamo.
          </p>
        </div>
        <a className="nat-know__wa" href={waLink('Ciao, ho una domanda sulle condizioni del regalo di Natale.')} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={18} aria-hidden="true" /> Un caso particolare? Scrivici
        </a>
      </motion.div>
    </div>
  )
}
