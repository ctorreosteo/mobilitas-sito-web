import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { EASE } from '../home-sections/homeMotion'
import { SCALA_MAX_PULSANTI, haRisposta, numeriScala, risposteValide } from './quizApi'

// Le domande di un quiz del gestionale, una per schermata, con la barra che dice a che punto sei (guida «Richieste
// API · 4. Quiz», passi 3 e 4). Ogni tipo di domanda ha il suo campo; le risposte restano qui, con chiave l'id della
// domanda, e alla fine vanno a onFine: questo componente non le manda e non le salva da nessuna parte.
//
// domande: solo quelle mostrabili (quizApi.domandeMostrabili), già in ordine.
// daSole: { idDomanda: [idOpzione…] }, le opzioni di una scelta multipla che non stanno insieme alle altre
//   («Nessuno di questi»): sceglierne una toglie le altre, e viceversa. Il gestionale non lo dice, lo dice la pagina.
// onAvanti(domanda, valore): chiamata prima di passare alla domanda dopo. Se risponde true il quiz resta dov'è:
//   se ne occupa la pagina (la domanda che ferma il quiz, vedi quizApi.js).
// Scelta singola, Sì/No e scala a pulsanti passano da sole alla domanda dopo: un tocco per risposta.

// Pausa dopo il tocco, per far vedere la scelta prima di cambiare domanda
const PAUSA_SCELTA = 280

const LIMITE_TESTO_BREVE = 200
const LIMITE_TESTO_LUNGO = 2000

// ——— I campi, uno per tipo ———

function Opzioni({ domanda, valore, onScegli }) {
  return (
    <div className="mx-qz-opzioni" role="group" aria-labelledby={`mx-qz-domanda-${domanda.id}`}>
      {domanda.opzioni.map((o) => {
        const scelta = valore === o.id
        return (
          <button key={o.id} type="button" className={`mx-qz-opzione ${scelta ? 'is-scelta' : ''}`} aria-pressed={scelta} onClick={() => onScegli(o.id)}>
            <span className="mx-qz-opzione__segno mx-qz-opzione__segno--tondo" aria-hidden="true">
              {scelta && <Check size={14} strokeWidth={3.2} />}
            </span>
            <span className="mx-qz-opzione__testo">{o.testo}</span>
          </button>
        )
      })}
    </div>
  )
}

function OpzioniMultiple({ domanda, valore, onCambia, daSole = [] }) {
  const scelte = Array.isArray(valore) ? valore : []
  const cambia = (id) => {
    let dopo
    if (scelte.includes(id)) dopo = scelte.filter((s) => s !== id)
    // Un'opzione «da sola» toglie le altre; un'altra opzione toglie quelle «da sole»
    else if (daSole.includes(id)) dopo = [id]
    else dopo = [...scelte.filter((s) => !daSole.includes(s)), id]
    // L'elenco resta nell'ordine delle opzioni, qualunque sia l'ordine dei tocchi
    const nuove = domanda.opzioni.map((o) => o.id).filter((oid) => dopo.includes(oid))
    onCambia(nuove.length > 0 ? nuove : undefined)
  }
  return (
    <div className="mx-qz-opzioni" role="group" aria-labelledby={`mx-qz-domanda-${domanda.id}`}>
      {domanda.opzioni.map((o) => {
        const scelta = scelte.includes(o.id)
        return (
          <button key={o.id} type="button" className={`mx-qz-opzione ${scelta ? 'is-scelta' : ''}`} aria-pressed={scelta} onClick={() => cambia(o.id)}>
            <span className="mx-qz-opzione__segno" aria-hidden="true">
              {scelta && <Check size={14} strokeWidth={3.2} />}
            </span>
            <span className="mx-qz-opzione__testo">{o.testo}</span>
          </button>
        )
      })}
    </div>
  )
}

function SiNo({ domanda, valore, onScegli }) {
  return (
    <div className="mx-qz-sino" role="group" aria-labelledby={`mx-qz-domanda-${domanda.id}`}>
      {[
        [true, 'Sì'],
        [false, 'No'],
      ].map(([v, testo]) => (
        <button key={testo} type="button" className={`mx-qz-opzione mx-qz-opzione--grande ${valore === v ? 'is-scelta' : ''}`} aria-pressed={valore === v} onClick={() => onScegli(v)}>
          {testo}
        </button>
      ))}
    </div>
  )
}

// Le etichette dei due estremi possono essere null: in quel caso non si scrive niente (guida, passo 3)
const EtichetteScala = ({ scala }) =>
  scala.etichettaMin || scala.etichettaMax ? (
    <div className="mx-qz-scala__etichette" aria-hidden="true">
      <span>{scala.etichettaMin}</span>
      <span>{scala.etichettaMax}</span>
    </div>
  ) : null

const descrizioneScala = ({ min, max, etichettaMin, etichettaMax }) =>
  `Da ${min}${etichettaMin ? ` (${etichettaMin})` : ''} a ${max}${etichettaMax ? ` (${etichettaMax})` : ''}`

function Scala({ domanda, valore, onScegli }) {
  const { scala } = domanda
  return (
    <div className="mx-qz-scala">
      <p className="mx-qz-solo-lettori" id={`mx-qz-aiuto-${domanda.id}`}>
        {descrizioneScala(scala)}
      </p>
      <div className="mx-qz-scala__numeri" role="group" aria-labelledby={`mx-qz-domanda-${domanda.id}`} aria-describedby={`mx-qz-aiuto-${domanda.id}`}>
        {numeriScala(scala).map((n) => (
          <button key={n} type="button" className={`mx-qz-numero ${valore === n ? 'is-scelta' : ''}`} aria-pressed={valore === n} onClick={() => onScegli(n)}>
            {n}
          </button>
        ))}
      </div>
      <EtichetteScala scala={scala} />
    </div>
  )
}

// Scala lunga (più di SCALA_MAX_PULSANTI valori): un cursore. Finché non lo si tocca non c'è risposta.
function ScalaCursore({ domanda, valore, onCambia }) {
  const { scala } = domanda
  const meta = Math.round((scala.min + scala.max) / 2)
  const prendi = (e) => onCambia(e.currentTarget.valueAsNumber)
  return (
    <div className="mx-qz-scala">
      <p className="mx-qz-scala__valore" aria-hidden="true">
        {valore ?? '–'}
      </p>
      <input
        type="range"
        className="mx-qz-cursore"
        min={scala.min}
        max={scala.max}
        step={1}
        value={valore ?? meta}
        onChange={prendi}
        onPointerUp={prendi}
        onKeyUp={prendi}
        aria-labelledby={`mx-qz-domanda-${domanda.id}`}
        aria-valuetext={valore == null ? 'Nessuna risposta' : String(valore)}
      />
      <EtichetteScala scala={scala} />
    </div>
  )
}

function Testo({ domanda, valore, onCambia }) {
  const lungo = domanda.tipo === 'TESTO_LUNGO'
  const comuni = {
    className: 'mx-qz-campo',
    value: valore ?? '',
    onChange: (e) => onCambia(e.target.value === '' ? undefined : e.target.value),
    'aria-labelledby': `mx-qz-domanda-${domanda.id}`,
    placeholder: 'Scrivi qui',
  }
  return lungo ? <textarea {...comuni} rows={4} maxLength={LIMITE_TESTO_LUNGO} /> : <input {...comuni} type="text" maxLength={LIMITE_TESTO_BREVE} autoComplete="off" />
}

// Campo di testo con la tastiera dei numeri: accetta virgola o punto, la risposta è un numero
function Numero({ domanda, valore, onCambia }) {
  const [testo, setTesto] = useState(valore == null ? '' : String(valore).replace('.', ','))
  const cambia = (e) => {
    const pulito = e.target.value.replace(/[^\d.,-]/g, '')
    setTesto(pulito)
    const n = pulito === '' ? NaN : Number(pulito.replace(',', '.'))
    onCambia(Number.isFinite(n) ? n : undefined)
  }
  return (
    <input
      className="mx-qz-campo mx-qz-campo--numero"
      type="text"
      inputMode="decimal"
      value={testo}
      onChange={cambia}
      maxLength={12}
      autoComplete="off"
      aria-labelledby={`mx-qz-domanda-${domanda.id}`}
      placeholder="0"
    />
  )
}

function Data({ domanda, valore, onCambia }) {
  return (
    <input
      className="mx-qz-campo mx-qz-campo--data"
      type="date"
      value={valore ?? ''}
      onChange={(e) => onCambia(e.target.value || undefined)}
      aria-labelledby={`mx-qz-domanda-${domanda.id}`}
    />
  )
}

const aPulsanti = (d) => d.tipo === 'SCALA' && d.scala.max - d.scala.min < SCALA_MAX_PULSANTI
// Un tocco e si passa alla domanda dopo
const passaDaSola = (d) => d.tipo === 'SCELTA_SINGOLA' || d.tipo === 'SI_NO' || aPulsanti(d)

const AIUTO = {
  SCELTA_MULTIPLA: 'Puoi sceglierne più di una.',
}

// ——— Il quiz ———

export default function QuizDomande({ domande, onFine, onAvanti, daSole = {}, etichettaFine = 'Concludi' }) {
  const [indice, setIndice] = useState(0)
  const [risposte, setRisposte] = useState({})
  // 1 avanti, -1 indietro: da che parte entra la domanda
  const [verso, setVerso] = useState(1)
  const titoloRef = useRef(null)
  const moduloRef = useRef(null)
  const attesa = useRef(null)
  // La domanda sullo schermo: quella che sta uscendo resta toccabile per un attimo, e i suoi tocchi non contano
  const indiceVivo = useRef(0)

  const totale = domande.length
  const domanda = domande[indice]
  const valore = risposte[domanda.id]
  const risposto = haRisposta(domanda, valore)
  const ultima = indice === totale - 1

  const fermaAttesa = () => {
    if (attesa.current) clearTimeout(attesa.current)
    attesa.current = null
  }
  useEffect(() => fermaAttesa, [])

  // A ogni domanda il fuoco va sul suo testo: chi usa un lettore di schermo o la tastiera sente la domanda nuova
  useEffect(() => {
    indiceVivo.current = indice
    titoloRef.current?.focus({ preventScroll: true })
  }, [indice])

  // Dopo una domanda più alta dello schermo (tante opzioni) si è scesi per rispondere: la domanda nuova deve
  // vedersi dall'inizio. Solo se il suo inizio è finito sotto l'intestazione del sito o sopra lo schermo.
  // «instant»: il sito ha scroll-behavior: smooth su html (pages/sito-web/Links.css)
  const tornaInCima = () => {
    const el = moduloRef.current
    if (el && el.getBoundingClientRect().top < 100) el.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  const metti = (attuali, v) => {
    const nuove = { ...attuali }
    if (v === undefined) delete nuove[domanda.id]
    else nuove[domanda.id] = v
    return nuove
  }

  const vaiAvanti = (attuali) => {
    fermaAttesa()
    if (indiceVivo.current !== indice) return
    if (onAvanti?.(domanda, attuali[domanda.id])) return
    if (ultima) {
      onFine(risposteValide(domande, attuali))
      return
    }
    setVerso(1)
    setIndice((i) => i + 1)
  }

  const vaiIndietro = () => {
    fermaAttesa()
    if (indice === 0 || indiceVivo.current !== indice) return
    setVerso(-1)
    setIndice((i) => i - 1)
  }

  const cambia = (v) => {
    if (indiceVivo.current === indice) setRisposte((attuali) => metti(attuali, v))
  }

  // Scelta con un tocco: si vede la scelta, poi arriva la domanda dopo
  const scegli = (v) => {
    if (indiceVivo.current !== indice) return
    const nuove = metti(risposte, v)
    setRisposte(nuove)
    fermaAttesa()
    attesa.current = setTimeout(() => vaiAvanti(nuove), PAUSA_SCELTA)
  }

  // Solo per le domande non obbligatorie: va avanti senza risposta
  const salta = () => {
    if (indiceVivo.current !== indice) return
    const nuove = metti(risposte, undefined)
    setRisposte(nuove)
    vaiAvanti(nuove)
  }

  const invia = (e) => {
    e.preventDefault()
    if (risposto) vaiAvanti(risposte)
  }

  const campo = (() => {
    switch (domanda.tipo) {
      case 'SCELTA_SINGOLA':
        return <Opzioni domanda={domanda} valore={valore} onScegli={scegli} />
      case 'SCELTA_MULTIPLA':
        return <OpzioniMultiple domanda={domanda} valore={valore} onCambia={cambia} daSole={daSole[domanda.id]} />
      case 'SI_NO':
        return <SiNo domanda={domanda} valore={valore} onScegli={scegli} />
      case 'SCALA':
        return aPulsanti(domanda) ? <Scala domanda={domanda} valore={valore} onScegli={scegli} /> : <ScalaCursore domanda={domanda} valore={valore} onCambia={cambia} />
      case 'NUMERO':
        return <Numero domanda={domanda} valore={valore} onCambia={cambia} />
      case 'DATA':
        return <Data domanda={domanda} valore={valore} onCambia={cambia} />
      default:
        return <Testo domanda={domanda} valore={valore} onCambia={cambia} />
    }
  })()

  const aiuto = AIUTO[domanda.tipo]
  // Nelle domande a un tocco il bottone Avanti serve solo quando si torna indietro su una risposta già data
  const mostraAvanti = !passaDaSola(domanda) || risposto

  return (
    <form className="mx-qz-domande" ref={moduloRef} onSubmit={invia} noValidate>
      <div className="mx-qz-avanzamento">
        <p className="mx-qz-avanzamento__testo">
          Domanda <b>{indice + 1}</b> di {totale}
        </p>
        <div className="mx-qz-avanzamento__barra" role="progressbar" aria-label="Avanzamento del quiz" aria-valuemin={0} aria-valuemax={totale} aria-valuenow={indice + 1}>
          <motion.span initial={false} animate={{ scaleX: (indice + 1) / totale }} transition={{ duration: 0.5, ease: EASE }} />
        </div>
      </div>

      <div className="mx-qz-domande__corpo">
        <AnimatePresence mode="wait" initial={false} custom={verso} onExitComplete={tornaInCima}>
          <motion.div
            key={domanda.id}
            className="mx-qz-domanda"
            custom={verso}
            variants={{
              entra: (v) => ({ opacity: 0, x: 28 * v }),
              ferma: { opacity: 1, x: 0 },
              esce: (v) => ({ opacity: 0, x: -28 * v }),
            }}
            initial="entra"
            animate="ferma"
            exit="esce"
            transition={{ duration: 0.26, ease: EASE }}
          >
            <h2 className="mx-h mx-qz-domanda__testo" id={`mx-qz-domanda-${domanda.id}`} ref={titoloRef} tabIndex={-1}>
              {domanda.testo}
            </h2>
            {(aiuto || !domanda.obbligatoria) && (
              <p className="mx-qz-domanda__aiuto">{[aiuto, !domanda.obbligatoria && 'Se preferisci, puoi saltarla.'].filter(Boolean).join(' ')}</p>
            )}
            {campo}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mx-qz-domande__azioni">
        <button type="button" className="mx-qz-indietro" onClick={vaiIndietro} disabled={indice === 0}>
          <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
          <span className="mx-qz-indietro__testo">Indietro</span>
        </button>
        <div className="mx-qz-domande__avanti">
          {/* Facoltativa senza risposta: solo «Salta» (un Avanti spento accanto non direbbe niente) */}
          {!domanda.obbligatoria && !risposto ? (
            <button type="button" className="mx-qz-salta" onClick={salta}>
              Salta
            </button>
          ) : mostraAvanti ? (
            <button type="submit" className="mx-qz-avanti" disabled={!risposto}>
              {ultima ? etichettaFine : 'Avanti'}
              <ArrowRight size={18} strokeWidth={2.6} aria-hidden="true" />
            </button>
          ) : (
            domanda.obbligatoria && <p className="mx-qz-suggerimento">Tocca la tua risposta per continuare</p>
          )}
        </div>
      </div>
    </form>
  )
}
