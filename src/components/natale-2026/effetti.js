// Effetti della landing di Natale 2026 fuori dai componenti (Decori.jsx, RegaloForm.jsx, pagine)

export const COLORI_LUCI = ['#ff6869', '#72fa93', '#ffd27a', '#38bdf8', '#f4f4f4']

// ——— Esplosione di stelline (al clic sui bottoni del regalo) ———
export function scoppioStelline(e) {
  if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const x = e?.clientX ?? window.innerWidth / 2
  const y = e?.clientY ?? window.innerHeight / 2
  const box = document.createElement('div')
  box.className = 'nat-burst'
  box.style.left = `${x}px`
  box.style.top = `${y}px`
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('i')
    const a = (i / 16) * Math.PI * 2
    const d = 40 + Math.random() * 50
    s.style.setProperty('--x', `${Math.cos(a) * d}px`)
    s.style.setProperty('--y', `${Math.sin(a) * d}px`)
    s.style.setProperty('--c', COLORI_LUCI[i % 4])
    box.appendChild(s)
  }
  document.body.appendChild(box)
  window.setTimeout(() => box.remove(), 900)
}

// ——— Font della pagina di Natale: un corsivo con le grazie per i titoli e una grafia a mano per lettera e note.
// Caricati solo qui (non nel resto del sito), con un <link> invece di @import nel CSS: nel bundle unico l'@import
// finirebbe a metà file e il browser lo ignorerebbe.
const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=Caveat:wght@500;700&display=swap'

export function caricaFontNatale() {
  if (typeof document === 'undefined' || document.getElementById('nat-font')) return
  const l = document.createElement('link')
  l.id = 'nat-font'
  l.rel = 'stylesheet'
  l.href = FONT_URL
  document.head.appendChild(l)
}
