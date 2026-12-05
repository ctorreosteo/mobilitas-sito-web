import { CalendarCheck, Mail, ShieldCheck, Star } from 'lucide-react'
import CartaBlack from '../../components/black-friday-2026-sections/CartaBlack'
import { Countdown } from '../../components/black-friday-2026-sections/BfxKit'
import { PREZZO_VISITA, SCADENZA } from '../../components/black-friday/offerta'
import { RECENSIONI_TOTALI } from '../../data/studi'
import CheckoutOfferta from '../../components/checkout/CheckoutOfferta'
import { euro } from '../../components/checkout/formato'

// Pagina di pagamento del Black Friday 2026 (/black-friday-2026/pagamento): ci portano tutti i bottoni di
// /black-friday-2026. Form, metodi di pagamento e stati sono in components/checkout/CheckoutOfferta.jsx (comune con
// /lm-gpadel-over60/pagamento); qui restano i testi e il riepilogo con la carta Black Friday.
// Prezzo, scadenza e disponibilità li decide il gestionale (offerta BLACK_FRIDAY_2026): qui si mostrano soltanto.

const OFFERTA = 'BLACK_FRIDAY_2026'
const VISITE = 10
const PREZZO_PIENO = 900
const SCADENZA_BREVE = SCADENZA.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', timeZone: 'Europe/Rome' })

const SEO = {
  path: '/black-friday-2026/pagamento',
  title: 'Pagamento · Black Friday Mobilitas | 10 trattamenti a metà prezzo',
  description: 'Paga online i tuoi 10 trattamenti del Black Friday Mobilitas: carta, PayPal o PayPal in 3 rate.',
  ogImage: '/trattamenti/og/collo_cervicale-e-spalle-supino_02_orizzontale.jpg',
  ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
}

// Riepilogo dell'ordine: la carta Black Friday, il conto e le garanzie
function Riepilogo({ offerta }) {
  const importo = offerta?.importo ?? 450
  return (
    <aside className="ckx-sum" aria-label="Riepilogo dell'ordine">
      <div className="ckx-sum__card">
        <CartaBlack visite={VISITE} prezzo={importo} prezzoPieno={PREZZO_PIENO} scadenzaBreve={SCADENZA_BREVE} />
      </div>
      <div className="ckx-sum__head">
        <p className="ckx-eyebrow">Il tuo ordine</p>
        <span className="ckx-save">Risparmi {euro(PREZZO_PIENO - importo)}</span>
      </div>
      {/* Titolo scritto qui e non preso dal gestionale (offerta.nome), che può ancora dire «visite»: sul sito si dice «trattamenti» */}
      <h2 className="ckx-sum__title">{`Percorso ${VISITE} trattamenti · Black Friday 2026`}</h2>
      <dl className="ckx-ledger">
        <div><dt>{VISITE} trattamenti osteopatici</dt><dd><s>{euro(PREZZO_PIENO)}</s></dd></div>
        <div className="is-save"><dt>Sconto Black Friday</dt><dd>−{euro(PREZZO_PIENO - importo)}</dd></div>
        <div className="is-total"><dt>Totale<small>una volta sola</small></dt><dd>{euro(importo)}</dd></div>
      </dl>
      <p className="ckx-sum__unit">{euro(importo / VISITE)} a trattamento invece di {euro(PREZZO_VISITA)}</p>
      <div className="ckx-sum__more">
      <Countdown className="ckx-sum__count" etichetta="L'offerta finisce tra" />
      <ul className="ckx-trust">
        <li><ShieldCheck size={18} aria-hidden="true" /> <span><b>Pagamento protetto da PayPal</b>I dati della carta non passano da noi</span></li>
        <li><Mail size={18} aria-hidden="true" /> <span><b>Conferma subito</b>Ti arriva l'email appena hai pagato</span></li>
        <li><CalendarCheck size={18} aria-hidden="true" /> <span><b>Prenoti quando vuoi</b>In autonomia, oppure con l’aiuto della segreteria. I trattamenti non scadono</span></li>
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

export default function CheckoutBlackFriday() {
  return (
    <CheckoutOfferta
      codice={OFFERTA}
      seo={SEO}
      grazie="/black-friday-2026/grazie"
      prezzoPieno={PREZZO_PIENO}
      titolo={<>Blocca i tuoi {VISITE} trattamenti a <strong>metà prezzo</strong></>}
      lead={(importo) => (
        <>Due minuti: i tuoi dati, poi paghi <b>{euro(importo)}</b> invece di {euro(PREZZO_PIENO)} con carta, PayPal o in 3 rate.</>
      )}
      riepilogo={(offerta) => <Riepilogo offerta={offerta} />}
    />
  )
}
