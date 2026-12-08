import { useEffect, useMemo } from 'react'
import { Albero, Cielo, Ghirlanda, Slitta } from '../natale-2026/Decori'
import { caricaFontNatale } from '../natale-2026/effetti'
import '../../styles/pages/natale-2026.css'
import './natale-sito.css'

// Header e footer di Natale per tutto il sito (Header.jsx e Footer.jsx li mostrano solo nel periodo di
// utils/stagione.js). Riusano i disegni della landing /natale-2026 (Decori.jsx) e il suo CSS; i pezzi propri del
// sito stanno in natale-sito.css, prefisso mx-noel. Tutto decorativo (aria-hidden), niente che si clicchi; con
// «riduci movimento» resta tutto fermo.

const COLORI = ['#ff6869', '#ffd27a', '#72fa93', '#38bdf8', '#f4f4f4']

// ——— Header: neve sul bordo, stelline, slitta che passa dietro, cappello sul logo, lucine appese sotto ———

export function SfondoHeader() {
  return (
    <span className="mx-noel-hbg" aria-hidden="true">
      <span className="mx-noel-hbg__stars" />
      <Slitta className="mx-noel-hbg__sleigh" />
      <span className="mx-noel-hbg__snow" />
    </span>
  )
}

export function CappelloLogo() {
  return (
    <svg className="mx-noel-hat" viewBox="0 0 64 56" aria-hidden="true">
      <path d="M8 44 C 12 22 26 6 44 8 C 52 9 58 16 60 26 C 54 22 48 22 44 26 C 40 30 40 38 40 44 Z" fill="#e8434a" />
      <path d="M14 44 C 18 28 28 16 42 14" stroke="#ff8a8b" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
      <circle className="mx-noel-hat__pom" cx="58" cy="30" r="7" fill="#fff" />
      <rect x="3" y="40" width="44" height="12" rx="6" fill="#fff" />
    </svg>
  )
}

// Filo che pende in archi, con le lampadine esattamente sulla curva (parabola di ogni arco)
export function LuciHeader() {
  const ARCHI = 5
  const PER = 7
  const SAG = 12
  const luci = useMemo(() => {
    const out = []
    for (let a = 0; a < ARCHI; a++) {
      for (let i = 0; i < PER; i++) {
        const u = (i + 0.5) / PER
        out.push({
          x: ((a + u) / ARCHI) * 100,
          y: 4 * SAG * u * (1 - u),
          ang: (1 - 2 * u) * -24,
          c: COLORI[(a * PER + i) % COLORI.length],
          d: (((a * PER + i) * 0.37) % 2.4).toFixed(2),
          k: a * PER + i,
        })
      }
    }
    return out
  }, [])
  const filo = useMemo(() => {
    let d = 'M0 0'
    for (let a = 0; a < ARCHI; a++) d += ` Q ${((a + 0.5) / ARCHI) * 100} ${SAG * 2} ${((a + 1) / ARCHI) * 100} 0`
    return d
  }, [])
  return (
    <div className="mx-noel-lights" aria-hidden="true">
      <div className="mx-noel-lights__in">
      <svg className="mx-noel-lights__wire" viewBox={`0 0 100 ${SAG + 2}`} preserveAspectRatio="none">
        <path d={filo} fill="none" stroke="#0b3a2a" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {luci.map((l) => (
        <i
          key={l.k}
          className={l.k % 2 ? 'is-odd' : ''}
          style={{ left: `${l.x}%`, top: `${l.y}px`, '--c': l.c, '--r': `${l.ang}deg`, animationDelay: `${l.d}s` }}
        />
      ))}
      </div>
    </div>
  )
}

// ——— Footer ———

// Cielo, neve che scende, slitta, ghirlanda in cima. Carica anche la grafia a mano degli auguri.
export function SfondoFooter() {
  useEffect(caricaFontNatale, [])
  return (
    <div className="mx-noel-fbg" aria-hidden="true">
      <Cielo stelle={60} />
      <span className="mx-noel-fbg__fall is-a" />
      <span className="mx-noel-fbg__fall is-b" />
      <Ghirlanda archi={5} perArco={7} className="mx-noel-fbg__garland" />
      <Slitta className="mx-noel-fbg__sleigh" />
    </div>
  )
}

export function AlberoFooter() {
  return (
    <div className="mx-noel-tree" aria-hidden="true">
      <span className="mx-noel-tree__halo" />
      <Albero />
    </div>
  )
}

// Neve sulle lettere del logo gigante: uno strato bianco ritagliato con la forma del logo stesso, solo in cima
export function NeveSulLogo({ src }) {
  return (
    <span className="mx-noel-marksnow" style={{ '--logo': `url(${src})` }} aria-hidden="true">
      <img src={src} alt="" loading="lazy" decoding="async" />
    </span>
  )
}
