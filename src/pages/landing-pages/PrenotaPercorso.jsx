import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
// motion col nome maiuscolo: il lint del sito non vede l'uso in JSX (<Motion.p>) e lo darebbe per inutilizzato
import { AnimatePresence, MotionConfig, motion as Motion } from 'framer-motion'
import { ArrowRight, CalendarCheck, CalendarClock, CalendarPlus, Check, Loader2, MapPin, Navigation, TriangleAlert } from 'lucide-react'
import WhatsAppIcon from '../../components/whatsapp/WhatsAppIcon'
import { EASE } from '../../components/home-sections/homeMotion'
import { STUDI } from '../../data/studi'
import '../../styles/mx.css'
import '../../styles/pages/thankyou.css'
import '../../components/prenota-visita/prenota-visita.css'
import '../../styles/pages/prenota-percorso.css'

// Prossima visita di un percorso (/prenota-percorso/OSTEOPATA/CODICE): ci arriva il paziente che ha un percorso in
// corso, dal bottone «Prenota prossima visita» del messaggio WhatsApp prenota_prossima_visita_percorso che la
// segreteria gli manda dal gestionale (scheda dell'acquisto).
// OSTEOPATA è il codice pubblico del suo osteopata di riferimento (mai l'id), CODICE il codice casuale del link del
// percorso. Vanno bene anche ?osteopata=…&codice=… (/prenota-percorso). Il gestionale mostra gli orari liberi di
// quell'osteopata da domani a 15 giorni e, alla prenotazione, crea la visita sul percorso e manda la conferma su WhatsApp.
// I due codici restano in sessionStorage e spariscono dall'indirizzo: non devono finire in Analytics e Meta Pixel.

const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE ?? 'https://hq.studiomobilitas.it')
const CHIAVE_SESSIONE = 'prenotaPercorso'
const PERCORSO_PAGINA = '/prenota-percorso'
const WHATSAPP = 'https://wa.me/393518198457'
const MESSAGGIO_WHATSAPP = 'Ciao, vorrei prenotare la prossima visita del mio percorso.'

const fmtGiorno = new Intl.DateTimeFormat('it-IT', { weekday: 'short' })
const fmtMese = new Intl.DateTimeFormat('it-IT', { month: 'short' })
const fmtLungo = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
const comeData = (iso) => {
  const [a, m, g] = iso.split('-').map(Number)
  return new Date(a, m - 1, g)
}
const dataLunga = (iso) => fmtLungo.format(comeData(iso))
const prima = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const chiaveStudio = (nome) => (nome || '').replace(/\s+/g, '').toLowerCase()

const FASCE = [
  { nome: 'Mattina', da: '00:00', a: '13:00' },
  { nome: 'Pomeriggio', da: '13:00', a: '17:00' },
  { nome: 'Sera', da: '17:00', a: '24:00' },
]

const fade = (delay, y = 24) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: EASE, delay },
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
    return JSON.parse(sessionStorage.getItem(CHIAVE_SESSIONE)) || { osteopata: '', codice: '' }
  } catch {
    return { osteopata: '', codice: '' }
  }
}

const googleCalendarUrl = (v, studio) => {
  const [h, m] = v.ora.split(':').map(Number)
  const fine = `${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  const t = (data, ora) => `${data.replaceAll('-', '')}T${ora.replace(':', '')}00`
  const qs = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Visita osteopatica - Mobilitas',
    dates: `${t(v.data, v.ora)}/${t(v.data, fine)}`,
    ctz: 'Europe/Rome',
    location: studio ? `${studio.nome}, Torino` : 'Mobilitas, Torino',
    details: `Visita del tuo percorso${v.osteopata ? ` con ${v.osteopata}` : ''}. Per imprevisti: +39 351 819 8457`,
  })
  return `https://calendar.google.com/calendar/render?${qs}`
}

// «il tuo osteopata Mario Rossi» / «la tua osteopata Giulia Bianchi»
const tuoOsteopata = (o) => {
  if (!o) return 'il tuo osteopata'
  const nome = `${o.nome ?? ''} ${o.cognome ?? ''}`.trim()
  return o.genere === 'FEMMINA' ? `la tua osteopata ${nome}` : `il tuo osteopata ${nome}`
}

function usePercorso(codici) {
  const [stato, setStato] = useState({ caricamento: true })
  const carica = () => {
    if (!codici.codice) {
      setStato({ caricamento: false, dati: { valido: false } })
      return
    }
    setStato((s) => ({ ...s, caricamento: true, errore: false }))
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

function BottoneWhatsApp({ testo = 'Scrivici su WhatsApp' }) {
  return (
    <div className="mx-ty__cta">
      <a className="mx-btn mx-btn--primary" href={`${WHATSAPP}?text=${encodeURIComponent(MESSAGGIO_WHATSAPP)}`} target="_blank" rel="noopener noreferrer">
        <span className="mx-btn__icon">
          <WhatsAppIcon size={18} />
        </span>
        {testo}
      </a>
    </div>
  )
}

export default function PrenotaPercorso() {
  const params = useParams()
  const [codici] = useState(() => leggiCodici(params))
  const [{ caricamento, errore: erroreCarico, dati }, ricarica] = usePercorso(codici)
  // Prenotata adesso dal calendario: la pagina passa al riepilogo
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

  const nome = dati?.nome
  // Visita già in calendario (prenotata adesso o prima): il titolo non invita più a prenotare
  const fissata = !!appenaPrenotata || !!dati?.prossima
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-page mx-ty mx-pp">
        <div className="mx-ty__glow" aria-hidden="true" />
        <div className="mx-ty__wrap">
          <Motion.p className="mx-kicker" {...fade(0.1)}>
            Il tuo percorso · Prossima visita
          </Motion.p>
          <Motion.h1 className="mx-h mx-ty__title" {...fade(0.2)}>
            {fissata ? (
              <>
                {nome ? `${nome}, la tua ` : 'La tua '}
                <span className="mx-accent">prossima visita</span> è fissata
              </>
            ) : nome ? (
              <>
                {nome}, prenota la tua <span className="mx-accent">prossima visita</span>
              </>
            ) : (
              <>
                Prenota la tua <span className="mx-accent">prossima visita</span>
              </>
            )}
          </Motion.h1>

          {caricamento ? (
            <p className="mx-ty__registered">
              <Loader2 className="mx-pv__spin" size={18} aria-hidden="true" /> Carico il calendario…
            </p>
          ) : erroreCarico ? (
            <Motion.div {...fade(0.3)}>
              <p className="mx-ty__registered">Non riusciamo a caricare il calendario in questo momento.</p>
              <div className="mx-ty__cta">
                <button type="button" className="mx-btn mx-btn--primary" onClick={ricarica}>
                  Riprova
                </button>
              </div>
            </Motion.div>
          ) : !dati?.valido ? (
            <Motion.div {...fade(0.3)}>
              <p className="mx-ty__registered">
                Questo link non è valido. Scrivici su WhatsApp e fissiamo insieme la tua prossima visita.
              </p>
              <BottoneWhatsApp />
            </Motion.div>
          ) : (
            <>
              <Avanzamento percorso={dati.percorso} osteopata={dati.osteopata} appena={!!appenaPrenotata} />
              {appenaPrenotata || dati.prossima ? (
                <VisitaPrenotata visita={appenaPrenotata ?? dati.prossima} appena={!!appenaPrenotata} />
              ) : dati.completato ? (
                <Motion.section className="mx-pv" {...fade(0.5)}>
                  <p className="mx-pv__empty">
                    Hai già prenotato o fatto tutte le visite del tuo percorso. Se vuoi spostarne una o continuare, scrivici.
                  </p>
                  <BottoneWhatsApp />
                </Motion.section>
              ) : (
                <Calendario codici={codici} dati={dati} onRicarica={ricarica} onPrenotata={setAppenaPrenotata} />
              )}
            </>
          )}
        </div>
      </div>
    </MotionConfig>
  )
}

/** A che punto è il percorso: una tacca per visita (fatte piene, quella da prenotare evidenziata). */
function Avanzamento({ percorso, osteopata, appena }) {
  if (!percorso || percorso.numeroVisite < 2) return null
  const fatte = percorso.effettuate
  const totale = percorso.numeroVisite
  const prenotate = totale - fatte - percorso.rimanenti + (appena ? 1 : 0)
  return (
    <Motion.div className="mx-pp__percorso" {...fade(0.3)}>
      <div className="mx-pp__tacche" role="img" aria-label={`${fatte} visite fatte su ${totale}`}>
        {Array.from({ length: totale }, (_, i) => (
          <span key={i} className={i < fatte ? 'is-fatta' : i < fatte + prenotate ? 'is-prenotata' : ''} />
        ))}
      </div>
      <p className="mx-pp__percorso-testo">
        Hai fatto <strong>{fatte}</strong> {fatte === 1 ? 'visita' : 'visite'} su {totale}
        {percorso.servizio ? <> del percorso</> : null}. Prenoti con {tuoOsteopata(osteopata)}.
      </p>
    </Motion.div>
  )
}

function VisitaPrenotata({ visita, appena }) {
  const s = STUDI.find((x) => x.id === chiaveStudio(visita.studio))
  return (
    <Motion.section
      className="mx-pv mx-pv--done"
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: EASE }}
      aria-live="polite"
    >
      <span className="mx-pv__done-check" aria-hidden="true">
        {appena ? <Check strokeWidth={3.2} /> : <CalendarClock strokeWidth={2.4} />}
      </span>
      <p className="mx-pv__kicker">{appena ? 'Visita prenotata' : 'La tua prossima visita'}</p>
      <h2 className="mx-pv__title">{appena ? 'Ti aspettiamo!' : 'È già in calendario'}</h2>
      <p className="mx-pv__when">
        <CalendarCheck size={20} aria-hidden="true" />
        <span>
          {prima(dataLunga(visita.data))}, ore {visita.ora}
        </span>
      </p>
      <p className="mx-pv__where">
        <MapPin size={18} aria-hidden="true" />
        <span>
          {s ? s.nome : visita.indirizzo}, Torino {s && <small>({s.quartiere})</small>}
        </span>
      </p>
      <div className="mx-pv__done-actions">
        <a className="mx-pv__action" href={googleCalendarUrl(visita, s)} target="_blank" rel="noopener noreferrer">
          <CalendarPlus size={18} aria-hidden="true" /> Aggiungi al calendario
        </a>
        {s && (
          <a className="mx-pv__action" href={s.indicazioniUrl} target="_blank" rel="noopener noreferrer">
            <Navigation size={18} aria-hidden="true" /> Indicazioni
          </a>
        )}
      </div>
      <p className="mx-pv__note">
        {appena
          ? 'Ti arriva la conferma su WhatsApp. Se hai un imprevisto, scrivici o chiamaci.'
          : 'Dopo questa visita potrai prenotare la successiva da qui. Per spostarla, scrivici o chiamaci.'}
      </p>
    </Motion.section>
  )
}

function Calendario({ codici, dati, onRicarica, onPrenotata }) {
  // Solo gli studi con posti liberi, nell'ordine del sito
  const studi = useMemo(
    () =>
      STUDI.map((s) => ({ ...s, disponibilita: (dati.studi ?? []).find((d) => chiaveStudio(d.studio) === s.id) })).filter(
        (s) => s.disponibilita?.giorni?.length,
      ),
    [dati],
  )
  const [studioId, setStudioId] = useState(null)
  const [giorno, setGiorno] = useState(null)
  const [ora, setOra] = useState(null)
  const [invio, setInvio] = useState(false)
  const [errore, setErrore] = useState(null)

  const studio = studi.find((s) => s.id === studioId)
  const giorni = useMemo(() => studio?.disponibilita?.giorni ?? [], [studio])
  const orari = useMemo(() => giorni.find((g) => g.data === giorno)?.orari ?? [], [giorni, giorno])

  // Un solo studio con posti: è già scelto
  useEffect(() => {
    if (!studioId && studi.length === 1) {
      setStudioId(studi[0].id)
      setGiorno(studi[0].disponibilita.giorni[0].data)
    }
  }, [studi, studioId])

  const scegliStudio = (id) => {
    setStudioId(id)
    setGiorno(studi.find((s) => s.id === id)?.disponibilita?.giorni?.[0]?.data ?? null)
    setOra(null)
    setErrore(null)
  }

  const prenota = async () => {
    if (!studio || !giorno || !ora || invio) return
    setInvio(true)
    setErrore(null)
    try {
      const res = await fetch(`${API_BASE}/api/sito/percorso/${encodeURIComponent(codici.codice)}/prenota`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ osteopata: dati.osteopata?.codice ?? codici.osteopata, studio: studio.id, data: giorno, ora }),
      })
      const json = await res.json().catch(() => null)
      if (!json?.success) {
        // 409: orario appena preso o visita già prenotata: ricarica la pagina dal gestionale
        if (res.status === 409) {
          setOra(null)
          onRicarica()
        }
        throw new Error(json?.message || 'Non siamo riusciti a prenotare. Riprova.')
      }
      onPrenotata(json.data)
      if (typeof window !== 'undefined' && window.fbq) window.fbq('track', 'Schedule')
    } catch (err) {
      setErrore(err.message || 'Non siamo riusciti a prenotare. Riprova.')
    } finally {
      setInvio(false)
    }
  }

  if (!dati.osteopata || !studi.length) {
    return (
      <Motion.section className="mx-pv" {...fade(0.5)}>
        <p className="mx-pv__empty">
          {dati.osteopata
            ? `Nei prossimi ${dati.giorni || 15} giorni ${tuoOsteopata(dati.osteopata)} non ha posti liberi online.`
            : 'Non riusciamo a mostrarti il calendario online.'}{' '}
          Scrivici su WhatsApp e ti troviamo noi un orario.
        </p>
        <BottoneWhatsApp />
      </Motion.section>
    )
  }

  return (
    <Motion.section className="mx-pv" {...fade(0.5)} aria-labelledby="mx-pp-title">
      <div className="mx-pv__head">
        <p className="mx-pv__kicker">
          <CalendarClock size={14} aria-hidden="true" /> Una visita da un'ora
        </p>
        <h2 className="mx-pv__title" id="mx-pp-title">
          Scegli giorno e ora con <span className="mx-accent">{tuoOsteopata(dati.osteopata)}</span>
        </h2>
      </div>

      <p className="mx-pv__step">
        <span>1</span> Scegli lo studio
      </p>
      <div className="mx-pv__studi" role="radiogroup" aria-label="Studio">
        {studi.map((s) => {
          const primo = s.disponibilita.giorni[0]
          return (
            <div key={s.id} className={`mx-pv__studio ${studioId === s.id ? 'is-on' : ''}`}>
              <button type="button" role="radio" aria-checked={studioId === s.id} className="mx-pv__studio-btn" onClick={() => scegliStudio(s.id)}>
                <span className="mx-pv__radio" aria-hidden="true">
                  <Check size={14} strokeWidth={3.4} />
                </span>
                <span className="mx-pv__studio-q">{s.quartiere}</span>
                <span className="mx-pv__studio-via">{s.nome}</span>
                <span className="mx-pv__studio-primo">
                  Primo posto:{' '}
                  <strong>
                    {fmtGiorno.format(comeData(primo.data))} {comeData(primo.data).getDate()}, {primo.orari[0]}
                  </strong>
                </span>
              </button>
            </div>
          )
        })}
      </div>

      <AnimatePresence initial={false}>
        {studio && (
          <Motion.div
            key="calendario"
            className="mx-pv__cal"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <p className="mx-pv__step">
              <span>2</span> Scegli il giorno
            </p>
            <div className="mx-pv__days" role="radiogroup" aria-label="Giorno">
              {giorni.map((g) => {
                const d = comeData(g.data)
                return (
                  <button
                    key={g.data}
                    type="button"
                    role="radio"
                    aria-checked={giorno === g.data}
                    aria-label={`${dataLunga(g.data)}, ${g.orari.length} orari liberi`}
                    className={`mx-pv__day ${giorno === g.data ? 'is-on' : ''}`}
                    onClick={() => {
                      setGiorno(g.data)
                      setOra(null)
                    }}
                  >
                    <span className="mx-pv__day-w">{fmtGiorno.format(d)}</span>
                    <span className="mx-pv__day-n">{d.getDate()}</span>
                    <span className="mx-pv__day-m">{fmtMese.format(d)}</span>
                    <span className="mx-pv__day-c">{g.orari.length === 1 ? 'ultimo posto' : `${g.orari.length} posti`}</span>
                  </button>
                )
              })}
            </div>

            <p className="mx-pv__step">
              <span>3</span> Scegli l'ora
            </p>
            <div className="mx-pv__fasce">
              {FASCE.map((f) => {
                const lista = orari.filter((o) => o >= f.da && o < f.a)
                if (!lista.length) return null
                return (
                  <div key={f.nome} className="mx-pv__fascia">
                    <p className="mx-pv__fascia-t">{f.nome}</p>
                    <div className="mx-pv__times" role="radiogroup" aria-label={f.nome}>
                      {lista.map((o) => (
                        <button
                          key={o}
                          type="button"
                          role="radio"
                          aria-checked={ora === o}
                          className={`mx-pv__time ${ora === o ? 'is-on' : ''}`}
                          onClick={() => setOra(o)}
                        >
                          {o}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </Motion.div>
        )}
      </AnimatePresence>

      {errore && (
        <p className="mx-pv__error" role="alert">
          <TriangleAlert size={18} aria-hidden="true" /> {errore}
        </p>
      )}

      <div className="mx-pv__confirm">
        <p className="mx-pv__summary" aria-live="polite">
          {studio && giorno && ora ? (
            <>
              <strong>
                {prima(dataLunga(giorno))}, ore {ora}
              </strong>
              <span>
                {studio.nome} ({studio.quartiere})
              </span>
            </>
          ) : (
            <span>{!studio ? 'Scegli lo studio per vedere i posti liberi.' : 'Scegli giorno e ora.'}</span>
          )}
        </p>
        <button type="button" className="mx-pv__cta" disabled={!studio || !giorno || !ora || invio} onClick={prenota}>
          {invio ? (
            <>
              <Loader2 className="mx-pv__spin" size={20} aria-hidden="true" /> Sto prenotando…
            </>
          ) : (
            <>
              Prenota la visita
              <span className="mx-pv__cta-icon" aria-hidden="true">
                <ArrowRight size={20} strokeWidth={2.6} />
              </span>
            </>
          )}
        </button>
        <p className="mx-pv__small">La visita fa parte del tuo percorso: la conferma ti arriva su WhatsApp.</p>
      </div>
    </Motion.section>
  )
}
