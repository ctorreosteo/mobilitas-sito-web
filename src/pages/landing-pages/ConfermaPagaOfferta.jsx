import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Check, CreditCard, Loader2, Mail, MessageCircle, Printer, RotateCw } from 'lucide-react'
import CheckoutShell from '../../components/checkout/CheckoutShell'
import Passi from '../../components/checkout/Passi'
import { Coriandoli, Scontrino, Studi } from '../../components/checkout/ConfermaKit'
import { leggiPrimaVisita, prenotaPrimaVisita } from '../../components/checkout/checkoutApi'
import { leggiRicevuta, segnaTracciata } from '../../components/checkout/ricevutaSalvata'
import PrenotaVisita from '../../components/prenota-visita/PrenotaVisita'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import {
  OG_IMAGE,
  TELEFONO,
  chiaveOrdine,
  chiaveRicevuta,
  paginaGrazie,
  paginaPagamento,
  slugValido,
  stileAccento,
  useOffertaPagina,
  waLink,
} from '../../components/paga-offerta/pagaOfferta'
import { STUDI } from '../../data/studi'
import '../../styles/pages/paga-offerta.css'

// Conferma di un'offerta creata nel gestionale (pagina «Offerte online»): /paga/<slug>/grazie. Come quella del Welcome
// Pack GPADEL (ConfermaPagamentoGpadelOver60.jsx), ma testi e colore arrivano dal gestionale. Ci si arriva:
//  1. dal pagamento appena riuscito: ricevuta in sessionStorage (chiave per offerta). Coriandoli, conversione Meta
//     Purchase (solo pagamenti veri, una volta per ordine), ricevuta;
//  2. dal link dell'email di conferma, /paga/<slug>/grazie?ordine=<codice>, solo per le offerte dove il cliente
//     prenota da solo la prima visita: niente ricevuta né conversioni, solo il calendario.
// Con la prima visita da prenotare (prenotaPrimaVisita) c'è il calendario di sempre (PrenotaVisita) che prenota
// sull'ordine pagato (POST /api/sito/checkout/ordini/<ordine>/prima-visita); senza, i «prossimi passi» dell'offerta.

const EASE = [0.16, 1, 0.3, 1]

const tracciati = new Set()

function traccia(chiave, fallback, nome) {
  const r = leggiRicevuta(chiave) ?? fallback
  if (!r || r.tracciata || r.ambiente !== 'LIVE' || typeof window === 'undefined' || tracciati.has(r.numero)) return
  tracciati.add(r.numero)
  segnaTracciata(chiave)
  if (window.fbq) {
    window.fbq('track', 'Purchase', { value: Number(r.importo), currency: 'EUR', content_name: nome || r.descrizione }, { eventID: `ordine-${r.numero}` })
  }
}

function ordineSalvato(chiave, dalLink) {
  try {
    if (dalLink) sessionStorage.setItem(chiave, dalLink)
    return dalLink || sessionStorage.getItem(chiave)
  } catch {
    return dalLink || null
  }
}

const codiceValido = (c) => (typeof c === 'string' && /^[A-Za-z0-9_-]{6,100}$/.test(c) ? c : null)
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '')
const studioDa = (v) => STUDI.find((s) => norm(v) === norm(s.id) || norm(v) === norm(s.nome) || norm(v).includes(norm(s.id))) ?? null

// Prima visita dell'ordine: verifica | calendario | prenotata | chiusa | errore | nessuno
function usePrimaVisita(ordine, attiva) {
  const [stato, setStato] = useState(() => ({ stato: ordine && attiva ? 'verifica' : 'nessuno' }))
  const [giro, setGiro] = useState(0)

  useEffect(() => {
    if (!ordine || !attiva) {
      setStato({ stato: 'nessuno' })
      return undefined
    }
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
      () => vivo && setStato({ stato: 'errore' }),
    )
    return () => {
      vivo = false
    }
  }, [ordine, attiva, giro])

  return { ...stato, riprova: () => setGiro((g) => g + 1) }
}

function Avviso({ titolo, children, wa, azione }) {
  return (
    <section className="pgo-wait" aria-live="polite">
      <p className="ckx-eyebrow">Prima visita</p>
      <h2 className="pgo-wait__t">{titolo}</h2>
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

function ProssimiPassi({ passi }) {
  return (
    <section className="ckx-ok-path" aria-labelledby="pgo-next-t">
      <p className="ckx-eyebrow" id="pgo-next-t">Cosa succede ora</p>
      <ol>
        {passi.map((p, i) => (
          <motion.li key={p} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6, ease: EASE, delay: i * 0.1 }}>
            <span className="ckx-ok-path__ico"><Check size={20} aria-hidden="true" /><em>{i + 1}</em></span>
            <b>{p}</b>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}

export default function ConfermaPagaOfferta() {
  const slug = slugValido(useParams().slug) || ''
  const reduce = useReducedMotion()
  const location = useLocation()
  const navigate = useNavigate()
  const pagina = useOffertaPagina(slug || null)
  const offerta = pagina.offerta
  const p = offerta?.pagina || {}
  const chiave = chiaveRicevuta(slug)
  const [ricevuta] = useState(() => leggiRicevuta(chiave) ?? location.state?.ricevuta ?? null)
  const [ordineLink] = useState(() => codiceValido(ordineSalvato(chiaveOrdine(slug), codiceValido(new URLSearchParams(location.search).get('ordine')))))
  const ordine = codiceValido(ricevuta?.ordine) ?? ordineLink
  const conPrimaVisita = Boolean(offerta?.prenotaPrimaVisita)
  const pv = usePrimaVisita(ordine, conPrimaVisita)
  const [prenotataOra, setPrenotataOra] = useState(false)
  const fatta = prenotataOra || pv.stato === 'prenotata'
  const nome = ricevuta?.nome ?? pv.nome
  const nomeOfferta = offerta?.nome ?? ricevuta?.descrizione ?? 'la tua offerta'

  const seo = useMemo(
    () => ({
      path: paginaGrazie(slug),
      title: `Pagamento riuscito · ${offerta?.nome ?? 'Mobilitas'} | Mobilitas`,
      description: 'Il tuo pagamento è confermato.',
      ogImage: OG_IMAGE,
      ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
    }),
    [slug, offerta?.nome],
  )
  useSeoOfferta(seo)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    if (ricevuta && offerta) traccia(chiave, ricevuta, offerta.nome)
  }, [ricevuta, offerta, chiave])

  // Il codice dell'ordine non resta nella barra degli indirizzi (è già salvato per la scheda)
  useEffect(() => {
    if (new URLSearchParams(location.search).has('ordine')) navigate(paginaGrazie(slug), { replace: true, state: location.state })
  }, [location.search, location.state, navigate, slug])

  const entra = (delay = 0) => (reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: EASE, delay } })

  const richiesta = { id: `ordine:${ordine}`, tipo: 'primaVisita', pageContext: `paga-${slug}` }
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

  const testiCalendario = {
    kicker: 'Ultimo passo · 1 minuto',
    titolo: (
      <>
        Scegli tu giorno e ora della <span className="mx-accent">prima visita</span>
      </>
    ),
    testo: <>È già tutto pagato: scegli lo studio più comodo e l’orario che preferisci.</>,
    prezzo: null,
    pieno: 'In questo studio le prossime tre settimane sono piene. Prova l’altro studio, oppure prenota più avanti dal link nell’email di conferma.',
    cta: 'Prenota la prima visita',
    sotto: 'In studio non paghi nulla: è già tutto pagato.',
    dopo: (
      <>
        È già tutto pagato: in studio non paghi nulla. Per spostare un appuntamento scrivici su WhatsApp o chiamaci al {TELEFONO.testo} almeno 24 ore prima.
      </>
    ),
  }

  let calendario = null
  if (conPrimaVisita && ordine) {
    if (pv.stato === 'verifica') {
      calendario = <p className="ckx-state"><Loader2 className="ckx-spin" size={22} aria-hidden="true" /> Preparo il calendario…</p>
    } else if (pv.stato === 'calendario' || pv.stato === 'prenotata') {
      calendario = (
        <div className="pgo-cal">
          <PrenotaVisita richiesta={richiesta} prenotaCon={prenotaCon} testi={testiCalendario} prenotataIniziale={visitaIniziale} onPrenotata={() => setPrenotataOra(true)} />
        </div>
      )
    } else if (pv.stato === 'errore') {
      calendario = (
        <Avviso
          titolo="Non riusciamo a caricare il calendario"
          wa={`Ciao, ho pagato ${nomeOfferta}${waOrdine} ma non riesco a prenotare la prima visita dal sito.`}
          azione={<button type="button" className="ckx-pill is-ghost" onClick={pv.riprova}><RotateCw size={16} aria-hidden="true" /> Riprova</button>}
        >
          Controlla la connessione e riprova. Il pagamento è a posto: se il problema resta, scrivici e la fissiamo insieme.
        </Avviso>
      )
    } else if (pv.stato === 'chiusa') {
      calendario = (
        <Avviso titolo={pv.motivo || 'Da qui non si può più prenotare'} wa={`Ciao, ho pagato ${nomeOfferta}${waOrdine} e vorrei prenotare la prima visita.`}>
          Scrivici su WhatsApp o chiamaci al {TELEFONO.testo}: ti troviamo noi un posto.
        </Avviso>
      )
    }
  }

  const passi = ['I tuoi dati', 'Pagamento', conPrimaVisita ? 'Prima visita' : 'Fatto']
  const titoloPagato = p.titoloGrazie || 'è tutto pagato.'

  return (
    <CheckoutShell ambiente={ricevuta?.ambiente} indietro={{ to: '/', testo: 'Torna al sito' }} className="pgo" style={stileAccento(p.colore)}>
      <section className={`ckx-ok ${ricevuta ? 'is-paid' : ''}`}>
        {ricevuta && !reduce ? <Coriandoli /> : null}

        <motion.div className="ckx-ok-hero" {...entra()}>
          <Passi passo={!conPrimaVisita || fatta ? 3 : 2} passi={passi} className="is-center" />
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
                Grazie {ricevuta.nome},<br /><strong>{titoloPagato}</strong>
              </h1>
              <p className="ckx-ok-lead">
                {p.testoGrazie || (
                  <>Ti abbiamo mandato la conferma a <span className="ckx-ok-mail"><Mail size={15} aria-hidden="true" /> {ricevuta.email}</span></>
                )}
                {conPrimaVisita ? <><br />{fatta ? 'Ci vediamo in studio!' : 'Ora scegli tu giorno e ora della prima visita.'}</> : null}
              </p>
            </>
          ) : ordine && conPrimaVisita ? (
            <>
              <p className="ckx-eyebrow">{nomeOfferta}</p>
              <h1 className="bfx-h ckx-ok-title">
                {nome ? <>Ciao {nome},<br /></> : null}
                <strong>{fatta ? 'la tua prima visita è fissata.' : 'scegli la tua prima visita.'}</strong>
              </h1>
              <p className="ckx-ok-lead">È già tutto pagato: in studio non paghi nulla.</p>
            </>
          ) : (
            <>
              <p className="ckx-eyebrow">{offerta?.nome ?? 'Studio Mobilitas'}</p>
              <h1 className="bfx-h ckx-ok-title">Grazie,<br /><strong>ci vediamo presto.</strong></h1>
              <p className="ckx-ok-lead">
                {conPrimaVisita
                  ? 'Se hai appena pagato, nell’email di conferma trovi il link per prenotare la prima visita: guarda anche nello spam.'
                  : 'Se hai appena pagato, trovi tutti i dettagli nell’email di conferma: guarda anche nello spam.'}
              </p>
            </>
          )}
        </motion.div>

        {pagina.stato === 'carica' && ordine ? (
          <p className="ckx-state"><Loader2 className="ckx-spin" size={22} aria-hidden="true" /> Un attimo…</p>
        ) : null}

        {calendario}

        {!conPrimaVisita && p.prossimiPassi?.length ? <ProssimiPassi passi={p.prossimiPassi} /> : null}

        {ricevuta ? (
          <motion.div className="ckx-ok-grid" {...entra(0.2)}>
            <div className="ckx-ok-pass">
              {pagina.immagine ? (
                <div className="pgo-sum__img"><img src={pagina.immagine} alt={p.immagineAlt || ''} /></div>
              ) : null}
              <p className="ckx-ok-pass__cap"><b>{nomeOfferta}</b> è pagata.</p>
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
            <a className="ckx-pill" href={waLink(`Ciao, ho pagato ${nomeOfferta} sul sito.`)} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp
            </a>
            {slug ? (
              <Link className="ckx-pill is-ghost" to={paginaPagamento(slug)}>
                <CreditCard size={16} aria-hidden="true" /> Devi ancora pagare? Vai al pagamento
              </Link>
            ) : null}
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
