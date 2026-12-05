import { useMemo } from 'react'
import { ArrowUpRight, Check, Mail, MapPin, TrainFront } from 'lucide-react'
import { STUDI } from '../../data/studi'
import { PAGATO_CON, euro } from './formato'

// Pezzi comuni alle pagine di conferma del pagamento (/black-friday-2026/grazie, /lm-gpadel-over60/grazie):
// coriandoli all'arrivo, ricevuta a scontrino, i due studi con le indicazioni. Stile in styles/pages/checkout.css.

const dataOra = (iso) =>
  iso ? new Date(iso).toLocaleString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null

// Coriandoli nei colori di marca: una volta sola all'arrivo, mai con «riduci movimento»
export function Coriandoli() {
  const pezzi = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        x: (i * 37) % 100,
        dx: ((i * 53) % 60) - 30,
        r: (i * 97) % 720,
        d: 0.1 + ((i * 13) % 10) / 14,
        t: 2.2 + ((i * 7) % 10) / 6,
        c: ['#72fa93', '#f4f4f4', '#38bdf8', '#72fa93', '#ffffff'][i % 5],
        f: i % 3,
      })),
    [],
  )
  return (
    <div className="ckx-ok-confetti" aria-hidden="true">
      {pezzi.map((p, i) => (
        <i
          key={i}
          data-f={p.f}
          style={{ left: `${p.x}%`, background: p.c, '--dx': `${p.dx}vw`, '--r': `${p.r}deg`, animationDelay: `${p.d}s`, animationDuration: `${p.t}s` }}
        />
      ))}
    </div>
  )
}

export function Scontrino({ r }) {
  return (
    <div className="ckx-ok-ticket" role="group" aria-label={`Ricevuta dell'ordine ${r.numero}`}>
      <div className="ckx-ok-ticket__head">
        <img src="/pittogramma.png" alt="" />
        <span>
          <small>Ricevuta</small>
          Studio Mobilitas
        </span>
        <b className="ckx-ok-ticket__paid"><Check size={13} strokeWidth={3} /> Pagato</b>
      </div>
      <div className="ckx-ok-ticket__num">
        <small>Ordine</small>
        <b>n. {r.numero}</b>
      </div>
      <dl className="ckx-ok-ticket__rows">
        <div><dt>Cosa</dt><dd>{r.descrizione}</dd></div>
        <div><dt>Intestato a</dt><dd>{r.nome}</dd></div>
        {r.pagatoIl ? <div><dt>Pagato il</dt><dd>{dataOra(r.pagatoIl)}</dd></div> : null}
        <div><dt>Pagamento</dt><dd>{r.metodoPagamento}{PAGATO_CON[r.pagatoCon] ? `, ${PAGATO_CON[r.pagatoCon]}` : ''}</dd></div>
      </dl>
      <div className="ckx-ok-ticket__cut" aria-hidden="true" />
      <div className="ckx-ok-ticket__total">
        <span>Totale pagato</span>
        <b>{euro(r.importo)}</b>
      </div>
      <div className="ckx-ok-ticket__foot">
        <span className="ckx-ok-barcode" aria-hidden="true" />
        <small><Mail size={12} aria-hidden="true" /> Copia inviata a {r.email}</small>
      </div>
    </div>
  )
}

export function Studi() {
  return (
    <section className="ckx-ok-studi" aria-labelledby="ckx-ok-studi-t">
      <p className="ckx-eyebrow" id="ckx-ok-studi-t">I nostri studi a Torino</p>
      <div className="ckx-ok-studi__grid">
        {STUDI.map((s) => (
          <a key={s.id} className="ckx-ok-studio" href={s.indicazioniUrl} target="_blank" rel="noopener noreferrer">
            <span className="ckx-ok-studio__ico"><MapPin size={18} aria-hidden="true" /></span>
            <span className="ckx-ok-studio__txt">
              <b>{s.nome}</b>
              <small>{s.quartiere}</small>
              {s.comeArrivare?.find((c) => c.tipo === 'metro') ? (
                <small className="ckx-ok-studio__metro"><TrainFront size={13} aria-hidden="true" /> {s.comeArrivare.find((c) => c.tipo === 'metro').testo}</small>
              ) : null}
            </span>
            <span className="ckx-ok-studio__go">Indicazioni <ArrowUpRight size={14} aria-hidden="true" /></span>
          </a>
        ))}
      </div>
    </section>
  )
}

