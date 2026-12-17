import { useId, useMemo } from 'react'
import { motion } from 'framer-motion'
import { ETA_MINIMA } from './offerta'

// Sigillo di ceralacca «75+»: bordo irregolare come la cera vera, anello dorato e «75+» in corsivo dorato al centro.
// mini: la versione piccola, ferma, senza scritta circolare, usata come icona del punto «Riservato a chi ha 75 anni
// e più» nell'apertura di /natale-2026. Quella grande ha la scritta che gira e cade come un timbro; con «riduci
// movimento» è ferma. L'età viene da offerta.js.

const TESTO = `Riservato a chi ha ${ETA_MINIMA} anni e più · `

export default function Sigillo({ className = '', mini = false }) {
  const id = useId().replace(/:/g, '')

  // Bordo della cera: un cerchio un po' irregolare
  const cera = useMemo(() => {
    const N = 90
    const pt = Array.from({ length: N }, (_, i) => {
      const a = (i / N) * Math.PI * 2
      const r = 56 + 2.2 * Math.sin(a * 7) + 1.4 * Math.sin(a * 13 + 1) + 0.8 * Math.sin(a * 23 + 2)
      return `${(60 + Math.cos(a) * r).toFixed(2)},${(60 + Math.sin(a) * r).toFixed(2)}`
    })
    return `M${pt.join(' L')} Z`
  }, [])

  if (mini) {
    return (
      <span className={`nat-seal is-mini ${className}`} aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <defs>
            <radialGradient id={`${id}-cera`} cx="38%" cy="32%" r="75%">
              <stop offset="0" stopColor="#ff6b70" />
              <stop offset="0.45" stopColor="#d7343c" />
              <stop offset="1" stopColor="#8f1a22" />
            </radialGradient>
            <linearGradient id={`${id}-oro`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff1c9" />
              <stop offset="0.45" stopColor="#ffd27a" />
              <stop offset="1" stopColor="#d99a35" />
            </linearGradient>
          </defs>
          <path d={cera} fill={`url(#${id}-cera)`} />
          <circle cx="60" cy="60" r="44" fill="none" stroke={`url(#${id}-oro)`} strokeWidth="3" />
          <text x="55" y="76" textAnchor="middle" className="nat-seal__num is-mini" fill={`url(#${id}-oro)`}>{ETA_MINIMA}</text>
          <text x="88" y="56" textAnchor="middle" className="nat-seal__plus is-mini" fill={`url(#${id}-oro)`}>+</text>
          <ellipse cx="38" cy="30" rx="16" ry="7" fill="rgba(255,255,255,0.28)" transform="rotate(-35 38 30)" />
        </svg>
      </span>
    )
  }

  return (
    <motion.span
      className={`nat-seal ${className}`}
      role="img"
      aria-label={`Riservato a chi ha ${ETA_MINIMA} anni e più`}
      initial={{ opacity: 0, scale: 1.8, rotate: -40 }}
      animate={{ opacity: 1, scale: 1, rotate: -10 }}
      transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 1.5 }}
    >
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}-cera`} cx="38%" cy="32%" r="75%">
            <stop offset="0" stopColor="#ff6b70" />
            <stop offset="0.45" stopColor="#d7343c" />
            <stop offset="1" stopColor="#8f1a22" />
          </radialGradient>
          <linearGradient id={`${id}-oro`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff1c9" />
            <stop offset="0.45" stopColor="#ffd27a" />
            <stop offset="1" stopColor="#d99a35" />
          </linearGradient>
          <path id={`${id}-giro`} d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
        </defs>

        {/* cera */}
        <path d={cera} fill={`url(#${id}-cera)`} />
        <circle cx="60" cy="60" r="49" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="3" />
        <circle cx="60" cy="60" r="34" fill="rgba(120,16,24,0.35)" />

        {/* scritta circolare che gira */}
        <g className="nat-seal__ring">
          <text className="nat-seal__txt">
            <textPath href={`#${id}-giro`} startOffset="0" textLength="279" lengthAdjust="spacing">{TESTO}</textPath>
          </text>
        </g>

        {/* anello dorato e 75+ */}
        <circle cx="60" cy="60" r="35" fill="none" stroke={`url(#${id}-oro)`} strokeWidth="1.6" />
        <circle cx="60" cy="60" r="31.5" fill="none" stroke={`url(#${id}-oro)`} strokeWidth="0.6" strokeDasharray="1.5 2.5" />
        <text x="57" y="70" textAnchor="middle" className="nat-seal__num" fill={`url(#${id}-oro)`}>{ETA_MINIMA}</text>
        <text x="81" y="56" textAnchor="middle" className="nat-seal__plus" fill={`url(#${id}-oro)`}>+</text>
        <path d="M44 78 h32" stroke={`url(#${id}-oro)`} strokeWidth="0.8" strokeLinecap="round" />
        <text x="60" y="87" textAnchor="middle" className="nat-seal__anni">anni</text>

        {/* riflesso della cera */}
        <ellipse cx="40" cy="30" rx="14" ry="6" fill="rgba(255,255,255,0.28)" transform="rotate(-35 40 30)" />
      </svg>
      <span className="nat-seal__shine" aria-hidden="true" />
    </motion.span>
  )
}
