import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  Gift,
  Home,
  Loader2,
  Lock,
  MessageCircle,
  RotateCw,
  Star,
  TicketCheck,
  UserRound,
} from 'lucide-react'
import CheckoutShell, { PRIVACY } from '../../components/checkout/CheckoutShell'
import Passi from '../../components/checkout/Passi'
import { attivaOmaggio, leggiOfferta } from '../../components/checkout/checkoutApi'
import { errori, pulisciCodiceFiscale } from '../../components/checkout/validazione'
import { salvaRicevuta } from '../../components/checkout/ricevutaSalvata'
import { euro } from '../../components/checkout/formato'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import { RECENSIONI_TOTALI } from '../../data/studi'
import VoucherOmaggio from '../../components/gpadel-trattamento-gratuito/VoucherOmaggio'
import {
  CHIAVE_ATTIVAZIONE,
  CONDIZIONI,
  ENTRO,
  OFFERTA,
  PAGINA,
  PAGINA_ATTIVA,
  PAGINA_GRAZIE,
  TELEFONO,
  VALORE,
  waLink,
} from '../../components/gpadel-trattamento-gratuito/offerta'
import '../../styles/pages/gpadel-over60.css'
import '../../styles/pages/gpadel-trattamento-gratuito.css'

// Attivazione del voucher «Trattamento gratuito» (/lm-gpadel-trattamento-gratuito/attiva): ci portano tutti i
// bottoni della landing. Al posto del pagamento: i dati della persona (gli stessi, tutti obbligatori, del pagamento del
// Welcome Pack: servono per creare il paziente) e il bottone «Attiva». Nessun codice: il voucher non ne ha (Riccardo,
// 05/12/2026), il gestionale accetta al massimo 3 attivazioni, una per codice fiscale, entro il 31/12/2026.
// POST /api/sito/checkout/omaggi (checkoutApi.js, attivaOmaggio): il gestionale controlla date e tetto, crea
// l'ordine a 0€ già concluso, manda l'email e risponde col codice dell'ordine. Poi si va a /grazie, dove si prenota da
// soli: alla prenotazione il gestionale crea paziente, acquisto FV a sconto totale e visita. Specifica: docs/gestionale/trattamento-gratuito-gpadel.md.
// Il form ricalca components/checkout/CheckoutOfferta.jsx (stesse classi ckx-, stessi controlli di validazione.js),
// senza i metodi di pagamento: se un giorno ci saranno altri voucher gratuiti, conviene farne un componente comune.
// Finché il gestionale non ha l'offerta o l'attivazione (404 e simili, nella GET o nella POST) la pagina non mostra il
// form ma rimanda a WhatsApp.
// Il totale è sempre 0€ e lo decide la pagina, non l'importo che manda il gestionale: il voucher è gratis per
// definizione. Se nel gestionale l'offerta ha un prezzo (configurata male), la striscia di prova lo dice; in produzione
// non si vede, e la POST la rifiuta (docs/gestionale/trattamento-gratuito-gpadel.md, punto 2).
// Al massimo 3 attivazioni: dopo, la pagina spiega che l'offerta è esaurita (Esaurita, qui sotto).
// Testi come il retro del voucher (06/12/2026): per chi la usa questa pagina è l'inizio di «Prenota online», quindi
// «Prenota il tuo trattamento gratuito» e il bottone «Continua», mai «attiva il voucher». «Attivazione» resta solo nel
// codice e nella striscia di prova.

const PASSI = ['I tuoi dati', 'Conferma', 'Giorno e ora']
const EASE = [0.16, 1, 0.3, 1]

const SEO = {
  path: PAGINA_ATTIVA,
  title: 'Prenota il trattamento gratuito · Mobilitas × GPADEL | Mobilitas',
  description: 'Prenota online il tuo trattamento gratuito Mobilitas × GPADEL entro il 31.12.2026: i tuoi dati, poi scegli tu giorno e ora.',
  ogImage: '/trattamenti/og/spalla_scapola-decubito-laterale_05_orizzontale.jpg',
  ogImageAlt: 'Trattamento osteopatico della spalla nello studio Mobilitas di Torino',
}

const VUOTO = {
  nome: '',
  cognome: '',
  codiceFiscale: '',
  email: '',
  cellulare: '',
  indirizzo: '',
  cap: '',
  citta: '',
  nazione: 'Italia',
  consensoPrivacy: false,
}

// I campi in tre gruppi, nell'ordine in cui si compilano
const GRUPPI = [
  { id: 'chi', titolo: 'Chi sei', icona: UserRound, campi: ['nome', 'cognome', 'codiceFiscale'] },
  { id: 'contatti', titolo: 'Come ti contattiamo', icona: MessageCircle, campi: ['email', 'cellulare'] },
  { id: 'residenza', titolo: 'Dove abiti', icona: Home, campi: ['indirizzo', 'cap', 'citta', 'nazione'] },
]
const CAMPI = [...GRUPPI.flatMap((g) => g.campi), 'consensoPrivacy']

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
const POST_ASSENTE = [401, 403, 404, 405]

// La striscia in cima, solo nelle prove (gestionale locale o sandbox): mai «pagamento», e l'avviso se nel gestionale
// l'offerta non è a 0€
function testoProva(offerta) {
  const importo = Number(offerta?.importo)
  const base = 'Ambiente di prova: l’attivazione non è reale.'
  return Number.isFinite(importo) && importo !== 0
    ? `${base} Attenzione: nel gestionale questa offerta costa ${euro(importo)}, va messa a 0€.`
    : base
}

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

// Il gestionale non ha ancora l'offerta (o non risponde): niente form, si prenota su WhatsApp
function Ripiego({ titolo, children, azione }) {
  return (
    <section className="g60-wait" aria-live="polite">
      <p className="ckx-eyebrow">Il tuo premio</p>
      <h1 className="bfx-h g60-wait__t">{titolo}</h1>
      <p>{children}</p>
      <div className="ckx-ok-actions">
        {azione}
        <a
          className="ckx-pill"
          href={waLink('Ciao, ho vinto il trattamento gratuito Mobilitas × GPADEL e vorrei prenotarlo.')}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp
        </a>
      </div>
    </section>
  )
}

// Voucher esauriti: il gestionale accetta al massimo 3 attivazioni (offerte_online.max_ordini = 3), cioè i tre premi
// di oggi: la coppia che vince il Master Finale Over 60 e il vincitore della lotteria. Dalla quarta, GET /offerte
// risponde esaurita (si vede subito, prima del form) e POST /omaggi 409 (se l'ultimo posto se ne va mentre si compila).
// Il testo spiega a chi arriva dopo perché non può più attivarlo (Riccardo, 05/12/2026). Se un giorno lo stesso
// voucher sarà il premio di altre occasioni, va riscritto.
function Esaurita() {
  return (
    <section className="g60-wait" aria-live="polite">
      <p className="ckx-eyebrow">Offerta esaurita</p>
      <h1 className="bfx-h g60-wait__t">Il trattamento gratuito è già stato usato da tutti e tre i vincitori</h1>
      <p>
        Era il premio per tre persone: la coppia che ha vinto il Master Finale Over 60 di GPADEL e il vincitore della
        lotteria. L’hanno già prenotato tutti e tre, quindi l’offerta è chiusa.
      </p>
      <p>Hai un voucher e pensi che sia un errore? Scrivici su WhatsApp con una foto del voucher: controlliamo subito.</p>
      <div className="ckx-ok-actions">
        <a
          className="ckx-pill"
          href={waLink('Ciao, ho provato a prenotare il trattamento gratuito Mobilitas × GPADEL, ma risulta esaurito.')}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp
        </a>
        <Link to="/" className="ckx-pill is-ghost">
          <ArrowLeft size={16} aria-hidden="true" /> Torna al sito
        </Link>
      </div>
    </section>
  )
}

export default function AttivaGpadelTrattamentoGratuito() {
  useSeoOfferta(SEO)
  const navigate = useNavigate()
  const [offerta, setOfferta] = useState(null)
  const [statoOfferta, setStatoOfferta] = useState('carica') // carica | ok | manuale | errore
  const [giro, setGiro] = useState(0)
  const [campi, setCampi] = useState(VUOTO)
  const [toccati, setToccati] = useState({})
  const [mostraTutti, setMostraTutti] = useState(false)
  const [invio, setInvio] = useState(false)
  const [errore, setErrore] = useState(null)
  const campiRef = useRef(campi)
  campiRef.current = campi
  const attivaRef = useRef(null)

  useEffect(() => {
    let vivo = true
    setStatoOfferta('carica')
    leggiOfferta(OFFERTA).then(
      (o) => {
        if (!vivo) return
        setOfferta(o)
        setStatoOfferta('ok')
      },
      (e) => vivo && setStatoOfferta([401, 403, 404, 405].includes(e.stato) ? 'manuale' : 'errore'),
    )
    return () => {
      vivo = false
    }
  }, [giro])

  const err = useMemo(() => errori(campi), [campi])
  const completi = Object.keys(err).length === 0
  const fatti = CAMPI.filter((k) => !err[k]).length
  const mostra = (k) => (mostraTutti || toccati[k] ? err[k] : undefined)
  const valido = (k) => !err[k] && String(campi[k]).trim() !== ''

  const pulisci = { codiceFiscale: pulisciCodiceFiscale }
  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setCampi((c) => ({ ...c, [k]: pulisci[k] ? pulisci[k](v) : v }))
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
      attivaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    setMostraTutti(true)
    const primo = CAMPI.find((k) => err[k])
    const el = document.getElementById(`ckx-${primo}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => el?.focus({ preventScroll: true }), 350)
  }

  const attiva = async () => {
    if (invio) return
    const c = campiRef.current
    if (Object.keys(errori(c)).length) {
      avanti()
      return
    }
    setInvio(true)
    setErrore(null)
    try {
      const r = await attivaOmaggio({
        offerta: OFFERTA,
        nome: c.nome.trim(),
        cognome: c.cognome.trim(),
        codiceFiscale: c.codiceFiscale,
        email: c.email.trim(),
        cellulare: c.cellulare.trim(),
        indirizzo: c.indirizzo.trim(),
        cap: c.cap.trim(),
        citta: c.citta.trim(),
        nazione: c.nazione.trim(),
        consensoPrivacy: c.consensoPrivacy,
      })
      // L'attivazione va alla conferma come la ricevuta di un pagamento: sessionStorage (regge il ricaricamento) e
      // stato della navigazione (se lo storage è bloccato)
      const attivazione = { ...r, nome: r.nome || c.nome.trim(), email: r.email || c.email.trim() }
      salvaRicevuta(attivazione, CHIAVE_ATTIVAZIONE)
      navigate(PAGINA_GRAZIE, { state: { attivazione } })
    } catch (e) {
      if (POST_ASSENTE.includes(e.stato)) {
        // Il gestionale non ha ancora l'attivazione dei voucher gratuiti: come nella GET, si attiva su WhatsApp
        setStatoOfferta('manuale')
        window.scrollTo({ top: 0 })
        return
      }
      if (e.stato === 409) {
        // L'ultimo voucher è stato attivato da qualcun altro mentre si compilava: la pagina dell'offerta esaurita
        setOfferta((o) => ({ ...o, disponibile: false, esaurita: true }))
        window.scrollTo({ top: 0 })
        return
      }
      setErrore(e.message)
    } finally {
      setInvio(false)
    }
  }

  const pronta = statoOfferta === 'ok' && offerta?.disponibile
  const passo = completi ? 1 : 0

  // Su telefono: il totale sempre in vista, e un tocco porta al primo dato mancante o al bottone
  const dock = pronta ? (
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
  ) : null

  const campo = (k) => {
    switch (k) {
      case 'nome':
        return <Campo key={k} id="ckx-nome" label="Nome" errore={mostra('nome')} valido={valido('nome')}><input {...props('nome', { autoComplete: 'given-name' })} /></Campo>
      case 'cognome':
        return <Campo key={k} id="ckx-cognome" label="Cognome" errore={mostra('cognome')} valido={valido('cognome')}><input {...props('cognome', { autoComplete: 'family-name' })} /></Campo>
      case 'codiceFiscale':
        return (
          <Campo key={k} id="ckx-codiceFiscale" label="Codice fiscale" errore={mostra('codiceFiscale')} valido={valido('codiceFiscale')} hint="16 caratteri, lo trovi sulla tessera sanitaria" className="is-wide">
            <input {...props('codiceFiscale', { autoComplete: 'off', autoCapitalize: 'characters', spellCheck: false, maxLength: 16, className: 'is-code', placeholder: 'RSSMRA80A01L219X' })} />
          </Campo>
        )
      case 'email':
        return <Campo key={k} id="ckx-email" label="Email" errore={mostra('email')} valido={valido('email')} hint="Ti mandiamo qui la conferma e il link per prenotare"><input {...props('email', { type: 'email', autoComplete: 'email', inputMode: 'email', placeholder: 'nome@email.it' })} /></Campo>
      case 'cellulare':
        return <Campo key={k} id="ckx-cellulare" label="Cellulare" errore={mostra('cellulare')} valido={valido('cellulare')} hint="Per chiamarti o scriverti su WhatsApp"><input {...props('cellulare', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '333 123 4567' })} /></Campo>
      case 'indirizzo':
        return <Campo key={k} id="ckx-indirizzo" label="Indirizzo di residenza" errore={mostra('indirizzo')} valido={valido('indirizzo')} className="is-wide"><input {...props('indirizzo', { autoComplete: 'street-address', placeholder: 'Via e numero civico' })} /></Campo>
      case 'cap':
        return <Campo key={k} id="ckx-cap" label="CAP" errore={mostra('cap')} valido={valido('cap')}><input {...props('cap', { autoComplete: 'postal-code', inputMode: 'numeric', maxLength: 10, placeholder: '10100' })} /></Campo>
      case 'citta':
        return <Campo key={k} id="ckx-citta" label="Città" errore={mostra('citta')} valido={valido('citta')}><input {...props('citta', { autoComplete: 'address-level2', placeholder: 'Torino' })} /></Campo>
      default:
        return <Campo key={k} id="ckx-nazione" label="Nazione" errore={mostra('nazione')} valido={valido('nazione')} className="is-wide"><input {...props('nazione', { autoComplete: 'country-name' })} /></Campo>
    }
  }

  return (
    <CheckoutShell
      ambiente={offerta?.ambiente}
      prova={testoProva(offerta)}
      dock={pronta}
      after={dock}
      indietro={{ to: PAGINA, testo: 'Torna al voucher' }}
      className="g60 gtg"
      sicuro="Dati protetti"
    >
      {statoOfferta === 'carica' ? (
        <p className="ckx-state"><Loader2 className="ckx-spin" size={22} aria-hidden="true" /> Un attimo…</p>
      ) : statoOfferta === 'manuale' ? (
        <Ripiego titolo="Prenotiamo insieme il tuo trattamento">
          Scrivici su WhatsApp: fissiamo insieme giorno e ora del trattamento gratuito. Ti rispondiamo entro un giorno
          lavorativo.
        </Ripiego>
      ) : statoOfferta === 'errore' ? (
        <Ripiego
          titolo="Non riusciamo a caricare la pagina"
          azione={
            <button type="button" className="ckx-pill is-ghost" onClick={() => setGiro((g) => g + 1)}>
              <RotateCw size={16} aria-hidden="true" /> Riprova
            </button>
          }
        >
          Controlla la connessione e riprova tra qualche secondo. Se il problema resta, scrivici: prenotiamo noi il trattamento.
        </Ripiego>
      ) : offerta.esaurita ? (
        <Esaurita />
      ) : !offerta.disponibile ? (
        <section className="ckx-state">
          <h1 className="bfx-h ckx-state__title">{offerta.motivo || 'Questo premio non si può più prenotare.'}</h1>
          <p>Per qualsiasi dubbio scrivici su WhatsApp al +39 {TELEFONO.testo}: ti rispondiamo noi.</p>
          <Link to="/" className="ckx-link"><ArrowLeft size={16} aria-hidden="true" /> Torna al sito</Link>
        </section>
      ) : (
        <>
          <motion.div className="ckx-intro" {...entra()}>
            <Passi passo={passo} passi={PASSI} />
            <h1 className="bfx-h ckx-title">Prenota il tuo <strong>trattamento gratuito</strong></h1>
            <p className="ckx-intro__lead">
              Pochi minuti: i tuoi dati, poi scegli tu studio, giorno e ora. <b>Non paghi nulla</b>, né online né in
              studio. Prenota entro il {ENTRO}: la visita può essere fissata anche dopo.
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

              <motion.section ref={attivaRef} className="ckx-panel" aria-labelledby="ckx-step2" {...entra(0.16)}>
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
                  <button type="button" className="ckx-cta" onClick={attiva} disabled={invio} aria-disabled={!completi || undefined}>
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
        </>
      )}
    </CheckoutShell>
  )
}
