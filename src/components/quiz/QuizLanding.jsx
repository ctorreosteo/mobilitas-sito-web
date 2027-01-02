import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Clock, ListChecks, LoaderCircle, Phone, RotateCcw, Sparkles, Star, Stethoscope } from 'lucide-react'
import PageShell from '../site/PageShell'
import BookingPopup from '../BookingPopup'
import { VisitaCtas } from '../landing/VisitaCtas'
import { Kicker, Reveal } from '../home-sections/HomeKit'
import { EASE } from '../home-sections/homeMotion'
import { useSeoOfferta } from '../black-friday/offerta'
import useRecensioniTotali from '../../hooks/useRecensioniTotali'
import { RECENSIONI_TOTALI } from '../../data/studi'
import QuizDomande from './QuizDomande'
import { arrestoApplicabile, leggiQuiz, opzioniCheFermano, testoRisposta } from './quizApi'
import './quiz-landing.css'

// Landing di un quiz del funnel «Quiz funnel ads»: una per livello di consapevolezza di un dolore, con dentro il quiz
// di quel livello letto dal gestionale. Qui stanno struttura, grafica e logica; i testi sono nel config della pagina
// (src/pages/landing-quiz/). Lettura del quiz e risposte: quizApi.js e QuizDomande.jsx, che seguono la guida interna
// «Richieste API · 4. Quiz».
//
// page = {
//   quiz        indirizzo del quiz nel gestionale (quello della finestra «Pubblica»)
//   contesto    pageContext del popup di prenotazione, per il contenuto di riserva e la schermata finale
//   seo         { path, title, description, ogImage, ogImageAlt } — pagina in noindex
//   durata      quanto ci si mette, come nelle inserzioni («un minuto»)
//   aperture    { base, <angolo>… }: { titolo, testo, avvio, citazione }. Una per angolo dell'inserzione, scelta
//               con ?angolo=<chiave> nel link; senza parametro (o con una chiave che non c'è) vale «base».
//               avvio è la domanda in cima alla scheda da cui parte il quiz
//   avvio       { testo }: il testo di quella scheda, uguale per tutti gli angoli
//   segnali     { titolo, items: [{ icon, titolo, testo, angolo }], chiusura }
//   fine        { titolo, testo: [] }: la schermata dopo l'ultima domanda
//   daSole      facoltativo, { idDomanda: [idOpzione…] }: le opzioni «Nessuno» di una scelta multipla, che non stanno
//               insieme alle altre
//   arresto     facoltativo: la domanda sui segnali d'allarme, che ferma il quiz (regola in quizApi.js)
//               { domanda, libere: [idOpzione…], urgenti: [idOpzione…], titolo, testo: [], urgenza: { titolo, testo },
//                 numeroUrgenze }
//               Chi segna un'opzione che non è tra le libere non va avanti: vede la schermata «parlane con il medico»,
//               senza bottoni di prenotazione. Con un'opzione tra le urgenti compare anche il riquadro dell'emergenza.
//               Se la domanda non è nel quiz arrivato, il quiz non si mostra (contenuto di riserva).
// }
//
// ——— Cosa manca, e dove andrà ———
// La strategia prevede, verso la fine del quiz, il modulo «Compila con i tuoi dati» (necessario per ricevere l'esito)
// e l'invio di dati e risposte al gestionale. Il gestionale non ha ancora la richiesta per riceverli e l'informativa
// la deve decidere la direzione (vedi quizApi.js): per ora dopo l'ultima domanda c'è una schermata finale provvisoria
// e le risposte non lasciano la pagina. Il modulo andrà tra «domande» e «fine», in suFine.

// Bottone che fa partire il quiz. inArrivo: le domande non sono ancora arrivate dal gestionale.
// durata: la riga piccola «Gratuito · un minuto»; senza, solo «Inizia il quiz» (nella scheda lo dicono già le etichette)
function Inizia({ onInizia, inArrivo = false, durata, className = '' }) {
  return (
    <button type="button" className={`mx-btn mx-btn--primary mx-qz-inizia ${className}`} onClick={onInizia} aria-busy={inArrivo}>
      <span>
        {durata && <small>Gratuito · {durata}</small>}
        {inArrivo ? 'Carico le domande…' : 'Inizia il quiz'}
      </span>
      <span className="mx-btn__icon" aria-hidden="true">
        {inArrivo ? <LoaderCircle size={20} strokeWidth={2.4} className="mx-qz-gira" /> : <ArrowRight size={20} strokeWidth={2.4} />}
      </span>
    </button>
  )
}

const NonDiagnosi = ({ className = '' }) => (
  <p className={`mx-qz-nota ${className}`}>Il quiz non è una diagnosi e non sostituisce il parere del medico.</p>
)

export default function QuizLanding({ page }) {
  useSeoOfferta(page.seo)
  const [parametri] = useSearchParams()
  const recensioni = useRecensioniTotali()

  // { esito: 'attesa' | 'ok' | 'non-trovato' | 'errore', quiz }
  const [lettura, setLettura] = useState({ esito: 'attesa' })
  const [tentativo, setTentativo] = useState(0)
  const [partito, setPartito] = useState(false)
  // Le risposte, quando il quiz è finito: { idDomanda: valore }. Restano qui, non vanno da nessuna parte
  const [risposte, setRisposte] = useState(null)
  // Le opzioni segnate alla domanda che ferma il quiz (page.arresto), finché si è sulla schermata «parlane con il medico»
  const [fermato, setFermato] = useState(null)
  const [prenotazione, setPrenotazione] = useState(null) // null | 'primaVisita' | 'consulto'
  const [barra, setBarra] = useState(false)
  const schedaRef = useRef(null)
  const fineRef = useRef(null)
  const arrestoRef = useRef(null)

  // Guida, passo 2: una chiamata sola all'apertura della pagina (più quelle di «Riprova»)
  useEffect(() => {
    let vivo = true
    leggiQuiz(page.quiz).then((r) => {
      if (vivo) setLettura(r)
    })
    return () => {
      vivo = false
    }
  }, [page.quiz, tentativo])

  const riprova = () => {
    setLettura({ esito: 'attesa' })
    setTentativo((t) => t + 1)
  }

  const { arresto } = page
  // La domanda che deve fermare il quiz non è tra quelle arrivate (nel gestionale è stata cancellata e rifatta, o
  // non ha più la risposta «Nessuno»): senza lo stop il quiz non si mostra, meglio il contenuto di riserva
  const arrestoSaltato = lettura.esito === 'ok' && Boolean(arresto) && !arrestoApplicabile(arresto, lettura.quiz.domande)
  const pronto = lettura.esito === 'ok' && !arrestoSaltato
  const nonDisponibile = lettura.esito === 'non-trovato' || lettura.esito === 'errore' || arrestoSaltato
  const domande = pronto ? lettura.quiz.domande : []
  // Chi tocca «Inizia» prima che arrivino le domande parte appena arrivano
  const fase = risposte ? 'fine' : fermato ? 'arresto' : partito && pronto ? 'domande' : 'apertura'

  useEffect(() => {
    if (arrestoSaltato) console.error(`Quiz «${page.quiz}»: la domanda ${arresto.domanda} (page.arresto) non è nel quiz o non ha una risposta libera. Il quiz non viene mostrato.`)
  }, [arrestoSaltato, arresto, page.quiz])

  // «Nessuno di questi» non sta insieme a un segnale d'allarme
  const daSole = arresto ? { ...page.daSole, [arresto.domanda]: arresto.libere } : page.daSole

  const angolo = parametri.get('angolo')
  const apertura = page.aperture[angolo] || page.aperture.base
  // I segnali dell'inserzione da cui si arriva vengono per primi
  const segnali = [...page.segnali.items].sort((a, b) => Number(b.angolo === angolo) - Number(a.angolo === angolo))

  // La scheda in cima allo schermo, se non si vede già bene (inizio sotto l'intestazione del sito, sopra lo schermo
  // o troppo in basso). Subito e senza animazione: uno scorrimento animato partirebbe prima che la pagina cambi
  // altezza (su telefono il testo dell'apertura sparisce quando il quiz parte) e arriverebbe nel posto sbagliato.
  // Va detto «instant»: il sito ha scroll-behavior: smooth su html (pages/sito-web/Links.css)
  const portaInCima = () => {
    const el = schedaRef.current
    if (!el) return
    const { top } = el.getBoundingClientRect()
    if (top < 90 || top > window.innerHeight * 0.4) el.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  const inizia = () => {
    setPartito(true)
    portaInCima()
  }

  // Dopo l'ultima domanda. Qui andranno il modulo dei dati e l'invio al gestionale (vedi in cima al file)
  const suFine = (date) => setRisposte(date)

  // Si riparte dalla prima domanda, con le risposte vuote
  const rifai = () => setRisposte(null)

  // Prima di ogni «Avanti»: se la risposta è un segnale d'allarme il quiz si ferma qui (true = non andare avanti).
  // Le domande restano montate sotto, nascoste: chi ha toccato per sbaglio torna alla sua domanda e la corregge
  const controllaArresto = (domanda, valore) => {
    const segnate = opzioniCheFermano(arresto, domanda, valore)
    if (segnate.length === 0) return false
    setFermato(segnate)
    return true
  }
  const tornaAllaDomanda = () => setFermato(null)
  const urgente = Boolean(fermato && arresto.urgenti?.some((id) => fermato.some((o) => o.id === id)))

  // A ogni cambio di fase la scheda torna in cima allo schermo: su telefono le domande restano sopra la piega.
  // Alla fine il fuoco va sul titolo della schermata finale (le domande lo spostano da sole, vedi QuizDomande)
  const faseVista = useRef(fase)
  useLayoutEffect(() => {
    if (faseVista.current === fase) return
    const prima = faseVista.current
    faseVista.current = fase
    portaInCima()
    if (fase === 'fine') fineRef.current?.focus({ preventScroll: true })
    if (fase === 'arresto') arrestoRef.current?.focus({ preventScroll: true })
    // Di ritorno dalla schermata «parlane con il medico»: il fuoco torna sul testo della domanda
    if (fase === 'domande' && prima === 'arresto') schedaRef.current?.querySelector('.mx-qz-domanda__testo')?.focus({ preventScroll: true })
  }, [fase])

  // Barra fissa su telefono: compare quando la scheda del quiz è uscita dallo schermo, solo prima di iniziare
  useEffect(() => {
    const el = schedaRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(([entry]) => setBarra(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const prenota = <VisitaCtas className="mx-qz-prenota" onVisita={() => setPrenotazione('primaVisita')} onConsulto={() => setPrenotazione('consulto')} />
  const mostraBarra = barra && fase === 'apertura' && !nonDisponibile && !prenotazione
  const ripresa = !nonDisponibile && fase === 'apertura'

  return (
    <PageShell className={`mx-qz mx-qz--${fase}`}>
      {/* ——— Apertura: il testo dell'inserzione e la scheda del quiz ——— */}
      <header className="mx-qz-hero">
        <div className="mx-qz-hero__alone" aria-hidden="true" />
        <div className="mx-wrap mx-qz-hero__grid">
          <div className="mx-qz-hero__testo">
            <motion.p className="mx-qz-hero__badge" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
              <Sparkles size={15} strokeWidth={2.4} aria-hidden="true" />
              Quiz gratuito
            </motion.p>
            <h1 className="mx-h mx-qz-hero__titolo">
              <motion.span initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}>
                {apertura.titolo.main}
              </motion.span>{' '}
              <motion.span className="mx-accent" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.14 }}>
                {apertura.titolo.accent}
              </motion.span>
            </h1>
            <motion.p className="mx-lead mx-qz-hero__sub" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.22 }}>
              {apertura.testo}
            </motion.p>
          </div>

          <motion.section
            className="mx-qz-scheda"
            ref={schedaRef}
            aria-label="Quiz"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.18 }}
          >
            {/* Contenuto di riserva: quiz non trovato (indirizzo sbagliato o bozza) o gestionale che non risponde.
                Guida, «Errori e casi particolari»: messaggio gentile, pulsante per prenotare e, se è un errore, «Riprova» */}
            {nonDisponibile && (
              <div className="mx-qz-riserva" role="status">
                <h2 className="mx-h mx-qz-scheda__titolo">In questo momento il quiz non è disponibile.</h2>
                {lettura.esito === 'errore' ? (
                  <>
                    <p className="mx-qz-scheda__testo">Non siamo riusciti a caricare le domande. Riprova tra un attimo: di solito basta.</p>
                    <button type="button" className="mx-qz-riprova" onClick={riprova}>
                      <RotateCcw size={17} strokeWidth={2.4} aria-hidden="true" />
                      Riprova
                    </button>
                  </>
                ) : (
                  <p className="mx-qz-scheda__testo">Ci scusiamo: lo stiamo sistemando.</p>
                )}
                <p className="mx-qz-scheda__testo">
                  Se in questi segnali ti riconosci, puoi <strong>parlarne con un nostro osteopata</strong>: ti richiamiamo noi.
                </p>
                {prenota}
              </div>
            )}

            {!nonDisponibile && fase === 'apertura' && (
              <div className="mx-qz-avvio">
                <h2 className="mx-h mx-qz-scheda__titolo">{apertura.avvio}</h2>
                <p className="mx-qz-scheda__testo">{page.avvio.testo}</p>
                <ul className="mx-qz-fatti">
                  <li>
                    <Clock size={17} strokeWidth={2.2} aria-hidden="true" />
                    Ci metti {page.durata}
                  </li>
                  {pronto && (
                    <li>
                      <ListChecks size={17} strokeWidth={2.2} aria-hidden="true" />
                      {domande.length === 1 ? '1 domanda' : `${domande.length} domande`}
                    </li>
                  )}
                  <li>
                    <Check size={17} strokeWidth={2.6} aria-hidden="true" />
                    Gratuito
                  </li>
                </ul>
                <Inizia onInizia={inizia} inArrivo={partito && !pronto} />
                <NonDiagnosi />
              </div>
            )}

            {(fase === 'domande' || fase === 'arresto') && (
              <div hidden={fase === 'arresto'}>
                <QuizDomande domande={domande} onFine={suFine} onAvanti={arresto ? controllaArresto : undefined} daSole={daSole} />
              </div>
            )}

            {/* Segnale d'allarme: il quiz si ferma, niente invito a prenotare. Prima il medico */}
            {fase === 'arresto' && (
              <div className="mx-qz-arresto">
                <span className="mx-qz-arresto__segno" aria-hidden="true">
                  <Stethoscope size={26} strokeWidth={2.2} />
                </span>
                <h2 className="mx-h mx-qz-scheda__titolo" ref={arrestoRef} tabIndex={-1}>
                  {arresto.titolo}
                </h2>
                <p className="mx-qz-arresto__etichetta">Hai segnato:</p>
                <ul className="mx-qz-arresto__segnate">
                  {fermato.map((o) => (
                    <li key={o.id}>{o.testo}</li>
                  ))}
                </ul>
                {urgente && (
                  <div className="mx-qz-urgenza">
                    <p className="mx-qz-urgenza__titolo">{arresto.urgenza.titolo}</p>
                    <p className="mx-qz-urgenza__testo">{arresto.urgenza.testo}</p>
                    <a className="mx-qz-urgenza__chiama" href={`tel:${arresto.numeroUrgenze}`}>
                      <Phone size={18} strokeWidth={2.4} aria-hidden="true" />
                      Chiama il {arresto.numeroUrgenze}
                    </a>
                  </div>
                )}
                {arresto.testo.map((t, i) => (
                  <p key={i} className="mx-qz-scheda__testo">
                    {t}
                  </p>
                ))}
                <button type="button" className="mx-qz-riprova mx-qz-arresto__torna" onClick={tornaAllaDomanda}>
                  <ArrowLeft size={17} strokeWidth={2.4} aria-hidden="true" />
                  Ho sbagliato risposta
                </button>
                <NonDiagnosi />
              </div>
            )}

            {/* Schermata finale provvisoria: vedi «Cosa manca» in cima al file */}
            {fase === 'fine' && (
              <div className="mx-qz-fine">
                <span className="mx-qz-fine__segno" aria-hidden="true">
                  <Check size={26} strokeWidth={3} />
                </span>
                <h2 className="mx-h mx-qz-scheda__titolo" ref={fineRef} tabIndex={-1}>
                  {page.fine.titolo}
                </h2>
                {page.fine.testo.map((t, i) => (
                  <p key={i} className="mx-qz-scheda__testo">
                    {t}
                  </p>
                ))}

                <details className="mx-qz-riepilogo">
                  <summary>
                    Rivedi le tue risposte
                    <ChevronDown size={18} strokeWidth={2.4} aria-hidden="true" />
                  </summary>
                  <dl>
                    {domande.map((d) => {
                      const testo = testoRisposta(d, risposte[d.id])
                      return (
                        <div key={d.id}>
                          <dt>{d.testo}</dt>
                          <dd className={testo ? '' : 'is-saltata'}>{testo || 'Saltata'}</dd>
                        </div>
                      )
                    })}
                  </dl>
                </details>

                {prenota}
                <NonDiagnosi />
                <button type="button" className="mx-qz-rifai" onClick={rifai}>
                  <RotateCcw size={15} strokeWidth={2.4} aria-hidden="true" />
                  Rifai il quiz
                </button>
              </div>
            )}
          </motion.section>
        </div>
      </header>

      {/* ——— Ti riconosci? I segnali delle inserzioni ——— */}
      <section className="mx-section mx-section--deep mx-qz-segnali">
        <div className="mx-wrap">
          <Kicker>Ti riconosci?</Kicker>
          <h2 className="mx-h mx-qz-segnali__titolo">
            {page.segnali.titolo.main}
            <br />
            <span className="mx-gradient">{page.segnali.titolo.accent}</span>
          </h2>
          <ol className="mx-qz-segnali__lista">
            {segnali.map((s, i) => (
              <Reveal as="li" key={s.titolo} className="mx-qz-segnale" delay={Math.min(i, 3) * 0.06} y={24}>
                <span className="mx-qz-segnale__icona" aria-hidden="true">
                  <s.icon size={24} strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="mx-h mx-h--sm">{s.titolo}</h3>
                  <p className="mx-body">{s.testo}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal as="figure" className="mx-qz-citazione">
            <blockquote>{apertura.citazione.testo}</blockquote>
            <figcaption>{apertura.citazione.firma}</figcaption>
          </Reveal>

          <Reveal className="mx-qz-chiusura">
            <p className="mx-lead">{page.segnali.chiusura}</p>
            {ripresa && <Inizia onInizia={inizia} inArrivo={partito && !pronto} durata={page.durata} />}
          </Reveal>
        </div>
      </section>

      {/* ——— Chi c'è dietro ——— */}
      <section className="mx-section mx-section--glow mx-qz-chi">
        <div className="mx-wrap mx-qz-chi__grid">
          <div>
            <Kicker>Chi siamo</Kicker>
            <h2 className="mx-h mx-h--md">Mobilitas è uno studio osteopatico di Torino.</h2>
            <p className="mx-body mx-qz-chi__testo">
              Due studi, a San Donato e in Crocetta, e un gruppo di osteopati che ogni giorno ascolta, visita e tratta con le mani.
            </p>
          </div>
          <ul className="mx-qz-chi__fatti">
            <li>
              <Star size={20} strokeWidth={2} aria-hidden="true" />
              {recensioni ? (
                <span>
                  <b>{recensioni.media.toLocaleString('it-IT', { maximumFractionDigits: 1 })}</b> su Google ·{' '}
                  {recensioni.totale.toLocaleString('it-IT', { useGrouping: 'always' })} recensioni
                </span>
              ) : (
                <span>
                  Oltre <b>{RECENSIONI_TOTALI}</b> recensioni su Google
                </span>
              )}
            </li>
            <li>
              <Check size={20} strokeWidth={2.4} aria-hidden="true" />
              <span>
                <b>2 studi</b> a Torino: Via Peyron 54 e Via Lamarmora 35
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Barra fissa su telefono (nascosta da 1024px): il quiz sempre a portata di pollice */}
      <AnimatePresence>
        {mostraBarra && (
          <motion.div
            className="mx-qz-barra"
            initial={{ y: 110, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 110, opacity: 0, transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <button type="button" className="mx-qz-barra__btn" onClick={inizia}>
              <span>
                <small>Gratuito · {page.durata}</small>
                Inizia il quiz
              </span>
              <ArrowRight size={20} strokeWidth={2.6} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        <BookingPopup isOpen={Boolean(prenotazione)} onClose={() => setPrenotazione(null)} pageContext={page.contesto} ctaType={prenotazione || 'primaVisita'} />
      </AnimatePresence>
    </PageShell>
  )
}
