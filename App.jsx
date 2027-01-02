import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MessageCircle, BookOpen, Layers, List, SlidersHorizontal, Volume2, Mic, MicOff,
  Settings, RotateCcw, Send, Check, X, Sparkles, ChevronRight, ExternalLink, PenLine,
  Copy, Download, Upload, Eye, EyeOff, ArrowRight, Plus, Clock, Search, Home, Headphones, Brain, GraduationCap
} from 'lucide-react';
import {
  CONTEXTS, ALPHABET_FAMILIES, READING_DRILLS, SUBJECTS, TIME_MARKERS,
  VERBS, INITIAL_LEXICON, QUIZ_BANK, OFFLINE_DIALOGUES
} from './data';
import {
  playPersianAudio, playItalianAudio, getLocalPersianVoice, speakLocalPersian, testGeminiKey, chatWithGemini,
  audioTurnWithGemini, lookupWordWithGemini, stopActiveAudio, unlockAudioForIOS,
  startMicRecording, stopMicRecording, transcribeWithGemini, getCachedAudioCount, exportGeneratedAudioPack, clearTtsCooldown, getOfflinePackStatus
} from './audio';
import ZabanLogo from './ZabanLogo';
import LiveStage from './LiveStage';
import IwanSplash from './IwanSplash';
import { MuqarnasStagePattern } from './PersianGirihCanvas';

const STORE_KEY = 'zaban_iphone_v6';

function buildSupplementalLexicon() {
  const entries = [];
  const add = (word, ctx = 'alfabeto') => {
    if (!word?.fa || !word?.spoken) return;
    entries.push({ id: 'ref_' + Array.from(word.fa).map((ch) => ch.codePointAt(0).toString(16)).join('_'), ctx, lvl: 1, spoken: word.spoken, phon: word.phon || '', std: word.spoken, fa: word.fa, it: word.it || '', lit: word.lit || 'Esempio di lettura dell’alfabeto persiano.', mastery: 0 });
  };
  ALPHABET_FAMILIES.forEach((family) => family.letters.forEach((letter) => {
    const matchingDrill = READING_DRILLS.find((entry) => entry.fa === letter.exFa);
    add({ fa: letter.exFa, spoken: letter.exTrans, it: letter.exIt }, matchingDrill?.ctx || 'alfabeto');
  }));
  READING_DRILLS.forEach((word) => add({ fa: word.fa, spoken: word.trans, phon: word.phon, it: word.it }, word.ctx || 'alfabeto'));
  Object.values(LETTER_CONTEXT_NOTES).forEach((note) => (note.examples || []).forEach((word) => add({ fa: word.fa, spoken: word.spoken, phon: word.phon, it: word.it }, 'alfabeto')));
  return dedupeLexicon(entries);
}

let SUPPLEMENTAL_LEXICON = [];
const M_LABELS = ['In consolidamento', 'In corso', 'Acquisito'];
const LEVELS = [
  { num: 1, name: 'Fondamenta', desc: 'SOV, presente/passato, negazione e frasi base' },
  { num: 2, name: 'Quotidiano', desc: 'Verbi composti, caffè, lavoro, telefonate e dāshtan' },
  { num: 3, name: "Colloquiale", desc: "Slang tehraniano, ta'ārof e conversazione fluida" }
];

const GUIDED_STEPS = [
  { index: 0, tab: 'alphabet', title: 'Lettura', short: 'Lettura', cta: 'Comincia a leggere', description: 'Riconosci parole e suoni nel loro contesto, un esercizio alla volta.' },
  { index: 1, tab: 'lexicon', title: 'Parole di ogni giorno', short: 'Lessico', cta: 'Continua con il lessico', description: 'Scopri espressioni vive di Teheran e aggiungile al tuo lessico.' },
  { index: 2, tab: 'builder', title: 'Costruisci le frasi', short: 'Frasi', cta: 'Passa alla grammatica', description: 'Metti in ordine le parole e prova a costruire frasi semplici.' },
  { index: 3, tab: 'dialogues', title: 'Ascolta una conversazione', short: 'Ascolto', cta: 'Ascolta i dialoghi', description: 'Riconosci le espressioni nel loro contesto e prova a rispondere.' },
  { index: 4, tab: 'practice', title: 'Parla in persiano', short: 'Parla', cta: 'Inizia a parlare', description: 'Usa ciò che hai incontrato in una conversazione libera.' }
];

// Pedagogical context notes explaining WHY Persian has multiple letters for the same sound (S, Z, T, H, Gh)
const LETTER_CONTEXT_NOTES = {
  'س': {
    note: 'La "S" persiana standard (sīn): è quella che trovi nella stragrande maggioranza delle parole persiane quotidiane.',
    examples: [
      { fa: 'سلام', spoken: 'salām', phon: 'sa-làm', it: 'ciao' },
      { fa: 'دوستت دارم', spoken: 'dūset dāram', phon: 'du-sèt dà-ram', it: 'ti voglio bene' }
    ]
  },
  'ص': {
    note: 'La "S" ad occhiello (sād): in Farsi di Teheran si pronuncia IDENTICA alla س ("s"), ma compare quasi solo in parole di origine araba.',
    examples: [
      { fa: 'صبحانه', spoken: 'sobhāneh', phon: 'sob-ha-nè', it: 'colazione' },
      { fa: 'صبح', spoken: 'sobh', phon: 'sòbh', it: 'mattina' },
      { fa: 'صورت', spoken: 'sūrat', phon: 'su-ràt', it: 'viso' }
    ]
  },
  'ث': {
    note: 'La "S" a tre punti (se): si pronuncia anch’essa "s" identica a س e ص, ed è rara (prestiti arabi).',
    examples: [
      { fa: 'مثل', spoken: 'mesl-e', phon: 'mèsl-e', it: 'come' }
    ]
  },
  'ز': {
    note: 'La "Z" persiana principale (ze): la più comune nelle parole di tutti i giorni.',
    examples: [
      { fa: 'عزیزم', spoken: 'azīzam', phon: 'a-zì-zam', it: 'tesoro' },
      { fa: 'امروز', spoken: 'emrūz', phon: 'em-rùz', it: 'oggi' }
    ]
  },
  'ذ': {
    note: 'La "Z" col punto sopra (zāl): identica nella pronuncia ("z"), usata in prestiti arabi e radici frequenti.',
    examples: [
      { fa: 'خیلی خوش گذشت', spoken: 'kheylī khosh gozasht', phon: 'khei-lì khòsh go-zàsht', it: 'è andata benissimo' },
      { fa: 'گذشتن', spoken: 'gozashtan', phon: 'go-zash-tàn', it: 'passare' }
    ]
  },
  'ض': {
    note: 'La "Z" ad occhiello (zād): pronunciata "z" come ز, compare in prestiti arabi.',
    examples: [
      { fa: 'حاضر', spoken: 'hāzer', phon: 'ha-zèr', it: 'pronto' }
    ]
  },
  'ظ': {
    note: 'La "Z" ad asta (zā): pronunciata "z" come ز, compare in parole quotidiane di origine araba.',
    examples: [
      { fa: 'مواظب خودت باش', spoken: 'movāzeb-e khodet bāsh', phon: 'mo-va-zèb-e kho-dèt bàsh', it: 'abbi cura di te' },
      { fa: 'ظهر', spoken: 'zohr', phon: 'zòhr', it: 'mezzogiorno' }
    ]
  },
  'ت': {
    note: 'La "T" persiana standard (te): la forma più comune nel persiano di ogni giorno.',
    examples: [
      { fa: 'دستت درد نکنه', spoken: 'dastat dard nakone', phon: 'das-tàt dàrd na-ko-nè', it: 'grazie mille' },
      { fa: 'کتاب', spoken: 'ketāb', phon: 'ke-tàb', it: 'libro' }
    ]
  },
  'ط': {
    note: 'La "T" ad asta (tā): si pronuncia identica a ت ("t"), usata in parole di origine araba.',
    examples: [
      { fa: 'چطوری', spoken: 'chetorī', phon: 'ce-to-rì', it: 'come va?' },
      { fa: 'فقط', spoken: 'faghat', phon: 'fa-ghàt', it: 'solo' }
    ]
  },
  'ه': {
    note: 'La "H" leggera persiana (he): molto comune; a fine parola spesso indica la vocale "-e".',
    examples: [
      { fa: 'خونه', spoken: 'khūneh', phon: 'khu-nè', it: 'casa' },
      { fa: 'باشه', spoken: 'bāshe', phon: 'bà-sce', it: 'va bene' }
    ]
  },
  'ح': {
    note: 'La "H" di origine araba (he jīmī): in Farsi si pronuncia identica a ه ("h").',
    examples: [
      { fa: 'حتماً', spoken: 'hatman', phon: 'hat-màn', it: 'certamente!' },
      { fa: 'صبحانه', spoken: 'sobhāneh', phon: 'sob-ha-nè', it: 'colazione' },
      { fa: 'حرف', spoken: 'harf', phon: 'hàrf', it: 'parola' }
    ]
  },
  'ق': {
    note: 'La "Gh/Q" profonda (ghāf): suono uvulare dolce tipico del Farsi.',
    examples: [
      { fa: 'قهوه', spoken: 'ghahveh', phon: 'gha-hvè', it: 'caffè' },
      { fa: 'قربونت برم', spoken: 'ghorbūnet beram', phon: 'ghor-bu-nèt be-ràm', it: 'tesoro / grazie di cuore' }
    ]
  },
  'غ': {
    note: 'La "Gh" morbida (gheyn): in persiano parlato di Teheran suona quasi identica a ق.',
    examples: [
      { fa: 'غذا', spoken: 'ghazā', phon: 'gha-zà', it: 'cibo' }
    ]
  },
  'پ': {
    note: 'Lettera ESCLUSIVAMENTE persiana (non esiste in arabo!): 3 punti sotto la ب per il suono "P".',
    examples: [
      { fa: 'نون و پنیر', spoken: 'nūn o panīr', phon: 'nùn o pa-nìr', it: 'pane e formaggio' },
      { fa: 'پررنگ', spoken: 'por-rang', phon: 'pòr-ràng', it: 'forte / carico (tè)' }
    ]
  },
  'چ': {
    note: 'Lettera ESCLUSIVAMENTE persiana (non esiste in arabo!): 3 punti per il suono "C" dolce di "ciao".',
    examples: [
      { fa: 'چای و مربا', spoken: 'chāy o morabbā', phon: 'ciài o mo-rab-bà', it: 'tè e marmellata' },
      { fa: 'چه خبره؟', spoken: 'che khabare?', phon: 'ce kha-ba-rè', it: 'che novità?' }
    ]
  },
  'ژ': {
    note: 'Lettera ESCLUSIVAMENTE persiana: 3 punti sopra la ر per la "J" francese di "jour".',
    examples: [
      { fa: 'پروژه', spoken: 'porozhe', phon: 'po-ro-jè', it: 'progetto' }
    ]
  },
  'گ': {
    note: 'Lettera ESCLUSIVAMENTE persiana: come ک con un tratto in più per la "G" dura di "gatto".',
    examples: [
      { fa: 'گرسنمه', spoken: 'gorosname', phon: 'go-ros-na-mè', it: 'ho fame' },
      { fa: 'دمت گرم', spoken: 'damet garm', phon: 'da-mèt gàrm', it: 'grande! / grazie mille' }
    ]
  }
};

SUPPLEMENTAL_LEXICON = buildSupplementalLexicon();

function norm(s) {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[āàá]/g, 'a')
    .replace(/[īìí]/g, 'i')
    .replace(/[ūùú]/g, 'u')
    .replace(/[’'`]/g, "'")
    .replace(/[.,!?;:؟،]/g, '')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function dedupeLexicon(entries) {
  const result = [];
  const index = new Map();
  (Array.isArray(entries) ? entries : []).forEach((entry) => {
    if (!entry || typeof entry !== 'object') return;
    const faKey = norm(entry.fa || '');
    const spokenKey = norm(entry.spoken || entry.std || '');
    const key = faKey ? 'fa:' + faKey : (spokenKey ? 'sp:' + spokenKey : '');
    if (!key) return;
    if (!index.has(key)) {
      const clean = { ...entry, mastery: Number.isFinite(Number(entry.mastery)) ? Number(entry.mastery) : 0 };
      index.set(key, result.length);
      result.push(clean);
      return;
    }
    const at = index.get(key);
    const previous = result[at];
    const merged = { ...previous };
    ['spoken', 'phon', 'std', 'fa', 'it', 'lit', 'ctx', 'lvl'].forEach((field) => {
      if ((!merged[field] || String(merged[field]).trim() === '') && entry[field]) merged[field] = entry[field];
    });
    merged.mastery = Math.max(Number(previous.mastery) || 0, Number(entry.mastery) || 0);
    result[at] = merged;
  });
  return result;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const ids = new Set((p.lexicon || []).map((x) => x.id));
      return {
        apiKey: p.apiKey || '',
        currentLevel: p.currentLevel || 1,
        dismissedUpgradeFor: p.dismissedUpgradeFor || 0,
        guidedStep: Number.isInteger(p.guidedStep) ? Math.min(4, Math.max(0, p.guidedStep)) : 0,
        readingCompleted: Array.isArray(p.readingCompleted) ? p.readingCompleted : [],
        easyPersian: p.easyPersian !== false,
        preferLocalTts: p.preferLocalTts !== false,
        lexicon: dedupeLexicon([...(p.lexicon || []), ...INITIAL_LEXICON.filter((x) => !ids.has(x.id)), ...SUPPLEMENTAL_LEXICON]),
        history: Array.isArray(p.history) ? p.history : [],
        errors: Array.isArray(p.errors) ? p.errors : [],
        quizStats: p.quizStats || { attempts: 0, correct: 0 },
        lettersStudied: Array.isArray(p.lettersStudied) ? p.lettersStudied : ['ا', 'ب', 'س', 'م']
      };
    }
  } catch (e) {}
  return {
    apiKey: '',
    currentLevel: 1,
    dismissedUpgradeFor: 0,
    guidedStep: 0,
    readingCompleted: [],
    easyPersian: true,
    preferLocalTts: true,
    lexicon: dedupeLexicon([...JSON.parse(JSON.stringify(INITIAL_LEXICON)), ...SUPPLEMENTAL_LEXICON]),
    history: [],
    errors: [],
    quizStats: { attempts: 0, correct: 0 },
    lettersStudied: ['ا', 'ب', 'س', 'م']
  };
}

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) {
    return {
      fa: 'صبح بخیر، خوش اومدی — آماده‌ای یکم تمرین کنیم؟',
      phon: 'sobh be-khèyr · khòsh u-ma-dì · a-ma-de-ì ye kàm tam-rìn ko-nìm?',
      it: 'Buongiorno, ben trovato — pratichiamo un po’?'
    };
  }
  if (h >= 12 && h < 18) {
    return {
      fa: 'عصر بخیر، خوش اومدی — آماده‌ای یکم تمرین کنیم؟',
      phon: 'asr be-khèyr · khòsh u-ma-dì · a-ma-de-ì ye kàm tam-rìn ko-nìm?',
      it: 'Buon pomeriggio, ben trovato — pratichiamo un po’?'
    };
  }
  return {
    fa: 'شب بخیر، خوش اومدی — آماده‌ای یکم تمرین کنیم؟',
    phon: 'sciàb be-khèyr · khòsh u-ma-dì · a-ma-de-ì ye kàm tam-rìn ko-nìm?',
    it: 'Buonasera, ben trovato — pratichiamo un po’?'
  };
}

function DiagnosticBlock({ userRaw, targetTokens, explain, isOk }) {
  if (isOk) {
    return (
      <div className="diag ok">
        <div className="diag-head"><Check size={14} /> Ālī · Corretto</div>
        <p className="diag-body">{explain}</p>
      </div>
    );
  }
  const uW = norm(userRaw).split(' ').filter(Boolean);
  const tW = targetTokens.flatMap((t) => norm(t).split(' '));
  const missing = tW.filter((tw) => !uW.includes(tw));
  const lt = tW[tW.length - 1] || '';
  const lu = uW[uW.length - 1] || '';

  const notes = [];
  if (uW.length >= 2 && uW.includes(lt) && lu !== lt) {
    notes.push(`Ordine SOV: il verbo "${lt}" chiude sempre la frase in Farsi.`);
  }
  if (lt.startsWith('nemi') && lu.startsWith('na')) {
    notes.push(`Negazione presente: davanti a "mi-" si usa "ne-" (${lt}), non "na-".`);
  }
  if (lt.startsWith('na') && !lt.startsWith('nemi') && lu.startsWith('nemi')) {
    notes.push(`Negazione passato: togli "mi-" e usa "na-" sulla radice passata (${lt}).`);
  }
  notes.push(`Forma corretta: ${targetTokens.join(' ')} — ${explain}`);

  return (
    <div className="diag err">
      <div className="diag-head"><X size={14} /> Dove e come correggere</div>
      <div className="diff-row">
        {uW.map((w, i) => (
          <span key={i} className={`d-tok ${tW.includes(w) ? 'match' : 'wrong'}`}>{w}</span>
        ))}
        {missing.length > 0 && <span className="d-arrow">→ manca:</span>}
        {missing.map((m, i) => (
          <span key={'m' + i} className="d-tok miss">{m}</span>
        ))}
      </div>
      <ul className="diag-list">
        {notes.map((n, i) => <li key={i}>{n}</li>)}
      </ul>
    </div>
  );
}

function CompassIconFallback() { return <span aria-hidden="true" className="home-compass">✳</span>; }

function GuidedNextStep({ number, title, description, button, onClick }) {
  return (
    <div className="guided-next action-stage">
      <MuqarnasStagePattern />
      <div className="guided-next-copy">
        <span className="kicker">PROSSIMO PASSO · 0{number}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        <button type="button" className="btn-plum guided-next-button" onClick={onClick}>{button} <ArrowRight size={15} /></button>
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState(loadState);
  const [tab, setTab] = useState('home');
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [dialogueShowTranslation, setDialogueShowTranslation] = useState(true);
  const [globalCtx, setGlobalCtx] = useState('all');
  const guidedStep = Math.min(4, Math.max(0, Number(state.guidedStep) || 0));
  const guidedStepInfo = GUIDED_STEPS[guidedStep];
  const duePracticeItems = state.lexicon.filter((x) => x.nextPracticeAt && new Date(x.nextPracticeAt).getTime() <= Date.now()).length;
  const adaptiveFocus = state.errors.length > 0
    ? { title: 'Rinforziamo la costruzione delle frasi', text: 'Riparti dagli errori recenti: un piccolo esercizio mirato aiuta a trasformarli in automatismi.', tab: 'builder' }
    : duePracticeItems > 0
      ? { title: 'Riattiviamo il lessico già incontrato', text: 'Alcune espressioni sono pronte per essere richiamate in un nuovo contesto.', tab: 'lexicon' }
      : state.quizStats.attempts > 0 && (state.quizStats.correct / state.quizStats.attempts) < 0.72
        ? { title: 'Costruiamo un po’ di sicurezza', text: 'Una breve sessione di frasi guidate può consolidare la struttura SOV.', tab: 'builder' }
        : { title: 'Continua dal prossimo passo', text: 'Alterniamo riconoscimento, ascolto e produzione: ogni attività riattiva ciò che hai già incontrato.', tab: guidedStepInfo.tab };
  const coachCopy = {
    home: ['Il percorso non è una lista di capitoli da spuntare: ogni tappa prepara la successiva e riporta in gioco ciò che hai già imparato.', 'Curiosità: nel persiano parlato le vocali brevi spesso non si scrivono. Per questo imparare a riconoscere le parole nel contesto è importante quanto conoscere le lettere.'],
    alphabet: ['Stai allenando il riconoscimento immediato tra forma scritta e suono. La tappa successiva è il Lessico: le parole diventano materiale da usare, non un elenco da memorizzare.', 'Curiosità: molte parole si riconoscono più facilmente quando le incontri dentro una frase o una situazione.'],
    writing: ['Qui osservi come le lettere cambiano forma e si legano tra loro. È un laboratorio grafico complementare alla Lettura, non un passaggio da superare in fretta.', 'Curiosità: alcune lettere persiane non si collegano alla lettera successiva: il loro comportamento cambia la forma della parola.'],
    lexicon: ['Il Lessico personale raccoglie parole e frasi nate sia dal percorso sia dalle tue aggiunte. Le espressioni tornano negli esercizi e nei dialoghi, così il richiamo è distribuito.', 'Curiosità: nel parlato di Teheran una stessa intenzione può essere espressa in modo più breve e informale rispetto al persiano scritto.'],
    builder: ['Componi la frase per blocchi: il persiano segue normalmente l’ordine soggetto–oggetto–verbo. Cambiare contesto e verbo ti fa vedere come la struttura resta riconoscibile.', 'Curiosità: il verbo tende a stare alla fine della frase: è una delle chiavi per capire il ritmo del persiano.'],
    dialogues: ['In questa fase i Dialoghi funzionano come ascolto guidato: prima riconosci la domanda, poi confronti una risposta naturale e infine provi a imitarla.', 'Curiosità: le forme colloquiali di Teheran spesso accorciano o fondono suoni che nella scrittura standard restano distinti.'],
    practice: ['Qui metti insieme ascolto, lessico e grammatica in una conversazione libera. Puoi tornare alle tappe precedenti in qualsiasi momento.', 'Curiosità: una conversazione efficace non richiede frasi perfette: conta riuscire a farsi capire e correggersi strada facendo.'],
    diary: ['Questa dashboard mostra come si sta costruendo la tua competenza. Il richiamo delle conoscenze è distribuito nelle attività: non serve una sezione separata di ripasso.', 'Il percorso è adattivo: errori, esercizi e parole incontrate aiutano a scegliere il prossimo allenamento.']
  }[tab] || ['Ogni attività contribuisce alla tua competenza complessiva.', 'Torna alle tappe precedenti quando vuoi: imparare una lingua è un processo cumulativo.'];
  const dailyLetter = useMemo(() => {
    const letters = ALPHABET_FAMILIES.flatMap((family) => family.letters.map((letter) => ({ letter, familyName: family.name })));
    return letters[Math.floor(Date.now() / 86400000) % letters.length];
  }, []);
  const openGuidedStep = (step = guidedStep) => {
    const next = GUIDED_STEPS[Math.min(4, Math.max(0, step))];
    setState((prev) => ({ ...prev, guidedStep: next.index }));
    if (next.tab === 'alphabet') setDrillFeedback(null);
    if (next.tab === 'dialogues') setDialogueIdx(0);
    setTab(next.tab);
  };

  // Native iOS Bottom Sheets & Modals
  const [ctxSheetOpen, setCtxSheetOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [toast, setToast] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [audioFallback, setAudioFallback] = useState(null);
  const [keyDraft, setKeyDraft] = useState('');
  const [recordingTarget, setRecordingTarget] = useState(null);
  const recRef = useRef(null);

  // Quick Capture ("+ Cattura da Ati") form
  const [capSpoken, setCapSpoken] = useState('');
  const [capIt, setCapIt] = useState('');
  const [capFa, setCapFa] = useState('');
  const [capNote, setCapNote] = useState('');
  const [capCtx, setCapCtx] = useState('slang');

  // Practice & SOV sub-views
  const [sovView, setSovView] = useState('builder');
  const [liveMsgs, setLiveMsgs] = useState(() => [{ who: 'ai', ...OFFLINE_DIALOGUES.all[0] }]);
  const [offlineStep, setOfflineStep] = useState(0);
  const [liveInput, setLiveInput] = useState('');
  const [sending, setSending] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const isLiveDark = tab === 'practice';
  const liveMsgsRef = useRef(liveMsgs);
  useEffect(() => { liveMsgsRef.current = liveMsgs; }, [liveMsgs]);

  // Quiz
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSel, setQuizSel] = useState([]);
  const [quizInput, setQuizInput] = useState('');
  const [quizResult, setQuizResult] = useState(null);
  const [quizHintOpen, setQuizHintOpen] = useState(false);

  // Alphabet
  const [drillIdx, setDrillIdx] = useState(0);
  const [showParts, setShowParts] = useState(false);
  const [showDrillIt, setShowDrillIt] = useState(true);
  const [drillFeedback, setDrillFeedback] = useState(null);
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [popoverAnchor, setPopoverAnchor] = useState(null);
  const [playingWordFa, setPlayingWordFa] = useState('');

  // SOV
  const [reg, setReg] = useState('spoken');
  const [subjId, setSubjId] = useState('man');
  const [tense, setTense] = useState('present');
  const [pol, setPol] = useState('aff');
  const [timeId, setTimeId] = useState('none');
  const [verbId, setVerbId] = useState('neveshtan');
  const [objId, setObjId] = useState('ketab');

  // Lexicon & Smart AI Voice Dictionary ("Come si dice...?")
  const [lexQuery, setLexQuery] = useState('');
  const [lexMasteryFilter, setLexMasteryFilter] = useState('all');
  const [lexContextFilter, setLexContextFilter] = useState('all');
  const [builderContextFilter, setBuilderContextFilter] = useState('all');
  const [dialogueReplyOpen, setDialogueReplyOpen] = useState(false);
  const [dialogueFeedback, setDialogueFeedback] = useState(null);
  const [dialogueSending, setDialogueSending] = useState(false);
  const [lexSort, setLexSort] = useState('spoken');
  const [highlightedLexId, setHighlightedLexId] = useState(null);
  const [propOffset, setPropOffset] = useState(0);
  const [dictQuery, setDictQuery] = useState('');
  const [dictLoading, setDictLoading] = useState(false);
  const [dictResult, setDictResult] = useState(null);
  const [showSplash, setShowSplash] = useState(() => {
    try { return !sessionStorage.getItem('zaban_splash_seen'); } catch (e) { return false; }
  });

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }, [state]);

  useEffect(() => {
    document.body.classList.toggle('live-dark', isLiveDark);
    return () => document.body.classList.remove('live-dark');
  }, [isLiveDark]);

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(notify._t);
    notify._t = setTimeout(() => setToast(''), 2800);
  };

  const handleGlobalCtxChange = (ctx) => {
    setGlobalCtx(ctx);
    setOfflineStep(0);
    const deck = OFFLINE_DIALOGUES[ctx] || OFFLINE_DIALOGUES.all;
    setLiveMsgs([{ who: 'ai', ...deck[0] }]);
    const drillPool = ctx === 'all' ? READING_DRILLS : READING_DRILLS.filter((d) => d.ctx === ctx);
    setDrillIdx(0);
    setDrillFeedback(null);
    setShowParts(false);
  };

  const activeLevelObj = LEVELS.find((l) => l.num === state.currentLevel) || LEVELS[0];
  const activeCtxObj = CONTEXTS.find((c) => c.id === globalCtx) || CONTEXTS[0];
  const masteredCount = state.lexicon.filter((x) => x.mastery === 2).length;

  const readiness = useMemo(() => {
    if (state.currentLevel === 1) {
      const pct = Math.min(100, Math.round(((masteredCount / 10) * 50) + ((state.quizStats.correct / 4) * 50)));
      return { pct, ready: pct >= 100, next: 2 };
    }
    if (state.currentLevel === 2) {
      const pct = Math.min(100, Math.round(((masteredCount / 22) * 50) + ((state.quizStats.correct / 10) * 50)));
      return { pct, ready: pct >= 100, next: 3 };
    }
    return { pct: 100, ready: false, next: null };
  }, [state.currentLevel, masteredCount, state.quizStats.correct]);

  const showUpgradePrompt = readiness.ready && readiness.next && state.dismissedUpgradeFor < readiness.next;

  const setLevel = (num) => {
    setState((p) => ({ ...p, currentLevel: num, dismissedUpgradeFor: num }));
    const lv = LEVELS.find((x) => x.num === num);
    notify(`Livello 0${num} · ${lv.name}`);
  };

  const logEvent = (type, farsi, italian, ok = null, expected = null) => {
    setState((prev) => {
      const nextHist = [{ ts: new Date().toISOString(), type, farsi, italian, ok }, ...prev.history].slice(0, 180);
      let nextErrs = prev.errors;
      if (ok === false && expected && !prev.errors.some((e) => e.italian === italian)) {
        nextErrs = [{ italian, expected, lastAttempt: farsi }, ...prev.errors];
      }
      return { ...prev, history: nextHist, errors: nextErrs };
    });
  };

  const popoverRef = useRef(null);
  const [cachedAudioCount, setCachedAudioCount] = useState(0);

  useEffect(() => {
    getCachedAudioCount().then(setCachedAudioCount).catch(() => {});
  }, [settingsOpen]);

  const handleAudio = async (faText, isAutoPlay = false) => {
    setAudioFallback(null);
    if (!isAutoPlay) setErrorBanner('');
    const res = await playPersianAudio(
      faText,
      state.apiKey,
      (s) => notify(s),
      (e) => setErrorBanner(e),
      (playing) => setIsSpeaking(playing),
      isAutoPlay,
      state.preferLocalTts !== false
    );
    if (res.mode === 'gemini-tts') {
      getCachedAudioCount().then(setCachedAudioCount).catch(() => {});
    }
    if (!res.ok && res.fallbackUrl) setAudioFallback({ text: faText, url: res.fallbackUrl, mode: res.mode });
  };

  useEffect(() => {
    if (tab !== 'alphabet' && tab !== 'writing') {
      setSelectedLetter(null);
      setPopoverAnchor(null);
    }
  }, [tab]);

  useEffect(() => {
    if (!selectedLetter) return;
    const onPointerDown = (e) => {
      if (e.target.closest('.letter-popover') || e.target.closest('.l-tile')) return;
      setSelectedLetter(null);
      setPopoverAnchor(null);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedLetter(null);
        setPopoverAnchor(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedLetter]);

  useEffect(() => {
    if (tab !== 'lexicon' || !highlightedLexId) return;
    const scrollTimer = setTimeout(() => {
      const el = document.getElementById(`lex-item-${highlightedLexId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 90);
    const clearTimer = setTimeout(() => setHighlightedLexId(null), 3200);
    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
  }, [tab, highlightedLexId]);

  const openLetterPopover = (lt, familyName, btnEl) => {
    if (selectedLetter && selectedLetter.ch === lt.ch) {
      setSelectedLetter(null);
      setPopoverAnchor(null);
      return;
    }
    const blockEl = btnEl?.closest('.family-block');
    let top = 110;
    let caretLeft = 36;
    if (btnEl && blockEl) {
      const btnRect = btnEl.getBoundingClientRect();
      const blockRect = blockEl.getBoundingClientRect();
      top = Math.round(btnRect.bottom - blockRect.top + 11);
      const rawCenter = (btnRect.left - blockRect.left) + (btnRect.width / 2);
      caretLeft = Math.round(Math.max(22, Math.min(blockRect.width - 22, rawCenter)));
    }
    setSelectedLetter(lt);
    setPopoverAnchor({ familyName, top, caretLeft });
    if (!state.lettersStudied.includes(lt.ch)) {
      setState((prev) => ({ ...prev, lettersStudied: [...prev.lettersStudied, lt.ch] }));
    }
    requestAnimationFrame(() => {
      setTimeout(() => {
        popoverRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    });
  };

  const findLexiconMatch = (word) => {
    if (!word) return null;
    if (word.id) {
      const byId = state.lexicon.find((w) => w.id === word.id);
      if (byId) return byId;
    }
    const targetFa = (word.fa || '').trim();
    if (targetFa) {
      const exact = state.lexicon.find((w) => (w.fa || '').trim() === targetFa);
      if (exact) return exact;
      if (targetFa.length >= 2) {
        const sub = state.lexicon.find((w) => (w.fa || '').includes(targetFa));
        if (sub) return sub;
      }
    }
    const targetSpoken = norm(word.spoken || word.trans || '');
    if (targetSpoken) {
      const bySpoken = state.lexicon.find((w) => norm(w.spoken) === targetSpoken || norm(w.spoken).includes(targetSpoken));
      if (bySpoken) return bySpoken;
    }
    return null;
  };

  const renderHighlightedFa = (faText, targetCh) => {
    if (!faText || !targetCh) return faText;
    const parts = String(faText).split(targetCh);
    if (parts.length <= 1) return faText;
    return parts.map((part, idx) => (
      <React.Fragment key={idx}>
        {part}
        {idx < parts.length - 1 && <span className="fa-char-hit">{targetCh}</span>}
      </React.Fragment>
    ));
  };

  const playExampleWord = async (faText) => {
    if (!faText) return;
    if (state.preferLocalTts === false) unlockAudioForIOS();
    setPlayingWordFa(faText);
    try {
      await handleAudio(faText);
    } finally {
      setPlayingWordFa((curr) => (curr === faText ? '' : curr));
    }
  };

  const jumpToLexiconWord = (word) => {
    if (!word) return;
    if (state.preferLocalTts === false) unlockAudioForIOS();
    const match = findLexiconMatch(word);
    setSelectedLetter(null);
    setPopoverAnchor(null);
    setTab('lexicon');
    if (match) {
      setGlobalCtx('all');
      setLexMasteryFilter('all');
      setLexQuery('');
      setHighlightedLexId(match.id);
      handleAudio(match.fa);
    } else {
      setGlobalCtx('all');
      setLexMasteryFilter('all');
      setLexQuery('');
      setDictQuery(`${word.spoken || ''} (${word.fa || ''})`.trim());
      notify(`Ascolto "${word.spoken || word.fa}" — puoi salvarla dal Dizionario AI`);
      if (word.fa) handleAudio(word.fa);
    }
  };

  const buildTeheranSysPrompt = () => {
    const customWords = state.lexicon.filter((x) => x.id.startsWith('ati_')).slice(0, 6).map((x) => x.spoken).join(', ');
    return `Sei un tutor madrelingua iraniano di Teheran. Usa ESCLUSIVAMENTE persiano parlato quotidiano di Teheran (گفتاری تهرانی: es. خونه, نون, می‌رم, می‌خوام, برات, آره, باشه, می‌گم — MAI persiano formale/libresco). Lo studente è italiano: può scriverti o parlarti in Farsi, in ITALIANO, o mescolando le due lingue! Se usa l'italiano, capiscilo, porta avanti il dialogo rispondendo in Farsi parlato di Teheran e nel campo "corr" insegnagli brevemente come dirlo in Farsi di Teheran (con pronuncia sillabata). Contesto: ${globalCtx}. Livello: ${activeLevelObj.num} (${activeLevelObj.name}). ${customWords ? `Parole recenti dello studente: ${customWords}.` : ''}`;
  };

  const finishMediaRecording = async (setter, autoSendLive) => {
    if (recRef.current !== 'media') return;
    try {
      setRecordingTarget(null);
      setVoiceLevel(0);
      recRef.current = null;
      setErrorBanner('');
      const { base64, mimeType } = await stopMicRecording();
      if (!base64) { setErrorBanner('Audio vuoto — parla vicino al microfono.'); return; }

      // SINGLE-SHOT AUDIO-DIRECT TURN on Live tab
      if (autoSendLive && state.apiKey) {
        setSending(true);
        try {
          const sys = buildTeheranSysPrompt();
          const conv = liveMsgsRef.current.slice(-8).map((m) => (m.who === 'user' ? `Utente: ${m.text}` : `Tutor: ${m.trans}`)).join('\n');
          const parsed = await audioTurnWithGemini(base64, mimeType, sys, conv, state.apiKey);
          const userTxt = (parsed.user_trans || '(voce in Farsi)').trim();
          setLiveMsgs((prev) => [...prev, { who: 'user', text: userTxt }, { who: 'ai', ...parsed }]);
          logEvent('Live AI · Voce', userTxt, parsed.it || 'Dialogo Live', !parsed.corr);
          if (autoSpeak && parsed.fa) {
            handleAudio(parsed.fa, true);
          }
        } catch (err) {
          setErrorBanner('Live AI: ' + (err?.message || 'errore audio'));
        } finally {
          setSending(false);
        }
        return;
      }

      notify('Ascolto e trascrivo...');
      const parsed = await transcribeWithGemini(base64, mimeType, state.apiKey);
      const text = (parsed.trans || parsed.fa || '').trim();
      if (!text) {
        setErrorBanner('Non ho capito l’audio — riprova parlando chiaramente.');
        return;
      }
      if (autoSendLive) {
        sendLive(text);
      } else {
        setter(text);
        notify('Voce trascritta!');
      }
    } catch (err) {
      setVoiceLevel(0);
      setErrorBanner('Voce: ' + (err?.message || 'errore trascrizione'));
    }
  };

  const toggleMic = async (target, setter, autoSendLive = false) => {
    unlockAudioForIOS();
    if (recordingTarget === target) {
      if (recRef.current === 'media') {
        await finishMediaRecording(setter, autoSendLive);
        return;
      }
      if (recRef.current && typeof recRef.current.stop === 'function') {
        recRef.current.stop();
        return;
      }
    }

    if (state.apiKey && navigator.mediaDevices && typeof MediaRecorder !== 'undefined') {
      try {
        recRef.current = 'media';
        setRecordingTarget(target);
        await startMicRecording(
          () => finishMediaRecording(setter, autoSendLive),
          (lvl) => setVoiceLevel(lvl)
        );
        return;
      } catch (err) {
        recRef.current = null;
        setRecordingTarget(null);
        setVoiceLevel(0);
        setErrorBanner('Microfono non consentito: abilitalo in Impostazioni Safari → Microfono.');
        return;
      }
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      notify('Inserisci la Gemini API Key (⚙) per la modalità voce, oppure usa 🎙 sulla tastiera iOS.');
      return;
    }
    const rec = new SR();
    rec.lang = 'fa-IR';
    rec.interimResults = true;
    recRef.current = rec;
    setRecordingTarget(target);
    rec.onresult = (ev) => {
      let txt = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
      setter(txt.trim());
    };
    rec.onerror = () => notify('Collega la Gemini API Key in ⚙ per il microfono nativo iPhone.');
    rec.onend = () => { recRef.current = null; setRecordingTarget(null); };
    try { rec.start(); } catch (e) { recRef.current = null; setRecordingTarget(null); }
  };

  const finishDialogueRecording = async () => {
    if (recRef.current !== 'media') return;
    try {
      setRecordingTarget(null); setVoiceLevel(0); recRef.current = null; setDialogueSending(true); setDialogueFeedback(null);
      const { base64, mimeType } = await stopMicRecording();
      if (!base64) { setErrorBanner('Non ho ricevuto audio. Riprova parlando vicino al microfono.'); return; }
      const sys = 'Sei un insegnante madrelingua di persiano colloquiale di Teheran. Lo studente italiano sta imitando una frase modello del dialogo. Valuta con gentilezza la comprensibilità, pronuncia e intonazione. Trascrivi ciò che hai sentito in user_trans; in corr indica una correzione concreta o lascia vuoto se va bene. Restituisci JSON con user_trans, fa, trans, phon, it, corr.';
      const activeDialogueDeck = OFFLINE_DIALOGUES[globalCtx] || OFFLINE_DIALOGUES.all;
      const target = activeDialogueDeck[dialogueIdx % activeDialogueDeck.length];
      const parsed = await audioTurnWithGemini(base64, mimeType, sys, 'Domanda: ' + target.fa + '\nRisposta attesa: ' + (target.modelFa || target.model), state.apiKey);
      setDialogueFeedback(parsed);
      logEvent('Dialoghi · Pronuncia', parsed.user_trans || '', parsed.corr || parsed.it || '', !parsed.corr);
    } catch (err) {
      setErrorBanner('Non sono riuscito a valutare la registrazione: ' + (err?.message || 'errore audio'));
    } finally { setDialogueSending(false); }
  };

  const toggleDialogueMic = async () => {
    unlockAudioForIOS();
    if (!state.apiKey) { notify('Per valutare la tua pronuncia, configura Gemini nelle Impostazioni.'); setKeyDraft(state.apiKey); setSettingsOpen(true); return; }
    if (recordingTarget === 'dialogue') { await finishDialogueRecording(); return; }
    try {
      stopActiveAudio(); recRef.current = 'media'; setRecordingTarget('dialogue'); setDialogueFeedback(null);
      await startMicRecording(() => finishDialogueRecording(), (lvl) => setVoiceLevel(lvl));
    } catch (err) {
      recRef.current = null; setRecordingTarget(null); setVoiceLevel(0);
      setErrorBanner('Microfono non consentito: abilitalo nelle impostazioni di Safari.');
    }
  };

  // Barge-in + Hold/Tap Live Voice controls (unlocks iOS audio synchronously on press!)
  const startLiveVoice = async () => {
    unlockAudioForIOS();
    stopActiveAudio();
    setIsSpeaking(false);
    if (recordingTarget === 'live') return;
    await toggleMic('live', setLiveInput, true);
  };

  const stopLiveVoice = async () => {
    if (recordingTarget !== 'live') return;
    if (recRef.current === 'media') {
      await finishMediaRecording(setLiveInput, true);
    } else if (recRef.current && typeof recRef.current.stop === 'function') {
      recRef.current.stop();
    }
  };

  // Algorithmic local-first dictionary search across Lexicon, Drills, Verbs, Time & Alphabet (0 API calls!)
  const localDictionarySearch = (query) => {
    const qNorm = norm(query);
    const qRaw = (query || '').trim();
    if (!qNorm && !qRaw) return [];
    const tokens = qNorm.split(' ').filter((t) => t.length >= 2);
    const pool = [];
    const seen = new Set();
    const pushItem = (item) => {
      const k = `${(item.fa || '').trim()}|${norm(item.spoken || '')}`;
      if (!item.fa || seen.has(k)) return;
      seen.add(k);
      pool.push(item);
    };

    state.lexicon.forEach((w) => pushItem({ spoken: w.spoken, fa: w.fa, phon: w.phon || '', it: w.it, lit: w.lit || '', ctx: w.ctx || 'slang', inLexicon: true }));
    READING_DRILLS.forEach((d) => pushItem({ spoken: d.trans, fa: d.fa, phon: d.phon || '', it: d.it, lit: d.parts || '', ctx: d.ctx || 'slang' }));
    VERBS.forEach((v) => {
      pushItem({ spoken: v.inf, fa: v.faPast, phon: '', it: v.meaning, lit: `verbo · radice pres. ${v.presSpoken}- / pass. ${v.past}`, ctx: (v.ctx && v.ctx[0]) || 'verbi' });
      (v.objects || []).forEach((o) => pushItem({ spoken: o.spoken, fa: o.fa, phon: '', it: o.it, lit: `usato con ${v.inf}`, ctx: (v.ctx && v.ctx[0]) || 'verbi' }));
    });
    TIME_MARKERS.filter((t) => t.fa).forEach((t) => pushItem({ spoken: t.spoken, fa: t.fa, phon: '', it: t.it, lit: 'marcatore temporale', ctx: 'lavoro' }));
    ALPHABET_FAMILIES.forEach((f) => f.letters.forEach((lt) => {
      pushItem({ spoken: lt.exTrans, fa: lt.exFa, phon: '', it: lt.exIt, lit: `esempio lettera ${lt.name} (${lt.ch})`, ctx: 'slang' });
    }));
    Object.values(LETTER_CONTEXT_NOTES).forEach((info) => {
      (info.examples || []).forEach((ex) => pushItem({ spoken: ex.spoken, fa: ex.fa, phon: ex.phon || '', it: ex.it, lit: 'esempio alfabeto', ctx: 'slang' }));
    });

    const scored = pool.map((item) => {
      const hay = norm(`${item.it} ${item.spoken} ${item.phon} ${item.lit}`);
      const itN = norm(item.it);
      const spN = norm(item.spoken);
      let score = 0;
      if (qRaw && item.fa.includes(qRaw)) score += 10;
      if (qNorm && (itN === qNorm || spN === qNorm)) score += 12;
      else if (qNorm && (itN.startsWith(qNorm) || spN.startsWith(qNorm))) score += 8;
      else if (qNorm && hay.includes(qNorm)) score += 5;
      if (tokens.length > 0) {
        let hits = 0;
        for (const t of tokens) {
          if (hay.includes(t)) hits += 1;
        }
        if (hits > 0) score += hits * 2.5;
      }
      return { item, score };
    }).filter((x) => x.score > 0);

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 4).map((x) => x.item);
  };

  // Smart Local-First + AI Dictionary ("Come si dice...?" via text OR voice!)
  const runDictLookup = async (overrideText, forceOnline = false) => {
    unlockAudioForIOS();
    if (recordingTarget === 'dict') {
      await finishDictVoice();
      return;
    }
    const q = (typeof overrideText === 'string' ? overrideText : dictQuery).trim();
    if (!q) {
      notify('Scrivi una parola oppure tocca 🎙 e dilla a voce!');
      return;
    }
    if (!forceOnline) {
      const localHits = localDictionarySearch(q);
      if (localHits.length > 0) {
        setErrorBanner('');
        setDictResult({ heard: q, candidates: localHits, source: 'local' });
        return;
      }
    }
    if (!state.apiKey) {
      notify('Nessun risultato nel corpus locale · inserisci la Gemini API Key (⚙) per cercare online.');
      setSettingsOpen(true);
      return;
    }
    setDictLoading(true);
    setErrorBanner('');
    try {
      const res = await lookupWordWithGemini({ queryText: q, apiKey: state.apiKey });
      setDictResult({ ...res, source: 'ai' });
    } catch (e) {
      setErrorBanner('Dizionario AI: ' + (e?.message || 'errore ricerca'));
    } finally {
      setDictLoading(false);
    }
  };

  const finishDictVoice = async () => {
    if (recRef.current !== 'media') return;
    try {
      setRecordingTarget(null);
      setVoiceLevel(0);
      recRef.current = null;
      setDictLoading(true);
      setErrorBanner('');
      const { base64, mimeType } = await stopMicRecording();
      if (!base64) { setErrorBanner('Audio vuoto — riprova vicino al microfono.'); return; }
      const res = await lookupWordWithGemini({ base64, mimeType, apiKey: state.apiKey });
      setDictResult(res);
      if (res?.heard) setDictQuery(res.heard);
    } catch (e) {
      setErrorBanner('Ricerca vocale: ' + (e?.message || 'errore'));
    } finally {
      setDictLoading(false);
    }
  };

  const toggleDictVoice = async () => {
    unlockAudioForIOS();
    if (!state.apiKey) {
      notify('Inserisci la Gemini API Key (⚙) per cercare a voce.');
      setSettingsOpen(true);
      return;
    }
    if (recordingTarget === 'dict') {
      await finishDictVoice();
      return;
    }
    try {
      stopActiveAudio();
      recRef.current = 'media';
      setRecordingTarget('dict');
      await startMicRecording(() => finishDictVoice(), (lvl) => setVoiceLevel(lvl));
    } catch (e) {
      recRef.current = null;
      setRecordingTarget(null);
      setErrorBanner('Microfono non consentito: abilitalo in Safari → Microfono.');
    }
  };

  const addDictCandidate = (c) => {
    const entry = {
      id: 'ati_' + Date.now() + '_' + Math.floor(Math.random() * 99),
      ctx: ['slang', 'cibo', 'luoghi', 'affetto', 'lavoro', 'verbi'].includes(c.ctx) ? c.ctx : 'slang',
      lvl: state.currentLevel,
      spoken: c.spoken || c.fa,
      phon: c.phon || c.spoken || '',
      std: c.spoken || '',
      fa: c.fa || c.spoken || '',
      it: c.it || '',
      lit: c.lit || 'Trovata con Dizionario AI ZABĀN',
      mastery: 0
    };
    const duplicate = state.lexicon.find((x) => (entry.fa && norm(x.fa) === norm(entry.fa)) || (entry.spoken && norm(x.spoken) === norm(entry.spoken)));
    if (duplicate) {
      notify(`"${duplicate.spoken}" è già presente nel tuo lessico.`);
      setLexQuery(entry.spoken);
      return;
    }
    setState((prev) => ({ ...prev, lexicon: dedupeLexicon([entry, ...prev.lexicon]) }));
    logEvent('Dizionario AI', entry.spoken, entry.it, true);
    notify(`Aggiunta "${entry.spoken}" al tuo lessico!`);
  };

  // Save "+ Cattura da Ati" entry
  const saveQuickCapture = () => {
    if (!capSpoken.trim() || !capIt.trim()) {
      notify('Inserisci almeno la parola parlata e il significato.');
      return;
    }
    const entry = {
      id: 'ati_' + Date.now(),
      ctx: capCtx,
      lvl: state.currentLevel,
      spoken: capSpoken.trim(),
      phon: capSpoken.trim(),
      std: capSpoken.trim(),
      fa: capFa.trim() || capSpoken.trim(),
      it: capIt.trim(),
      lit: capNote.trim() || 'Espressione colloquiale salvata',
      mastery: 0
    };
    const duplicate = state.lexicon.find((x) => (entry.fa && norm(x.fa) === norm(entry.fa)) || (entry.spoken && norm(x.spoken) === norm(entry.spoken)));
    if (duplicate) {
      notify(`"${duplicate.spoken}" è già presente nel tuo lessico.`);
      setLexQuery(entry.spoken);
      return;
    }
    setState((prev) => ({ ...prev, lexicon: dedupeLexicon([entry, ...prev.lexicon]) }));
    logEvent('Nuova parola', entry.spoken, entry.it, true);
    setCapSpoken(''); setCapIt(''); setCapFa(''); setCapNote('');
    setCaptureOpen(false);
    notify(`Salvata "${entry.spoken}" nelle tue parole!`);
  };

  // Live Chat (text fallback or keyboard drawer)
  const sendLive = async (overrideText) => {
    unlockAudioForIOS();
    const rawTxt = typeof overrideText === 'string' ? overrideText : liveInput;
    const txt = rawTxt.trim();
    if (!txt || sending) return;
    setLiveInput('');
    const nextMsgs = [...liveMsgs, { who: 'user', text: txt }];
    setLiveMsgs(nextMsgs);

    if (state.apiKey) {
      setSending(true);
      setErrorBanner('');
      try {
        const sys = `${buildTeheranSysPrompt()} Rispondi SEMPRE in JSON valido: {"fa":"risposta breve e naturale in persiano parlato di Teheran","trans":"traslitterazione fedele tehraniana","phon":"guida fonetica sillabata per italiani","it":"traduzione italiana","corr":"breve correzione in italiano solo se serve (vuoto se perfetta)"}.`;
        const conv = nextMsgs.slice(-10).map((m) => (m.who === 'user' ? `Utente: ${m.text}` : `Tutor: ${m.trans}`)).join('\n');
        const parsed = await chatWithGemini(`${sys}\n\n${conv}\n\nRispondi in JSON:`, state.apiKey);
        setLiveMsgs([...nextMsgs, { who: 'ai', ...parsed }]);
        logEvent('Live AI', txt, parsed.it || 'Dialogo Live', !parsed.corr);
        if (autoSpeak && parsed.fa) {
          handleAudio(parsed.fa, true);
        }
      } catch (e) {
        setErrorBanner('Chat Gemini: ' + (e?.message || 'errore connessione'));
        setLiveMsgs([...nextMsgs, { who: 'ai', trans: 'Errore connessione Gemini', it: e?.message || 'Controlla la API Key nelle impostazioni.' }]);
      } finally {
        setSending(false);
      }
      return;
    }

    const deck = OFFLINE_DIALOGUES[globalCtx] || OFFLINE_DIALOGUES.all;
    const cur = deck[Math.min(offlineStep, deck.length - 1)];
    const ok = cur.kw.some((k) => norm(txt).includes(norm(k)));
    logEvent('Dialogo · ' + globalCtx, txt, cur.it, ok, cur.model);
    const corr = ok ? `✓ Naturale! Modello: "${cur.model}"` : `✕ Prova così (SOV): "${cur.model}"`;
    const nextStep = offlineStep + 1;
    setOfflineStep(nextStep);
    if (nextStep < deck.length) {
      setLiveMsgs([...nextMsgs, { who: 'ai', ...deck[nextStep], corr }]);
    } else {
      setLiveMsgs([
        ...nextMsgs,
        { who: 'ai', fa: 'آفرین! خیلی خوب بود!', trans: 'Āfarīn! Kheylī khūb būd!', phon: 'a-fa-rìn · khei-lì khùb bùd!', it: 'Bravo! Cambia contesto o collega Gemini API per dialoghi liberi.', corr }
      ]);
    }
  };

  // Quiz
  const currentQuiz = QUIZ_BANK[quizIdx];
  const quizPool = useMemo(() => [...currentQuiz.tokens, ...currentQuiz.distractors].sort((a, b) => a.localeCompare(b)), [quizIdx]);

  const checkQuiz = () => {
    const raw = quizInput.trim();
    if (!raw) { notify('Scrivi, componi o detta la risposta.'); return; }
    const n = norm(raw);
    const isFa = /[\u0600-\u06FF]/.test(raw);
    const ok = isFa ? (currentQuiz.acceptFa || []).some((a) => norm(a) === n) : currentQuiz.accept.some((a) => norm(a) === n);
    setState((prev) => ({
      ...prev,
      quizStats: { attempts: prev.quizStats.attempts + 1, correct: prev.quizStats.correct + (ok ? 1 : 0) },
      errors: ok ? prev.errors.filter((e) => e.italian !== currentQuiz.it) : prev.errors
    }));
    logEvent('Quiz SOV', raw, currentQuiz.it, ok, currentQuiz.tokens.join(' '));
    setQuizResult({ raw, ok });
  };

  const nextQuiz = () => {
    setQuizIdx((i) => (i + 1) % QUIZ_BANK.length);
    setQuizSel([]); setQuizInput(''); setQuizResult(null); setQuizHintOpen(false);
  };

  // Alphabet & Reading
  const filteredDrills = useMemo(() => {
    const list = globalCtx === 'all' ? READING_DRILLS : READING_DRILLS.filter((d) => d.ctx === globalCtx);
    return list.length ? list : READING_DRILLS;
  }, [globalCtx]);

  const drillDeck = useMemo(() => {
    const deck = [...filteredDrills];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }, [filteredDrills]);
  const activeDrill = drillDeck[drillIdx % drillDeck.length];
  const drillOptions = useMemo(() => [activeDrill.trans, ...activeDrill.distractors].sort((a, b) => a.localeCompare(b)), [activeDrill]);
  const ctxLetters = useMemo(() => new Set(filteredDrills.map((x) => x.fa).join('').split('')), [filteredDrills]);

  // SOV
  const availVerbs = useMemo(() => {
    const list = builderContextFilter === 'all' ? VERBS : VERBS.filter((v) => v.ctx.includes(builderContextFilter));
    return list.length ? list : VERBS;
  }, [builderContextFilter]);

  const activeVerb = availVerbs.find((v) => v.id === verbId) || availVerbs[0];
  const activeObj = activeVerb.objects.find((o) => o.id === objId) || activeVerb.objects[0];
  const activeSubj = SUBJECTS.find((s) => s.id === subjId) || SUBJECTS[0];
  const activeTime = TIME_MARKERS.find((t) => t.id === timeId) || TIME_MARKERS[0];

  const sovData = useMemo(() => {
    const isSp = reg === 'spoken', isPres = tense === 'present', isNeg = pol === 'neg';
    const useMi = isPres && !activeVerb.noMi;
    const negPart = isNeg ? (useMi ? 'ne' : 'na') : '';
    const miPart = useMi ? 'mi' : '';
    const stem = isPres ? (isSp ? activeVerb.presSpoken : activeVerb.presStd) : activeVerb.past;
    const end = isPres ? (activeSubj.id === 'u' ? (isSp ? activeSubj.endPresSpoken : activeSubj.endPresStd) : activeSubj.endPres) : activeSubj.endPast;
    const objTxt = isSp ? activeObj.spoken : activeObj.std;
    const timeTxt = isSp ? activeTime.spoken : activeTime.std;
    const vWord = (activeVerb.compoundPrefix ? activeVerb.compoundPrefix + (activeVerb.compoundJoin ? '' : ' ') : '') + negPart + miPart + stem + end;
    const fullTrans = [timeTxt, activeSubj.label, objTxt, vWord].filter(Boolean).join(' ');
    const faVerb = (activeVerb.compoundFa ? activeVerb.compoundFa + (activeVerb.compoundJoin ? '' : ' ') : '') + (isNeg ? 'ن' : '') + (useMi ? 'می‌' : '') + (isPres ? activeVerb.faPres : activeVerb.faPast) + (activeSubj.id === 'u' ? (isPres ? activeSubj.endFaPres : activeSubj.endFaPast) : activeSubj.endFa);
    const fullFa = [activeTime.fa, activeSubj.fa, activeObj.fa, faVerb].filter(Boolean).join(' ');
    const itBase = isPres ? activeVerb.itPres[activeSubj.id] : activeVerb.itPast[activeSubj.id];
    const itRaw = `${activeTime.it ? activeTime.it + ', ' : ''}${activeSubj.it.toLowerCase()} ${isNeg ? 'non ' : ''}${itBase} ${activeObj.it}.`;
    const itClean = itRaw.charAt(0).toUpperCase() + itRaw.slice(1);
    const note = activeVerb.noMi && isPres
      ? `Eccezione (${activeVerb.inf}): al presente non usa "mi-"; negazione diretta con "na-".`
      : isPres && isNeg ? `Presente negativo: "ne-" precede sempre "mi-" (ne-mi-${stem}${end}).`
      : !isPres && isNeg ? `Passato negativo: "na-" sulla radice passata (na-${stem}${end}), senza mi-.`
      : isPres ? `Presente: mi- + radice presente (${stem}) + desinenza (-${end}).`
      : `Passato: radice passata (${stem}) + desinenza (${end || 'Ø'}), senza mi-.`;
    return { negPart, miPart, stem, end, objTxt, timeTxt, fullTrans, fullFa, itClean, note };
  }, [reg, tense, pol, activeVerb, activeObj, activeSubj, activeTime]);

  // Lexicon
  const lexContextOptions = useMemo(() => Array.from(new Set(state.lexicon.map((x) => x.ctx).filter(Boolean))).sort(), [state.lexicon]);

  const filteredLex = useMemo(() => {
    const q = norm(lexQuery);
    const list = dedupeLexicon(state.lexicon).filter((x) => {
      if (lexContextFilter !== 'all' && x.ctx !== lexContextFilter) return false;
      if (q && !norm(`${x.spoken} ${x.std} ${x.it} ${x.lit} ${x.fa}`).includes(q)) return false;
      return true;
    });
    const field = lexSort === 'fa' ? 'fa' : 'spoken';
    return list.sort((a, b) => String(a[field] || '').localeCompare(String(b[field] || ''), lexSort === 'fa' ? 'fa' : 'it', { sensitivity: 'base' }));
  }, [state.lexicon, lexContextFilter, lexQuery, lexSort]);

  const lexGroups = useMemo(() => {
    const rows = filteredLex.filter((x) => lexMasteryFilter === 'all' || String(x.mastery) === lexMasteryFilter);
    const grouped = new Map();
    rows.forEach((entry) => {
      const initial = Array.from(norm(entry.spoken || entry.std || '')).slice(0, 1)[0]?.toLocaleUpperCase() || '#';
      if (!grouped.has(initial)) grouped.set(initial, []);
      grouped.get(initial).push(entry);
    });
    return [...grouped.entries()].sort((a, b) => a[0].localeCompare(b[0], lexSort === 'fa' ? 'fa' : 'it', { sensitivity: 'base' }));
  }, [filteredLex, lexMasteryFilter, lexSort]);

  const proposals = useMemo(() => {
    const pool = state.lexicon.filter((x) => Number(x.mastery) < 2 && (!x.lvl || x.lvl <= state.currentLevel + 1) && (globalCtx === 'all' || x.ctx === globalCtx));
    const list = pool.length ? pool : state.lexicon.filter((x) => Number(x.mastery) < 2);
    const shuffled = [...list];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, 3);
  }, [state.lexicon, state.currentLevel, globalCtx, propOffset]);

  const cycleMastery = (id) => {
    setState((prev) => ({
      ...prev,
      lexicon: prev.lexicon.map((x) => {
        if (x.id !== id) return x;
        const mastery = ((Number(x.mastery) || 0) + 1) % 3;
        const intervals = [1, 3, 7];
        const now = Date.now();
        return { ...x, mastery, lastPracticedAt: new Date(now).toISOString(), nextPracticeAt: new Date(now + intervals[mastery] * 86400000).toISOString() };
      })
    }));
  };

  const buildAIPrompt = () => {
    const mastered = state.lexicon.filter((x) => x.mastery === 2).map((x) => x.spoken).slice(0, 12);
    const review = state.lexicon.filter((x) => x.mastery === 0).map((x) => x.spoken + ' (' + x.it + ')').slice(0, 8);
    const errors = state.errors.slice(0, 8).map((e) => e.italian + ' -> ' + e.expected);
    return [
      'ZABĀN · STATO DI APPRENDIMENTO',
      'Studente italofono · persiano colloquiale contemporaneo di Teheran.',
      'Livello: 0' + activeLevelObj.num + ' ' + activeLevelObj.name + ' · Contesto: ' + activeCtxObj.label + '.',
      'Lessico personale: ' + state.lexicon.length + ' elementi · Sessioni: ' + state.history.length + ' · Lettere esplorate: ' + state.lettersStudied.length + '/32.',
      'Acquisiti: ' + (mastered.join(', ') || 'base') + '.',
      'In consolidamento: ' + (review.join(', ') || 'base') + '.',
      'Errori aperti: ' + (errors.join('; ') || 'nessuno') + '.',
      'Se è allegato zaban-conoscenza-ai.json, leggi learnerState per il dettaglio completo e usa ai_handover come riepilogo.',
      'Non inventare competenze non dimostrate. Continua con esercizi brevi, ascolto, produzione orale e correzioni gentili.'
    ].join('\\n');
  };

  const exportJSON = () => {
    const { apiKey: _omitApiKey, ...safeState } = state;
    const portableBackup = { format: 'zaban-learning-backup', version: '2.9.0', exportedAt: new Date().toISOString(), learnerState: safeState, ai_handover: buildAIPrompt() };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(portableBackup, null, 2)], { type: 'application/json' }));
    a.download = 'zaban-conoscenza-ai.json';
    a.click();
    notify('La tua conoscenza ZABĀN è stata esportata. API key esclusa.');
  };

  const exportCSV = () => {
    const head = 'Contesto;Livello;Parlato;Fonetica;Persiano;Italiano;Stato\n';
    const rows = state.lexicon.map((x) => [x.ctx, x.lvl, x.spoken, x.phon, x.fa, x.it, M_LABELS[x.mastery]].map((v) => '"' + String(v || '').replace(/"/g, '""') + '"').join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + head + rows], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'zaban_lessico.csv';
    a.click();
  };

  const importJSON = (ev) => {
    const f = ev.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const rawBackup = JSON.parse(r.result);
        const p = rawBackup.learnerState || rawBackup;
        setState((prev) => ({
          ...prev,
          apiKey: prev.apiKey,
          lexicon: Array.isArray(p.lexicon) ? dedupeLexicon([...p.lexicon, ...prev.lexicon]) : prev.lexicon,
          history: Array.isArray(p.history) ? p.history : prev.history,
          errors: Array.isArray(p.errors) ? p.errors : prev.errors,
          lettersStudied: Array.isArray(p.lettersStudied) ? p.lettersStudied : prev.lettersStudied,
          readingCompleted: Array.isArray(p.readingCompleted) ? p.readingCompleted : prev.readingCompleted
        }));
        notify('Backup importato (API Key locale mantenuta)!');
      } catch (e) { notify('File JSON non valido.'); }
    };
    r.readAsText(f);
  };

  const acc = state.quizStats.attempts ? Math.round((state.quizStats.correct / state.quizStats.attempts) * 100) + '%' : '—';

  return (
    <div className={`app-shell ${state.easyPersian ? 'easy-fa' : ''} ${isLiveDark ? 'is-dark' : ''}`}>
      {showSplash && (
        <IwanSplash
          onDone={() => {
            try { sessionStorage.setItem('zaban_splash_seen', '1'); } catch (e) {}
            setShowSplash(false);
          }}
        />
      )}
      {/* STICKY MINIMAL MASTHEAD (Logo always visible in navigation, adapts to Dark Live & Light modes) */}
      <header className="masthead">
        <div className="brand">
          <ZabanLogo size={34} dark={isLiveDark} />
          <div className="brand-text">
            <span className="brand-name">ZABĀN <span className="fa-mark">زبان</span> <span className="mono-muted" style={{ fontSize: 9 }}>v2.8</span></span>
          </div>
        </div>

        <div className="row" style={{ gap: 6 }}>
          <button
            type="button"
            className="focus-pill"
            onClick={() => setCtxSheetOpen(true)}
            aria-label="Scegli contesto e livello"
          >
            <SlidersHorizontal size={13} />
            <span>{activeCtxObj.label}</span>
            <span className="sep">·</span>
            <span className="lapis-txt">L0{activeLevelObj.num}</span>
          </button>
        </div>
      </header>

      {/* DESKTOP NAV (Hidden on iPhone where Bottom Tab Bar takes over) */}
      <nav className="desktop-nav">
        {[
          ['home', 'Home'],
          ['alphabet', 'Lettura'],
          ['writing', 'Scrittura'],
          ['builder', 'Grammatica'],
          ['lexicon', 'Lessico personale'],
          ['dialogues', 'Dialoghi'],
          ['practice', 'Live Speaking'],
          ['diary', 'Progressi']
        ].map(([id, lbl]) => (
          <button key={id} type="button" className={`nav-link ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            {lbl}
          </button>
        ))}
      </nav>

      <section className="learning-coach" aria-label="Assistente del percorso">
        <div className="learning-coach-top"><span className="coach-orbit">✳</span><div><span className="kicker">IL TUO ASSISTENTE</span><strong>{GUIDED_STEPS[guidedStep].title} · tappa {guidedStep + 1} di 5</strong></div><span className="coach-free">{GUIDED_STEPS.some((s) => s.tab === tab) && GUIDED_STEPS[guidedStep].tab === tab ? 'NEL PERCORSO' : 'ESPLORAZIONE LIBERA'}</span></div>
        <div className="coach-stepper">{GUIDED_STEPS.map((step, index) => <button key={step.index} type="button" className={index === guidedStep ? 'current' : index < guidedStep ? 'done' : ''} onClick={() => openGuidedStep(index)} aria-label={'Vai alla tappa ' + (index + 1) + ': ' + step.title}><span>{index < guidedStep ? '✓' : index + 1}</span><small>{step.short}</small></button>)}</div>
        <p className="coach-explanation">{coachCopy[0]}</p>
        <details className="coach-curiosity"><summary>Perché lo stiamo facendo? · una piccola curiosità</summary><p>{coachCopy[1]}</p></details>
        <div className="coach-next"><div><span className="kicker">IL PROSSIMO ALLENAMENTO</span><strong>{adaptiveFocus.title}</strong><p>{adaptiveFocus.text}</p></div><button type="button" className="btn-ghost sm" onClick={() => setTab(adaptiveFocus.tab)}>Vai <ArrowRight size={14}/></button></div>
      </section>

      {/* PROACTIVE LEVEL-UP PROPOSAL */}
      {showUpgradePrompt && (
        <div className="signal-strip">
          <div>
            <span className="kicker" style={{ color: 'var(--lapis)' }}>Pronto per avanzare</span>
            <div style={{ fontWeight: 600, fontSize: 14 }}>
              Hai consolidato il Livello 0{state.currentLevel}. Vuoi passare a <strong>0{readiness.next} · {LEVELS[readiness.next - 1].name}</strong>?
            </div>
          </div>
          <div className="row">
            <button type="button" className="btn-plum sm" onClick={() => setLevel(readiness.next)}>Avanza →</button>
            <button type="button" className="btn-ghost sm" onClick={() => setState((p) => ({ ...p, dismissedUpgradeFor: readiness.next }))}>Dopo</button>
          </div>
        </div>
      )}

      {/* PERSISTENT ERROR BANNER (stays readable until closed) */}
      {errorBanner && (
        <div className="signal-strip" style={{ borderLeftColor: 'var(--plum)' }}>
          <span style={{ fontSize: 13, color: isLiveDark ? '#F2A3B3' : 'var(--plum)', fontWeight: 600 }}>{errorBanner}</span>
          <button type="button" className="btn-ghost sm" onClick={() => setErrorBanner('')}><X size={14} /></button>
        </div>
      )}

      {/* AUDIO FALLBACK NOTICE */}
      {audioFallback && (
        <div className="signal-strip">
          <span style={{ fontSize: 13 }}>
            {audioFallback.mode === 'tts-quota-exceeded'
              ? <>Limite gratuito <strong>10 audio/giorno</strong> Gemini TTS raggiunto. Per audio offline illimitato attiva su iPhone <em>Impostazioni → Accessibilità → Leggi e pronuncia → Voci → Persiano</em>, oppure ascolta qui:</>
              : <>Per la pronuncia reale in-app inserisci la <strong>Gemini API Key</strong> (gratis) oppure attiva la voce Persiano su iPhone:</>}
          </span>
          <div className="row">
            <a className="btn-plum sm" href={audioFallback.url} target="_blank" rel="noreferrer"><ExternalLink size={13} /> Ascolta</a>
            <button type="button" className="btn-ghost sm" onClick={() => { setKeyDraft(state.apiKey); setSettingsOpen(true); }}>Setup</button>
            <button type="button" className="btn-ghost sm" onClick={() => setAudioFallback(null)}><X size={14} /></button>
          </div>
        </div>
      )}


      {/* LEARNING HOME */}
      {tab === 'home' && (
        <section className="view-enter learning-home">
          <div className="home-welcome">
            <div className="kicker">تهران · TEHRAN SPOKEN LAB</div>
            <h1>Salâm! <span aria-hidden="true">سلام</span></h1>
            <p>Il persiano di Teheran, da vivere una parola alla volta.</p>
          </div>
          <div className="home-next action-stage">
            <MuqarnasStagePattern />
            <div className="row between home-next-top"><span className="kicker">IL TUO PERCORSO</span><span className="home-level">PERCORSO GUIDATO</span></div>
            <h2>{guidedStep === 4 ? 'Ora è il momento di parlare.' : 'Dieci minuti per il tuo persiano.'}</h2>
            <p>{guidedStep === 4 ? 'Hai attraversato le tappe guidate. Continua a esercitarti e torna quando vuoi per consolidare.' : 'Una tappa alla volta: ZABĀN ti accompagna dalla lettura alla conversazione.'}</p>
            <div className="guided-progress" aria-label="Avanzamento del percorso guidato">
              {GUIDED_STEPS.map((step, index) => (
                <button key={step.index} type="button" className={index < guidedStep ? 'done' : index === guidedStep ? 'current' : ''} onClick={() => openGuidedStep(index)} aria-label={step.title} title={step.title}>
                  <span>{index < guidedStep ? '✓' : '0' + (index + 1)}</span><small>{step.short}</small>
                </button>
              ))}
            </div>
            <div className="guided-current-label"><span className="kicker">LA TUA TAPPA</span><strong>{guidedStepInfo.title}</strong><span>{guidedStepInfo.description}</span></div>
            <div className="home-session-flow"><span><b>02′</b> Attivazione</span><i /><span><b>03′</b> Scoperta</span><i /><span><b>03′</b> Ascolto</span><i /><span><b>02′</b> Uso</span></div>
            <button type="button" className="btn-plum home-start" onClick={() => openGuidedStep()}>{guidedStepInfo.cta} <ArrowRight size={16} /></button>
            <div className="home-footnote">Il percorso resta salvato su questo dispositivo: puoi interromperlo e riprenderlo quando vuoi.</div>
          </div>
          <div className="home-section-heading"><div><span className="kicker">ESPLORA IN LIBERTÀ</span><h2>Le tue aree di apprendimento</h2></div><span className="home-count">06 MODULI</span></div>
          <div className="home-module-grid">
            <button type="button" className="home-module" onClick={() => setTab('alphabet')}><span className="home-module-icon"><BookOpen size={21}/></span><span className="home-module-title">Lettura</span><span className="home-module-desc">Riconoscere parole, suoni e combinazioni</span><ArrowRight size={16} className="home-module-arrow"/></button>
            <button type="button" className="home-module" onClick={() => setTab('writing')}><span className="home-module-icon"><BookOpen size={21}/></span><span className="home-module-title">Scrittura</span><span className="home-module-desc">Lettere, forme e combinazioni</span><ArrowRight size={16} className="home-module-arrow"/></button>
            <button type="button" className="home-module" onClick={() => setTab('lexicon')}><span className="home-module-icon"><List size={21}/></span><span className="home-module-title">Lessico personale</span><span className="home-module-desc">Parole, espressioni e frasi salvate</span><ArrowRight size={16} className="home-module-arrow"/></button>
            <button type="button" className="home-module" onClick={() => setTab('builder')}><span className="home-module-icon grammar-card-mark"><i/><i/><i/></span><span className="home-module-title">Grammatica</span><span className="home-module-desc">Costruire frasi e comprenderne la struttura</span><ArrowRight size={16} className="home-module-arrow"/></button>
            <button type="button" className="home-module" onClick={() => { setDialogueIdx(0); setTab('dialogues'); }}><span className="home-module-icon"><Headphones size={21}/></span><span className="home-module-title">Dialoghi</span><span className="home-module-desc">Ascolto guidato, comprensione e imitazione</span><ArrowRight size={16} className="home-module-arrow"/></button>
            <button type="button" className="home-module home-module-featured" onClick={() => setTab('practice')}><span className="home-module-icon"><Mic size={21}/></span><span className="home-module-title">Live Speaking</span><span className="home-module-desc">Mettere in pratica ciò che sai con l'AI</span><ArrowRight size={16} className="home-module-arrow"/></button>
          </div>
          <p className="home-learning-note">Il percorso guidato ti propone il prossimo passo. Puoi interromperlo in qualsiasi momento, esplorare le altre sezioni o aggiungere una parola al tuo lessico: tutto confluisce nel tuo lessico personale.</p>
        </section>
      )}

      {/* ===================== 01 · IMMERSIVE ZERO-SCROLL DARK LIVE AI STAGE ===================== */}
      {tab === 'practice' && (
        <section className="view-enter">
          <LiveStage
            msgs={liveMsgs}
            sending={sending}
            isRecording={recordingTarget === 'live'}
            isSpeaking={isSpeaking}
            voiceLevel={voiceLevel}
            autoSpeak={autoSpeak}
            onToggleAutoSpeak={() => setAutoSpeak((v) => !v)}
            hasApiKey={Boolean(state.apiKey)}
            onStartVoice={startLiveVoice}
            onStopVoice={stopLiveVoice}
            onSendText={(txt) => sendLive(txt)}
            onPlayFa={handleAudio}
            onPlayIt={playItalianAudio}
            onReset={() => handleGlobalCtxChange(globalCtx)}
            onOpenCapture={() => setCaptureOpen(true)}
            onOpenSettings={() => { setKeyDraft(state.apiKey); setSettingsOpen(true); }}
          />
        </section>
      )}

      {/* ===================== 02 · LETTURA & ALFABETO ===================== */}
      {tab === 'alphabet' && (
        <section className="view-enter reading-view">
          <div className="drill-band action-stage reading-stage">
            <MuqarnasStagePattern />
            <div className="row between" style={{ width: '100%' }}>
              <span className="kicker" style={{ margin: 0 }}>Percorso di lettura · {CONTEXTS.find((c) => c.id === activeDrill.ctx)?.label || 'Alfabeto'}</span>
              <button type="button" className="btn-ghost sm" onClick={() => setShowDrillIt((v) => !v)}>
                {showDrillIt ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>{showDrillIt ? 'Nascondi IT' : 'Mostra IT'}</span>
              </button>
            </div>

            <div className="drill-fa">{activeDrill.fa}</div>
            {showDrillIt && <div className="drill-it">{activeDrill.it}</div>}
            {showParts && <div className="drill-parts">{activeDrill.parts}</div>}

            <div className="drill-grid">
              {drillOptions.map((opt) => (
                <button key={opt} type="button" className="drill-choice" onClick={() => {
                  const ok = opt === activeDrill.trans;
                  setDrillFeedback({ ok, choice: opt });
                  logEvent('Lettura · ' + activeDrill.ctx, `${activeDrill.fa} (${activeDrill.trans})`, activeDrill.it, ok);
                  if (ok && guidedStep === 0) {
                    const completed = new Set(state.readingCompleted || []);
                    completed.add(activeDrill.fa);
                    setState((prev) => ({ ...prev, readingCompleted: [...completed] }));
                    if (filteredDrills.every((drill) => completed.has(drill.fa))) {
                      notify('Lettura completata: hai riconosciuto tutte le parole di questa tappa. Quando vuoi, il prossimo passo è il Lessico personale.');
                    } else {
                      window.setTimeout(() => { setDrillIdx((i) => Math.min(i + 1, drillDeck.length - 1)); setDrillFeedback(null); setShowParts(false); }, 750);
                    }
                  }
                }}>{opt}</button>
              ))}
            </div>

            <div className="row center" style={{ marginTop: 14 }}>
              <button type="button" className="btn-ghost" onClick={() => setShowParts((v) => !v)}>Scomponi</button>
              <button type="button" className="btn-plum" onClick={() => handleAudio(activeDrill.fa)}><Volume2 size={15} /> Ascolta</button>
              <button type="button" className="btn-ghost" disabled={drillIdx <= 0} onClick={() => { setDrillIdx((i) => Math.max(0, i - 1)); setDrillFeedback(null); setShowParts(false); }}>← Precedente</button>
              <span className="mono-muted" style={{ alignSelf: 'center' }}>{drillIdx + 1} / {drillDeck.length}</span>
              <button type="button" className="btn-ink" onClick={() => { setDrillIdx((i) => (i + 1) % drillDeck.length); setDrillFeedback(null); setShowParts(false); }}>Prossima <ChevronRight size={15} /></button>
            </div>

            {drillFeedback && (
              <div className={`diag ${drillFeedback.ok ? 'ok' : 'err'}`} style={{ width: '100%', textAlign: 'left' }}>
                <div className="diag-head">{drillFeedback.ok ? <><Check size={14} /> Esatto!</> : <><X size={14} /> Riprova</>}</div>
                <p className="diag-body"><strong>{activeDrill.fa}</strong> ({activeDrill.parts}) = <strong>{activeDrill.trans}</strong> [{activeDrill.phon}] — <em>{activeDrill.it}</em>.</p>
              </div>
            )}
          </div>

          <div className="reading-footer">
            <div><span className="kicker">VUOI APPROFONDIRE LA SCRITTURA?</span><p>Le forme delle lettere e le loro combinazioni hanno uno spazio dedicato, separato dagli esercizi di lettura.</p></div>
            <button type="button" className="btn-ghost sm" onClick={() => setTab('writing')}>Apri Scrittura <ArrowRight size={14}/></button>
          </div>
          <div className="reading-progress-row">
            <span>{(state.readingCompleted || []).filter((fa) => filteredDrills.some((d) => d.fa === fa)).length} / {filteredDrills.length} parole riconosciute</span>
            <button type="button" className="btn-ghost sm" onClick={() => openGuidedStep(1)}>Prossima tappa · Lessico <ArrowRight size={14}/></button>
          </div>
          <GuidedNextStep number={2} title="Dalle lettere alle parole" description="Ora che hai iniziato a riconoscere la scrittura, incontriamo le espressioni che userai davvero ogni giorno." button="Continua con le parole" onClick={() => openGuidedStep(1)} />
        </section>
      )}

      {/* ===================== SCRITTURA · LETTERE E FORME ===================== */}
      {tab === 'writing' && (
        <section className="view-enter writing-view" style={selectedLetter ? { paddingBottom: 340 } : undefined}>
          <div className="writing-intro action-stage">
            <span className="kicker">LABORATORIO DI SCRITTURA</span>
            <h1>Le lettere prendono forma.</h1>
            <p>Esplora ogni carattere, le sue quattro forme e il modo in cui si collega alle lettere vicine. Tocca una lettera per vedere esempi reali e ascoltarli.</p>
            <div className="writing-progress"><strong>{state.lettersStudied.length} / 32</strong><span>lettere già esplorate</span></div>
            <button type="button" className="writing-daily-letter" onClick={() => { const anchor = document.getElementById('writing-letter-' + dailyLetter.letter.ch); if (anchor) openLetterPopover(dailyLetter.letter, dailyLetter.familyName, anchor); }}>
              <span><small>LETTERA DEL GIORNO</small><strong>{dailyLetter.letter.ch}</strong></span>
              <span><b>{dailyLetter.letter.name}</b><small>{dailyLetter.letter.sound} · Tocca per esplorare forme ed esempi</small></span>
              <ArrowRight size={17}/>
            </button>
          </div>
          <div className="writing-layout">
            <div className="writing-families">
              <div className="alphabet-hint"><BookOpen size={13}/><span>Le famiglie raggruppano lettere con suoni uguali o simili. Le forme cambiano in base alla posizione nella parola.</span></div>
          {ALPHABET_FAMILIES.map((fam) => {
            const isFamOpen = Boolean(selectedLetter && popoverAnchor?.familyName === fam.name);
            return (
              <div key={fam.name} className="editorial-block family-block">
                <div className="row between" style={{ marginBottom: 12 }}>
                  <strong>{fam.name}</strong>
                  <span className="mono-muted">{fam.note}</span>
                </div>
                <div className="letter-grid">
                  {fam.letters.map((lt) => {
                    const isSel = selectedLetter?.ch === lt.ch;
                    const inCtx = globalCtx !== 'all' && ctxLetters.has(lt.ch);
                    return (
                      <button
                        key={lt.ch}
                        type="button"
                        aria-expanded={isSel}
                        id={`writing-letter-${lt.ch}`} className={`l-tile ${isSel ? 'active' : ''} ${!isSel && inCtx ? 'ctx-hit' : ''}`}
                        onClick={(e) => openLetterPopover(lt, fam.name, e.currentTarget)}
                      >
                        <span className="lg">{lt.ch}</span>
                        <span className="ls">{lt.sound}</span>
                      </button>
                    );
                  })}
                </div>

                {isFamOpen && (() => {
                  const ctxInfo = LETTER_CONTEXT_NOTES[selectedLetter.ch];
                  const primaryMatch = findLexiconMatch({ fa: selectedLetter.exFa, spoken: selectedLetter.exTrans });
                  const drillMatch = READING_DRILLS.find((d) => d.fa === selectedLetter.exFa);
                  const primaryWord = {
                    id: primaryMatch?.id,
                    fa: selectedLetter.exFa,
                    spoken: selectedLetter.exTrans,
                    phon: primaryMatch?.phon || drillMatch?.phon || '',
                    it: selectedLetter.exIt
                  };
                  const seenFa = new Set([primaryWord.fa]);
                  const noteExamples = (ctxInfo?.examples || []).filter((ex) => {
                    if (seenFa.has(ex.fa)) return false;
                    seenFa.add(ex.fa);
                    return true;
                  });
                  const lexHits = state.lexicon
                    .filter((w) => (w.fa || '').includes(selectedLetter.ch) && !seenFa.has(w.fa))
                    .slice(0, 3);

                  const renderWordChip = (w, key) => {
                    const inLex = Boolean(findLexiconMatch(w));
                    const isPlay = playingWordFa === w.fa;
                    return (
                      <div key={key} className={`ex-word-chip ${isPlay ? 'playing' : ''}`}>
                        <button
                          type="button"
                          className="ex-word-play"
                          onClick={() => playExampleWord(w.fa)}
                          title="Tocca per ascoltare la pronuncia"
                        >
                          <span className="ex-word-left">
                            <span className="ex-word-icon"><Volume2 size={15} /></span>
                            <span className="ex-word-meta">
                              <span className="ex-word-spoken">{w.spoken}</span>
                              <span className="ex-word-sub">
                                {w.phon && <span className="ex-word-phon">[{w.phon}]</span>}
                                <span className="ex-word-it">{w.it}</span>
                              </span>
                            </span>
                          </span>
                          <span className="ex-word-fa">{renderHighlightedFa(w.fa, selectedLetter.ch)}</span>
                        </button>
                        <button
                          type="button"
                          className="ex-word-jump"
                          onClick={() => jumpToLexiconWord(w)}
                          title={inLex ? 'Apri parola nel Lessico e ascolta' : 'Apri nel Dizionario AI e ascolta'}
                        >
                          <span>{inLex ? 'Lessico' : 'Apri'}</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    );
                  };

                  return (
                    <div
                      className="letter-popover"
                      ref={popoverRef}
                      style={{ top: popoverAnchor.top }}
                      role="dialog"
                      aria-label={`Scheda lettera ${selectedLetter.name}`}
                    >
                      <div className="letter-popover-caret" style={{ left: popoverAnchor.caretLeft }} />
                      <div className="row between" style={{ alignItems: 'flex-start' }}>
                        <div>
                          <div className="kicker">
                            {selectedLetter.conn ? 'Connettore bidirezionale' : 'Non-connettore (solo a destra)'}
                          </div>
                          <div style={{ fontSize: 21, fontWeight: 700, lineHeight: 1.2 }}>
                            {selectedLetter.name} · <span style={{ color: 'var(--plum)' }}>"{selectedLetter.sound}"</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="popover-close"
                          onClick={() => { setSelectedLetter(null); setPopoverAnchor(null); }}
                          aria-label="Chiudi scheda"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <div className="forms-4">
                        {['Isolata', 'Iniziale', 'Mediana', 'Finale'].map((lbl, idx) => (
                          <div key={lbl} className="form-col">
                            <div className="f-glyph">{selectedLetter.forms[idx]}</div>
                            <div className="f-lbl">{lbl}</div>
                          </div>
                        ))}
                      </div>

                      <div className="ex-section-lbl">Parola esempio · tocca per ascoltare la fonetica</div>
                      <div className="ex-word-list">
                        {renderWordChip(primaryWord, `prim-${primaryWord.fa}`)}
                      </div>

                      <div className="letter-note-box">
                        <strong>Quando si usa: </strong>
                        {ctxInfo?.note ||
                          `La lettera ${selectedLetter.name} (${selectedLetter.ch}) rende il suono "${selectedLetter.sound}". Tocca le parole qui sotto per ascoltarne subito la fonetica o aprirle nel Lessico.`}
                        {noteExamples.length > 0 && (
                          <div className="ex-word-list">
                            {noteExamples.map((ex) => renderWordChip(ex, `note-${ex.fa}`))}
                          </div>
                        )}
                      </div>

                      {lexHits.length > 0 && (
                        <>
                          <div className="ex-section-lbl">Nel tuo lessico · 1 click per ascolto o scheda</div>
                          <div className="ex-word-list">
                            {lexHits.map((h) => renderWordChip(h, `lex-${h.id}`))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })()}
              </div>
            );
          })}
            </div>
            <aside className="writing-index" aria-label="Indice rapido delle lettere">
              {[...new Set(ALPHABET_FAMILIES.flatMap((fam) => fam.letters.map((lt) => lt.ch)))].map((ch) => <button key={ch} type="button" onClick={() => document.getElementById('writing-letter-' + ch)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>{ch}</button>)}
            </aside>
          </div>
        </section>
      )}

      {/* ===================== 03 · COSTRUTTORE SOV, SFIDA & ERRORI ===================== */}
      {tab === 'builder' && (
        <section className="view-enter grammar-view">
          <div className="sub-nav" style={{ marginBottom: 14 }}>
            <button type="button" className={`sub-link ${sovView === 'builder' ? 'active' : ''}`} onClick={() => setSovView('builder')}>Costruttore</button>
            <button type="button" className={`sub-link ${sovView === 'quiz' ? 'active' : ''}`} onClick={() => setSovView('quiz')}>Sfida SOV</button>
            <button type="button" className={`sub-link ${sovView === 'errors' ? 'active' : ''}`} onClick={() => setSovView('errors')}>
              Errori {state.errors.length > 0 && <span className="lapis-txt">({state.errors.length})</span>}
            </button>
          </div>

          {sovView === 'builder' && (
            <>
              <div className="sov-live-preview">
                <div><span className="kicker">LA TUA FRASE</span><div className="sov-live-fa" dir="rtl">{sovData.fullFa}</div><div className="sov-live-trans">{sovData.fullTrans} · {sovData.itClean}</div></div>
                <button type="button" className="btn-plum sm" onClick={() => handleAudio(sovData.fullFa)}><Volume2 size={14}/> Ascolta</button>
              </div>
              <div className="drill-band action-stage" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
                <MuqarnasStagePattern />
                <div className="row between" style={{ width: '100%', marginBottom: 12 }}>
                  <div className="sub-nav" style={{ margin: 0, border: 'none' }}>
                    <button type="button" className={`sub-link ${reg === 'spoken' ? 'active' : ''}`} onClick={() => setReg('spoken')}>Parlato</button>
                    <button type="button" className={`sub-link ${reg === 'standard' ? 'active' : ''}`} onClick={() => setReg('standard')}>Standard</button>
                  </div>
                  <div className="row">
                    <button type="button" className="btn-plum sm" onClick={() => handleAudio(sovData.fullFa)}><Volume2 size={14} /> Ascolta</button>
                    <button type="button" className="btn-ghost sm" onClick={() => { logEvent('SOV', sovData.fullTrans, sovData.itClean, true); notify('Salvata!'); }}>Salva</button>
                  </div>
                </div>

                <div className="sov-flow">
                  {sovData.timeTxt && <div className="g-brick obj"><span className="gr">Tempo</span><span className="gt">{sovData.timeTxt}</span></div>}
                  <div className="g-brick subj"><span className="gr">Sogg</span><span className="gt">{activeSubj.label}</span></div>
                  <div className="g-brick obj"><span className="gr">Oggetto</span><span className="gt">{sovData.objTxt}</span></div>
                  {activeVerb.compoundPrefix && <div className="g-brick obj"><span className="gr">Pre</span><span className="gt">{activeVerb.compoundPrefix}</span></div>}
                  {sovData.negPart && <div className="g-brick neg"><span className="gr">Neg</span><span className="gt">{sovData.negPart}-</span></div>}
                  {sovData.miPart && <div className="g-brick mi"><span className="gr">Pres</span><span className="gt">{sovData.miPart}-</span></div>}
                  <div className="g-brick stem"><span className="gr">Radice</span><span className="gt">{sovData.stem}</span></div>
                  {sovData.end && <div className="g-brick end"><span className="gr">Pers</span><span className="gt">-{sovData.end}</span></div>}
                </div>

                <div className="fa-display" style={{ width: '100%', paddingTop: 12, borderTop: '1px solid var(--rule)' }}>{sovData.fullFa}</div>
                <div className="drill-it" style={{ margin: '6px 0' }}>{sovData.itClean}</div>
                <p className="diag-body" style={{ margin: 0 }}>{sovData.note}</p>
              </div>

              <details className="grammar-accordion"><summary>Struttura della frase · soggetto, tempo e polarità</summary>
              <div className="ctrl-columns grammar-options-grid">
                <div className="ctrl-group">
                  <div className="kicker">Soggetto</div>
                  <div className="row">{SUBJECTS.map((s) => <button key={s.id} type="button" className={`opt-link ${subjId === s.id ? 'active' : ''}`} onClick={() => setSubjId(s.id)}>{s.label} ({s.it})</button>)}</div>
                </div>
                <div className="ctrl-group">
                  <div className="kicker">Tempo &amp; Polarità</div>
                  <div className="row" style={{ marginBottom: 8 }}>
                    <button type="button" className={`opt-link ${tense === 'present' ? 'active' : ''}`} onClick={() => setTense('present')}>Presente</button>
                    <button type="button" className={`opt-link ${tense === 'past' ? 'active' : ''}`} onClick={() => setTense('past')}>Passato</button>
                  </div>
                  <div className="row">
                    <button type="button" className={`opt-link ${pol === 'aff' ? 'active' : ''}`} onClick={() => setPol('aff')}>Affermativo</button>
                    <button type="button" className={`opt-link ${pol === 'neg' ? 'active' : ''}`} onClick={() => setPol('neg')}>Negativo</button>
                  </div>
                </div>
                <div className="ctrl-group">
                  <div className="kicker">Tempo</div>
                  <div className="row">{TIME_MARKERS.map((t) => <button key={t.id} type="button" className={`opt-link ${timeId === t.id ? 'active' : ''}`} onClick={() => setTimeId(t.id)}>{t.spoken || '—'}</button>)}</div>
                </div>
              </div></details>

              <details className="grammar-accordion grammar-context" open><summary>Contesto e parole · scegli cosa vuoi dire</summary>
              <div className="ctrl-columns grammar-select-grid">
                <label className="ctrl-group"><span className="kicker">Contesto della frase</span><select className="quick-select" value={builderContextFilter} onChange={(e) => { setBuilderContextFilter(e.target.value); const next = e.target.value === 'all' ? VERBS : VERBS.filter((v) => v.ctx.includes(e.target.value)); if (next.length) { setVerbId(next[0].id); setObjId(next[0].objects[0].id); } }}><option value="all">Tutti i contesti</option>{CONTEXTS.filter((c) => c.id !== 'all').map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
                <label className="ctrl-group"><span className="kicker">Verbo ({availVerbs.length})</span><select className="quick-select" value={activeVerb.id} onChange={(e) => { const next = availVerbs.find((v) => v.id === e.target.value); if (next) { setVerbId(next.id); setObjId(next.objects[0].id); } }}>{availVerbs.map((v) => <option key={v.id} value={v.id}>{v.inf} · {v.meaning}</option>)}</select></label>
                <label className="ctrl-group"><span className="kicker">Parola / complemento</span><select className="quick-select" value={activeObj.id} onChange={(e) => setObjId(e.target.value)}>{activeVerb.objects.map((o) => <option key={o.id} value={o.id}>{o.spoken} · {o.it}</option>)}</select></label>
              </div></details>
            </>
          )}

          {sovView === 'quiz' && (
            <div className="editorial-block action-stage">
              <MuqarnasStagePattern />
              <div className="row between" style={{ marginBottom: 6 }}>
                <span className="kicker" style={{ margin: 0 }}>{quizIdx + 1}/{QUIZ_BANK.length} · {currentQuiz.tag}</span>
                <button type="button" className="inline-audio" onClick={() => handleAudio(currentQuiz.fa)}><Volume2 size={13} /> Modello</button>
              </div>
              <div className="serif-big">{currentQuiz.it}</div>

              <div className="tray ans">
                {quizSel.length === 0
                  ? <span className="tray-hint">Tocca i mattoncini in ordine SOV oppure usa 🎙</span>
                  : quizSel.map((idx, pos) => (
                    <button key={pos} type="button" className="tok" onClick={() => {
                      const next = quizSel.filter((_, p) => p !== pos);
                      setQuizSel(next); setQuizInput(next.map((k) => quizPool[k]).join(' '));
                    }}>{quizPool[idx]}</button>
                  ))}
              </div>
              <div className="tray">
                {quizPool.map((tok, i) => (
                  <button key={i} type="button" className={`tok ${quizSel.includes(i) ? 'used' : ''}`} onClick={() => {
                    const next = [...quizSel, i];
                    setQuizSel(next); setQuizInput(next.map((k) => quizPool[k]).join(' '));
                  }}>{tok}</button>
                ))}
              </div>

              <div className="composer-bar" style={{ marginTop: 12 }}>
                <button type="button" className={`mic-trigger ${recordingTarget === 'quiz' ? 'rec' : ''}`} onClick={() => toggleMic('quiz', setQuizInput)}>
                  {recordingTarget === 'quiz' ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
                <input type="text" className="line-input" value={quizInput} onChange={(e) => setQuizInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && checkQuiz()} placeholder="Scrivi o detta..." />
              </div>

              <div className="row" style={{ marginTop: 14 }}>
                <button type="button" className="btn-plum" onClick={checkQuiz}>Verifica</button>
                <button type="button" className="btn-ghost" onClick={() => setQuizHintOpen((v) => !v)}>Aiuto</button>
                <button type="button" className="btn-ghost" onClick={() => { setQuizSel([]); setQuizInput(''); setQuizResult(null); }}>Pulisci</button>
                <button type="button" className="btn-ink" onClick={nextQuiz}>Avanti <ArrowRight size={14} /></button>
              </div>

              {quizHintOpen && <div className="diag info"><strong>Aiuto:</strong> {currentQuiz.hint}</div>}
              {quizResult && <DiagnosticBlock userRaw={quizResult.raw} targetTokens={currentQuiz.tokens} explain={currentQuiz.explain} isOk={quizResult.ok} />}
            </div>
          )}

          {sovView === 'errors' && (
            <div className="editorial-block">
              {state.errors.length === 0 ? (
                <p className="serif-lead">Nessun errore aperto. Ottimo ritmo!</p>
              ) : (
                state.errors.map((e, i) => (
                  <div key={i} className="list-row">
                    <div>
                      <div style={{ fontWeight: 600 }}>{e.italian}</div>
                      <div style={{ color: 'var(--ok)', fontWeight: 600 }}>{e.expected}</div>
                      <div style={{ fontSize: 13, color: 'var(--plum)' }}>Avevi scritto: {e.lastAttempt}</div>
                    </div>
                    <button type="button" className="btn-ghost sm" onClick={() => setState((prev) => ({ ...prev, errors: prev.errors.filter((_, idx) => idx !== i) }))}>
                      <Check size={14} /> Risolto
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
          <GuidedNextStep number={4} title="Le frasi prendono voce" description="Hai visto come si costruisce una frase. Adesso ascoltiamo il persiano dentro una situazione reale." button="Vai ai dialoghi" onClick={() => openGuidedStep(3)} />
        </section>
      )}

      {/* ===================== 04 · LESSICO VIVO ===================== */}
      {tab === 'lexicon' && (
        <section className="view-enter">
          {/* BOX 1 (PALCO CREMISI): DIZIONARIO AI VOCALE & TESTUALE ("Come si dice...?") */}
          <div className="action-stage">
            <MuqarnasStagePattern />
            <div className="row between" style={{ marginBottom: 4 }}>
              <span className="kicker" style={{ margin: 0 }}>
                <Sparkles size={11} style={{ display: 'inline', marginRight: 5 }} />
                Dizionario AI · Come si dice in Farsi di Teheran?
              </span>
              <button type="button" className="btn-ghost sm" onClick={() => setCaptureOpen(true)}><Plus size={13} /> Manuale</button>
            </div>
            <p className="mono-muted" style={{ margin: '2px 0 8px' }}>
              Detta a voce o scrivi in italiano (es. “bicchiere”, “sto guardando un film”) o in Farsi approssimativo: ZABĀN trova l’espressione e la aggiungi al tuo lessico.
            </p>

            <div className={`dict-search-row ${recordingTarget === 'dict' ? 'rec' : ''}`}>
              <button
                type="button"
                className={`mic-trigger ${recordingTarget === 'dict' ? 'rec' : ''}`}
                style={{ width: 36, height: 36, minHeight: 36 }}
                onClick={toggleDictVoice}
                aria-label={recordingTarget === 'dict' ? 'Ferma registrazione' : 'Detta parola da cercare'}
                title={recordingTarget === 'dict' ? 'Ferma registrazione' : 'Detta parola da cercare'}
              >
                {recordingTarget === 'dict' ? <MicOff size={17} /> : <Mic size={17} />}
              </button>
              <input
                type="text"
                className="dict-input"
                value={dictQuery}
                onChange={(e) => setDictQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && runDictLookup()}
                placeholder={recordingTarget === 'dict' ? '● Ti ascolto… pronuncia la parola' : 'Scrivi o tocca 🎙 (IT o Farsi)…'}
              />
              <button type="button" className="dict-pill-btn" onClick={() => runDictLookup()} disabled={dictLoading}>
                {recordingTarget === 'dict' ? (
                  <><Send size={12} /> Ferma &amp; Cerca</>
                ) : (
                  <><Sparkles size={13} /> {dictLoading ? '...' : 'Chiedi AI'}</>
                )}
              </button>
            </div>

            {dictResult && Array.isArray(dictResult.candidates) && dictResult.candidates.length > 0 && (
              <div className="dict-results">
                <div className="row between">
                  <span className="mono-muted">
                    {dictResult.source === 'local'
                      ? `✓ Trovato nel corpus locale (0 crediti) · “${dictResult.heard}”`
                      : `È questa l’espressione che intendevi? ${dictResult.heard ? `(“${dictResult.heard}”)` : ''}`}
                  </span>
                  <div className="row" style={{ gap: 6 }}>
                    {dictResult.source === 'local' && (
                      <button type="button" className="btn-ghost sm" onClick={() => runDictLookup(dictResult.heard, true)} disabled={dictLoading}>
                        <Sparkles size={12} /> Cerca anche online
                      </button>
                    )}
                    <button type="button" className="btn-ghost sm" onClick={() => setDictResult(null)}><X size={13} /></button>
                  </div>
                </div>
                {dictResult.candidates.map((c, idx) => (
                  <div key={idx} className="dict-card">
                    <div className="dict-card-head">
                      <strong style={{ fontSize: 18 }}>{c.spoken}</strong>
                      <span className="fa-inline" style={{ color: '#F4F1EA' }}>{c.fa}</span>
                    </div>
                    <div className="it-ochre" style={{ fontWeight: 600 }}>{c.it}</div>
                    <div className="mono-muted">{c.phon}{c.lit ? ` · ${c.lit}` : ''}</div>
                    <div className="row" style={{ marginTop: 8, gap: 10 }}>
                      <button type="button" className="inline-audio" onClick={() => handleAudio(c.fa)}><Volume2 size={13} /> Farsi</button>
                      <button type="button" className="inline-audio" style={{ color: 'rgba(244,241,234,0.7)' }} onClick={() => playItalianAudio(c.it)}>IT</button>
                      <button type="button" className="dict-pill-btn" style={{ marginLeft: 'auto', padding: '6px 13px', minHeight: 32 }} onClick={() => addDictCandidate(c)}>
                        <Plus size={13} /> Aggiungi al Lessico
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* BOX 2 (SEPARATO): PROPOSTE DA ALLENARE */}
          <div className="proposals-box">
            <div className="row between" style={{ marginBottom: 10 }}>
              <span className="kicker" style={{ margin: 0, color: 'var(--lapis)' }}>Proposte da allenare · Livello 0{activeLevelObj.num}</span>
              <button type="button" className="btn-ghost sm" onClick={() => setPropOffset((o) => o + 3)}>Altre ↻</button>
            </div>
            <div className="ctrl-columns" style={{ marginBottom: 0 }}>
              {proposals.map((p) => (
                <div key={p.id} className="prop-col">
                  <div className="row between"><strong style={{ fontSize: 17 }}>{p.spoken}</strong><span className="fa-inline">{p.fa}</span></div>
                  <div className="it-ochre">{p.it}</div>
                  <div className="mono-muted" style={{ marginBottom: 8 }}>{p.phon}</div>
                  <div className="row">
                    <button type="button" className="inline-audio" onClick={() => handleAudio(p.fa)}><Volume2 size={12} /> FA</button>
                    <button type="button" className="inline-audio" style={{ color: 'var(--muted)' }} onClick={() => playItalianAudio(p.it)}>IT</button>
                    <button type="button" className="btn-ghost sm" onClick={() => cycleMastery(p.id)}>{M_LABELS[p.mastery]}</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ARCHIVIO COMPLETO + RICERCA INTERNA NEL LESSICO */}
          <div className="row between lexicon-fast-next" style={{ marginTop: 4, marginBottom: 12 }}>
            <span className="mono-muted">Il tuo lessico raccoglie parole del percorso e aggiunte personali.</span>
            <button type="button" className="btn-plum sm" onClick={() => openGuidedStep(2)}>Continua <ArrowRight size={14}/></button>
          </div>
          <div className="row between" style={{ marginTop: 18, marginBottom: 8 }}>
            <span className="kicker" style={{ margin: 0 }}>
              Lessico personale · {filteredLex.filter((x) => lexMasteryFilter === 'all' || String(x.mastery) === lexMasteryFilter).length} risultati su {dedupeLexicon(state.lexicon).length} voci
            </span>
            {lexContextFilter !== 'all' && (
              <button type="button" className="inline-audio" onClick={() => setLexContextFilter('all')}>
                Tutte le categorie
              </button>
            )}
          </div>

          <input type="text" className="line-input" style={{ width: '100%', margin: '2px 0 10px' }} value={lexQuery} onChange={(e) => setLexQuery(e.target.value)} placeholder="Cerca una parola in italiano, فارسی o traslitterazione…" />

          <div className="lexicon-filter-grid lexicon-filter-single">
            <label><span className="kicker">Categoria</span><select className="quick-select" value={lexContextFilter} onChange={(e) => setLexContextFilter(e.target.value)}><option value="all">Tutte le categorie</option>{lexContextOptions.map((ctx) => <option key={ctx} value={ctx}>{CONTEXTS.find((c) => c.id === ctx)?.label || ctx}</option>)}</select></label>
          </div>
          <div className="row between" style={{ gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
            <span className="mono-muted">{filteredLex.length} parole · filtra senza scorrere tutto l’elenco</span>
            <button type="button" className="btn-ghost sm" onClick={() => setLexSort((v) => v === 'spoken' ? 'fa' : 'spoken')}>Ordine: {lexSort === 'spoken' ? 'A–Z' : 'الفبا'}</button>
          </div>

          <div className="sub-nav" style={{ marginBottom: 12 }}>
            {[['all', 'Tutte'], ['0', 'In consolidamento'], ['1', 'In corso'], ['2', 'Acquisite']].map(([val, lbl]) => (
              <button key={val} type="button" className={`sub-link ${lexMasteryFilter === val ? 'active' : ''}`} onClick={() => setLexMasteryFilter(val)}>
                {lbl}
              </button>
            ))}
          </div>

          <div className="lexicon-browse-layout">
            <div className="lexicon-browse-list" id="lexicon-browse-list">
              {lexGroups.map(([letter, entries]) => (
                <section key={letter} id={'lex-group-' + letter} className="lexicon-letter-group">
                  <div className="lexicon-group-heading">{letter}<span>{entries.length}</span></div>
                  {entries.map((x) => (
                    <div key={x.id} id={!x.id.startsWith('ati_') ? 'lex-item-' + x.id : undefined} className={'lex-row ' + (highlightedLexId === x.id ? 'lex-highlight' : '')}>
                      <div><div style={{ fontWeight: 700, fontSize: 16 }}>{x.spoken}</div><div className="mono-muted">{x.phon}</div></div>
                      <div className="fa-inline" style={{ textAlign: 'right' }}>{x.fa}</div>
                      <div className="lex-row-note">{x.lit}</div>
                      <div className="it-ochre">{x.it}</div>
                      <div className="row">
                        <button type="button" className="inline-audio" onClick={() => handleAudio(x.fa)}><Volume2 size={13}/> FA</button>
                        <button type="button" className="inline-audio" style={{ color: 'var(--muted)' }} onClick={() => playItalianAudio(x.it)}>IT</button>
                        <button type="button" className="btn-ghost sm" onClick={() => cycleMastery(x.id)}>{M_LABELS[x.mastery]}</button>
                      </div>
                    </div>
                  ))}
                </section>
              ))}
            </div>
            <aside className="lexicon-letter-rail" aria-label="Indice alfabetico rapido">
              <button type="button" onClick={() => document.getElementById('lexicon-browse-list')?.scrollTo({ top: 0, behavior: 'smooth' })}>•</button>
              {lexGroups.map(([letter]) => <button key={letter} type="button" onClick={() => document.getElementById('lex-group-' + letter)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{letter}</button>)}
            </aside>
          </div>
          <GuidedNextStep number={3} title="Dalle parole alle frasi" description="Hai raccolto nuove parole: il prossimo passo è vedere come si combinano per esprimere un pensiero." button="Continua con la grammatica" onClick={() => openGuidedStep(2)} />
        </section>
      )}


      {/* DIALOGHI */}
      {tab === 'dialogues' && (() => {
        const deck = OFFLINE_DIALOGUES[globalCtx] || OFFLINE_DIALOGUES.all;
        const item = deck[dialogueIdx % deck.length];
        return (
          <section className="view-enter dialogue-view">
            <div className="dialogue-heading"><span className="kicker">DIALOGHI DI TEHERAN</span><h1>Ascolta, capisci, ripeti.</h1><p>In questa fase lavoriamo soprattutto sull’ascolto guidato: riconosci le battute, comprendi le risposte e prova a imitarle.</p><button type="button" className="btn-ghost dialogue-settings-link" onClick={() => { setKeyDraft(state.apiKey); setSettingsOpen(true); }}><Settings size={15}/> Configura AI e microfono</button></div>
            <div className="dialogue-card action-stage">
              <MuqarnasStagePattern />
              <div className="row between"><span className="kicker">EPISODIO · {String(dialogueIdx + 1).padStart(2, '0')} / {deck.length}</span><span className="home-level">Teheran · parlato</span></div>
              <div className="dialogue-fa" dir="rtl">{item.fa}</div>
              <div className="dialogue-trans">{item.trans}</div>
              {item.phon && <div className="dialogue-phon">{item.phon}</div>}
              {dialogueShowTranslation && <div className="dialogue-it">{item.it}</div>}
              <div className="row dialogue-actions">
                <button type="button" className="btn-plum" onClick={async () => { await handleAudio(item.fa); if (item.modelFa) await handleAudio(item.modelFa); }}><Volume2 size={15}/> Ascolta domanda e risposta</button>
                <button type="button" className="btn-ghost sm" onClick={() => setDialogueShowTranslation(v => !v)}>{dialogueShowTranslation ? 'Nascondi IT' : 'Mostra IT'}</button>
              </div>
              <div className="dialogue-reply-stage">
                <div className="row between"><span className="kicker">LA RISPOSTA</span><span className="dialogue-stage-note">Significato incluso</span></div>
                {!dialogueReplyOpen ? <button type="button" className="btn-ink dialogue-generate" onClick={() => { setDialogueReplyOpen(true); setDialogueFeedback(null); }}>Genera la risposta <Sparkles size={14}/></button> : <>
                  <div className="dialogue-reply-fa" dir="rtl">{item.modelFa || item.model}</div>
                  <div className="dialogue-reply-trans">{item.model}</div>
                  <div className="dialogue-reply-it">{item.modelIt || 'Traduzione italiana non ancora disponibile.'}</div>
                  <button type="button" className="btn-ghost sm" onClick={() => item.modelFa && handleAudio(item.modelFa)}><Volume2 size={14}/> Ascolta la risposta</button>
                </>}
              </div>
              {dialogueReplyOpen && <div className="dialogue-practice">
                <div><span className="kicker">ORA PROVA TU</span><p>Imita la risposta. ZABĀN ascolta e ti suggerisce come migliorare pronuncia e intonazione.</p></div>
                <button type="button" className={recordingTarget === 'dialogue' ? 'mic-trigger rec' : 'mic-trigger'} onClick={toggleDialogueMic} disabled={dialogueSending} aria-label={recordingTarget === 'dialogue' ? 'Ferma e valuta' : 'Registra la tua risposta'}>{dialogueSending ? <RotateCcw size={18}/> : recordingTarget === 'dialogue' ? <MicOff size={18}/> : <Mic size={18}/>}<span>{dialogueSending ? 'Valuto…' : recordingTarget === 'dialogue' ? 'Ferma' : 'Registra la tua voce'}</span></button>
                {dialogueFeedback && <div className="dialogue-feedback">
                  <div className="kicker">IL TUO RISULTATO</div>
                  <div className="dialogue-feedback-heard">{dialogueFeedback.user_trans || 'Voce ricevuta'}</div>
                  {dialogueFeedback.corr && <p><strong>Un suggerimento:</strong> {dialogueFeedback.corr}</p>}
                  {dialogueFeedback.phon && <p><strong>Pronuncia:</strong> {dialogueFeedback.phon}</p>}
                  {dialogueFeedback.it && <p>{dialogueFeedback.it}</p>}
                  {dialogueFeedback.fa && <div className="dialogue-feedback-fa" dir="rtl">{dialogueFeedback.fa}</div>}
                </div>}
              </div>}
              <div className="row between dialogue-pagination">
                <button type="button" className="btn-ghost" disabled={dialogueIdx === 0} onClick={() => { setDialogueIdx(i => Math.max(0, i - 1)); setDialogueReplyOpen(false); setDialogueFeedback(null); }}>← Precedente</button>
                <button type="button" className="btn-ink" onClick={() => { setDialogueIdx(i => (i + 1) % deck.length); setDialogueReplyOpen(false); setDialogueFeedback(null); }}>Prossimo dialogo <ChevronRight size={15}/></button>
              </div>
            </div>
            <details className="dialogue-method"><summary>Come funziona l'esercizio</summary><p>Ascolta entrambe le battute, controlla il significato in italiano, genera la risposta, ascoltala e poi registrati mentre la imiti. Puoi ripetere tutte le volte che vuoi prima di passare al dialogo successivo.</p></details>
            <GuidedNextStep number={5} title="Adesso tocca a te" description="Porta le espressioni ascoltate in una conversazione libera." button="Apri Live Speaking" onClick={() => openGuidedStep(4)} />
          </section>
        );
      })()}

      {/* ===================== 05 · DIARIO ===================== */}
      {tab === 'diary' && (
        <section className="view-enter progress-view">
          <div className="progress-heading row between">
            <div><span className="kicker">IL TUO PERCORSO</span><h1>Progressi</h1><p>Quello che impari, passo dopo passo.</p></div>
            <button type="button" className="btn-ghost progress-settings-button" onClick={() => { setKeyDraft(state.apiKey); setSettingsOpen(true); }}><Settings size={16}/> Impostazioni e AI</button>
          </div>
          <div className="kpi-band action-stage">
            <MuqarnasStagePattern />
            <div><div className="kicker">Livello</div><div className="kpi-num">0{activeLevelObj.num} · {activeLevelObj.name}</div></div>
            <div><div className="kicker">Sessioni</div><div className="kpi-num">{state.history.length}</div></div>
            <div><div className="kicker">Accuratezza</div><div className="kpi-num">{acc}</div></div>
            <div><div className="kicker">Lettere</div><div className="kpi-num">{state.lettersStudied.length}/32</div></div>
          </div>
          <div className="progress-summary-grid progress-summary-single">
            <div className="editorial-block"><span className="kicker">LESSICO PERSONALE</span><strong className="progress-big">{state.lexicon.length}</strong><p>Parole, espressioni e frasi raccolte nel tempo. Ogni incontro le rimette in circolo e le rende più familiari.</p><button type="button" className="btn-ghost sm" onClick={() => setTab('lexicon')}>Apri il lessico <ArrowRight size={13}/></button></div>
          </div>
          <div className="backup-card">
            <div><span className="kicker">LA TUA CONOSCENZA, SEMPRE TUA</span><h2>Porta ZABĀN con te.</h2><p>Esporta il tuo percorso, il lessico e i progressi in un file leggibile anche da Gemini e da altri strumenti di AI.</p></div>
            <div className="row wrap"><button type="button" className="btn-plum" onClick={exportJSON}><Download size={15}/> Esporta conoscenza per AI</button><label className="btn-ghost sm" style={{cursor:'pointer'}}><Upload size={14}/> Ripristina backup<input type="file" accept=".json" onChange={importJSON} style={{display:'none'}}/></label></div>
            <details><summary>Come usare il backup con un altro assistente</summary><p>Allega il file esportato a Gemini o a un altro assistente e chiedigli di leggere la sezione <code>ai_handover</code> e lo stato di apprendimento. Il file non contiene la tua API key.</p></details>
          </div>
        </section>
      )}
      {/* MOBILE BOTTOM BAR */}
      <nav className="mobile-nav" aria-label="Navigazione principale">
        <button type="button" className={`m-tab ${tab === 'home' ? 'active' : ''}`} onClick={() => setTab('home')}><Home size={18} /><span>Home</span></button>
        <button type="button" className={`m-tab ${tab === 'alphabet' ? 'active' : ''}`} onClick={() => setTab('alphabet')}><BookOpen size={18} /><span>Lettura</span></button>
        <button type="button" className={`m-tab ${tab === 'writing' ? 'active' : ''}`} onClick={() => setTab('writing')}><PenLine size={18} /><span>Scrittura</span></button>
        <button type="button" className={`m-tab ${tab === 'builder' ? 'active' : ''}`} onClick={() => setTab('builder')}><Layers size={18} /><span>Grammatica</span></button>
        <button type="button" className={`m-tab ${tab === 'lexicon' ? 'active' : ''}`} onClick={() => setTab('lexicon')}><List size={18} /><span>Lessico</span></button>
        <button type="button" className={`m-tab ${tab === 'dialogues' ? 'active' : ''}`} onClick={() => setTab('dialogues')}><MessageCircle size={18} /><span>Dialoghi</span></button>
        <button type="button" className={`m-tab ${tab === 'practice' ? 'active' : ''}`} onClick={() => setTab('practice')}><Headphones size={18} /><span>Live AI</span></button>
        <button type="button" className={`m-tab ${tab === 'diary' ? 'active' : ''}`} onClick={() => setTab('diary')}><Clock size={18} /><span>Progressi</span></button>
      </nav>

      {/* BOTTOM SHEET 1: CONTESTO, LIVELLO & LEGGIBILITÀ */}
      {ctxSheetOpen && (
        <div className="sheet-bg" onClick={(e) => e.target === e.currentTarget && setCtxSheetOpen(false)}>
          <div className="sheet">
            <div className="sheet-handle" />
            <div className="row between" style={{ marginBottom: 14 }}>
              <strong>Contesto &amp; Livello</strong>
              <button type="button" className="btn-ghost sm" onClick={() => setCtxSheetOpen(false)}><X size={16} /></button>
            </div>

            <div className="kicker">1 · Scegli la situazione (sincronizza tutta l’app)</div>
            <div className="sheet-grid">
              {CONTEXTS.map((c) => (
                <button key={c.id} type="button" className={`sheet-opt ${globalCtx === c.id ? 'active' : ''}`} onClick={() => { handleGlobalCtxChange(c.id); setCtxSheetOpen(false); }}>
                  {c.label}
                </button>
              ))}
            </div>

            <div className="kicker" style={{ marginTop: 18 }}>2 · Livello ({readiness.pct}% pronto per il successivo)</div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${readiness.pct}%` }} /></div>
            {LEVELS.map((lv) => (
              <button key={lv.num} type="button" className={`lvl-opt ${state.currentLevel === lv.num ? 'active' : ''}`} onClick={() => setLevel(lv.num)}>
                <div><strong>0{lv.num} · {lv.name}</strong><div className="lvl-desc">{lv.desc}</div></div>
                {state.currentLevel === lv.num && <Check size={15} />}
              </button>
            ))}

            <div className="row between" style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>Caratteri persiani ampi</span>
              <button type="button" className="btn-ghost sm" onClick={() => setState((p) => ({ ...p, easyPersian: !p.easyPersian }))}>
                <span className="lapis-txt">{state.easyPersian ? 'ATTIVO' : 'COMPATTO'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM SHEET 2: "+ NUOVA ESPRESSIONE" */}
      {captureOpen && (
        <div className="sheet-bg" onClick={(e) => e.target === e.currentTarget && setCaptureOpen(false)}>
          <div className="sheet">
            <div className="sheet-handle" />
            <div className="row between" style={{ marginBottom: 10 }}>
              <strong>+ Nuova espressione</strong>
              <button type="button" className="btn-ghost sm" onClick={() => setCaptureOpen(false)}><X size={16} /></button>
            </div>
            <p className="diag-body" style={{ marginBottom: 12 }}>Salva al volo una parola o frase colloquiale: entrerà subito nel tuo lessico e nel contesto di Live AI.</p>

            <input type="text" className="line-input" style={{ width: '100%', marginBottom: 10 }} value={capSpoken} onChange={(e) => setCapSpoken(e.target.value)} placeholder="Come suona (es. ghorbūnet beram)..." />
            <input type="text" className="line-input" style={{ width: '100%', marginBottom: 10 }} value={capIt} onChange={(e) => setCapIt(e.target.value)} placeholder="Significato in italiano..." />
            <input type="text" className="line-input" style={{ width: '100%', marginBottom: 10 }} dir="rtl" value={capFa} onChange={(e) => setCapFa(e.target.value)} placeholder="Scrittura persiana (opzionale)..." />
            <input type="text" className="line-input" style={{ width: '100%', marginBottom: 12 }} value={capNote} onChange={(e) => setCapNote(e.target.value)} placeholder="Nota o contesto d'uso (opzionale)..." />

            <div className="row between">
              <select value={capCtx} onChange={(e) => setCapCtx(e.target.value)} style={{ fontFamily: 'var(--f-mono)', fontSize: 11, background: 'transparent', border: 'none', borderBottom: '1px solid var(--rule-strong)', padding: '6px 0', color: 'var(--ink)' }}>
                {CONTEXTS.filter((c) => c.id !== 'all').map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
              <button type="button" className="btn-plum" onClick={saveQuickCapture}>Salva nel Lessico</button>
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS MODAL */}
      {settingsOpen && (
        <div className="sheet-bg" onClick={(e) => e.target === e.currentTarget && setSettingsOpen(false)}>
          <div className="sheet">
            <div className="sheet-handle" />
            <div className="row between" style={{ marginBottom: 10 }}>
              <strong>Impostazioni</strong>
              <button type="button" className="btn-ghost sm" onClick={() => setSettingsOpen(false)}><X size={16} /></button>
            </div>
            <p className="diag-body" style={{ marginBottom: 12 }}>Preferenze e servizi collegati a ZABĀN. Le opzioni tecniche sono raccolte qui, senza occupare la dashboard dei progressi.</p>
            <details open className="settings-advanced"><summary>Collega AI e abilita la voce</summary>
            <p className="settings-help">Per valutare la pronuncia e usare la registrazione serve una Gemini API key. Per registrare, consenti anche l’accesso al microfono quando Safari lo richiede.</p>
            <div style={{ marginBottom: 14 }}>
              <a className="inline-audio" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                <ExternalLink size={13} /> Apri Google AI Studio (gratis)
              </a>
            </div>
            <label className="settings-key-label">Gemini API key<input type="password" className="line-input" style={{ width: '100%', marginTop: 7, marginBottom: 12 }} value={keyDraft} onChange={(e) => setKeyDraft(e.target.value)} placeholder="Incolla la tua chiave AIza..." /></label>
            {(() => {
              const packInfo = getOfflinePackStatus();
              return (
                <div className="mono-muted" style={{ marginBottom: 8 }}>
                  Pacchetto audio esterno (`zaban-audio-pack.json`):{' '}
                  {packInfo.status === 'ready'
                    ? <strong>✓ {packInfo.count} parole/frasi pronte offline (0 crediti)</strong>
                    : packInfo.status === 'loading'
                      ? 'Caricamento in corso…'
                      : 'Non trovato nella root GitHub (carica zaban-audio-pack.json una volta)'}
                </div>
              );
            })()}
            <div className="mono-muted" style={{ marginBottom: 8 }}>
              Cache Live AI salvata su iPhone: <strong>{cachedAudioCount} clip</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <button
                type="button"
                className="btn-ghost sm"
                onClick={async () => {
                  try {
                    const exported = await exportGeneratedAudioPack();
                    if (!exported.count) {
                      notify('Non ci sono nuove clip audio da esportare.');
                      return;
                    }
                    const file = new Blob([JSON.stringify(exported.clips, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(file);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = 'zaban-audio-candidates.json';
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                    notify(`Esportate ${exported.count} clip da revisionare.`);
                  } catch (e) {
                    notify('Esportazione audio non disponibile su questo dispositivo.');
                  }
                }}
              >
                <Download size={13} /> Esporta clip generate
              </button>
              <div className="mono-muted" style={{ marginTop: 6 }}>
                Le clip vengono esportate per revisione: non modificano automaticamente il pacchetto condiviso.
              </div>
            </div>
            <div className="row between" style={{ marginBottom: 16, paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Test audio offline esterno (0 API)</span>
              <button
                type="button"
                className="btn-ghost sm"
                onClick={() => {
                  unlockAudioForIOS();
                  handleAudio('سلام');
                  notify('Test audio offline (سلام)');
                }}
              >
                <Volume2 size={13} /> Testa سلام
              </button>
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn-ghost" onClick={async () => { clearTtsCooldown(); const r = await testGeminiKey(keyDraft.trim()); notify(r.message); }}>Testa chiave</button>
              <button type="button" className="btn-ghost" onClick={() => { setKeyDraft(''); setState((p) => ({ ...p, apiKey: '' })); notify('Rimossa.'); }}>Rimuovi</button>
              <button type="button" className="btn-plum" onClick={() => { clearTtsCooldown(); setState((p) => ({ ...p, apiKey: keyDraft.trim() })); setSettingsOpen(false); notify(keyDraft.trim() ? 'AI Live attivato!' : 'Salvato.'); }}>Salva</button>
            </div>
            </details>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
