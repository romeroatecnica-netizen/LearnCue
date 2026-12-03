import React, { useMemo, useState } from 'react';
import { Brain, CheckCircle2, EyeOff, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { SupportedLang } from '../config/seo';
import { StudyCourse } from '../types/study';

interface MnemonicsLabProps {
  lang: SupportedLang;
  activeCourse: StudyCourse | null;
  onAwardXp?: (xp: number) => void;
}

type MnemonicTab = 'loci' | 'acronyms' | 'quiz';

interface QuizQuestion {
  id: string;
  qEs: string;
  qEn: string;
  optionsEs: string[];
  optionsEn: string[];
  correctIdx: number;
  whyEs: string;
  whyEn: string;
}

const MNEMONIC_QUIZ: QuizQuestion[] = [
  {
    id: 'mq1',
    qEs: '¿Por qué el Método Loci (Palacio de la Memoria) multiplica el recuerdo ordenado de una lista?',
    qEn: 'Why does the Method of Loci (Memory Palace) dramatically improve ordered list recall?',
    optionsEs: [
      'Porque aprovecha la memoria espacial y visual del hipocampo anclando ideas a rutas familiares.',
      'Porque repite el texto en voz baja cien veces hasta memorizarlo mecánicamente.',
      'Porque elimina cualquier imagen mental para centrarse solo en texto plano.',
      'Porque sustituye el sueño y el repaso espaciado por una sola lectura rápida.',
    ],
    optionsEn: [
      'It leverages hippocampal spatial-visual memory by anchoring ideas to familiar physical routes.',
      'It relies on repeating plain text silently one hundred times in a single block.',
      'It removes mental imagery to focus purely on abstract definitions.',
      'It replaces sleep and spaced repetition with one speed-reading pass.',
    ],
    correctIdx: 0,
    whyEs: 'El cerebro humano evolucionó recordando recorridos físicos; asociar cada concepto a una habitación crea pistas espaciales automáticas.',
    whyEn: 'Human memory excels at spatial navigation; placing concepts in distinct physical rooms creates reliable retrieval cues.',
  },
  {
    id: 'mq2',
    qEs: 'Según el efecto Von Restorff (efecto de aislamiento), ¿qué imagen mental recordarás mejor en una cadena mnemotécnica?',
    qEn: 'According to the Von Restorff (isolation) effect, which mental image sticks best in a mnemonic link?',
    optionsEs: [
      'Una escena exagerada, absurda, en movimiento y con contraste emocional.',
      'Una foto gris, estática y parecida al resto de los conceptos.',
      'Una definición jurídica copiada palabra por palabra sin metáforas.',
      'Una lista escrita en fuente pequeña sin colores ni separaciones.',
    ],
    optionsEn: [
      'An exaggerated, absurd, moving scene with vivid sensory contrast.',
      'A plain, static, neutral diagram identical to surrounding items.',
      'A literal abstract definition copied without visual metaphors.',
      'A dense monochrome paragraph with zero visual breaks.',
    ],
    correctIdx: 0,
    whyEs: 'Lo distintivo e inusual sobresale de la memoria de fondo y reduce la interferencia entre ítems parecidos.',
    whyEn: 'Distinctive, bizarre imagery stands out against background noise and prevents interference between similar terms.',
  },
  {
    id: 'mq3',
    qEs: 'La regla de chunking (George Miller, 7±2) recomienda agrupar datos complejos porque:',
    qEn: 'Chunking (George Miller’s 7±2 rule) improves study efficiency because:',
    optionsEs: [
      'La memoria de trabajo tiene capacidad limitada y retiene mejor 3 a 5 bloques con significado que 15 datos sueltos.',
      'Leer bloques de más de 500 palabras seguidas reduce la carga cognitiva.',
      'Permite estudiar sin comprobar nunca si recuerdas los conceptos.',
      'Sirve únicamente para números de teléfono y no para leyes o ciencias.',
    ],
    optionsEn: [
      'Working memory has strict capacity limits and handles 3-5 meaningful chunks better than 15 isolated facts.',
      'Reading 500 uninterrupted words lowers cognitive load automatically.',
      'It removes the need for self-testing or active retrieval.',
      'It only applies to phone numbers and never to conceptual exams.',
    ],
    correctIdx: 0,
    whyEs: 'Agrupar 12 conceptos en 3 familias o acrónimos libera capacidad en la memoria de trabajo para consolidarlos.',
    whyEn: 'Grouping 12 items into 3 meaningful clusters or acronyms frees working memory capacity for long-term encoding.',
  },
  {
    id: 'mq4',
    qEs: '¿Para qué sirve específicamente el Sistema Mayor (código fonético número-consonante) al estudiar historia, leyes o medicina?',
    qEn: 'What is the Major System (number-to-consonant phonetic code) specifically designed for when studying history or law?',
    optionsEs: [
      'Convertir fechas, artículos o cifras abstractas en palabras e imágenes concretas fáciles de visualizar.',
      'Acelerar la lectura diagonal saltándose los sustantivos.',
      'Resumir textos largos eliminando todos los datos numéricos.',
      'Tomar apuntes en clase sin mirar el cuaderno.',
    ],
    optionsEn: [
      'Converting abstract dates, article numbers, or statistics into concrete visual words and scenes.',
      'Skimming textbooks while skipping all nouns.',
      'Summarizing long chapters by deleting every numeric figure.',
      'Taking blind lecture notes without looking at the page.',
    ],
    correctIdx: 0,
    whyEs: 'Los números son abstractos y difíciles de retener; al traducir dígitos a consonantes (ej. 1=T/D, 2=N, 3=M) creas imágenes memorables.',
    whyEn: 'Numbers lack natural sensory hooks; mapping digits to consonant sounds turns numbers like 1789 into memorable visual stories.',
  },
  {
    id: 'mq5',
    qEs: '¿Qué combina la Teoría de la Codificación Dual (Allan Paivio) para reforzar el recuerdo?',
    qEn: 'What does Dual Coding Theory (Allan Paivio) combine to double retrieval pathways?',
    optionsEs: [
      'Canal verbal (palabras clave/explicación) + canal visual (esquemas, símbolos o escenas mentales).',
      'Leer dos veces el mismo párrafo con distinto rotulador fluorescente.',
      'Escuchar música con letra mientras redactas un ensayo.',
      'Estudiar exactamente la misma asignatura el día previo durante 10 horas.',
    ],
    optionsEn: [
      'Verbal encoding (keywords/explanations) + visual encoding (diagrams, spatial anchors, or mental imagery).',
      'Re-reading the same paragraph twice using two highlighter colors.',
      'Listening to lyrical music while drafting an essay.',
      'Cramming one topic for 10 continuous hours the night before.',
    ],
    correctIdx: 0,
    whyEs: 'Al codificar en paralelo como texto y como imagen/esquema, creas dos rutas independientes de recuperación en el examen.',
    whyEn: 'Storing an idea both verbally and visually gives you two independent retrieval routes during an exam.',
  },
  {
    id: 'mq6',
    qEs: 'Al detectar que solo memorizas definiciones sin entenderlas, ¿qué técnica aplica la Prueba Feynman?',
    qEn: 'When you notice rote memorization without true understanding, what does the Feynman Technique require?',
    optionsEs: [
      'Explicar el concepto en lenguaje sencillo como si enseñaras a un principiante, detectando lagunas reales.',
      'Subrayar con más intensidad las palabras técnicas en latín o inglés.',
      'Copiar el resumen tres veces antes de dormir.',
      'Memorizar el índice del libro sin hacer preguntas prácticas.',
    ],
    optionsEn: [
      'Explaining the concept in plain, simple language as if teaching a beginner to expose hidden gaps.',
      'Highlighting technical jargon even more heavily.',
      'Copying the textbook summary verbatim three times.',
      'Memorizing chapter titles without testing comprehension.',
    ],
    correctIdx: 0,
    whyEs: 'Simplificar sin esconderse tras jerga técnica revela de inmediato qué eslabón lógico necesitas repasar.',
    whyEn: 'Explaining plainly without hiding behind jargon immediately exposes which causal step needs review.',
  },
];

export const MnemonicsLab: React.FC<MnemonicsLabProps> = ({
  lang,
  activeCourse,
  onAwardXp,
}) => {
  const isEs = lang === 'es';
  const [activeTab, setActiveTab] = useState<MnemonicTab>('loci');

  // Tab 1: Method of Loci interactive trainer
  const lociStations = useMemo(() => {
    const roomsEs = [
      { room: '1. Puerta de entrada', cue: 'Imagínalo colgado del picaporte gigante' },
      { room: '2. Recibidor / Espejo', cue: 'Reflejado en el espejo con luces de neón' },
      { room: '3. Mesa del salón', cue: 'En movimiento saltando sobre la mesa' },
      { room: '4. Cocina / Nevera', cue: 'Congelado o cocinándose con humo de colores' },
      { room: '5. Ventana / Balcón', cue: 'Lanzándose en paracaídas hacia la calle' },
    ];
    const roomsEn = [
      { room: '1. Front Door', cue: 'Hanging oversized from the brass doorknob' },
      { room: '2. Hallway Mirror', cue: 'Glowing inside the mirror with neon sparks' },
      { room: '3. Dining Table', cue: 'Spinning and bouncing across the wooden table' },
      { room: '4. Kitchen Fridge', cue: 'Frozen inside ice cubes or steaming on the stove' },
      { room: '5. Balcony Window', cue: 'Parachuting outside over the skyline' },
    ];

    const defaultConceptsEs = [
      'Recuerdo Activo',
      'Curva del Olvido',
      'Repetición Espaciada',
      'Intercalado',
      'Técnica Feynman',
    ];
    const defaultConceptsEn = [
      'Active Recall',
      'Forgetting Curve',
      'Spaced Repetition',
      'Interleaving',
      'Feynman Check',
    ];

    const customConcepts = activeCourse?.keyTerms?.slice(0, 5) || [];
    const concepts =
      customConcepts.length >= 5
        ? customConcepts
        : isEs
        ? defaultConceptsEs
        : defaultConceptsEn;

    return (isEs ? roomsEs : roomsEn).map((r, idx) => ({
      id: `loc_${idx}`,
      idx,
      room: r.room,
      cue: r.cue,
      concept: concepts[idx],
    }));
  }, [activeCourse, isEs]);

  const [lociTesting, setLociTesting] = useState(false);
  const [lociOrder, setLociOrder] = useState<number[]>([]);
  const [lociChecked, setLociChecked] = useState(false);

  const scrambledLoci = useMemo(() => {
    return [...lociStations].sort((a, b) => ((a.idx * 3 + 2) % 5) - ((b.idx * 3 + 2) % 5));
  }, [lociStations]);

  // Tab 2: Acronym & Major System trainer
  const [customWordsInput, setCustomWordsInput] = useState('');
  const [acronymRecallInputs, setAcronymRecallInputs] = useState<string[]>([]);
  const [acronymTesting, setAcronymTesting] = useState(false);
  const [acronymChecked, setAcronymChecked] = useState(false);

  const acronymTargetWords = useMemo(() => {
    const parsed = customWordsInput
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2)
      .slice(0, 6);
    if (parsed.length >= 3) return parsed;
    if (activeCourse?.keyTerms && activeCourse.keyTerms.length >= 4) {
      return activeCourse.keyTerms.slice(0, 5);
    }
    return isEs
      ? ['Objetivo', 'Síntesis', 'Evidencia', 'Repaso', 'Aplicación']
      : ['Recall', 'Interleave', 'Spacing', 'Encode', 'Test'];
  }, [customWordsInput, activeCourse, isEs]);

  const acronymCode = acronymTargetWords.map((w) => w.charAt(0).toUpperCase()).join('-');

  // Major system mini-drill
  const [majorChoice, setMajorChoice] = useState<number | null>(null);
  const [majorChecked, setMajorChecked] = useState(false);

  // Tab 3: Study & Mnemonic Quiz
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const currentQ = MNEMONIC_QUIZ[quizIdx];

  return (
    <section
      id="mnemonics-lab"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEs
                ? 'Laboratorio de Mnemotecnia · Entrenamiento Práctico'
                : 'Mnemonics & Memory Techniques Lab · Interactive Drills'}
            </span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
            {isEs
              ? 'Trucos mnemotécnicos y técnicas de estudio con pruebas reales'
              : 'Mnemonic Hacks & Cognitive Study Techniques with Live Drills'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {isEs
              ? 'Practica el Palacio de la Memoria (Método Loci), fabrica acrónimos con tus propios conceptos clave y supera el test de técnicas cognitivas.'
              : 'Train with the Method of Loci Memory Palace, test custom acronym chains from your notes, and pass the cognitive-strategy quiz.'}
          </p>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'loci', labelEs: 'Palacio Loci', labelEn: 'Memory Palace' },
              { id: 'acronyms', labelEs: 'Acrónimos y Cifras', labelEn: 'Acronyms & Pegs' },
              { id: 'quiz', labelEs: 'Test de Técnicas (6)', labelEn: 'Techniques Quiz (6)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isEs ? tab.labelEs : tab.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: MEMORY PALACE (LOCI) */}
      {activeTab === 'loci' && (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              {lociTesting
                ? isEs
                  ? 'Prueba activa: pulsa los conceptos en el orden exacto del recorrido (de la puerta 1 al balcón 5).'
                  : 'Active recall test: tap the concepts in exact room order from Station 1 to Station 5.'
                : isEs
                ? 'Visualiza cada concepto haciendo algo absurdo en esa habitación durante 15 segundos y pulsa "Iniciar prueba".'
                : 'Picture each concept doing something exaggerated in its room for 15 seconds, then start the recall test.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setLociTesting(!lociTesting);
                setLociOrder([]);
                setLociChecked(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lociTesting
                  ? isEs
                    ? 'Ver palacio completo'
                    : 'Show full palace'
                  : isEs
                  ? 'Ocultar conceptos y hacer prueba'
                  : 'Hide concepts & run test'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {lociStations.map((st, pos) => {
              const chosenIdx = lociOrder[pos];
              const chosenConcept =
                chosenIdx !== undefined ? lociStations[chosenIdx]?.concept : null;
              const isMatch = lociChecked && chosenIdx === st.idx;

              return (
                <div
                  key={st.id}
                  className={`rounded-lg border p-3.5 transition-colors ${
                    lociChecked
                      ? isMatch
                        ? 'border-emerald-300 bg-emerald-50/60'
                        : 'border-rose-300 bg-rose-50/60'
                      : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="text-[11px] font-bold text-indigo-700">{st.room}</div>
                  {!lociTesting ? (
                    <>
                      <div className="mt-1.5 font-display text-sm font-bold text-slate-900">
                        {st.concept}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{st.cue}</p>
                    </>
                  ) : (
                    <div className="mt-2 min-h-[44px] rounded border border-dashed border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800">
                      {chosenConcept || (isEs ? '¿Concepto?' : 'Concept?')}
                      {lociChecked && !isMatch && (
                        <div className="mt-1 text-[11px] font-medium text-emerald-700">
                          → {st.concept}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {lociTesting && (
            <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
              <div className="flex flex-wrap gap-2">
                {scrambledLoci.map((st) => {
                  const used = lociOrder.includes(st.idx);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      disabled={used || lociChecked}
                      onClick={() => setLociOrder((prev) => [...prev, st.idx])}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        used
                          ? 'border-slate-200 bg-slate-100 text-slate-400'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-indigo-600 hover:text-indigo-700'
                      }`}
                    >
                      {st.concept}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setLociOrder([]);
                    setLociChecked(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEs ? 'Reiniciar orden' : 'Reset sequence'}</span>
                </button>

                {!lociChecked ? (
                  <button
                    type="button"
                    disabled={lociOrder.length < lociStations.length}
                    onClick={() => {
                      setLociChecked(true);
                      const hits = lociStations.filter((s, i) => lociOrder[i] === s.idx).length;
                      if (hits >= 4 && onAwardXp) onAwardXp(20);
                    }}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isEs ? 'Comprobar Palacio Loci' : 'Verify Palace Order'}
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-700 tabular-nums">
                    {lociStations.filter((s, i) => lociOrder[i] === s.idx).length}/
                    {lociStations.length} {isEs ? 'ubicaciones correctas (+20 XP si ≥4)' : 'stations exact'}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACRONYMS & MAJOR SYSTEM */}
      {activeTab === 'acronyms' && (
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/50 p-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                {isEs ? '1. Constructor y prueba de Acrónimos' : '1. Custom Acronym & Recall Drill'}
              </h3>
              <span className="rounded bg-indigo-100 px-2.5 py-0.5 font-mono-tabular text-xs font-bold text-indigo-800">
                {acronymCode}
              </span>
            </div>

            <div>
              <label htmlFor="acronym-words-input" className="mb-1 block text-xs font-medium text-slate-600">
                {isEs
                  ? 'Escribe 3 a 6 conceptos separados por comas (o usa los de tu curso actual):'
                  : 'Enter 3–6 key terms separated by commas (or practice with your current course):'}
              </label>
              <input
                id="acronym-words-input"
                type="text"
                value={customWordsInput}
                onChange={(e) => {
                  setCustomWordsInput(e.target.value);
                  setAcronymTesting(false);
                  setAcronymChecked(false);
                }}
                placeholder={acronymTargetWords.join(', ')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            {!acronymTesting ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {acronymTargetWords.map((w, idx) => (
                    <div
                      key={`${w}_${idx}`}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    >
                      <span className="font-mono-tabular font-bold text-indigo-700">
                        {w.charAt(0).toUpperCase()}
                      </span>
                      <span className="text-slate-800">{w.slice(1)}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAcronymTesting(true);
                    setAcronymChecked(false);
                    setAcronymRecallInputs(acronymTargetWords.map(() => ''));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isEs ? 'Ocultar palabras y probar acrónimo' : 'Hide terms & test acronym'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {acronymTargetWords.map((word, i) => {
                    const userVal = acronymRecallInputs[i] || '';
                    const ok =
                      acronymChecked &&
                      userVal.trim().toLowerCase() === word.trim().toLowerCase();
                    return (
                      <div key={`${word}_${i}`} className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-indigo-600 font-mono-tabular text-xs font-bold text-white">
                          {word.charAt(0).toUpperCase()}
                        </span>
                        <input
                          type="text"
                          disabled={acronymChecked}
                          value={userVal}
                          onChange={(e) => {
                            const next = [...acronymRecallInputs];
                            next[i] = e.target.value;
                            setAcronymRecallInputs(next);
                          }}
                          placeholder={`${word.charAt(0)}... (${word.length})`}
                          className={`w-full rounded-md border px-2.5 py-1.5 text-xs focus:outline-none ${
                            acronymChecked
                              ? ok
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                                : 'border-rose-400 bg-rose-50 text-rose-900'
                              : 'border-slate-300 bg-white'
                          }`}
                        />
                        {acronymChecked && !ok && (
                          <span className="text-[11px] font-semibold text-emerald-700 whitespace-nowrap">
                            {word}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3">
                  {!acronymChecked ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAcronymChecked(true);
                        const hits = acronymTargetWords.filter(
                          (w, i) =>
                            (acronymRecallInputs[i] || '').trim().toLowerCase() ===
                            w.trim().toLowerCase()
                        ).length;
                        if (hits >= acronymTargetWords.length - 1 && onAwardXp) {
                          onAwardXp(15);
                        }
                      }}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      {isEs ? 'Comprobar acrónimo' : 'Check recall'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setAcronymTesting(false);
                        setAcronymChecked(false);
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {isEs ? 'Volver a editar' : 'Edit terms'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Major System Quick Drill */}
          <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/50 p-4 lg:col-span-5">
            <h3 className="font-display text-sm font-bold text-slate-900">
              {isEs ? '2. Sistema Mayor para fechas y leyes' : '2. Major System for Dates & Statutes'}
            </h3>
            <p className="text-xs text-slate-600">
              {isEs
                ? 'Código fonético base: 1 = T/D · 2 = N · 3 = M · 4 = R/C · 5 = L · 6 = S/Z · 7 = F · 8 = G/J · 9 = B/P · 0 = Rr/Ch.'
                : 'Base phonetic map: 1 = T/D · 2 = N · 3 = M · 4 = R · 5 = L · 6 = J/Sh · 7 = K/G · 8 = F/V · 9 = P/B · 0 = S/Z.'}
            </p>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
              <div className="font-semibold text-slate-900">
                {isEs
                  ? 'Prueba rápida: ¿Qué palabra-imagen codifica el artículo o número 14 (1=T, 4=R)?'
                  : 'Quick drill: Which concrete image word encodes statute number 14 (1=T, 4=R)?'}
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {(isEs ? ['Toro (T-R)', 'Nube (N-B)', 'Mesa (M-S)', 'Foca (F-C)'] : ['Tire (T-R)', 'Map (M-P)', 'Sun (S-N)', 'Bike (B-K)']).map(
                  (opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={majorChecked}
                      onClick={() => setMajorChoice(idx)}
                      className={`rounded-md border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        majorChecked
                          ? idx === 0
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                            : majorChoice === idx
                            ? 'border-rose-500 bg-rose-50 text-rose-900'
                            : 'border-slate-200 bg-white text-slate-500'
                          : majorChoice === idx
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  )
                )}
              </div>
              {!majorChecked ? (
                <button
                  type="button"
                  disabled={majorChoice === null}
                  onClick={() => {
                    setMajorChecked(true);
                    if (majorChoice === 0 && onAwardXp) onAwardXp(10);
                  }}
                  className="mt-3 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isEs ? 'Comprobar cifra' : 'Verify code'}
                </button>
              ) : (
                <p className="mt-2 text-[11px] font-medium text-emerald-700">
                  {isEs
                    ? '¡Exacto! Las consonantes T (1) + R (4) forman una imagen fácil de visualizar.'
                    : 'Exact! Consonants T (1) + R (4) create an instant concrete image.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TECHNIQUES QUIZ */}
      {activeTab === 'quiz' && (
        <div className="mt-5">
          {quizDone ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-6 text-center">
              <div className="font-display text-lg font-bold text-slate-900">
                {isEs ? 'Test de Técnicas Completado' : 'Techniques Quiz Completed'}
              </div>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-emerald-700">
                {quizScore}/{MNEMONIC_QUIZ.length}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuizIdx(0);
                  setQuizSelected(null);
                  setQuizChecked(false);
                  setQuizScore(0);
                  setQuizDone(false);
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEs ? 'Repetir test' : 'Retake quiz'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/50 p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 tabular-nums">
                <span>
                  {isEs ? 'Pregunta' : 'Question'} {quizIdx + 1}/{MNEMONIC_QUIZ.length}
                </span>
                <span>
                  {isEs ? 'Aciertos' : 'Score'}: {quizScore}
                </span>
              </div>

              <h3 className="font-display text-base font-bold text-slate-900">
                {isEs ? currentQ.qEs : currentQ.qEn}
              </h3>

              <div className="space-y-2">
                {(isEs ? currentQ.optionsEs : currentQ.optionsEn).map((opt, idx) => {
                  const isSel = quizSelected === idx;
                  const isRight = idx === currentQ.correctIdx;
                  let cls = 'border-slate-200 bg-white text-slate-800 hover:border-slate-300';
                  if (quizChecked) {
                    if (isRight) cls = 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                    else if (isSel) cls = 'border-rose-600 bg-rose-50 text-rose-900';
                  } else if (isSel) {
                    cls = 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={quizChecked}
                      onClick={() => setQuizSelected(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-start text-xs transition-colors ${cls}`}
                    >
                      <span>{opt}</span>
                      {quizChecked && isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                      {quizChecked && isSel && !isRight && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
                    </button>
                  );
                })}
              </div>

              {quizChecked && (
                <p className="rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700">
                  {isEs ? currentQ.whyEs : currentQ.whyEn}
                </p>
              )}

              <div className="flex justify-end">
                {!quizChecked ? (
                  <button
                    type="button"
                    disabled={quizSelected === null}
                    onClick={() => {
                      setQuizChecked(true);
                      if (quizSelected === currentQ.correctIdx) {
                        setQuizScore((s) => s + 1);
                        if (onAwardXp) onAwardXp(15);
                      }
                    }}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isEs ? 'Comprobar respuesta' : 'Check answer'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (quizIdx + 1 < MNEMONIC_QUIZ.length) {
                        setQuizIdx((i) => i + 1);
                        setQuizSelected(null);
                        setQuizChecked(false);
                      } else {
                        setQuizDone(true);
                      }
                    }}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {quizIdx + 1 < MNEMONIC_QUIZ.length
                      ? isEs
                        ? 'Siguiente pregunta'
                        : 'Next question'
                      : isEs
                      ? 'Ver resultado'
                      : 'See result'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
