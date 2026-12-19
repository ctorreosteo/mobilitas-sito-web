import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, CreditCard, Gift, Mail, MessageCircle, PenLine, PhoneCall, Printer } from 'lucide-react'
import CheckoutShell from '../../components/checkout/CheckoutShell'
import Passi from '../../components/checkout/Passi'
import { Scontrino, Studi } from '../../components/checkout/ConfermaKit'
import { leggiRicevuta, segnaTracciata } from '../../components/checkout/ricevutaSalvata'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import Neve from '../../components/natale-2026/Neve'
import { Fiocco } from '../../components/natale-2026/Decori'
import {
  CHIAVE_RICEVUTA,
  EMAIL_STUDIO,
  OG_IMAGE,
  PATH,
  PATH_GRAZIE,
  PATH_PAGAMENTO,
  PRENOTA,
  PRENOTAZIONI_DAL,
  SCADENZA_LETTERA_TESTO,
  TRATTAMENTI,
  VALIDITA_TESTO,
  leggiRegalo,
  mailLettera,
  nomeCompleto,
  waLink,
} from '../../components/natale-2026/offerta'
import '../../styles/pages/natale-2026.css'

// Conferma del regalo di Natale 2026 (/natale-2026/grazie): ci porta il pagamento riuscito, con la ricevuta in
// sessionStorage (chiave propria). Con la ricevuta: neve, ricevuta a scontrino, chi riceve il regalo, cosa succede
// ora (lettera, personalizzazione entro il 22/12 alle 23:59, contatto per prenotare dal 4/1/2027) e, una volta sola per ordine e solo per
// i pagamenti veri, la conversione Meta Purchase. Senza ricevuta: un ringraziamento generico.

const EASE = [0.16, 1, 0.3, 1]

const SEO = {
  path: PATH_GRAZIE,
  title: 'Regalo confermato · Natale Mobilitas',
  description: 'Il tuo regalo di Natale è confermato.',
  ogImage: OG_IMAGE,
  ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
}

const tracciati = new Set()

function traccia(fallback) {
  const r = leggiRicevuta(CHIAVE_RICEVUTA) ?? fallback
  if (!r || r.tracciata || r.ambiente !== 'LIVE' || typeof window === 'undefined' || tracciati.has(r.numero)) return
  tracciati.add(r.numero)
  segnaTracciata(CHIAVE_RICEVUTA)
  window.fbq?.('track', 'Purchase', { value: Number(r.importo), currency: 'EUR', content_name: 'Natale 2026 regalo' }, { eventID: `ordine-${r.numero}` })
}

export default function ConfermaNatale2026() {
  useSeoOfferta(SEO)
  const reduce = useReducedMotion()
  const location = useLocation()
  const [ricevuta] = useState(() => leggiRicevuta(CHIAVE_RICEVUTA) ?? location.state?.ricevuta ?? null)
  const [regalo] = useState(leggiRegalo)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    if (ricevuta) traccia(ricevuta)
  }, [ricevuta])

  const entra = (delay = 0) => (reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: EASE, delay } })
  const nomi = regalo?.destinatari.map((d) => d.nome).join(' e ')
  const prenotaLui = regalo?.destinatari.some((d) => d.prenota === PRENOTA.LUI)
  const prenotaIo = regalo?.destinatari.some((d) => d.prenota === PRENOTA.IO)

  const passi = [
    { I: Mail, t: 'Ti mandiamo la lettera', s: 'Per email: stampala e mettila sotto l’albero, oppure consegnala a mano.' },
    {
      I: PenLine,
      t: 'Vuoi scriverla tu?',
      s: (
        <>
          Mandaci il testo a <a className="nat-link" href={mailLettera(nomi)}>{EMAIL_STUDIO}</a> entro {SCADENZA_LETTERA_TESTO}. Senza testo, mandiamo la nostra lettera di auguri.
        </>
      ),
    },
    {
      I: PhoneCall,
      t: `Da ${PRENOTAZIONI_DAL} si prenota`,
      s: prenotaLui && prenotaIo
        ? 'Contattiamo su WhatsApp o al telefono chi prenota da sé, e te per chi prenoti tu. Prima non sveliamo niente.'
        : prenotaIo
          ? 'Ti contattiamo noi per fissare i trattamenti a suo nome.'
          : 'Lo contattiamo noi, su WhatsApp o al telefono, per fissare il primo trattamento. Prima non sveliamo niente.',
    },
    { I: Gift, t: 'Tempo per usarli', s: `I trattamenti valgono fino al ${VALIDITA_TESTO}.` },
  ]

  return (
    <CheckoutShell ambiente={ricevuta?.ambiente} indietro={{ to: PATH, testo: 'Torna al regalo' }} className="nat-ck" sicuro="Pagamento sicuro">
      {ricevuta ? <Neve className="nat-snow is-ck" /> : null}
      <section className={`ckx-ok ${ricevuta ? 'is-paid' : ''}`}>
        <motion.div className="ckx-ok-hero" {...entra()}>
          <Passi passo={3} className="is-center" />
          <span className="nat-ok-gift" aria-hidden="true">
            <motion.span
              initial={reduce ? false : { scale: 0.3, rotate: -30, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', duration: 0.9, bounce: 0.5, delay: 0.2 }}
            >
              <Gift size={46} strokeWidth={2} />
            </motion.span>
          </span>
          {ricevuta ? (
            <>
              <p className="ckx-eyebrow">Regalo confermato{ricevuta.stato === 'IN_VERIFICA' ? ' · in accredito' : ''}</p>
              <h1 className="bfx-h ckx-ok-title">
                Grazie {ricevuta.nome},<br /><strong>{nomi ? `il regalo per ${nomi} è pronto.` : 'il tuo regalo è pronto.'}</strong>
              </h1>
              <p className="ckx-ok-lead">
                Ti abbiamo mandato la conferma a <span className="ckx-ok-mail"><Mail size={15} aria-hidden="true" /> {ricevuta.email}</span>
                <br />Se non la trovi, guarda nello spam.
              </p>
            </>
          ) : (
            <>
              <p className="ckx-eyebrow">Natale 2026 · {TRATTAMENTI} trattamenti</p>
              <h1 className="bfx-h ckx-ok-title">Grazie,<br /><strong>e buon Natale.</strong></h1>
              <p className="ckx-ok-lead">Se hai appena pagato, ti abbiamo mandato l’email di conferma con il numero dell’ordine: guarda anche nello spam.</p>
            </>
          )}
        </motion.div>

        {ricevuta ? (
          <motion.div className="ckx-ok-grid" {...entra(0.2)}>
            <div className="ckx-ok-pass">
              {regalo ? (
                <div className="nat-ok-card">
                  <p className="ckx-eyebrow"><Fiocco size={14} /> Chi riceve il regalo</p>
                  <ul className="nat-ck-people">
                    {regalo.destinatari.map((d, i) => (
                      <li key={i}>
                        <span className="nat-ck-people__ico"><Gift size={16} aria-hidden="true" /></span>
                        <span>
                          <b>{nomeCompleto(d)}</b>
                          <small>{d.trattamenti} trattamenti · {d.prenota === PRENOTA.LUI ? 'prenota da sé' : 'prenoti tu a suo nome'}</small>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="ckx-ok-actions">
                <button type="button" className="ckx-pill is-ghost" onClick={() => window.print()}>
                  <Printer size={16} aria-hidden="true" /> Stampa la ricevuta
                </button>
                <a className="ckx-pill" href={waLink(`Ciao, ho appena regalato i trattamenti di Natale (ordine n. ${ricevuta.numero}).`)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp
                </a>
              </div>
            </div>
            <Scontrino r={ricevuta} />
          </motion.div>
        ) : (
          <motion.div className="ckx-done__actions" {...entra(0.2)}>
            <a className="ckx-pill" href={waLink('Ciao, ho pagato il regalo di Natale sul sito e vorrei una conferma.')} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp
            </a>
            <Link className="ckx-pill is-ghost" to={PATH_PAGAMENTO}>
              <CreditCard size={16} aria-hidden="true" /> Devi ancora pagare? Vai al pagamento
            </Link>
          </motion.div>
        )}

        <section className="ckx-ok-path" aria-labelledby="nat-ok-path-t">
          <p className="ckx-eyebrow" id="nat-ok-path-t">Cosa succede ora</p>
          <ol>
            {passi.map((p, i) => {
              const Icona = p.I
              return (
                <motion.li key={p.t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6, ease: EASE, delay: i * 0.1 }}>
                  <span className="ckx-ok-path__ico"><Icona size={20} aria-hidden="true" /><em>{i + 1}</em></span>
                  <b>{p.t}</b>
                  <span>{p.s}</span>
                </motion.li>
              )
            })}
          </ol>
        </section>
        <Studi />

        <p className="ckx-ok-help">
          Dubbi? Scrivici su WhatsApp al <b>+39 351 819 8457</b>
          <span aria-hidden="true">·</span>
          <Link to="/" className="ckx-link"><ArrowLeft size={15} aria-hidden="true" /> Torna al sito</Link>
        </p>
      </section>
    </CheckoutShell>
  )
}
