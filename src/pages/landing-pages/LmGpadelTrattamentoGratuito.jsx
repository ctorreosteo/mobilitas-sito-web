import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  CalendarCheck,
  CalendarX,
  Check,
  Gift,
  MapPin,
  MessageCircle,
  Plus,
  Ticket,
  UserRound,
  Zap,
} from 'lucide-react'
import PageShell from '../../components/site/PageShell'
import { useSeoOfferta, due } from '../../components/black-friday/offerta'
import VoucherOmaggio from '../../components/gpadel-trattamento-gratuito/VoucherOmaggio'
import {
  CONDIZIONI,
  PAGINA,
  PAGINA_ATTIVA,
  SLUG,
  TELEFONO,
  VALORE,
  pulisciCodiceVoucher,
  salvaCodice,
  waLink,
} from '../../components/gpadel-trattamento-gratuito/offerta'
import '../../styles/pages/black-friday-2026.css'
import '../../styles/pages/gpadel-over60.css'
import '../../styles/pages/gpadel-trattamento-gratuito.css'

// Landing /lm-gpadel-trattamento-gratuito: il voucher «Trattamento gratuito» Mobilitas × GPADEL. Ci si arriva dal QR
// del voucher, che diamo in occasioni diverse (premio del torneo, lotteria, …): la pagina non dice mai perché l'hai
// ricevuto, parla solo del voucher. Obiettivo: attivarlo e prenotare da soli il trattamento, senza segreteria.
// Tutti i bottoni portano a /lm-gpadel-trattamento-gratuito/attiva (codice del voucher e dati), poi la conferma apre il
// calendario. Se il QR porta anche il codice (?codice=XXXX) lo teniamo per la scheda e l'attivazione lo trova scritto.
// Gemella del Welcome Pack (/lm-gpadel-over60): stessa struttura e stessa grafica (classi bfx- del Black Friday, g60-
// del Welcome Pack), pezzi propri in gpadel-trattamento-gratuito.css (prefisso gtg-). Dati in
// components/gpadel-trattamento-gratuito/offerta.js.
// Testi: «trattamento», come sul voucher; «prima visita» solo per spiegare com'è il primo appuntamento. Nessun
// riferimento all'età: il voucher può andare a chiunque giochi.

const SEO = {
  path: PAGINA,
  title: 'Trattamento gratuito · Voucher Mobilitas × GPADEL | Mobilitas',
  description:
    'Il tuo voucher Mobilitas × GPADEL vale un trattamento osteopatico specifico gratuito. Attivalo in un minuto e scegli tu giorno e ora, in uno dei due studi di Torino.',
  ogImage: '/trattamenti/og/spalla_scapola-decubito-laterale_05_orizzontale.jpg',
  ogImageAlt: 'Trattamento osteopatico della spalla nello studio Mobilitas di Torino',
}

// Foto dei nostri osteopati tra i campi GPADEL (le stesse di /partnership/gpadel e del Welcome Pack)
const FOTO = {
  campo: '/partnership/gpadel/web/gpadel2',
  caviglia: '/partnership/gpadel/web/gpadel1',
}

const WHATSAPP = waLink('Ciao, ho il voucher Mobilitas × GPADEL per un trattamento gratuito e ho una domanda.')

// ——— Contenuti ———

// Dal campo allo studio: le tre zone che il padel carica di più, con parole da giocatore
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
    testo: 'Dopo una partita intensa o un torneo il corpo chiede tempo per ripartire. Il trattamento ti aiuta a recuperare meglio.',
  },
]

// Attivalo in 3 passi, come sul Welcome Pack. Il primo l'hai già fatto inquadrando il QR.
const PASSI = [
  { titolo: 'Inquadra il QR code', testo: 'Fatto: sei sulla pagina del tuo voucher.', fatto: true },
  {
    titolo: 'Attiva il voucher',
    testo: 'Scrivi il codice che trovi sul voucher e i tuoi dati. Un minuto, senza carta né PayPal.',
  },
  {
    titolo: 'Prenota il trattamento',
    testo: 'Subito dopo si apre il calendario: scegli tu studio, giorno e ora. Niente telefonate.',
  },
]

// Da sapere: le regole che contano di più, dette semplici (l'elenco completo è sotto, in piccolo)
const REGOLE = [
  { Icona: Gift, t: 'Gratuito, davvero', b: 'Non paghi nulla, né online né in studio. Non ti chiediamo carta o PayPal.' },
  { Icona: UserRound, t: 'Un voucher, una persona', b: 'Il codice vale una volta sola e il trattamento è a tuo nome.' },
  { Icona: CalendarX, t: 'Disdici 24 ore prima', b: 'Basta un messaggio su WhatsApp. Senza disdetta in tempo, la seduta è persa.' },
  { Icona: MapPin, t: 'Due studi a Torino', b: 'Via Peyron 54 (San Donato) o Via Lamarmora 35 (Crocetta): scegli tu.' },
]

const FAQ = [
  {
    question: <>Cosa comprende il <strong>trattamento gratuito</strong>?</>,
    answer: (
      <>
        Un trattamento osteopatico specifico per te. È la tua <strong>prima visita</strong> da noi e dura circa
        un’ora: parliamo di come stai e di come giochi, troviamo da dove nasce il fastidio e facciamo subito il
        trattamento.
      </>
    ),
  },
  {
    question: <>Devo <strong>pagare</strong> qualcosa?</>,
    answer: (
      <>
        <strong>No, niente.</strong> Il trattamento è offerto da Mobilitas: non ti chiediamo carta né PayPal e in studio
        non paghi nulla.
      </>
    ),
  },
  {
    question: <>Dove trovo il <strong>codice del voucher</strong>?</>,
    answer: (
      <>
        È stampato sul voucher. Se non lo trovi o non funziona, scrivici su WhatsApp con una foto del voucher: lo
        attiviamo noi.
      </>
    ),
  },
  {
    question: <>Perché mi chiedete <strong>codice fiscale e indirizzo</strong>?</>,
    answer: (
      <>
        Servono per aprire la tua <strong>scheda paziente</strong>, come per chiunque venga in studio. Così il giorno
        del trattamento non perdi tempo con i moduli.
      </>
    ),
  },
  {
    question: <>Devo avere un <strong>dolore</strong> per venire?</>,
    answer: (
      <>
        <strong>No.</strong> Puoi venire per un fastidio che ti porti dietro da tempo, oppure per prevenire e scendere in
        campo più tranquillo.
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

// Bottone dell'offerta, in prima persona come sul Black Friday e sul Welcome Pack. «nota»: la riga piccola sotto
function OffertaCtas({ className = '', nota }) {
  const navigate = useNavigate()
  return (
    <div className={`bfx-ctas ${className}`}>
      <button type="button" className="bfx-btn" onClick={() => navigate(PAGINA_ATTIVA)}>
        <span className="bfx-btn__shine" aria-hidden="true" />
        <span className="bfx-btn__gift" aria-hidden="true">
          <Ticket size={20} strokeWidth={2.3} />
        </span>
        <span className="bfx-btn__txt">
          <b>Attiva il mio trattamento</b>
          <small>
            {nota ?? (
              <>
                <b>0€</b> <s>{VALORE}€</s> · niente da pagare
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
            onClick={() => navigate(PAGINA_ATTIVA)}
            aria-label={`Attiva il mio trattamento: gratuito invece di ${VALORE}€`}
          >
            <span className="bfx-dock__info" aria-hidden="true">
              <span className="bfx-dock__price">
                <b>0€</b>
                <s>{VALORE}€</s>
              </span>
              <span className="bfx-dock__sub">Trattamento gratuito</span>
            </span>
            <span className="bfx-dock__cta" aria-hidden="true">
              Attivalo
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
    const pagina = document.querySelector('.mx-page.gtg')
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

// Il codice del voucher nel QR (?codice=XXXX): lo teniamo per la scheda e lo togliamo dalla barra degli indirizzi
function useCodiceDalQr() {
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    const qs = new URLSearchParams(location.search)
    if (!qs.has('codice')) return
    salvaCodice(pulisciCodiceVoucher(qs.get('codice')))
    qs.delete('codice')
    const resto = qs.toString()
    navigate(`${PAGINA}${resto ? `?${resto}` : ''}`, { replace: true })
  }, [location.search, navigate])
}

// ——— Pagina ———

export default function LmGpadelTrattamentoGratuito() {
  useSeoOfferta(SEO)
  useRivela()
  useCodiceDalQr()
  const [openFaq, setOpenFaq] = useState(null)
  const [showDock, setShowDock] = useState(false)
  const heroCtaRef = useRef(null)
  const desktop = useDesktop()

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
    <PageShell className={`bfx g60 gtg mx-pvl--${SLUG}`}>
      {/* ——— Apertura: il voucher che hai in mano, sulla foto di un nostro trattamento al GPADEL ——— */}
      <header className="bfx-hero gtg-hero">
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
              Il tuo voucher omaggio
            </p>
          </motion.div>

          <h1 className="bfx-hero__title">
            <motion.span className="bfx-hero__l1" {...entra(0.05)}>
              Trattamento
            </motion.span>
            <motion.span className="bfx-hero__l2" {...entra(0.12)}>
              gratuito.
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
            <VoucherOmaggio
              className="gtg-hero__voucher"
              alt="Il tuo voucher Mobilitas × GPADEL: un trattamento osteopatico specifico gratuito, 0€ da pagare"
            />
          </div>

          <motion.p className="bfx-lead bfx-hero__sub" {...entra(0.22)}>
            Il voucher che hai ricevuto vale un trattamento osteopatico specifico, offerto da Mobilitas.{' '}
            <strong>Lo attivi qui in un minuto e prenoti tu giorno e ora</strong>: non paghi nulla, né online né in studio.
          </motion.p>

          <motion.div className="bfx-hero__offer" ref={heroCtaRef} {...entra(0.28)}>
            <OffertaCtas />
            <ul className="g60-hero__note">
              <li>
                <Ticket size={18} aria-hidden="true" />
                <span>
                  Ti serve il <b>codice del voucher</b>
                </span>
              </li>
              <li>
                <CalendarCheck size={18} aria-hidden="true" />
                <span>Prenoti online, subito dopo l’attivazione</span>
              </li>
            </ul>
          </motion.div>
        </div>
      </header>

      {/* ——— Dal campo allo studio: GPADEL e le zone che il padel carica di più ——— */}
      <section className="bfx-section g60-why" aria-labelledby="gtg-why-t" data-rivela="sezione">
        <div className="bfx-wrap g60-why__grid">
          <div className="g60-why__head" data-rivela="testa">
            <h2 id="gtg-why-t" className="bfx-h bfx-h2">
              Dal campo GPADEL <span className="is-green">allo studio</span>
            </h2>
            <p className="bfx-lead">
              La collaborazione è nata da un’idea di Lorenzo Veglia, fondatore di GPADEL: portare l’osteopatia dentro i
              suoi centri, 11 tra Torino e provincia. Da allora ci trovi <strong>tra i campi ad allenamenti e tornei</strong>.
              Con il tuo voucher ci vediamo in studio: un’ora dedicata a te, per capire da dove nascono i fastidi e
              lavorarci subito.
            </p>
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

      {/* ——— Attivalo in 3 passi, poi le regole e le condizioni ——— */}
      <section className="bfx-section bfx-deal g60-how" aria-labelledby="gtg-how-t" data-rivela="sezione">
        <div className="bfx-wrap">
          <div className="bfx-deal__head" data-rivela="testa">
            <h2 id="gtg-how-t" className="bfx-h bfx-h2">
              Attivalo <span className="is-green">in 3 passi</span>
            </h2>
            <p className="bfx-lead">
              <strong>Fai tutto da qui, in pochi minuti</strong>: attivi il voucher, scegli l’orario e ci vediamo in studio.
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
            <OffertaCtas nota={<>Un minuto, poi <b>prenoti tu il trattamento</b></>} />
          </div>
        </div>
      </section>

      {/* ——— Prima di attivarlo: le domande che contano ——— */}
      <section className="bfx-section bfx-faq" aria-labelledby="gtg-faq-t" data-rivela="sezione">
        <div className="bfx-wrap bfx-faq__grid">
          <div className="bfx-faq__intro" data-rivela="testa">
            <h2 id="gtg-faq-t" className="bfx-h bfx-h2">
              Prima di attivarlo: <span className="is-green">tutto quello che vuoi sapere</span>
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
                      aria-controls={`gtg-faq-${index}`}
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
                    <div className="bfx-faq__a" id={`gtg-faq-${index}`} role="region">
                      <div>
                        <p className="bfx-body">{item.answer}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <OffertaCtas className="bfx-faq__cta" nota="Niente da pagare, né online né in studio" />
          </div>
        </div>
      </section>

      <OffertaDock visible={showDock} />
    </PageShell>
  )
}
