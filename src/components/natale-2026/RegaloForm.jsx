import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Gift, PhoneCall, UserRound, Users } from 'lucide-react'
import { ETA_MINIMA, PATH_PAGAMENTO, PRENOTA, PRENOTAZIONI_DAL, PREZZO, PREZZO_PIENO, TRATTAMENTI, salvaRegalo, trattamentiPer } from './offerta'
import { scoppioStelline } from './effetti'
import { PRIVACY } from '../checkout/CheckoutShell'

// «Prepara il regalo» (#regalo) della landing /natale-2026: per una persona o per due (2 trattamenti a testa), e per
// ognuna nome, cognome, chi è per chi regala (mamma, papà, nonno, parente, amico), chi prenota (lei da sola, e allora la contattiamo noi al suo cellulare, oppure chi regala, a
// suo nome) e il cellulare. Il regalo va in sessionStorage (offerta.js) e la pagina di pagamento lo manda al
// gestionale con l'ordine (campo `regalo`, vedi docs/gestionale/natale-2026.md).

const EASE = [0.16, 1, 0.3, 1]
const VUOTO = { nome: '', cognome: '', relazione: '', cellulare: '', prenota: PRENOTA.LUI }

// Chi è per chi regala: poche scelte, generiche (il gestionale accetta solo questi valori)
const RELAZIONI = [
  { v: 'MAMMA', t: 'Mamma' },
  { v: 'PAPA', t: 'Papà' },
  { v: 'NONNO', t: 'Nonno o nonna' },
  { v: 'PARENTE', t: 'Un parente' },
  { v: 'AMICO', t: 'Un amico' },
]

const pulisciCell = (v) => (v || '').replace(/[\s./()-]/g, '')

function erroriPersona(d) {
  const e = {}
  if (!d.nome.trim()) e.nome = 'Scrivi il suo nome'
  if (!d.cognome.trim()) e.cognome = 'Scrivi il suo cognome'
  if (!d.relazione) e.relazione = 'Scegli chi è per te'
  const cell = pulisciCell(d.cellulare)
  if (d.prenota === PRENOTA.LUI && !cell) e.cellulare = 'Serve il suo cellulare: lo chiamiamo noi per fissare i trattamenti'
  else if (cell && !/^\+?[0-9]{6,15}$/.test(cell)) e.cellulare = 'Il numero non sembra giusto'
  return e
}

function Persona({ i, dati, set, errori, mostra, totale }) {
  const campo = (k) => (e) => set(i, { ...dati, [k]: e.target.value })
  const id = (k) => `nat-p${i}-${k}`
  const err = (k) => (mostra ? errori[k] : undefined)
  return (
    <motion.fieldset
      className="nat-person"
      layout
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      transition={{ duration: 0.55, ease: EASE }}
    >
      <legend className="nat-person__title">
        <span className="nat-person__tag"><Gift size={15} aria-hidden="true" /> {totale > 1 ? `Persona ${i + 1}` : 'Chi riceve il regalo'}</span>
        <small>{trattamentiPer(totale)} trattamenti</small>
      </legend>

      <div className="nat-fields">
        <div className={`nat-field ${err('nome') ? 'has-err' : ''}`}>
          <label htmlFor={id('nome')}>Nome</label>
          <input id={id('nome')} value={dati.nome} onChange={campo('nome')} autoComplete="off" placeholder="Es. Maria" aria-invalid={err('nome') ? true : undefined} />
          {err('nome') ? <p className="nat-field__err" role="alert">{err('nome')}</p> : null}
        </div>
        <div className={`nat-field ${err('cognome') ? 'has-err' : ''}`}>
          <label htmlFor={id('cognome')}>Cognome</label>
          <input id={id('cognome')} value={dati.cognome} onChange={campo('cognome')} autoComplete="off" placeholder="Es. Rossi" aria-invalid={err('cognome') ? true : undefined} />
          {err('cognome') ? <p className="nat-field__err" role="alert">{err('cognome')}</p> : null}
        </div>
      </div>

      <p className="nat-person__q" id={id('relazione')}>Chi è per te?</p>
      <div className={`nat-chips ${err('relazione') ? 'has-err' : ''}`} role="radiogroup" aria-labelledby={id('relazione')}>
        {RELAZIONI.map((r) => {
          const on = dati.relazione === r.v
          return (
            <button key={r.v} type="button" role="radio" aria-checked={on} className={`nat-chip ${on ? 'is-on' : ''}`} onClick={() => set(i, { ...dati, relazione: r.v })}>
              {on ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : null}
              {r.t}
            </button>
          )
        })}
      </div>
      {err('relazione') ? <p className="nat-field__err" role="alert">{err('relazione')}</p> : null}

      <p className="nat-person__q" id={id('prenota')}>Chi prenota i trattamenti?</p>
      <div className="nat-choice" role="radiogroup" aria-labelledby={id('prenota')}>
        {[
          { v: PRENOTA.LUI, t: 'Prenota da sé', s: `Da ${PRENOTAZIONI_DAL} lo contattiamo noi, su WhatsApp o al telefono`, I: PhoneCall },
          { v: PRENOTA.IO, t: 'Prenoto io per lui o per lei', s: 'Contattiamo te: i trattamenti restano a suo nome', I: UserRound },
        ].map((o) => {
          const on = dati.prenota === o.v
          const Icona = o.I
          return (
            <button key={o.v} type="button" role="radio" aria-checked={on} className={`nat-choice__opt ${on ? 'is-on' : ''}`} onClick={() => set(i, { ...dati, prenota: o.v })}>
              <span className="nat-choice__ico"><Icona size={18} aria-hidden="true" /></span>
              <span className="nat-choice__txt"><b>{o.t}</b><small>{o.s}</small></span>
              <span className="nat-choice__dot" aria-hidden="true">{on ? <Check size={13} strokeWidth={3} /> : null}</span>
            </button>
          )
        })}
      </div>

      <div className={`nat-field is-wide ${err('cellulare') ? 'has-err' : ''}`}>
        <label htmlFor={id('cellulare')}>
          Il suo cellulare {dati.prenota === PRENOTA.IO ? <em>(facoltativo)</em> : null}
        </label>
        <input id={id('cellulare')} type="tel" inputMode="tel" value={dati.cellulare} onChange={campo('cellulare')} autoComplete="off" placeholder="333 123 4567" aria-invalid={err('cellulare') ? true : undefined} />
        {err('cellulare') ? (
          <p className="nat-field__err" role="alert">{err('cellulare')}</p>
        ) : (
          <p className="nat-field__hint">
            {dati.prenota === PRENOTA.LUI ? `Lo usiamo solo per fissare i trattamenti, e non prima di ${PRENOTAZIONI_DAL}: la sorpresa resta tua` : 'Se ce lo lasci, possiamo ricordargli gli appuntamenti'}
          </p>
        )}
      </div>
    </motion.fieldset>
  )
}

// Il pacco regalo: all'arrivo il coperchio salta via e sale il cartellino del prezzo
export function Pacco() {
  const [aperto, setAperto] = useState(false)
  return (
    <motion.button
      type="button"
      className={`nat-gift ${aperto ? 'is-open' : ''}`}
      onViewportEnter={() => window.setTimeout(() => setAperto(true), 350)}
      viewport={{ once: true, margin: '-80px' }}
      onClick={(e) => {
        scoppioStelline(e)
        setAperto(false)
        window.setTimeout(() => setAperto(true), 260)
      }}
      aria-label={`${TRATTAMENTI} trattamenti a ${PREZZO}€ invece di ${PREZZO_PIENO}€`}
    >
      <span className="nat-gift__tag" aria-hidden="true">
        <small>{TRATTAMENTI} trattamenti</small>
        <b>{PREZZO}€</b>
        <s>{PREZZO_PIENO}€</s>
      </span>
      <span className="nat-gift__lid" aria-hidden="true">
        <span className="nat-gift__bow"><i /><i /></span>
      </span>
      <span className="nat-gift__box" aria-hidden="true" />
      <span className="nat-gift__glow" aria-hidden="true" />
    </motion.button>
  )
}

export default function RegaloForm() {
  const [persone, setPersone] = useState(1)
  const [destinatari, setDestinatari] = useState([{ ...VUOTO }, { ...VUOTO }])
  const [dichiarazione, setDichiarazione] = useState(false)
  const [privacy, setPrivacy] = useState(false)
  const [mostra, setMostra] = useState(false)
  const navigate = useNavigate()
  const inCorsa = useRef(false)

  const attivi = destinatari.slice(0, persone)
  const errori = attivi.map(erroriPersona)
  const ok = errori.every((e) => Object.keys(e).length === 0) && dichiarazione && privacy

  const set = (i, d) => setDestinatari((ds) => ds.map((x, k) => (k === i ? d : x)))

  const vai = (e) => {
    if (inCorsa.current) return
    if (!ok) {
      setMostra(true)
      window.setTimeout(() => {
        const primo = document.querySelector('.nat-form .has-err input, .nat-form .nat-chips.has-err button, .nat-form .nat-check.has-err input')
        primo?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        primo?.focus({ preventScroll: true })
      }, 30)
      return
    }
    inCorsa.current = true
    salvaRegalo({
      persone,
      dichiarazione: true,
      consensoPrivacy: true,
      destinatari: attivi.map((d) => ({
        nome: d.nome.trim(),
        cognome: d.cognome.trim(),
        relazione: d.relazione,
        cellulare: pulisciCell(d.cellulare),
        prenota: d.prenota,
        trattamenti: trattamentiPer(persone),
      })),
    })
    try {
      window.fbq?.('track', 'InitiateCheckout', { value: PREZZO, currency: 'EUR', content_name: 'Natale 2026 regalo' })
    } catch {
      // il tracciamento non deve bloccare il regalo
    }
    scoppioStelline(e)
    window.setTimeout(() => navigate(PATH_PAGAMENTO), 420)
  }

  return (
    <div className="nat-form">
      <p className="nat-form__q">Per quante persone è il regalo?</p>
      <div className="nat-seg" role="radiogroup" aria-label="Per quante persone è il regalo">
        {[
          { n: 1, t: 'Per una persona', s: `${TRATTAMENTI} trattamenti`, I: UserRound },
          { n: 2, t: 'Per due persone', s: `${trattamentiPer(2)} trattamenti a testa`, I: Users },
        ].map((o) => {
          const Icona = o.I
          return (
            <button key={o.n} type="button" role="radio" aria-checked={persone === o.n} className={`nat-seg__opt ${persone === o.n ? 'is-on' : ''}`} onClick={() => setPersone(o.n)}>
              {persone === o.n ? <motion.span layoutId="nat-seg-pill" className="nat-seg__pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} /> : null}
              <Icona size={20} aria-hidden="true" />
              <span><b>{o.t}</b><small>{o.s}</small></span>
            </button>
          )
        })}
      </div>
      <p className="nat-form__note">Puoi regalarlo anche a due persone, come mamma e papà, i nonni o due persone care, allo stesso prezzo: i trattamenti si dividono tra loro.</p>

      <div className="nat-people">
        <AnimatePresence initial={false} mode="popLayout">
          {attivi.map((d, i) => (
            <Persona key={i} i={i} dati={d} set={set} errori={errori[i]} mostra={mostra} totale={persone} />
          ))}
        </AnimatePresence>
      </div>

      <label className={`nat-check ${mostra && !dichiarazione ? 'has-err' : ''} ${dichiarazione ? 'is-on' : ''}`}>
        <input type="checkbox" checked={dichiarazione} onChange={(e) => setDichiarazione(e.target.checked)} />
        <span className="nat-check__box" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
        <span>
          {persone > 1 ? 'Le persone che ricevono il regalo hanno' : 'La persona che riceve il regalo ha'} almeno {ETA_MINIMA} anni e non {persone > 1 ? 'sono mai state' : 'è mai stata'} in
          trattamento da Mobilitas.
        </span>
      </label>
      {mostra && !dichiarazione ? <p className="nat-field__err" role="alert">Il regalo è pensato per chi non è mai stato da noi: confermalo per continuare</p> : null}

      <label className={`nat-check ${mostra && !privacy ? 'has-err' : ''} ${privacy ? 'is-on' : ''}`}>
        <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
        <span className="nat-check__box" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
        <span>
          Ho letto l’<a className="nat-check__link" href={PRIVACY} target="_blank" rel="noopener noreferrer">informativa sulla privacy</a> e acconsento al
          trattamento dei dati inseriti.
        </span>
      </label>
      {mostra && !privacy ? <p className="nat-field__err" role="alert">Per continuare serve il consenso al trattamento dei dati</p> : null}

      <motion.button type="button" className="nat-btn nat-btn--big" onClick={vai} whileTap={{ scale: 0.97 }}>
        <span className="nat-btn__shine" aria-hidden="true" />
        <Gift size={20} aria-hidden="true" />
        <span className="nat-btn__txt">
          <b>Vai al pagamento</b>
          <small>{PREZZO}€ invece di {PREZZO_PIENO}€ · carta o PayPal</small>
        </span>
        <ArrowRight size={20} aria-hidden="true" />
      </motion.button>
      <p className="nat-form__safe">Nel passo dopo ti chiediamo solo il tuo codice fiscale: il regalo è intestato a te, i trattamenti a chi lo riceve.</p>
    </div>
  )
}
