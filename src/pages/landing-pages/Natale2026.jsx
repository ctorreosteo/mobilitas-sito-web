import { Fragment, useEffect, useRef, useState } from 'react'
import { MotionConfig, motion, useScroll, useTransform } from 'framer-motion'
import {
  Armchair,
  ArrowDown,
  Baby,
  Check,
  Footprints,
  Gift,
  Mail,
  MessageCircle,
  PersonStanding,
  Plus,
  Snowflake,
  Star,
} from 'lucide-react'
import WhatsAppIcon from '../../components/whatsapp/WhatsAppIcon'
import VslPlayer from '../../components/condition-landing/VslPlayer'
import { prefetchHeroVideo, useHeroVideo } from '../../components/condition-landing/heroVideo'
import { due, useMancano, useSeoOfferta } from '../../components/black-friday/offerta'
import { RECENSIONI_TOTALI } from '../../data/studi'
import useRecensioniTotali from '../../hooks/useRecensioniTotali'
import Neve from '../../components/natale-2026/Neve'
import Lettera from '../../components/natale-2026/Lettera'
import Avvento from '../../components/natale-2026/Avvento'
import DaSapere from '../../components/natale-2026/DaSapere'
import Viaggio from '../../components/natale-2026/Viaggio'
import Sigillo from '../../components/natale-2026/Sigillo'
import RegaloForm, { Pacco } from '../../components/natale-2026/RegaloForm'
import { Agrifoglio, Albero, BabboSbircia, Cielo, Fiocco, Ghirlanda, Pallina, ScieStelline, Slitta, Torino } from '../../components/natale-2026/Decori'
import { caricaFontNatale, scoppioStelline } from '../../components/natale-2026/effetti'
import {
  EMAIL_STUDIO,
  ETA_MINIMA,
  OG_IMAGE,
  PATH,
  PRENOTAZIONI_DAL,
  PREZZO,
  PREZZO_PIENO,
  SCADENZA,
  SCADENZA_LETTERA_TESTO,
  SCADENZA_TESTO,
  TRATTAMENTI,
  VALIDITA_TESTO,
  VSL,
  mailLettera,
  waLink,
} from '../../components/natale-2026/offerta'
import '../../components/condition-landing/vsl-player.css'
import '../../styles/pages/natale-2026.css'

// Landing /natale-2026: il regalo di Natale per un genitore o un nonno. Ci arrivano i nostri pazienti (email, SMS,
// ads Meta sulla lista pazienti, chiamate della segreteria): chi compra è già paziente, chi riceve non è mai stato da
// noi e ha almeno 75 anni. 4 trattamenti a 199€ invece di 360€, anche divisi tra due persone, con una lettera di
// auguri via email. Offerta, date e testi ripetuti: components/natale-2026/offerta.js.
//
// Testi dallo studio «Natale 75+ — Studio dei due target e benefici polarizzanti» (08/12/2026): la pagina parla a
// chi regala (preoccupazione, fiducia già costruita, semplicità); la lettera parla a chi riceve. Parole da evitare:
// anziano, terza età, fragile, acciacchi, «rimettere a posto», «sbloccare», «guarire», «garantito», «cadute» come
// promessa. Mai «raddrizza la schiena» né «previene le cadute»: i benefici sono obiettivi, con «può aiutare».
// Mai nomi di farmaci (docs/landing.md).
//
// Aspetto: un biglietto d'auguri. Notte blu e carta calda che si alternano; Montserrat per i testi, un corsivo con
// le grazie (Fraunces) per la seconda riga dei titoli e una grafia a mano (Caveat) per lettera, polaroid e note.
// Animazioni: neve su tutta la pagina (Neve, spegnibile), ghirlanda di lucine, cielo con luna e stelle cadenti, la
// slitta con le renne, Torino innevata con la Mole, palline che dondolano, polaroid appese, calendario dell'avvento,
// corona con le lucine, busta che si apre, pacco regalo che si scarta, conto alla rovescia, albero con le luci,
// stelline dietro al mouse e Babbo Natale che sbircia dall'angolo. Tutto fermo con «riduci movimento».

const heroVideo = prefetchHeroVideo(VSL)
const EASE = [0.16, 1, 0.3, 1]

const SEO = {
  path: PATH,
  title: 'Natale 2026 · Il regalo per chi si è preso cura di te | Mobilitas',
  description: `${TRATTAMENTI} trattamenti osteopatici da regalare a un genitore, a un nonno o a una persona cara, con una lettera di auguri a suo nome. ${PREZZO}€ invece di ${PREZZO_PIENO}€, anche per due persone.`,
  ogImage: OG_IMAGE,
  ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
}

const entra = (delay = 0) => ({
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.85, ease: EASE, delay },
})

const vaiAlRegalo = () => document.getElementById('regalo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

// Titolo con le lettere che scendono come fiocchi
function TitoloNeve({ testo, className = '', delay = 0 }) {
  return (
    <span className={`nat-snowtext ${className}`} aria-label={testo}>
      {testo.split(' ').map((parola, w) => (
        <Fragment key={w}>
          {w > 0 ? ' ' : null}
          <span className="nat-snowtext__w" aria-hidden="true">
            {parola.split('').map((c, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: -30, rotate: -12, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, rotate: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.9, ease: EASE, delay: delay + (w * 4 + i) * 0.025 }}
              >
                {c}
              </motion.span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  )
}

// Occhiello con le stelline ai lati
function Kicker({ children, light = false, centro = false }) {
  return (
    <motion.p className={`nat-kicker ${light ? 'is-light' : ''} ${centro ? 'is-center' : ''}`} {...entra()}>
      <Star size={10} fill="currentColor" aria-hidden="true" />
      {children}
      {centro ? <Star size={10} fill="currentColor" aria-hidden="true" /> : null}
    </motion.p>
  )
}

// Titolo di sezione: prima riga dritta, seconda in corsivo
function Titolo({ a, b, light = false, centro = false }) {
  return (
    <motion.h2 className={`nat-h2 ${light ? 'is-light' : ''} ${centro ? 'is-center' : ''}`} {...entra(0.05)}>
      {a}
      <br />
      <em>{b}</em>
    </motion.h2>
  )
}

function Cta({ testo = 'Prepara il regalo', piccolo }) {
  return (
    <button
      type="button"
      className="nat-btn"
      onClick={(e) => {
        scoppioStelline(e)
        vaiAlRegalo()
      }}
    >
      <span className="nat-btn__shine" aria-hidden="true" />
      <span className="nat-btn__ico" aria-hidden="true"><Gift size={20} /></span>
      <span className="nat-btn__txt">
        <b>{testo}</b>
        <small>{piccolo ?? <>{TRATTAMENTI} trattamenti · <b>{PREZZO}€</b> <s>{PREZZO_PIENO}€</s></>}</small>
      </span>
      <ArrowDown size={18} aria-hidden="true" className="nat-btn__arrow" />
    </button>
  )
}

// Conto alla rovescia a cartellini che girano
function Cifra({ v, etichetta }) {
  return (
    <span className="nat-count__cell">
      <span className="nat-count__card">
        <motion.b key={v} initial={{ rotateX: -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.45, ease: EASE }}>
          {due(v)}
        </motion.b>
        <span className="nat-count__cap" aria-hidden="true" />
      </span>
      <small>{etichetta}</small>
    </span>
  )
}

function Countdown() {
  const m = useMancano(SCADENZA)
  if (!m) return <p className="nat-count is-over">Il regalo di Natale di quest’anno non è più disponibile: grazie a tutte le famiglie che l’hanno scelto.</p>
  return (
    <div className="nat-count" role="timer" aria-label={`Si può regalare fino a ${SCADENZA_TESTO}`}>
      <p className="nat-count__label"><Snowflake size={14} aria-hidden="true" /> Si può regalare fino a {SCADENZA_TESTO}</p>
      <div className="nat-count__row">
        <Cifra v={m.giorni} etichetta="giorni" />
        <Cifra v={m.ore} etichetta="ore" />
        <Cifra v={m.min} etichetta="minuti" />
        <Cifra v={m.sec} etichetta="secondi" />
      </div>
    </div>
  )
}

// Su computer il video sta a destra del titolo; su telefono subito sotto il titolo, come nelle altre landing con la VSL
const MQ_COMPUTER = '(min-width: 1024px)'

function useComputer() {
  const [computer, setComputer] = useState(() => typeof window !== 'undefined' && Boolean(window.matchMedia?.(MQ_COMPUTER).matches))
  useEffect(() => {
    const mq = window.matchMedia?.(MQ_COMPUTER)
    if (!mq) return undefined
    const cambia = () => setComputer(mq.matches)
    mq.addEventListener('change', cambia)
    return () => mq.removeEventListener('change', cambia)
  }, [])
  return computer
}

// La VSL (16:9, con i cartelli a destra) si vede intera, incartata come un regalo: neve sul bordo, fiocco,
// agrifoglio e cartellino. L'invito all'audio è la pillola delle altre VSL, in alto a sinistra. Senza video resta l'albero (4:5).
function MediaApertura({ video, loading }) {
  return (
    <div className={`nat-hero__media ${video || loading ? 'is-video' : ''}`}>
      <span className="nat-hero__glow" aria-hidden="true" />
      <span className="nat-hero__bow" aria-hidden="true"><i /><i /><b /></span>
      {video ? <Agrifoglio className="nat-hero__holly" size={64} /> : null}
      <div className="nat-hero__frame">
        {video ? (
          <>
            <VslPlayer video={video} title="Il regalo di Natale di Mobilitas" />
            <span className="nat-hero__snowcap" aria-hidden="true" />
          </>
        ) : loading ? (
          <div className="nat-hero__placeholder is-loading" />
        ) : (
          <div className={`nat-hero__placeholder ${loading ? 'is-loading' : ''}`}>
            <Cielo stelle={22} />
            <Albero className="nat-hero__tree" />
            <span className="nat-hero__frost" aria-hidden="true" />
          </div>
        )}
      </div>
      <span className="nat-hero__tag" aria-hidden="true">
        <i />
        <small>Per te, da</small>
        <b>Mobilitas</b>
      </span>
    </div>
  )
}

const POLAROID = [
  { t: 'Un po’ più curvo dell’anno scorso', s: 'nella foto di famiglia, tutti stretti vicini', r: -5, I: PersonStanding, tono: 'is-warm' },
  { t: 'Il passo più corto', s: 'e la mano che cerca il mobile per appoggiarsi', r: 4, I: Footprints, tono: 'is-red' },
  { t: 'La fatica ad alzarsi', s: 'da tavola o dalla sua poltrona preferita', r: -3, I: Armchair, tono: 'is-green' },
  { t: 'Non si china più verso i nipoti', s: 'e li abbraccia restando seduto', r: 5, I: Baby, tono: 'is-blue' },
]

const INCLUSO = [
  { I: Gift, t: `${TRATTAMENTI} trattamenti osteopatici da un’ora`, s: 'per una persona sola, oppure da dividere tra due persone care' },
  { I: Mail, t: 'La lettera di auguri a suo nome', s: 'da stampare e mettere sotto l’albero, accanto agli altri regali' },
  { I: MessageCircle, t: 'Prenota chi scegli tu', s: `può farlo lui stesso oppure tu a suo nome, e prima di ${PRENOTAZIONI_DAL} non lo contattiamo` },
  { I: Snowflake, t: `Da usare entro il ${VALIDITA_TESTO}`, s: 'con tutta la calma, nei momenti che gli sono più comodi' },
]

const FAQ = [
  {
    q: 'E se poi non ci va?',
    a: `Non deve organizzarsi da solo, e scegli tu chi prenota. Se prenota lui, da ${PRENOTAZIONI_DAL} lo contattiamo noi, su WhatsApp o con una telefonata, e fissiamo insieme il primo appuntamento quando gli è comodo. Se preferisci occupartene tu, contattiamo te. Prima di quella data non sveliamo niente: la sorpresa resta tua. Ha tempo fino al ${VALIDITA_TESTO}.`,
  },
  {
    q: 'Ha l’artrosi, l’osteoporosi, una protesi o un altro problema di salute: va bene lo stesso?',
    a: 'Sì, nella maggior parte dei casi. Il primo trattamento comincia ascoltando con calma la sua storia, i problemi di salute che ha e le cure che segue, e le tecniche si scelgono di conseguenza, dolci e senza manovre brusche. Il trattamento si affianca alle cure del medico, non le sostituisce e non cambia nulla delle terapie in corso.',
  },
  {
    q: 'Posso pagare in studio o con bonifico?',
    a: 'Sì, scrivici su WhatsApp o passa in segreteria e prepariamo noi il regalo insieme a te. Online, invece, puoi pagare con carta o PayPal.',
  },
]

function Faq() {
  const [aperta, setAperta] = useState(0)
  return (
    <ul className="nat-faq">
      {FAQ.map((f, i) => {
        const on = aperta === i
        return (
          <motion.li key={f.q} className={`nat-faq__item ${on ? 'is-open' : ''}`} {...entra(i * 0.04)}>
            <button type="button" className="nat-faq__q" aria-expanded={on} aria-controls={`nat-faq-${i}`} onClick={() => setAperta(on ? null : i)}>
              <span className="nat-faq__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="nat-faq__t">{f.q}</span>
              <span className="nat-faq__plus" aria-hidden="true"><Plus size={18} /></span>
            </button>
            <div className="nat-faq__a" id={`nat-faq-${i}`} role="region">
              <div><p>{f.a}</p></div>
            </div>
          </motion.li>
        )
      })}
    </ul>
  )
}

export default function Natale2026() {
  useSeoOfferta(SEO)
  const [neve, setNeve] = useState(true)
  const [regaloInVista, setRegaloInVista] = useState(false)
  const [dock, setDock] = useState(false)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const cittaY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const cieloY = useTransform(scrollYProgress, [0, 1], ['0%', '35%'])

  // Barra in basso su telefono: dopo l'apertura, nascosta quando il regalo è sullo schermo
  useEffect(() => {
    const scorri = () => setDock(window.scrollY > window.innerHeight * 0.85)
    scorri()
    window.addEventListener('scroll', scorri, { passive: true })
    return () => window.removeEventListener('scroll', scorri)
  }, [])
  const dockOn = dock && !regaloInVista
  const recensioni = useRecensioniTotali()
  const { video: vsl, loading: vslInArrivo } = useHeroVideo(heroVideo)
  const computer = useComputer()
  // Su telefono la VSL va sotto il titolo; senza video l'albero resta in fondo all'apertura, come prima
  const vslSottoTitolo = !computer && Boolean(vsl || vslInArrivo)

  useEffect(caricaFontNatale, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="nat">
        <Neve attiva={neve} />
        <ScieStelline />

        {/* ——— Apertura: notte su Torino, ghirlanda, slitta, titolo e video ——— */}
        <header className="nat-hero" ref={heroRef}>
          <motion.div className="nat-hero__sky" style={{ y: cieloY }}>
            <Cielo />
          </motion.div>
          <span className="nat-hero__aurora" aria-hidden="true" />
          <Ghirlanda className="nat-hero__garland" />
          <Slitta />
          <Pallina colore="#e8434a" lunghezza={70} size={44} className="nat-hero__bb is-a" />
          <Pallina colore="#ffd27a" lunghezza={120} size={34} className="nat-hero__bb is-b" style={{ animationDelay: '-1.2s' }} />
          <Pallina colore="#1f8a5a" lunghezza={50} size={30} className="nat-hero__bb is-c" style={{ animationDelay: '-0.6s' }} />

          <div className={`nat-wrap nat-hero__grid ${vsl || vslInArrivo ? 'is-vsl' : ''}`}>
            <div className="nat-hero__copy">
              <motion.p className="nat-eyebrow" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
                <Fiocco size={15} /> Natale 2026 <i aria-hidden="true" /> Riservato ai nostri pazienti
              </motion.p>
              <h1 className="nat-hero__title">
                <TitoloNeve testo="Il regalo per chi" />
                <TitoloNeve testo="si è preso cura di te" delay={0.25} />
                <TitoloNeve testo="tutta la vita." className="is-gold" delay={0.55} />
              </h1>
              {vslSottoTitolo ? (
                <motion.div className="nat-hero__vsl" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}>
                  <MediaApertura video={vsl} loading={vslInArrivo} />
                </motion.div>
              ) : null}
              <motion.div className="nat-hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.9 }}>
                <p>Per tutti gli anni in cui ti ha tenuto per mano, questo Natale puoi essere tu a restituirgli un po’ di quell’amore, di quella cura e di quell’attenzione.</p>
                <p>
                  Regala a tua mamma, a tuo papà, ai tuoi nonni o a una persona cara, come uno zio o un amico, un percorso osteopatico pensato per il suo benessere, con una lettera
                  di auguri a suo nome.
                </p>
                <p>È un modo per aiutarlo a muoversi con più sicurezza e a godersi ancora a lungo il tempo con la sua famiglia.</p>
              </motion.div>

              <motion.div className="nat-hero__offer" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 1.05 }}>
                <span className="nat-ticket">
                  <span className="nat-ticket__hole" aria-hidden="true" />
                  <small>{TRATTAMENTI} trattamenti</small>
                  <span className="nat-ticket__price">
                    <b>{PREZZO}€</b>
                    <s>{PREZZO_PIENO}€</s>
                  </span>
                </span>
                <ul className="nat-hero__perks">
                  <li className="is-age"><Sigillo mini /> <span>Riservato a chi ha <b>{ETA_MINIMA} anni e più</b></span></li>
                  <li><Check size={15} strokeWidth={3} aria-hidden="true" /> lettera di auguri</li>
                  <li><Check size={15} strokeWidth={3} aria-hidden="true" /> da usare per tutto il 2027</li>
                </ul>
              </motion.div>

              <motion.div className="nat-hero__actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 1.2 }}>
                <Cta />
                <p className="nat-hero__proof">
                  <Star size={14} fill="currentColor" aria-hidden="true" />
                  {recensioni ? (
                    <>
                      <b>{recensioni.media.toLocaleString('it-IT', { maximumFractionDigits: 1 })}</b> su Google ·{' '}
                      {recensioni.totale.toLocaleString('it-IT', { useGrouping: 'always' })} recensioni
                    </>
                  ) : (
                    <>Oltre {RECENSIONI_TOTALI} recensioni su Google</>
                  )}
                </p>
              </motion.div>
            </div>

            {vslSottoTitolo ? null : (
              <motion.div initial={{ opacity: 0, y: 40, rotate: 3 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1.1, ease: EASE, delay: 0.4 }}>
                <MediaApertura video={vsl} loading={vslInArrivo} />
              </motion.div>
            )}
          </div>

          <motion.div className="nat-hero__city" style={{ y: cittaY }}>
            <Torino />
          </motion.div>
        </header>

        {/* ——— A Natale ci si ritrova: quello che noti, cosa desideri per lui, cosa può aiutarlo a fare (finestrelle) ——— */}
        <section className="nat-sec nat-sec--paper nat-notice">
          <div className="nat-wrap">
            <div className="nat-head is-center">
              <Kicker centro>Il pranzo di Natale</Kicker>
              <Titolo a="A Natale ci si ritrova tutti insieme" b="e ogni abbraccio vale di più." centro />
              <motion.p className="nat-body is-center" {...entra(0.1)}>
                Intorno alla tavola apparecchiata, tra la foto tutti insieme e i racconti che conosci a memoria, è lì, con gli occhi di
                chi gli vuole bene, che ti accorgi delle piccole fatiche che durante l’anno ti erano sfuggite. Ed è lì che capisci
                quanto desideri una cosa sola: vederlo sereno, accanto a voi, per tanti Natali ancora.
              </motion.p>
            </div>

            <div className="nat-polaroids">
              <svg className="nat-polaroids__string" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 6 Q 250 58 500 30 T 1000 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              {POLAROID.map((p, i) => (
                <motion.figure
                  key={p.t}
                  className={`nat-polaroid ${p.tono}`}
                  style={{ '--r': `${p.r}deg`, animationDelay: `${-i * 0.7}s` }}
                  initial={{ opacity: 0, y: -60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ type: 'spring', stiffness: 120, damping: 12, delay: i * 0.12 }}
                >
                  <span className="nat-polaroid__pin" aria-hidden="true" />
                  <span className="nat-polaroid__pic" aria-hidden="true">
                    <span className="nat-polaroid__light" />
                    <p.I size={66} strokeWidth={1.25} />
                    <span className="nat-polaroid__date">25 12</span>
                  </span>
                  <figcaption>
                    <b>{p.t}</b>
                    <small>{p.s}</small>
                  </figcaption>
                </motion.figure>
              ))}
            </div>

            <motion.div className="nat-quote" {...entra()}>
              <p className="nat-quote__big">
                Non chiedi niente di straordinario, <em>solo di averli accanto a te, sereni, ancora a lungo.</em>
              </p>
              <p className="nat-quote__end">
                <b>
                  Quest’anno sei tu a prenderti cura di lui, come lui ha fatto con te.
                  <svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true">
                    <motion.path
                      d="M2 9 C 60 2 120 12 180 6 S 270 4 298 8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, ease: EASE, delay: 0.4 }}
                    />
                  </svg>
                </b>
              </p>
            </motion.div>

            <motion.h3 className="nat-notice__sub" {...entra()}>
              <span>Apri le finestrelle</span>
              I piccoli gesti che il percorso osteopatico può aiutarlo a ritrovare
            </motion.h3>
            <Avvento />
            <p className="nat-small is-center">
              Ogni persona è diversa, per questo sono obiettivi del percorso che l’osteopata costruisce insieme a lui dopo il primo
              trattamento. Il trattamento si affianca alle cure del medico e non le sostituisce.
            </p>
          </div>
        </section>

        {/* ——— La lettera ——— */}
        <section className="nat-sec nat-sec--night nat-letter-sec">
          <span className="nat-letter-sec__lamp" aria-hidden="true" />
          <div className="nat-wrap nat-letter-sec__grid">
            <div>
              <Kicker light>Sotto l’albero</Kicker>
              <Titolo a="Una lettera" b="a suo nome." light />
              <motion.p className="nat-body is-light" {...entra(0.1)}>
                È il momento più bello del regalo, quello in cui apre la busta davanti a tutta la famiglia e capisce che hai pensato a
                lui. Parla di affetto e di tempo per sé, mai della sua età, e naturalmente puoi personalizzarla come preferisci.
              </motion.p>
              <motion.div className="nat-letter-sec__note" {...entra(0.15)}>
                <span className="nat-letter-sec__ico"><Mail size={20} aria-hidden="true" /></span>
                <p>
                  <b>Vuoi scriverla con parole tue?</b>
                  Mandaci il testo a <a className="nat-link" href={mailLettera()}>{EMAIL_STUDIO}</a> entro {SCADENZA_LETTERA_TESTO} e
                  la impaginiamo noi con cura, perché nessuno sa dirgli quanto gli vuoi bene meglio di te.
                </p>
              </motion.div>
            </div>
            <Lettera />
          </div>
        </section>

        {/* ——— Come funziona ——— */}
        <section className="nat-sec nat-sec--paper nat-steps">
          <div className="nat-wrap">
            <div className="nat-head is-center">
              <Kicker centro>Come funziona</Kicker>
              <Titolo a="A te bastano due minuti," b="al resto pensiamo noi, con cura." centro />
            </div>
            <Viaggio />
            <motion.div className="nat-trip__cta" {...entra(0.1)}>
              <Cta />
            </motion.div>
          </div>
        </section>

        {/* ——— Il regalo: pacco, conto alla rovescia e modulo ——— */}
        <motion.section
          id="regalo"
          className="nat-sec nat-sec--night nat-gift-sec"
          onViewportEnter={() => setRegaloInVista(true)}
          onViewportLeave={() => setRegaloInVista(false)}
          viewport={{ amount: 0.15 }}
        >
          <Ghirlanda archi={3} perArco={6} className="nat-gift-sec__garland" />
          <div className="nat-wrap">
            <div className="nat-head is-center">
              <Kicker light centro>Prepara il regalo</Kicker>
              <Titolo a={`${TRATTAMENTI} trattamenti, una lettera`} b="e tutto il tuo affetto." light centro />
            </div>
            <div className="nat-gift-sec__grid">
              <div className="nat-gift-sec__side">
                <div className="nat-gift-stage">
                  <span className="nat-gift-stage__rays" aria-hidden="true" />
                  <Pacco />
                </div>
                <ul className="nat-incl">
                  {INCLUSO.map((x) => {
                    const Icona = x.I
                    return (
                      <li key={x.t}>
                        <span className="nat-incl__ico"><Icona size={18} aria-hidden="true" /></span>
                        <span><b>{x.t}</b><small>{x.s}</small></span>
                      </li>
                    )
                  })}
                </ul>
                <figure className="nat-trustnote">
                  <Agrifoglio className="nat-trustnote__holly" size={58} />
                  <blockquote>Ci prenderemo cura di lui come faresti tu.</blockquote>
                  <figcaption>
                    Lo accogliamo con calma e ascoltiamo la sua storia e le cure che segue, perché si senta a casa. Poi scegliamo per
                    lui tecniche dolci, senza movimenti bruschi, rispettando i suoi tempi.
                  </figcaption>
                </figure>
              </div>
              <motion.div className="nat-gift-sec__form" {...entra(0.1)}>
                <span className="nat-formcard__ribbon" aria-hidden="true" />
                <span className="nat-formcard__bow" aria-hidden="true"><i /><i /><b /></span>
                <RegaloForm />
                <Countdown />
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* ——— Condizioni: chi può regalarlo e le date ——— */}
        <section className="nat-sec nat-sec--paper nat-terms">
          <div className="nat-wrap">
            <div className="nat-head is-center">
              <Kicker centro>Da sapere</Kicker>
              <Titolo a="Tutto quello che c’è da sapere," b="spiegato in modo semplice." centro />
            </div>
            <DaSapere />
          </div>
        </section>

        {/* ——— Domande ——— */}
        <section className="nat-sec nat-sec--night nat-faq-sec">
          <div className="nat-wrap nat-faq-sec__grid">
            <div className="nat-faq-sec__side">
              <Kicker light>Domande</Kicker>
              <Titolo a="Quello che ci chiedete" b="prima di regalarlo." light />
              <motion.div className="nat-wa-card" {...entra(0.1)}>
                <span className="nat-wa-card__top">
                  <span className="nat-wa-card__ico"><WhatsAppIcon size={24} /></span>
                  <span>
                    <b>Altri dubbi?</b>
                    <small>Scrivici su WhatsApp: ti risponde una persona del nostro studio.</small>
                  </span>
                </span>
                <a
                  className="nat-wa-card__btn"
                  href={waLink('Ciao, ho una domanda sul regalo di Natale di Mobilitas.')}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon size={18} /> Apri la chat su WhatsApp
                </a>
              </motion.div>
            </div>
            <Faq />
          </div>
        </section>

        {/* ——— Finale: albero e auguri ——— */}
        <section className="nat-sec nat-final">
          <Cielo stelle={40} />
          <div className="nat-wrap nat-final__in">
            <motion.div className="nat-final__tree" initial={{ opacity: 0, scale: 0.85, y: 30 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE }}>
              <span className="nat-final__halo" aria-hidden="true" />
              <Albero />
            </motion.div>
            <motion.p className="nat-final__hand" {...entra()}>Buone feste da tutti noi</motion.p>
            <Titolo a="Il regalo più bello" b="è il tempo insieme." light centro />
            <motion.p className="nat-body is-light is-center" {...entra(0.08)}>
              Il prossimo Natale vorresti ritrovarlo proprio così, seduto a tavola in mezzo alla sua famiglia, sereno, con la voglia
              di raccontare e di ridere insieme a voi. Questo regalo nasce per aiutarvi ad arrivarci.
            </motion.p>
            <motion.div {...entra(0.14)}>
              <Cta />
            </motion.div>
          </div>
          <div className="nat-final__city">
            <Torino />
          </div>
        </section>

        {/* Su telefono: il regalo sempre a portata di dito */}
        <div className={`nat-dock ${dockOn ? 'is-on' : ''}`}>
          <span className="nat-dock__price"><small>{TRATTAMENTI} trattamenti</small><b>{PREZZO}€</b> <s>{PREZZO_PIENO}€</s></span>
          <button type="button" className="nat-dock__btn" onClick={(e) => { scoppioStelline(e); vaiAlRegalo() }}>
            <Gift size={17} aria-hidden="true" /> Prepara il regalo
          </button>
        </div>

        <BabboSbircia onVai={vaiAlRegalo} nascosto={regaloInVista} />

        <button type="button" className={`nat-snowbtn ${neve ? 'is-on' : ''} ${dockOn ? 'is-dock' : ''}`} onClick={() => setNeve((n) => !n)} aria-pressed={neve}>
          <Snowflake size={16} aria-hidden="true" /> {neve ? 'Neve' : 'Neve spenta'}
        </button>
      </div>
    </MotionConfig>
  )
}
