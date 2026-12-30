import { CalendarCheck, Mail, ShieldCheck } from 'lucide-react'
import CheckoutOfferta from '../../components/checkout/CheckoutOfferta'
import { euro } from '../../components/checkout/formato'
import {
  CHIAVE_RICEVUTA,
  CODICE_OFFERTA,
  OG_IMAGE,
  PATH,
  PATH_GRAZIE,
  PATH_PAGAMENTO,
  PREZZO,
  PREZZO_PIENO,
  PREZZO_TRATTAMENTO,
  TRATTAMENTI,
} from '../../components/fine-anno-2026/offerta'
import '../../styles/pages/fine-anno-2026.css'

// Pagamento dell'offerta di fine anno 2026 (/fine-anno-2026/pagamento): carta, PayPal o 3 rate. L'offerta è per chi è
// già paziente (soloPazienti), quindi basta il codice fiscale: a pagamento riuscito il gestionale trova il paziente e
// crea acquisto (PD, codice FINEANNO2026) e pagamento. Form e metodi: components/checkout/CheckoutOfferta.jsx.

const SEO = {
  path: PATH_PAGAMENTO,
  title: 'Pagamento · Offerta di fine anno Mobilitas',
  description: 'Paga online i tuoi 10 trattamenti di fine anno: carta, PayPal o PayPal in 3 rate.',
  ogImage: OG_IMAGE,
  ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
}

function Riepilogo({ offerta }) {
  const importo = offerta?.importo ?? PREZZO
  return (
    <aside className="ckx-sum" aria-label="Riepilogo dell'ordine">
      <img className="fa-ck-foto" src="/trattamenti/web/collo_presa-cervicale-supino_08_orizzontale-900.jpg" alt="" />
      <div className="ckx-sum__head">
        <p className="ckx-eyebrow">Il tuo ordine</p>
        <span className="ckx-save">Risparmi {euro(PREZZO_PIENO - importo)}</span>
      </div>
      <h2 className="ckx-sum__title">{`Percorso ${TRATTAMENTI} trattamenti · Fine anno 2026`}</h2>
      <dl className="ckx-ledger">
        <div><dt>{TRATTAMENTI} trattamenti osteopatici</dt><dd><s>{euro(PREZZO_PIENO)}</s></dd></div>
        <div className="is-save"><dt>Sconto di fine anno</dt><dd>−{euro(PREZZO_PIENO - importo)}</dd></div>
        <div className="is-total"><dt>Totale<small>una volta sola</small></dt><dd>{euro(importo)}</dd></div>
      </dl>
      <p className="ckx-sum__unit">{euro(importo / TRATTAMENTI)} a trattamento invece di {euro(PREZZO_TRATTAMENTO)}</p>
      <div className="ckx-sum__more">
        <ul className="ckx-trust">
          <li><ShieldCheck size={18} aria-hidden="true" /> <span><b>Pagamento protetto da PayPal</b>I dati della carta non passano da noi</span></li>
          <li><Mail size={18} aria-hidden="true" /> <span><b>Conferma subito</b>Ti arriva l’email appena hai pagato</span></li>
          <li><CalendarCheck size={18} aria-hidden="true" /> <span><b>Prenoti quando vuoi</b>I trattamenti non scadono</span></li>
        </ul>
      </div>
    </aside>
  )
}

export default function CheckoutFineAnno2026() {
  return (
    <CheckoutOfferta
      codice={CODICE_OFFERTA}
      seo={SEO}
      grazie={PATH_GRAZIE}
      chiaveRicevuta={CHIAVE_RICEVUTA}
      prezzoPieno={PREZZO_PIENO}
      indietro={{ to: PATH, testo: "Torna all'offerta" }}
      titolo={<>I tuoi {TRATTAMENTI} trattamenti a <strong>metà prezzo</strong></>}
      lead={(importo) => (
        <>Ci basta il tuo codice fiscale, poi paghi <b>{euro(importo)}</b> invece di {euro(PREZZO_PIENO)} con carta, PayPal o in 3 rate.</>
      )}
      riepilogo={(offerta) => <Riepilogo offerta={offerta} />}
      messaggioWhatsApp="Ciao, vorrei acquistare l’offerta di fine anno ma la pagina di pagamento non si carica: mi aiutate?"
    />
  )
}
