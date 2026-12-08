import { useEffect, useRef } from 'react'

// Neve che scende su tutto lo schermo: un canvas fisso sopra la pagina, che non riceve i clic.
// Tre profondità (fiocchi piccoli e lenti dietro, grandi e sfocati davanti), oscillazione col vento, il mouse che
// soffia un po' di lato. Si ferma quando la scheda non è visibile e non parte con «riduci movimento».
// attiva: il bottone «Neve» della pagina la spegne e la riaccende.

const DENSITA = 1 / 9000 // fiocchi per pixel quadrato
const MAX = 260

export default function Neve({ attiva = true, className = 'nat-snow' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !attiva) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let w = 0
    let h = 0
    let dpr = 1
    let fiocchi = []
    let raf = 0
    let vento = 0
    let ventoMouse = 0
    let t = 0

    const nuovo = (sopra = false) => {
      const z = Math.random() // 0 = lontano, 1 = vicino
      return {
        x: Math.random() * w,
        y: sopra ? -10 - Math.random() * h * 0.3 : Math.random() * h,
        r: 0.6 + z * z * 3.4,
        v: 0.25 + z * 1.15,
        fase: Math.random() * Math.PI * 2,
        amp: 0.2 + Math.random() * 0.8,
        a: 0.35 + z * 0.55,
        z,
      }
    }

    const misura = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.min(MAX, Math.round(w * h * DENSITA))
      fiocchi = Array.from({ length: n }, () => nuovo(false))
    }

    const disegna = () => {
      t += 0.008
      vento = Math.sin(t) * 0.35 + Math.sin(t * 0.37) * 0.25
      ventoMouse *= 0.96
      ctx.clearRect(0, 0, w, h)
      for (const f of fiocchi) {
        f.fase += 0.012 + f.z * 0.01
        f.y += f.v
        f.x += Math.sin(f.fase) * f.amp * 0.5 + (vento + ventoMouse) * (0.4 + f.z)
        if (f.y > h + 8) Object.assign(f, nuovo(true))
        if (f.x > w + 8) f.x = -8
        else if (f.x < -8) f.x = w + 8
        ctx.globalAlpha = f.a
        if (f.r > 2.6) {
          // I fiocchi più vicini hanno un alone morbido
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6)
          g.addColorStop(0, 'rgba(255,255,255,1)')
          g.addColorStop(0.55, 'rgba(255,255,255,0.55)')
          g.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(f.x, f.y, f.r * 1.6, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillStyle = '#ffffff'
          ctx.beginPath()
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      raf = window.requestAnimationFrame(disegna)
    }

    let ultimoX = null
    const muovi = (e) => {
      if (ultimoX != null) ventoMouse = Math.max(-2.5, Math.min(2.5, ventoMouse + (e.clientX - ultimoX) * 0.02))
      ultimoX = e.clientX
    }
    const visibilita = () => {
      window.cancelAnimationFrame(raf)
      if (!document.hidden) raf = window.requestAnimationFrame(disegna)
    }

    misura()
    raf = window.requestAnimationFrame(disegna)
    window.addEventListener('resize', misura)
    window.addEventListener('pointermove', muovi, { passive: true })
    document.addEventListener('visibilitychange', visibilita)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', misura)
      window.removeEventListener('pointermove', muovi)
      document.removeEventListener('visibilitychange', visibilita)
      ctx.clearRect(0, 0, w, h)
    }
  }, [attiva])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
