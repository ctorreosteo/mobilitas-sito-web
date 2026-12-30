import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { AlarmClock, ArrowRight, Check } from 'lucide-react'
import { due, useMancano, useSeoOfferta } from '../../components/black-friday/offerta'
import { euro } from '../../components/checkout/formato'
import { fuocoDi } from '../../data/fuocoFoto'
import {
  INVITATI,
  OG_IMAGE,
  PATH,
  PATH_PAGAMENTO,
  POSTI,
  PREZZO,
  PREZZO_PIENO,
  PREZZO_TRATTAMENTO,
  SCADENZA,
  TRATTAMENTI,
  useOfferta,
  waLink,
} from '../../components/fine-anno-2026/offerta'
import '../../styles/pages/fine-anno-2026.css'

// Offerta di fine anno 2026 (/fine-anno-2026): una sezione sola, tra intestazione e piè di pagina del sito.
// Collage di foto dei trattamenti, benefici, prezzo, conto alla rovescia, posti rimasti (dal gestionale) e «Acquista ora».

const EASE = [0.16, 1, 0.3, 1]

const SEO = {
  path: PATH,
  title: 'Offerta di fine anno · 10 trattamenti a metà prezzo | Mobilitas',
  description: '10 trattamenti osteopatici a 450€ invece di 900€, solo il 30 e il 31 dicembre, per i pazienti invitati.',
  ogImage: OG_IMAGE,
  ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
}

const BENEFICI = [
  <><b>Benessere e prevenzione</b> per tutto il 2027</>,
  <><b>{TRATTAMENTI} trattamenti</b> con il tuo osteopata, senza scadenza</>,
  <><b>Una volta al mese</b>, o più spesso quando serve</>,
  <><b>Anche in 3 rate</b> con PayPal, o subito con carta</>,
]

// Collage: cinque riquadri con tre foto ciascuno. Ogni due secondi ne cambia uno solo, in ordine sparso (TURNI)
const RIQUADRI = [
  ['collo_presa-cervicale-supino_08', 'pancia_addome-supino_07', 'schiena_dorsale-alta-prono_06'],
  ['pancia_addome-dettaglio-mani_01', 'anca_flessa-supino_12', 'pancia_addome-supino_13'],
  ['spalla_valutazione-in-piedi_01', 'collo_presa-cervicale-supino_18', 'pancia_addome-supino_02'],
  ['collo_presa-cervicale-supino_02', 'schiena_lombare-prono_14', 'gamba_ginocchio-supino_01'],
  ['schiena_lombare-decubito-laterale_01', 'atm_presa-mandibolare-esterna_01', 'spalla_scapola-decubito-laterale_05'],
]
const TURNI = [0, 3, 1, 4, 2]
const CAMBIO_MS = 2000
// Cambi già fatti dal riquadro r dopo n scatti
const cambiDi = (r, n) => Math.floor((n + TURNI.length - 1 - TURNI.indexOf(r)) / TURNI.length)

function Foto({ nome, className = '', grande = false }) {
  const base = `/trattamenti/web/${nome}_orizzontale`
  return (
    <img
      className={className}
      src={`${base}-900.jpg`}
      srcSet={`${base}-900.jpg 900w, ${base}-1600.jpg 1600w`}
      sizes={grande ? '(min-width: 1024px) 420px, 60vw' : '(min-width: 1024px) 300px, 45vw'}
      style={{ objectPosition: fuocoDi(nome) }}
      alt=""
      decoding="async"
    />
  )
}

function Collage({ reduce }) {
  // null: solo le prime foto, così la pagina si apre leggera; le altre si caricano prima del primo cambio
  const [scatti, setScatti] = useState(null)
  useEffect(() => {
    if (reduce) return undefined
    const timer = window.setInterval(() => {
      if (!document.hidden) setScatti((n) => (n == null ? 0 : n + 1))
    }, CAMBIO_MS)
    return () => window.clearInterval(timer)
  }, [reduce])
  const entra = (i) =>
    reduce ? {} : { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, ease: EASE, delay: 0.1 + i * 0.09 } }
  return (
    <div className="fa-collage" role="img" aria-label="Trattamenti osteopatici negli studi Mobilitas di Torino">
      {RIQUADRI.map((foto, r) => {
        const attiva = cambiDi(r, scatti ?? 0) % foto.length
        return (
          <motion.div key={foto[0]} className={`fa-foto is-${r}`} {...entra(r)}>
            {(scatti == null ? foto.slice(0, 1) : foto).map((nome, i) => (
              <Foto key={nome} nome={nome} grande={r === 0} className={i === attiva ? 'is-on' : ''} />
            ))}
          </motion.div>
        )
      })}
    </div>
  )
}

// Banner rosso in cima al riquadro dell'offerta
function Timer({ mancano }) {
  const parti = [
    [due(mancano.giorni * 24 + mancano.ore), 'ore'],
    [due(mancano.min), 'min'],
    [due(mancano.sec), 'sec'],
  ]
  return (
    <div className="fa-timer" role="timer" aria-label="L’offerta finisce il 31 dicembre a mezzanotte">
      <p aria-hidden="true"><AlarmClock size={24} strokeWidth={2.2} /> <span>L’offerta<br />finisce tra</span></p>
      <div aria-hidden="true">
        {parti.map(([v, u]) => <span key={u}><b>{v}</b><small>{u}</small></span>)}
      </div>
    </div>
  )
}

// Il numero grande è quello vero del gestionale. «Rimasti» compare solo dopo la prima vendita
function Posti({ posti }) {
  const venduti = posti < POSTI
  return (
    <p className="fa-posti" aria-live="polite">
      <b>{posti}</b>
      <span>
        {posti === 1 ? 'ultimo posto' : venduti ? 'posti rimasti' : 'posti disponibili'}
        <small>{venduti ? `su ${POSTI}, per ${INVITATI} pazienti invitati` : `per ${INVITATI} pazienti invitati`}</small>
      </span>
    </p>
  )
}

export default function FineAnno2026() {
  useSeoOfferta(SEO)
  const reduce = useReducedMotion()
  const mancano = useMancano(SCADENZA)
  const offerta = useOfferta()
  const posti = offerta?.postiRimasti ?? null
  const esaurita = offerta?.esaurita === true
  const chiusa = !mancano || esaurita

  return (
    <section className="fa" aria-labelledby="fa-titolo">
      <div className="fa-wrap">
        <header className="fa-testa">
          <p className="fa-occhiello">Offerta di fine anno · 30 e 31 dicembre</p>
          <h1 className="fa-titolo" id="fa-titolo">Il tuo 2027,<br /><strong>a metà prezzo.</strong></h1>
          <p className="fa-invito">
            Un percorso di {TRATTAMENTI} trattamenti, riservato ai nostri <b>{INVITATI} pazienti migliori</b>. Se sei qui, sei uno di loro.
          </p>
        </header>

        <Collage reduce={reduce} />

        <div className="fa-corpo">
          <ul className="fa-benefici">
            {BENEFICI.map((testo, i) => (
              <li key={i}><Check size={26} strokeWidth={3} aria-hidden="true" /> <span>{testo}</span></li>
            ))}
          </ul>

          <div className="fa-offerta">
            {chiusa ? null : <Timer mancano={mancano} />}
            <div className="fa-prezzo">
              <p className="fa-prezzo__ora">{PREZZO}<sup>€</sup></p>
              <p className="fa-prezzo__prima">
                <span>invece di <s>{euro(PREZZO_PIENO)}</s></span>
                <small>{euro(PREZZO / TRATTAMENTI)} a trattamento, non {euro(PREZZO_TRATTAMENTO)}</small>
              </p>
            </div>

            {chiusa ? (
              <div className="fa-chiusa">
                <p>{esaurita ? 'I posti sono finiti.' : 'L’offerta è terminata.'}</p>
                <a href={waLink('Ciao, ho visto che l’offerta di fine anno è chiusa: avete altre proposte?')} target="_blank" rel="noopener noreferrer">
                  Scrivici su WhatsApp <ArrowRight size={18} aria-hidden="true" />
                </a>
              </div>
            ) : (
              <>
                {posti != null ? <Posti posti={posti} /> : null}
                <Link className="fa-cta" to={PATH_PAGAMENTO}>
                  Acquista ora <span aria-hidden="true"><ArrowRight size={20} /></span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
