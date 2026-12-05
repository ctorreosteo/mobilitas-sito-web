import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Check,
  Gift,
  MapPin,
  MessageCircle,
  Plus,
  Ticket,
} from 'lucide-react'
import PageShell from '../../components/site/PageShell'
import { useSeoOfferta, due } from '../../components/black-friday/offerta'
import CardVoucher from '../../components/gpadel-trattamento-gratuito/CardVoucher'
import PassiVoucher from '../../components/gpadel-passi/PassiVoucher'
import {
  CONDIZIONI,
  ENTRO,
  PAGINA,
  PAGINA_ATTIVA,
  SLUG,
  TELEFONO,
  VALORE,
  waLink,
} from '../../components/gpadel-trattamento-gratuito/offerta'
import '../../styles/pages/black-friday-2026.css'
import '../../styles/pages/gpadel-over60.css'
import '../../styles/pages/gpadel-trattamento-gratuito.css'

// Landing /lm-gpadel-trattamento-gratuito: il voucher «Trattamento gratuito» Mobilitas × GPADEL. Ci si arriva dal QR
// delle due card del Master Finale Over 60: «Campione.» per la coppia che vince il torneo, «Hai vinto!» per il
// vincitore della lotteria. L'apertura le mostra tutte e due, vere, così ognuno riconosce la sua (Riccardo,
// 05/12/2026). Obiettivo: attivarlo e prenotare da soli il trattamento, senza segreteria.
// Tutti i bottoni portano a /lm-gpadel-trattamento-gratuito/attiva (i dati della persona, niente codice), poi la
// conferma apre il calendario. Da attivare e prenotare entro il 31/12/2026 (ENTRO in offerta.js).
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

const WHATSAPP = waLink('Ciao, ho il voucher Mobilitas × GPADEL per un trattamento gratuito e ho una domanda.')

// ——— Contenuti ———

// Attivalo in 3 passi (PassiVoucher): un'azione per riga, con le parole dei bottoni veri. Il primo l'hai già fatto
// inquadrando il QR.
const PASSI = [
  {
    titolo: 'Inquadra il QR code',
    testo: 'Fatto! Sei sulla pagina del tuo voucher.',
    fatto: true,
    visuale: { tipo: 'qr' },
  },
  {
    titolo: 'Attiva il voucher',
    azioni: [
      'Tocca il bottone verde «Attiva il mio trattamento»',
      'Scrivi i tuoi dati: nome, codice fiscale, email, cellulare e indirizzo',
      'Tocca «Attiva il trattamento gratuito». Non paghi nulla',
    ],
    etichette: ['0€', 'Un minuto'],
    visuale: { tipo: 'dati', bottone: 'Attiva il trattamento gratuito' },
  },
  {
    titolo: 'Prenota il trattamento',
    azioni: [
      'Subito dopo si apre il calendario',
      'Scegli lo studio: Via Peyron 54 o Via Lamarmora 35',
      'Scegli giorno e ora, poi tocca «Prenota il trattamento»',
    ],
    etichette: [`Entro il ${ENTRO}`, 'Il trattamento anche dopo'],
    visuale: { tipo: 'calendario', bottone: 'Prenota il trattamento' },
  },
]

// E dopo? La conferma e il giorno in studio
const DOPO = [
  { Icona: CalendarCheck, titolo: 'Hai subito la conferma', testo: 'Giorno, ora e indirizzo compaiono sullo schermo, e li puoi salvare nel calendario del telefono.' },
  { Icona: MapPin, titolo: 'Vieni in studio', testo: 'Il trattamento dura circa un’ora e non paghi nulla. Porta vestiti comodi.' },
]

// Da sapere: le regole che contano di più, dette semplici (l'elenco completo è sotto, in piccolo)
const REGOLE = [
  { Icona: Gift, t: 'Gratuito, davvero', b: 'Non paghi nulla, né online né in studio. Non ti chiediamo carta o PayPal.' },
  { Icona: CalendarClock, t: 'Prenota entro il 31 dicembre', b: 'Attiva il voucher e prenota entro il 31/12/2026. Il trattamento può essere anche dopo.' },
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
    question: <>Entro quando devo <strong>prenotare</strong>?</>,
    answer: (
      <>
        Attiva il voucher e prenota il trattamento <strong>entro il {ENTRO}</strong>. Il giorno del trattamento può
        essere anche dopo: conta che la prenotazione sia fatta entro il 31 dicembre.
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

// ——— Pagina ———

export default function LmGpadelTrattamentoGratuito() {
  useSeoOfferta(SEO)
  useRivela()
  const [openFaq, setOpenFaq] = useState(null)
  const [showDock, setShowDock] = useState(false)
  const heroCtaRef = useRef(null)

  // Barra in basso su telefono: c'è quando il bottone dell'apertura non si vede. Anche all'arrivo: con le due card
  // il bottone sta sotto la prima schermata
  useEffect(() => {
    const el = heroCtaRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(([entry]) => {
      setShowDock(!entry.isIntersecting)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <PageShell className={`bfx g60 gtg mx-pvl--${SLUG}`}>
      {/* ——— Apertura: le due card che si possono avere in mano ——— */}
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

          {/* Le due card vere: una per la coppia che ha vinto il torneo, una per il vincitore della lotteria */}
          <div className="bfx-hero__stage g60-hero__stage gtg-hero__stage">
            <div className="gtg-cards">
              <CardVoucher tipo="vincitore" priorita ritardo={0.18} />
              <CardVoucher tipo="lotteria" priorita ritardo={0.32} />
            </div>
          </div>

          <motion.p className="bfx-lead bfx-hero__sub" {...entra(0.22)}>
            Hai vinto il torneo o l’estrazione della lotteria: il tuo voucher vale un trattamento osteopatico specifico,
            offerto da Mobilitas.{' '}
            <strong>Lo attivi qui in un minuto e prenoti tu giorno e ora</strong>: non paghi nulla, né online né in studio.
          </motion.p>

          <motion.div className="bfx-hero__offer" ref={heroCtaRef} {...entra(0.28)}>
            <OffertaCtas />
            <ul className="g60-hero__note">
              <li>
                <CalendarClock size={18} aria-hidden="true" />
                <span>
                  Da prenotare entro il <b>31 dicembre</b>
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

      {/* ——— Attivalo in 3 passi (PassiVoucher), poi le regole e le condizioni ——— */}
      <section className="bfx-section bfx-deal g60-how" aria-labelledby="gtg-how-t" data-rivela="sezione">
        <div className="bfx-wrap">
          <PassiVoucher
            id="gtg-how-t"
            titolo={
              <>
                Attivalo <span className="is-green">in 3 passi</span>
              </>
            }
            lead={
              <>
                <strong>Fai tutto dal telefono, in pochi minuti</strong>: nessuna telefonata e niente da pagare.
              </>
            }
            passi={PASSI}
            dopo={DOPO}
          />

          <div className="bfx-friend bfx-explain g60-explain gtg-know" data-rivela="pannello">
            <div>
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
