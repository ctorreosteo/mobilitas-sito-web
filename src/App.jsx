import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import { APRI_CONSULTO } from './components/Footer'
import ScrollToTop from './components/ScrollToTop'

// Main website pages
import Home from './pages/sito-web/Home'
import Contatti from './pages/sito-web/Contatti'
import LavoraConNoi from './pages/sito-web/LavoraConNoi'
import ChiSiamo from './pages/sito-web/ChiSiamo'
import FAQ from './pages/sito-web/FAQ'
import Blog from './pages/sito-web/Blog'
import Risorse from './pages/sito-web/Risorse'
import Testimonianze from './pages/sito-web/Testimonianze'
import LaNostraStoria from './pages/sito-web/LaNostraStoria'
import MobilitasCard from './pages/sito-web/MobilitasCard'
import Newsletter from './pages/sito-web/Newsletter'
import Magazine from './pages/sito-web/Magazine'
import MobilitasFitness from './pages/sito-web/MobilitasFitness'
import OsteopataTorino from './pages/landing-prima-visita/OsteopataTorino'
import OffertaYT from './pages/sito-web/OffertaYT'
import OffertaInfluencer from './pages/sito-web/OffertaInfluencer'
import OffertaInfluencerConferma from './pages/sito-web/OffertaInfluencerConferma'
import Mentorship from './pages/sito-web/Mentorship'
import Links from './pages/sito-web/Links'
import PrivacyPolicyApplicazione from './pages/sito-web/PrivacyPolicyApplicazione'
import SupportoApp from './pages/sito-web/SupportoApp'

// Job position pages
import Influencer from './pages/sito-web/posizioni/Influencer'
import OsteopataTirocinante from './pages/sito-web/posizioni/OsteopataTirocinante'
import OsteopataJunior from './pages/sito-web/posizioni/OsteopataJunior'

// Partnership pages
import GPADEL from './pages/sito-web/partnership/GPADEL'
// Abylsen: pagina oscurata (il file resta nel repository ma non è raggiungibile)
// import Abylsen from './pages/sito-web/partnership/Abylsen'
import StampaSubalpina from './pages/sito-web/partnership/StampaSubalpina'
import Robogest from './pages/sito-web/partnership/Robogest'
import Edenred from './pages/sito-web/partnership/Edenred'
import Allianz from './pages/sito-web/partnership/Allianz'

// Landing pages
import FirstWalk from './pages/landing-pages/FirstWalk'
import Emicrania from './pages/landing-prima-visita/Emicrania'
import MalDiSchienaLanding from './pages/landing-pages/MalDiSchiena'
import MalDiSchiena from './pages/landing-prima-visita/MalDiSchiena'
import Gravidanza from './pages/landing-pages/Gravidanza'
import ThankYou from './pages/landing-pages/ThankYou'
import ThankYouRichiesta from './pages/landing-pages/ThankYouRichiesta'
import LmGPadelInfortuni from './pages/landing-pages/LmGPadelInfortuni'
import GpadelInfortuniThankYou from './pages/landing-pages/GpadelInfortuniThankYou'
import LmGpadelSconto39 from './pages/landing-pages/LmGpadelSconto39'
import LmGpadelOver60 from './pages/landing-pages/LmGpadelOver60'
import CheckoutGpadelOver60 from './pages/landing-pages/CheckoutGpadelOver60'
import ConfermaPagamentoGpadelOver60 from './pages/landing-pages/ConfermaPagamentoGpadelOver60'
import PagaOfferta from './pages/landing-pages/PagaOfferta'
import ConfermaPagaOfferta from './pages/landing-pages/ConfermaPagaOfferta'
import LmGpadelTrattamentoGratuito from './pages/landing-pages/LmGpadelTrattamentoGratuito'
import AttivaGpadelTrattamentoGratuito from './pages/landing-pages/AttivaGpadelTrattamentoGratuito'
import ConfermaGpadelTrattamentoGratuito from './pages/landing-pages/ConfermaGpadelTrattamentoGratuito'
import CofanettoNatale from './pages/landing-pages/CofanettoNatale'
import Natale2026 from './pages/landing-pages/Natale2026'
import CheckoutNatale2026 from './pages/landing-pages/CheckoutNatale2026'
import ConfermaNatale2026 from './pages/landing-pages/ConfermaNatale2026'
import FineAnno2026 from './pages/landing-pages/FineAnno2026'
import CheckoutFineAnno2026 from './pages/landing-pages/CheckoutFineAnno2026'
import ConfermaFineAnno2026 from './pages/landing-pages/ConfermaFineAnno2026'
import BlackFriday from './pages/landing-pages/BlackFriday'
import CheckoutBlackFriday from './pages/landing-pages/CheckoutBlackFriday'
import ConfermaPagamentoBlackFriday from './pages/landing-pages/ConfermaPagamentoBlackFriday'
import PortaUnAmico from './pages/landing-pages/PortaUnAmico'
import PortaUnAmicoPrenota from './pages/landing-pages/PortaUnAmicoPrenota'
import PrenotaPercorso from './pages/landing-pages/PrenotaPercorso'
import IterSelezioneOsteopata from './pages/landing-pages/IterSelezioneOsteopata'
import Cervicalgia from './pages/landing-prima-visita/Cervicalgia'
import Reflusso from './pages/landing-prima-visita/Reflusso'
import YtPostura from './pages/YtPostura'
import Vertigini from './pages/landing-prima-visita/Vertigini'
import Bruxismo from './pages/landing-prima-visita/Bruxismo'
import CicatriciCesareo from './pages/landing-prima-visita/CicatriciCesareo'
import CicatriciSeno from './pages/landing-prima-visita/CicatriciSeno'
import CicloDoloroso from './pages/landing-prima-visita/CicloDoloroso'
import Fibromialgia from './pages/landing-prima-visita/Fibromialgia'
import Menopausa from './pages/landing-prima-visita/Menopausa'
import Stitichezza from './pages/landing-prima-visita/Stitichezza'
import TunnelCarpale from './pages/landing-prima-visita/TunnelCarpale'
import GonfioreAddominale from './pages/landing-prima-visita/GonfioreAddominale'
import Epicondilite from './pages/landing-prima-visita/Epicondilite'
import ColonIrritabile from './pages/landing-prima-visita/ColonIrritabile'
import Sciatalgia from './pages/landing-prima-visita/Sciatalgia'
import Acufeni from './pages/landing-prima-visita/Acufeni'
import DoloriMandibolari from './pages/landing-prima-visita/DoloriMandibolari'
import SinusiteCronica from './pages/landing-prima-visita/SinusiteCronica'
import Epitrocleite from './pages/landing-prima-visita/Epitrocleite'
import Tendinite from './pages/landing-prima-visita/Tendinite'
import Pubalgia from './pages/landing-prima-visita/Pubalgia'
import FascitePlantare from './pages/landing-prima-visita/FascitePlantare'
import Scoliosi from './pages/landing-prima-visita/Scoliosi'
import ErniaDelDisco from './pages/landing-prima-visita/ErniaDelDisco'
import Lombalgia from './pages/landing-prima-visita/Lombalgia'

// Landing dei quiz (funnel «Quiz funnel ads»): una per livello di consapevolezza di un dolore
import QuizReflussoInconsapevole from './pages/landing-quiz/ReflussoInconsapevole'

// 404 Page
import NotFound from './pages/NotFound'

// Login Page
import Login from './pages/Login'


// Redirect che tiene i parametri del link (utm, ID degli annunci) e l'eventuale #sezione
const VaiA = ({ to }) => {
  const { search, hash } = useLocation()
  return <Navigate to={{ pathname: to, search, hash }} replace />
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Main website routes with layout */}
        <Route path="/" element={<Layout hideWhatsApp><Home /></Layout>} />
        <Route path="/chi-siamo" element={<Layout><ChiSiamo /></Layout>} />
        <Route path="/contatti" element={<Layout><Contatti /></Layout>} />
        <Route path="/lavora-con-noi" element={<Layout><LavoraConNoi /></Layout>} />
        <Route path="/faq" element={<Layout><FAQ /></Layout>} />
        <Route path="/blog" element={<Layout><Blog /></Layout>} />
        <Route path="/risorse" element={<Layout><Risorse /></Layout>} />
        <Route path="/testimonianze" element={<Layout><Testimonianze /></Layout>} />
        <Route path="/la-nostra-storia" element={<Layout><LaNostraStoria /></Layout>} />
        <Route path="/carta-fedelta" element={<Layout><MobilitasCard /></Layout>} />
        <Route path="/newsletter" element={<Layout><Newsletter /></Layout>} />
        <Route path="/magazine" element={<Layout><Magazine /></Layout>} />
        <Route path="/mobilitas-fitness" element={<Layout><MobilitasFitness /></Layout>} />
        <Route path="/osteopata-torino" element={<Layout><OsteopataTorino /></Layout>} />
        {/* Vecchie conferme: ora c'è una pagina sola (la conversione Google Ads parte da lì) */}
        <Route path="/osteopata-torino-conferma" element={<Navigate to="/conferma-richiesta" replace />} />
        <Route path="/offerta-yt" element={<Layout><OffertaYT /></Layout>} />
        <Route path="/offerta-influencer" element={<Layout><OffertaInfluencer /></Layout>} />
        <Route path="/offerta-influencer-conferma" element={<Layout><OffertaInfluencerConferma /></Layout>} />
        <Route path="/mentorship" element={<Layout><Mentorship /></Layout>} />
        <Route path="/links" element={<Layout><Links /></Layout>} />
        <Route path="/privacy-policy-applicazione" element={<Layout><PrivacyPolicyApplicazione /></Layout>} />
        <Route path="/supporto-app" element={<Layout><SupportoApp /></Layout>} />
        <Route path="/cervicalgia" element={<Layout hideWhatsApp><Cervicalgia /></Layout>} />
        {/* Vecchie conferme: ora c'è una pagina sola (la conversione Google Ads parte da lì) */}
        <Route path="/cervicalgia/conferma" element={<Navigate to="/conferma-richiesta" replace />} />
        <Route path="/reflusso" element={<Layout hideWhatsApp><Reflusso /></Layout>} />
        <Route path="/yt-postura" element={<Layout hideWhatsApp footerCtaEvent={APRI_CONSULTO}><YtPostura /></Layout>} />
        {/* Vecchio indirizzo della landing (fino al 02/11/2026): porta su /yt-postura tenendo i parametri del link */}
        <Route path="/yt-postura-v2" element={<VaiA to="/yt-postura" />} />
        <Route path="/vertigini" element={<Layout hideWhatsApp><Vertigini /></Layout>} />
        <Route path="/bruxismo" element={<Layout hideWhatsApp><Bruxismo /></Layout>} />
        <Route path="/cicatrici-cesareo" element={<Layout hideWhatsApp><CicatriciCesareo /></Layout>} />
        <Route path="/cicatrici-seno" element={<Layout hideWhatsApp><CicatriciSeno /></Layout>} />
        <Route path="/ciclo-doloroso" element={<Layout hideWhatsApp><CicloDoloroso /></Layout>} />
        <Route path="/fibromialgia" element={<Layout hideWhatsApp><Fibromialgia /></Layout>} />
        <Route path="/menopausa" element={<Layout hideWhatsApp><Menopausa /></Layout>} />
        <Route path="/maldischiena" element={<Layout hideWhatsApp><MalDiSchiena /></Layout>} />
        <Route path="/stitichezza" element={<Layout hideWhatsApp><Stitichezza /></Layout>} />
        <Route path="/gonfiore-addominale" element={<Layout hideWhatsApp><GonfioreAddominale /></Layout>} />
        <Route path="/tunnel-carpale" element={<Layout hideWhatsApp><TunnelCarpale /></Layout>} />
        <Route path="/epicondilite" element={<Layout hideWhatsApp><Epicondilite /></Layout>} />
        <Route path="/colon-irritabile" element={<Layout hideWhatsApp><ColonIrritabile /></Layout>} />
        <Route path="/sciatalgia" element={<Layout hideWhatsApp><Sciatalgia /></Layout>} />
        <Route path="/acufeni" element={<Layout hideWhatsApp><Acufeni /></Layout>} />
        <Route path="/dolori-mandibolari" element={<Layout hideWhatsApp><DoloriMandibolari /></Layout>} />
        <Route path="/sinusite-cronica" element={<Layout hideWhatsApp><SinusiteCronica /></Layout>} />
        <Route path="/epitrocleite" element={<Layout hideWhatsApp><Epitrocleite /></Layout>} />
        <Route path="/tendinite" element={<Layout hideWhatsApp><Tendinite /></Layout>} />
        <Route path="/pubalgia" element={<Layout hideWhatsApp><Pubalgia /></Layout>} />
        <Route path="/fascite-plantare" element={<Layout hideWhatsApp><FascitePlantare /></Layout>} />
        <Route path="/scoliosi" element={<Layout hideWhatsApp><Scoliosi /></Layout>} />
        <Route path="/ernia-del-disco" element={<Layout hideWhatsApp><ErniaDelDisco /></Layout>} />
        <Route path="/lombalgia" element={<Layout hideWhatsApp><Lombalgia /></Layout>} />
        
        {/* Job position routes with layout */}
        <Route path="/lavora-con-noi/osteopata_tirocinante" element={<Layout><OsteopataTirocinante /></Layout>} />
        <Route path="/lavora-con-noi/osteopata_junior" element={<Layout><OsteopataJunior /></Layout>} />
        {/* Posizioni chiuse: niente scheda, si torna al tabellone */}
        {['segretaria', 'video-maker', 'nutrizionista', 'social-media-manager'].map((id) => (
          <Route key={id} path={`/lavora-con-noi/${id}`} element={<Navigate to="/lavora-con-noi#posizioni" replace />} />
        ))}
        
        {/* Influencer page - direct menu item */}
        <Route path="/influencer" element={<Layout><Influencer /></Layout>} />
        
        {/* Partnership pages with layout */}
        <Route path="/partnership/gpadel" element={<Layout><GPADEL /></Layout>} />
        {/* Oscurata: <Route path="/partnership/abylsen" element={<Layout><Abylsen /></Layout>} /> */}
        <Route path="/partnership/stampa-subalpina" element={<Layout><StampaSubalpina /></Layout>} />
        <Route path="/partnership/robogest" element={<Layout><Robogest /></Layout>} />
        <Route path="/partnership/edenred" element={<Layout><Edenred /></Layout>} />
        <Route path="/partnership/allianz" element={<Layout><Allianz /></Layout>} />
        
        {/* Landing pages without main layout */}
        <Route path="/first-walk" element={<FirstWalk />} />
        <Route path="/emicrania" element={<Layout hideWhatsApp><Emicrania /></Layout>} />
        <Route path="/mal-di-schiena" element={<MalDiSchienaLanding />} />
        <Route path="/gravidanza" element={<Gravidanza />} />
        <Route path="/conferma" element={<Layout hideFooterCta><ThankYou /></Layout>} />
        <Route path="/conferma-richiesta" element={<Layout hideFooterCta><ThankYouRichiesta /></Layout>} />
        <Route path="/lm-gpadel-infortuni" element={<LmGPadelInfortuni />} />
        <Route path="/lm-gpadel-infortuni-grazie" element={<GpadelInfortuniThankYou />} />
        <Route path="/lm-gpadel-sconto39-generico" element={<LmGpadelSconto39 />} />
        {/* Welcome Pack GPADEL: dal QR dei 24 voucher del Master Finale Over 60 (12/12/2026, GPADEL Torino Cenisia). Si paga online e si prenota da soli la prima visita. L'indirizzo è nel QR stampato: non cambiarlo */}
        <Route path="/lm-gpadel-over60" element={<Layout hideWhatsApp hideFooterCta><LmGpadelOver60 /></Layout>} />
        <Route path="/lm-gpadel-over60/pagamento" element={<CheckoutGpadelOver60 />} />
        {/* Conferma e calendario della prima visita sull'ordine pagato; anche dal link dell'email (?ordine=) */}
        <Route path="/lm-gpadel-over60/grazie" element={<ConfermaPagamentoGpadelOver60 />} />
        {/* Voucher «Trattamento gratuito» GPADEL (coppia vincitrice del torneo e vincitore della lotteria, al massimo 3). Si attiva con i propri dati, senza codice né pagamento, e si prenota da soli entro il 31/12/2026. L'indirizzo è nel QR stampato: non cambiarlo */}
        <Route path="/lm-gpadel-trattamento-gratuito" element={<Layout hideWhatsApp hideFooterCta><LmGpadelTrattamentoGratuito /></Layout>} />
        <Route path="/lm-gpadel-trattamento-gratuito/attiva" element={<AttivaGpadelTrattamentoGratuito />} />
        {/* Conferma e calendario sull'ordine del voucher; anche dal link dell'email (?ordine=) */}
        <Route path="/lm-gpadel-trattamento-gratuito/grazie" element={<ConfermaGpadelTrattamentoGratuito />} />
        <Route path="/cofanetto-natale" element={<CofanettoNatale />} />
        {/* Regalo di Natale 2026 per un genitore o un nonno (4 trattamenti a 199€, fino al 23/12/2026): lo compra un paziente, lo usa chi non è mai stato da noi */}
        <Route path="/natale-2026" element={<Layout hideWhatsApp hideFooterCta><Natale2026 /></Layout>} />
        {/* Pagamento del regalo (carta e PayPal): il regalo compilato arriva dalla landing in sessionStorage */}
        <Route path="/natale-2026/pagamento" element={<CheckoutNatale2026 />} />
        <Route path="/natale-2026/grazie" element={<ConfermaNatale2026 />} />
        {/* Offerta di fine anno 2026: 10 trattamenti a 450€ per i pazienti invitati, 12 posti, il 30 e 31/12/2026 */}
        <Route path="/fine-anno-2026" element={<Layout hideWhatsApp hideFooterCta><FineAnno2026 /></Layout>} />
        <Route path="/fine-anno-2026/pagamento" element={<CheckoutFineAnno2026 />} />
        <Route path="/fine-anno-2026/grazie" element={<ConfermaFineAnno2026 />} />
        {/* Offerta Black Friday per chi è già paziente: 10 visite a 450€ da pagare online (fino al 29/11/2026). Footer senza CTA: l'unico bottone è il pagamento */}
        <Route path="/black-friday-2026" element={<Layout hideWhatsApp hideFooterCta><BlackFriday /></Layout>} />
        {/* Pagamento online del Black Friday (carta, PayPal, PayPal in 3 rate): pagina a sé, senza menu né piè di pagina del sito */}
        <Route path="/black-friday-2026/pagamento" element={<CheckoutBlackFriday />} />
        {/* Conferma del pagamento: la ricevuta arriva dalla pagina di pagamento (sessionStorage); qui partono le conversioni */}
        <Route path="/black-friday-2026/grazie" element={<ConfermaPagamentoBlackFriday />} />
        {/* Indirizzo provvisorio usato in revisione il 16/11/2026: rimanda a quello definitivo */}
        <Route path="/black-friday-2026-PX" element={<VaiA to="/black-friday-2026" />} />
        {/* Invito "porta un amico" del Black Friday: ci arriva l'amico dal link personale che il paziente riceve per messaggio e gli inoltra */}
        <Route path="/black-friday-2026-amico" element={<Layout hideWhatsApp hideFooterCta><PortaUnAmico /></Layout>} />
        {/* /amico è l'indirizzo stampato sotto il QR del biglietto sulle scrivanie: non toglierlo finché il biglietto è in giro */}
        <Route path="/amico" element={<VaiA to="/black-friday-2026-amico" />} />
        {/* Trattamento omaggio "porta un amico": ci arriva chi ha invitato, dal bottone del messaggio WhatsApp (codice osteopata / codice invito) */}
        <Route path="/porta-un-amico/prenota/:osteopata/:codice" element={<Layout hideFooterCta><PortaUnAmicoPrenota /></Layout>} />
        <Route path="/porta-un-amico/prenota" element={<Layout hideFooterCta><PortaUnAmicoPrenota /></Layout>} />
        {/* Prossima visita di un percorso: ci arriva il paziente dal bottone del messaggio WhatsApp mandato dal gestionale (codice osteopata / codice del percorso). Senza il bottone WhatsApp fisso: coprirebbe la barra di conferma, e la pagina ha i suoi */}
        <Route path="/prenota-percorso/:osteopata/:codice" element={<Layout hideFooterCta hideWhatsApp footerEssenziale><PrenotaPercorso /></Layout>} />
        <Route path="/prenota-percorso" element={<Layout hideFooterCta hideWhatsApp footerEssenziale><PrenotaPercorso /></Layout>} />
        <Route path="/iter-selezione-osteopata" element={<Layout hideWhatsApp><IterSelezioneOsteopata /></Layout>} />
        {/* Quiz sul reflusso, livello «Inconsapevole»: ci si arriva dalle inserzioni (angoli: ?angolo=normalita, ?angolo=causa). Le domande arrivano dal gestionale (Marketing → Quiz). Senza bottone WhatsApp né CTA nel piè di pagina: l'unica azione è il quiz */}
        <Route path="/quiz-reflusso-inconsapevole" element={<Layout hideWhatsApp hideFooterCta><QuizReflussoInconsapevole /></Layout>} />
        
        {/* Login Page */}
        <Route path="/login" element={<Layout><Login /></Layout>} />
        
        {/* 404 Page */}
        {/* Offerte create dal marketing nel gestionale (pagina «Offerte online»): pagamento e conferma costruiti coi dati
            del gestionale, niente codice per un'offerta nuova. docs/integrazioni.md#offerte-dal-gestionale */}
        <Route path="/paga/:slug" element={<PagaOfferta />} />
        <Route path="/paga/:slug/grazie" element={<ConfermaPagaOfferta />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  )
}

export default App