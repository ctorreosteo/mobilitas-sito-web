// Formati comuni a pagamento e conferma: importi in euro all'italiana (450€, 74,50€) e come ha pagato su PayPal
export const euro = (n) => `${Number(n).toLocaleString('it-IT', { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2 })}€`

export const PAGATO_CON = { CARTA: 'con carta', PAYPAL: 'con il conto', PAYPAL_RATE: 'in 3 rate' }
