import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { Clock, CreditCard, Mail, MessageCircle, Sparkles, UserRound, UsersRound } from 'lucide-react'
import { PRENOTAZIONI_DAL, PREZZO } from './offerta'

// «Come funziona» della landing /natale-2026: il viaggio del regalo. I quattro passi sono quattro pacchi lungo una
// scia dorata; scorrendo, la slitta di Babbo Natale vola da un pacco all'altro e disegna la scia. Quando arriva, il
// coperchio salta, esce l'icona del passo con un fascio di luce e il biglietto sotto si accende. Ogni biglietto dice
// di chi è il passo («Tocca a te» o «Ci pensiamo noi») e quanto ci vuole: il titolo «Due minuti per te. Al resto
// pensiamo noi» si vede a colpo d'occhio.
//
// Il percorso si calcola dalla posizione vera dei pacchi (ResizeObserver): orizzontale su computer, verticale su
// telefono, senza misure scritte a mano. Con «riduci movimento» i biglietti sono tutti accesi e la slitta non c'è.

const PASSI = [
  { I: UsersRound, chi: 'te', tempo: '30 secondi', t: 'Scegli per chi', s: 'Una persona, oppure due: ad esempio mamma e papà. Ci lasci nome, cognome e chi prenota.', tono: 'is-red' },
  { I: CreditCard, chi: 'te', tempo: '1 minuto', t: 'Paghi online', s: `${PREZZO}€ con carta o PayPal. La conferma ti arriva subito per email.`, tono: 'is-green' },
  { I: Mail, chi: 'noi', tempo: 'subito', t: 'Ricevi la lettera', s: 'Te la mandiamo per email: la stampi e la metti sotto l’albero.', tono: 'is-gold' },
  { I: MessageCircle, chi: 'noi', tempo: 'dopo Natale', t: 'Fissiamo il primo trattamento', s: `Da ${PRENOTAZIONI_DAL} contattiamo chi hai scelto: lui, su WhatsApp o con una telefonata, oppure te. Prima non sveliamo niente.`, tono: 'is-blue' },
]

// Curva morbida che passa per tutti i punti (Catmull-Rom convertita in curve di Bézier)
function curva(pt) {
  let d = `M${pt[0].x.toFixed(1)} ${pt[0].y.toFixed(1)}`
  for (let i = 0; i < pt.length - 1; i++) {
    const p0 = pt[i - 1] || pt[i]
    const p1 = pt[i]
    const p2 = pt[i + 1]
    const p3 = pt[i + 2] || p2
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }
    d += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

// Tra un pacco e l'altro la slitta fa un balzo: un punto a metà strada, spostato di lato rispetto alla direzione
function balzo(a, b, alto) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const l = Math.hypot(dx, dy) || 1
  return { x: (a.x + b.x) / 2 + (dy / l) * alto, y: (a.y + b.y) / 2 - (dx / l) * alto }
}

function SlittaPiccola() {
  return (
    <svg viewBox="0 0 120 70" className="nat-trip__sleigh-svg" aria-hidden="true">
      {/* sacco */}
      <circle cx="30" cy="26" r="14" fill="#1f8a5a" />
      <rect x="20" y="17" width="8" height="8" rx="1.5" fill="#ff6869" />
      <rect x="31" y="13" width="8" height="8" rx="1.5" fill="#ffd27a" />
      {/* Babbo Natale */}
      <circle cx="62" cy="30" r="13" fill="#e8434a" />
      <circle cx="66" cy="13" r="7" fill="#ffd9c2" />
      <path d="M59 15 q7 15 14 0 q-7 4 -14 0z" fill="#fff" />
      <path d="M58 11 Q 62 -3 76 4 L 72 10 Z" fill="#e8434a" />
      <circle cx="77" cy="4" r="3" fill="#fff" />
      <rect x="57" y="9" width="17" height="4" rx="2" fill="#fff" />
      <path d="M74 28 q10 -2 16 6" stroke="#e8434a" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* slitta */}
      <path d="M12 58 L8 34 Q 8 28 16 30 L 42 38 L 84 38 Q 94 38 98 30 L 106 22 Q 112 44 100 58 Z" fill="#c8323a" stroke="#ffd27a" strokeWidth="2" />
      <path d="M6 66 H 102 Q 116 66 116 54" stroke="#ffd27a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M28 58 v8 M82 58 v8" stroke="#ffd27a" strokeWidth="2.5" />
    </svg>
  )
}

export default function Viaggio() {
  const box = useRef(null)
  const scatole = useRef([])
  const scia = useRef(null)
  const slitta = useRef(null)
  const geo = useRef({ tot: 0, tappe: [] })
  const [d, setD] = useState('')
  const [accesi, setAccesi] = useState(0)
  const fermo = useReducedMotion()

  const { scrollYProgress } = useScroll({ target: box, offset: ['start 78%', 'end 62%'] })

  const sposta = (v) => {
    const p = scia.current
    const { tot, tappe } = geo.current
    if (!p || !tot) return
    const L = Math.min(tot, Math.max(0, v * tot))
    const a = p.getPointAtLength(L)
    const b = p.getPointAtLength(Math.min(tot, L + 2))
    let ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
    ang = Math.max(-28, Math.min(28, ang))
    if (slitta.current) slitta.current.style.transform = `translate(${a.x}px, ${a.y}px) translate(-50%, -78%) rotate(${ang}deg)`
    p.parentNode.querySelector('.nat-trip__glow')?.style.setProperty('stroke-dashoffset', `${tot - L}`)
    const n = tappe.filter((t) => L >= t - 6).length
    setAccesi((x) => (x === n ? x : n))
  }

  // Il percorso passa per il centro di ogni pacco
  const misura = useCallback(() => {
    const el = box.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const pt = scatole.current.map((s) => {
      const q = s.getBoundingClientRect()
      return { x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height / 2 }
    })
    if (pt.length < 2) return
    const orizzontale = Math.abs(pt[1].x - pt[0].x) > Math.abs(pt[1].y - pt[0].y)
    const alto = orizzontale ? 64 : 26
    const n = pt.length
    const inizio = { x: pt[0].x - (pt[1].x - pt[0].x) * 0.42, y: pt[0].y - (pt[1].y - pt[0].y) * 0.42 }
    const fine = { x: pt[n - 1].x + (pt[n - 1].x - pt[n - 2].x) * 0.3, y: pt[n - 1].y + (pt[n - 1].y - pt[n - 2].y) * 0.3 }
    const tutti = [inizio, balzo(inizio, pt[0], alto * 0.6)]
    pt.forEach((p, i) => {
      tutti.push(p)
      if (i < n - 1) tutti.push(balzo(p, pt[i + 1], alto))
    })
    tutti.push(balzo(pt[n - 1], fine, alto * 0.6), fine)
    geo.current.pt = pt
    setD(curva(tutti))
  }, [])

  useLayoutEffect(() => {
    misura()
    const ro = new ResizeObserver(misura)
    if (box.current) ro.observe(box.current)
    document.fonts?.ready?.then(misura)
    return () => ro.disconnect()
  }, [misura])

  // A percorso pronto: lunghezza totale e punto del percorso più vicino a ogni pacco
  useEffect(() => {
    const p = scia.current
    if (!p || !d) return
    const tot = p.getTotalLength()
    const N = 500
    const campioni = Array.from({ length: N + 1 }, (_, i) => {
      const q = p.getPointAtLength((tot * i) / N)
      return { l: (tot * i) / N, x: q.x, y: q.y }
    })
    geo.current.tot = tot
    geo.current.tappe = (geo.current.pt || []).map((s) => campioni.reduce((a, c) => (Math.hypot(c.x - s.x, c.y - s.y) < Math.hypot(a.x - s.x, a.y - s.y) ? c : a)).l)
    sposta(scrollYProgress.get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d])

  useMotionValueEvent(scrollYProgress, 'change', sposta)

  const tutti = fermo ? PASSI.length : accesi
  const tot = geo.current.tot

  return (
    <div className={`nat-trip ${fermo ? 'is-still' : ''}`}>
      <div className="nat-trip__map" ref={box}>
        <svg className="nat-trip__path" aria-hidden="true">
          <path ref={scia} d={d} className="nat-trip__dash" />
          <path d={d} className="nat-trip__glow" style={{ strokeDasharray: tot || 1, strokeDashoffset: tot || 1 }} />
        </svg>
        {!fermo && d ? (
          <div className="nat-trip__sleigh" ref={slitta} aria-hidden="true">
            <span className="nat-trip__sparks" />
            <SlittaPiccola />
          </div>
        ) : null}

        <ol className="nat-trip__list">
          {PASSI.map((p, i) => {
            const on = i < tutti
            const Icona = p.I
            return (
              <li key={p.t} className={`nat-trip__step ${p.tono} ${on ? 'is-on' : ''}`}>
                <div className="nat-trip__station" aria-hidden="true">
                  <span className="nat-trip__beam" />
                  <span className="nat-trip__burst">
                    {Array.from({ length: 8 }, (_, k) => <i key={k} style={{ '--a': `${k * 45}deg` }} />)}
                  </span>
                  <span className="nat-trip__pop"><Icona size={24} /></span>
                  <span className="nat-trip__box" ref={(el) => { scatole.current[i] = el }}>
                    <span className="nat-trip__lid"><i /><i /></span>
                    <span className="nat-trip__body"><b>{i + 1}</b></span>
                  </span>
                </div>

                <div className="nat-trip__card">
                  <span className="nat-trip__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <span className="nat-trip__tags">
                    <span className={`nat-trip__who is-${p.chi}`}>
                      {p.chi === 'te' ? <UserRound size={13} aria-hidden="true" /> : <Sparkles size={13} aria-hidden="true" />}
                      {p.chi === 'te' ? 'Tocca a te' : 'Ci pensiamo noi'}
                    </span>
                    <span className="nat-trip__time"><Clock size={13} aria-hidden="true" /> {p.tempo}</span>
                  </span>
                  <h3>{p.t}</h3>
                  <p>{p.s}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="nat-trip__split">
        <span className="is-te">
          <UserRound size={18} aria-hidden="true" />
          <span><b>Tu</b> passi 1 e 2 · circa due minuti</span>
        </span>
        <span className="is-noi">
          <Sparkles size={18} aria-hidden="true" />
          <span><b>Noi</b> passi 3 e 4 · tutto il resto</span>
        </span>
      </div>
    </div>
  )
}
