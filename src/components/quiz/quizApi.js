// Quiz del gestionale letti dal sito (funnel «Quiz funnel ads»): il marketing li prepara in Marketing → Quiz, il sito
// li chiede per indirizzo e li mostra. Segue la guida interna «Richieste API · 4. Quiz» (aggiornata al 29/12/2026):
// se la guida cambia, aggiornare qui.
//
// ——— Cosa c'è e cosa manca ———
// C'è la lettura: GET /api/sito/quiz/<indirizzo>, pubblica, senza autenticazione. Risponde 404 anche per una bozza.
// NON c'è ancora l'invio delle risposte: il gestionale non ha la richiesta per riceverle con i dati della persona.
// Finché non c'è, le risposte restano nella pagina (stato di React): niente storage, niente note di
// POST /api/richieste, niente strumenti esterni (Meta, Google, Zapier, Make). Le risposte su un disturbo insieme al
// nome di una persona sono dati sulla salute: informativa e consenso li decide la direzione prima di collegare l'invio.

// In sviluppo '' (proxy di Vite, vedi vite.config.js), in produzione VITE_API_BASE: la stessa base di BookingPopup.jsx
const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE ?? 'https://hq.studiomobilitas.it')

// I tipi di domanda che la pagina sa mostrare (guida, passo 3). Un tipo che non è qui viene saltato: in futuro il
// gestionale può averne di nuovi.
export const TIPI = [
  'SCELTA_SINGOLA',
  'SCELTA_MULTIPLA',
  'SI_NO',
  'SCALA',
  'TESTO_BREVE',
  'TESTO_LUNGO',
  'NUMERO',
  'DATA',
]

// Oltre questi valori la scala non sta in una fila di pulsanti: la pagina usa un cursore
export const SCALA_MAX_PULSANTI = 11
// Una scala più lunga di così è un errore di compilazione: la domanda viene saltata
const SCALA_MAX_VALORI = 101

const conOpzioni = (tipo) => tipo === 'SCELTA_SINGOLA' || tipo === 'SCELTA_MULTIPLA'

// Una domanda che la pagina può mostrare: tipo conosciuto e i dati che quel tipo richiede.
// Le altre si saltano (guida, passo 3), così una domanda compilata a metà non blocca il quiz.
function domandaMostrabile(d) {
  if (!d || d.id == null || typeof d.testo !== 'string' || !d.testo.trim() || !TIPI.includes(d.tipo)) return false
  if (conOpzioni(d.tipo)) {
    return Array.isArray(d.opzioni) && d.opzioni.length > 0 && d.opzioni.every((o) => o && o.id != null && typeof o.testo === 'string')
  }
  if (d.tipo === 'SCALA') {
    const { min, max } = d.scala || {}
    return Number.isInteger(min) && Number.isInteger(max) && min < max && max - min < SCALA_MAX_VALORI
  }
  return true
}

// Domande e opzioni arrivano già nell'ordine giusto: si tengono così (guida, passo 2)
export const domandeMostrabili = (quiz) => (Array.isArray(quiz?.domande) ? quiz.domande.filter(domandaMostrabile) : [])

// I numeri di una scala, da min a max
export function numeriScala(scala) {
  const numeri = []
  for (let n = scala.min; n <= scala.max; n++) numeri.push(n)
  return numeri
}

// ——— Lettura ———
// Risultato: { esito: 'ok', quiz } con solo le domande mostrabili, { esito: 'non-trovato' } (indirizzo sbagliato,
// bozza, oppure nessuna domanda mostrabile) o { esito: 'errore' } (gestionale che non risponde: si può riprovare).
// Non lancia mai: chi arriva da una pubblicità pagata deve sempre vedere qualcosa (guida, «Errori e casi particolari»).
// Una sola chiamata per indirizzo, anche se la pagina si monta due volte (StrictMode in sviluppo). Un errore non resta
// in memoria: «Riprova» fa una chiamata nuova.
const chiamate = new Map()

export function leggiQuiz(indirizzo) {
  if (!indirizzo) return Promise.resolve({ esito: 'non-trovato' })
  if (!chiamate.has(indirizzo)) {
    const chiamata = (async () => {
      try {
        const risposta = await fetch(`${API_BASE}/api/sito/quiz/${encodeURIComponent(indirizzo)}`)
        if (risposta.status === 404) return { esito: 'non-trovato' }
        if (!risposta.ok) return { esito: 'errore' }
        const json = await risposta.json()
        if (!json?.data) return { esito: 'errore' }
        const domande = domandeMostrabili(json.data)
        if (domande.length === 0) return { esito: 'non-trovato' }
        return { esito: 'ok', quiz: { id: json.data.id, slug: json.data.slug, nome: json.data.nome, domande } }
      } catch {
        // rete assente, risposta non JSON (indirizzo del gestionale sbagliato), chiamata bloccata dal browser (CORS)
        return { esito: 'errore' }
      }
    })()
    chiamate.set(indirizzo, chiamata)
    chiamata.then((r) => {
      if (r.esito === 'errore') chiamate.delete(indirizzo)
    })
  }
  return chiamate.get(indirizzo)
}

// ——— Domanda che ferma il quiz ———
// Un quiz su un disturbo può chiedere dei segnali d'allarme (cose da medico o da pronto soccorso). Chi ne segna uno
// non deve arrivare alla fine del quiz, dove c'è l'invito a prenotare: il quiz si ferma lì e gli dice di andare dal
// medico. Il gestionale non ha (ancora) un modo per dire «questa risposta ferma il quiz», quindi lo dice il config
// della pagina, con gli id e mai con i testi:
//   arresto = { domanda: idDomanda, libere: [idOpzione…] }   libere = le risposte con cui si prosegue («Nessuno di questi»)
// Si ragiona al contrario apposta: ferma ogni opzione che NON è tra le libere. Così un'opzione aggiunta domani nel
// gestionale ferma il quiz finché qualcuno non decide il contrario, e non passa in silenzio.

// Vero se la regola si può applicare al quiz arrivato: la domanda c'è, è a scelta, e ha almeno una risposta libera.
// Se è falso (domanda cancellata e rifatta nel gestionale: gli id cambiano) il quiz non va mostrato: senza lo stop
// chi ha un segnale d'allarme arriverebbe all'invito a prenotare.
export function arrestoApplicabile(arresto, domande) {
  const d = domande.find((x) => x.id === arresto.domanda)
  return Boolean(d && conOpzioni(d.tipo) && d.opzioni.some((o) => arresto.libere.includes(o.id)))
}

// Le opzioni scelte che fermano il quiz: [] se la domanda non è quella, non ha risposta o la risposta è libera
export function opzioniCheFermano(arresto, domanda, valore) {
  if (!arresto || domanda.id !== arresto.domanda || !haRisposta(domanda, valore)) return []
  const scelte = Array.isArray(valore) ? valore : [valore]
  return domanda.opzioni.filter((o) => scelte.includes(o.id) && !arresto.libere.includes(o.id))
}

// ——— Risposte ———
// Si tengono in un oggetto con chiave l'id della domanda, mai il testo: il testo può cambiare, l'id no (guida, passo 4).
//   SCELTA_SINGOLA → id dell'opzione · SCELTA_MULTIPLA → elenco di id · SI_NO → true/false · SCALA e NUMERO → numero
//   TESTO_BREVE e TESTO_LUNGO → testo · DATA → 'AAAA-MM-GG'
// Esempio: { 40: 102, 41: 7 }

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/

// Vero se la domanda ha una risposta che vale (per «obbligatoria» e per il bottone Avanti)
export function haRisposta(domanda, valore) {
  switch (domanda.tipo) {
    case 'SCELTA_SINGOLA':
      return valore != null && domanda.opzioni.some((o) => o.id === valore)
    case 'SCELTA_MULTIPLA':
      return Array.isArray(valore) && valore.length > 0
    case 'SI_NO':
      return typeof valore === 'boolean'
    case 'SCALA':
      return Number.isInteger(valore) && valore >= domanda.scala.min && valore <= domanda.scala.max
    case 'NUMERO':
      return typeof valore === 'number' && Number.isFinite(valore)
    case 'TESTO_BREVE':
    case 'TESTO_LUNGO':
      return typeof valore === 'string' && valore.trim() !== ''
    case 'DATA':
      return typeof valore === 'string' && DATA_ISO.test(valore)
    default:
      return false
  }
}

// Le risposte da tenere alla fine: solo quelle che valgono, con i testi senza spazi intorno.
// Una domanda saltata non ha la sua chiave.
export function risposteValide(domande, risposte) {
  const valide = {}
  for (const d of domande) {
    const v = risposte[d.id]
    if (haRisposta(d, v)) valide[d.id] = typeof v === 'string' && d.tipo !== 'DATA' ? v.trim() : v
  }
  return valide
}

// La risposta scritta per chi legge («Rivedi le tue risposte»). '' se la domanda non ha risposta.
export function testoRisposta(domanda, valore) {
  if (!haRisposta(domanda, valore)) return ''
  switch (domanda.tipo) {
    case 'SCELTA_SINGOLA':
      return domanda.opzioni.find((o) => o.id === valore)?.testo ?? ''
    case 'SCELTA_MULTIPLA':
      return domanda.opzioni
        .filter((o) => valore.includes(o.id))
        .map((o) => o.testo)
        .join(', ')
    case 'SI_NO':
      return valore ? 'Sì' : 'No'
    case 'SCALA':
      return `${valore} su ${domanda.scala.max}`
    case 'NUMERO':
      return String(valore).replace('.', ',')
    case 'DATA': {
      const [anno, mese, giorno] = valore.split('-')
      return `${giorno}/${mese}/${anno}`
    }
    default:
      return valore.trim()
  }
}
