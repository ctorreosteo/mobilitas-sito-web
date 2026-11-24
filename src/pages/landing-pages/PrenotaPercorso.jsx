import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useParams } from 'react-router-dom'
// motion col nome maiuscolo: il lint del sito non vede l'uso in JSX (<Motion.p>) e lo darebbe per inutilizzato
import { AnimatePresence, MotionConfig, motion as Motion } from 'framer-motion'
import {
  ArrowRight,
  CalendarCheck,
  CalendarPlus,
  Car,
  Check,
  Clock,
  Loader2,
  MapPin,
  Navigation,
  Repeat,
  Sparkles,
  TrainFront,
  TriangleAlert,
  Zap,
} from 'lucide-react'
import WhatsAppIcon from '../../components/whatsapp/WhatsAppIcon'
import { EASE } from '../../components/home-sections/homeMotion'
import { STUDI } from '../../data/studi'
import '../../styles/mx.css'
import '../../styles/pages/prenota-percorso.css'

// Prossima visita di un percorso (/prenota-percorso/OSTEOPATA/CODICE): ci arriva il paziente che ha un percorso in
// corso, dal bottone «Prenota prossima visita» del messaggio WhatsApp prenota_prossima_visita_percorso che la
// segreteria gli manda dal gestionale (scheda dell'acquisto). Vanno bene anche ?osteopata=…&codice=… (/prenota-percorso).
// Osteopata e studio li decide il gestionale (quelli di riferimento del percorso): il paziente non li sceglie e non vede
// gli altri, sceglie solo giorno e ora fra gli orari liberi da domani a 15 giorni. In cima tre scelte rapide (primo posto,
// come al solito, al ritmo del percorso), poi i 15 giorni in griglia, le ore per fascia e la barra di conferma in basso.
// I due codici restano in sessionStorage e spariscono dall'indirizzo: non devono finire in Analytics e Meta Pixel.

const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE ?? 'https://hq.studiomobilitas.it')
const CHIAVE_SESSIONE = 'prenotaPercorso'
const PERCORSO_PAGINA = '/prenota-percorso'
const WHATSAPP = 'https://wa.me/393518198457'
const TELEFONO = '+39 351 819 8457'

const SETTIMANA = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
const GIORNI_LUNGHI = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica']
const fmtLungo = new Intl.DateTimeFormat('it-IT', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const fmtCorto = new Intl.DateTimeFormat('it-IT', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const fmtMese = new Intl.DateTimeFormat('it-IT', { month: 'long' })

const comeData = (iso) => {
  const [a, m, g] = iso.split('-').map(Number)
  return new Date(a, m - 1, g)
}
const isoDi = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const piuGiorni = (iso, n) => {
  const d = comeData(iso)
  d.setDate(d.getDate() + n)
  return isoDi(d)
}
const distanza = (a, b) => Math.round((comeData(b) - comeData(a)) / 86_400_000)
/** 1 = lunedì … 7 = domenica, come il backend */
const giornoSettimana = (iso) => ((comeData(iso).getDay() + 6) % 7) + 1
const dataLunga = (iso) => fmtLungo.format(comeData(iso))
const prima = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const chiaveStudio = (nome) => (nome || '').replace(/\s+/g, '').toLowerCase()
const minuti = (ora) => {
  const [h, m] = ora.split(':').map(Number)
  return h * 60 + m
}

const FASCE = [
  { nome: 'Mattina', da: '00:00', a: '13:00' },
  { nome: 'Pomeriggio', da: '13:00', a: '17:00' },
  { nome: 'Sera', da: '17:00', a: '24:00' },
]

const fade = (delay, y = 18) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE, delay },
})

// Codici dall'indirizzo (percorso o query), poi tolti dalla barra; se mancano, quelli già letti in questa visita
function leggiCodici(params) {
  if (typeof window === 'undefined') return { osteopata: '', codice: '' }
  const url = new URL(window.location.href)
  const osteopata = (params.osteopata || url.searchParams.get('osteopata') || '').trim().toUpperCase()
  const codice = (params.codice || url.searchParams.get('codice') || '').trim().toUpperCase()
  if (codice) {
    try {
      sessionStorage.setItem(CHIAVE_SESSIONE, JSON.stringify({ osteopata, codice }))
    } catch {
      // navigazione privata o storage bloccato: la pagina funziona lo stesso
    }
    window.history.replaceState(window.history.state, '', PERCORSO_PAGINA)
    return { osteopata, codice }
  }
  try {
    return (
      JSON.parse(sessionStorage.getItem(CHIAVE_SESSIONE)) || {
        osteopata: '',
        codice: '',
      }
    )
  } catch {
    return { osteopata: '', codice: '' }
  }
}

const nomeOsteopata = (o) => (o ? `${o.nome ?? ''} ${o.cognome ?? ''}`.trim() : '')
const iniziali = (o) => `${(o?.nome ?? '').charAt(0)}${(o?.cognome ?? '').charAt(0)}`.toUpperCase() || 'M'
const tuoOsteopata = (o) => (o?.genere === 'FEMMINA' ? 'La tua osteopata' : 'Il tuo osteopata')

/* ——— Calendario del telefono ——— */

const fineVisita = (ora, durata = 60) => {
  const t = minuti(ora) + durata
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}
const stampo = (data, ora) => `${data.replaceAll('-', '')}T${ora.replace(':', '')}00`

function googleCalendarUrl(v, luogo, durata) {
  const qs = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Visita osteopatica - Mobilitas',
    dates: `${stampo(v.data, v.ora)}/${stampo(v.data, fineVisita(v.ora, durata))}`,
    ctz: 'Europe/Rome',
    location: luogo,
    details: `Visita del tuo percorso${v.osteopata ? ` con ${v.osteopata}` : ''}. Per imprevisti: ${TELEFONO}`,
  })
  return `https://calendar.google.com/calendar/render?${qs}`
}

/** File .ics per iPhone, Outlook e gli altri calendari, con un promemoria due ore prima */
function scaricaIcs(v, luogo, durata) {
  const adesso = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
  const testo = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mobilitas//Prenotazione percorso//IT',
    'BEGIN:VEVENT',
    `UID:mobilitas-${v.data}-${v.ora.replace(':', '')}@studiomobilitas.it`,
    `DTSTAMP:${adesso}`,
    `DTSTART;TZID=Europe/Rome:${stampo(v.data, v.ora)}`,
    `DTEND;TZID=Europe/Rome:${stampo(v.data, fineVisita(v.ora, durata))}`,
    'SUMMARY:Visita osteopatica - Mobilitas',
    `LOCATION:${luogo.replace(/,/g, '\\,')}`,
    `DESCRIPTION:Visita del tuo percorso${v.osteopata ? ` con ${v.osteopata}` : ''}. Per imprevisti: ${TELEFONO}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Visita Mobilitas tra 2 ore',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([testo], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'visita-mobilitas.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/* ——— Dati ——— */

function usePercorso(codici) {
  const [stato, setStato] = useState({ caricamento: true })
  const carica = () => {
    if (!codici.codice) {
      setStato({ caricamento: false, dati: { valido: false } })
      return
    }
    setStato((s) => ({ ...s, caricamento: !s.dati, errore: false }))
    const qs = codici.osteopata ? `?${new URLSearchParams({ osteopata: codici.osteopata })}` : ''
    fetch(`${API_BASE}/api/sito/percorso/${encodeURIComponent(codici.codice)}${qs}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) throw new Error(json.message)
        setStato({ caricamento: false, dati: json.data })
      })
      .catch(() => setStato({ caricamento: false, errore: true }))
  }
  useEffect(carica, [codici.codice, codici.osteopata])
  return [stato, carica]
}

/**
 * Le scelte rapide: primo posto libero, come al solito (stesso giorno della settimana, l'ora più vicina a quella
 * abituale, entro un'ora e mezza) e al ritmo del percorso (il primo posto dal giorno in cui toccherebbe, ultima visita
 * + cadenza, entro tre giorni). Le doppie si uniscono: una scelta può avere più motivi.
 */
function scelteRapide(giorni, ritmo) {
  if (!giorni.length) return []
  const scelte = []
  const aggiungi = (data, ora, motivo) => {
    const esistente = scelte.find((s) => s.data === data && s.ora === ora)
    if (esistente) esistente.motivi.push(motivo)
    else scelte.push({ data, ora, motivi: [motivo] })
  }
  const vicinaA = (orari, ora) => [...orari].sort((a, b) => Math.abs(minuti(a) - minuti(ora)) - Math.abs(minuti(b) - minuti(ora)))[0]

  aggiungi(giorni[0].data, giorni[0].orari[0], 'primo')

  if (ritmo?.giornoSettimana && ritmo?.ora) {
    const stessoGiorno = giorni.find((g) => giornoSettimana(g.data) === ritmo.giornoSettimana)
    if (stessoGiorno) {
      const vicina = vicinaA(stessoGiorno.orari, ritmo.ora)
      if (Math.abs(minuti(vicina) - minuti(ritmo.ora)) <= 90) aggiungi(stessoGiorno.data, vicina, 'solito')
    }
  }

  if (ritmo?.ultimaVisita && ritmo?.cadenzaGiorni) {
    const ideale = piuGiorni(ritmo.ultimaVisita, ritmo.cadenzaGiorni)
    const giorno = giorni.find((g) => g.data >= ideale)
    if (giorno && distanza(ideale, giorno.data) <= 3) {
      aggiungi(giorno.data, ritmo.ora ? vicinaA(giorno.orari, ritmo.ora) : giorno.orari[0], 'ritmo')
    }
  }
  return scelte
}

/* ——— Pagina ——— */

export default function PrenotaPercorso() {
  const params = useParams()
  const [codici] = useState(() => leggiCodici(params))
  const [{ caricamento, errore: erroreCarico, dati }, ricarica] = usePercorso(codici)
  // Prenotata adesso: la pagina passa al riepilogo
  const [appenaPrenotata, setAppenaPrenotata] = useState(null)

  useEffect(() => {
    const titoloPrima = document.title
    document.title = 'Prenota la tua prossima visita | Mobilitas'
    let robots = document.querySelector('meta[name="robots"]')
    const robotsPrima = robots?.getAttribute('content')
    if (!robots) {
      robots = document.createElement('meta')
      robots.setAttribute('name', 'robots')
      document.head.appendChild(robots)
    }
    robots.setAttribute('content', 'noindex, nofollow')
    return () => {
      document.title = titoloPrima
      if (robotsPrima == null) robots.remove()
      else robots.setAttribute('content', robotsPrima)
    }
  }, [])

  const fissata = appenaPrenotata ?? dati?.prossima ?? null
  const sede = useMemo(() => {
    const info = STUDI.find((s) => s.id === chiaveStudio(dati?.studio?.nome))
    return {
      nome: info?.nome ?? dati?.studio?.indirizzo ?? dati?.studio?.nome ?? '',
      quartiere: info?.quartiere,
      indicazioniUrl: info?.indicazioniUrl,
      comeArrivare: info?.comeArrivare ?? [],
    }
  }, [dati])

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-page mx-pp">
        <div className="mx-pp__glow" aria-hidden="true" />
        <div className="mx-pp__wrap">
          {caricamento ? (
            <Scheletro />
          ) : erroreCarico ? (
            <Messaggio
              titolo="Il calendario non risponde"
              testo="Non riusciamo a caricarlo in questo momento. Riprova tra poco o scrivici: fissiamo noi la visita."
              azione={
                <button type="button" className="mx-pp__btn" onClick={ricarica}>
                  Riprova
                </button>
              }
            />
          ) : !dati?.valido ? (
            <Messaggio
              titolo="Questo link non funziona"
              testo="Forse è incompleto o non è più valido. Scrivici su WhatsApp e fissiamo insieme la tua prossima visita."
            />
          ) : (
            <>
              <Motion.header className="mx-pp__testa" {...fade(0.05)}>
                <p className="mx-pp__kicker">Il tuo percorso · Prossima visita</p>
                {/* Le dimensioni stanno sugli span: index.css forza gli h1 a 1.5rem sul telefono */}
                <h1 className="mx-pp__titolo">
                  <span className="mx-pp__titolo-a">
                    {fissata ? (dati.nome ? `${dati.nome}, ` : '') : dati.nome ? `Ciao ${dati.nome}, ` : 'Ciao, '}
                  </span>
                  <span className="mx-pp__titolo-b">{fissata ? 'ci vediamo presto' : 'quando ti vediamo?'}</span>
                </h1>
              </Motion.header>

              <SchedaPercorso dati={dati} sede={sede} appena={!!appenaPrenotata} />

              <AnimatePresence mode="wait">
                {fissata ? (
                  <Riepilogo key="fissata" visita={fissata} sede={sede} durata={dati.durataMinuti || 60} appena={!!appenaPrenotata} />
                ) : dati.completato ? (
                  <Messaggio
                    key="completo"
                    titolo="Hai già tutte le visite in calendario"
                    testo="Il tuo percorso è completo. Se vuoi spostare una visita o continuare, scrivici."
                    compatto
                  />
                ) : (
                  <Calendario
                    key="calendario"
                    codici={codici}
                    dati={dati}
                    sede={sede}
                   
                    onRicarica={ricarica}
                    onPrenotata={setAppenaPrenotata}
                  />
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </MotionConfig>
  )
}

function Scheletro() {
  return (
    <div className="mx-pp__scheletro" aria-busy="true" aria-label="Carico il calendario">
      <span className="mx-pp__osso mx-pp__osso--kicker" />
      <span className="mx-pp__osso mx-pp__osso--titolo" />
      <span className="mx-pp__osso mx-pp__osso--scheda" />
      <span className="mx-pp__osso mx-pp__osso--cal" />
    </div>
  )
}

function Messaggio({ titolo, testo, azione, compatto }) {
  return (
    <Motion.section className={`mx-pp__messaggio${compatto ? ' is-compatto' : ''}`} {...fade(0.1)}>
      <h2>
        <span className="mx-pp__messaggio-t">{titolo}</span>
      </h2>
      <p>{testo}</p>
      <div className="mx-pp__messaggio-azioni">
        {azione}
        <a
          className="mx-pp__btn mx-pp__btn--wa"
          href={`${WHATSAPP}?text=${encodeURIComponent('Ciao, vorrei prenotare la prossima visita del mio percorso.')}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon size={18} /> Scrivici su WhatsApp
        </a>
      </div>
    </Motion.section>
  )
}

/** Chi, dove e a che punto: osteopata e studio sono fissi, il paziente non li cambia. */
function SchedaPercorso({ dati, sede, appena }) {
  const p = dati.percorso
  const fatte = p?.effettuate ?? 0
  const totale = p?.numeroVisite ?? 0
  const giaPrenotate = Math.max(0, totale - fatte - (p?.rimanenti ?? 0)) + (appena ? 1 : 0)
  const fissata = appena || !!dati.prossima
  const questa = Math.min(totale, fatte + giaPrenotate + 1)
  return (
    <Motion.section className="mx-pp__scheda" {...fade(0.15)} aria-label="Il tuo percorso">
      <div className="mx-pp__chi">
        <span className="mx-pp__avatar" aria-hidden="true">
          {iniziali(dati.osteopata)}
        </span>
        <div className="mx-pp__chi-testo">
          <p className="mx-pp__etichetta">{tuoOsteopata(dati.osteopata)}</p>
          <p className="mx-pp__nome">{nomeOsteopata(dati.osteopata) || 'Il tuo osteopata'}</p>
          {sede.nome ? (
            <p className="mx-pp__dove">
              <MapPin size={15} aria-hidden="true" /> {sede.nome}
              {sede.quartiere ? <span> · {sede.quartiere}</span> : null}
            </p>
          ) : null}
        </div>
      </div>
      {totale > 1 ? (
        <div className="mx-pp__avanzamento">
          <div className="mx-pp__avanzamento-testa">
            <span>
              {fissata ? (
                'Prossima visita in calendario'
              ) : (
                <>
                  Stai prenotando la visita <strong>{questa}</strong> di {totale}
                </>
              )}
            </span>
            <span className="mx-pp__avanzamento-conto">
              {fatte}/{totale} fatte
            </span>
          </div>
          <div className="mx-pp__tacche" role="img" aria-label={`${fatte} visite fatte su ${totale}`}>
            {Array.from({ length: totale }, (_, i) => (
              <span
                key={i}
                className={
                  i < fatte
                    ? 'is-fatta'
                    : i < fatte + giaPrenotate
                      ? 'is-prenotata'
                      : i === fatte + giaPrenotate && !fissata
                        ? 'is-questa'
                        : ''
                }
              />
            ))}
          </div>
        </div>
      ) : null}
    </Motion.section>
  )
}

/* ——— Calendario ——— */

function Calendario({ codici, dati, sede, onRicarica, onPrenotata }) {
  const disponibilita = useMemo(() => (dati.studi ?? [])[0]?.giorni ?? [], [dati])
  const perGiorno = useMemo(() => new Map(disponibilita.map((g) => [g.data, g.orari])), [disponibilita])
  const ritmo = dati.ritmo
  const scelte = useMemo(() => scelteRapide(disponibilita, ritmo), [disponibilita, ritmo])

  // I giorni della finestra, da domani, anche quelli senza posti (spenti)
  const finestra = useMemo(() => {
    const domani = isoDi(new Date(Date.now() + 86_400_000))
    return Array.from({ length: dati.giorni || 15 }, (_, i) => piuGiorni(domani, i))
  }, [dati.giorni])
  const ideale = ritmo?.ultimaVisita && ritmo?.cadenzaGiorni ? piuGiorni(ritmo.ultimaVisita, ritmo.cadenzaGiorni) : null
  const conSolito = !!ritmo?.giornoSettimana && ritmo.volte >= 2
  // Il giorno «al ritmo» si segna (e si spiega in legenda) solo se cade nella finestra con posti liberi
  const consigliati = useMemo(
    () => new Set(ideale ? finestra.filter((d) => perGiorno.has(d) && Math.abs(distanza(ideale, d)) <= 1) : []),
    [ideale, finestra, perGiorno],
  )

  const [giorno, setGiorno] = useState(null)
  const [ora, setOra] = useState(null)
  const [invio, setInvio] = useState(false)
  const [errore, setErrore] = useState(null)
  const [lampo, setLampo] = useState(0)
  const orariRef = useRef(null)
  const orari = giorno ? (perGiorno.get(giorno) ?? []) : []

  // Dopo un ricaricamento (orario appena preso) la scelta potrebbe non esserci più
  useEffect(() => {
    if (giorno && !perGiorno.has(giorno)) {
      setGiorno(null)
      setOra(null)
    } else if (giorno && ora && !(perGiorno.get(giorno) ?? []).includes(ora)) {
      setOra(null)
    }
  }, [perGiorno, giorno, ora])

  const scegliGiorno = (data) => {
    setGiorno(data)
    setOra(null)
    setErrore(null)
    // Sul telefono le ore stanno sotto la griglia: ci si scende da soli
    setTimeout(
      () =>
        orariRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        }),
      60,
    )
  }
  const scegliRapida = (s) => {
    setGiorno(s.data)
    setOra(s.ora)
    setErrore(null)
    setLampo((n) => n + 1)
  }

  const prenota = async () => {
    if (!giorno || !ora || invio) return
    setInvio(true)
    setErrore(null)
    try {
      const res = await fetch(`${API_BASE}/api/sito/percorso/${encodeURIComponent(codici.codice)}/prenota`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: giorno, ora }),
      })
      const json = await res.json().catch(() => null)
      if (!json?.success) {
        // 409: orario appena preso o visita già prenotata: ricarica dal gestionale
        if (res.status === 409) {
          setOra(null)
          onRicarica()
        }
        throw new Error(json?.message || 'Non siamo riusciti a prenotare. Riprova.')
      }
      onPrenotata(json.data)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      if (typeof window !== 'undefined' && window.fbq) window.fbq('track', 'Schedule')
    } catch (err) {
      setErrore(err.message || 'Non siamo riusciti a prenotare. Riprova.')
    } finally {
      setInvio(false)
    }
  }

  if (!dati.osteopata || !dati.studio || !disponibilita.length) {
    return (
      <Messaggio
        titolo="Nessun posto libero online"
        testo={`Nei prossimi ${dati.giorni || 15} giorni ${nomeOsteopata(dati.osteopata) || 'il tuo osteopata'} non ha posti liberi prenotabili da qui. Scrivici: ti troviamo noi un orario.`}
        compatto
      />
    )
  }

  // Griglia: la prima riga parte dal lunedì della settimana di domani
  const vuoti = giornoSettimana(finestra[0]) - 1
  const mesi = [...new Set(finestra.map((d) => fmtMese.format(comeData(d))))]

  return (
    <Motion.div className="mx-pp__cal" {...fade(0.25)} exit={{ opacity: 0, y: -12 }}>
      {scelte.length > 0 ? (
        <section className="mx-pp__rapide" aria-label="Scelte rapide">
          <p className="mx-pp__sezione" role="heading" aria-level={2}>
            <Sparkles size={16} aria-hidden="true" /> {scelte.length === 1 ? 'Il primo posto libero' : 'Ti proponiamo'}
          </p>
          <div className="mx-pp__rapide-lista" role="radiogroup" aria-label="Scelte rapide">
            {scelte.map((s) => {
              const scelta = giorno === s.data && ora === s.ora
              return (
                <button
                  key={`${s.data}${s.ora}`}
                  type="button"
                  role="radio"
                  aria-checked={scelta}
                  className={`mx-pp__rapida${scelta ? ' is-on' : ''}`}
                  onClick={() => scegliRapida(s)}
                >
                  <span className="mx-pp__rapida-motivi">
                    {s.motivi.map((m) => (
                      <Motivo key={m} motivo={m} ritmo={ritmo} />
                    ))}
                  </span>
                  <span className="mx-pp__rapida-quando">{prima(fmtCorto.format(comeData(s.data)))}</span>
                  <span className="mx-pp__rapida-ora">{s.ora}</span>
                  <span className="mx-pp__rapida-spunta" aria-hidden="true">
                    <Check size={16} strokeWidth={3} />
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ) : null}

      <section className="mx-pp__giorni" aria-label="Scegli il giorno">
        <p className="mx-pp__sezione" role="heading" aria-level={2}>
          <CalendarCheck size={16} aria-hidden="true" /> {scelte.length ? 'Oppure scegli il giorno' : 'Scegli il giorno'}
          <span className="mx-pp__sezione-nota">{mesi.map(prima).join(' – ')}</span>
        </p>
        <div className="mx-pp__griglia" role="radiogroup" aria-label="Giorno">
          {SETTIMANA.map((g) => (
            <span key={g} className="mx-pp__griglia-testa" aria-hidden="true">
              {g}
            </span>
          ))}
          {Array.from({ length: vuoti }, (_, i) => (
            <span key={`v${i}`} aria-hidden="true" />
          ))}
          {finestra.map((d) => {
            const lista = perGiorno.get(d) ?? []
            const libero = lista.length > 0
            const consigliato = consigliati.has(d)
            const solito = conSolito && libero && giornoSettimana(d) === ritmo.giornoSettimana
            return (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={giorno === d}
                disabled={!libero}
                aria-label={`${dataLunga(d)}${libero ? `, ${lista.length} orari liberi` : ', nessun posto'}${consigliato ? ', al ritmo del tuo percorso' : ''}`}
                className={`mx-pp__giorno${giorno === d ? ' is-on' : ''}${consigliato ? ' is-consigliato' : ''}${solito ? ' is-solito' : ''}`}
                onClick={() => scegliGiorno(d)}
              >
                <span className="mx-pp__giorno-n">{comeData(d).getDate()}</span>
                <span className="mx-pp__giorno-p">{libero ? (lista.length === 1 ? '1 posto' : `${lista.length} posti`) : 'pieno'}</span>
              </button>
            )
          })}
        </div>
        {consigliati.size || conSolito ? (
          <p className="mx-pp__legenda">
            {consigliati.size ? (
              <span>
                <i className="mx-pp__punto mx-pp__punto--consigliato" /> al ritmo del tuo percorso
              </span>
            ) : null}
            {conSolito ? (
              <span>
                <i className="mx-pp__punto mx-pp__punto--solito" /> il tuo giorno di solito
              </span>
            ) : null}
          </p>
        ) : null}
      </section>

      <AnimatePresence initial={false} mode="wait">
        {giorno ? (
          <Motion.section
            key={giorno}
            ref={orariRef}
            className="mx-pp__orari"
            aria-label="Scegli l'ora"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <p className="mx-pp__sezione" role="heading" aria-level={2}>
              <Clock size={16} aria-hidden="true" /> {prima(dataLunga(giorno))}
            </p>
            {FASCE.map((f) => {
              const lista = orari.filter((o) => o >= f.da && o < f.a)
              if (!lista.length) return null
              return (
                <div key={f.nome} className="mx-pp__fascia">
                  <p className="mx-pp__fascia-t">{f.nome}</p>
                  <div className="mx-pp__ore" role="radiogroup" aria-label={f.nome}>
                    {lista.map((o) => {
                      const solita = conSolito && ritmo.ora === o
                      return (
                        <button
                          key={o}
                          type="button"
                          role="radio"
                          aria-checked={ora === o}
                          className={`mx-pp__ora${ora === o ? ' is-on' : ''}${solita ? ' is-solita' : ''}`}
                          onClick={() => setOra(o)}
                        >
                          {o}
                          {solita ? <span className="mx-pp__ora-nota">solito</span> : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </Motion.section>
        ) : null}
      </AnimatePresence>

      {/* Barra di conferma: sempre a portata di pollice, in fondo allo schermo */}
      {/* Nel body: dentro la pagina un antenato animato (transform) la staccherebbe dal fondo e il footer, che sta in
          uno strato sopra, la coprirebbe. I colori del sito li definisce la barra stessa (prenota-percorso.css) */}
      {typeof document !== 'undefined'
        ? createPortal(
            <div className="mx-pp__barra" role="region" aria-label="Conferma">
              {errore ? (
                <p className="mx-pp__errore" role="alert">
                  <TriangleAlert size={16} aria-hidden="true" /> {errore}
                </p>
              ) : null}
              <div className="mx-pp__barra-dentro">
                <Motion.div
                  className="mx-pp__barra-scelta"
                  key={`${giorno}${ora}${lampo}`}
                  initial={{ opacity: 0.3, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  aria-live="polite"
                >
                  {giorno && ora ? (
                    <>
                      <strong>
                        {prima(fmtCorto.format(comeData(giorno)))} · {ora}
                      </strong>
                      <span>
                        con {nomeOsteopata(dati.osteopata)} · {sede.nome}
                      </span>
                    </>
                  ) : (
                    <>
                      <strong>{giorno ? "Scegli l'ora" : 'Scegli giorno e ora'}</strong>
                      <span>Visita di un'ora · conferma su WhatsApp</span>
                    </>
                  )}
                </Motion.div>
                <button type="button" className="mx-pp__conferma" disabled={!giorno || !ora || invio} onClick={prenota}>
                  {invio ? (
                    <>
                      <Loader2 className="mx-pp__gira" size={18} aria-hidden="true" /> Prenoto…
                    </>
                  ) : (
                    <>
                      Prenota <ArrowRight size={18} strokeWidth={2.6} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </Motion.div>
  )
}

function Motivo({ motivo, ritmo }) {
  if (motivo === 'primo')
    return (
      <span className="mx-pp__motivo">
        <Zap size={13} aria-hidden="true" /> Primo posto libero
      </span>
    )
  if (motivo === 'solito')
    return (
      <span className="mx-pp__motivo">
        <Repeat size={13} aria-hidden="true" /> {ritmo?.volte >= 2 ? 'Come al solito' : "Come l'ultima volta"}
        {ritmo?.giornoSettimana ? `, di ${GIORNI_LUNGHI[ritmo.giornoSettimana - 1]}` : ''}
      </span>
    )
  return (
    <span className="mx-pp__motivo">
      <Sparkles size={13} aria-hidden="true" /> Al ritmo del tuo percorso
    </span>
  )
}

/* ——— Riepilogo ——— */

function Riepilogo({ visita, sede, durata, appena }) {
  const luogo = `${sede.nome || visita.indirizzo || 'Mobilitas'}, Torino`
  const spostare = `Ciao, devo spostare la visita di ${dataLunga(visita.data)} alle ${visita.ora}.`
  return (
    <Motion.section
      className="mx-pp__fatto"
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      aria-live="polite"
    >
      <span className={`mx-pp__fatto-check${appena ? ' is-appena' : ''}`} aria-hidden="true">
        <Check strokeWidth={3.2} />
      </span>
      <p className="mx-pp__kicker">{appena ? 'Visita prenotata' : 'La tua prossima visita'}</p>
      <h2 className="mx-pp__fatto-quando">
        <span className="mx-pp__fatto-giorno">{prima(dataLunga(visita.data))}</span>
        <span className="mx-pp__fatto-ora">ore {visita.ora}</span>
      </h2>
      <p className="mx-pp__fatto-dove">
        <MapPin size={17} aria-hidden="true" /> {sede.nome || visita.indirizzo}, Torino
        {sede.quartiere ? <small> ({sede.quartiere})</small> : null}
      </p>
      {visita.osteopata ? <p className="mx-pp__fatto-chi">con {visita.osteopata}</p> : null}

      <div className="mx-pp__fatto-azioni">
        <button type="button" className="mx-pp__azione" onClick={() => scaricaIcs(visita, luogo, durata)}>
          <CalendarPlus size={18} aria-hidden="true" /> iPhone e Outlook
        </button>
        <a className="mx-pp__azione" href={googleCalendarUrl(visita, luogo, durata)} target="_blank" rel="noopener noreferrer">
          <CalendarPlus size={18} aria-hidden="true" /> Google Calendar
        </a>
        {sede.indicazioniUrl ? (
          <a className="mx-pp__azione" href={sede.indicazioniUrl} target="_blank" rel="noopener noreferrer">
            <Navigation size={18} aria-hidden="true" /> Indicazioni
          </a>
        ) : null}
      </div>

      {sede.comeArrivare.length ? (
        <ul className="mx-pp__arrivare">
          {sede.comeArrivare.map((c) => (
            <li key={c.testo}>
              {c.tipo === 'metro' ? <TrainFront size={16} aria-hidden="true" /> : <Car size={16} aria-hidden="true" />} {c.testo}
            </li>
          ))}
        </ul>
      ) : null}

      <p className="mx-pp__fatto-nota">
        {appena
          ? 'Ti arriva la conferma su WhatsApp. Dopo questa visita potrai prenotare la successiva dallo stesso link.'
          : 'Dopo questa visita potrai prenotare la successiva da qui.'}
      </p>
      <a className="mx-pp__sposta" href={`${WHATSAPP}?text=${encodeURIComponent(spostare)}`} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon size={16} /> Devi spostarla? Scrivici
      </a>
    </Motion.section>
  )
}
