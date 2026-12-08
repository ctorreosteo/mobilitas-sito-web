import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { COLORI_LUCI, scoppioStelline } from './effetti'

// Decorazioni animate della landing di Natale 2026 (/natale-2026), tutte disegnate in SVG o CSS: niente immagini da
// scaricare. Solo decorative (aria-hidden), tranne Babbo Natale che sbircia, che è un bottone.
// Con «riduci movimento» restano ferme (regole in styles/pages/natale-2026.css).

// ——— Ghirlanda di lucine: un filo che pende in archi, con le lampadine che si accendono a turno ———
export function Ghirlanda({ archi = 4, perArco = 7, className = '' }) {
  const W = 1440
  const H = 70
  const luci = useMemo(() => {
    const out = []
    const passo = W / archi
    for (let a = 0; a < archi; a++) {
      for (let i = 0; i < perArco; i++) {
        const u = (i + 0.5) / perArco
        const x = a * passo + u * passo
        const y = 8 + Math.sin(u * Math.PI) * 38
        // Inclinazione della lampadina: segue il filo
        const ang = Math.cos(u * Math.PI) * -28
        out.push({ x, y, ang, c: COLORI_LUCI[(a * perArco + i) % COLORI_LUCI.length], d: ((a * perArco + i) * 0.37) % 2.4 })
      }
    }
    return out
  }, [archi, perArco])
  const filo = useMemo(() => {
    const passo = W / archi
    let d = 'M0 8'
    for (let a = 0; a < archi; a++) d += ` Q ${a * passo + passo / 2} 84 ${(a + 1) * passo} 8`
    return d
  }, [archi])

  return (
    <svg className={`nat-garland ${className}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={filo} fill="none" stroke="#0b3a2a" strokeWidth="3" />
      {luci.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.ang})`}>
          <rect x="-3.5" y="-2" width="7" height="7" rx="1.5" fill="#1b4d3a" />
          <ellipse className="nat-bulb" cx="0" cy="12" rx="6" ry="9" fill={l.c} style={{ '--c': l.c, animationDelay: `${l.d}s` }} />
        </g>
      ))}
    </svg>
  )
}

// ——— Cielo stellato con la luna ———
export function Cielo({ stelle = 46 }) {
  const punti = useMemo(
    () =>
      Array.from({ length: stelle }, (_, i) => ({
        x: (i * 61.8) % 100,
        y: ((i * 37.3) % 62) + 2,
        s: 1 + ((i * 13) % 3),
        d: ((i * 0.53) % 4).toFixed(2),
        t: (2.4 + ((i * 7) % 10) / 4).toFixed(2),
      })),
    [stelle],
  )
  return (
    <div className="nat-sky" aria-hidden="true">
      <span className="nat-moon" />
      {punti.map((p, i) => (
        <i key={i} className="nat-star" style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, animationDelay: `${p.d}s`, animationDuration: `${p.t}s` }} />
      ))}
      <span className="nat-shooting" />
      <span className="nat-shooting is-b" />
    </div>
  )
}

// ——— Una renna in volo (silhouette), di profilo verso destra. naso: la renna davanti col naso rosso ———
function Renna({ x, y, naso = false, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="nat-deer" style={{ animationDelay: `${delay}s` }}>
        <ellipse cx="28" cy="24" rx="14" ry="6.5" />
        <path d="M37 21 L45 9 L50 11 L43 25 Z" />
        <ellipse cx="50" cy="10" rx="6.5" ry="3.6" transform="rotate(18 50 10)" />
        <path className="nat-deer__horn" d="M46 7 l-3 -7 M44.5 3 l-4 -1 M49 6 l1 -7 M49.6 2 l3.4 -2" />
        <path className="nat-deer__leg is-front" d="M38 27 l7 5 l4 -1 M34 28 l5 8" />
        <path className="nat-deer__leg is-back" d="M19 26 l-8 4 l-4 -2 M22 28 l-6 7" />
        <path d="M14 22 l-4 -3" className="nat-deer__horn" />
        {naso ? <circle className="nat-nose" cx="56" cy="12" r="2.6" /> : null}
      </g>
    </g>
  )
}

// ——— La slitta di Babbo Natale che attraversa il cielo, con le renne e una scia di stelline ———
export function Slitta({ className = '' }) {
  return (
    <div className={`nat-sleigh ${className}`} aria-hidden="true">
      <span className="nat-sleigh__trail" />
      <svg viewBox="0 0 390 92" className="nat-sleigh__svg">
        {/* Redini */}
        <path d="M104 40 Q 170 30 330 26" fill="none" stroke="#ffd27a" strokeWidth="1.2" opacity="0.8" />
        <g className="nat-sleigh__body">
          {/* Sacco dei regali */}
          <circle cx="34" cy="34" r="15" fill="#72fa93" />
          <path d="M28 21 q6 4 12 0" stroke="#002552" strokeWidth="2" fill="none" />
          <rect x="22" y="26" width="9" height="9" rx="1.5" fill="#ff6869" />
          <rect x="35" y="22" width="8" height="8" rx="1.5" fill="#ffd27a" />
          {/* Babbo Natale */}
          <circle cx="64" cy="36" r="13" fill="#e8434a" />
          <rect x="52" y="42" width="24" height="4" rx="2" fill="#2a1a10" />
          <circle cx="68" cy="19" r="7" fill="#ffd9c2" />
          <path d="M61 21 q7 15 14 0 q-7 4 -14 0z" fill="#fff" />
          <path d="M60 17 Q 64 2 78 9 L 74 16 Z" fill="#e8434a" />
          <circle cx="79" cy="9" r="3" fill="#fff" />
          <rect x="59" y="15" width="17" height="4" rx="2" fill="#fff" />
          <path d="M76 32 q10 -2 16 6" stroke="#e8434a" strokeWidth="5" strokeLinecap="round" fill="none" />
          {/* Slitta */}
          <path d="M14 66 L10 42 Q 10 36 18 38 L 44 46 L 84 46 Q 94 46 98 38 L 106 30 Q 112 52 100 66 Z" fill="#c8323a" stroke="#ffd27a" strokeWidth="2" />
          <path d="M22 56 q 30 6 66 0" stroke="#ffd27a" strokeWidth="1.5" fill="none" opacity="0.8" />
          <path d="M8 76 H 104 Q 118 76 118 64" stroke="#ffd27a" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M30 66 v10 M84 66 v10" stroke="#ffd27a" strokeWidth="2.5" />
        </g>
        <g fill="#f4f4f4" stroke="#f4f4f4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <Renna x={140} y={30} delay={0.15} />
          <Renna x={205} y={22} delay={0.3} />
          <Renna x={270} y={30} delay={0.05} />
          <Renna x={332} y={16} naso delay={0.22} />
        </g>
      </svg>
    </div>
  )
}

// ——— Torino innevata: colline, tetti e la Mole, con le finestre accese ———
export function Torino({ className = '' }) {
  const finestre = useMemo(
    () =>
      [
        [86, 168], [104, 168], [86, 184], [236, 160], [252, 176], [404, 172], [420, 172], [560, 164],
        [578, 180], [700, 176], [1128, 170], [1146, 186], [1270, 174], [1290, 174], [1360, 182],
      ].map(([x, y], i) => ({ x, y, d: ((i * 0.9) % 5).toFixed(1) })),
    [],
  )
  return (
    <svg className={`nat-city ${className}`} viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 240 V150 Q 180 104 380 138 T 760 126 T 1120 118 T 1440 132 V240 Z" fill="#0a3466" />
      <g fill="#062b57">
        <rect x="70" y="150" width="56" height="90" />
        <path d="M66 152 L98 128 L130 152 Z" />
        <rect x="224" y="146" width="44" height="94" />
        <rect x="390" y="156" width="48" height="84" />
        <path d="M386 158 L414 136 L442 158 Z" />
        <rect x="548" y="148" width="46" height="92" />
        <rect x="690" y="160" width="40" height="80" />
        <rect x="1110" y="152" width="54" height="88" />
        <path d="M1106 154 L1137 130 L1168 154 Z" />
        <rect x="1256" y="158" width="52" height="82" />
        <rect x="1348" y="166" width="40" height="74" />
        {/* La Mole Antonelliana */}
        <rect x="880" y="150" width="112" height="90" />
        <rect x="892" y="132" width="88" height="20" />
        <path d="M896 134 C 914 96 926 76 936 50 L 936 50 C 946 76 958 96 976 134 Z" />
        <rect x="928" y="34" width="16" height="18" />
        <path d="M931 34 L936 -2 L941 34 Z" />
      </g>
      <g fill="#ffd27a">
        {finestre.map((f, i) => (
          <rect key={i} className="nat-window" x={f.x} y={f.y} width="8" height="10" rx="1" style={{ animationDelay: `${f.d}s` }} />
        ))}
        <circle className="nat-mole-star" cx="936" cy="0" r="4" />
      </g>
      {/* Neve sui tetti e manto in primo piano (colore in CSS: è quello della sezione che segue) */}
      <g className="nat-city__snow" fill="#fbf6ee">
        <path d="M66 152 L98 128 L130 152 L124 152 L98 134 L72 152 Z" />
        <path d="M386 158 L414 136 L442 158 L436 158 L414 142 L392 158 Z" />
        <path d="M1106 154 L1137 130 L1168 154 L1162 154 L1137 136 L1112 154 Z" />
        <path d="M892 132 h88 v4 q-44 6 -88 0 Z" />
        <path d="M0 240 V206 Q 120 186 260 200 T 560 196 T 900 204 T 1200 194 T 1440 202 V240 Z" />
      </g>
    </svg>
  )
}

// ——— Pallina di Natale appesa, che dondola ———
export function Pallina({ colore = '#ff6869', lunghezza = 90, size = 46, className = '', style }) {
  return (
    <span className={`nat-bauble ${className}`} style={{ '--len': `${lunghezza}px`, '--size': `${size}px`, ...style }} aria-hidden="true">
      <span className="nat-bauble__string" />
      <svg viewBox="0 0 60 72" className="nat-bauble__ball">
        <rect x="23" y="0" width="14" height="10" rx="2" fill="#ffd27a" />
        <circle cx="30" cy="40" r="28" fill={colore} />
        <path d="M6 34 Q 30 44 54 34" stroke="rgba(255,255,255,0.55)" strokeWidth="3" fill="none" />
        <path d="M4 44 Q 30 54 56 44" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeDasharray="2 5" fill="none" />
        <ellipse cx="19" cy="28" rx="6" ry="9" fill="rgba(255,255,255,0.45)" transform="rotate(30 19 28)" />
      </svg>
    </span>
  )
}

// ——— Fiocco di neve disegnato ———
export function Fiocco({ size = 24, className = '' }) {
  return (
    <svg className={`nat-flake ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      {[0, 60, 120].map((r) => (
        <g key={r} transform={`rotate(${r} 12 12)`}>
          <path d="M12 2 V22" />
          <path d="M12 6 l-2.5 -2.5 M12 6 l2.5 -2.5 M12 18 l-2.5 2.5 M12 18 l2.5 2.5" />
        </g>
      ))}
    </svg>
  )
}

// ——— Albero di Natale con le luci che brillano e la stella in cima ———
export function Albero({ className = '' }) {
  const luci = useMemo(() => {
    const out = []
    const file = [
      [100, 70, 3], [100, 110, 5], [100, 150, 7], [100, 190, 9], [100, 232, 11],
    ]
    file.forEach(([cx, y, n], r) => {
      for (let i = 0; i < n; i++) {
        const spread = 14 + r * 15
        const x = cx - spread + (i * (spread * 2)) / Math.max(1, n - 1)
        out.push({ x, y: y + Math.sin(i) * 4, c: COLORI_LUCI[(i + r) % 4], d: ((i * 0.41 + r * 0.7) % 2.2).toFixed(2) })
      }
    })
    return out
  }, [])
  return (
    <svg className={`nat-tree ${className}`} viewBox="0 0 200 300" aria-hidden="true">
      <rect x="88" y="252" width="24" height="34" rx="3" fill="#5b3a24" />
      <path d="M100 30 L150 100 H128 L170 160 H140 L186 232 H14 L60 160 H30 L72 100 H50 Z" fill="#0f5b3b" />
      <path d="M100 30 L150 100 H128 L170 160 H140 L186 232 H100 Z" fill="#0b4a30" />
      <path d="M52 98 Q 100 118 146 92 M34 158 Q 100 182 166 152 M20 228 Q 100 252 182 224" stroke="#ffd27a" strokeWidth="2" fill="none" strokeDasharray="1 6" strokeLinecap="round" />
      {luci.map((l, i) => (
        <circle key={i} className="nat-tree__light" cx={l.x} cy={l.y} r="4.2" fill={l.c} style={{ '--c': l.c, animationDelay: `${l.d}s` }} />
      ))}
      <g className="nat-tree__star">
        <path d="M100 4 L107 22 L126 22 L111 33 L117 51 L100 40 L83 51 L89 33 L74 22 L93 22 Z" fill="#ffd27a" />
      </g>
      {/* Regali sotto l'albero */}
      <g className="nat-tree__gifts">
        <rect x="30" y="256" width="40" height="34" rx="3" fill="#ff6869" />
        <rect x="46" y="256" width="8" height="34" fill="#ffd27a" />
        <rect x="128" y="262" width="34" height="28" rx="3" fill="#72fa93" />
        <rect x="141" y="262" width="8" height="28" fill="#002552" />
        <rect x="160" y="270" width="28" height="20" rx="3" fill="#38bdf8" />
        <rect x="170" y="270" width="7" height="20" fill="#f4f4f4" />
      </g>
    </svg>
  )
}

// ——— Stelline che seguono il mouse (solo con un mouse vero, mai su telefono) ———
export function ScieStelline() {
  const ref = useRef(null)
  useEffect(() => {
    const box = ref.current
    if (!box) return undefined
    if (!window.matchMedia?.('(pointer: fine)').matches) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const pool = Array.from({ length: 22 }, () => {
      const s = document.createElement('i')
      box.appendChild(s)
      return s
    })
    let k = 0
    let ultimo = 0
    const muovi = (e) => {
      const ora = performance.now()
      if (ora - ultimo < 28) return
      ultimo = ora
      const s = pool[k++ % pool.length]
      s.style.left = `${e.clientX}px`
      s.style.top = `${e.clientY}px`
      s.style.setProperty('--dx', `${(Math.random() - 0.5) * 30}px`)
      s.style.setProperty('--c', COLORI_LUCI[k % 4])
      s.classList.remove('is-on')
      void s.offsetWidth // riparte l'animazione
      s.classList.add('is-on')
    }
    window.addEventListener('pointermove', muovi, { passive: true })
    return () => {
      window.removeEventListener('pointermove', muovi)
      pool.forEach((s) => s.remove())
    }
  }, [])
  return <div ref={ref} className="nat-trail" aria-hidden="true" />
}

// ——— Babbo Natale che sbircia dall'angolo in basso: appare dopo l'apertura, saluta, al tocco porta al regalo ———
export function BabboSbircia({ onVai, nascosto = false }) {
  const [visibile, setVisibile] = useState(false)
  const [chiuso, setChiuso] = useState(false)
  const [fumetto, setFumetto] = useState(false)

  useEffect(() => {
    const scorri = () => setVisibile(window.scrollY > window.innerHeight * 0.9)
    scorri()
    window.addEventListener('scroll', scorri, { passive: true })
    return () => window.removeEventListener('scroll', scorri)
  }, [])

  useEffect(() => {
    if (!visibile) return undefined
    const t = window.setTimeout(() => setFumetto(true), 900)
    const t2 = window.setTimeout(() => setFumetto(false), 6500)
    return () => {
      window.clearTimeout(t)
      window.clearTimeout(t2)
    }
  }, [visibile])

  const mostra = visibile && !chiuso && !nascosto
  return (
    <AnimatePresence>
      {mostra ? (
        <motion.div
          className="nat-santa"
          initial={{ y: 160, rotate: 8 }}
          animate={{ y: 0, rotate: 0 }}
          exit={{ y: 180 }}
          transition={{ type: 'spring', stiffness: 160, damping: 16 }}
        >
          <AnimatePresence>
            {fumetto ? (
              <motion.p
                className="nat-santa__bubble"
                initial={{ opacity: 0, scale: 0.6, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              >
                Oh oh oh! Hai già pensato al regalo per mamma e papà?
              </motion.p>
            ) : null}
          </AnimatePresence>
          <button type="button" className="nat-santa__btn" onClick={(e) => { scoppioStelline(e); onVai?.() }} onMouseEnter={() => setFumetto(true)} aria-label="Prepara il regalo di Natale">
            <svg viewBox="0 0 120 130" className="nat-santa__svg" aria-hidden="true">
              <g className="nat-santa__hand">
                <circle cx="108" cy="92" r="9" fill="#e8434a" />
                <rect x="99" y="98" width="18" height="6" rx="3" fill="#fff" />
              </g>
              <path d="M18 58 Q 26 10 74 14 Q 102 18 108 48 L 92 44 Q 84 30 70 32 Z" fill="#e8434a" />
              <path d="M22 58 Q 30 22 70 22 Q 88 24 98 40" fill="#c8323a" opacity="0.5" />
              <circle className="nat-santa__pom" cx="108" cy="50" r="9" fill="#fff" />
              <circle cx="60" cy="76" r="25" fill="#ffd9c2" />
              <g className="nat-santa__eyes" fill="#002552">
                <circle cx="51" cy="72" r="3" />
                <circle cx="69" cy="72" r="3" />
              </g>
              <circle cx="44" cy="82" r="5" fill="#ff9a9a" opacity="0.6" />
              <circle cx="76" cy="82" r="5" fill="#ff9a9a" opacity="0.6" />
              <path d="M32 78 Q 32 124 60 128 Q 88 124 88 78 Q 78 96 60 94 Q 42 96 32 78 Z" fill="#fff" />
              <ellipse cx="52" cy="88" rx="9" ry="5" fill="#fff" />
              <ellipse cx="68" cy="88" rx="9" ry="5" fill="#fff" />
              <circle cx="60" cy="83" r="4.5" fill="#f08080" />
              <path d="M54 100 Q 60 105 66 100" stroke="#c8323a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <rect x="14" y="52" width="92" height="15" rx="7.5" fill="#fff" />
            </svg>
          </button>
          <button type="button" className="nat-santa__close" onClick={() => setChiuso(true)} aria-label="Nascondi Babbo Natale">
            <X size={14} aria-hidden="true" />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

// ——— Corona d'avvento: foglie di abete, bacche rosse, lucine e un fiocco. Al centro quello che le si passa ———
export function Corona({ children, className = '' }) {
  const foglie = useMemo(() => {
    const out = []
    const N = 44
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2
      const r = 92 + (i % 3 === 0 ? 7 : i % 3 === 1 ? -6 : 1)
      out.push({
        x: 120 + Math.cos(a) * r,
        y: 120 + Math.sin(a) * r,
        rot: (a * 180) / Math.PI + (i % 2 ? 35 : -35),
        c: ['#0f5b3b', '#17734b', '#0b4a30', '#1f8a5a'][i % 4],
      })
    }
    return out
  }, [])
  const bacche = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * Math.PI * 2 + 0.3
        const r = 92 + ((i * 7) % 11) - 5
        return { x: 120 + Math.cos(a) * r, y: 120 + Math.sin(a) * r }
      }),
    [],
  )
  const luci = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + 0.12
        const r = 98 + (i % 2 ? -12 : 10)
        return { x: 120 + Math.cos(a) * r, y: 120 + Math.sin(a) * r, d: ((i * 0.37) % 2.2).toFixed(2) }
      }),
    [],
  )
  return (
    <div className={`nat-wreath ${className}`}>
      <svg viewBox="0 0 240 240" className="nat-wreath__svg" aria-hidden="true">
        <circle cx="120" cy="120" r="92" fill="none" stroke="#08331f" strokeWidth="26" />
        {foglie.map((f, i) => (
          <ellipse key={i} cx={f.x} cy={f.y} rx="17" ry="6.5" fill={f.c} transform={`rotate(${f.rot} ${f.x} ${f.y})`} />
        ))}
        {luci.map((l, i) => (
          <circle key={`l${i}`} className="nat-wreath__light" cx={l.x} cy={l.y} r="2.6" fill="#ffd27a" style={{ animationDelay: `${l.d}s` }} />
        ))}
        {bacche.map((b, i) => (
          <g key={`b${i}`}>
            <circle cx={b.x} cy={b.y} r="5.5" fill="#d7343c" />
            <circle cx={b.x + 4} cy={b.y + 3} r="4.5" fill="#e8434a" />
            <circle cx={b.x - 1.5} cy={b.y - 2} r="1.6" fill="rgba(255,255,255,0.7)" />
          </g>
        ))}
        {/* Fiocco in basso */}
        <g transform="translate(120 214)">
          <path d="M-4 2 L-26 34 L-16 34 L-8 44 L0 6 Z" fill="#b72b33" />
          <path d="M4 2 L26 34 L16 34 L8 44 L0 6 Z" fill="#c8323a" />
          <path d="M0 0 C -14 -22 -44 -16 -36 2 C -30 14 -10 8 0 0 Z" fill="#e8434a" />
          <path d="M0 0 C 14 -22 44 -16 36 2 C 30 14 10 8 0 0 Z" fill="#e8434a" />
          <path d="M-6 -2 C -14 -10 -26 -10 -28 -2" stroke="#ff8a8b" strokeWidth="2" fill="none" strokeLinecap="round" />
          <rect x="-7" y="-7" width="14" height="13" rx="4" fill="#c8323a" />
        </g>
      </svg>
      {children ? <div className="nat-wreath__in">{children}</div> : null}
    </div>
  )
}

// ——— Rametto di agrifoglio ———
export function Agrifoglio({ className = '', size = 64 }) {
  return (
    <svg className={`nat-holly ${className}`} width={size} height={size * 0.72} viewBox="0 0 100 72" aria-hidden="true">
      <path d="M50 40 C 40 30 30 34 22 26 C 24 34 14 34 8 32 C 14 40 8 46 4 50 C 16 50 22 58 30 54 C 32 60 42 58 50 40 Z" fill="#17734b" />
      <path d="M50 40 C 60 30 70 34 78 26 C 76 34 86 34 92 32 C 86 40 92 46 96 50 C 84 50 78 58 70 54 C 68 60 58 58 50 40 Z" fill="#0f5b3b" />
      <path d="M50 40 C 38 42 24 44 10 48 M50 40 C 62 42 76 44 90 48" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" fill="none" />
      <circle cx="44" cy="36" r="7" fill="#e8434a" />
      <circle cx="56" cy="35" r="7" fill="#d7343c" />
      <circle cx="50" cy="26" r="7" fill="#e8434a" />
      <circle cx="47" cy="23" r="2" fill="rgba(255,255,255,0.7)" />
      <circle cx="41" cy="33" r="2" fill="rgba(255,255,255,0.6)" />
    </svg>
  )
}
