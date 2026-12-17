import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Gift, Mail, Pencil, PhoneCall, ShieldCheck, Sparkles, Star, UserRound } from 'lucide-react'
import { RECENSIONI_TOTALI } from '../../data/studi'
import CheckoutOfferta from '../../components/checkout/CheckoutOfferta'
import CheckoutShell from '../../components/checkout/CheckoutShell'
import StatoCheckout from '../../components/checkout/StatoCheckout'
import { euro } from '../../components/checkout/formato'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import {
  CHIAVE_RICEVUTA,
  CODICE_OFFERTA,
  OG_IMAGE,
  PATH,
  PATH_GRAZIE,
  PATH_PAGAMENTO,
  PRENOTA,
  PRENOTAZIONI_DAL,
  PREZZO,
  PREZZO_PIENO,
  TRATTAMENTI,
  VALIDITA_TESTO,
  leggiRegalo,
  nomeCompleto,
} from '../../components/natale-2026/offerta'
import '../../styles/pages/natale-2026.css'

// Pagamento del regalo di Natale 2026 (/natale-2026/pagamento). Ci porta il modulo «Prepara il regalo» della landing,
// che lascia il regalo in sessionStorage (chi lo riceve, chi prenota): senza regalo si torna alla landing.
// Form e metodi sono quelli comuni (components/checkout/CheckoutOfferta.jsx), solo carta e PayPal; il regalo parte
// col campo `regalo` dell'ordine (datiExtra). Prezzo e disponibilità li decide il gestionale (offerta NATALE_2026).
// Cosa ne fa il gestionale: docs/gestionale/natale-2026.md.

const METODI = ['CARTA', 'PAYPAL']
const INDIETRO = { to: `${PATH}#regalo`, testo: 'Torna al regalo' }

const SEO = {
  path: PATH_PAGAMENTO,
  title: 'Pagamento · Il regalo di Natale Mobilitas',
  description: `Paga online il regalo di Natale: ${TRATTAMENTI} trattamenti osteopatici per un genitore, un nonno o una persona cara, con carta o PayPal.`,
  ogImage: OG_IMAGE,
  ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
}

function Riepilogo({ offerta, regalo }) {
  const importo = offerta?.importo ?? PREZZO
  return (
    <aside className="ckx-sum nat-ck-sum" aria-label="Riepilogo del regalo">
      <div className="nat-ck-sum__gift" aria-hidden="true">
        <span className="nat-ck-sum__box"><Gift size={34} /></span>
      </div>
      <div className="ckx-sum__head">
        <p className="ckx-eyebrow">Il tuo regalo</p>
        <span className="ckx-save">Risparmi {euro(PREZZO_PIENO - importo)}</span>
      </div>
      <h2 className="ckx-sum__title">Natale 2026</h2>

      {/* Cosa regali: il cuore del riepilogo, ben in vista */}
      <div className="nat-ck-what">
        <span className="nat-ck-what__ico"><Sparkles size={22} aria-hidden="true" /></span>
        <span className="nat-ck-what__txt">
          <b>{TRATTAMENTI} trattamenti osteopatici</b>
          <small>da un’ora ciascuno · validi fino al {VALIDITA_TESTO}</small>
        </span>
      </div>

      {/* A chi lo regali, con il tasto per cambiarlo */}
      <div className="nat-ck-who">
        <p className="nat-ck-who__label">A chi lo regali</p>
        <Link to={`${PATH}#regalo`} className="nat-ck-edit"><Pencil size={14} aria-hidden="true" /> Modifica</Link>
      </div>
      <ul className="nat-ck-people">
        {regalo.destinatari.map((d, i) => (
          <li key={i}>
            <span className="nat-ck-people__ico"><UserRound size={16} aria-hidden="true" /></span>
            <span>
              <b>{nomeCompleto(d)}</b>
              <small>
                {d.trattamenti} trattamenti ·{' '}
                {d.prenota === PRENOTA.LUI ? <>prenota da sé{d.cellulare ? ` (${d.cellulare})` : ''}</> : 'prenoti tu a suo nome'}
              </small>
            </span>
          </li>
        ))}
      </ul>

      <dl className="ckx-ledger">
        <div><dt>{TRATTAMENTI} trattamenti osteopatici</dt><dd><s>{euro(PREZZO_PIENO)}</s></dd></div>
        <div><dt>Lettera di auguri via email</dt><dd>inclusa</dd></div>
        <div className="is-total"><dt>Totale<small>una volta sola</small></dt><dd>{euro(importo)}</dd></div>
      </dl>
      <div className="ckx-sum__more">
        <ul className="ckx-trust">
          <li><Mail size={18} aria-hidden="true" /> <span><b>La lettera arriva a te</b>Per email, da stampare e mettere sotto l’albero</span></li>
          <li><PhoneCall size={18} aria-hidden="true" /> <span><b>Contattiamo chi prenota</b>Da {PRENOTAZIONI_DAL}, su WhatsApp o al telefono. Prima non sveliamo niente</span></li>
          <li><ShieldCheck size={18} aria-hidden="true" /> <span><b>Tempo fino al {VALIDITA_TESTO}</b>Per usare tutti i trattamenti</span></li>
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

// Arrivati qui senza aver preparato il regalo (link diretto, altro browser): si torna al modulo
function SenzaRegalo() {
  useSeoOfferta(SEO)
  return (
    <CheckoutShell indietro={INDIETRO} className="nat-ck">
      <StatoCheckout
        icona={Gift}
        titolo="Prima dicci a chi è il regalo"
        messaggio="Ciao, vorrei preparare il regalo di Natale per una persona cara."
        azione={<Link to={`${PATH}#regalo`} className="ckx-pill is-ghost"><Gift size={16} aria-hidden="true" /> Prepara il regalo</Link>}
      >
        <p>Ci servono il nome di chi lo riceve e chi prenoterà i trattamenti: basta un minuto.</p>
      </StatoCheckout>
    </CheckoutShell>
  )
}

export default function CheckoutNatale2026() {
  const [regalo] = useState(leggiRegalo)
  if (!regalo) return <SenzaRegalo />
  const per = regalo.destinatari.map((d) => d.nome).join(' e ')
  return (
    <CheckoutOfferta
      codice={CODICE_OFFERTA}
      seo={SEO}
      grazie={PATH_GRAZIE}
      chiaveRicevuta={CHIAVE_RICEVUTA}
      prezzoPieno={PREZZO_PIENO}
      metodi={METODI}
      indietro={INDIETRO}
      className="nat-ck"
      titolo={<>Il regalo per <strong>{per}</strong> è quasi pronto</>}
      lead={(importo) => (
        <>Ci basta il tuo codice fiscale, poi paghi <b>{euro(importo)}</b> invece di {euro(PREZZO_PIENO)} con carta o PayPal.</>
      )}
      riepilogo={(offerta) => <Riepilogo offerta={offerta} regalo={regalo} />}
      messaggioWhatsApp="Ciao, vorrei fare il regalo di Natale ma la pagina di pagamento non si carica: mi aiutate?"
      datiExtra={{ regalo: { persone: regalo.persone, dichiarazione: regalo.dichiarazione, consensoPrivacy: regalo.consensoPrivacy === true, destinatari: regalo.destinatari } }}
      condizioni={
        <p className="ckx-fine nat-ck-note">
          Il regalo è intestato a te; acquisti e trattamenti sono a nome di chi lo riceve. Per la privacy non possiamo
          condividere con te informazioni sulla sua salute.
        </p>
      }
    />
  )
}
