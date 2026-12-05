import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  CreditCard,
  MapPin,
  MessageCircle,
  Plus,
  Ticket,
  UserRound,
} from 'lucide-react'
import PageShell from '../../components/site/PageShell'
import { useSeoOfferta, due } from '../../components/black-friday/offerta'
import VoucherGpadel from '../../components/gpadel-over60/VoucherGpadel'
import PassiVoucher from '../../components/gpadel-passi/PassiVoucher'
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
// Pagina corta: apertura con il voucher · attivalo in 3 passi (come sul retro del voucher: ogni passaggio con la sua
// mini schermata, componente PassiVoucher condiviso con il trattamento gratuito; poi regole e condizioni) · prima di
// pagare (FAQ).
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

// Foto di un nostro osteopata tra i campi GPADEL (la stessa di /partnership/gpadel), accanto al voucher da 1024px
const FOTO_CAMPO = '/partnership/gpadel/web/gpadel2'

const WHATSAPP = waLink(`Ciao, ho il voucher del ${EVENTO.nome} GPADEL e ho una domanda sui ${TRATTAMENTI} trattamenti.`)
const WHATSAPP_SCADUTO = waLink(`Ciao, ho il voucher del ${EVENTO.nome} GPADEL ma il tempo per pagarlo è finito. Posso ancora fare qualcosa?`)

// ——— Contenuti ———

// Attivalo in 3 passi: gli stessi del retro del voucher, detti un tocco alla volta con le parole dei bottoni veri
// (landing, pagamento, calendario). Il primo l'hai già fatto inquadrando il QR. Le mini schermate sono solo da guardare.
const PASSI = [
  {
    titolo: 'Inquadra il QR code',
    testo: 'Fatto! Sei sulla pagina del tuo Welcome Pack.',
    fatto: true,
    visuale: { tipo: 'qr' },
  },
  {
    titolo: `Paga online ${PREZZO_OFFERTA}€`,
    azioni: [
      `Tocca il bottone verde «Sì, voglio i miei ${TRATTAMENTI} trattamenti»`,
      'Scrivi i tuoi dati: nome, codice fiscale, email, cellulare e indirizzo. Poi tocca «Vai al pagamento»',
      `Scegli carta o PayPal e paga ${PREZZO_OFFERTA}€, in un’unica soluzione`,
    ],
    etichette: [`Entro il ${PAGA_ENTRO}`, 'Senza rate'],
    visuale: { tipo: 'paga', prezzo: PREZZO_OFFERTA, pieno: PREZZO_PIENO, bottone: `Paga ${PREZZO_OFFERTA}€ con carta` },
  },
  {
    titolo: 'Prenota la prima visita',
    azioni: [
      'Subito dopo il pagamento si apre il calendario',
      'Scegli lo studio: Via Peyron 54 o Via Lamarmora 35',
      'Scegli giorno e ora, poi tocca «Prenota la prima visita»',
    ],
    etichette: ['Scegli tu giorno e ora', 'Niente telefonate'],
    visuale: { tipo: 'calendario', bottone: 'Prenota la prima visita' },
  },
]

// E dopo? La conferma e la prima visita
const DOPO = [
  {
    Icona: CalendarCheck,
    titolo: 'Hai subito la conferma',
    testo: 'Giorno, ora e indirizzo compaiono sullo schermo, e li puoi salvare nel calendario del telefono.',
  },
  {
    Icona: MapPin,
    titolo: 'Vieni alla prima visita',
    testo: `Dura circa un’ora: il tuo osteopata costruisce con te il piano dei ${TRATTAMENTI} trattamenti. In studio non paghi nulla.`,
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
                  src={`${FOTO_CAMPO}-1600.jpg`}
                  srcSet={`${FOTO_CAMPO}-900.jpg 600w, ${FOTO_CAMPO}-1600.jpg 1066w`}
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

      {/* ——— Attivalo in 3 passi: come sul retro del voucher, un passaggio alla volta; poi le regole e le condizioni ——— */}
      <section
        className="bfx-section bfx-deal g60-how"
        {...(scaduto ? { 'aria-label': 'Da sapere' } : { 'aria-labelledby': 'g60-how-t' })}
        data-rivela="sezione"
      >
        <div className="bfx-wrap">
          {/* Dopo il 31.12.2026 non si paga più: via i passi (parlano del bottone verde, che è diventato WhatsApp).
              Restano regole e condizioni, che servono a chi ha già pagato. */}
          {scaduto ? null : (
            <PassiVoucher
              id="g60-how-t"
              titolo={
                <>
                  Attivalo <span className="is-green">in 3 passi</span>
                </>
              }
              lead={
                <>
                  Come sul retro del voucher: <strong>fai tutto dal telefono, in pochi minuti</strong>, senza telefonate.
                </>
              }
              passi={PASSI}
              dopo={DOPO}
            />
          )}

          <div className="bfx-friend bfx-explain g60-explain" data-rivela="pannello">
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
