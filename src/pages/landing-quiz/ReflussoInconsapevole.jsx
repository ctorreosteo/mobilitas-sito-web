import { BedDouble, CalendarDays, Clock, Sunrise, Utensils } from 'lucide-react'
import QuizLanding from '../../components/quiz/QuizLanding'

// Landing del quiz sul reflusso, livello 1 «Inconsapevole» del funnel «Quiz funnel ads»: chi arriva ha dei segnali
// che considera normali (o a cui dà un'altra causa) e non sa che possono essere reflusso. Per questo nell'apertura la
// parola «reflusso» non c'è: compare solo dopo l'ultima domanda.
// Solo contenuti: struttura, grafica e logica sono in components/quiz/QuizLanding.
//
// Una landing per livello, più inserzioni per livello (una per angolo). Gli angoli di questo livello:
//   - Falsa normalità («Se tutte le mattine ti devi schiarire la gola…») → ?angolo=normalita
//   - Falsa causa («Se hai sempre un po' di tosse…»)                    → ?angolo=causa
// Il parametro va nel link dell'inserzione e cambia titolo, testo e citazione dell'apertura, che riprendono le parole
// di quell'inserzione. Senza parametro vale l'apertura «base», che va bene per tutti e due.
// I testi vengono dalle due inserzioni: se cambiano le inserzioni, vanno aggiornati qui.

// Indirizzo del quiz «REFLUSSO - inconsapevole» nel gestionale (Marketing → Quiz → Pubblica), pubblicato il
// 31/12/2026. Non cambiarlo nel gestionale senza aggiornare questa riga: la pagina non troverebbe più il quiz.
const INDIRIZZO_QUIZ = 'reflusso-inconsapevole'

const RISPOSTA_NORMALE = {
  testo: '«Ma io pensavo che fosse normale.»',
  firma: 'È quello che ci rispondono quasi tutti i pazienti, quando glielo spieghiamo.',
}

const PAGE = {
  quiz: INDIRIZZO_QUIZ,
  // Bottoni di prenotazione (contenuto di riserva e schermata finale): la richiesta arriva come dalla landing /reflusso
  contesto: 'reflusso',
  durata: 'un minuto',
  aperture: {
    base: {
      titolo: { main: 'Pensi che sia normale?', accent: 'Scoprilo in un minuto.' },
      testo:
        'Schiarirsi la gola tutte le mattine, il pranzo che torna su, la tosse che non passa mai del tutto: sembrano cose che non c’entrano niente tra loro, e invece a volte sono collegate. Rispondi a poche domande e scopri se è davvero tutto normale, o se il tuo corpo sta cercando di dirti qualcosa.',
      avvio: 'È davvero tutto normale?',
      citazione: RISPOSTA_NORMALE,
    },
    normalita: {
      titolo: { main: 'Ti schiarisci la gola tutte le mattine?', accent: 'Guarda che non è così normale.' },
      testo:
        'Ogni tanto può capitare, ma se succede sempre un motivo c’è. E non è l’unico segnale: ce ne sono altri due, e a volte sono collegati. Rispondi a poche domande e scopri se è davvero tutto normale, o se il tuo corpo sta cercando di dirti qualcosa.',
      avvio: 'È davvero tutto normale?',
      citazione: RISPOSTA_NORMALE,
    },
    causa: {
      titolo: { main: 'Hai sempre un po’ di tosse?', accent: 'Forse non è colpa dell’allergia.' },
      testo:
        'D’inverno è il raffreddore, in primavera è il polline, d’estate è l’aria condizionata. Però le stagioni passano, e la tosse resta. Rispondi a poche domande e scopri se stai dando la colpa alla cosa giusta, o se il tuo corpo sta cercando di dirti qualcos’altro.',
      avvio: 'Stai dando la colpa alla cosa giusta?',
      citazione: {
        testo: '«È vero, non ci avevo mai pensato.»',
        firma: 'È quello che ci rispondono quasi tutti i pazienti, quando glielo facciamo notare.',
      },
    },
  },
  avvio: {
    testo: 'Poche domande sui piccoli fastidi di tutti i giorni, quelli a cui ormai hai fatto l’abitudine.',
  },
  segnali: {
    titolo: { main: 'Sembrano cose che non c’entrano niente tra loro.', accent: 'A volte invece sono collegate.' },
    items: [
      {
        angolo: 'normalita',
        icon: Sunrise,
        titolo: 'Tutte le mattine ti devi schiarire la gola',
        testo: 'Ogni tanto può capitare. Ma se succede sempre, un motivo c’è.',
      },
      {
        angolo: 'normalita',
        icon: Utensils,
        titolo: 'Dopo tre ore il pranzo ti torna ancora su',
        testo: 'E ormai ci hai fatto l’abitudine.',
      },
      {
        angolo: 'normalita',
        icon: BedDouble,
        titolo: 'Per dormire ti servono almeno due cuscini',
        testo: 'Prima te ne bastava uno.',
      },
      {
        angolo: 'causa',
        icon: CalendarDays,
        titolo: 'Hai un po’ di tosse in tutte le stagioni',
        testo: 'D’inverno è il raffreddore, in primavera il polline, d’estate l’aria condizionata. Le stagioni passano, e la tosse resta.',
      },
      {
        angolo: 'causa',
        icon: Clock,
        titolo: 'La tosse ti viene dopo cena, o appena ti sdrai',
        testo: 'E che cosa c’entra il polline con la cena?',
      },
    ],
    chiusura: 'Se ti riconosci anche solo in uno di questi segnali, il quiz è per te.',
  },
  // «Nessuno, sto bene» (opzione 11 della domanda 2, i fastidi) non sta insieme a un fastidio
  daSole: { 2: [11] },
  // La domanda sui segnali d'allarme («Negli ultimi mesi hai avuto uno di questi problemi? Se sì, parlane con il
  // medico»): chi ne segna uno non va avanti e non arriva all'invito a prenotare. Il gestionale non ha un modo per
  // dirlo, quindi sta qui, con gli id presi dal quiz pubblicato (domanda 4; «Nessuno di questi» è l'opzione 23;
  // 21 e 22 sono quelle da pronto soccorso e da 112). Ferma ogni opzione che non è tra le libere, anche una aggiunta
  // dopo. Se la domanda viene cancellata e rifatta nel gestionale gli id cambiano: il quiz smette di mostrarsi
  // (contenuto di riserva) finché non si aggiornano qui.
  // TESTI DA FAR APPROVARE a chi ha la responsabilità clinica: parlano di salute a chi ha segnato un sintomo serio.
  arresto: {
    domanda: 4,
    libere: [23],
    urgenti: [21, 22],
    numeroUrgenze: '112',
    titolo: 'Fermiamoci qui: prima parlane con il tuo medico.',
    urgenza: {
      titolo: 'Se sta succedendo adesso, non aspettare.',
      testo: 'Se il problema c’è in questo momento o è forte, chiama il 112 o vai al pronto soccorso.',
    },
    testo: [
      <>
        Quello che hai segnato va fatto vedere a un <strong>medico</strong>, prima di ogni altra cosa. Per questo il quiz si
        ferma qui.
      </>,
      <>
        Non vuol dire per forza che sia qualcosa di grave: a dirlo però deve essere un medico, dopo averti visitato. Chiama il
        tuo medico di famiglia e raccontagli quello che hai segnato.
      </>,
    ],
  },
  // PROVVISORIA. Le inserzioni promettono «un report personalizzato in base alle tue risposte»: oggi non c'è, perché
  // il gestionale dà solo le domande (nessun punteggio, nessun esito) e non riceve ancora risposte e dati. Fino ad
  // allora la schermata finale è uguale per tutti e non interpreta le risposte: l'esito non è una diagnosi.
  fine: {
    titolo: 'Grazie, hai finito.',
    testo: [
      <>
        La gola da schiarire, la tosse che non passa, il pranzo che torna su: presi uno per uno sembrano piccole abitudini. Quando
        ce n’è più di uno, a volte sono collegati tra loro. Uno dei collegamenti possibili è il <strong>reflusso</strong>, che non
        sempre si fa sentire con il bruciore di stomaco.
      </>,
      <>
        Per capire che cosa c’è dietro nel tuo caso serve una valutazione di persona. Se vuoi, puoi{' '}
        <strong>parlarne con un nostro osteopata</strong>.
      </>,
      // Chi ha segnato un segnale d'allarme qui non arriva (vedi arresto). Resta per gli altri sintomi che il quiz
      // non chiede: l'invito a prenotare non deve passare davanti al medico
      <>Se hai sintomi forti, nuovi o che ti preoccupano, parlane prima con il tuo medico.</>,
    ],
  },
  seo: {
    path: '/quiz-reflusso-inconsapevole',
    title: 'È davvero tutto normale? Il quiz gratuito di un minuto | Mobilitas Torino',
    description:
      'Gola da schiarire tutte le mattine, tosse che non passa, il pranzo che torna su: rispondi a poche domande e scopri se è davvero tutto normale. Quiz gratuito, ci metti un minuto.',
    ogImage: '/trattamenti/og/pancia_addome-supino_13_orizzontale.jpg',
    ogImageAlt: 'Trattamento osteopatico nello studio Mobilitas di Torino',
  },
}

export default function ReflussoInconsapevole() {
  return <QuizLanding page={PAGE} />
}
