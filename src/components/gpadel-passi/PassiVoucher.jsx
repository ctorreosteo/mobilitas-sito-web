import { ArrowRight, Check, CreditCard, MapPin, QrCode } from 'lucide-react'
import './passi-voucher.css'

// «Attivalo in 3 passi» delle landing dei voucher GPADEL: Welcome Pack (/lm-gpadel-over60) e trattamento gratuito
// (/lm-gpadel-trattamento-gratuito). Tre schede grandi, una per passo, come sul retro del voucher. In ognuna:
//  - in alto una mini schermata di quello che si vedrà (QR, pagamento, calendario, prenotazione fatta), solo da guardare;
//  - sotto, il passo detto semplice, un'azione per riga, con le parole dei bottoni veri;
//  - in fondo le etichette che contano (0€, entro il…, senza rate).
// Poi «E dopo?»: la conferma e il giorno in studio. Regole, condizioni e bottone restano alla pagina, sotto.
// Titoli e passi sono quelli del retro di ogni voucher («Attivalo» il Welcome Pack, «Ritiralo» il trattamento gratuito).
// Pensato per chi non è abituato a comprare online: frasi corte, testo grande, niente da indovinare.
// Le animazioni allo scorrere usano data-rivela della pagina (useRivela): testa e lista, come le altre sezioni.
//
// passi: [{ titolo, testo?, azioni?: [testo], etichette?: [testo], fatto?, visuale: { tipo, … } }]
//   visuale.tipo: 'qr' | 'paga' (prezzo, pieno, bottone) | 'calendario' (bottone) | 'studio' (nota: la riga verde)
// dopo: [{ Icona, titolo, testo }]

function Visuale({ v }) {
  if (v.tipo === 'qr') {
    return (
      <div className="vpa-vis vpa-vis--qr">
        <span className="vpa-qr">
          <QrCode size={64} strokeWidth={1.6} />
          <span className="vpa-qr__ok">
            <Check size={16} strokeWidth={3.4} />
          </span>
        </span>
        <span className="vpa-tag">Sei qui</span>
      </div>
    )
  }
  if (v.tipo === 'studio') {
    return (
      <div className="vpa-vis vpa-screen">
        <span className="vpa-done">
          <span className="vpa-done__ico">
            <Check size={15} strokeWidth={3.4} />
          </span>
          Prenotato
        </span>
        <span className="vpa-when">
          <b>Mar 15</b> · 10:30
        </span>
        <span className="vpa-where">
          <MapPin size={13} /> Via Peyron 54, Torino
        </span>
        <span className="vpa-note">{v.nota}</span>
      </div>
    )
  }
  if (v.tipo === 'paga') {
    return (
      <div className="vpa-vis vpa-screen">
        <span className="vpa-total">
          <i>Totale</i>
          <b>{v.prezzo}€</b>
          <s>{v.pieno}€</s>
        </span>
        <span className="vpa-pills">
          <span className="is-on">
            <CreditCard size={14} /> Carta
          </span>
          <span>PayPal</span>
        </span>
        <span className="vpa-btn">{v.bottone}</span>
      </div>
    )
  }
  return (
    <div className="vpa-vis vpa-screen">
      <span className="vpa-pills">
        <span className="is-on">
          <MapPin size={13} /> Peyron 54
        </span>
        <span>
          <MapPin size={13} /> Lamarmora 35
        </span>
      </span>
      <span className="vpa-days">
        {[
          ['Lun', 14],
          ['Mar', 15],
          ['Mer', 16],
          ['Gio', 17],
        ].map(([g, n]) => (
          <span key={g} className={n === 15 ? 'is-on' : undefined}>
            {g}
            <b>{n}</b>
          </span>
        ))}
      </span>
      <span className="vpa-times">
        {['09:00', '10:30', '15:00'].map((o) => (
          <span key={o} className={o === '10:30' ? 'is-on' : undefined}>
            {o}
          </span>
        ))}
      </span>
      <span className="vpa-btn">{v.bottone}</span>
    </div>
  )
}

export default function PassiVoucher({ id, titolo, lead, passi, dopo }) {
  return (
    <div className="vpa">
      <div className="bfx-deal__head vpa__head" data-rivela="testa">
        <h2 id={id} className="bfx-h bfx-h2">
          {titolo}
        </h2>
        <p className="bfx-lead">{lead}</p>
      </div>

      <ol className="vpa__steps" data-rivela="lista">
        {passi.map((p, i) => (
          <li key={p.titolo} className={`vpa-step ${p.fatto ? 'is-done' : ''}`}>
            <article className="vpa-step__card">
              <div className="vpa-step__vis" aria-hidden="true">
                <Visuale v={p.visuale} />
              </div>
              <div className="vpa-step__body">
                <p className="vpa-step__n">
                  <span className="vpa-step__dot" aria-hidden="true">
                    {p.fatto ? <Check size={16} strokeWidth={3.2} /> : i + 1}
                  </span>
                  {p.fatto ? 'Fatto' : `Passo ${i + 1}`}
                </p>
                <h3 className="vpa-step__t">{p.titolo}</h3>
                {p.testo ? <p className="vpa-step__p">{p.testo}</p> : null}
                {p.azioni?.length ? (
                  <ul className="vpa-step__do">
                    {p.azioni.map((a) => (
                      <li key={a}>
                        <span className="vpa-step__arrow" aria-hidden="true">
                          <ArrowRight size={14} strokeWidth={2.8} />
                        </span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {p.etichette?.length ? (
                  <ul className="vpa-chips" aria-label="Da ricordare">
                    {p.etichette.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </article>
            {i < passi.length - 1 ? (
              <span className="vpa-step__next" aria-hidden="true">
                <ArrowRight size={18} strokeWidth={2.6} />
              </span>
            ) : null}
          </li>
        ))}
      </ol>

      {dopo?.length ? (
        <div className="vpa-dopo" data-rivela="sale">
          <p className="vpa-dopo__t">E dopo?</p>
          <ul>
            {dopo.map((d) => (
              <li key={d.titolo}>
                <span className="vpa-dopo__ico" aria-hidden="true">
                  <d.Icona size={20} strokeWidth={2.2} />
                </span>
                <span>
                  <b>{d.titolo}</b>
                  {d.testo}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
