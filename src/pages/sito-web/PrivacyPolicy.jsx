import React, { useEffect, useState } from 'react'

/*
  Informativa privacy dello studio su studiomobilitas.it (/privacy-policy), al posto del link a iubenda.
  Il testo resta quello di iubenda (fonte unica, si aggiorna da lì): si legge dalla sua API pubblica e si mostra con la
  grafica del sito, dopo aver tolto script, stili e attributi attivi. Sotto, la sezione sui dati di Google e YouTube del
  gestionale, che Google chiede nell'informativa dell'app OAuth (Google Auth Platform del progetto mobilitas-hq).
*/

const IUBENDA_ID = '67925714'
const IUBENDA_API = `https://www.iubenda.com/api/privacy-policy/${IUBENDA_ID}/no-markup`
const IUBENDA_URL = `https://www.iubenda.com/privacy-policy/${IUBENDA_ID}`
const COOKIE_URL = `${IUBENDA_URL}/cookie-policy`

/** Tiene solo il testo e i link dell'informativa: niente script, stili, frame né attributi che eseguono codice. */
function ripulisci(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script, style, link, meta, iframe, object, embed, form, input, button').forEach((n) => n.remove())
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of [...el.attributes]) {
      const nome = attr.name.toLowerCase()
      const valore = attr.value.trim().toLowerCase()
      if (nome.startsWith('on') || nome === 'style' || ((nome === 'href' || nome === 'src') && valore.startsWith('javascript:'))) {
        el.removeAttribute(attr.name)
      }
    }
    if (el.tagName === 'A' && /^https?:/i.test(el.getAttribute('href') || '')) {
      el.setAttribute('target', '_blank')
      el.setAttribute('rel', 'noopener noreferrer')
    }
  })
  // Il titolo lo mette la pagina
  doc.querySelectorAll('h1').forEach((n) => n.remove())
  return doc.body.innerHTML
}

const stileIubenda = [
  'text-blue-dark/90 leading-relaxed',
  '[&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[var(--color-blue-dark)]',
  '[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[var(--color-blue-dark)]',
  '[&_h4]:mt-4 [&_h4]:mb-2 [&_h4]:font-semibold [&_h4]:text-[var(--color-blue-dark)]',
  '[&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1',
  '[&_a]:text-[var(--color-blue-dark)] [&_a]:underline [&_a]:underline-offset-2',
  '[&_table]:my-4 [&_table]:w-full [&_td]:border [&_td]:border-blue-dark/15 [&_td]:p-2 [&_th]:border [&_th]:border-blue-dark/15 [&_th]:p-2',
  '[&_details]:my-2 [&_summary]:cursor-pointer [&_summary]:font-semibold',
].join(' ')

const PrivacyPolicy = () => {
  const [testo, setTesto] = useState(null)
  const [errore, setErrore] = useState(false)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Privacy Policy | Studio Mobilitas — OsteoTouch S.r.l.'
    let descrizione = document.querySelector('meta[name="description"]')
    if (!descrizione) {
      descrizione = document.createElement('meta')
      descrizione.setAttribute('name', 'description')
      document.head.appendChild(descrizione)
    }
    descrizione.setAttribute('content',
      'Informativa sulla privacy di Studio Mobilitas (OsteoTouch S.r.l.): dati trattati, finalità, diritti e uso dei dati di Google e YouTube nel gestionale dello studio.')
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', `${window.location.origin}/privacy-policy`)
    return () => {
      document.title = previousTitle
    }
  }, [])

  useEffect(() => {
    let attivo = true
    fetch(IUBENDA_API)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        if (!attivo) return
        if (!d?.success || !d.content) throw new Error('vuota')
        setTesto(ripulisci(d.content))
      })
      .catch(() => attivo && setErrore(true))
    return () => {
      attivo = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-cream">
      <div className="container mx-auto px-4 py-12 sm:py-16">
        <article className="max-w-4xl mx-auto font-montserrat text-blue-dark/90 leading-relaxed">
          <header className="space-y-3 border-b border-blue-dark/10 pb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-blue-dark">Privacy Policy di Studio Mobilitas</h1>
            <p className="text-sm sm:text-base text-blue-dark/80">
              Titolare del trattamento: OsteoTouch S.r.l. · <a className="underline" href="mailto:studio@studiomobilitas.it">studio@studiomobilitas.it</a>
            </p>
            <p className="text-sm sm:text-base text-blue-dark/80">
              Vai a: <a className="underline" href="#informativa">informativa generale</a> ·{' '}
              <a className="underline" href="#google-youtube">dati di Google e YouTube nel gestionale</a> ·{' '}
              <a className="underline" href={COOKIE_URL} target="_blank" rel="noopener noreferrer">cookie policy</a>
            </p>
          </header>

          <section id="informativa" className="pt-6">
            {testo ? (
              <div className={stileIubenda} dangerouslySetInnerHTML={{ __html: testo }} />
            ) : errore ? (
              <p className="my-6 rounded-lg border border-blue-dark/15 bg-white p-4">
                Non riusciamo a caricare l’informativa in questo momento. La trovi anche su{' '}
                <a className="underline" href={IUBENDA_URL} target="_blank" rel="noopener noreferrer">iubenda</a>.
              </p>
            ) : (
              <p className="my-6 text-blue-dark/70">Caricamento dell’informativa…</p>
            )}
          </section>

          <section id="google-youtube" className="mt-12 border-t border-blue-dark/10 pt-10 space-y-4">
            <h2 className="text-2xl font-bold text-blue-dark">Dati di Google e YouTube nel gestionale Mobilitas HQ</h2>
            <p>
              Il gestionale interno dello studio (<strong>hq.studiomobilitas.it</strong>) lo usa solo il personale, ognuno con il
              proprio account. Può collegarsi ai canali YouTube dello studio o dei suoi collaboratori, con il consenso del
              proprietario del canale dato sulla schermata di Google.
            </p>

            <h3 className="text-lg font-semibold text-blue-dark">Quali dati leggiamo</h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>l’indirizzo email dell’account Google che dà il consenso, solo per controllare che sia un account autorizzato;</li>
              <li>nome, immagine e identificativo del canale;</li>
              <li>
                le statistiche del canale e dei video: visualizzazioni, tempo di visione, iscritti, ricavi se il canale è
                monetizzato e dati aggregati sul pubblico (fasce d’età, paese, dispositivo, provenienza), che non identificano
                i singoli spettatori;
              </li>
              <li>l’elenco dei video con titolo, descrizione, tag e visibilità;</li>
              <li>i commenti pubblici ai video, con il nome pubblico di chi li ha scritti.</li>
            </ul>

            <h3 className="text-lg font-semibold text-blue-dark">Perché li usiamo</h3>
            <p>Solo per gestire il canale dallo studio:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>mostrare statistiche e commenti nel gestionale;</li>
              <li>
                modificare titolo, descrizione, tag e visibilità dei video, caricare video, rispondere ai commenti e moderarli,
                sempre su azione di chi lavora sul canale;
              </li>
              <li>
                preparare con l’intelligenza artificiale analisi del canale, testi per i video e bozze di risposta ai commenti:
                una persona li rivede prima di pubblicarli.
              </li>
            </ul>

            <h3 className="text-lg font-semibold text-blue-dark">Cosa conserviamo</h3>
            <p>
              Il codice di accesso al canale rilasciato da Google; nome, immagine e identificativo del canale; lo storico dei
              contatori pubblici (iscritti, visualizzazioni, numero di video); il piano editoriale interno; i numeri dei video
              pubblicati dal gestionale. Le statistiche dettagliate e i commenti non li archiviamo: si leggono da YouTube quando
              servono e restano in memoria per pochi minuti.
            </p>

            <h3 className="text-lg font-semibold text-blue-dark">Chi li vede e con chi li condividiamo</h3>
            <p>
              Non vendiamo questi dati e non li usiamo per pubblicità. Nel gestionale li vedono solo il proprietario del canale
              e le persone dello studio a cui ha dato una delega. Li trattano per nostro conto Google, che fornisce
              l’infrastruttura cloud su cui gira il gestionale, e Anthropic per le funzioni di intelligenza artificiale: riceve
              i numeri e i titoli del canale e, quando si chiede una bozza di risposta, il testo del commento. Non usiamo i
              dati di Google per addestrare modelli di intelligenza artificiale.
            </p>
            <p>
              L’uso e il trasferimento ad altre applicazioni delle informazioni ricevute dalle API di Google rispettano le{' '}
              <a className="underline" href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">
                Norme sui dati utente dei servizi API di Google
              </a>
              , compresi i requisiti di utilizzo limitato.
            </p>

            <h3 className="text-lg font-semibold text-blue-dark">Come revocare l’accesso</h3>
            <p>
              In qualsiasi momento: scollegando il canale dal gestionale, che revoca e cancella il codice di accesso, oppure da{' '}
              <a className="underline" href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer">
                myaccount.google.com/permissions
              </a>
              . Per cancellare anche lo storico e il piano editoriale scrivi a{' '}
              <a className="underline" href="mailto:studio@studiomobilitas.it">studio@studiomobilitas.it</a>.
            </p>
            <p className="text-sm text-blue-dark/70">Sezione aggiornata il 25 novembre 2026.</p>
          </section>
        </article>
      </div>
    </div>
  )
}

export default PrivacyPolicy
