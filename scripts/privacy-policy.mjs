// Genera dist/privacy-policy.html dopo `vite build`: l'informativa dello studio come pagina HTML vera, leggibile anche
// senza JavaScript (il resto del sito è una SPA e a ogni indirizzo risponde con la home finché il browser non esegue
// lo script: così la vedevano i controlli di Google sull'app OAuth del gestionale).
//
// Testo: quello di iubenda, letto dalla sua API a ogni build (si aggiorna da lì), ripulito da script, stili e attributi
// attivi; sotto, la sezione sui dati di Google e YouTube del gestionale. Se iubenda non risponde la pagina esce lo stesso,
// con il link all'informativa su iubenda al posto del testo (avviso nel log della build).
// Firebase la serve su /privacy-policy (rewrite in firebase.json, prima di quella della SPA).

import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const IUBENDA_ID = '67925714'
const IUBENDA_API = `https://www.iubenda.com/api/privacy-policy/${IUBENDA_ID}/no-markup`
const IUBENDA_URL = `https://www.iubenda.com/privacy-policy/${IUBENDA_ID}`
const COOKIE_URL = `${IUBENDA_URL}/cookie-policy`
const DESTINAZIONE = fileURLToPath(new URL('../dist/privacy-policy.html', import.meta.url))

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

const GOOGLE_YOUTUBE = `
<h2>Dati di Google e YouTube nel gestionale Mobilitas HQ</h2>
<p>Il gestionale interno dello studio (<strong>hq.studiomobilitas.it</strong>) lo usa solo il personale, ognuno con il proprio account. Può collegarsi ai canali YouTube dello studio o dei suoi collaboratori, con il consenso del proprietario del canale dato sulla schermata di Google.</p>
<h3>Quali dati leggiamo</h3>
<ul>
  <li>l’indirizzo email dell’account Google che dà il consenso, solo per controllare che sia un account autorizzato;</li>
  <li>nome, immagine e identificativo del canale;</li>
  <li>le statistiche del canale e dei video: visualizzazioni, tempo di visione, iscritti, ricavi se il canale è monetizzato e dati aggregati sul pubblico (fasce d’età, paese, dispositivo, provenienza), che non identificano i singoli spettatori;</li>
  <li>l’elenco dei video con titolo, descrizione, tag e visibilità;</li>
  <li>i commenti pubblici ai video, con il nome pubblico di chi li ha scritti.</li>
</ul>
<h3>Perché li usiamo</h3>
<p>Solo per gestire il canale dallo studio:</p>
<ul>
  <li>mostrare statistiche e commenti nel gestionale;</li>
  <li>modificare titolo, descrizione, tag e visibilità dei video, caricare video, rispondere ai commenti e moderarli, sempre su azione di chi lavora sul canale;</li>
  <li>preparare con l’intelligenza artificiale analisi del canale, testi per i video e bozze di risposta ai commenti: una persona li rivede prima di pubblicarli.</li>
</ul>
<h3>Cosa conserviamo</h3>
<p>Il codice di accesso al canale rilasciato da Google; nome, immagine e identificativo del canale; lo storico dei contatori pubblici (iscritti, visualizzazioni, numero di video); il piano editoriale interno; i numeri dei video pubblicati dal gestionale. Le statistiche dettagliate e i commenti non li archiviamo: si leggono da YouTube quando servono e restano in memoria per pochi minuti.</p>
<h3>Chi li vede e con chi li condividiamo</h3>
<p>Non vendiamo questi dati e non li usiamo per pubblicità. Nel gestionale li vedono solo il proprietario del canale e le persone dello studio a cui ha dato una delega. Li trattano per nostro conto Google, che fornisce l’infrastruttura cloud su cui gira il gestionale, e Anthropic per le funzioni di intelligenza artificiale: riceve i numeri e i titoli del canale e, quando si chiede una bozza di risposta, il testo del commento. Non usiamo i dati di Google per addestrare modelli di intelligenza artificiale.</p>
<p>L’uso e il trasferimento ad altre applicazioni delle informazioni ricevute dalle API di Google rispettano le <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">Norme sui dati utente dei servizi API di Google</a>, compresi i requisiti di utilizzo limitato.</p>
<h3>Come revocare l’accesso</h3>
<p>In qualsiasi momento: scollegando il canale dal gestionale, che revoca e cancella il codice di accesso, oppure da <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer">myaccount.google.com/permissions</a>. Per cancellare anche lo storico e il piano editoriale scrivi a <a href="mailto:studio@studiomobilitas.it">studio@studiomobilitas.it</a>.</p>
<p class="nota">Sezione aggiornata il 25 novembre 2026.</p>`

const pagina = (informativa) => `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Privacy Policy | Studio Mobilitas — OsteoTouch S.r.l.</title>
<meta name="description" content="Informativa sulla privacy di Studio Mobilitas (OsteoTouch S.r.l.): dati trattati, finalità, diritti e uso dei dati di Google e YouTube nel gestionale dello studio.">
<meta name="robots" content="index, follow">
<link rel="canonical" href="https://www.studiomobilitas.it/privacy-policy">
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
  ul, ol { padding-left: 1.4rem; }
  li { margin: 4px 0; }
  table { width: 100%; border-collapse: collapse; display: block; overflow-x: auto; }
  td, th { border: 1px solid rgba(0, 37, 82, .15); padding: 8px; text-align: left; }
  details { margin: 8px 0; } summary { cursor: pointer; font-weight: 600; }
  .intro { border-bottom: 1px solid rgba(0, 37, 82, .1); padding-bottom: 24px; font-size: .95rem; }
  .sezione { border-top: 1px solid rgba(0, 37, 82, .1); margin-top: 48px; padding-top: 8px; }
  .avviso { background: #fff; border: 1px solid rgba(0, 37, 82, .15); border-radius: 8px; padding: 16px; }
  .nota, .piede { font-size: .85rem; color: rgba(0, 37, 82, .7); }
  .piede { margin-top: 48px; }
</style>
</head>
<body>
<header class="testata"><a href="/" aria-label="Studio Mobilitas"><img src="/logo_verde.png" alt="Mobilitas"></a></header>
<main>
  <div class="intro">
    <h1>Privacy Policy di Studio Mobilitas</h1>
    <p>Titolare del trattamento: OsteoTouch S.r.l. · <a href="mailto:studio@studiomobilitas.it">studio@studiomobilitas.it</a></p>
    <p>Vai a: <a href="#informativa">informativa generale</a> · <a href="#google-youtube">dati di Google e YouTube nel gestionale</a> · <a href="${COOKIE_URL}" target="_blank" rel="noopener noreferrer">cookie policy</a></p>
  </div>
  <section id="informativa">${informativa}</section>
  <section id="google-youtube" class="sezione">${GOOGLE_YOUTUBE}</section>
  <p class="piede"><a href="/">Torna al sito di Studio Mobilitas</a></p>
</main>
</body>
</html>
`

await writeFile(DESTINAZIONE, pagina(await testoIubenda()))
console.log('[privacy-policy] dist/privacy-policy.html generata')
