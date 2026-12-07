import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Check, Loader2, Mail, MessageCircle, RotateCw, Ticket } from 'lucide-react'
import CheckoutShell from '../../components/checkout/CheckoutShell'
import Passi from '../../components/checkout/Passi'
import { Coriandoli, Studi } from '../../components/checkout/ConfermaKit'
import { prenotaPrimaVisita } from '../../components/checkout/checkoutApi'
import { codiceOrdineValido, ordineDalLink, studioDa, usePrimaVisita } from '../../components/checkout/primaVisitaOrdine'
import { leggiRicevuta } from '../../components/checkout/ricevutaSalvata'
import PrenotaVisita from '../../components/prenota-visita/PrenotaVisita'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import VoucherOmaggio from '../../components/gpadel-trattamento-gratuito/VoucherOmaggio'
import {
  CHIAVE_ATTIVAZIONE,
  CHIAVE_ORDINE,
  ENTRO,
  OSTEOPATI,
  PAGINA,
  PAGINA_ATTIVA,
  PAGINA_GRAZIE,
  SLUG,
  TELEFONO,
  VALORE,
  waLink,
} from '../../components/gpadel-trattamento-gratuito/offerta'
import '../../styles/pages/gpadel-over60.css'
import '../../styles/pages/gpadel-trattamento-gratuito.css'

// Conferma del voucher «Trattamento gratuito» (/lm-gpadel-trattamento-gratuito/grazie) e prenotazione, senza segreteria.
// Ci si arriva in due modi:
//  1. dall'attivazione appena fatta: attivazione in sessionStorage (ricevutaSalvata.js, con il codice dell'ordine).
//     Coriandoli e voucher col timbro «Attivo». Nessuna conversione (Purchase, Google Ads): non c'è un acquisto e chi
//     arriva qui viene da un voucher di carta, non dalle campagne. Resta l'evento Schedule di PrenotaVisita;
//  2. dal link nell'email di conferma, /lm-gpadel-trattamento-gratuito/grazie?ordine=<codice>: per prenotare più tardi
//     o da un altro telefono. Solo il calendario.
// Il calendario è quello della prima visita delle landing (PrenotaVisita), ma prenota sull'ordine del voucher, come il
// Welcome Pack: GET e POST /api/sito/checkout/ordini/<ordine>/prima-visita (logica in checkout/primaVisitaOrdine.js).
// Il gestionale mette la visita su un acquisto FV a sconto totale (0€), non sulla prima visita da 49€.
// Il calendario mostra solo gli orari di Enrico Borgaro, Lorenzo Frizzi e Marco Montin (OSTEOPATI in offerta.js,
// prop osteopati di PrenotaVisita), negli studi dove lavorano, senza nomi: l'osteopata lo sceglie il gestionale fra
// loro (Carlos, 07/12/2026).
// Specifiche: docs/gestionale/trattamento-gratuito-gpadel.md e prima-visita-ordini-online.md.

const PASSI = ['I tuoi dati', 'Conferma', 'Giorno e ora']
const EASE = [0.16, 1, 0.3, 1]

const SEO = {
  path: PAGINA_GRAZIE,
  title: 'Prenota il trattamento · Voucher Mobilitas × GPADEL | Mobilitas',
  description: 'Scegli giorno e ora del tuo trattamento gratuito Mobilitas × GPADEL: prenota online entro il 31.12.2026.',
  ogImage: '/trattamenti/og/spalla_scapola-decubito-laterale_05_orizzontale.jpg',
  ogImageAlt: 'Trattamento osteopatico della spalla nello studio Mobilitas di Torino',
}

// Testi del calendario: niente 49€, niente «paghi in studio». Il prezzo diventa 0€ invece di 90€.
const TESTI_CALENDARIO = {
  kicker: 'Ultimo passo · 1 minuto',
  titolo: (
    <>
      Scegli tu giorno e ora del tuo <span className="mx-accent">trattamento</span>
    </>
  ),
  testo: (
    <>
      È gratuito: scegli lo studio più comodo e l’orario che preferisci. Dura circa un’ora. Prenota entro il {ENTRO}:
      la visita può essere fissata anche dopo.
    </>
  ),
  prezzo: (
    <span className="mx-pv__price" aria-label={`Trattamento gratuito invece di ${VALORE} euro`}>
      <s>{VALORE}€</s>
      <span>0€</span>
    </span>
  ),
  pieno: `In questo studio le prossime tre settimane sono piene. Prova l’altro studio, oppure riprova nei prossimi giorni dal link nell’email di conferma (entro il ${ENTRO}).`,
  cta: 'Prenota il trattamento',
  sotto: 'In studio non paghi nulla: il trattamento è gratuito.',
  dopo: (
    <>
      Il trattamento è gratuito: in studio non paghi nulla. Per spostare l’appuntamento scrivici su WhatsApp o chiamaci
      al {TELEFONO.testo} almeno 24 ore prima.
    </>
  ),
}

function Avviso({ titolo, children, wa, azione }) {
  return (
    <section className="g60-wait" aria-live="polite">
      <p className="ckx-eyebrow">Il tuo trattamento</p>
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

export default function ConfermaGpadelTrattamentoGratuito() {
  useSeoOfferta(SEO)
  const reduce = useReducedMotion()
  const location = useLocation()
  const navigate = useNavigate()
  // Dal browser (regge il ricaricamento) o, se lo storage è bloccato, dalla navigazione appena fatta
  const [attivazione] = useState(() => leggiRicevuta(CHIAVE_ATTIVAZIONE) ?? location.state?.attivazione ?? null)
  const [ordineLink] = useState(() => ordineDalLink(CHIAVE_ORDINE, location.search))
  const ordine = codiceOrdineValido(attivazione?.ordine) ?? ordineLink
  const pv = usePrimaVisita(ordine)
  const [prenotataOra, setPrenotataOra] = useState(false)
  const nome = attivazione?.nome ?? pv.nome
  const fatta = prenotataOra || pv.stato === 'prenotata'

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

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
  const waOrdine = attivazione?.numero ? ` (attivazione n. ${attivazione.numero})` : ''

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
          osteopati={OSTEOPATI}
          onPrenotata={() => setPrenotataOra(true)}
        />
      </div>
    )
  } else if (pv.stato === 'manuale') {
    calendario = (
      <Avviso titolo="Fissiamo insieme il trattamento" wa={`Ciao, ho inserito i miei dati per il trattamento gratuito Mobilitas × GPADEL${waOrdine} e vorrei prenotarlo.`}>
        Ti scriviamo noi su WhatsApp entro un giorno lavorativo per scegliere giorno e ora. Se preferisci, scrivici tu:
        ti rispondiamo subito.
      </Avviso>
    )
  } else if (pv.stato === 'errore') {
    calendario = (
      <Avviso
        titolo="Non riusciamo a caricare il calendario"
        wa={`Ciao, ho inserito i miei dati per il trattamento gratuito Mobilitas × GPADEL${waOrdine} ma non riesco a prenotarlo dal sito.`}
        azione={
          <button type="button" className="ckx-pill is-ghost" onClick={pv.riprova}>
            <RotateCw size={16} aria-hidden="true" /> Riprova
          </button>
        }
      >
        Controlla la connessione e riprova. I tuoi dati li abbiamo già: se il problema resta, scrivici e lo fissiamo insieme.
      </Avviso>
    )
  } else if (pv.stato === 'chiusa') {
    // Il motivo lo scrive il gestionale (es. non prenotato entro il 31.12.2026)
    calendario = (
      <Avviso titolo={pv.motivo || 'Da qui non si può più prenotare'} wa={`Ciao, ho vinto il trattamento gratuito Mobilitas × GPADEL${waOrdine} e vorrei prenotarlo.`}>
        Scrivici su WhatsApp o chiamaci al {TELEFONO.testo}: ti troviamo noi un posto.
      </Avviso>
    )
  }

  return (
    <CheckoutShell
      ambiente={attivazione?.ambiente}
      prova="Ambiente di prova: l’attivazione non è reale."
      indietro={{ to: PAGINA, testo: 'Torna al premio' }}
      className="g60 gtg"
      sicuro="Dati protetti"
    >
      <section className={`ckx-ok ${attivazione ? 'is-paid' : ''}`}>
        {attivazione && !reduce ? <Coriandoli /> : null}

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
          {attivazione ? (
            <>
              <p className="ckx-eyebrow">Dati confermati</p>
              <h1 className="bfx-h ckx-ok-title">
                Grazie {attivazione.nome},<br /><strong>{fatta ? 'il tuo trattamento è fissato.' : 'ora scegli giorno e ora.'}</strong>
              </h1>
              <p className="ckx-ok-lead">
                {attivazione.email ? (
                  <>
                    Ti abbiamo scritto a <span className="ckx-ok-mail"><Mail size={15} aria-hidden="true" /> {attivazione.email}</span>
                    <br />
                  </>
                ) : null}
                {fatta ? 'Ci vediamo in studio: nessun voucher da presentare.' : 'C’è anche il link per prenotare più tardi.'}
              </p>
            </>
          ) : ordine ? (
            <>
              <p className="ckx-eyebrow">Premio Mobilitas × GPADEL</p>
              <h1 className="bfx-h ckx-ok-title">
                {nome ? (
                  <>
                    Ciao {nome},<br /><strong>{fatta ? 'il tuo trattamento è fissato.' : 'scegli il tuo trattamento.'}</strong>
                  </>
                ) : (
                  <strong>{fatta ? 'Il tuo trattamento è fissato.' : 'Il tuo trattamento gratuito.'}</strong>
                )}
              </h1>
              <p className="ckx-ok-lead">Il trattamento è gratuito: in studio non paghi nulla.</p>
            </>
          ) : (
            <>
              <p className="ckx-eyebrow">Premio Mobilitas × GPADEL</p>
              <h1 className="bfx-h ckx-ok-title">
                Grazie,<br /><strong>ci vediamo presto.</strong>
              </h1>
              <p className="ckx-ok-lead">
                Se hai appena inserito i tuoi dati, nell’email che ti abbiamo mandato trovi il link per prenotare il
                trattamento: guarda anche nello spam.
              </p>
            </>
          )}
        </motion.div>

        {calendario}

        {attivazione ? (
          <motion.div className="ckx-ok-pass gtg-ok-pass" {...entra(0.2)}>
            <div className="ckx-ok-pass__card">
              <VoucherOmaggio attivo />
            </div>
            <p className="ckx-ok-pass__cap">
              <b>Il premio è a tuo nome.</b> 1 trattamento osteopatico specifico gratuito
              {attivazione.numero ? <> · n. {attivazione.numero}</> : null}.
            </p>
          </motion.div>
        ) : !ordine ? (
          <motion.div className="ckx-done__actions" {...entra(0.2)}>
            <a className="ckx-pill" href={waLink('Ciao, ho vinto il trattamento gratuito Mobilitas × GPADEL e vorrei prenotarlo.')} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp
            </a>
            <Link className="ckx-pill is-ghost" to={PAGINA_ATTIVA}>
              <Ticket size={16} aria-hidden="true" /> Non hai ancora inserito i tuoi dati? Inizia da qui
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
