import { SupportedLang } from '../config/seo';

export interface GuideSection {
  title: string;
  summary: string;
  points: string[];
}

export interface TranslationBundle {
  seo: {
    title: string;
    description: string;
    howToName: string;
    howToSteps: { name: string; text: string }[];
    features: string[];
  };
  nav: {
    studio: string;
    modes: string;
    guide: string;
    faq: string;
    profilesBtn: string;
  };
  hero: {
    h1: string;
    subtitle: string;
    privacyTag: string;
  };
  modes: {
    label: string;
    exam: { title: string; short: string; desc: string };
    test: { title: string; short: string; desc: string };
    debate: { title: string; short: string; desc: string };
    verbatim: { title: string; short: string; desc: string };
  };
  ingestion: {
    tabPdf: string;
    tabPaste: string;
    tabLibrary: string;
    dropzoneTitle: string;
    dropzoneSub: string;
    dropzoneBtn: string;
    extracting: string;
    courseTitleLabel: string;
    courseTitlePlaceholder: string;
    pastePlaceholder: string;
    pasteCleanBtn: string;
    topicInputLabel: string;
    topicPlaceholder: string;
    outlinePlaceholder: string;
    generateBtn: string;
    trainNowBtn: string;
    loadSampleBtn: string;
    staticBadge: string;
    detectedDefinitions: string;
    detectedNumeric: string;
    estimatedDrills: string;
    starterHeading: string;
    startOneClick: string;
    statsPages: string;
    statsWords: string;
    statsConcepts: string;
    statsMinutes: string;
  };
  gamification: {
    xp: string;
    streak: string;
    days: string;
    hearts: string;
    unlimitedMode: string;
    soundOn: string;
    soundOff: string;
    quickReview: string;
    fullSimulationBtn: string;
    dueItems: string;
    srsNew: string;
    srsLearning: string;
    srsFirm: string;
    srsMastered: string;
    myCourses: string;
    noCourseYet: string;
    startNode: string;
    reviewNode: string;
    lockedNode: string;
    completedLabel: string;
  };
  arena: {
    backToPath: string;
    questionProgress: string;
    comboLabel: string;
    checkAnswer: string;
    nextItem: string;
    finishUnit: string;
    correctFeedback: string;
    incorrectFeedback: string;
    lightningTitle: string;
    lightningStart: string;
    timeLeft: string;
    conceptReveal: string;
    gotIt: string;
    reviewAgain: string;
    clozePlaceholder: string;
    showHintBtn: string;
    correctAnswerWas: string;
    wordBankLabel: string;
    essayPlaceholder: string;
    evaluateEssay: string;
    keyTermsLabel: string;
    coverageLabel: string;
    coveredConcepts: string;
    missedConcepts: string;
    modelAnswerLabel: string;
    trueBtn: string;
    falseBtn: string;
    justificationLabel: string;
    matchPairsHint: string;
    matchPairsDone: string;
    debateOrderHint: string;
    resetOrder: string;
    verbatimStage1: string;
    verbatimStage2: string;
    verbatimStage3: string;
    verbatimStage4: string;
    maskLevel: string;
    speakTime: string;
    listenBtn: string;
    blindPlaceholder: string;
    diffExact: string;
    diffNear: string;
    diffMissing: string;
    unitSummaryTitle: string;
    accuracyLabel: string;
    xpEarnedLabel: string;
    continuePath: string;
    outOfHeartsTitle: string;
    outOfHeartsDesc: string;
    enableUnlimited: string;
    refillHearts: string;
  };
  profiles: {
    modalTitle: string;
    activeProfile: string;
    createProfilePlaceholder: string;
    createBtn: string;
    switchBtn: string;
    deleteBtn: string;
    exportJson: string;
    importJson: string;
    importSuccess: string;
    importError: string;
    closeBtn: string;
  };
  monetization: {
    booksHeading: string;
    booksSub: string;
    affiliateDisclosure: string;
    buyLinkLabel: string;
  };
  editorial: {
    heading: string;
    intro: string;
    sections: GuideSection[];
    faqHeading: string;
    faqs: { q: string; a: string }[];
  };
  footer: {
    privacyNotice: string;
    modesHeading: string;
    languagesHeading: string;
    copyright: string;
  };
}

const EN_BUNDLE: TranslationBundle = {
  seo: {
    title: 'LearnCue — Train to Memorize & Master Any PDF, Exam or Speech',
    description:
      'Upload a PDF, paste notes, or pick a topic. LearnCue trains you step by step to memorize speeches, pass exams, and master any syllabus 100% locally in your browser.',
    howToName: 'How LearnCue Trains You to Master Any PDF, Notes, or Speech',
    howToSteps: [
      {
        name: 'Import Your Material',
        text: 'Upload a PDF, TXT, or Markdown file, paste study notes, or pick one of the ready-to-train library modules.',
      },
      {
        name: 'Choose Your Study Mode',
        text: 'Select Exam Mastery, High-Speed Quiz, Debate & Argumentation, or Verbatim Speech Memorization.',
      },
      {
        name: 'Train Along the Adaptive Skill Path',
        text: 'Complete spaced-repetition checkpoints, cloze drills, rubric essays, or word-diff recitation 100% offline in your browser.',
      },
    ],
    features: [
      'Client-side PDF text extraction via pdfjs-dist',
      'Deterministic TF-IDF concept & exercise generator',
      '4 study modes: Exam, Quiz, Debate, Verbatim',
      'Local Spaced Repetition (SRS) & JSON profile export',
    ],
  },
  nav: {
    studio: 'Study Studio',
    modes: 'Study Modes',
    guide: 'Methodology',
    faq: 'FAQ',
    profilesBtn: 'Profiles & Backup',
  },
  hero: {
    h1: 'I Train You to Master Any PDF, Exam Syllabus, or Speech Step by Step',
    subtitle:
      'Upload your notes or PDF and practice with adaptive quizzes, spaced repetition, rubric feedback, and word-by-word memorization—100% private in your browser.',
    privacyTag: '100% Client-Side Study Coach · Zero API Keys · Private by Design',
  },
  modes: {
    label: 'Training Goal',
    exam: {
      title: 'Exam Mastery',
      short: 'Exam',
      desc: 'Core concept cards, conceptual cloze drills, and open-ended essay rubric grading.',
    },
    test: {
      title: 'High-Speed Quiz',
      short: 'Quiz',
      desc: '4-option multiple choice, word-bank cloze, True/False, and 60s lightning rounds.',
    },
    debate: {
      title: 'Debate & Logic',
      short: 'Debate',
      desc: 'Sound argument vs. fallacy auditing, thesis-evidence ordering, and rapid rebuttals.',
    },
    verbatim: {
      title: 'Verbatim & Speech',
      short: 'Verbatim',
      desc: '4-stage chunking from anchor reading and progressive masking to blind diff recitation.',
    },
  },
  ingestion: {
    tabPdf: 'Upload PDF / Text',
    tabPaste: 'Paste Notes',
    tabLibrary: 'Starter Library & Topic',
    dropzoneTitle: 'Drop a PDF, TXT, or Markdown file here',
    dropzoneSub: 'Processed entirely in your browser memory using a local PDF worker.',
    dropzoneBtn: 'Choose File',
    extracting: 'Extracting pages and analyzing key concepts...',
    courseTitleLabel: 'Course Title',
    courseTitlePlaceholder: 'e.g. Constitutional Law Chapter 3',
    pastePlaceholder: 'Paste lecture notes, textbook excerpts, legal articles, or a speech script here...',
    pasteCleanBtn: 'Clean Formatting',
    topicInputLabel: 'Custom Topic',
    topicPlaceholder: 'e.g. Cellular Respiration, Macroeconomics, Rhetoric...',
    outlinePlaceholder: 'Optional brief outline (one subtopic per line)...',
    generateBtn: 'View Skill Path',
    trainNowBtn: 'Start Quiz & Training Now',
    loadSampleBtn: 'Load Sample Text',
    staticBadge: '100% Static Browser Analysis: extracts definitions, dates, and causal links offline—zero server or AI key needed.',
    detectedDefinitions: 'definitions',
    detectedNumeric: 'dates/data',
    estimatedDrills: 'drills ready',
    starterHeading: 'One-Click Ready Courses (No Upload Needed)',
    startOneClick: 'Train Now',
    statsPages: 'Pages',
    statsWords: 'Words',
    statsConcepts: 'Concepts',
    statsMinutes: 'Est. Time',
  },
  gamification: {
    xp: 'XP',
    streak: 'Streak',
    days: 'd',
    hearts: 'Energy',
    unlimitedMode: 'Unlimited Practice',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    quickReview: '3-Min SRS Review',
    fullSimulationBtn: 'Full Text Mixed Test',
    dueItems: 'due',
    srsNew: 'New',
    srsLearning: 'Learning',
    srsFirm: 'Firm',
    srsMastered: 'Mastered',
    myCourses: 'Saved Courses',
    noCourseYet: 'Paste your text, upload a PDF, or choose a starter course above to unlock your interactive training path.',
    startNode: 'Start Unit',
    reviewNode: 'Practice Again',
    lockedNode: 'Complete previous unit',
    completedLabel: 'Mastered',
  },
  arena: {
    backToPath: 'Back to Path',
    questionProgress: 'Step',
    comboLabel: 'Combo',
    checkAnswer: 'Check Answer',
    nextItem: 'Continue',
    finishUnit: 'Complete Stage',
    correctFeedback: 'Spot on — memory trace reinforced.',
    incorrectFeedback: 'Review the reference answer below.',
    lightningTitle: '60s Lightning Drill',
    lightningStart: 'Start 60s Timer',
    timeLeft: 'Time',
    conceptReveal: 'Reveal Explanation',
    gotIt: 'Got It',
    reviewAgain: 'Review Again',
    clozePlaceholder: 'Type the missing term or pick below (Enter to check)...',
    showHintBtn: 'Show Hint',
    correctAnswerWas: 'Expected answer',
    wordBankLabel: 'Word Bank',
    essayPlaceholder: 'Write your explanation covering the key mechanisms and terms...',
    evaluateEssay: 'Evaluate Against Rubric',
    keyTermsLabel: 'Key terms to address',
    coverageLabel: 'Concept Coverage',
    coveredConcepts: 'Covered Concepts',
    missedConcepts: 'Missed Concepts',
    modelAnswerLabel: 'Reference Answer from Source',
    trueBtn: 'True',
    falseBtn: 'False',
    justificationLabel: 'Source Evidence',
    matchPairsHint: 'Tap a concept on the left, then tap its matching clue on the right.',
    matchPairsDone: 'All pairs connected!',
    debateOrderHint: 'Click statements in logical order: Thesis → Evidence → Consequence',
    resetOrder: 'Reset Order',
    verbatimStage1: '1. Anchor Reading',
    verbatimStage2: '2. Progressive Mask',
    verbatimStage3: '3. Clause Order',
    verbatimStage4: '4. Blind Diff',
    maskLevel: 'Hide Words',
    speakTime: 'Est. Delivery',
    listenBtn: 'Read Aloud',
    blindPlaceholder: 'Recite the full passage from memory without looking...',
    diffExact: 'Exact',
    diffNear: 'Close',
    diffMissing: 'Missed',
    unitSummaryTitle: 'Stage Complete',
    accuracyLabel: 'Accuracy',
    xpEarnedLabel: 'XP Earned',
    continuePath: 'Return to Learning Path',
    outOfHeartsTitle: 'Energy Depleted',
    outOfHeartsDesc: 'Enable Unlimited Practice for uninterrupted exam cramming, or refill energy to continue.',
    enableUnlimited: 'Enable Unlimited Practice',
    refillHearts: 'Refill Energy',
  },
  profiles: {
    modalTitle: 'Local Profiles & JSON Portability',
    activeProfile: 'Active',
    createProfilePlaceholder: 'New profile name...',
    createBtn: 'Create Profile',
    switchBtn: 'Switch',
    deleteBtn: 'Delete',
    exportJson: 'Export All Data (.json)',
    importJson: 'Import Backup (.json)',
    importSuccess: 'Profile backup restored successfully.',
    importError: 'Could not import JSON file. Please verify the format.',
    closeBtn: 'Close',
  },
  monetization: {
    booksHeading: 'Top-Rated Study Gear & Focus Bestsellers (Amazon.es)',
    booksSub: 'High-utility desk essentials selected for long reading, deep concentration, and exam prep.',
    affiliateDisclosure: 'As an Amazon Associate, I earn from qualifying purchases on Amazon.es (tag=bastelar-21). Indicative prices.',
    buyLinkLabel: 'View on Amazon.es',
  },
  editorial: {
    heading: 'Cognitive Science Behind LearnCue: How Active Recall Multiplies Retention',
    intro:
      'Passive rereading creates an illusion of competence. LearnCue converts any document into retrieval challenges engineered around four evidence-backed learning pillars.',
    sections: [
      {
        title: '01. Active Recall & The Testing Effect',
        summary: 'Retrieving information from memory strengthens neural pathways far more effectively than highlighting.',
        points: [
          'Cloze deletions force your brain to reconstruct causal links rather than passively recognizing words.',
          'Rubric-scored essay drills expose blind spots in conceptual transfer before exam day.',
          'Immediate corrective feedback prevents false memory consolidation.',
        ],
      },
      {
        title: '02. Local Spaced Repetition (SRS)',
        summary: 'Reviewing concepts just before the forgetting curve drops cuts total study hours dramatically.',
        points: [
          'Every item progresses through New, Learning, Firm, and Mastered intervals stored privately on your device.',
          'Missed concepts immediately enter the 3-Minute Quick Review queue.',
        ],
      },
      {
        title: '03. The Feynman Technique & Concept Coverage',
        summary: 'If you cannot explain a mechanism in plain language, you have not mastered it yet.',
        points: [
          'LearnCue extracts high-salience TF-IDF anchor terms from every chapter.',
          'Deterministic stem matching highlights exactly which core concepts you explained and which were omitted.',
        ],
      },
      {
        title: '04. Progressive Chunking for Verbatim Mastery',
        summary: 'Memorizing speeches, legal articles, or scripts becomes effortless when broken into 30–50 word stanzas.',
        points: [
          'Start with rhythmic anchor cues and 130 WPM speaking-pace estimation.',
          'Advance smoothly through 25%, 50%, and 75% first-letter masking before blind word-diff recitation.',
        ],
      },
    ],
    faqHeading: 'Frequently Asked Questions',
    faqs: [
      {
        q: 'Are my uploaded PDFs or notes sent to any external server or AI API?',
        a: 'No. LearnCue runs 100% locally in your browser using pdfjs-dist and a deterministic client-side NLP engine. Your documents and study progress never leave your device.',
      },
      {
        q: 'Do I need an API key or paid subscription to generate courses?',
        a: 'Never. There are no API keys, quotas, or server dependencies. Course generation and grading are instant and completely free.',
      },
      {
        q: 'How does Exam Mode grade open-ended written answers without an LLM?',
        a: 'LearnCue identifies the highest-salience anchor concepts in each section via TF-IDF analysis and evaluates your answer using Unicode-normalized stem and fuzzy matching against the section rubric.',
      },
      {
        q: 'How can I move my study progress and courses to another computer?',
        a: 'Open Profiles & Backup in the top navigation to export your entire profile, saved PDFs/courses, XP, and SRS history into a portable .json file and import it anywhere.',
      },
      {
        q: 'What is the difference between Unlimited Practice and Energy mode?',
        a: 'Energy mode introduces gentle stakes like classic gamified apps. If you are cramming for an exam or competition, toggle Unlimited Practice on at any time for zero interruptions.',
      },
      {
        q: 'Does Verbatim Mode support speeches, poetry, and legal articles?',
        a: 'Yes. Verbatim Mode splits any script or statutory text into manageable chunks with 130 WPM timing, progressive 25%/50%/75% masking, clause ordering, and real-time word-by-word diff.',
      },
    ],
  },
  footer: {
    privacyNotice:
      '100% client-side learning engine. Your uploaded PDFs, notes, and study progress are processed locally in your browser and never sent to external servers.',
    modesHeading: 'Study Modes',
    languagesHeading: 'Languages',
    copyright: 'LearnCue · bastelar.com',
  },
};

const ES_BUNDLE: TranslationBundle = {
  seo: {
    title: 'LearnCue — Te entreno para aprenderte cualquier PDF, tema o discurso',
    description:
      'Sube un PDF o pega tus apuntes. Te entreno paso a paso para memorizar discursos, aprobar exámenes tipo test, oposiciones o debates 100 % en tu navegador.',
    howToName: 'Cómo te entrena LearnCue para aprenderte cualquier PDF o temario',
    howToSteps: [
      { name: 'Importa tu material', text: 'Sube un PDF, TXT o Markdown, pega tus apuntes o elige un módulo de demostración.' },
      { name: 'Elige tu objetivo de estudio', text: 'Selecciona Modo Examen, Modo Test, Modo Debate o Memorización Literal.' },
      { name: 'Entrena en la ruta adaptativa', text: 'Supera nodos con repetición espaciada, huecos, rúbricas y diff palabra a palabra en local.' },
    ],
    features: [
      'Extractor local de PDF con pdfjs-dist',
      'Motor determinista TF-IDF sin API key',
      '4 modos: Examen, Test, Debate y Literal',
      'Repetición espaciada SRS y exportación JSON',
    ],
  },
  nav: { studio: 'Estudio', modes: 'Modos', guide: 'Metodología', faq: 'FAQ', profilesBtn: 'Perfiles y JSON' },
  hero: {
    h1: 'Te entreno para aprenderte cualquier PDF, examen, temario o discurso',
    subtitle:
      'Sube tus apuntes o un PDF y practica paso a paso con tests, huecos, preguntas de desarrollo y memorización literal sin API keys ni registro.',
    privacyTag: 'Entrenador 100 % en tu navegador · Sin API Keys · Privacidad total',
  },
  modes: {
    label: 'Objetivo de estudio',
    exam: { title: 'Preparar Examen', short: 'Examen', desc: 'Tarjetas núcleo, huecos conceptuales y preguntas de desarrollo con rúbrica.' },
    test: { title: 'Entrenar Tipo Test', short: 'Test', desc: 'Preguntas de 4 opciones, banco de palabras, Verdadero/Falso y ronda relámpago de 60 s.' },
    debate: { title: 'Preparar Debate', short: 'Debate', desc: 'Auditoría de argumentos vs. falacias, orden lógico y réplica rápida a objeciones.' },
    verbatim: { title: 'Memorizar Literal', short: 'Literal', desc: '4 etapas progresivas: lectura ancla, ocultación 25-75 %, reconstrucción y diff a ciegas.' },
  },
  ingestion: {
    tabPdf: 'Subir PDF / Texto',
    tabPaste: 'Pegar Apuntes',
    tabLibrary: 'Biblioteca y Tema Libre',
    dropzoneTitle: 'Arrastra aquí un archivo PDF, TXT o Markdown',
    dropzoneSub: 'Procesado íntegramente en la memoria de tu navegador con worker local.',
    dropzoneBtn: 'Seleccionar archivo',
    extracting: 'Extrayendo páginas y detectando conceptos clave...',
    courseTitleLabel: 'Título del curso',
    courseTitlePlaceholder: 'Ej. Derecho Constitucional Tema 3',
    pastePlaceholder: 'Pega aquí apuntes, artículos de ley, temario o el texto de un discurso...',
    pasteCleanBtn: 'Limpiar saltos',
    topicInputLabel: 'Tema libre',
    topicPlaceholder: 'Ej. Respiración celular, Macroeconomía, Retórica...',
    outlinePlaceholder: 'Esquema opcional (un subtema por línea)...',
    generateBtn: 'Ver mapa por etapas',
    trainNowBtn: 'Empezar Test y Entrenamiento Ahora',
    loadSampleBtn: 'Probar con texto de ejemplo',
    staticBadge: 'Motor 100 % estático en tu navegador: detecta definiciones, fechas, causas y genera tests al instante sin servidor ni API de IA.',
    detectedDefinitions: 'definiciones',
    detectedNumeric: 'datos/fechas',
    estimatedDrills: 'pruebas listas',
    starterHeading: 'Cursos listos con un clic (sin subir archivos)',
    startOneClick: 'Entrenar ahora',
    statsPages: 'Páginas',
    statsWords: 'Palabras',
    statsConcepts: 'Conceptos',
    statsMinutes: 'Tiempo est.',
  },
  gamification: {
    xp: 'XP',
    streak: 'Racha',
    days: 'd',
    hearts: 'Vidas',
    unlimitedMode: 'Práctica sin límite',
    soundOn: 'Sonido activo',
    soundOff: 'Silenciado',
    quickReview: 'Repaso SRS 3 min',
    fullSimulationBtn: 'Simulacro Global (Todo el texto)',
    dueItems: 'pendientes',
    srsNew: 'Nuevo',
    srsLearning: 'Aprendiendo',
    srsFirm: 'Firme',
    srsMastered: 'Dominado',
    myCourses: 'Cursos guardados',
    noCourseYet: 'Pega tus apuntes arriba, sube un PDF o elige un tema de prueba para empezar a entrenar con tests al instante.',
    startNode: 'Iniciar etapa',
    reviewNode: 'Repasar etapa',
    lockedNode: 'Completa la etapa anterior',
    completedLabel: 'Superado',
  },
  arena: {
    backToPath: 'Volver a la ruta',
    questionProgress: 'Paso',
    comboLabel: 'Combo',
    checkAnswer: 'Comprobar',
    nextItem: 'Continuar',
    finishUnit: 'Completar etapa',
    correctFeedback: '¡Exacto! Trazo de memoria reforzado.',
    incorrectFeedback: 'Revisa la respuesta correcta abajo.',
    lightningTitle: 'Ronda relámpago 60 s',
    lightningStart: 'Iniciar cronómetro',
    timeLeft: 'Tiempo',
    conceptReveal: 'Ver explicación',
    gotIt: 'Lo domino',
    reviewAgain: 'Repasar luego',
    clozePlaceholder: 'Escribe la palabra que falta o pulsa abajo (Enter para comprobar)...',
    showHintBtn: 'Ver pista',
    correctAnswerWas: 'Respuesta exacta',
    wordBankLabel: 'Banco de palabras',
    essayPlaceholder: 'Redacta tu desarrollo cubriendo los conceptos esenciales...',
    evaluateEssay: 'Evaluar por rúbrica',
    keyTermsLabel: 'Conceptos clave a incluir',
    coverageLabel: 'Cobertura conceptual',
    coveredConcepts: 'Conceptos cubiertos',
    missedConcepts: 'Conceptos omitidos',
    modelAnswerLabel: 'Respuesta modelo del texto',
    trueBtn: 'Verdadero',
    falseBtn: 'Falso',
    justificationLabel: 'Evidencia del documento',
    matchPairsHint: 'Pulsa un concepto a la izquierda y luego su definición o pista a la derecha.',
    matchPairsDone: '¡Todas las parejas conectadas!',
    debateOrderHint: 'Pulsa en orden lógico: Tesis → Evidencia → Consecuencia',
    resetOrder: 'Reiniciar orden',
    verbatimStage1: '1. Lectura ancla',
    verbatimStage2: '2. Ocultación',
    verbatimStage3: '3. Bloques',
    verbatimStage4: '4. Diff a ciegas',
    maskLevel: 'Ocultar palabras',
    speakTime: 'Locución est.',
    listenBtn: 'Escuchar',
    blindPlaceholder: 'Recita o escribe el fragmento completo de memoria...',
    diffExact: 'Exacta',
    diffNear: 'Aproximada',
    diffMissing: 'Omitida',
    unitSummaryTitle: 'Etapa completada',
    accuracyLabel: 'Precisión',
    xpEarnedLabel: 'XP ganados',
    continuePath: 'Volver al mapa',
    outOfHeartsTitle: 'Sin vidas disponibles',
    outOfHeartsDesc: 'Activa Práctica sin límite para estudiar sin pausas o recarga tus vidas.',
    enableUnlimited: 'Activar Práctica sin límite',
    refillHearts: 'Recargar vidas',
  },
  profiles: {
    modalTitle: 'Perfiles locales y portabilidad JSON',
    activeProfile: 'Activo',
    createProfilePlaceholder: 'Nombre del nuevo perfil...',
    createBtn: 'Crear perfil',
    switchBtn: 'Usar',
    deleteBtn: 'Eliminar',
    exportJson: 'Exportar todo (.json)',
    importJson: 'Importar copia (.json)',
    importSuccess: 'Copia de seguridad restaurada correctamente.',
    importError: 'Error al leer el archivo JSON.',
    closeBtn: 'Cerrar',
  },
  monetization: {
    booksHeading: 'Equipamiento Top Ventas para Estudiar Mejor (Amazon.es)',
    booksSub: 'Imprescindibles de escritorio con alta valoración para leer PDFs, concentrarse y preparar exámenes.',
    affiliateDisclosure: 'En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables. Precios orientativos.',
    buyLinkLabel: 'Ver en Amazon.es',
  },
  editorial: {
    heading: 'Ciencia cognitiva aplicada: por qué el recuerdo activo multiplica tu retención',
    intro:
      'Releer apuntes genera falsa sensación de dominio. LearnCue transforma cualquier documento en retos de recuperación activa diseñados con cuatro principios científicos.',
    sections: [
      {
        title: '01. Recuerdo activo y efecto de prueba',
        summary: 'Evocar información desde la memoria consolida las conexiones neuronales mucho más que subrayar.',
        points: [
          'Los ejercicios tipo cloze obligan a reconstruir relaciones causa-efecto reales.',
          'Las preguntas de desarrollo con rúbrica revelan qué conceptos clave olvidaste antes del examen.',
          'La retroalimentación inmediata corrige errores antes de que se fijen.',
        ],
      },
      {
        title: '02. Repetición espaciada (SRS local)',
        summary: 'Repasar justo antes de la curva del olvido reduce el tiempo total de estudio.',
        points: [
          'Cada ítem avanza de Nuevo a Aprendiendo, Firme y Dominado en tu navegador.',
          'Los fallos entran automáticamente en la cola de Repaso Rápido de 3 minutos.',
        ],
      },
      {
        title: '03. Técnica Feynman y cobertura conceptual',
        summary: 'Solo dominas un tema cuando puedes explicarlo con precisión usando sus términos núcleo.',
        points: [
          'LearnCue detecta términos de alta relevancia TF-IDF en cada capítulo.',
          'La evaluación determinista marca conceptos cubiertos y omitidos al instante.',
        ],
      },
      {
        title: '04. Memorización literal por bloques (Chunking)',
        summary: 'Memorizar leyes, artículos o discursos es fluido al dividirlos en estrofas de 30–50 palabras.',
        points: [
          'Incluye lectura rítmica con palabras ancla y cálculo de locución a 130 palabras/min.',
          'Escala desde 25 %, 50 % y 75 % de ocultación con iniciales hasta el diff palabra por palabra.',
        ],
      },
    ],
    faqHeading: 'Preguntas frecuentes',
    faqs: [
      {
        q: '¿Se envían mis PDFs o apuntes a algún servidor externo o API de IA?',
        a: 'No. LearnCue funciona 100 % en tu navegador con pdfjs-dist y un motor NLP determinista local. Tus archivos y progreso nunca salen de tu dispositivo.',
      },
      {
        q: '¿Necesito API key o suscripción para generar cursos?',
        a: 'Nunca. No consume cuota ni API keys; el análisis y la corrección son locales, gratuitos e instantáneos.',
      },
      {
        q: '¿Cómo evalúa el Modo Examen las respuestas abiertas sin un modelo de IA?',
        a: 'Extrae los conceptos núcleo por TF-IDF y verifica tu respuesta mediante coincidencia léxica normalizada y distancia de edición frente a la rúbrica del capítulo.',
      },
      {
        q: '¿Puedo trasladar mi progreso y cursos a otro ordenador?',
        a: 'Sí. En Perfiles y JSON puedes exportar todos tus cursos, XP, rachas e historial SRS a un archivo .json e importarlo en cualquier navegador.',
      },
      {
        q: '¿Cómo evito quedarme sin vidas si preparo una oposición o examen urgente?',
        a: 'Activa el interruptor "Práctica sin límite" en la barra de estudio para entrenar sin restricciones.',
      },
      {
        q: '¿Para qué sirve el Modo Literal / Discurso?',
        a: 'Está diseñado para memorizar artículos legales, guiones, poemas o discursos al pie de la letra con ocultación gradual y diff en tiempo real.',
      },
    ],
  },
  footer: {
    privacyNotice:
      'Motor de aprendizaje 100 % en el navegador. Tus PDFs subidos, apuntes y progreso se procesan localmente y nunca se envían a servidores externos.',
    modesHeading: 'Modos de estudio',
    languagesHeading: 'Idiomas',
    copyright: 'LearnCue · bastelar.com',
  },
};

function makeLocalizedBundle(
  lang: SupportedLang,
  overrides: {
    seoTitle: string;
    seoDesc: string;
    h1: string;
    subtitle: string;
    privacyTag: string;
    nav: TranslationBundle['nav'];
    modes: TranslationBundle['modes'];
    ingestionPartial: Partial<TranslationBundle['ingestion']>;
    gamificationPartial: Partial<TranslationBundle['gamification']>;
    editorialHeading: string;
    editorialIntro: string;
    faqHeading: string;
    footerPrivacy: string;
  }
): TranslationBundle {
  return {
    ...EN_BUNDLE,
    seo: {
      ...EN_BUNDLE.seo,
      title: overrides.seoTitle,
      description: overrides.seoDesc,
    },
    nav: overrides.nav,
    hero: {
      h1: overrides.h1,
      subtitle: overrides.subtitle,
      privacyTag: overrides.privacyTag,
    },
    modes: overrides.modes,
    ingestion: { ...EN_BUNDLE.ingestion, ...overrides.ingestionPartial },
    gamification: { ...EN_BUNDLE.gamification, ...overrides.gamificationPartial },
    editorial: {
      ...EN_BUNDLE.editorial,
      heading: overrides.editorialHeading,
      intro: overrides.editorialIntro,
      faqHeading: overrides.faqHeading,
    },
    footer: {
      ...EN_BUNDLE.footer,
      privacyNotice: overrides.footerPrivacy,
    },
  };
}

export const TRANSLATIONS: Record<SupportedLang, TranslationBundle> = {
  en: EN_BUNDLE,
  es: ES_BUNDLE,
  fr: makeLocalizedBundle('fr', {
    seoTitle: 'LearnCue — Je vous entraîne à mémoriser tout PDF, cours ou discours',
    seoDesc:
      'Importez un PDF ou vos notes. Je vous entraîne étape par étape pour réussir vos examens, QCM, débats et discours par cœur dans votre navigateur.',
    h1: 'Je vous entraîne à maîtriser et retenir tout PDF, cours ou discours',
    subtitle:
      'Extrayez les points clés en quelques secondes et entraînez-vous par étapes avec quiz, répétition espacée et mémorisation mot à mot.',
    privacyTag: 'Coach 100 % local · Sans clé API · Confidentialité totale',
    nav: { studio: 'Atelier', modes: 'Modes', guide: 'Méthode', faq: 'FAQ', profilesBtn: 'Profils & JSON' },
    modes: {
      label: 'Objectif d’étude',
      exam: { title: 'Préparer un Examen', short: 'Examen', desc: 'Cartes concepts, textes à trous et rédaction évaluée par grille.' },
      test: { title: 'Quiz Rapide (QCM)', short: 'QCM', desc: 'QCM à 4 choix, banque de mots, Vrai/Faux et sprint 60 s.' },
      debate: { title: 'Débat & Logique', short: 'Débat', desc: 'Arguments vs sophismes, ordre logique et réfutation rapide.' },
      verbatim: { title: 'Mémorisation Littérale', short: 'Littéral', desc: '4 étapes : lecture ancre, masquage 25-75 %, blocs et diff à l’aveugle.' },
    },
    ingestionPartial: {
      tabPdf: 'Importer PDF / Texte',
      tabPaste: 'Coller des notes',
      tabLibrary: 'Bibliothèque & Sujet',
      dropzoneTitle: 'Déposez un fichier PDF, TXT ou Markdown ici',
      dropzoneBtn: 'Choisir un fichier',
      generateBtn: 'Créer le parcours',
      startOneClick: 'Commencer',
      starterHeading: 'Modules prêts en un clic',
    },
    gamificationPartial: {
      streak: 'Série',
      hearts: 'Énergie',
      unlimitedMode: 'Pratique illimitée',
      quickReview: 'Révision SRS 3 min',
      startNode: 'Démarrer',
      reviewNode: 'Réviser',
    },
    editorialHeading: 'La science cognitive derrière le rappel actif et la répétition espacée',
    editorialIntro:
      'La relecture passive crée une illusion de maîtrise. LearnCue transforme vos documents en défis de récupération active.',
    faqHeading: 'Questions fréquentes',
    footerPrivacy:
      'Moteur d’apprentissage 100 % côté client. Vos PDF, notes et progrès restent localement dans votre navigateur et ne sont jamais envoyés à des serveurs externes.',
  }),
  de: makeLocalizedBundle('de', {
    seoTitle: 'LearnCue — Ich trainiere dich für jedes PDF, Skript oder jede Rede',
    seoDesc:
      'Lade ein PDF oder Notizen hoch. Ich trainiere dich Schritt für Schritt für Prüfungen, Multiple-Choice-Tests, Debatten und wörtliches Auswendiglernen.',
    h1: 'Ich trainiere dich, jedes PDF, Prüfungsskript oder jede Rede zu beherrschen',
    subtitle:
      'Extrahiere Schlüsselkonzepte lokal in Sekunden und übe gezielt mit Tests, Spaced Repetition, Bewertungsrastern und Wort-für-Wort-Diff.',
    privacyTag: '100 % Browser-basiert · Ohne API-Key · Voller Datenschutz',
    nav: { studio: 'Lernstudio', modes: 'Lernmodi', guide: 'Methodik', faq: 'FAQ', profilesBtn: 'Profile & JSON' },
    modes: {
      label: 'Lernziel',
      exam: { title: 'Prüfungsvorbereitung', short: 'Prüfung', desc: 'Konzeptkarten, Lückentexte und offene Fragen mit Rubrik-Check.' },
      test: { title: 'Multiple-Choice-Test', short: 'Quiz', desc: '4-Optionen-Tests, Wortbank, Richtig/Falsch und 60-Sekunden-Sprint.' },
      debate: { title: 'Debatte & Argumentation', short: 'Debatte', desc: 'Stichhaltige Argumente vs. Fehlschlüsse, Logik-Reihenfolge und Konter.' },
      verbatim: { title: 'Wortgetreues Lernen', short: 'Wörtlich', desc: '4 Stufen: Ankerlesen, 25–75 % Ausblendung, Satzbau und Blind-Diff.' },
    },
    ingestionPartial: {
      tabPdf: 'PDF / Text hochladen',
      tabPaste: 'Notizen einfügen',
      tabLibrary: 'Bibliothek & Thema',
      dropzoneTitle: 'PDF-, TXT- oder Markdown-Datei hier ablegen',
      dropzoneBtn: 'Datei wählen',
      generateBtn: 'Lernpfad erstellen',
      startOneClick: 'Jetzt trainieren',
      starterHeading: 'Fertige Demo-Kurse mit einem Klick',
    },
    gamificationPartial: {
      streak: 'Serie',
      hearts: 'Energie',
      unlimitedMode: 'Unbegrenzt üben',
      quickReview: '3-Min-SRS-Check',
      startNode: 'Starten',
      reviewNode: 'Wiederholen',
    },
    editorialHeading: 'Kognitionswissenschaft: Warum Active Recall die Behaltensleistung vervielfacht',
    editorialIntro:
      'Passives Wiederlesen erzeugt eine Kompetenzillusion. LearnCue wandelt jedes Dokument in aktive Abrufübungen um.',
    faqHeading: 'Häufig gestellte Fragen',
    footerPrivacy:
      '100 % clientseitige Lern-Engine. Ihre PDFs, Notizen und Lernfortschritte werden lokal im Browser verarbeitet und niemals an externe Server gesendet.',
  }),
  pt: makeLocalizedBundle('pt', {
    seoTitle: 'LearnCue — Eu treino você para aprender qualquer PDF, prova ou discurso',
    seoDesc:
      'Envie um PDF ou cole suas notas. Eu treino você passo a passo para memorizar discursos, passar em provas, simulados e debates direto no navegador.',
    h1: 'Eu treino você para aprender qualquer PDF, prova, apostila ou discurso',
    subtitle:
      'Extraia conceitos-chave localmente em segundos e pratique passo a passo com simulados, repetição espaçada e memorização literal.',
    privacyTag: 'Treinador 100% no navegador · Sem API Keys · Privacidade total',
    nav: { studio: 'Estúdio', modes: 'Modos', guide: 'Metodologia', faq: 'FAQ', profilesBtn: 'Perfis e JSON' },
    modes: {
      label: 'Objetivo de estudo',
      exam: { title: 'Preparar Exame', short: 'Exame', desc: 'Cartões de conceito, lacunas e dissertação com avaliação por rubrica.' },
      test: { title: 'Simulado Rápido', short: 'Simulado', desc: 'Múltipla escolha, banco de palavras, Verdadeiro/Falso e rodada relâmpago.' },
      debate: { title: 'Debate e Lógica', short: 'Debate', desc: 'Argumentos sólidos vs. falácias, ordem lógica e refutação rápida.' },
      verbatim: { title: 'Memorização Literal', short: 'Literal', desc: '4 etapas: leitura âncora, ocultação 25-75%, blocos e diff às cegas.' },
    },
    ingestionPartial: {
      tabPdf: 'Enviar PDF / Texto',
      tabPaste: 'Colar Anotações',
      tabLibrary: 'Biblioteca e Tema',
      dropzoneTitle: 'Solte um arquivo PDF, TXT ou Markdown aqui',
      dropzoneBtn: 'Escolher arquivo',
      generateBtn: 'Gerar Trilha de Estudo',
      startOneClick: 'Treinar agora',
      starterHeading: 'Cursos prontos em um clique',
    },
    gamificationPartial: {
      streak: 'Ofensiva',
      hearts: 'Energia',
      unlimitedMode: 'Prática ilimitada',
      quickReview: 'Revisão SRS 3 min',
      startNode: 'Iniciar',
      reviewNode: 'Revisar',
    },
    editorialHeading: 'Ciência cognitiva aplicada: por que a recordação ativa multiplica a retenção',
    editorialIntro:
      'Reler passivamente cria ilusão de domínio. O LearnCue transforma qualquer material em desafios de recuperação ativa.',
    faqHeading: 'Perguntas frequentes',
    footerPrivacy:
      'Motor de aprendizagem 100% local no navegador. Seus PDFs, notas e progresso nunca são enviados a servidores externos.',
  }),
  ar: makeLocalizedBundle('ar', {
    seoTitle: 'LearnCue — أدرّبك خطوة بخطوة لإتقان أي PDF أو امتحان أو خطاب',
    seoDesc:
      'ارفع ملف PDF أو الصق ملاحظاتك، وسأدرّبك خطوة بخطوة لاجتياز الامتحانات والاختبارات والمناظرات وحفظ الخطابات حرفيًا داخل متصفحك.',
    h1: 'أدرّبك خطوة بخطوة لإتقان وحفظ أي PDF أو منهج دراسي أو خطاب',
    subtitle:
      'استخرج المفاهيم الأساسية محليًا في ثوانٍ وتدرّب عبر اختبارات ذكية، وتكرار متباعد، وتقييم مقالي، وحفظ حرفي بالكامل في المتصفح.',
    privacyTag: 'مدرّب محلي 100% في المتصفح · بدون مفاتيح API · خصوصية كاملة',
    nav: { studio: 'الاستوديو', modes: 'أوضاع الدراسة', guide: 'المنهجية', faq: 'الأسئلة', profilesBtn: 'الملفات والنسخ' },
    modes: {
      label: 'هدف الدراسة',
      exam: { title: 'إتقان الامتحان', short: 'امتحان', desc: 'بطاقات المفاهيم، ملء الفراغات، وأسئلة مقالية مع تقييم المعايير.' },
      test: { title: 'اختبار سريع', short: 'اختبار', desc: 'أسئلة اختيار من متعدد، بنك الكلمات، صح/خطأ وجولة 60 ثانية.' },
      debate: { title: 'المناظرة والمنطق', short: 'مناظرة', desc: 'تمييز الحجج السليمة من المغالطات وترتيب البرهان والرد السريع.' },
      verbatim: { title: 'الحفظ الحرفي والخطابة', short: 'حفظ حرفي', desc: '4 مراحل: القراءة المرتكزة، الإخفاء التدريجي 25-75%، وإعادة البناء.' },
    },
    ingestionPartial: {
      tabPdf: 'رفع PDF / نص',
      tabPaste: 'لصق الملاحظات',
      tabLibrary: 'المكتبة والموضوع',
      dropzoneTitle: 'أسقط ملف PDF أو TXT أو Markdown هنا',
      dropzoneBtn: 'اختر ملفًا',
      generateBtn: 'بناء المسار التدريبي',
      startOneClick: 'ابدأ التدريب',
      starterHeading: 'دورات جاهزة بنقرة واحدة',
    },
    gamificationPartial: {
      streak: 'السلسلة',
      hearts: 'الطاقة',
      unlimitedMode: 'تدريب غير محدود',
      quickReview: 'مراجعة SRS 3 د',
      startNode: 'ابدأ الوحدة',
      reviewNode: 'مراجعة',
    },
    editorialHeading: 'العلوم المعرفية: كيف يضاعف الاسترجاع النشط قوة التذكر',
    editorialIntro:
      'القراءة السلبية تمنح شعورًا زائفًا بالإتقان. يحول LearnCue أي مستند إلى تحديات استدعاء نشطة.',
    faqHeading: 'الأسئلة الشائعة',
    footerPrivacy:
      'محرك تعلم محلي 100% على جهازك. تتم معالجة ملفات PDF والملاحظات والتقدم الدراسي داخل المتصفح فقط ولا تُرسل إلى أي خادم خارجي.',
  }),
  hi: makeLocalizedBundle('hi', {
    seoTitle: 'LearnCue — किसी भी PDF, परीक्षा या भाषण को याद करने का स्मार्ट ट्रेनर',
    seoDesc:
      'कोई भी PDF अपलोड करें या नोट्स पेस्ट करें। मैं आपको परीक्षा, क्विज़, वाद-विवाद और भाषण को शब्दशः याद करने का चरण-दर-चरण अभ्यास कराता हूँ।',
    h1: 'मैं आपको कोई भी PDF, परीक्षा पाठ्यक्रम या भाषण कदम-दर-कदम याद करवाता हूँ',
    subtitle:
      'सेकंडों में मुख्य अवधारणाएं निकालें और क्विज़, स्पेस्ड रिपीटिशन, रूब्रिक मूल्यांकन और शब्द-दर-शब्द अभ्यास के साथ तैयारी करें।',
    privacyTag: '100% क्लाइंट-साइड कोच · बिना API कुंजी · पूर्ण गोपनीयता',
    nav: { studio: 'स्टूडियो', modes: 'अध्ययन मोड', guide: 'पद्धति', faq: 'FAQ', profilesBtn: 'प्रोफ़ाइल व JSON' },
    modes: {
      label: 'अध्ययन लक्ष्य',
      exam: { title: 'परीक्षा महारत', short: 'परीक्षा', desc: 'मुख्य अवधारणा कार्ड, रिक्त स्थान और रूब्रिक-आधारित दीर्घ उत्तर अभ्यास।' },
      test: { title: 'त्वरित क्विज़', short: 'क्विज़', desc: '4-विकल्प प्रश्न, वर्ड बैंक, सही/गलत और 60 सेकंड का तेज़ राउंड।' },
      debate: { title: 'वाद-विवाद व तर्क', short: 'वाद-विवाद', desc: 'ठोस तर्क बनाम भ्रांति पहचान, तार्किक क्रम और त्वरित खंडन।' },
      verbatim: { title: 'शब्दशः और भाषण स्मरण', short: 'शब्दशः', desc: '4 चरण: एंकर पठन, 25-75% शब्द छिपाव, क्रम निर्माण और ब्लाइंड डिफ।' },
    },
    ingestionPartial: {
      tabPdf: 'PDF / टेक्स्ट अपलोड',
      tabPaste: 'नोट्स पेस्ट करें',
      tabLibrary: 'लाइब्रेरी और विषय',
      dropzoneTitle: 'यहाँ PDF, TXT या Markdown फ़ाइल छोड़ें',
      dropzoneBtn: 'फ़ाइल चुनें',
      generateBtn: 'अध्ययन पथ बनाएं',
      startOneClick: 'अभी अभ्यास करें',
      starterHeading: 'वन-क्लिक तैयार पाठ्यक्रम',
    },
    gamificationPartial: {
      streak: 'लगातार दिन',
      hearts: 'ऊर्जा',
      unlimitedMode: 'असीमित अभ्यास',
      quickReview: '3-मिनट SRS रिव्यू',
      startNode: 'शुरू करें',
      reviewNode: 'दोहराएं',
    },
    editorialHeading: 'संज्ञानात्मक विज्ञान: सक्रिय स्मरण याददाश्त को कैसे कई गुना बढ़ाता है',
    editorialIntro:
      'केवल बार-बार पढ़ना सीखने का भ्रम पैदा करता है। LearnCue आपके दस्तावेज़ों को सक्रिय अभ्यास में बदलता है।',
    faqHeading: 'अक्सर पूछे जाने वाले प्रश्न',
    footerPrivacy:
      '100% ब्राउज़र-आधारित लर्निंग इंजन। आपकी PDF फ़ाइलें, नोट्स और प्रगति स्थानीय रूप से संसाधित होती हैं और कभी बाहरी सर्वर पर नहीं भेजी जातीं।',
  }),
  ru: makeLocalizedBundle('ru', {
    seoTitle: 'LearnCue — Помогу выучить любой PDF, конспект, экзамен или речь',
    seoDesc:
      'Загрузите PDF или вставьте конспект — тренажёр пошагово подготовит вас к экзамену, тесту, дебатам или дословному пересказу прямо в браузере.',
    h1: 'Я научу вас запоминать любой PDF, конспект, экзамен или речь шаг за шагом',
    subtitle:
      'Извлекайте ключевые понятия за секунды и тренируйтесь с тестами, интервальным повторением, эссе и дословным сравнением слов.',
    privacyTag: '100% локально в браузере · Без API-ключей · Полная приватность',
    nav: { studio: 'Студия', modes: 'Режимы', guide: 'Методика', faq: 'FAQ', profilesBtn: 'Профили и JSON' },
    modes: {
      label: 'Цель обучения',
      exam: { title: 'Подготовка к экзамену', short: 'Экзамен', desc: 'Карточки понятий, пропуски в тексте и эссе с проверкой по критериям.' },
      test: { title: 'Быстрый тест', short: 'Тест', desc: 'Тесты из 4 вариантов, банк слов, Верно/Неверно и блиц на 60 секунд.' },
      debate: { title: 'Дебаты и логика', short: 'Дебаты', desc: 'Поиск сильных аргументов, логическая цепочка и быстрые опровержения.' },
      verbatim: { title: 'Дословное заучивание', short: 'Наизусть', desc: '4 шага: опорное чтение, скрытие 25–75% слов, сборка и точный diff.' },
    },
    ingestionPartial: {
      tabPdf: 'Загрузить PDF / Текст',
      tabPaste: 'Вставить конспект',
      tabLibrary: 'Библиотека и тема',
      dropzoneTitle: 'Перетащите файл PDF, TXT или Markdown сюда',
      dropzoneBtn: 'Выбрать файл',
      generateBtn: 'Создать курс',
      startOneClick: 'Начать тренировку',
      starterHeading: 'Готовые демо-курсы в один клик',
    },
    gamificationPartial: {
      streak: 'Серия',
      hearts: 'Энергия',
      unlimitedMode: 'Безлимитная практика',
      quickReview: '3-мин SRS обзор',
      startNode: 'Начать этап',
      reviewNode: 'Повторить',
    },
    editorialHeading: 'Когнитивная наука: почему активное вспоминание умножает запоминание',
    editorialIntro:
      'Пассивное перечитывание создаёт иллюзию знания. LearnCue превращает любой текст в серию точных проверок памяти.',
    faqHeading: 'Частые вопросы',
    footerPrivacy:
      'Полностью клиентский движок обучения. Ваши PDF-файлы, заметки и прогресс обрабатываются локально в браузере и никогда не отправляются на внешние серверы.',
  }),
  zh: makeLocalizedBundle('zh', {
    seoTitle: 'LearnCue — 手把手训练你掌握任意 PDF、考试重点与演讲稿',
    seoDesc:
      '上传 PDF 或粘贴笔记，系统在浏览器本地分步训练你通过考试、高速刷题、辩论反驳并逐字背诵演讲稿。',
    h1: '手把手训练你掌握并记住任意 PDF、考试重点或演讲稿',
    subtitle:
      '几秒内在本地提取核心概念，通过分阶段测验、间隔重复、要点评分与逐字对比训练轻松牢记。',
    privacyTag: '100% 浏览器本地教练 · 无需 API 密钥 · 隐私安全',
    nav: { studio: '学习工作室', modes: '学习模式', guide: '科学原理', faq: '常见问题', profilesBtn: '档案与备份' },
    modes: {
      label: '学习目标',
      exam: { title: '深度备考', short: '备考', desc: '核心概念卡、概念填空以及基于评分要点的论述题训练。' },
      test: { title: '高效刷题', short: '测验', desc: '四选一选择题、词库填空、判断正误与 60 秒闪电冲刺。' },
      debate: { title: '思辨与辩论', short: '辩论', desc: '辨析严密论点与谬误、逻辑顺序排列及快速反驳训练。' },
      verbatim: { title: '逐字背诵与演讲', short: '背诵', desc: '四阶段递进：锚点阅读、25%-75% 渐进遮蔽、句段重组与盲写对比。' },
    },
    ingestionPartial: {
      tabPdf: '上传 PDF / 文本',
      tabPaste: '粘贴笔记',
      tabLibrary: '课程库与主题',
      dropzoneTitle: '拖放 PDF、TXT 或 Markdown 文件到此处',
      dropzoneBtn: '选择文件',
      generateBtn: '生成学习路径',
      startOneClick: '立即开始',
      starterHeading: '一键即练精选课程',
    },
    gamificationPartial: {
      streak: '连续天数',
      hearts: '精力',
      unlimitedMode: '无限练习模式',
      quickReview: '3 分钟 SRS 复习',
      startNode: '开始单元',
      reviewNode: '再次练习',
    },
    editorialHeading: '认知科学原理：为什么主动回忆能成倍提升记忆留存率',
    editorialIntro:
      '被动重读会制造“已掌握”的错觉。LearnCue 基于四大认知科学原则，将文档转化为高效提取练习。',
    faqHeading: '常见问题解答',
    footerPrivacy:
      '100% 客户端学习引擎。您上传的 PDF、笔记和学习进度仅在本地浏览器处理，绝不发送到任何外部服务器。',
  }),
  ja: makeLocalizedBundle('ja', {
    seoTitle: 'LearnCue — あらゆる PDF・試験範囲・スピーチの暗記と習得を徹底指導',
    seoDesc:
      'PDFやノートを読み込むだけで、試験対策・4択クイズ・ディベート・逐語暗記までブラウザ内でステップ形式にトレーニングできます。',
    h1: 'どんなPDF・試験範囲・スピーチも、ステップ形式で確実に覚えられるよう鍛えます',
    subtitle:
      '数秒で重要概念を抽出し、クイズ・間隔反復・記述評価・逐語ディフ暗記で無理なく定着させましょう。',
    privacyTag: '100% クライアント学習コーチ · APIキー不要 · 完全プライバシー保護',
    nav: { studio: '学習スタジオ', modes: '学習モード', guide: '学習理論', faq: 'FAQ', profilesBtn: 'プロファイル/JSON' },
    modes: {
      label: '学習目的',
      exam: { title: '試験対策', short: '試験', desc: 'コア概念カード、穴埋め問題、ルーブリック採点付きの記述演習。' },
      test: { title: '高速クイズ', short: 'クイズ', desc: '4択問題、語群穴埋め、正誤判定、60秒ライトニング演習。' },
      debate: { title: 'ディベート・論理', short: '議論', desc: '妥当な論拠と誤謬の見分け、論理順序の並べ替え、反論トレーニング。' },
      verbatim: { title: '逐語暗記・スピーチ', short: '暗記', desc: '4段階学習：アンカー読解、25-75%段階マスク、語順再構築、ブラインド比較。' },
    },
    ingestionPartial: {
      tabPdf: 'PDF / テキスト読込',
      tabPaste: 'ノートを貼り付け',
      tabLibrary: 'ライブラリ・自由テーマ',
      dropzoneTitle: 'PDF、TXT、または Markdown ファイルをここにドロップ',
      dropzoneBtn: 'ファイルを選択',
      generateBtn: '学習パスを生成',
      startOneClick: 'すぐ練習する',
      starterHeading: 'ワンクリックで試せるサンプルコース',
    },
    gamificationPartial: {
      streak: '連続日数',
      hearts: 'エナジー',
      unlimitedMode: '無制限練習モード',
      quickReview: '3分 SRS 復習',
      startNode: '学習開始',
      reviewNode: '復習する',
    },
    editorialHeading: '認知科学に基づく設計：アクティブリコールが記憶定着を飛躍させる理由',
    editorialIntro:
      '受動的な再読は「覚えたつもり」を生み出します。LearnCue はあらゆる教材を能動的な想起テストへと変換します。',
    faqHeading: 'よくある質問',
    footerPrivacy:
      '100% クライアントサイド学習エンジン。アップロードしたPDF、ノート、学習進捗はブラウザ内のみで処理され、外部サーバーへ送信されることはありません。',
  }),
};
