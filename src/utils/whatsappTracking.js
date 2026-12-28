// Conversione Google Ads «Click WhatsApp - Sito»: un evento per ogni clic che apre WhatsApp.
// - Link <a>: li vede da solo il listener globale (avviaTracciamentoWhatsApp, chiamato in main.jsx).
// - Pulsanti che aprono la chat da codice: usano apriLink al posto di window.open.
// A Google va solo l'evento: mai il link né il testo del messaggio.
const CONVERSIONE_WHATSAPP = 'AW-16532564533/opzxCPmMgdcdELXUq8s9'
const HOST_WHATSAPP = ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com']

const eWhatsApp = (href) => {
  try {
    const url = new URL(href, window.location.href)
    return url.protocol === 'whatsapp:' || HOST_WHATSAPP.includes(url.hostname)
  } catch {
    return false
  }
}

// Vero fino alla fine del clic in corso: se un link ha anche un onClick che apre la chat, si conta una volta sola
let giaContato = false

const tracciaSeWhatsApp = (href) => {
  if (giaContato || !eWhatsApp(href)) return
  giaContato = true
  setTimeout(() => {
    giaContato = false
  }, 0)
  try {
    // beacon: la richiesta parte anche se la chat si apre nella stessa scheda, senza far aspettare chi clicca
    window.gtag?.('event', 'conversion', { send_to: CONVERSIONE_WHATSAPP, transport_type: 'beacon' })
  } catch {
    // il tracciamento non deve mai impedire l'apertura della chat
  }
}

/** Come window.open in una nuova scheda; se l'indirizzo è di WhatsApp registra la conversione. */
export const apriLink = (url, opzioni) => {
  tracciaSeWhatsApp(url)
  return window.open(url, '_blank', opzioni)
}

/** Listener unico sul document: vale anche per le pagine aperte con la navigazione interna. */
export const avviaTracciamentoWhatsApp = () => {
  const suClic = (e) => {
    // auxclick: conta il tasto centrale (nuova scheda), non il destro
    if (e.type === 'auxclick' && e.button !== 1) return
    const link = e.target instanceof Element && e.target.closest('a[href]')
    if (link) tracciaSeWhatsApp(link.href)
  }
  document.addEventListener('click', suClic, true)
  document.addEventListener('auxclick', suClic, true)
}
