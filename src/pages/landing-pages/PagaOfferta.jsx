import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Loader2, Mail, RotateCw, ShieldCheck, Star } from 'lucide-react'
import { RECENSIONI_TOTALI } from '../../data/studi'
import CheckoutOfferta from '../../components/checkout/CheckoutOfferta'
import CheckoutShell from '../../components/checkout/CheckoutShell'
import { euro } from '../../components/checkout/formato'
import { useSeoOfferta } from '../../components/black-friday/offerta'
import {
  OG_IMAGE,
  TELEFONO,
  chiaveRicevuta,
  paginaGrazie,
  paginaPagamento,
  slugValido,
  stileAccento,
  useOffertaPagina,
} from '../../components/paga-offerta/pagaOfferta'
import '../../styles/pages/paga-offerta.css'

// Pagamento di un'offerta creata dal marketing nel gestionale (pagina «Offerte online»): /paga/<slug>. La pagina non
// ha niente di scritto a mano: titolo, sottotitolo, prezzo e prezzo pieno, immagine, cosa comprende, condizioni,
// colore d'accento e metodi (le 3 rate solo se l'offerta le ammette) arrivano da GET /api/sito/checkout/pagine/<slug>.
// Form e bottoni di PayPal sono quelli di sempre (components/checkout/CheckoutOfferta.jsx). Dopo il pagamento si va a
// /paga/<slug>/grazie (ConfermaPagaOfferta.jsx), dove, se l'offerta lo prevede, si prenota da soli la prima visita.
// Indirizzo sconosciuto: «Offerta non trovata». Specifica: docs/integrazioni.md#offerte-dal-gestionale.

function Riepilogo({ offerta, immagine }) {
  const p = offerta.pagina || {}
  const pieno = offerta.prezzoPieno && offerta.prezzoPieno > offerta.importo ? offerta.prezzoPieno : null
  return (
    <aside className="ckx-sum" aria-label="Riepilogo dell'ordine">
      {immagine ? (
        <div className="pgo-sum__img">
          <img src={immagine} alt={p.immagineAlt || ''} />
        </div>
      ) : null}
      <div className="ckx-sum__head">
        <p className="ckx-eyebrow">Il tuo ordine</p>
        {pieno ? <span className="ckx-save">Risparmi {euro(pieno - offerta.importo)}</span> : null}
      </div>
      <h2 className="ckx-sum__title">{offerta.nome}</h2>
      {p.puntiForza?.length ? (
        <ul className="pgo-include">
          {p.puntiForza.map((v) => (
            <li key={v}><Check size={15} strokeWidth={3} aria-hidden="true" /> {v}</li>
          ))}
        </ul>
      ) : null}
      <dl className="ckx-ledger">
        {pieno ? (
          <>
            <div><dt>Prezzo pieno</dt><dd><s>{euro(pieno)}</s></dd></div>
            <div className="is-save"><dt>Sconto</dt><dd>−{euro(pieno - offerta.importo)}</dd></div>
          </>
        ) : null}
        <div className="is-total">
          <dt>Totale<small>{offerta.rateAmmesse ? 'anche in 3 rate con PayPal' : 'in un’unica soluzione'}</small></dt>
          <dd>{euro(offerta.importo)}</dd>
        </div>
      </dl>
      <div className="ckx-sum__more">
        <ul className="ckx-trust">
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

function Condizioni({ voci }) {
  return (
    <details className="pgo-cond">
      <summary>
        <span>Pagando accetti le <b>condizioni dell’offerta</b></span>
      </summary>
      <ul>
        {voci.map((c) => <li key={c}>{c}</li>)}
      </ul>
    </details>
  )
}

const INDIETRO = { to: '/', testo: 'Torna al sito' }

export default function PagaOfferta() {
  const slug = slugValido(useParams().slug)
  const { stato, offerta, immagine, riprova } = useOffertaPagina(slug)
  const p = offerta?.pagina || {}

  const seo = useMemo(
    () => ({
      path: paginaPagamento(slug || ''),
      title: offerta ? `Pagamento · ${offerta.nome} | Mobilitas` : 'Pagamento | Mobilitas',
      description: p.sottotitolo || (offerta ? `Paga online ${offerta.nome}: carta o PayPal, conferma subito via email.` : 'Pagamento online Studio Mobilitas.'),
      ogImage: OG_IMAGE,
      ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
    }),
    [slug, offerta, p.sottotitolo],
  )

  if (stato !== 'ok') return <Stato stato={stato} seo={seo} riprova={riprova} />

  const metodi = offerta.rateAmmesse ? undefined : ['CARTA', 'PAYPAL']
  const passi = ['I tuoi dati', 'Pagamento', offerta.prenotaPrimaVisita ? 'Prima visita' : 'Fatto']
  const pieno = offerta.prezzoPieno && offerta.prezzoPieno > offerta.importo ? offerta.prezzoPieno : null

  return (
    <CheckoutOfferta
      className="pgo"
      style={stileAccento(p.colore)}
      precaricata={offerta}
      codice={offerta.codice}
      seo={seo}
      grazie={paginaGrazie(slug)}
      chiaveRicevuta={chiaveRicevuta(slug)}
      prezzoPieno={pieno}
      indietro={INDIETRO}
      passi={passi}
      metodi={metodi}
      condizioni={p.condizioni?.length ? <Condizioni voci={p.condizioni} /> : null}
      titolo={
        <>
          {p.titolo || offerta.nome}
          {p.titoloEvidenza ? <> <strong>{p.titoloEvidenza}</strong></> : null}
        </>
      }
      lead={(importo) =>
        p.sottotitolo || (
          <>
            Due minuti: i tuoi dati, poi paghi <b>{euro(importo)}</b>
            {pieno ? <> invece di {euro(pieno)}</> : null} con carta o PayPal{offerta.rateAmmesse ? ', anche in 3 rate' : ''}.
            {offerta.prenotaPrimaVisita ? ' Subito dopo prenoti tu la prima visita.' : ''}
          </>
        )
      }
      riepilogo={(o) => <Riepilogo offerta={o} immagine={immagine} />}
    />
  )
}

// Caricamento, indirizzo sconosciuto o gestionale che non risponde
function Stato({ stato, seo, riprova }) {
  useSeoOfferta(seo)
  return (
    <CheckoutShell indietro={INDIETRO} className="pgo">
      {stato === 'carica' ? (
        <p className="ckx-state"><Loader2 className="ckx-spin" size={22} aria-hidden="true" /> Preparo il pagamento…</p>
      ) : stato === 'assente' ? (
        <section className="ckx-state">
          <h1 className="bfx-h ckx-state__title">Questa offerta non esiste</h1>
          <p>Controlla l’indirizzo, oppure scrivici su WhatsApp al {TELEFONO.testo}: ti diciamo noi cosa c’è.</p>
          <Link to="/" className="ckx-link"><ArrowLeft size={16} aria-hidden="true" /> Torna al sito</Link>
        </section>
      ) : (
        <section className="ckx-state">
          <h1 className="bfx-h ckx-state__title">Non riusciamo a caricare il pagamento</h1>
          <p>Riprova tra qualche secondo. Se il problema resta, scrivici su WhatsApp al {TELEFONO.testo}.</p>
          <button type="button" className="ckx-pill is-ghost" onClick={riprova}><RotateCw size={16} aria-hidden="true" /> Riprova</button>
        </section>
      )}
    </CheckoutShell>
  )
}
