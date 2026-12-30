import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, CalendarHeart, Check, CreditCard, Mail, MessageCircle, PhoneCall, Printer, Sparkles } from 'lucide-react'
import CheckoutShell from '../../components/checkout/CheckoutShell'
import Passi from '../../components/checkout/Passi'
import { Coriandoli, Scontrino, Studi } from '../../components/checkout/ConfermaKit'
import { leggiRicevuta, segnaTracciata } from '../../components/checkout/ricevutaSalvata'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import { CHIAVE_RICEVUTA, OG_IMAGE, PATH, PATH_GRAZIE, PATH_PAGAMENTO, TRATTAMENTI, waLink } from '../../components/fine-anno-2026/offerta'
import '../../styles/pages/fine-anno-2026.css'

// Conferma dell'offerta di fine anno 2026 (/fine-anno-2026/grazie), con la ricevuta lasciata in sessionStorage dal
// pagamento. Meta Purchase una volta per ordine e solo per i pagamenti veri. Senza ricevuta: ringraziamento generico.

const EASE = [0.16, 1, 0.3, 1]

const SEO = {
  path: PATH_GRAZIE,
  title: 'Pagamento riuscito · Offerta di fine anno Mobilitas',
  description: 'I tuoi 10 trattamenti di fine anno sono confermati.',
  ogImage: OG_IMAGE,
  ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
}

const PASSI = [
  { icona: PhoneCall, titolo: 'Prenoti il primo trattamento', testo: 'Quando vuoi: in autonomia, oppure con la segreteria al 351 819 8457.' },
  { icona: CalendarHeart, titolo: 'Fissi gli altri', testo: 'Con il tuo osteopata, al ritmo adatto a come stai. Non scadono.' },
  { icona: Sparkles, titolo: 'Ti prendi cura del tuo 2027', testo: `${TRATTAMENTI} trattamenti in uno dei nostri due studi a Torino.` },
]

const tracciati = new Set()

function traccia(fallback) {
  const r = leggiRicevuta(CHIAVE_RICEVUTA) ?? fallback
  if (!r || r.tracciata || r.ambiente !== 'LIVE' || tracciati.has(r.numero)) return
  tracciati.add(r.numero)
  segnaTracciata(CHIAVE_RICEVUTA)
  if (window.fbq) {
    window.fbq('track', 'Purchase', { value: Number(r.importo), currency: 'EUR', content_name: 'Fine anno 2026 10 trattamenti' }, { eventID: `ordine-${r.numero}` })
  }
}

export default function ConfermaFineAnno2026() {
  useSeoOfferta(SEO)
  const reduce = useReducedMotion()
  const location = useLocation()
  const [ricevuta] = useState(() => leggiRicevuta(CHIAVE_RICEVUTA) ?? location.state?.ricevuta ?? null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    if (ricevuta) traccia(ricevuta)
  }, [ricevuta])

  const entra = (delay = 0) => (reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: EASE, delay } })

  return (
    <CheckoutShell ambiente={ricevuta?.ambiente} indietro={{ to: PATH, testo: "Torna all'offerta" }}>
      <section className={`ckx-ok ${ricevuta ? 'is-paid' : ''}`}>
        {ricevuta && !reduce ? <Coriandoli /> : null}
        <motion.div className="ckx-ok-hero" {...entra()}>
          <Passi passo={3} className="is-center" />
          <span className="ckx-ok-badge" aria-hidden="true"><i /><i /><i /><span><Check size={44} strokeWidth={2.8} /></span></span>
          <p className="ckx-eyebrow">
            {ricevuta ? `Pagamento riuscito${ricevuta.stato === 'IN_VERIFICA' ? ' · in accredito' : ''}` : 'Offerta di fine anno'}
          </p>
          <h1 className="bfx-h ckx-ok-title">
            Grazie{ricevuta?.nome ? ` ${ricevuta.nome}` : ''},<br />
            <strong>{ricevuta ? `i tuoi ${TRATTAMENTI} trattamenti sono confermati.` : 'ci vediamo nel 2027.'}</strong>
          </h1>
          <p className="ckx-ok-lead">
            {ricevuta?.email ? (
              <>Ti abbiamo mandato la conferma a <span className="ckx-ok-mail"><Mail size={15} aria-hidden="true" /> {ricevuta.email}</span><br />Se non la trovi, guarda nello spam.</>
            ) : ricevuta ? (
              <>Nella tua scheda non abbiamo un’email a cui mandare la conferma: stampa la ricevuta qui sotto, oppure scrivici.</>
            ) : (
              <>Se hai appena pagato, ti abbiamo mandato l’email di conferma con il numero dell’ordine.</>
            )}
          </p>
        </motion.div>

        {ricevuta ? (
          <motion.div className="ckx-ok-grid" {...entra(0.2)}>
            <div className="ckx-ok-pass">
              <img className="fa-ck-foto" src="/trattamenti/web/pancia_addome-supino_07_orizzontale-900.jpg" alt="" />
              <div className="ckx-ok-actions">
                <button type="button" className="ckx-pill is-ghost" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Stampa la ricevuta</button>
                <a className="ckx-pill" href={waLink(`Ciao, ho appena acquistato l’offerta di fine anno (ordine n. ${ricevuta.numero}).`)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp</a>
              </div>
            </div>
            <Scontrino r={ricevuta} />
          </motion.div>
        ) : (
          <motion.div className="ckx-done__actions" {...entra(0.2)}>
            <a className="ckx-pill" href={waLink('Ciao, ho pagato l’offerta di fine anno sul sito e vorrei una conferma.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /> Scrivici su WhatsApp</a>
            <Link className="ckx-pill is-ghost" to={PATH_PAGAMENTO}><CreditCard size={16} aria-hidden="true" /> Devi ancora pagare? Vai al pagamento</Link>
          </motion.div>
        )}

        <section className="ckx-ok-path" aria-labelledby="fa-ok-path">
          <p className="ckx-eyebrow" id="fa-ok-path">Cosa succede ora</p>
          <ol>
            {PASSI.map((p, i) => {
              const Icona = p.icona
              return (
                <li key={p.titolo}>
                  <span className="ckx-ok-path__ico"><Icona size={20} aria-hidden="true" /><em>{i + 1}</em></span>
                  <b>{p.titolo}</b>
                  <span>{p.testo}</span>
                </li>
              )
            })}
          </ol>
        </section>
        <Studi />
        <p className="ckx-ok-help"><Link to="/" className="ckx-link"><ArrowLeft size={15} aria-hidden="true" /> Torna al sito</Link></p>
      </section>
    </CheckoutShell>
  )
}
