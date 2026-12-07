import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Check, CreditCard, Loader2, Mail, MessageCircle, Printer, RotateCw } from 'lucide-react'
import CheckoutShell from '../../components/checkout/CheckoutShell'
import Passi from '../../components/checkout/Passi'
import { Coriandoli, Scontrino, Studi } from '../../components/checkout/ConfermaKit'
import { leggiPrimaVisita, prenotaPrimaVisita } from '../../components/checkout/checkoutApi'
import { leggiRicevuta, segnaTracciata } from '../../components/checkout/ricevutaSalvata'
import PrenotaVisita from '../../components/prenota-visita/PrenotaVisita'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import VoucherGpadel from '../../components/gpadel-over60/VoucherGpadel'
import {
  CHIAVE_RICEVUTA,
  EVENTO,
  PAGINA,
  PAGINA_GRAZIE,
  PAGINA_PAGAMENTO,
  SLUG,
  TELEFONO,
  TRATTAMENTI,
  waLink,
} from '../../components/gpadel-over60/offerta'
import { STUDI } from '../../data/studi'
import '../../styles/pages/gpadel-over60.css'

// Conferma del Welcome Pack GPADEL (/lm-gpadel-over60/grazie) e prenotazione della prima visita, senza segreteria.
// Ci si arriva in due modi:
//  1. dal pagamento appena riuscito: ricevuta in sessionStorage (ricevutaSalvata.js, con il codice dell'ordine).
//     Coriandoli, conversioni (Meta Purchase, Google Ads se CONVERSIONE_GOOGLE_ADS è impostata), ricevuta;
//  2. dal link nell'email di conferma, /lm-gpadel-over60/grazie?ordine=<codice>: per prenotare più tardi o da un
//     altro telefono. Niente ricevuta né conversioni, solo il calendario.
// Il calendario è quello della prima visita delle landing (PrenotaVisita), ma prenota sull'ordine pagato:
// GET e POST /api/sito/checkout/ordini/<ordine>/prima-visita (checkoutApi.js). Il gestionale mette la visita
// sull'acquisto FV dell'ordine (FV 45€ + FX 180€), non crea la prima visita da 49€. Calendario completo, con tutti gli
// osteopati (Riccardo, 07/12/2026: il gruppo Borgaro, Frizzi e Montin vale solo per il trattamento gratuito), senza
// nomi: l'osteopata lo sceglie il gestionale. Specifica per il gestionale:
// docs/gestionale/prima-visita-ordini-online.md. Finché il gestionale non ha queste API (404) la pagina lo dice e
// rimanda a WhatsApp: il pagamento resta valido e l'ordine è in Ordini online.

const PASSI = ['I tuoi dati', 'Pagamento', 'Prima visita']
const EASE = [0.16, 1, 0.3, 1]
const CHIAVE_ORDINE = 'mobilitas_ordine_gpadel_over60'

// Conversione Google Ads dell'acquisto: incollare qui l'etichetta dell'azione «Acquisto» (vuota: non parte)
const CONVERSIONE_GOOGLE_ADS = ''

const SEO = {
  path: PAGINA_GRAZIE,
  title: 'Prima visita · Welcome Pack GPADEL | Mobilitas',
  description: `I tuoi ${TRATTAMENTI} trattamenti del Welcome Pack GPADEL sono pagati: scegli giorno e ora della prima visita.`,
  ogImage: '/trattamenti/og/spalla_scapola-decubito-laterale_05_orizzontale.jpg',
  ogImageAlt: 'Trattamento osteopatico della spalla nello studio Mobilitas di Torino',
}

// Testi del calendario: niente 49€, niente «paghi in studio»
const TESTI_CALENDARIO = {
  kicker: 'Ultimo passo · 1 minuto',
  titolo: (
    <>
      Scegli tu giorno e ora della <span className="mx-accent">prima visita</span>
    </>
  ),
  testo: (
    <>
      I tuoi {TRATTAMENTI} trattamenti sono già pagati: scegli lo studio più comodo e l’orario che preferisci.
    </>
  ),
  prezzo: null,
  pieno: 'In questo studio le prossime tre settimane sono piene. Prova l’altro studio, oppure prenota più avanti dal link nell’email di conferma.',
  cta: 'Prenota la prima visita',
  sotto: `In studio non paghi nulla: i ${TRATTAMENTI} trattamenti sono già pagati.`,
  dopo: (
    <>
      I tuoi {TRATTAMENTI} trattamenti sono già pagati: in studio non paghi nulla. Dopo la prima visita
      prenoti gli altri quando vuoi. Per spostare un appuntamento scrivici su WhatsApp o chiamaci al {TELEFONO.testo} almeno 24 ore
      prima.
    </>
  ),
}

// Ordini già tracciati in questa pagina: con lo storage bloccato è l'unico ricordo (e regge il doppio effetto di React)
const tracciati = new Set()

function traccia(fallback) {
  const r = leggiRicevuta(CHIAVE_RICEVUTA) ?? fallback
  if (!r || r.tracciata || r.ambiente !== 'LIVE' || typeof window === 'undefined' || tracciati.has(r.numero)) return
  tracciati.add(r.numero)
  segnaTracciata(CHIAVE_RICEVUTA)
  const valore = Number(r.importo)
  const id = `ordine-${r.numero}`
  if (window.fbq) {
    window.fbq('track', 'Purchase', { value: valore, currency: 'EUR', content_name: `Welcome Pack GPADEL Over 60 ${TRATTAMENTI} trattamenti` }, { eventID: id })
  }
  if (CONVERSIONE_GOOGLE_ADS && window.gtag) {
    window.gtag('event', 'conversion', { send_to: CONVERSIONE_GOOGLE_ADS, value: valore, currency: 'EUR', transaction_id: id })
  }
}

// Il codice dell'ordine arrivato dal link dell'email (?ordine=), tenuto per la scheda: regge il ricaricamento
function ordineSalvato(dalLink) {
  try {
    if (dalLink) sessionStorage.setItem(CHIAVE_ORDINE, dalLink)
    return dalLink || sessionStorage.getItem(CHIAVE_ORDINE)
  } catch {
    return dalLink || null
  }
}

const codiceValido = (c) => (typeof c === 'string' && /^[A-Za-z0-9_-]{6,100}$/.test(c) ? c : null)

// Lo studio della visita dal gestionale (chiave o nome, es. «peyron54» o «Via Peyron 54») → studio del sito
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '')
const studioDa = (v) => STUDI.find((s) => norm(v) === norm(s.id) || norm(v) === norm(s.nome) || norm(v).includes(norm(s.id))) ?? null

// Stato della prima visita dell'ordine: verifica | calendario | prenotata | chiusa (link non valido o altro motivo)
// | manuale (il gestionale non ha ancora le API: ci pensa la segreteria) | errore (rete, si riprova) | nessuno
function usePrimaVisita(ordine) {
  const [stato, setStato] = useState(() => ({ stato: ordine ? 'verifica' : 'nessuno' }))
  const [giro, setGiro] = useState(0)

  useEffect(() => {
    if (!ordine) return undefined
    let vivo = true
    setStato({ stato: 'verifica' })
    leggiPrimaVisita(ordine).then(
      (d) => {
        if (!vivo) return
        if (!d?.valido) setStato({ stato: 'chiusa', motivo: d?.motivo })
        else if (d.prenotata) setStato({ stato: 'prenotata', nome: d.nome, visita: d.prenotata })
        else if (d.prenotabile) setStato({ stato: 'calendario', nome: d.nome })
        else setStato({ stato: 'chiusa', nome: d.nome, motivo: d.motivo })
      },
      (e) => {
        if (!vivo) return
        setStato({ stato: [401, 403, 404, 405].includes(e.stato) ? 'manuale' : 'errore' })
      },
    )
    return () => {
      vivo = false
    }
  }, [ordine, giro])

  return { ...stato, riprova: () => setGiro((g) => g + 1) }
}

function Avviso({ titolo, children, wa, azione }) {
  return (
    <section className="g60-wait" aria-live="polite">
      <p className="ckx-eyebrow">Prima visita</p>
      <h2 className="g60-wait__t">{titolo}</h2>
      <p>{children}</p>
      <div className="ckx-ok-actions">
        {azione}
        <a className="ckx-pill" href={waLink(wa)} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp
        </a>
      </div>
    </section>
  )
}

export default function ConfermaPagamentoGpadelOver60() {
  useSeoOfferta(SEO)
  const reduce = useReducedMotion()
  const location = useLocation()
  const navigate = useNavigate()
  // Dal browser (regge il ricaricamento) o, se lo storage è bloccato, dalla navigazione appena fatta
  const [ricevuta] = useState(() => leggiRicevuta(CHIAVE_RICEVUTA) ?? location.state?.ricevuta ?? null)
  const [ordineLink] = useState(() => codiceValido(ordineSalvato(codiceValido(new URLSearchParams(location.search).get('ordine')))))
  const ordine = codiceValido(ricevuta?.ordine) ?? ordineLink
  const pv = usePrimaVisita(ordine)
  const [prenotataOra, setPrenotataOra] = useState(false)
  const nome = ricevuta?.nome ?? pv.nome
  const fatta = prenotataOra || pv.stato === 'prenotata'

  useEffect(() => {
    window.scrollTo({ top: 0 })
    if (ricevuta) traccia(ricevuta)
  }, [ricevuta])

  // Il codice dell'ordine non resta nella barra degli indirizzi (è già salvato per la scheda)
  useEffect(() => {
    if (new URLSearchParams(location.search).has('ordine')) navigate(PAGINA_GRAZIE, { replace: true, state: location.state })
  }, [location.search, location.state, navigate])

  const entra = (delay = 0) => (reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: EASE, delay } })

  const richiesta = { id: `ordine:${ordine}`, tipo: 'primaVisita', pageContext: SLUG }
  const prenotaCon = async (dati) => {
    try {
      return await prenotaPrimaVisita(ordine, dati)
    } catch (e) {
      e.conflitto = e.stato === 409
      throw e
    }
  }
  const visitaIniziale =
    pv.stato === 'prenotata' && pv.visita ? { ...pv.visita, richiestaId: richiesta.id, studioId: studioDa(pv.visita.studio)?.id } : undefined
  const waOrdine = ricevuta ? ` (ordine n. ${ricevuta.numero})` : ''

  let calendario = null
  if (pv.stato === 'verifica') {
    calendario = (
      <p className="ckx-state">
        <Loader2 className="ckx-spin" size={22} aria-hidden="true" /> Preparo il calendario…
      </p>
    )
  } else if (pv.stato === 'calendario' || pv.stato === 'prenotata') {
    calendario = (
      <div className="g60-cal">
        <PrenotaVisita
          richiesta={richiesta}
          prenotaCon={prenotaCon}
          testi={TESTI_CALENDARIO}
          prenotataIniziale={visitaIniziale}
          onPrenotata={() => setPrenotataOra(true)}
        />
      </div>
    )
  } else if (pv.stato === 'manuale') {
    calendario = (
      <Avviso titolo="Fissiamo insieme la prima visita" wa={`Ciao, ho pagato il Welcome Pack GPADEL${waOrdine} e vorrei prenotare la prima visita.`}>
        Ti scriviamo noi su WhatsApp entro un giorno lavorativo per scegliere giorno e ora. Se preferisci, scrivici tu:
        ti rispondiamo subito.
      </Avviso>
    )
  } else if (pv.stato === 'errore') {
    calendario = (
      <Avviso
        titolo="Non riusciamo a caricare il calendario"
        wa={`Ciao, ho pagato il Welcome Pack GPADEL${waOrdine} ma non riesco a prenotare la prima visita dal sito.`}
        azione={
          <button type="button" className="ckx-pill is-ghost" onClick={pv.riprova}>
            <RotateCw size={16} aria-hidden="true" /> Riprova
          </button>
        }
      >
        Controlla la connessione e riprova. Il pagamento è a posto: se il problema resta, scrivici e la fissiamo insieme.
      </Avviso>
    )
  } else if (pv.stato === 'chiusa') {
    calendario = (
      <Avviso titolo={pv.motivo || 'Da qui non si può più prenotare'} wa={`Ciao, ho il Welcome Pack GPADEL${waOrdine} e vorrei prenotare la prima visita.`}>
        Scrivici su WhatsApp o chiamaci al {TELEFONO.testo}: ti troviamo noi un posto.
      </Avviso>
    )
  }

  return (
    <CheckoutShell ambiente={ricevuta?.ambiente} indietro={{ to: PAGINA, testo: 'Torna al Welcome Pack' }} className="g60">
      <section className={`ckx-ok ${ricevuta ? 'is-paid' : ''}`}>
        {ricevuta && !reduce ? <Coriandoli /> : null}

        <motion.div className="ckx-ok-hero" {...entra()}>
          <Passi passo={fatta ? 3 : 2} passi={PASSI} className="is-center" />
          <span className="ckx-ok-badge" aria-hidden="true">
            <i /><i /><i />
            <motion.span
              initial={reduce ? false : { scale: 0.3, rotate: -40, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', duration: 0.9, bounce: 0.45, delay: 0.2 }}
            >
              <Check size={44} strokeWidth={2.8} />
            </motion.span>
          </span>
          {ricevuta ? (
            <>
              <p className="ckx-eyebrow">Pagamento riuscito{ricevuta.stato === 'IN_VERIFICA' ? ' · in accredito' : ''}</p>
              <h1 className="bfx-h ckx-ok-title">
                Grazie {ricevuta.nome},<br /><strong>i tuoi {TRATTAMENTI} trattamenti sono pagati.</strong>
              </h1>
              <p className="ckx-ok-lead">
                Ti abbiamo mandato la conferma a <span className="ckx-ok-mail"><Mail size={15} aria-hidden="true" /> {ricevuta.email}</span>
                <br />{fatta ? 'Ci vediamo in studio!' : 'Ora scegli tu giorno e ora della prima visita.'}
              </p>
            </>
          ) : ordine ? (
            <>
              <p className="ckx-eyebrow">Welcome Pack GPADEL · {EVENTO.nome}</p>
              <h1 className="bfx-h ckx-ok-title">
                {nome ? (
                  <>
                    Ciao {nome},<br /><strong>{fatta ? 'la tua prima visita è fissata.' : 'scegli la tua prima visita.'}</strong>
                  </>
                ) : (
                  <strong>{fatta ? 'La tua prima visita è fissata.' : 'La tua prima visita.'}</strong>
                )}
              </h1>
              <p className="ckx-ok-lead">I tuoi {TRATTAMENTI} trattamenti sono già pagati: in studio non paghi nulla.</p>
            </>
          ) : (
            <>
              <p className="ckx-eyebrow">Welcome Pack GPADEL · {EVENTO.nome}</p>
              <h1 className="bfx-h ckx-ok-title">
                Grazie,<br /><strong>ci vediamo presto.</strong>
              </h1>
              <p className="ckx-ok-lead">
                Se hai appena pagato, nell’email di conferma trovi il link per prenotare la prima visita: guarda anche nello spam.
              </p>
            </>
          )}
        </motion.div>

        {calendario}

        {ricevuta ? (
          <motion.div className="ckx-ok-grid" {...entra(0.2)}>
            <div className="ckx-ok-pass g60-ok-pass">
              <div className="ckx-ok-pass__card">
                <VoucherGpadel pagato sizes="(min-width: 1024px) 420px, 92vw" />
              </div>
              <p className="ckx-ok-pass__cap">
                <b>Il tuo Welcome Pack è attivo.</b> {TRATTAMENTI} trattamenti osteopatici specifici, già pagati.
              </p>
              <div className="ckx-ok-actions">
                <button type="button" className="ckx-pill is-ghost" onClick={() => window.print()}>
                  <Printer size={16} aria-hidden="true" /> Stampa la ricevuta
                </button>
              </div>
            </div>
            <Scontrino r={ricevuta} />
          </motion.div>
        ) : !ordine ? (
          <motion.div className="ckx-done__actions" {...entra(0.2)}>
            <a className="ckx-pill" href={waLink(`Ciao, ho pagato il Welcome Pack GPADEL sul sito e vorrei prenotare la prima visita.`)} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp
            </a>
            <Link className="ckx-pill is-ghost" to={PAGINA_PAGAMENTO}>
              <CreditCard size={16} aria-hidden="true" /> Devi ancora pagare? Vai al pagamento
            </Link>
          </motion.div>
        ) : null}

        <Studi />

        <p className="ckx-ok-help">
          Dubbi? Scrivici su WhatsApp al <b>+39 {TELEFONO.testo}</b>
          <span aria-hidden="true">·</span>
          <Link to="/" className="ckx-link"><ArrowLeft size={15} aria-hidden="true" /> Torna al sito</Link>
        </p>
      </section>
    </CheckoutShell>
  )
}
