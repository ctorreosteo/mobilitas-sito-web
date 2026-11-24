import React from 'react'
import Header from './Header'
import Footer from './Footer'
import WhatsAppButtonSito from './WhatsAppButtonSito'

// hideFooterCta: niente "Prenota un consulto gratuito" nel footer (pagine di conferma: l'azione è prenotare la visita)
// footerCtaEvent: il bottone grande del footer apre il modulo della pagina invece di WhatsApp (vedi Footer)
// footerEssenziale: footer senza colonne (studi, orari, contatti): pagine di un paziente, che deve vedere solo il suo studio
const Layout = ({ children, hideWhatsApp = false, hideFooterCta = false, footerCtaEvent, footerEssenziale = false }) => {
  return (
    <div className="min-h-screen bg-cream w-full max-w-full overflow-x-clip">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="pt-16 sm:pt-20">
        {children}
      </main>

      {/* Footer */}
      <Footer hideCta={hideFooterCta} ctaEvent={footerCtaEvent} essenziale={footerEssenziale} />
      
      {/* WhatsApp Button */}
      {!hideWhatsApp && <WhatsAppButtonSito />}
    </div>
  )
}

export default Layout
