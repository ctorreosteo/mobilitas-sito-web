// Genera dopo `vite build` due informative come pagine HTML vere, leggibili anche senza JavaScript (il resto del sito è
// una SPA e a ogni indirizzo risponde con la home finché il browser non esegue lo script: così la vedevano i controlli
// di Google sull'app OAuth del gestionale). Firebase le serve con le rewrite di firebase.json, prima di quella della SPA.
//
// - dist/privacy-policy.html → /privacy-policy: l'informativa dello studio, cioè il testo di iubenda letto dalla sua
//   API a ogni build e ripulito da script, stili e attributi attivi. Se iubenda non risponde la pagina esce lo stesso,
//   con il link a iubenda al posto del testo (avviso nel log della build).
// - dist/privacy-policy-hq.html → /privacy-policy-hq: l'informativa dell'app Mobilitas HQ (il gestionale) per chi le
//   collega un account Google, come la chiede Google nella schermata di consenso OAuth.
// - dist/mobilitas-hq.html → /mobilitas-hq: la home page pubblica dell'app per Google (cos'è, a cosa serve, link
//   all'informativa): quella vera, hq.studiomobilitas.it, è la pagina di accesso e Google non la accetta.

import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const IUBENDA_ID = '67925714'
const IUBENDA_API = `https://www.iubenda.com/api/privacy-policy/${IUBENDA_ID}/no-markup`
const IUBENDA_URL = `https://www.iubenda.com/privacy-policy/${IUBENDA_ID}`
const COOKIE_URL = `${IUBENDA_URL}/cookie-policy`
const SITO = 'https://www.studiomobilitas.it'
const dist = (file) => fileURLToPath(new URL(`../dist/${file}`, import.meta.url))

/** Solo testo e link: niente script, stili, frame, moduli né attributi che eseguono codice. Il titolo lo mette la pagina. */
function ripulisci(html) {
  return html
    .replace(/<(script|style|iframe|object|embed|form|noscript)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(script|style|link|meta|iframe|object|embed|input|button)\b[^>]*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+style\s*=\s*("[^"]*"|'[^']*')/gi, '')
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/<a\s+(?=[^>]*href\s*=\s*("|')https?:)/gi, '<a target="_blank" rel="noopener noreferrer" ')
    .replace(/<h1\b[\s\S]*?<\/h1>/gi, '')
}

async function testoIubenda() {
  try {
    const r = await fetch(IUBENDA_API)
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const d = await r.json()
    if (!d?.success || !d.content) throw new Error('risposta vuota')
    return ripulisci(d.content)
  } catch (e) {
    console.warn(`[privacy-policy] Informativa di iubenda non letta (${e.message}): la pagina rimanda a iubenda.`)
    return `<p class="avviso">Il testo completo dell’informativa è su <a href="${IUBENDA_URL}" target="_blank" rel="noopener noreferrer">iubenda</a>.</p>`
  }
}

const esterno = (href, testo) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${testo}</a>`
const MAIL = '<a href="mailto:studio@studiomobilitas.it">studio@studiomobilitas.it</a>'

const INFORMATIVA_HQ = `
<p><strong>Ultimo aggiornamento:</strong> 25 novembre 2026</p>

<h2 id="app">L’app</h2>
<p><strong>Mobilitas HQ</strong> (<a href="/mobilitas-hq">presentazione dell’app</a>, accesso da <a href="https://hq.studiomobilitas.it/">hq.studiomobilitas.it</a>) è il gestionale interno di Studio Mobilitas. Lo usa solo il personale dello studio, ognuno con un account creato dallo studio: non è un servizio aperto al pubblico. Fra le sue funzioni c’è la gestione dei canali YouTube dello studio e dei suoi collaboratori, per la quale l’app chiede l’accesso a un account Google con la schermata di consenso di Google.</p>
<p>Questa informativa riguarda i dati dell’account Google e del canale YouTube che arrivano all’app con quel consenso. Per gli altri trattamenti dello studio vale l’${'<a href="/privacy-policy">informativa generale di Studio Mobilitas</a>'}.</p>

<h2 id="titolare">Titolare del trattamento</h2>
<p>OsteoTouch S.r.l., che gestisce Studio Mobilitas. Contatto per la privacy: ${MAIL}.</p>

<h2 id="dati">Quali dati raccoglie l’app</h2>
<p>Con il consenso dato su Google, l’app legge:</p>
<ul>
  <li><strong>indirizzo email dell’account Google</strong> che dà il consenso: serve solo a controllare che sia un account autorizzato dallo studio; gli altri account vengono rifiutati e il consenso revocato subito;</li>
  <li><strong>dati del canale YouTube</strong>: nome, immagine e identificativo;</li>
  <li><strong>statistiche del canale e dei video</strong> da YouTube Analytics: visualizzazioni, tempo di visione, iscritti, ricavi se il canale è monetizzato e dati aggregati sul pubblico (fasce d’età, genere, paese, dispositivo, provenienza del traffico), che non identificano i singoli spettatori;</li>
  <li><strong>video del canale</strong>: titolo, descrizione, tag, visibilità, statistiche pubbliche;</li>
  <li><strong>commenti pubblici</strong> ai video, con il nome pubblico di chi li ha scritti.</li>
</ul>
<p>Permessi chiesti a Google: gestione dell’account YouTube (<code>youtube.force-ssl</code>), lettura dei report di YouTube Analytics, anche economici (<code>yt-analytics.readonly</code>, <code>yt-analytics-monetary.readonly</code>), indirizzo email (<code>openid</code>, <code>email</code>).</p>

<h2 id="uso">Come usa i dati</h2>
<p>Solo per gestire il canale dallo studio, su azione delle persone che ci lavorano:</p>
<ul>
  <li>mostrare nel gestionale statistiche, video e commenti del canale;</li>
  <li>modificare titolo, descrizione, tag e visibilità dei video e caricare video, anche programmati dal piano editoriale dello studio;</li>
  <li>rispondere ai commenti e moderarli;</li>
  <li>preparare con l’intelligenza artificiale analisi del canale, titoli e descrizioni per i video e bozze di risposta ai commenti: una persona le rivede prima di pubblicarle.</li>
</ul>
<p>I dati non si usano per pubblicità, profilazione o altri scopi, non si vendono e non si usano per addestrare modelli di intelligenza artificiale.</p>

<h2 id="conservazione">Cosa conserva e per quanto</h2>
<ul>
  <li>il codice di accesso al canale rilasciato da Google (refresh token): finché il canale resta collegato;</li>
  <li>nome, immagine e identificativo del canale; lo storico orario dei contatori pubblici (iscritti, visualizzazioni, numero di video); il piano editoriale interno; i numeri dei video pubblicati dall’app: finché lo studio gestisce il canale, o fino alla richiesta di cancellazione.</li>
</ul>
<p>Statistiche dettagliate e commenti non vengono archiviati: l’app li legge da YouTube quando servono e li tiene in memoria per pochi minuti.</p>

<h2 id="condivisione">Chi vede i dati e con chi li condivide</h2>
<ul>
  <li><strong>Nel gestionale</strong>: solo il proprietario del canale e le persone dello studio a cui ha dato una delega; ogni persona vede solo ciò che la sua delega permette.</li>
  <li><strong>Google</strong> (Google Cloud): fornisce l’infrastruttura su cui gira il gestionale e conserva i dati per conto dello studio.</li>
  <li><strong>Anthropic</strong> (modelli Claude): per le funzioni di intelligenza artificiale riceve i numeri e i titoli del canale e, quando si chiede una bozza di risposta, il testo del commento. Tratta i dati per conto dello studio e non li usa per addestrare i suoi modelli.</li>
</ul>
<p>Nessun altro soggetto riceve i dati, salvo obblighi di legge.</p>

<h2 id="utilizzo-limitato">Norme sui dati utente di Google</h2>
<p>L’uso e il trasferimento ad altre applicazioni delle informazioni ricevute dalle API di Google rispettano le ${esterno('https://developers.google.com/terms/api-services-user-data-policy', 'Norme sui dati utente dei servizi API di Google')}, compresi i requisiti di utilizzo limitato.</p>

<h2 id="sicurezza">Sicurezza</h2>
<p>Il gestionale si usa solo con un account dello studio e attraverso connessioni cifrate (HTTPS). Il codice di accesso al canale resta sul server: non viene mai mostrato né inviato al browser.</p>

<h2 id="revoca">Revoca e cancellazione</h2>
<p>L’accesso si revoca in qualsiasi momento scollegando il canale dal gestionale, che revoca e cancella il codice di accesso, oppure da ${esterno('https://myaccount.google.com/permissions', 'myaccount.google.com/permissions')}. Per cancellare anche lo storico e il piano editoriale, o per esercitare gli altri diritti previsti dal GDPR (accesso, rettifica, cancellazione, limitazione, opposizione, portabilità), scrivi a ${MAIL}. Puoi anche presentare reclamo al ${esterno('https://www.garanteprivacy.it', 'Garante per la protezione dei dati personali')}.</p>

<h2 id="modifiche">Modifiche</h2>
<p>Se l’app cambia i dati che usa o il modo in cui li usa, questa pagina viene aggiornata prima e la data in cima cambia.</p>`

function pagina({ titolo, descrizione, percorso, h1, intro, corpo }) {
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titolo}</title>
<meta name="description" content="${descrizione}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${SITO}${percorso}">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&display=swap" rel="stylesheet">
<style>
  :root { --blu: #002552; --crema: #f5f3ee; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--crema); color: rgba(0, 37, 82, .9); font-family: Montserrat, system-ui, sans-serif; line-height: 1.65; }
  .testata { background: var(--blu); padding: 14px 16px; }
  .testata a { display: inline-block; }
  .testata img { height: 32px; display: block; }
  main { max-width: 56rem; margin: 0 auto; padding: 40px 16px 64px; }
  h1 { color: var(--blu); font-size: clamp(1.8rem, 5vw, 2.4rem); line-height: 1.2; margin: 0 0 12px; }
  h2 { color: var(--blu); font-size: 1.5rem; margin: 40px 0 12px; line-height: 1.3; }
  h3 { color: var(--blu); font-size: 1.15rem; margin: 24px 0 8px; }
  h4 { color: var(--blu); margin: 16px 0 8px; }
  a { color: var(--blu); text-underline-offset: 2px; overflow-wrap: anywhere; }
  code { font-size: .85em; overflow-wrap: anywhere; }
  ul, ol { padding-left: 1.4rem; }
  li { margin: 4px 0; }
  table { width: 100%; border-collapse: collapse; display: block; overflow-x: auto; }
  td, th { border: 1px solid rgba(0, 37, 82, .15); padding: 8px; text-align: left; }
  details { margin: 8px 0; } summary { cursor: pointer; font-weight: 600; }
  .intro { border-bottom: 1px solid rgba(0, 37, 82, .1); padding-bottom: 24px; font-size: .95rem; }
  .avviso { background: #fff; border: 1px solid rgba(0, 37, 82, .15); border-radius: 8px; padding: 16px; }
  .piede { margin-top: 48px; font-size: .85rem; color: rgba(0, 37, 82, .7); }
</style>
</head>
<body>
<header class="testata"><a href="/" aria-label="Studio Mobilitas"><img src="/logo_verde.png" alt="Mobilitas"></a></header>
<main>
  <div class="intro">
    <h1>${h1}</h1>
    ${intro}
  </div>
  ${corpo}
  <p class="piede"><a href="/">Torna al sito di Studio Mobilitas</a></p>
</main>
</body>
</html>
`
}

const informativa = await testoIubenda()

await writeFile(dist('privacy-policy.html'), pagina({
  titolo: 'Privacy Policy | Studio Mobilitas — OsteoTouch S.r.l.',
  descrizione: 'Informativa sulla privacy di Studio Mobilitas (OsteoTouch S.r.l.): dati trattati, finalità, diritti degli interessati.',
  percorso: '/privacy-policy',
  h1: 'Privacy Policy di Studio Mobilitas',
  intro: `<p>Titolare del trattamento: OsteoTouch S.r.l. · ${MAIL}</p>
    <p>Vedi anche: ${esterno(COOKIE_URL, 'cookie policy')} · <a href="/privacy-policy-hq">informativa dell’app Mobilitas HQ</a> (gestionale dello studio, account Google e YouTube)</p>`,
  corpo: `<section id="informativa">${informativa}</section>`,
}))

await writeFile(dist('privacy-policy-hq.html'), pagina({
  titolo: 'Privacy Policy dell’app Mobilitas HQ | Studio Mobilitas',
  descrizione: 'Informativa privacy dell’app Mobilitas HQ, il gestionale di Studio Mobilitas: dati dell’account Google e del canale YouTube, uso, conservazione, condivisione e revoca.',
  percorso: '/privacy-policy-hq',
  h1: 'Privacy Policy dell’app Mobilitas HQ',
  intro: '<p>Come Mobilitas HQ, il gestionale di Studio Mobilitas, raccoglie e usa i dati di Google e YouTube.</p>',
  corpo: INFORMATIVA_HQ,
}))

const HOME_HQ = `
<p><strong>Mobilitas HQ</strong> è il gestionale interno di <a href="/">Studio Mobilitas</a>, studio osteopatico di Torino (OsteoTouch S.r.l.). Lo usano solo le persone dello studio, ognuna con un account creato dallo studio: non è un servizio aperto al pubblico e non ci si registra.</p>

<h2>A cosa serve</h2>
<ul>
  <li>organizzare il lavoro dello studio: agenda delle visite, pazienti, segreteria, compiti e formazione del team;</li>
  <li>seguire la comunicazione dello studio: messaggi, email, pagine social e canali YouTube.</li>
</ul>

<h2>Uso dei dati di Google e YouTube</h2>
<p>Dal gestionale chi lavora alla comunicazione può collegare un canale YouTube dello studio o di un suo collaboratore, con il consenso del proprietario del canale dato sulla schermata di Google. L’app lo usa per:</p>
<ul>
  <li>mostrare statistiche del canale e dei video (YouTube Analytics), video e commenti;</li>
  <li>modificare titoli, descrizioni e visibilità dei video e caricare i video del piano editoriale;</li>
  <li>rispondere ai commenti e moderarli;</li>
  <li>preparare con l’intelligenza artificiale analisi e bozze di testi, che una persona rivede prima di pubblicarle.</li>
</ul>
<p>Il canale lo vedono solo il suo proprietario e i colleghi a cui dà una delega. I dati non si usano per pubblicità e non si vendono. Tutti i dettagli sono nell’<a href="/privacy-policy-hq">informativa privacy dell’app Mobilitas HQ</a>.</p>

<h2>Accesso</h2>
<p>Il personale dello studio entra da <a href="https://hq.studiomobilitas.it/">hq.studiomobilitas.it</a>. Per informazioni: ${MAIL}.</p>`

await writeFile(dist('mobilitas-hq.html'), pagina({
  titolo: 'Mobilitas HQ, il gestionale di Studio Mobilitas',
  descrizione: 'Mobilitas HQ è il gestionale interno di Studio Mobilitas: a cosa serve, come usa i dati di Google e YouTube, informativa privacy.',
  percorso: '/mobilitas-hq',
  h1: 'Mobilitas HQ',
  intro: '<p>Il gestionale interno di Studio Mobilitas.</p>',
  corpo: HOME_HQ,
}))

console.log('[privacy-policy] dist/privacy-policy.html, dist/privacy-policy-hq.html e dist/mobilitas-hq.html generate')
