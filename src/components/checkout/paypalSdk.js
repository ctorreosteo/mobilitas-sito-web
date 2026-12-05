// Carica una volta sola lo script di PayPal (bottoni carta, PayPal e Paga in 3 rate) con il client id che dà il
// gestionale: quello sandbox fuori produzione, quello vero in produzione. Paga in 3 rate va abilitato a mano
// (enable-funding=paylater); in sandbox serve anche buyer-country=IT, che in produzione PayPal non accetta.
// Ogni bottone ha già il suo fundingSource. Unico disable-funding: le rate, per le offerte «senza rate»
// (conRate false, es. Welcome Pack GPADEL), così PayPal non le propone neanche dentro la sua finestra.
// Lo script si carica una volta per scheda: chi passa da un'offerta con le rate a una senza nella stessa scheda
// tiene lo script già caricato (vede comunque solo i bottoni ammessi, e il gestionale rifiuta le rate).
let caricamento = null

export function caricaPayPal(clientId, sandbox, conRate = true) {
  if (window.paypal?.Buttons) return Promise.resolve(window.paypal)
  if (caricamento) return caricamento
  const params = new URLSearchParams({
    'client-id': clientId,
    currency: 'EUR',
    intent: 'capture',
    locale: 'it_IT',
    components: 'buttons',
    'enable-funding': conRate ? 'paylater,card' : 'card',
  })
  if (!conRate) params.set('disable-funding', 'paylater')
  if (sandbox) params.set('buyer-country', 'IT')
  caricamento = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = `https://www.paypal.com/sdk/js?${params.toString()}`
    s.async = true
    s.dataset.namespace = 'paypal'
    s.onload = () => (window.paypal?.Buttons ? resolve(window.paypal) : reject(new Error('PayPal non disponibile')))
    s.onerror = () => {
      caricamento = null
      s.remove()
      reject(new Error('PayPal non raggiungibile'))
    }
    document.head.appendChild(s)
  })
  return caricamento
}
