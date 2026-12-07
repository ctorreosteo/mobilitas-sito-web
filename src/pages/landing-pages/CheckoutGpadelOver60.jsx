import { CalendarCheck, Mail, ShieldCheck, Star } from 'lucide-react'
import { RECENSIONI_TOTALI } from '../../data/studi'
import CheckoutOfferta from '../../components/checkout/CheckoutOfferta'
import { euro } from '../../components/checkout/formato'
import VoucherGpadel from '../../components/gpadel-over60/VoucherGpadel'
import {
  CHIAVE_RICEVUTA,
  CONDIZIONI,
  EVENTO,
  METODI_PAGAMENTO,
  OFFERTA,
  PAGA_ENTRO,
  PAGINA,
  PAGINA_GRAZIE,
  PAGINA_PAGAMENTO,
  PREZZO_OFFERTA,
  PREZZO_PIENO,
  PREZZO_TRATTAMENTO,
  TRATTAMENTI,
} from '../../components/gpadel-over60/offerta'
import '../../styles/pages/gpadel-over60.css'

// Pagamento del Welcome Pack GPADEL (/lm-gpadel-over60/pagamento): ci portano tutti i bottoni di /lm-gpadel-over60.
// Form e metodi di pagamento sono quelli del Black Friday (components/checkout/CheckoutOfferta.jsx), ma «senza rate»
// come sul voucher: solo carta e PayPal (METODI_PAGAMENTO). Qui testi, riepilogo con il voucher e le condizioni del
// retro, visibili prima di pagare. Importo e disponibilità li decide il gestionale (offerta GPADEL_OVER60_2026,
// pagabile fino al 31.12.2026). Dopo il pagamento si va a /lm-gpadel-over60/grazie, dove si prenota da soli la prima
// visita: per questo il terzo passo è «Prima visita» e non «Fatto».

const PASSI = ['I tuoi dati', 'Pagamento', 'Prima visita']

const SEO = {
  path: PAGINA_PAGAMENTO,
  title: `Pagamento · Welcome Pack GPADEL ${EVENTO.nome} | Mobilitas`,
  description: `Paga online i tuoi ${TRATTAMENTI} trattamenti del Welcome Pack GPADEL, entro il ${PAGA_ENTRO} e senza rate, poi prenota subito la prima visita.`,
  ogImage: '/trattamenti/og/spalla_scapola-decubito-laterale_05_orizzontale.jpg',
  ogImageAlt: 'Trattamento osteopatico della spalla nello studio Mobilitas di Torino',
}

function Riepilogo({ offerta }) {
  const importo = offerta?.importo ?? PREZZO_OFFERTA
  return (
    <aside className="ckx-sum" aria-label="Riepilogo dell'ordine">
      <div className="g60-sum__card">
        <VoucherGpadel sizes="(min-width: 1024px) 360px, 92vw" />
      </div>
      <div className="ckx-sum__head">
        <p className="ckx-eyebrow">Il tuo ordine</p>
        <span className="ckx-save">Risparmi {euro(PREZZO_PIENO - importo)}</span>
      </div>
      {/* Titolo scritto qui e non preso dal gestionale (offerta.nome), così il sito dice sempre «trattamenti» */}
      <h2 className="ckx-sum__title">{`Welcome Pack GPADEL · ${TRATTAMENTI} trattamenti`}</h2>
      <dl className="ckx-ledger">
        <div><dt>{TRATTAMENTI} trattamenti osteopatici specifici</dt><dd><s>{euro(PREZZO_PIENO)}</s></dd></div>
        <div className="is-save"><dt>Sconto {EVENTO.nome} −50%</dt><dd>−{euro(PREZZO_PIENO - importo)}</dd></div>
        <div className="is-total"><dt>Totale<small>in un’unica soluzione, senza rate</small></dt><dd>{euro(importo)}</dd></div>
      </dl>
      <p className="ckx-sum__unit">{euro(importo / TRATTAMENTI)} a trattamento invece di {euro(PREZZO_TRATTAMENTO)}</p>
      <div className="ckx-sum__more">
        <ul className="ckx-trust">
          <li><CalendarCheck size={18} aria-hidden="true" /> <span><b>Prenoti subito tu</b>Subito dopo il pagamento scegli studio, giorno e ora della prima visita</span></li>
          <li><ShieldCheck size={18} aria-hidden="true" /> <span><b>Pagamento protetto da PayPal</b>I dati della carta non passano da noi</span></li>
          <li><Mail size={18} aria-hidden="true" /> <span><b>Conferma subito</b>Ti arriva l'email appena hai pagato</span></li>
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

// Le condizioni del retro del voucher, sotto i bottoni di pagamento: chiuse, si aprono con un tocco
function Condizioni() {
  return (
    <details className="g60-cond">
      <summary>
        <span>
          Pagando accetti le <b>condizioni del Welcome Pack</b>
        </span>
      </summary>
      <ul>
        {CONDIZIONI.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </details>
  )
}

export default function CheckoutGpadelOver60() {
  return (
    <CheckoutOfferta
      className="g60"
      codice={OFFERTA}
      seo={SEO}
      grazie={PAGINA_GRAZIE}
      chiaveRicevuta={CHIAVE_RICEVUTA}
      prezzoPieno={PREZZO_PIENO}
      indietro={{ to: PAGINA, testo: 'Torna al Welcome Pack' }}
      passi={PASSI}
      metodi={METODI_PAGAMENTO}
      condizioni={<Condizioni />}
      titolo={<>Blocca i tuoi {TRATTAMENTI} trattamenti a <strong>metà prezzo</strong></>}
      lead={(importo) => (
        <>
          Due minuti: i tuoi dati, poi paghi <b>{euro(importo)}</b> invece di {euro(PREZZO_PIENO)} con carta o PayPal, in
          un’unica soluzione. Subito dopo prenoti tu la prima visita.
        </>
      )}
      riepilogo={(offerta) => <Riepilogo offerta={offerta} />}
    />
  )
}
