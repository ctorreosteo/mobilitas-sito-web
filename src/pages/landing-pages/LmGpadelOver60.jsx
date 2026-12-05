import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  CalendarClock,
  CalendarDays,
  CalendarX,
  Check,
  CreditCard,
  MapPin,
  MessageCircle,
  Plus,
  Ticket,
  Trophy,
  UserRound,
  Zap,
} from 'lucide-react'
import PageShell from '../../components/site/PageShell'
import { useSeoOfferta, due } from '../../components/black-friday/offerta'
import VoucherGpadel from '../../components/gpadel-over60/VoucherGpadel'
import {
  CONDIZIONI,
  EVENTO,
  MESI_TRATTAMENTI,
  PAGA_ENTRO,
  PAGINA,
  PAGINA_PAGAMENTO,
  PREZZO_OFFERTA,
  PREZZO_PIENO,
  SLUG,
  TELEFONO,
  TRATTAMENTI,
  VOUCHER_TOTALI,
  giorniAlPagamento,
  waLink,
} from '../../components/gpadel-over60/offerta'
import '../../styles/pages/black-friday-2026.css'
import '../../styles/pages/gpadel-over60.css'

// Landing /lm-gpadel-over60: il Welcome Pack del voucher che diamo ai giocatori del Master Finale Over 60
// (Campionato Veterani Over 60, sabato 12/12/2026, GPADEL Torino Cenisia). Ci si arriva solo dal QR del voucher.
// Obiettivo: pagare online e prenotare da soli la prima visita, senza passare dalla segreteria. Tutti i bottoni
// portano a /lm-gpadel-over60/pagamento; dopo il pagamento la conferma apre il calendario della prima visita.
// Pagina corta: apertura con il voucher · dal campo allo studio (GPADEL e i tre benefici) · attivalo in 3 passi (come
// sul retro del voucher, con regole e condizioni) · prima di pagare (FAQ).
// I testi seguono il voucher definitivo: «Paga online entro il 31.12.2026 · senza rate», «Attivalo in 3 passi»,
// condizioni del retro parola per parola (dati in components/gpadel-over60/offerta.js). Nessuna scadenza per la prima
// visita: i trattamenti si fanno entro 6 mesi dalla prima visita. Dopo il 31.12.2026 i bottoni portano a WhatsApp.
// Stessa grammatica e stessa grafica della landing Black Friday (classi bfx- da black-friday-2026.css: titoli,
// bottone, regole, passi, FAQ, barra in basso), pezzi propri in gpadel-over60.css (prefisso g60-).
// Testi: «trattamenti», mai «pacchetto»; «prima visita» solo per il primo appuntamento, come sul voucher. Rispettosi
// con l'età: si parla di padel e di come si gioca, mai di «anziani».

const SEO = {
  path: PAGINA,
  title: `Welcome Pack GPADEL · ${EVENTO.nome} | ${TRATTAMENTI} trattamenti osteopatici a metà prezzo | Mobilitas`,
  description: `Per i giocatori del ${EVENTO.nome} al ${EVENTO.luogo}: ${TRATTAMENTI} trattamenti osteopatici a ${PREZZO_OFFERTA}€ invece di ${PREZZO_PIENO}€. Paghi online entro il ${PAGA_ENTRO}, senza rate, e prenoti subito la prima visita.`,
  ogImage: '/trattamenti/og/spalla_scapola-decubito-laterale_05_orizzontale.jpg',
  ogImageAlt: 'Trattamento osteopatico della spalla nello studio Mobilitas di Torino',
}

// Foto dei nostri osteopati tra i campi GPADEL (le stesse di /partnership/gpadel)
const FOTO = {
  campo: '/partnership/gpadel/web/gpadel2',
  caviglia: '/partnership/gpadel/web/gpadel1',
}

const WHATSAPP = waLink(`Ciao, ho il voucher del ${EVENTO.nome} GPADEL e ho una domanda sui ${TRATTAMENTI} trattamenti.`)
const WHATSAPP_SCADUTO = waLink(`Ciao, ho il voucher del ${EVENTO.nome} GPADEL ma il tempo per pagarlo è finito. Posso ancora fare qualcosa?`)

// ——— Contenuti ———

// Dal campo allo studio: le tre zone che il padel carica di più, con parole da giocatore (colpi, scatti, tornei)
const BENEFICI = [
  {
    Icona: Zap,
    titolo: 'Spalla e gomito',
    testo: 'Smash, bandeja, volée: colpo dopo colpo spalla e gomito si caricano. Li rimettiamo in movimento prima che il fastidio diventi dolore.',
  },
  {
    Icona: Activity,
    titolo: 'Schiena e ginocchia',
    testo: 'Scatti, rotazioni e cambi di direzione: lavoriamo perché schiena, anche e ginocchia si muovano bene insieme.',
  },
  {
    Icona: BatteryCharging,
    titolo: 'Recupero',
    testo: 'Dopo un torneo il corpo ci mette di più a ripartire. Con i trattamenti recuperi meglio, partita dopo partita.',
  },
]

// Attivalo in 3 passi: gli stessi del retro del voucher. Il primo l'hai già fatto inquadrando il QR.
const PASSI = [
  { titolo: 'Inquadra il QR code', testo: 'Fatto: sei sulla pagina del tuo Welcome Pack.', fatto: true },
  {
    titolo: `Paga online ${PREZZO_OFFERTA}€`,
    testo: `In un’unica soluzione, senza rate, entro il ${PAGA_ENTRO}. Con carta o PayPal, in due minuti.`,
  },
  {
    titolo: 'Prenota la prima visita',
    testo: `Online, subito dopo il pagamento: scegli tu studio, giorno e ora. Alla prima visita il tuo osteopata costruisce con te il piano dei ${TRATTAMENTI} trattamenti.`,
  },
]

// Da sapere: le condizioni che contano di più, dette semplici (l'elenco completo è sotto, in piccolo)
const REGOLE = [
  { Icona: UserRound, t: 'Nominativo, per una persona', b: 'Il Welcome Pack è a tuo nome e non è cedibile.' },
  {
    Icona: CalendarClock,
    t: `Entro ${MESI_TRATTAMENTI} mesi dalla prima visita`,
    b: `Fai i ${TRATTAMENTI} trattamenti con il ritmo giusto per te, secondo disponibilità.`,
  },
  { Icona: CalendarX, t: 'Disdici 24 ore prima', b: 'Basta un messaggio su WhatsApp. Senza disdetta in tempo, la seduta è persa.' },
  { Icona: MapPin, t: 'Due studi a Torino', b: 'Via Peyron 54 (San Donato) o Via Lamarmora 35 (Crocetta): scegli tu.' },
]

const FAQ = [
  {
    question: <>Cosa comprendono i <strong>{TRATTAMENTI} trattamenti</strong>?</>,
    answer: (
      <>
        {TRATTAMENTI} trattamenti osteopatici specifici per te. La <strong>prima visita</strong> dura circa un’ora:
        parliamo di come stai e di come giochi, troviamo da dove nasce il fastidio e facciamo subito il primo trattamento.
        Gli altri durano circa <strong>40-55 minuti</strong>.
      </>
    ),
  },
  {
    question: <>Devo avere un <strong>dolore</strong> per venire?</>,
    answer: (
      <>
        <strong>No.</strong> Puoi venire per un fastidio che ti porti dietro da tempo, oppure per prevenire e scendere in
        campo più tranquillo. Il piano lo costruisce con te il tuo osteopata.
      </>
    ),
  },
  {
    question: <>Come si <strong>paga</strong>?</>,
    answer: (
      <>
        <strong>Solo online, sul nostro sito</strong>, con carta o PayPal: {PREZZO_OFFERTA}€ in un’unica soluzione,
        senza rate, <strong>entro il {PAGA_ENTRO}</strong>. Ricevi subito l’email di conferma e in studio non paghi nulla.
      </>
    ),
  },
  {
    question: <>Come prenoto la <strong>prima visita</strong>?</>,
    answer: (
      <>
        <strong>Solo online, subito dopo il pagamento</strong>: si apre il calendario e scegli tu studio, giorno e ora.
        Non ti chiamiamo noi. Se preferisci farlo più tardi, trovi il link nell’email di conferma.
      </>
    ),
  },
  {
    question: <>Entro quando devo fare i <strong>trattamenti</strong>?</>,
    answer: (
      <>
        <strong>Entro {MESI_TRATTAMENTI} mesi dalla prima visita.</strong> Le date le fissi con il tuo osteopata, secondo
        disponibilità. Oltre le scadenze il voucher decade.
      </>
    ),
  },
  {
    question: <>E se ho un <strong>imprevisto</strong>?</>,
    answer: (
      <>
        Sposta o disdici l’appuntamento <strong>almeno 24 ore prima</strong>: scrivici su WhatsApp o chiamaci al{' '}
        <a className="bfx-link" href={TELEFONO.href}>
          {TELEFONO.testo}
        </a>
        . Senza disdetta in tempo, la seduta è persa.
      </>
    ),
  },
]

// ——— Pezzi della pagina ———

// Bottone dell'offerta, in prima persona come sul Black Friday. «nota»: la riga piccola sotto (di base il prezzo).
// A tempo scaduto diventa il contatto WhatsApp.
function OffertaCtas({ className = '', nota, scaduto }) {
  const navigate = useNavigate()
  if (scaduto) {
    return (
      <div className={`bfx-ctas ${className}`}>
        <a className="bfx-btn" href={WHATSAPP_SCADUTO} target="_blank" rel="noopener noreferrer">
          <span className="bfx-btn__shine" aria-hidden="true" />
          <span className="bfx-btn__gift" aria-hidden="true">
            <MessageCircle size={20} strokeWidth={2.3} />
          </span>
          <span className="bfx-btn__txt">
            <b>Scrivici su WhatsApp</b>
            <small>Il Welcome Pack si pagava entro il {PAGA_ENTRO}</small>
          </span>
          <span className="bfx-btn__arrow" aria-hidden="true">
            <ArrowRight size={20} strokeWidth={2.6} />
          </span>
        </a>
      </div>
    )
  }
  return (
    <div className={`bfx-ctas ${className}`}>
      <button type="button" className="bfx-btn" onClick={() => navigate(PAGINA_PAGAMENTO)}>
        <span className="bfx-btn__shine" aria-hidden="true" />
        <span className="bfx-btn__gift" aria-hidden="true">
          <Ticket size={20} strokeWidth={2.3} />
        </span>
        <span className="bfx-btn__txt">
          <b>Sì, voglio i miei {TRATTAMENTI} trattamenti</b>
          <small>
            {nota ?? (
              <>
                <b>{PREZZO_OFFERTA}€</b> <s>{PREZZO_PIENO}€</s> · paghi sul sito
              </>
            )}
          </small>
        </span>
        <span className="bfx-btn__arrow" aria-hidden="true">
          <ArrowRight size={20} strokeWidth={2.6} />
        </span>
      </button>
    </div>
  )
}

// Barra fissa in basso su telefono (nascosta da 1024px): tutta la barra è un unico bottone
function OffertaDock({ visible }) {
  const navigate = useNavigate()
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="bfx-dock"
          initial={{ transform: 'translateY(110%)', opacity: 0 }}
          animate={{ transform: 'translateY(0%)', opacity: 1 }}
          exit={{ transform: 'translateY(110%)', opacity: 0, transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } }}
          transition={{ type: 'spring', duration: 0.45, bounce: 0.12 }}
        >
          <button
            type="button"
            className="bfx-dock__main"
            onClick={() => navigate(PAGINA_PAGAMENTO)}
            aria-label={`Sì, voglio i miei ${TRATTAMENTI} trattamenti: paghi sul sito ${PREZZO_OFFERTA}€ invece di ${PREZZO_PIENO}€`}
          >
            <span className="bfx-dock__info" aria-hidden="true">
              <span className="bfx-dock__price">
                <b>{PREZZO_OFFERTA}€</b>
                <s>{PREZZO_PIENO}€</s>
              </span>
              <span className="bfx-dock__sub">Paga entro il {PAGA_ENTRO}</span>
            </span>
            <span className="bfx-dock__cta" aria-hidden="true">
              Sì, li voglio
              <span className="bfx-dock__arrow">
                <ArrowRight size={18} strokeWidth={2.6} />
              </span>
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Foto({ src, alt, className = '', sizes }) {
  return (
    <img
      className={className}
      src={`${src}-1600.jpg`}
      srcSet={`${src}-900.jpg 600w, ${src}-1600.jpg 1066w`}
      sizes={sizes}
      alt={alt}
      width="1066"
      height="1600"
      loading="lazy"
      decoding="async"
    />
  )
}

// Il torneo, come un biglietto: il dettaglio GPADEL che chi arriva dal QR riconosce
function SchedaTorneo() {
  return (
    <div className="g60-event">
      <div className="g60-event__top">
        <img src="/partnership/gpadel/logo-gpadel.svg" alt="GPADEL" width="120" height="40" loading="lazy" />
        <span className="g60-event__tag">
          <Trophy size={14} aria-hidden="true" /> Il torneo
        </span>
      </div>
      <p className="g60-event__name">{EVENTO.nome}</p>
      <p className="g60-event__cup">{EVENTO.campionato}</p>
      <ul className="g60-event__rows">
        <li>
          <CalendarDays size={16} aria-hidden="true" /> {EVENTO.data}
        </li>
        <li>
          <MapPin size={16} aria-hidden="true" /> {EVENTO.luogo} · {EVENTO.indirizzo.replace(', Torino', '')}
        </li>
      </ul>
    </div>
  )
}

const entra = (delay) => ({
  initial: { opacity: 0, transform: 'translateY(16px)' },
  animate: { opacity: 1, transform: 'translateY(0px)' },
  transition: { duration: 0.7, ease: [0.23, 1, 0.32, 1], delay },
})

// Animazioni allo scorrere, come sul Black Friday (CSS «Coreografia allo scorrere» di black-friday-2026.css): ogni
// elemento con data-rivela riceve is-in quando arriva nello schermo. Senza JavaScript o con «riduci movimento» resta
// tutto visibile e fermo.
function useRivela() {
  useLayoutEffect(() => {
    const pagina = document.querySelector('.mx-page.g60')
    if (!pagina || typeof IntersectionObserver === 'undefined') return undefined
    const elementi = pagina.querySelectorAll('[data-rivela]')
    pagina.classList.add('is-rivela')
    const io = new IntersectionObserver(
      (voci) => {
        voci.forEach((v) => {
          if (v.isIntersecting || v.boundingClientRect.top < 0) {
            v.target.classList.add('is-in')
            io.unobserve(v.target)
          }
        })
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    elementi.forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      pagina.classList.remove('is-rivela')
    }
  }, [])
}

// Da 1024px l'apertura mostra anche la foto (su telefono solo il voucher): così su telefono non si scarica
function useDesktop() {
  const query = '(min-width: 1024px)'
  const [desktop, setDesktop] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches)
  useEffect(() => {
    const mq = window.matchMedia?.(query)
    if (!mq) return undefined
    const cambia = () => setDesktop(mq.matches)
    mq.addEventListener('change', cambia)
    return () => mq.removeEventListener('change', cambia)
  }, [])
  return desktop
}

// ——— Pagina ———

export default function LmGpadelOver60() {
  useSeoOfferta(SEO)
  useRivela()
  const [openFaq, setOpenFaq] = useState(null)
  const [showDock, setShowDock] = useState(false)
  const [giorni] = useState(() => giorniAlPagamento())
  const heroCtaRef = useRef(null)
  const desktop = useDesktop()
  const scaduto = giorni === null

  // Barra in basso su telefono: compare quando il bottone dell'apertura esce dallo schermo
  useEffect(() => {
    const el = heroCtaRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(([entry]) => {
      setShowDock(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <PageShell className={`bfx g60 mx-pvl--${SLUG}`}>
      {/* ——— Apertura: il voucher che hai in mano, sulla foto di un nostro trattamento al GPADEL ——— */}
      <header className="bfx-hero g60-hero">
        <div className="bfx-hero__bg g60-hero__bg" aria-hidden="true" />
        <div className="bfx-wrap bfx-hero__grid">
          <motion.div className="g60-hero__brand" {...entra(0)}>
            <p className="g60-lock">
              <img className="g60-lock__mob" src="/logo_verde.png" alt="Mobilitas" width="4915" height="676" />
              <span aria-hidden="true">×</span>
              <img className="g60-lock__gp" src="/partnership/gpadel/logo-gpadel.svg" alt="GPADEL" width="120" height="40" />
            </p>
            <p className="bfx-tag">
              <span className="bfx-tag__dot" aria-hidden="true" />
              Welcome Pack · {EVENTO.nome}
            </p>
          </motion.div>

          <h1 className="bfx-hero__title">
            <motion.span className="bfx-hero__l1" {...entra(0.05)}>
              {TRATTAMENTI} trattamenti.
            </motion.span>
            <motion.span className="bfx-hero__l2" {...entra(0.12)}>
              A metà prezzo.
            </motion.span>
          </h1>

          <div className="bfx-hero__stage g60-hero__stage">
            {desktop && (
              <motion.figure
                className="g60-hero__photo"
                initial={{ opacity: 0, transform: 'translateY(24px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1], delay: 0.1 }}
              >
                <img
                  src={`${FOTO.campo}-1600.jpg`}
                  srcSet={`${FOTO.campo}-900.jpg 600w, ${FOTO.campo}-1600.jpg 1066w`}
                  sizes="34vw"
                  alt="Un osteopata Mobilitas tratta un giocatore in un centro GPADEL"
                  width="1066"
                  height="1600"
                  fetchPriority="high"
                />
              </motion.figure>
            )}
            <VoucherGpadel
              className="g60-hero__voucher"
              priorita
              sizes="(min-width: 1024px) 470px, calc(100vw - 40px)"
              alt={`Il tuo voucher Welcome Pack Mobilitas × GPADEL: −50% su ${TRATTAMENTI} trattamenti osteopatici specifici, ${PREZZO_OFFERTA}€ invece di ${PREZZO_PIENO}€`}
            />
          </div>

          <motion.p className="bfx-lead bfx-hero__sub" {...entra(0.22)}>
            Il regalo di Mobilitas a chi ha giocato il {EVENTO.nome} al {EVENTO.luogo}.{' '}
            <strong>Paghi online in due minuti e prenoti tu la prima visita</strong>, subito dopo: niente telefonate,
            niente attese.
          </motion.p>

          <motion.div className="bfx-hero__offer" ref={heroCtaRef} {...entra(0.28)}>
            <OffertaCtas scaduto={scaduto} />
            <ul className="g60-hero__note">
              {scaduto ? (
                <li>
                  <CreditCard size={18} aria-hidden="true" />
                  <span>
                    Il tempo per pagare il Welcome Pack è finito il <b>{PAGA_ENTRO}</b>
                  </span>
                </li>
              ) : (
                <li>
                  <CreditCard size={18} aria-hidden="true" />
                  <span>
                    Paga online entro il <b>{PAGA_ENTRO}</b> · senza rate
                  </span>
                  <span className="g60-count">{giorni === 1 ? 'Ultimo giorno' : `Ancora ${giorni} giorni`}</span>
                </li>
              )}
              <li>
                <Ticket size={18} aria-hidden="true" />
                <span>Solo {VOUCHER_TOTALI} voucher numerati</span>
              </li>
            </ul>
          </motion.div>
        </div>
      </header>

      {/* ——— Dal campo allo studio: GPADEL, il torneo e le zone che il padel carica di più ——— */}
      <section className="bfx-section g60-why" aria-labelledby="g60-why-t" data-rivela="sezione">
        <div className="bfx-wrap g60-why__grid">
          <div className="g60-why__head" data-rivela="testa">
            <h2 id="g60-why-t" className="bfx-h bfx-h2">
              Dal campo GPADEL <span className="is-green">allo studio</span>
            </h2>
            <p className="bfx-lead">
              La collaborazione è nata da un’idea di Lorenzo Veglia, fondatore di GPADEL: portare l’osteopatia dentro i
              suoi centri, 11 tra Torino e provincia. Da allora ci trovi <strong>tra i campi ad allenamenti e tornei</strong>, fino al {EVENTO.nome}.
              Con il Welcome Pack ci vediamo in studio, per lavorare con calma sulla causa dei fastidi.
            </p>
            <SchedaTorneo />
          </div>

          <figure className="g60-why__photo" data-rivela="sale">
            <Foto src={FOTO.caviglia} alt="Un osteopata Mobilitas valuta la caviglia di un giocatore al GPADEL" sizes="(min-width: 1024px) 34vw, 100vw" />
            <figcaption>
              <b>Ci conosci già:</b> siamo tra i campi GPADEL ad allenamenti, tornei ed eventi.
            </figcaption>
          </figure>

          <div className="g60-why__body">
            <h3 className="bfx-h bfx-h3 g60-why__t">Per continuare a giocare come piace a te</h3>
            <ul className="g60-why__list" data-rivela="lista">
              {BENEFICI.map((x) => (
                <li key={x.titolo}>
                  <span className="g60-why__ico" aria-hidden="true">
                    <x.Icona size={22} strokeWidth={2.2} />
                  </span>
                  <h4 className="bfx-h bfx-h4">{x.titolo}</h4>
                  <p className="bfx-body">{x.testo}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ——— Attivalo in 3 passi: come sul retro del voucher, poi le regole e le condizioni ——— */}
      <section className="bfx-section bfx-deal g60-how" aria-labelledby="g60-how-t" data-rivela="sezione">
        <div className="bfx-wrap">
          <div className="bfx-deal__head" data-rivela="testa">
            <h2 id="g60-how-t" className="bfx-h bfx-h2">
              Attivalo <span className="is-green">in 3 passi</span>
            </h2>
            <p className="bfx-lead">
              Come sul retro del voucher: <strong>fai tutto da qui, in pochi minuti</strong>, senza telefonate.
            </p>
          </div>

          <div className="bfx-friend bfx-explain g60-explain" data-rivela="pannello">
            <ol className="bfx-steps g60-steps" data-rivela="passi">
              {PASSI.map((p, i) => (
                <li key={p.titolo} className={p.fatto ? 'is-done' : undefined}>
                  <span className="bfx-steps__n" aria-hidden="true">
                    {p.fatto ? <Check size={20} strokeWidth={3} /> : due(i + 1)}
                  </span>
                  <h3 className="bfx-h bfx-h4">{p.titolo}</h3>
                  <p className="bfx-body">{p.testo}</p>
                </li>
              ))}
            </ol>

            <div className="bfx-explain__steps g60-explain__rules">
              <h3 className="bfx-h bfx-h3 bfx-explain__t">Da sapere</h3>
              <ul className="bfx-rules" data-rivela="lista">
                {REGOLE.map((x) => (
                  <li key={x.t}>
                    <span className="bfx-rules__ico" aria-hidden="true">
                      <x.Icona size={20} strokeWidth={2.2} />
                    </span>
                    <b>{x.t}</b>
                    <span>{x.b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="g60-explain__small">
              <b>Condizioni</b> · {CONDIZIONI.join(' · ')}.
            </p>
          </div>

          <div className="bfx-deal__close g60-how__close" data-rivela="sale">
            <OffertaCtas scaduto={scaduto} nota={<>Paghi online, poi <b>prenoti tu la prima visita</b></>} />
          </div>
        </div>
      </section>

      {/* ——— Prima di pagare: le domande che contano ——— */}
      <section className="bfx-section bfx-faq" aria-labelledby="g60-faq-t" data-rivela="sezione">
        <div className="bfx-wrap bfx-faq__grid">
          <div className="bfx-faq__intro" data-rivela="testa">
            <h2 id="g60-faq-t" className="bfx-h bfx-h2">
              Prima di pagare: <span className="is-green">tutto quello che vuoi sapere</span>
            </h2>
            <a className="bfx-faq__chat" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
              <span className="bfx-faq__chat-ico" aria-hidden="true">
                <MessageCircle size={22} strokeWidth={2.2} />
              </span>
              <span className="bfx-faq__chat-txt">
                <small>Hai ancora un dubbio?</small>
                <span>
                  Scrivici su WhatsApp al <b>{TELEFONO.testo}</b>: ti rispondiamo noi.
                </span>
              </span>
              <span className="bfx-faq__chat-go" aria-hidden="true">
                <ArrowRight size={18} strokeWidth={2.4} />
              </span>
            </a>
          </div>
          <div>
            <ul className="bfx-faq__list" data-rivela="lista">
              {FAQ.map((item, index) => {
                const isOpen = openFaq === index
                return (
                  <li key={index} className={`bfx-faq__item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="bfx-faq__q"
                      aria-expanded={isOpen}
                      aria-controls={`g60-faq-${index}`}
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                    >
                      <span className="bfx-faq__n" aria-hidden="true">
                        {due(index + 1)}
                      </span>
                      <span className="bfx-faq__qt">{item.question}</span>
                      <span className="bfx-faq__plus" aria-hidden="true">
                        <Plus size={20} strokeWidth={1.8} />
                      </span>
                    </button>
                    <div className="bfx-faq__a" id={`g60-faq-${index}`} role="region">
                      <div>
                        <p className="bfx-body">{item.answer}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <OffertaCtas className="bfx-faq__cta" scaduto={scaduto} nota="In un’unica soluzione, sul nostro sito" />
          </div>
        </div>
      </section>

      <OffertaDock visible={showDock && !scaduto} />
    </PageShell>
  )
}
