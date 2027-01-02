export const CONTEXTS = [
  { id: 'all', label: 'Tutti i contesti' },
  { id: 'cibo', label: 'Cibi & Colazione' },
  { id: 'luoghi', label: 'Luoghi & Città' },
  { id: 'slang', label: 'Modi di dire & Slang' },
  { id: 'affetto', label: 'Affetto & Relazioni' },
  { id: 'lavoro', label: 'Lavoro & Routine' },
  { id: 'verbi', label: 'Verbi d’azione' }
];

export const ALPHABET_FAMILIES = [
  {
    name: '01 · Non-connettori (solo a destra)',
    note: '7 lettere chiave che spezzano le parole in blocchi leggibili',
    letters: [
      { ch: 'ا', name: 'Alef', sound: 'ā / a', conn: false, forms: ['ا', 'ا', 'ـا', 'ـا'], exFa: 'آب', exTrans: 'āb', exIt: 'acqua' },
      { ch: 'د', name: 'Dāl', sound: 'd', conn: false, forms: ['د', 'د', 'ـد', 'ـد'], exFa: 'دوست', exTrans: 'dūst', exIt: 'amico' },
      { ch: 'ذ', name: 'Zāl', sound: 'z', conn: false, forms: ['ذ', 'ذ', 'ـذ', 'ـذ'], exFa: 'گذشت', exTrans: 'gozasht', exIt: 'è passato' },
      { ch: 'ر', name: 'Re', sound: 'r', conn: false, forms: ['ر', 'ر', 'ـر', 'ـر'], exFa: 'رفتم', exTrans: 'raftam', exIt: 'sono andato' },
      { ch: 'ز', name: 'Ze', sound: 'z', conn: false, forms: ['ز', 'ز', 'ـز', 'ـز'], exFa: 'عزیزم', exTrans: 'azīzam', exIt: 'tesoro' },
      { ch: 'ژ', name: 'Zhe', sound: 'zh', conn: false, forms: ['ژ', 'ژ', 'ـژ', 'ـژ'], exFa: 'پروژه', exTrans: 'porozhe', exIt: 'progetto' },
      { ch: 'و', name: 'Vāv', sound: 'v / ū / o', conn: false, forms: ['و', 'و', 'ـو', 'ـو'], exFa: 'خونه', exTrans: 'khūneh', exIt: 'casa' }
    ]
  },
  {
    name: '02 · Famiglia Barca',
    note: 'Stessa curva, cambia solo numero e posizione dei punti',
    letters: [
      { ch: 'ب', name: 'Be', sound: 'b', conn: true, forms: ['ب', 'بـ', 'ـبـ', 'ـب'], exFa: 'باشه', exTrans: 'bāshe', exIt: 'va bene' },
      { ch: 'پ', name: 'Pe', sound: 'p', conn: true, forms: ['پ', 'پـ', 'ـپـ', 'ـپ'], exFa: 'پنیر', exTrans: 'panīr', exIt: 'formaggio' },
      { ch: 'ت', name: 'Te', sound: 't', conn: true, forms: ['ت', 'تـ', 'ـتـ', 'ـت'], exFa: 'تهران', exTrans: 'tehrān', exIt: 'Teheran' },
      { ch: 'ث', name: 'Se', sound: 's', conn: true, forms: ['ث', 'ثـ', 'ـثـ', 'ـث'], exFa: 'مثل', exTrans: 'mesl-e', exIt: 'come' }
    ]
  },
  {
    name: '03 · Famiglia Gancio',
    note: 'j · ch · h · kh',
    letters: [
      { ch: 'ج', name: 'Jīm', sound: 'j', conn: true, forms: ['ج', 'جـ', 'ـجـ', 'ـج'], exFa: 'کجا', exTrans: 'kojā', exIt: 'dove' },
      { ch: 'چ', name: 'Che', sound: 'ch', conn: true, forms: ['چ', 'چـ', 'ـچـ', 'ـچ'], exFa: 'چای', exTrans: 'chāy', exIt: 'tè' },
      { ch: 'ح', name: 'He', sound: 'h', conn: true, forms: ['ح', 'حـ', 'ـحـ', 'ـح'], exFa: 'صبح', exTrans: 'sobh', exIt: 'mattina' },
      { ch: 'خ', name: 'Khe', sound: 'kh', conn: true, forms: ['خ', 'خـ', 'ـخـ', 'ـخ'], exFa: 'خوبی', exTrans: 'khūbī', exIt: 'stai bene?' }
    ]
  },
  {
    name: '04 · Famiglia Denti',
    note: 's · sh',
    letters: [
      { ch: 'س', name: 'Sīn', sound: 's', conn: true, forms: ['س', 'سـ', 'ـسـ', 'ـس'], exFa: 'سلام', exTrans: 'salām', exIt: 'ciao' },
      { ch: 'ش', name: 'Shīn', sound: 'sh', conn: true, forms: ['ش', 'شـ', 'ـشـ', 'ـش'], exFa: 'شهر', exTrans: 'shahr', exIt: 'città' }
    ]
  },
  {
    name: '05 · Occhiello & Asta',
    note: 's · z · t',
    letters: [
      { ch: 'ص', name: 'Sād', sound: 's', conn: true, forms: ['ص', 'صـ', 'ـصـ', 'ـص'], exFa: 'صبحانه', exTrans: 'sobhāneh', exIt: 'colazione' },
      { ch: 'ض', name: 'Zād', sound: 'z', conn: true, forms: ['ض', 'ضـ', 'ـضـ', 'ـض'], exFa: 'حاضر', exTrans: 'hāzer', exIt: 'pronto' },
      { ch: 'ط', name: 'Tā', sound: 't', conn: true, forms: ['ط', 'طـ', 'ـطـ', 'ـط'], exFa: 'چطوری', exTrans: 'chetorī', exIt: 'come va?' },
      { ch: 'ظ', name: 'Zā', sound: 'z', conn: true, forms: ['ظ', 'ظـ', 'ـظـ', 'ـظ'], exFa: 'ظهر', exTrans: 'zohr', exIt: 'mezzogiorno' }
    ]
  },
  {
    name: '06 · Occhio & Cerchio',
    note: 'a/e · gh · f · q',
    letters: [
      { ch: 'ع', name: 'Eyn', sound: 'a / e', conn: true, forms: ['ع', 'عـ', 'ـعـ', 'ـع'], exFa: 'عسل', exTrans: 'asal', exIt: 'miele' },
      { ch: 'غ', name: 'Gheyn', sound: 'gh', conn: true, forms: ['غ', 'غـ', 'ـغـ', 'ـغ'], exFa: 'غذا', exTrans: 'ghazā', exIt: 'cibo' },
      { ch: 'ف', name: 'Fe', sound: 'f', conn: true, forms: ['ف', 'فـ', 'ـفـ', 'ـف'], exFa: 'فردا', exTrans: 'fardā', exIt: 'domani' },
      { ch: 'ق', name: 'Ghāf', sound: 'gh', conn: true, forms: ['ق', 'قـ', 'ـقـ', 'ـق'], exFa: 'قهوه', exTrans: 'ghahveh', exIt: 'caffè' }
    ]
  },
  {
    name: '07 · Alta Frequenza',
    note: 'k · g · l · m · n · h · y',
    letters: [
      { ch: 'ک', name: 'Kāf', sound: 'k', conn: true, forms: ['ک', 'کـ', 'ـکـ', 'ـک'], exFa: 'کافه', exTrans: 'kāfe', exIt: 'caffetteria' },
      { ch: 'گ', name: 'Gāf', sound: 'g', conn: true, forms: ['گ', 'گـ', 'ـگـ', 'ـگ'], exFa: 'گرم', exTrans: 'garm', exIt: 'caldo' },
      { ch: 'ل', name: 'Lām', sound: 'l', conn: true, forms: ['ل', 'لـ', 'ـلـ', 'ـل'], exFa: 'لیوان', exTrans: 'livon', exIt: 'bicchiere' },
      { ch: 'م', name: 'Mīm', sound: 'm', conn: true, forms: ['م', 'مـ', 'ـمـ', 'ـم'], exFa: 'مرکز', exTrans: 'markaz', exIt: 'centro' },
      { ch: 'ن', name: 'Nūn', sound: 'n', conn: true, forms: ['ن', 'نـ', 'ـنـ', 'ـن'], exFa: 'نون', exTrans: 'nūn', exIt: 'pane' },
      { ch: 'ه', name: 'He', sound: 'h / -e', conn: true, forms: ['ه', 'هـ', 'ـهـ', 'ـه'], exFa: 'همه', exTrans: 'hameh', exIt: 'tutti' },
      { ch: 'ی', name: 'Ye', sound: 'y / ī', conn: true, forms: ['ی', 'یـ', 'ـیـ', 'ـی'], exFa: 'خیلی', exTrans: 'kheylī', exIt: 'molto' }
    ]
  }
];

export const READING_DRILLS = [
  { ctx: 'cibo', fa: 'قهوه', parts: 'ق + ه + و + ه', trans: 'ghahveh', phon: 'gha-hvè', it: 'Caffè', distractors: ['ghazā', 'ghāshogh', 'gheychī'] },
  { ctx: 'cibo', fa: 'چای', parts: 'چ + ا + ی', trans: 'chāy', phon: 'ciài', it: 'Tè', distractors: ['chī', 'jāy', 'chānd'] },
  { ctx: 'cibo', fa: 'عسل', parts: 'ع + س + ل', trans: 'asal', phon: 'a-sàl', it: 'Miele', distractors: ['asr', 'aslan', 'ālī'] },
  { ctx: 'cibo', fa: 'نون', parts: 'ن + و + ن', trans: 'nūn', phon: 'nùn', it: 'Pane (parlato)', distractors: ['nām', 'nīst', 'nūsh'] },
  { ctx: 'cibo', fa: 'پنیر', parts: 'پ + ن + ی + ر', trans: 'panīr', phon: 'pa-nìr', it: 'Formaggio', distractors: ['payām', 'pesar', 'pūl'] },
  { ctx: 'cibo', fa: 'انار', parts: 'ا + ن + ا + ر', trans: 'anār', phon: 'a-nàr', it: 'Melagrana', distractors: ['āb', 'ardeh', 'asal'] },
  { ctx: 'luoghi', fa: 'خونه', parts: 'خ + و + ن + ه', trans: 'khūneh', phon: 'khu-nè', it: 'Casa (parlato)', distractors: ['khūb', 'khosh', 'khordam'] },
  { ctx: 'luoghi', fa: 'مرکز', parts: 'م + ر + ک + ز', trans: 'markaz', phon: 'mar-kàz', it: 'Centro', distractors: ['mard', 'mīram', 'malāghe'] },
  { ctx: 'luoghi', fa: 'کافه', parts: 'ک + ا + ف + ه', trans: 'kāfe', phon: 'kà-fe', it: 'Caffetteria', distractors: ['kāfer', 'kār', 'ketāb'] },
  { ctx: 'luoghi', fa: 'شهر', parts: 'ش + ه + ر', trans: 'shahr', phon: 'sciàhr', it: 'Città', distractors: ['shab', 'shīshe', 'shod'] },
  { ctx: 'slang', fa: 'باشه', parts: 'ب + ا + ش + ه', trans: 'bāshe', phon: 'bà-sce', it: 'Va bene / Ok', distractors: ['bābā', 'barāt', 'bīrūn'] },
  { ctx: 'slang', fa: 'ایول', parts: 'ا + ی + و + ل', trans: 'ey vāl', phon: 'èi vàl', it: 'Grande! / Figata!', distractors: ['emrūz', 'azīzam', 'ālī'] },
  { ctx: 'slang', fa: 'حتماً', parts: 'ح + ت + م + اً', trans: 'hatman', phon: 'hat-màn', it: 'Certamente!', distractors: ['harf', 'hameh', 'hīchī'] },
  { ctx: 'affetto', fa: 'عزیزم', parts: 'ع + ز + ی + ز + م', trans: 'azīzam', phon: 'a-zì-zam', it: 'Tesoro mio', distractors: ['asal', 'emrūz', 'az'] },
  { ctx: 'affetto', fa: 'دوست', parts: 'د + و + س + ت', trans: 'dūst', phon: 'dùst', it: 'Amico / Amica', distractors: ['dast', 'dīdam', 'dāram'] },
  { ctx: 'affetto', fa: 'جونم', parts: 'ج + و + ن + م', trans: 'jūnam', phon: 'giù-nam', it: 'Vita mia / Dimmi caro', distractors: ['jāy', 'khūnam', 'dūstam'] },
  { ctx: 'lavoro', fa: 'کار', parts: 'ک + ا + ر', trans: 'kār', phon: 'kàr', it: 'Lavoro / Impegno', distractors: ['kāfe', 'ketāb', 'kojā'] },
  { ctx: 'lavoro', fa: 'فردا', parts: 'ف + ر + د + ا', trans: 'fardā', phon: 'far-dà', it: 'Domani', distractors: ['fārsi', 'fanjon', 'film'] },
  { ctx: 'lavoro', fa: 'امروز', parts: 'ا + م + ر + و + ز', trans: 'emrūz', phon: 'em-rùz', it: 'Oggi', distractors: ['dīrūz', 'fardā', 'asr'] },
  { ctx: 'verbi', fa: 'نوشتن', parts: 'ن + و + ش + ت + ن', trans: 'neveshtan', phon: 'ne-vesh-tàn', it: 'Scrivere', distractors: ['raftan', 'khordan', 'didan'] },
  { ctx: 'verbi', fa: 'رفتم', parts: 'ر + ف + ت + م', trans: 'raftam', phon: 'raf-tàm', it: 'Sono andato', distractors: ['mīram', 'didam', 'khordam'] },
  { ctx: 'verbi', fa: 'دیدم', parts: 'د + ی + د + م', trans: 'didam', phon: 'dì-dam', it: 'Ho visto', distractors: ['dāram', 'dūst', 'raftam'] },
  { ctx: 'verbi', fa: 'می‌خوام', parts: 'م + ی + خ + و + ا + م', trans: 'mikhām', phon: 'mi-khàm', it: 'Voglio', distractors: ['mikhoram', 'mīram', 'migam'] }
];

export const SUBJECTS = [
  { id: 'man', label: 'Man', it: 'Io', fa: 'من', endPres: 'am', endPast: 'am', endFa: 'م' },
  { id: 'to', label: 'To', it: 'Tu', fa: 'تو', endPres: 'ī', endPast: 'ī', endFa: 'ی' },
  { id: 'u', label: 'Ū', it: 'Lui/Lei', fa: 'او', endPresSpoken: 'e', endPresStd: 'ad', endPast: '', endFaPres: 'د', endFaPast: '' },
  { id: 'ma', label: 'Mā', it: 'Noi', fa: 'ما', endPres: 'īm', endPast: 'īm', endFa: 'یم' }
];

export const TIME_MARKERS = [
  { id: 'none', spoken: '', std: '', fa: '', it: '' },
  { id: 'emruz', spoken: 'Emrūz', std: 'Emrūz', fa: 'امروز', it: 'Oggi' },
  { id: 'diruz', spoken: 'Dīrūz', std: 'Dīrūz', fa: 'دیروز', it: 'Ieri' },
  { id: 'farda', spoken: 'Fardā', std: 'Fardā', fa: 'فردا', it: 'Domani' },
  { id: 'badaz', spoken: "Ba'd az zohr", std: "Ba'd az zohr", fa: 'بعد از ظهر', it: 'Nel pomeriggio' },
  { id: 'alan', spoken: 'Alān', std: 'Alān', fa: 'الان', it: 'Adesso' }
];

export const VERBS = [
  { id: 'khordan', ctx: ['cibo', 'verbi'], inf: 'Khordan', meaning: 'mangiare / bere', presSpoken: 'khor', presStd: 'khor', past: 'khord', faPres: 'خور', faPast: 'خورد',
    itPres: { man: 'prendo/mangio', to: 'prendi', u: 'prende', ma: 'prendiamo' }, itPast: { man: 'ho preso', to: 'hai preso', u: 'ha preso', ma: 'abbiamo preso' },
    objects: [
      { id: 'ghahveh', spoken: 'ghahveh', std: 'ghahveh', fa: 'قهوه', it: 'un caffè' },
      { id: 'chaypor', spoken: 'chāy-e por-rang', std: 'chāy-e por-rang', fa: 'چای پررنگ', it: 'un tè forte/carico' },
      { id: 'chaykam', spoken: 'chāy-e kam-rang', std: 'chāy-e kam-rang', fa: 'چای کم‌رنگ', it: 'un tè leggero/scarico' },
      { id: 'resturan', spoken: 'ghazā tū restūrān', std: 'ghazā dar restūrān', fa: 'غذا تو رستوران', it: 'al ristorante' },
      { id: 'sobh', spoken: 'sobhāneh', std: 'sobhāneh', fa: 'صبحانه', it: 'colazione' },
      { id: 'nun', spoken: 'nūn o panīr', std: 'nān va panīr', fa: 'نون و پنیر', it: 'pane e formaggio' }
    ]
  },
  { id: 'khastan', ctx: ['cibo', 'slang', 'verbi'], inf: 'Khāstan', meaning: 'volere', presSpoken: 'khā', presStd: 'khāh', past: 'khāst', faPres: 'خوا', faPast: 'خواست',
    itPres: { man: 'voglio', to: 'vuoi', u: 'vuole', ma: 'vogliamo' }, itPast: { man: 'volevo', to: 'volevi', u: 'voleva', ma: 'volevamo' },
    objects: [
      { id: 'yeghahveh', spoken: 'ye ghahveh', std: 'yek ghahveh', fa: 'یه قهوه', it: 'un caffè' },
      { id: 'chaykam', spoken: 'ye chāy-e kam-rang', std: 'yek chāy-e kam-rang', fa: 'یه چای کم‌رنگ', it: 'un tè leggero' },
      { id: 'chaypor', spoken: 'ye chāy-e por-rang', std: 'yek chāy-e por-rang', fa: 'یه چای پررنگ', it: 'un tè forte' },
      { id: 'livon', spoken: 'ye livon āb', std: 'yek līvān āb', fa: 'یه لیوان آب', it: "un bicchiere d'acqua" },
      { id: 'farsi', spoken: 'fārsi yād begīram', std: 'fārsi yād begīram', fa: 'فارسی یاد بگیرم', it: 'imparare il Farsi' }
    ]
  },
  { id: 'raftan', ctx: ['luoghi', 'lavoro', 'verbi'], inf: 'Raftan', meaning: 'andare', presSpoken: 'r', presStd: 'rav', past: 'raft', faPres: 'ر', faPast: 'رفت',
    itPres: { man: 'vado', to: 'vai', u: 'va', ma: 'andiamo' }, itPast: { man: 'sono andato', to: 'sei andato', u: 'è andato', ma: 'siamo andati' },
    objects: [
      { id: 'daftar', spoken: 'daftar', std: 'be daftar', fa: 'دفتر', it: 'in ufficio' },
      { id: 'resturan', spoken: 'restūrān', std: 'be restūrān', fa: 'رستوران', it: 'al ristorante' },
      { id: 'kafe', spoken: 'kāfe', std: 'be kāfeh', fa: 'کافه', it: 'al caffè' },
      { id: 'sinema', spoken: 'sīnemā', std: 'be sīnemā', fa: 'سینما', it: 'al cinema' },
      { id: 'markaz', spoken: 'markaz-e shahr', std: 'be markaz-e shahr', fa: 'مرکز شهر', it: 'in centro' },
      { id: 'khuneh', spoken: 'khūneh', std: 'be khāneh', fa: 'خونه', it: 'a casa' }
    ]
  },
  { id: 'umadan', ctx: ['luoghi', 'affetto', 'verbi'], inf: 'Ūmadan', meaning: 'venire', presSpoken: 'yā', presStd: 'āy', past: 'ūmad', faPres: 'یا', faPast: 'اومد',
    itPres: { man: 'vengo', to: 'vieni', u: 'viene', ma: 'veniamo' }, itPast: { man: 'sono venuto', to: 'sei venuto', u: 'è venuto', ma: 'siamo venuti' },
    objects: [
      { id: 'pishet', spoken: 'pīshet', std: 'pīsh-e to', fa: 'پیشت', it: 'da te' },
      { id: 'khuneh', spoken: 'khūneh', std: 'be khāneh', fa: 'خونه', it: 'a casa' },
      { id: 'resturan', spoken: 'restūrān', std: 'be restūrān', fa: 'رستوران', it: 'al ristorante' },
      { id: 'daftar', spoken: 'daftar', std: 'be daftar', fa: 'دفتر', it: 'in ufficio' }
    ]
  },
  { id: 'bargashtan', ctx: ['luoghi', 'lavoro', 'verbi'], inf: 'Bargashtan', meaning: 'tornare', compoundPrefix: 'bar', compoundJoin: true, compoundFa: 'بر', presSpoken: 'gard', presStd: 'gard', past: 'gasht', faPres: 'گرد', faPast: 'گشت',
    itPres: { man: 'torno', to: 'torni', u: 'torna', ma: 'torniamo' }, itPast: { man: 'sono tornato', to: 'sei tornato', u: 'è tornato', ma: 'siamo tornati' },
    objects: [
      { id: 'khuneh', spoken: 'khūneh', std: 'be khāneh', fa: 'خونه', it: 'a casa' },
      { id: 'azdaftar', spoken: 'az daftar', std: 'az daftar', fa: 'از دفتر', it: "dall'ufficio" },
      { id: 'azkar', spoken: 'az sar-e kār', std: 'az sar-e kār', fa: 'از سر کار', it: 'dal lavoro' }
    ]
  },
  { id: 'didan', ctx: ['affetto', 'luoghi', 'verbi'], inf: 'Didan', meaning: 'guardare / vedere', presSpoken: 'bin', presStd: 'bin', past: 'did', faPres: 'بین', faPast: 'دید',
    itPres: { man: 'guardo/vedo', to: 'guardi/vedi', u: 'guarda/vede', ma: 'guardiamo/vediamo' }, itPast: { man: 'ho visto', to: 'hai visto', u: 'ha visto', ma: 'abbiamo visto' },
    objects: [
      { id: 'film', spoken: 'fīlm', std: 'fīlm', fa: 'فیلم', it: 'un film' },
      { id: 'seryal', spoken: 'seryāl', std: 'seryāl', fa: 'سریال', it: 'una serie' },
      { id: 'dustd', spoken: 'dūst-dokhtaram-o', std: 'dūst-dokhtaram rā', fa: 'دوست‌دخترم رو', it: 'la mia ragazza' },
      { id: 'dust', spoken: 'dūstam-o', std: 'dūstam rā', fa: 'دوستم رو', it: 'il mio amico' }
    ]
  },
  { id: 'karkardan', ctx: ['lavoro', 'verbi'], inf: 'Kār kardan', meaning: 'lavorare', compoundPrefix: 'kār', compoundFa: 'کار', presSpoken: 'kon', presStd: 'kon', past: 'kard', faPres: 'کن', faPast: 'کرد',
    itPres: { man: 'lavoro', to: 'lavori', u: 'lavora', ma: 'lavoriamo' }, itPast: { man: 'ho lavorato', to: 'hai lavorato', u: 'ha lavorato', ma: 'abbiamo lavorato' },
    objects: [
      { id: 'daftar', spoken: 'tū daftar', std: 'dar daftar', fa: 'تو دفتر', it: 'in ufficio' },
      { id: 'khuneh', spoken: 'az khūneh', std: 'az khāneh', fa: 'از خونه', it: 'da casa' },
      { id: 'prozhe', spoken: 'rū-ye prozhe', std: 'rū-ye prozhe', fa: 'روی پروژه', it: 'sul progetto' }
    ]
  },
  { id: 'kharidan', ctx: ['cibo', 'luoghi', 'verbi'], inf: 'Kharīdan', meaning: 'comprare', presSpoken: 'khar', presStd: 'khar', past: 'kharīd', faPres: 'خر', faPast: 'خرید',
    itPres: { man: 'compro', to: 'compri', u: 'compra', ma: 'compriamo' }, itPast: { man: 'ho comprato', to: 'hai comprato', u: 'ha comprato', ma: 'abbiamo comprato' },
    objects: [
      { id: 'nun', spoken: 'nūn-e tāzeh', std: 'nān-e tāzeh', fa: 'نون تازه', it: 'pane fresco' },
      { id: 'ghahveh', spoken: 'ghahveh', std: 'ghahveh', fa: 'قهوه', it: 'del caffè' },
      { id: 'bilit', spoken: 'bīlīt-e sīnemā', std: 'bīlīt-e sīnemā', fa: 'بلیط سینما', it: 'i biglietti del cinema' }
    ]
  },
  { id: 'gushdadan', ctx: ['slang', 'affetto', 'verbi'], inf: 'Gūsh dādan', meaning: 'ascoltare', compoundPrefix: 'gūsh', compoundFa: 'گوش', presSpoken: 'd', presStd: 'dah', past: 'dād', faPres: 'د', faPast: 'داد',
    itPres: { man: 'ascolto', to: 'ascolti', u: 'ascolta', ma: 'ascoltiamo' }, itPast: { man: 'ho ascoltato', to: 'hai ascoltato', u: 'ha ascoltato', ma: 'abbiamo ascoltato' },
    objects: [
      { id: 'muzik', spoken: 'mūzīk', std: 'mūsīghī', fa: 'موزیک', it: 'musica' },
      { id: 'padkest', spoken: 'pādkest', std: 'pādkest', fa: 'پادکست', it: 'un podcast' },
      { id: 'harf', spoken: 'be harfet', std: 'be harf-e to', fa: 'به حرفت', it: 'quello che dici' }
    ]
  },
  { id: 'dustdashtan', ctx: ['affetto', 'cibo'], inf: 'Dūst dāshtan', meaning: 'amare / piacere', noMi: true, compoundPrefix: 'dūst', compoundFa: 'دوست', presSpoken: 'dār', presStd: 'dār', past: 'dāsht', faPres: 'دار', faPast: 'داشت',
    itPres: { man: 'amo / mi piace', to: 'ami', u: 'ama', ma: 'amiamo' }, itPast: { man: 'amavo', to: 'amavi', u: 'amava', ma: 'amavamo' },
    objects: [
      { id: 'to', spoken: 'to-ro', std: 'to rā', fa: 'تو رو', it: 'te' },
      { id: 'ghahveh', spoken: 'ghahveh', std: 'ghahveh', fa: 'قهوه', it: 'il caffè' },
      { id: 'farsi', spoken: 'fārsi-o', std: 'fārsi rā', fa: 'فارسی رو', it: 'il Farsi' }
    ]
  },
  { id: 'dashtan', ctx: ['lavoro', 'slang', 'verbi'], inf: 'Dāshtan', meaning: 'avere (no mi-)', noMi: true, presSpoken: 'dār', presStd: 'dār', past: 'dāsht', faPres: 'دار', faPast: 'داشت',
    itPres: { man: 'ho', to: 'hai', u: 'ha', ma: 'abbiamo' }, itPast: { man: 'avevo', to: 'avevi', u: 'aveva', ma: 'avevamo' },
    objects: [
      { id: 'kar', spoken: 'kār', std: 'kār', fa: 'کار', it: 'lavoro / da fare' },
      { id: 'vaght', spoken: 'vaght', std: 'vaght', fa: 'وقت', it: 'tempo' }
    ]
  },
  { id: 'zangzadan', ctx: ['lavoro', 'affetto', 'verbi'], inf: 'Zang zadan', meaning: 'chiamare', compoundPrefix: 'zang', compoundFa: 'زنگ', presSpoken: 'zan', presStd: 'zan', past: 'zad', faPres: 'زن', faPast: 'زد',
    itPres: { man: 'chiamo', to: 'chiami', u: 'chiama', ma: 'chiamiamo' }, itPast: { man: 'ho chiamato', to: 'hai chiamato', u: 'ha chiamato', ma: 'abbiamo chiamato' },
    objects: [
      { id: 'behet', spoken: 'behet', std: 'be to', fa: 'بهت', it: 'te (ti)' },
      { id: 'behesh', spoken: 'behesh', std: 'be ū', fa: 'بهش', it: 'lui/lei' }
    ]
  },
  { id: 'harfzadan', ctx: ['slang', 'affetto', 'verbi'], inf: 'Harf zadan', meaning: 'parlare', compoundPrefix: 'harf', compoundFa: 'حرف', presSpoken: 'zan', presStd: 'zan', past: 'zad', faPres: 'زن', faPast: 'زد',
    itPres: { man: 'parlo', to: 'parli', u: 'parla', ma: 'parliamo' }, itPast: { man: 'ho parlato', to: 'hai parlato', u: 'ha parlato', ma: 'abbiamo parlato' },
    objects: [
      { id: 'farsi', spoken: 'fārsi', std: 'fārsi', fa: 'فارسی', it: 'in Farsi' },
      { id: 'badust', spoken: 'bā dūst-dokhtaram', std: 'bā dūst-dokhtaram', fa: 'با دوست‌دخترم', it: 'con la mia ragazza' }
    ]
  },
  { id: 'neveshtan', ctx: ['lavoro', 'verbi'], inf: 'Neveshtan', meaning: 'scrivere', presSpoken: 'nevis', presStd: 'nevis', past: 'nevesht', faPres: 'نویس', faPast: 'نوشت',
    itPres: { man: 'scrivo', to: 'scrivi', u: 'scrive', ma: 'scriviamo' }, itPast: { man: 'ho scritto', to: 'hai scritto', u: 'ha scritto', ma: 'abbiamo scritto' },
    objects: [
      { id: 'ketab', spoken: 'ketāb', std: 'ketāb', fa: 'کتاب', it: 'un libro' },
      { id: 'payam', spoken: 'payām', std: 'payām', fa: 'پیام', it: 'un messaggio' }
    ]
  },
  { id: 'goftan', ctx: ['slang', 'verbi'], inf: 'Goftan', meaning: 'dire', presSpoken: 'g', presStd: 'gūy', past: 'goft', faPres: 'گ', faPast: 'گفت',
    itPres: { man: 'dico', to: 'dici', u: 'dice', ma: 'diciamo' }, itPast: { man: 'ho detto', to: 'hai detto', u: 'ha detto', ma: 'abbiamo detto' },
    objects: [
      { id: 'rast', spoken: 'rāstesh-o', std: 'rāst-ash rā', fa: 'راستش رو', it: 'la verità' },
      { id: 'behet', spoken: 'behet', std: 'be to', fa: 'بهت', it: 'a te' }
    ]
  },
  { id: 'fahmidan', ctx: ['slang', 'lavoro', 'verbi'], inf: 'Fahmīdan', meaning: 'capire', presSpoken: 'fahm', presStd: 'fahm', past: 'fahmīd', faPres: 'فهم', faPast: 'فهمید',
    itPres: { man: 'capisco', to: 'capisci', u: 'capisce', ma: 'capiamo' }, itPast: { man: 'ho capito', to: 'hai capito', u: 'ha capito', ma: 'abbiamo capito' },
    objects: [
      { id: 'khub', spoken: 'khūb', std: 'khūb', fa: 'خوب', it: 'bene' },
      { id: 'ino', spoken: 'īn-o', std: 'īn rā', fa: 'این رو', it: 'questo' }
    ]
  }
];

export const INITIAL_LEXICON = [
  { id: 's1', ctx: 'slang', lvl: 1, spoken: 'bāshe', phon: 'bà-sce', std: 'bāshad', fa: 'باشه', it: 'Va bene / Ok', lit: 'forma parlata onnipresente per "ok"', mastery: 1 },
  { id: 's2', ctx: 'slang', lvl: 1, spoken: 'hatman', phon: 'hat-màn', std: 'hatman', fa: 'حتماً', it: 'Certamente!', lit: 'conferma calorosa quotidiana', mastery: 0 },
  { id: 's3', ctx: 'slang', lvl: 2, spoken: 'damet garm', phon: 'da-mèt gàrm', std: 'dam-at garm', fa: 'دمت گرم', it: 'Grande! / Grazie mille', lit: '"che il tuo respiro resti caldo"', mastery: 0 },
  { id: 's4', ctx: 'slang', lvl: 2, spoken: 'khaste nabāshī', phon: 'khas-tè na-bà-scì', std: 'khasteh nabāshīd', fa: 'خسته نباشی', it: 'Buon lavoro / Grazie per la fatica', lit: '"che tu non sia stanco" — formula chiave in Iran', mastery: 0 },
  { id: 's5', ctx: 'slang', lvl: 2, spoken: 'bīkhīyāl', phon: 'bi-khi-yàl', std: 'bī-khīyāl', fa: 'بی‌خیال', it: 'Lascia perdere', lit: 'bī (senza) + khīyāl (pensiero)', mastery: 0 },
  { id: 's6', ctx: 'slang', lvl: 2, spoken: 'kheylī khosh gozasht', phon: 'khei-lì khòsh go-zàsht', std: 'kheylī khosh gozasht', fa: 'خیلی خوش گذشت', it: 'È andata benissimo', lit: 'molto bene è passato', mastery: 0 },
  { id: 's7', ctx: 'slang', lvl: 2, spoken: 'chī shod?', phon: 'cì sciòd', std: 'che shod?', fa: 'چی شد؟', it: 'Cos’è successo?', lit: 'chī (cosa) + shod (è diventato)', mastery: 0 },
  { id: 's8', ctx: 'slang', lvl: 2, spoken: 'ey vāl!', phon: 'èi vàl', std: 'ey vāl', fa: 'ایول', it: 'Bravo! / Figata!', lit: 'slang tehraniano contemporaneo', mastery: 0 },
  { id: 's9', ctx: 'slang', lvl: 3, spoken: 'ghābel nadāre', phon: 'gha-bèl na-dà-re', std: 'ghābel nadārad', fa: 'قابل نداره', it: 'Offro io / Non c’è di che', lit: 'ta\'ārof: "non ha valore rispetto a te"', mastery: 0 },
  { id: 's10', ctx: 'slang', lvl: 2, spoken: 'vāghe\'an?', phon: 'va-ghe-àn', std: 'vāghe\'an?', fa: 'واقعاً؟', it: 'Davvero? / Sul serio?', lit: 'reazione naturale nei dialoghi', mastery: 0 },
  { id: 's11', ctx: 'slang', lvl: 1, spoken: 'che khabare?', phon: 'ce kha-ba-rè', std: 'che khabar ast?', fa: 'چه خبره؟', it: 'Che succede? / Che novità?', lit: 'attacco classico tra amici', mastery: 1 },
  { id: 's12', ctx: 'slang', lvl: 1, spoken: 'chī kār mīkonī?', phon: 'cì kàr mi-ko-nì?', std: 'che kār mīkonī?', fa: 'چی کار می‌کنی؟', it: 'Cosa stai facendo?', lit: 'domanda quotidiana (risposta con dāram + mi-...)', mastery: 0 },
  { id: 's13', ctx: 'slang', lvl: 1, spoken: 'dāram fīlm mībīnam', phon: 'da-ràm fìlm mi-bì-nam', std: 'dāram fīlm mībīnam', fa: 'دارم فیلم می‌بینم', it: 'Sto guardando un film', lit: 'presente progressivo parlato: dāram + mi-bīnam', mastery: 0 },
  { id: 'c1', ctx: 'cibo', lvl: 1, spoken: 'sobhāneh', phon: 'sob-ha-nè', std: 'sobhāneh', fa: 'صبحانه', it: 'Colazione', lit: 'sobh (mattina) + -āneh', mastery: 2 },
  { id: 'c2', ctx: 'cibo', lvl: 1, spoken: 'nūn o panīr', phon: 'nùn o pa-nìr', std: 'nān va panīr', fa: 'نون و پنیر', it: 'Pane e formaggio', lit: 'ā → ū (nūn); va → o', mastery: 2 },
  { id: 'c3', ctx: 'cibo', lvl: 1, spoken: 'chāy o morabbā', phon: 'ciài o mo-rab-bà', std: 'chāy va morabbā', fa: 'چای و مربا', it: 'Tè e marmellata', lit: 'colazione persiana classica', mastery: 2 },
  { id: 'c4', ctx: 'cibo', lvl: 1, spoken: 'ghahveh', phon: 'gha-hvè', std: 'ghahveh', fa: 'قهوه', it: 'Caffè', lit: 'ye ghahveh mikhām', mastery: 1 },
  { id: 'c5', ctx: 'cibo', lvl: 1, spoken: 'fanjon / livon-e āb', phon: 'fan-giòn / li-vòn-e àb', std: 'fanjān / līvān-e āb', fa: 'فنجون / لیوان آب', it: 'Tazzina / Bicchiere d’acqua', lit: 'ā → o nel tehraniano', mastery: 1 },
  { id: 'c6', ctx: 'cibo', lvl: 1, spoken: 'asal / ardeh', phon: 'a-sàl / ar-dè', std: 'asal / ardeh', fa: 'عسل / ارده', it: 'Miele / Tahina di sesamo', lit: 'dal tuo archivio colazione', mastery: 1 },
  { id: 'c7', ctx: 'cibo', lvl: 2, spoken: 'gorosname', phon: 'go-ros-na-mè', std: 'gorosneh-am ast', fa: 'گرسنمه', it: 'Ho fame', lit: 'gorosneh + -am + -e', mastery: 0 },
  { id: 'c8', ctx: 'cibo', lvl: 2, spoken: 'khoshmazze-st!', phon: 'khosh-maz-zèst', std: 'khoshmazzeh ast', fa: 'خوشمزه‌ست', it: 'È buonissimo!', lit: 'khosh (buono) + mazze (gusto)', mastery: 0 },
  { id: 'c9', ctx: 'cibo', lvl: 2, spoken: 'nūsh-e jān', phon: 'nùsh-e giàn', std: 'nūsh-e jān', fa: 'نوش جان', it: 'Buon appetito / Alla salute', lit: '"nettare per l’anima"', mastery: 0 },
  { id: 'c10', ctx: 'cibo', lvl: 1, spoken: 'kam-rang', phon: 'kàm-ràng', std: 'kam-rang', fa: 'کم‌رنگ', it: 'Leggero / scarico / chiaro (tè o colore)', lit: 'kam (poco) + rang (colore) — es. chāy-e kam-rang', mastery: 0 },
  { id: 'c11', ctx: 'cibo', lvl: 1, spoken: 'por-rang', phon: 'pòr-ràng', std: 'por-rang', fa: 'پررنگ', it: 'Forte / carico / intenso (tè o colore)', lit: 'por (pieno) + rang (colore) — es. chāy-e por-rang', mastery: 0 },
  { id: 'c12', ctx: 'cibo', lvl: 2, spoken: 'rang-o-rū / khosh-rang', phon: 'ràng-o-rù / khòsh-ràng', std: 'rang-o-rū / khosh-rang', fa: 'رنگ و رو / خوش‌رنگ', it: 'Colorito / bel colore vivace', lit: 'colloquiale per il colorito del viso o di un piatto/tè', mastery: 0 },
  { id: 'l1', ctx: 'luoghi', lvl: 1, spoken: 'markaz-e shahr', phon: 'mar-kàz-e sciàhr', std: 'markaz-e shahr', fa: 'مرکز شهر', it: 'Centro città', lit: 'markaz + -e (di) + shahr', mastery: 1 },
  { id: 'l2', ctx: 'luoghi', lvl: 1, spoken: 'khūneh', phon: 'khu-nè', std: 'khāneh', fa: 'خونه', it: 'Casa', lit: 'khāneh → khūneh nel parlato', mastery: 1 },
  { id: 'l3', ctx: 'luoghi', lvl: 2, spoken: 'rāh oftādam', phon: 'ràh of-ta-dàm', std: 'rāh oftādam', fa: 'راه افتادم', it: 'Sono partito / In strada', lit: 'rāh (strada) + oftādam', mastery: 0 },
  { id: 'l4', ctx: 'luoghi', lvl: 2, spoken: 'tū rāham', phon: 'tù rà-ham', std: 'dar rāh hastam', fa: 'تو راهم', it: 'Sto arrivando', lit: 'tū (in) + rāh + -am', mastery: 0 },
  { id: 'l5', ctx: 'luoghi', lvl: 2, spoken: 'bīrūn berīm', phon: 'bi-rùn be-rìm', std: 'bīrūn beravīm', fa: 'بیرون بریم', it: 'Usciamo!', lit: 'bīrūn (fuori) + berīm', mastery: 0 },
  { id: 'l6', ctx: 'luoghi', lvl: 1, spoken: 'daftar', phon: 'daf-tàr', std: 'daftar', fa: 'دفتر', it: 'Ufficio / Studio', lit: 'mīram daftar = vado in ufficio', mastery: 0 },
  { id: 'l7', ctx: 'luoghi', lvl: 1, spoken: 'restūrān', phon: 'res-tu-ràn', std: 'restūrān', fa: 'رستوران', it: 'Ristorante', lit: 'berīm restūrān = andiamo al ristorante', mastery: 0 },
  { id: 'l8', ctx: 'luoghi', lvl: 1, spoken: 'sīnemā', phon: 'si-ne-mà', std: 'sīnemā', fa: 'سینما', it: 'Cinema', lit: 'bīlīt-e sīnemā = biglietto del cinema', mastery: 0 },
  { id: 'a1', ctx: 'affetto', lvl: 1, spoken: 'delam barāt tang shode, azīzam', phon: 'de-làm ba-ràt tàng scio-dè', std: 'delam barāye to tang shodeh', fa: 'دلم برات تنگ شده عزیزم', it: 'Mi manchi, tesoro', lit: '"il mio cuore si è stretto per te"', mastery: 1 },
  { id: 'a2', ctx: 'affetto', lvl: 1, spoken: 'dastat dard nakone', phon: 'das-tàt dàrd na-ko-nè', std: 'dastat dard nakonad', fa: 'دستت درد نکنه', it: 'Grazie mille', lit: '"che la tua mano non provi dolore"', mastery: 1 },
  { id: 'a3', ctx: 'affetto', lvl: 1, spoken: 'to ham salām beresūn', phon: 'to hàm sa-làm be-re-sùn', std: 'to ham salām beresān', fa: 'تو هم سلام برسون', it: 'Ricambia i saluti anche tu', lit: 'beresūn = fa’ arrivare', mastery: 1 },
  { id: 'a4', ctx: 'affetto', lvl: 2, spoken: 'dūset dāram', phon: 'du-sèt dà-ram', std: 'dūstat dāram', fa: 'دوستت دارم', it: 'Ti voglio bene / Ti amo', lit: 'dūst + -et + dāram', mastery: 0 },
  { id: 'a5', ctx: 'affetto', lvl: 3, spoken: 'ghorbūnet beram', phon: 'ghor-bu-nèt be-ràm', std: 'ghorbānat beravam', fa: 'قربونت برم', it: 'Tesoro / Grazie di cuore', lit: 'espressione affettuosa iconica', mastery: 0 },
  { id: 'a6', ctx: 'affetto', lvl: 2, spoken: 'movāzeb-e khodet bāsh', phon: 'mo-va-zèb-e kho-dèt bàsh', std: 'movāzeb-e khodat bāsh', fa: 'مواظب خودت باش', it: 'Abbi cura di te', lit: 'saluto affettuoso di chiusura', mastery: 0 },
  { id: 'w1', ctx: 'lavoro', lvl: 1, spoken: 'sar-e kāram', phon: 'sa-r-e kà-ram', std: 'sar-e kār hastam', fa: 'سر کارم', it: 'Sono al lavoro', lit: 'sar-e kār + -am', mastery: 0 },
  { id: 'w2', ctx: 'lavoro', lvl: 1, spoken: 'kār dāram', phon: 'kàr dà-ram', std: 'kār dāram', fa: 'کار دارم', it: 'Sono impegnato / Ho da fare', lit: 'dāshtan senza mi-', mastery: 0 },
  { id: 'w3', ctx: 'lavoro', lvl: 2, spoken: 'vaght nadāram', phon: 'vàght na-dà-ram', std: 'vaght nadāram', fa: 'وقت ندارم', it: 'Non ho tempo', lit: 'na-dār-am', mastery: 0 },
  { id: 'w4', ctx: 'lavoro', lvl: 2, spoken: 'behet zang mizanam', phon: 'be-hèt zàng mi-za-nàm', std: 'be to zang mizanam', fa: 'بهت زنگ می‌زنم', it: 'Ti chiamo dopo', lit: 'verbo composto zang zadan', mastery: 0 },
  { id: 'v1', ctx: 'verbi', lvl: 1, spoken: 'mīram / raftam', phon: 'mì-ram / raf-tàm', std: 'mīravam / raftam', fa: 'می‌رم / رفتم', it: 'Vado / Sono andato', lit: 'raftan (presente contratto)', mastery: 2 },
  { id: 'v2', ctx: 'verbi', lvl: 1, spoken: 'mibinam / didam', phon: 'mi-bì-nam / dì-dam', std: 'mībīnam / dīdam', fa: 'می‌بینم / دیدم', it: 'Vedo / Ho visto', lit: 'didan', mastery: 1 },
  { id: 'v3', ctx: 'verbi', lvl: 2, spoken: 'mikhām / khāstam', phon: 'mi-khàm / khas-tàm', std: 'mīkhāham / khāstam', fa: 'می‌خوام / خواستم', it: 'Voglio / Volevo', lit: 'khāstan (parlato)', mastery: 0 },
  { id: 'v4', ctx: 'verbi', lvl: 2, spoken: 'migam / goftam', phon: 'mì-gam / gof-tàm', std: 'mīgūyam / goftam', fa: 'می‌گم / گفتم', it: 'Dico / Ho detto', lit: 'goftan (parlato)', mastery: 0 }
];

export const QUIZ_BANK = [
  { id: 'q1', lvl: 1, tag: 'Negazione · Passato', it: 'Non ho scritto un libro.', fa: 'من کتاب ننوشتم', tokens: ['Man', 'ketāb', 'naneveshtam'], distractors: ['neminevisam', 'neveshtam'], accept: ['man ketab naneveshtam', 'ketab naneveshtam'], acceptFa: ['من کتاب ننوشتم', 'کتاب ننوشتم'], hint: 'Man + ketāb + na-nevesht-am.', explain: 'Al passato la negazione è "na-" direttamente sulla radice passata.' },
  { id: 'q2', lvl: 1, tag: 'Negazione · Presente', it: 'Oggi non vado in centro.', fa: 'امروز من مرکز شهر نمی‌رم', tokens: ['Emrūz', 'man', 'markaz-e shahr', 'nemiram'], distractors: ['naraftam', 'miram'], accept: ['emruz man markaz-e shahr nemiram', 'emruz markaz-e shahr nemiram', 'man emruz markaz-e shahr nemiram'], acceptFa: ['امروز من مرکز شهر نمیرم', 'امروز مرکز شهر نمی‌رم'], hint: 'Presente negativo: ne- + mi- + r + -am → nemiram.', explain: 'Davanti a "mi-" la negazione è sempre "ne-": ne-mi-ram.' },
  { id: 'q3', lvl: 1, tag: 'Passato · Affetto', it: 'Ho visto la mia ragazza.', fa: 'من دوست‌دخترم رو دیدم', tokens: ['Man', 'dūst-dokhtaram-o', 'didam'], distractors: ['mibinam', 'raftam'], accept: ['man dust-dokhtaram-o didam', 'dust-dokhtaram-o didam'], acceptFa: ['من دوست دخترم رو دیدم', 'دوست دخترم رو دیدم'], hint: 'Didan al passato: did + -am.', explain: 'Il suffisso parlato "-o" (std "rā") marca l’oggetto definito.' },
  { id: 'q4', lvl: 2, tag: 'Verbo Dāshtan', it: 'Adesso non ho tempo.', fa: 'الان وقت ندارم', tokens: ['Alān', 'vaght', 'nadāram'], distractors: ['nemidaram', 'dāram'], accept: ['alan vaght nadaram', 'alan man vaght nadaram'], acceptFa: ['الان وقت ندارم', 'الان من وقت ندارم'], hint: 'Dāshtan non usa mai mi-: solo na-dār-am.', explain: 'Dāshtan al presente rifiuta "mi-": affermativo dāram, negativo nadāram.' },
  { id: 'q5', lvl: 2, tag: 'Al caffè · Volere', it: 'Voglio un caffè.', fa: 'من یه قهوه می‌خوام', tokens: ['Man', 'ye ghahveh', 'mikhām'], distractors: ['khordam', 'nemikhām'], accept: ['man ye ghahveh mikham', 'ye ghahveh mikham', 'ghahveh mikham'], acceptFa: ['من یه قهوه می‌خوام', 'یه قهوه می‌خوام'], hint: 'Khāstan parlato: mi-khā-m.', explain: 'Nel parlato mīkhāham si contrae sempre in mikhām.' },
  { id: 'q6', lvl: 2, tag: 'Verbo composto', it: 'Ti chiamo dopo.', fa: 'بعداً بهت زنگ می‌زنم', tokens: ["Ba'dan", 'behet', 'zang', 'mizanam'], distractors: ['zang zadam', 'nemizanam'], accept: ["ba'dan behet zang mizanam", 'badan behet zang mizanam'], acceptFa: ['بعدا بهت زنگ می‌زنم', 'بعداً بهت زنگ میزنم'], hint: "Ba'dan + behet + zang mizanam.", explain: 'Nei verbi composti "mi-" va solo sul verbo finale.' },
  { id: 'q7', lvl: 2, tag: 'Passato · Lavoro', it: 'Sono tornato a casa dal lavoro.', fa: 'از سر کار خونه برگشتم', tokens: ['Az sar-e kār', 'khūneh', 'bargashtam'], distractors: ['barmigardam', 'naraftam'], accept: ['az sar-e kar khuneh bargashtam', 'man az sar-e kar khuneh bargashtam'], acceptFa: ['از سر کار خونه برگشتم'], hint: 'Az sar-e kār + khūneh + bar-gasht-am.', explain: 'Bargashtan: passato bargashtam, presente barmigardam.' }
];

export const OFFLINE_DIALOGUES = {
  all: [
    { fa: 'سلام! امروز چه کار کردی؟', trans: 'Salām! Emrūz che kār kardī?', phon: 'sa-làm · em-rùz ce kàr kar-dì?', it: 'Ciao! Cosa hai fatto oggi?', kw: ['raftam', 'didam', 'kardam', 'khordam', 'رفتم', 'دیدم'], model: 'Emrūz man markaz-e shahr raftam.', modelFa: 'امروز من مرکز شهر رفتم.', modelIt: 'Sì, oggi sono andato in centro.' },
    { fa: 'عالی! دوست‌دخترت رو دیدی؟', trans: 'Ālī! Dūst-dokhtaret-o dīdī?', phon: 'a-lì · dust-dokh-ta-rèt-o di-dì?', it: 'Ottimo! Hai visto la tua ragazza?', kw: ['didam', 'are', 'دیدم', 'آره'], model: 'Āre, man dūst-dokhtaram-o didam!', modelFa: 'آره، من دوست‌دخترم رو دیدم!', modelIt: 'Sì, ho visto la mia ragazza!' },
    { fa: 'خیلی خوش گذشت؟ کی برگشتی خونه؟', trans: 'Kheylī khosh gozasht? Key bargashtī khūneh?', phon: 'khei-lì khòsh go-zàsht · kèi bar-gash-tì khu-nè?', it: 'È andata bene? Quando sei tornato a casa?', kw: ['bargashtam', 'khosh', 'برگشتم'], model: "Āre kheylī khosh gozasht! Ba'd az zohr khūneh bargashtam.", modelFa: 'آره خیلی خوش گذشت! بعد از ظهر خونه برگشتم.', modelIt: 'Sì, mi sono divertito molto! Nel pomeriggio sono tornato a casa.' }
  ],
  cibo: [
    { fa: 'سلام، خوش اومدی! چی می‌خوری؟', trans: 'Salām, khosh ūmadī! Chī mikhorī?', phon: 'sa-làm · khòsh u-ma-dì · cì mi-kho-rì?', it: 'Ciao, benvenuto! Cosa prendi?', kw: ['mikham', 'ghahveh', 'chay', 'میخوام', 'قهوه'], model: 'Ye ghahveh o ye livon āb mikhām.', modelFa: 'یه قهوه و یه لیوان آب می‌خوام.', modelIt: 'Vorrei un caffè e un bicchiere d’acqua.' },
    { fa: 'حتماً! صبحانه خوردی یا گرسنه‌ته؟', trans: 'Hatman! Sobhāneh khordī yā gorosnate?', phon: 'hat-màn · sob-ha-nè khor-dì ya go-ros-na-tè?', it: 'Certo! Hai fatto colazione o hai fame?', kw: ['khordam', 'nakhordam', 'gorosname', 'خوردم', 'نخوردم'], model: 'Na, sobhāneh nakhordam, gorosname!', modelFa: 'نه، صبحانه نخوردم، گرسنمه!', modelIt: 'No, non ho fatto colazione, ho fame!' },
    { fa: 'باشه، نون و پنیر و عسل میارم. قابل نداره!', trans: 'Bāshe, nūn o panīr o asal mīyāram. Ghābel nadāre!', phon: 'bà-sce · nùn o pa-nìr o a-sàl mi-ya-ràm · gha-bèl na-dà-re!', it: 'Ok, porto pane, formaggio e miele. Offro io!', kw: ['dastat', 'damet', 'mersi', 'دستت', 'دمت'], model: 'Dastat dard nakone, damet garm!', modelFa: 'دستت درد نکنه، دمت گرم!', modelIt: 'Grazie mille, sei un grande!' }
  ],
  lavoro: [
    { fa: 'الو سلام! کجایی؟ سر کاری؟', trans: 'Alo salām! Kojāyī? Sar-e kārī?', phon: 'a-lò sa-làm · ko-già-yi · sa-r-e kà-ri?', it: 'Pronto ciao! Dove sei? Al lavoro?', kw: ['kar', 'karam', 'daram', 'کار'], model: 'Āre, sar-e kāram, alān kār dāram.', modelFa: 'آره، سر کارم، الان کار دارم.', modelIt: 'Sì, sono al lavoro, in questo momento sono occupato.' },
    { fa: 'خسته نباشی! بعداً بهم زنگ می‌زنی؟', trans: "Khaste nabāshī! Ba'dan behem zang mizanī?", phon: 'khas-tè na-bà-scì · ba-dàn be-hèm zàng mi-za-nì?', it: 'Buon lavoro! Mi chiami dopo?', kw: ['zang', 'hatman', 'bashe', 'زنگ', 'حتما'], model: "Hatman! Ba'dan behet zang mizanam.", modelFa: 'حتماً! بعداً بهت زنگ می‌زنم.', modelIt: 'Certo! Ti chiamo più tardi.' }
  ]
};
