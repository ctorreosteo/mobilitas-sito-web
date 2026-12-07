import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertTriangle, ArrowRight, CalendarCheck, Check, Gift, Loader2, Lock, MessageCircle, Star, TicketCheck, UserRound } from 'lucide-react'
import CheckoutShell, { PRIVACY } from '../../components/checkout/CheckoutShell'
import Passi from '../../components/checkout/Passi'
import { errori } from '../../components/checkout/validazione'
import { euro } from '../../components/checkout/formato'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import { RECENSIONI_TOTALI } from '../../data/studi'
import VoucherOmaggio from '../../components/gpadel-trattamento-gratuito/VoucherOmaggio'
import { inviaRichiesta, salvaRichiesta } from '../../components/gpadel-trattamento-gratuito/richiesta'
import { CONDIZIONI, ENTRO, PAGINA, PAGINA_ATTIVA, PAGINA_GRAZIE, TELEFONO, VALORE } from '../../components/gpadel-trattamento-gratuito/offerta'
import '../../styles/pages/gpadel-over60.css'
import '../../styles/pages/gpadel-trattamento-gratuito.css'

// Dati della persona per il trattamento gratuito (/lm-gpadel-trattamento-gratuito/attiva): ci portano tutti i bottoni
// della landing. Nome, cognome, email e cellulare, come in ogni form del sito: diventano una richiesta del gestionale
// (fonte GPADEL, lead magnet FREE; components/gpadel-trattamento-gratuito/richiesta.js). Poi /grazie, dove si prenota
// da soli: lì il gestionale crea paziente, FV con il codice GPADELGRATUITO (0€) e visita, e ferma il quarto.
// Niente offerta online, niente attivazione né ordine (Riccardo e Carlos, 07/12/2026): la pagina non chiede nulla al
// gestionale prima del form, quindi «esaurito» si scopre solo prenotando (messaggio del gestionale nel calendario).
// Il form ricalca components/checkout/CheckoutOfferta.jsx (stesse classi ckx-, stessi controlli di validazione.js).
// Testi come il retro del voucher (06/12/2026): per chi la usa questa pagina è l'inizio di «Prenota online», quindi
// «Prenota il tuo trattamento gratuito» e il bottone «Continua», mai «attiva il voucher».

const PASSI = ['I tuoi dati', 'Conferma', 'Giorno e ora']
const EASE = [0.16, 1, 0.3, 1]

const SEO = {
  path: PAGINA_ATTIVA,
  title: 'Prenota il trattamento gratuito · Mobilitas × GPADEL | Mobilitas',
  description: 'Prenota online il tuo trattamento gratuito Mobilitas × GPADEL entro il 31.12.2026: i tuoi dati, poi scegli tu giorno e ora.',
  ogImage: '/trattamenti/og/spalla_scapola-decubito-laterale_05_orizzontale.jpg',
  ogImageAlt: 'Trattamento osteopatico della spalla nello studio Mobilitas di Torino',
}

const VUOTO = { nome: '', cognome: '', email: '', cellulare: '', consensoPrivacy: false }

// I campi in due gruppi, nell'ordine in cui si compilano
const GRUPPI = [
  { id: 'chi', titolo: 'Chi sei', icona: UserRound, campi: ['nome', 'cognome'] },
  { id: 'contatti', titolo: 'Come ti contattiamo', icona: MessageCircle, campi: ['email', 'cellulare'] },
]
const CAMPI = [...GRUPPI.flatMap((g) => g.campi), 'consensoPrivacy']

// Gli stessi controlli del pagamento (validazione.js), solo sui campi di questa pagina. Qui non mandiamo email: il
// messaggio sull'email vuota non parla di conferma, e la conferma della visita arriva su WhatsApp.
function erroriDati(c) {
  const e = Object.fromEntries(Object.entries(errori(c)).filter(([k]) => CAMPI.includes(k)))
  if (!c.email.trim()) e.email = 'Scrivi la tua email'
  if (!c.cellulare.trim()) e.cellulare = 'Serve il cellulare: ti mandiamo qui la conferma su WhatsApp'
  return e
}

const entra = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE, delay },
})

function Campo({ id, label, errore, hint, valido, className = '', children }) {
  return (
    <div className={`ckx-field ${errore ? 'has-err' : ''} ${valido ? 'is-ok' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div className="ckx-field__box">
        {children}
        <span className="ckx-field__ok" aria-hidden="true"><Check size={13} strokeWidth={3.2} /></span>
      </div>
      {errore ? (
        <p className="ckx-field__err" id={`${id}-err`} role="alert">{errore}</p>
      ) : hint ? (
        <p className="ckx-field__hint" id={`${id}-hint`}>{hint}</p>
      ) : null}
    </div>
  )
}

// Quanto si paga: niente, sempre
const DA_PAGARE = 0

function Riepilogo() {
  return (
    <aside className="ckx-sum" aria-label="Il tuo premio">
      <div className="gtg-sum__card">
        <VoucherOmaggio />
      </div>
      <div className="ckx-sum__head">
        <p className="ckx-eyebrow">Il tuo premio</p>
        <span className="ckx-save">Risparmi {euro(VALORE)}</span>
      </div>
      <h2 className="ckx-sum__title">Trattamento osteopatico gratuito</h2>
      <dl className="ckx-ledger">
        <div><dt>Trattamento osteopatico specifico<small>la tua prima visita, circa un’ora</small></dt><dd><s>{euro(VALORE)}</s></dd></div>
        <div className="is-save"><dt>Voucher Mobilitas × GPADEL</dt><dd>−{euro(VALORE)}</dd></div>
        <div className="is-total"><dt>Totale<small>niente da pagare, né online né in studio</small></dt><dd>{euro(DA_PAGARE)}</dd></div>
      </dl>
      <div className="ckx-sum__more">
        <ul className="ckx-trust">
          <li><CalendarCheck size={18} aria-hidden="true" /> <span><b>Prenoti subito tu</b>Dopo i tuoi dati scegli studio, giorno e ora</span></li>
          <li><Gift size={18} aria-hidden="true" /> <span><b>Nessun pagamento</b>Non ti chiediamo carta né PayPal</span></li>
          <li><TicketCheck size={18} aria-hidden="true" /> <span><b>Nessun voucher da presentare</b>In studio il trattamento è già a tuo nome</span></li>
        </ul>
        <div className="ckx-proof">
          <span className="ckx-proof__stars" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={14} fill="currentColor" strokeWidth={0} />)}
          </span>
          <span>Oltre <b>{RECENSIONI_TOTALI}</b> recensioni su Google · 2 studi a Torino</span>
        </div>
      </div>
    </aside>
  )
}

// Le condizioni del voucher, sotto il bottone: chiuse, si aprono con un tocco
function Condizioni() {
  return (
    <details className="g60-cond">
      <summary>
        Continuando accetti le <b>condizioni del premio</b>
      </summary>
      <ul>
        {CONDIZIONI.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </details>
  )
}

export default function AttivaGpadelTrattamentoGratuito() {
  useSeoOfferta(SEO)
  const navigate = useNavigate()
  const [campi, setCampi] = useState(VUOTO)
  const [toccati, setToccati] = useState({})
  const [mostraTutti, setMostraTutti] = useState(false)
  const [invio, setInvio] = useState(false)
  const [errore, setErrore] = useState(null)
  const campiRef = useRef(campi)
  campiRef.current = campi
  const confermaRef = useRef(null)

  const err = useMemo(() => erroriDati(campi), [campi])
  const completi = Object.keys(err).length === 0
  const fatti = CAMPI.filter((k) => !err[k]).length
  const mostra = (k) => (mostraTutti || toccati[k] ? err[k] : undefined)
  const valido = (k) => !err[k] && String(campi[k]).trim() !== ''

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setCampi((c) => ({ ...c, [k]: v }))
  }
  const tocca = (k) => () => setToccati((t) => ({ ...t, [k]: true }))
  const props = (k, extra = {}) => ({
    id: `ckx-${k}`,
    name: k,
    value: campi[k],
    onChange: set(k),
    onBlur: tocca(k),
    'aria-invalid': mostra(k) ? true : undefined,
    'aria-describedby': mostra(k) ? `ckx-${k}-err` : undefined,
    required: true,
    ...extra,
  })

  // Porta al primo campo da sistemare (o al bottone, se è tutto a posto)
  const avanti = () => {
    if (completi) {
      confermaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    setMostraTutti(true)
    const primo = CAMPI.find((k) => err[k])
    const el = document.getElementById(`ckx-${primo}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => el?.focus({ preventScroll: true }), 350)
  }

  const continua = async () => {
    if (invio) return
    const c = campiRef.current
    if (Object.keys(erroriDati(c)).length) {
      avanti()
      return
    }
    setInvio(true)
    setErrore(null)
    try {
      const richiesta = await inviaRichiesta(c)
      salvaRichiesta(richiesta)
      navigate(PAGINA_GRAZIE, { state: { richiesta } })
    } catch (e) {
      setErrore(e.message)
      setInvio(false)
    }
  }

  const passo = completi ? 1 : 0

  // Su telefono: il totale sempre in vista, e un tocco porta al primo dato mancante o al bottone
  const dock = (
    <div className="ckx-dock">
      <span className="ckx-dock__sum">
        <small>Da pagare</small>
        <b>{euro(DA_PAGARE)}</b>
        <s>{euro(VALORE)}</s>
      </span>
      <button type="button" className="ckx-dock__btn" onClick={avanti}>
        {completi ? 'Vai alla conferma' : `Completa i dati · ${fatti}/${CAMPI.length}`}
        <ArrowRight size={17} aria-hidden="true" />
      </button>
    </div>
  )

  const campo = (k) => {
    switch (k) {
      case 'nome':
        return <Campo key={k} id="ckx-nome" label="Nome" errore={mostra('nome')} valido={valido('nome')}><input {...props('nome', { autoComplete: 'given-name' })} /></Campo>
      case 'cognome':
        return <Campo key={k} id="ckx-cognome" label="Cognome" errore={mostra('cognome')} valido={valido('cognome')}><input {...props('cognome', { autoComplete: 'family-name' })} /></Campo>
      case 'email':
        return <Campo key={k} id="ckx-email" label="Email" errore={mostra('email')} valido={valido('email')} hint="Per la tua scheda paziente"><input {...props('email', { type: 'email', autoComplete: 'email', inputMode: 'email', placeholder: 'nome@email.it' })} /></Campo>
      default:
        return <Campo key={k} id="ckx-cellulare" label="Cellulare" errore={mostra('cellulare')} valido={valido('cellulare')} hint="Ti mandiamo qui la conferma su WhatsApp"><input {...props('cellulare', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '333 123 4567' })} /></Campo>
    }
  }

  return (
    <CheckoutShell dock after={dock} indietro={{ to: PAGINA, testo: 'Torna al premio' }} className="g60 gtg" sicuro="Dati protetti">
      <motion.div className="ckx-intro" {...entra()}>
        <Passi passo={passo} passi={PASSI} />
        <h1 className="bfx-h ckx-title">Prenota il tuo <strong>trattamento gratuito</strong></h1>
        <p className="ckx-intro__lead">
          Pochi minuti: i tuoi dati, poi scegli tu studio, giorno e ora. <b>Non paghi nulla</b>, né online né in studio.
          Prenota entro il {ENTRO}: la visita può essere fissata anche dopo.
        </p>
      </motion.div>

      <div className="ckx-grid">
        <div className="ckx-col">
          <motion.section className="ckx-panel" aria-labelledby="ckx-step1" {...entra(0.08)}>
            <div className="ckx-panel__head">
              <h2 className="ckx-step" id="ckx-step1"><span>1</span> I tuoi dati</h2>
              <span className="ckx-count" aria-live="polite">
                <span className="ckx-count__bar"><i style={{ width: `${(fatti / CAMPI.length) * 100}%` }} /></span>
                {fatti} di {CAMPI.length}
              </span>
            </div>
            <p className="ckx-panel__lead">Servono per aprire la tua scheda paziente, come per chiunque venga in studio. Tutti obbligatori.</p>

            {GRUPPI.map((g) => {
              const Icona = g.icona
              const ok = g.campi.every((k) => !err[k])
              return (
                <div key={g.id} className={`ckx-group ${ok ? 'is-ok' : ''}`} role="group" aria-labelledby={`ckx-g-${g.id}`}>
                  <p className="ckx-group__title" id={`ckx-g-${g.id}`}>
                    <span className="ckx-group__ico"><Icona size={15} aria-hidden="true" /></span>
                    {g.titolo}
                    {ok ? <Check className="ckx-group__ok" size={15} strokeWidth={3} aria-label="completo" /> : null}
                  </p>
                  <div className="ckx-fields">{g.campi.map(campo)}</div>
                </div>
              )
            })}

            <label className={`ckx-check ${mostra('consensoPrivacy') ? 'has-err' : ''} ${campi.consensoPrivacy ? 'is-on' : ''}`}>
              <input type="checkbox" id="ckx-consensoPrivacy" checked={campi.consensoPrivacy} onChange={set('consensoPrivacy')} onBlur={tocca('consensoPrivacy')} required />
              <span className="ckx-check__box" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
              <span>
                Ho letto l’<a href={PRIVACY} target="_blank" rel="noopener noreferrer">informativa sulla privacy</a> e acconsento al
                trattamento dei miei dati per gestire il voucher e il trattamento.
              </span>
            </label>
            {mostra('consensoPrivacy') ? <p className="ckx-field__err" role="alert">{err.consensoPrivacy}</p> : null}
          </motion.section>

          <motion.section ref={confermaRef} className="ckx-panel" aria-labelledby="ckx-step2" {...entra(0.16)}>
            <div className="ckx-panel__head">
              <h2 className="ckx-step" id="ckx-step2"><span>2</span> Conferma</h2>
              <span className="ckx-ssl"><Lock size={13} aria-hidden="true" /> Cifrato</span>
            </div>
            {!completi ? (
              <button type="button" className="ckx-unlock" onClick={avanti}>
                <span className="ckx-unlock__ico"><Lock size={18} aria-hidden="true" /></span>
                <span className="ckx-unlock__txt">
                  <b>Mancano {CAMPI.length - fatti} {CAMPI.length - fatti === 1 ? 'dato' : 'dati'} per continuare</b>
                  <small>Tocca qui: ti porto al primo da completare</small>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            ) : null}
            <div className={`gtg-go ${completi ? '' : 'is-locked'}`}>
              {errore ? (
                <p className="ckx-alert" role="alert">
                  <AlertTriangle size={18} aria-hidden="true" /> <span>{errore}</span>
                </p>
              ) : null}
              <button type="button" className="ckx-cta" onClick={continua} disabled={invio} aria-disabled={!completi || undefined}>
                {invio ? (
                  <>
                    <Loader2 className="ckx-spin" size={20} aria-hidden="true" /> Un attimo…
                  </>
                ) : (
                  <>
                    Continua <ArrowRight size={20} aria-hidden="true" />
                  </>
                )}
              </button>
              <p className="gtg-go__free">
                <Gift size={16} aria-hidden="true" /> Poi scegli giorno e ora. 0€: nessun pagamento, né carta né PayPal
              </p>
            </div>
            <Condizioni />
          </motion.section>

          <p className="ckx-help">
            <MessageCircle size={16} aria-hidden="true" />
            <span>Qualcosa non va? Scrivici su WhatsApp al <b>+39 {TELEFONO.testo}</b>: ti aiutiamo noi.</span>
          </p>
        </div>

        <motion.div className="ckx-side" {...entra(0.12)}>
          <Riepilogo />
        </motion.div>
      </div>
    </CheckoutShell>
  )
}
