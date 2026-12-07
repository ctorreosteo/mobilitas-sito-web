import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Check, MessageCircle, Ticket } from 'lucide-react'
import CheckoutShell from '../../components/checkout/CheckoutShell'
import Passi from '../../components/checkout/Passi'
import { Coriandoli, Studi } from '../../components/checkout/ConfermaKit'
import PrenotaVisita from '../../components/prenota-visita/PrenotaVisita'
import { prenotataDi } from '../../components/prenota-visita/whatsappConferma'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import VoucherOmaggio from '../../components/gpadel-trattamento-gratuito/VoucherOmaggio'
import { leggiRichiesta } from '../../components/gpadel-trattamento-gratuito/richiesta'
import {
  CODICE_SCONTO,
  ENTRO,
  OSTEOPATI,
  PAGINA,
  PAGINA_ATTIVA,
  PAGINA_GRAZIE,
  TELEFONO,
  VALORE,
  waLink,
} from '../../components/gpadel-trattamento-gratuito/offerta'
import '../../styles/pages/gpadel-over60.css'
import '../../styles/pages/gpadel-trattamento-gratuito.css'

// Conferma dei dati e prenotazione del trattamento gratuito (/lm-gpadel-trattamento-gratuito/grazie), senza segreteria.
// Ci si arriva da /attiva, con la richiesta appena creata (sessionStorage o stato della navigazione: id e token).
// Il calendario è quello della prima visita delle landing (PrenotaVisita, POST /api/sito/prenotazione sulla richiesta),
// con due aggiunte:
//  - osteopati: solo Borgaro, Frizzi e Montin (Riccardo, 07/12/2026), negli studi dove lavorano, senza nomi:
//    l'osteopata lo sceglie il gestionale fra loro;
//  - datiPrenotazione: il codice GPADELGRATUITO, per la FV a 0€ invece di quella da 49€ (COUPON49). Al 07/12 il
//    gestionale lo ignora e la segreteria lo applica a mano; quando lo leggerà (opzione B della specifica), finiti i 3
//    utilizzi risponderà 400 col messaggio, che compare nel calendario.
// Senza la richiesta (link aperto a mano, altra scheda) la pagina non ha niente da prenotare: rimanda a /attiva e a
// WhatsApp. Nessuna conversione (Purchase, Google Ads): non c'è un acquisto e chi arriva qui viene da un voucher di
// carta. Resta l'evento Schedule di PrenotaVisita. Specifica: docs/gestionale/trattamento-gratuito-gpadel.md.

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
  pieno: 'In questo studio le prossime tre settimane sono piene. Prova l’altro studio, oppure scrivici su WhatsApp: ti troviamo noi un posto.',
  cta: 'Prenota il trattamento',
  sotto: 'In studio non paghi nulla: il trattamento è gratuito.',
  dopo: (
    <>
      Ti arriva la conferma su WhatsApp. Il trattamento è gratuito: in studio non paghi nulla. Per spostare
      l’appuntamento scrivici su WhatsApp o chiamaci al {TELEFONO.testo} almeno 24 ore prima.
    </>
  ),
}

export default function ConfermaGpadelTrattamentoGratuito() {
  useSeoOfferta(SEO)
  const reduce = useReducedMotion()
  const location = useLocation()
  // Dal browser (regge il ricaricamento) o, se lo storage è bloccato, dalla navigazione appena fatta
  const [richiesta] = useState(() => leggiRichiesta() ?? location.state?.richiesta ?? null)
  const [fatta, setFatta] = useState(() => Boolean(prenotataDi(richiesta)))

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  const entra = (delay = 0) => (reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: EASE, delay } })

  return (
    <CheckoutShell indietro={{ to: PAGINA, testo: 'Torna al premio' }} className="g60 gtg" sicuro="Dati protetti">
      <section className={`ckx-ok ${richiesta ? 'is-paid' : ''}`}>
        {richiesta && !reduce ? <Coriandoli /> : null}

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
          {richiesta ? (
            <>
              <p className="ckx-eyebrow">Dati ricevuti</p>
              <h1 className="bfx-h ckx-ok-title">
                Grazie {richiesta.nome},<br /><strong>{fatta ? 'il tuo trattamento è fissato.' : 'ora scegli giorno e ora.'}</strong>
              </h1>
              <p className="ckx-ok-lead">
                {fatta
                  ? 'Ti arriva la conferma su WhatsApp. Ci vediamo in studio: nessun voucher da presentare.'
                  : 'Scegli lo studio, il giorno e l’ora che preferisci: ci vuole un minuto.'}
              </p>
            </>
          ) : (
            <>
              <p className="ckx-eyebrow">Premio Mobilitas × GPADEL</p>
              <h1 className="bfx-h ckx-ok-title">
                Prenota il tuo<br /><strong>trattamento gratuito.</strong>
              </h1>
              <p className="ckx-ok-lead">
                Per scegliere giorno e ora inizia dai tuoi dati: ci vogliono pochi minuti. Se hai già lasciato i tuoi dati
                e non hai prenotato, scrivici su WhatsApp: lo fissiamo insieme.
              </p>
            </>
          )}
        </motion.div>

        {richiesta ? (
          <div className="g60-cal">
            <PrenotaVisita
              richiesta={richiesta}
              testi={TESTI_CALENDARIO}
              osteopati={OSTEOPATI}
              datiPrenotazione={{ codiceSconto: CODICE_SCONTO }}
              onPrenotata={() => setFatta(true)}
            />
          </div>
        ) : null}

        {richiesta ? (
          <motion.div className="ckx-ok-pass gtg-ok-pass" {...entra(0.2)}>
            <div className="ckx-ok-pass__card">
              <VoucherOmaggio attivo />
            </div>
            <p className="ckx-ok-pass__cap">
              <b>Il premio è a tuo nome.</b> 1 trattamento osteopatico specifico gratuito.
            </p>
          </motion.div>
        ) : (
          <motion.div className="ckx-done__actions" {...entra(0.2)}>
            <Link className="ckx-pill" to={PAGINA_ATTIVA}>
              <Ticket size={16} aria-hidden="true" /> Inizia dai tuoi dati
            </Link>
            <a className="ckx-pill is-ghost" href={waLink('Ciao, ho vinto il trattamento gratuito Mobilitas × GPADEL e vorrei prenotarlo.')} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp
            </a>
          </motion.div>
        )}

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
