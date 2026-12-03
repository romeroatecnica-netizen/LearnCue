import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Network, RotateCcw, XCircle } from 'lucide-react';
import { SupportedLang } from '../config/seo';
import { StudyCourse } from '../types/study';

interface MindMapLabProps {
  lang: SupportedLang;
  activeCourse: StudyCourse | null;
  onAwardXp?: (xp: number) => void;
}

interface MindMapBranch {
  id: string;
  label: string;
  colorClass: string;
  leaves: string[];
}

type MindMapTab = 'explorer' | 'prune' | 'classify' | 'missing';

interface PruneDrill {
  sentenceEs: string;
  sentenceEn: string;
  optionsEs: string[];
  optionsEn: string[];
  correctIdx: number;
  whyEs: string;
  whyEn: string;
}

const PRUNE_DRILLS: PruneDrill[] = [
  {
    sentenceEs:
      '«La repetición espaciada consiste en volver a estudiar la información justo antes de que se olvide para reforzar las neuronas.»',
    sentenceEn:
      '"Spaced repetition means reviewing target material right before forgetting occurs so neural pathways strengthen."',
    optionsEs: [
      'Repaso espaciado',
      'Volver a estudiar la información justo antes de que se olvide',
      'Consiste en volver a estudiar para reforzar las neuronas',
      'Repetición antes de que ocurra el deterioro de la memoria',
    ],
    optionsEn: [
      'Spaced review',
      'Reviewing target material right before forgetting occurs',
      'It means reviewing so neural pathways strengthen',
      'Repetition before memory decay happens over time',
    ],
    correctIdx: 0,
    whyEs: 'Tony Buzan recomienda 1–2 palabras por rama: una etiqueta breve dispara toda la asociación sin saturar la vista.',
    whyEn: 'Tony Buzan’s core rule uses 1–2 word triggers per branch so visual scanning sparks full recall.',
  },
  {
    sentenceEs:
      '«En un debate riguroso, quien afirma una tesis nueva tiene la obligación de aportar pruebas verificables que la respalden.»',
    sentenceEn:
      '"In rigorous debate, the speaker making a positive claim carries the duty to provide falsifiable evidence."',
    optionsEs: [
      'Carga de prueba',
      'Quien afirma una tesis nueva tiene la obligación de probarla',
      'En un debate riguroso aportar pruebas verificables',
      'Obligación de demostrar cualquier tesis que sea nueva',
    ],
    optionsEn: [
      'Burden of proof',
      'The speaker making a positive claim carries the duty',
      'In rigorous debate provide falsifiable evidence',
      'Obligation to prove any new thesis presented',
    ],
    correctIdx: 0,
    whyEs: '"Carga de prueba" condensa toda la regla jurídica y argumentativa en un único nodo reutilizable.',
    whyEn: '"Burden of proof" compresses the full legal and debate rule into a high-signal anchor.',
  },
  {
    sentenceEs:
      '«Cuando los precios suben por debajo del equilibrio oficial, los compradores demandan más unidades de las que hay disponibles.»',
    sentenceEn:
      '"When a binding price ceiling sits below equilibrium, buyers demand more units than producers supply."',
    optionsEs: [
      'Precio máximo → Escasez',
      'Cuando los precios suben por debajo del equilibrio los compradores',
      'Demandan más unidades de las que hay disponibles en el mercado',
      'Equilibrio oficial por debajo de la demanda disponible',
    ],
    optionsEn: [
      'Price ceiling → Shortage',
      'When a binding ceiling sits below equilibrium buyers demand',
      'Buyers demand more units than producers actually supply',
      'Official equilibrium below available market demand',
    ],
    correctIdx: 0,
    whyEs: 'Un conector causal corto ("Causa → Efecto") permite reconstruir la gráfica completa de oferta y demanda.',
    whyEn: 'A crisp 2-word causal trigger lets you reconstruct the entire supply-and-demand diagram.',
  },
];

export const MindMapLab: React.FC<MindMapLabProps> = ({
  lang,
  activeCourse,
  onAwardXp,
}) => {
  const isEs = lang === 'es';
  const [activeTab, setActiveTab] = useState<MindMapTab>('explorer');
  const [templateChoice, setTemplateChoice] = useState<'course' | 'memory' | 'debate'>(
    activeCourse ? 'course' : 'memory'
  );
  const [hideLeavesMode, setHideLeavesMode] = useState(false);
  const [revealedLeaves, setRevealedLeaves] = useState<string[]>([]);

  // Prune exercise state
  const [pruneIdx, setPruneIdx] = useState(0);
  const [pruneChoice, setPruneChoice] = useState<number | null>(null);
  const [pruneChecked, setPruneChecked] = useState(false);

  // Classify exercise state
  const [branchAssignments, setBranchAssignments] = useState<Record<string, number>>({});
  const [classifyChecked, setClassifyChecked] = useState(false);

  // Missing node exercise state
  const [missingChoice, setMissingChoice] = useState<number | null>(null);
  const [missingChecked, setMissingChecked] = useState(false);

  const branchColors = [
    'border-indigo-300 bg-indigo-50/70 text-indigo-900',
    'border-emerald-300 bg-emerald-50/70 text-emerald-900',
    'border-amber-300 bg-amber-50/70 text-amber-900',
    'border-rose-300 bg-rose-50/70 text-rose-900',
  ];

  const activeMap = useMemo(() => {
    if (templateChoice === 'course' && activeCourse && activeCourse.sections.length > 0) {
      const branches: MindMapBranch[] = activeCourse.sections.slice(0, 4).map((sec, idx) => ({
        id: sec.id,
        label: sec.title.split(':')[0].slice(0, 32),
        colorClass: branchColors[idx % branchColors.length],
        leaves:
          sec.keyConcepts.length > 0
            ? sec.keyConcepts.slice(0, 3)
            : [sec.title.slice(0, 22)],
      }));
      return {
        center: activeCourse.title.slice(0, 34),
        branches,
      };
    }

    if (templateChoice === 'debate') {
      return {
        center: isEs ? 'Debate Sólido' : 'Sound Debate',
        branches: [
          {
            id: 'd1',
            label: isEs ? '1. Tesis' : '1. Claim',
            colorClass: branchColors[0],
            leaves: isEs
              ? ['Definición clara', 'Alcance acotado', 'Carga de prueba']
              : ['Clear scope', 'Defined terms', 'Burden of proof'],
          },
          {
            id: 'd2',
            label: isEs ? '2. Evidencia' : '2. Evidence',
            colorClass: branchColors[1],
            leaves: isEs
              ? ['Datos controlados', 'Mecanismo causal', 'Criterio falsable']
              : ['Controlled data', 'Causal link', 'Falsifiability'],
          },
          {
            id: 'd3',
            label: isEs ? '3. Defensa' : '3. Rebuttal',
            colorClass: branchColors[2],
            leaves: isEs
              ? ['Principio de acero', 'Evitar hombre de paja', 'Contraejemplo']
              : ['Steelmanning', 'No strawman', 'Counterexample'],
          },
        ],
      };
    }

    return {
      center: isEs ? 'Aprender Mejor' : 'Deep Learning',
      branches: [
        {
          id: 'm1',
          label: isEs ? 'Codificación' : 'Encoding',
          colorClass: branchColors[0],
          leaves: isEs
            ? ['Palabras clave', 'Imágenes absurdas', 'Método Loci']
            : ['Keywords', 'Vivid imagery', 'Method of Loci'],
        },
        {
          id: 'm2',
          label: isEs ? 'Recuperación' : 'Retrieval',
          colorClass: branchColors[1],
          leaves: isEs
            ? ['Recuerdo activo', 'Test sin mirar', 'Técnica Feynman']
            : ['Active recall', 'Closed-book quiz', 'Feynman test'],
        },
        {
          id: 'm3',
          label: isEs ? 'Planificación' : 'Scheduling',
          colorClass: branchColors[2],
          leaves: isEs
            ? ['Repaso espaciado', 'Intercalado', 'Descanso / sueño']
            : ['Spaced intervals', 'Interleaving', 'Sleep consolidation'],
        },
      ],
    };
  }, [templateChoice, activeCourse, isEs]);

  const classifyItems = useMemo(
    () =>
      isEs
        ? [
            { id: 'c1', text: 'Tarjetas sin mirar', correctBranch: 1 },
            { id: 'c2', text: 'Palacio de la Memoria', correctBranch: 0 },
            { id: 'c3', text: 'Intervalos 1-3-7-21d', correctBranch: 2 },
            { id: 'c4', text: 'Acrónimos visuales', correctBranch: 0 },
            { id: 'c5', text: 'Alternar temas (Intercalado)', correctBranch: 2 },
            { id: 'c6', text: 'Explicación Feynman', correctBranch: 1 },
          ]
        : [
            { id: 'c1', text: 'Closed-book flashcards', correctBranch: 1 },
            { id: 'c2', text: 'Memory Palace (Loci)', correctBranch: 0 },
            { id: 'c3', text: '1-3-7-21d intervals', correctBranch: 2 },
            { id: 'c4', text: 'Visual acronyms', correctBranch: 0 },
            { id: 'c5', text: 'Topic interleaving', correctBranch: 2 },
            { id: 'c6', text: 'Feynman check', correctBranch: 1 },
          ],
    [isEs]
  );

  const classifyBranchLabels = isEs
    ? ['Rama A: Codificación', 'Rama B: Recuperación', 'Rama C: Planificación']
    : ['Branch A: Encoding', 'Branch B: Retrieval', 'Branch C: Scheduling'];

  const currentPrune = PRUNE_DRILLS[pruneIdx];

  return (
    <section
      id="mindmaps-lab"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEs
                ? 'Mapas Mentales · Arquitectura Visual + Ejercicios'
                : 'Mind Mapping Studio · Visual Structure & Exercises'}
            </span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
            {isEs
              ? 'Aprende a crear Mapas Mentales y entrena con ejercicios guiados'
              : 'Master Visual Mind Maps with Interactive Structure Exercises'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {isEs
              ? 'Explora mapas jerárquicos generados con tus apuntes, oculta los nodos hoja para autoevaluarte y practica la regla de poda de palabras clave.'
              : 'Inspect live hierarchical maps built from your notes, toggle blind leaf-node testing, and drill Tony Buzan’s keyword pruning rules.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'explorer', labelEs: 'Mapa Interactivo', labelEn: 'Interactive Map' },
              { id: 'prune', labelEs: '1. Poda Clave', labelEn: '1. Keyword Pruning' },
              { id: 'classify', labelEs: '2. Jerarquía', labelEn: '2. Hierarchy' },
              { id: 'missing', labelEs: '3. Nodo Faltante', labelEn: '3. Missing Node' },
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

      {/* TAB 1: VISUAL INTERACTIVE MIND MAP + TEST MODE */}
      {activeTab === 'explorer' && (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {activeCourse && (
                <button
                  type="button"
                  onClick={() => {
                    setTemplateChoice('course');
                    setRevealedLeaves([]);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    templateChoice === 'course'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {isEs ? 'Mapa de tu curso activo' : 'Your Active Course Map'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setTemplateChoice('memory');
                  setRevealedLeaves([]);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  templateChoice === 'memory'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                {isEs ? 'Plantilla: Estudio y Memoria' : 'Template: Deep Learning'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTemplateChoice('debate');
                  setRevealedLeaves([]);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  templateChoice === 'debate'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                {isEs ? 'Plantilla: Debate Lógico' : 'Template: Debate Logic'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setHideLeavesMode(!hideLeavesMode);
                setRevealedLeaves([]);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                hideLeavesMode
                  ? 'border-amber-500 bg-amber-50 text-amber-900'
                  : 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {hideLeavesMode ? (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEs ? 'Mostrar todas las hojas' : 'Reveal all leaves'}</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEs ? 'Modo prueba: ocultar hojas' : 'Quiz mode: hide leaf nodes'}</span>
                </>
              )}
            </button>
          </div>

          {/* Interactive Mind Map Diagram */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
            {/* Central Idea Node */}
            <div className="flex justify-center">
              <div className="rounded-xl border-2 border-indigo-600 bg-indigo-600 px-6 py-3 text-center font-display text-sm font-bold text-white shadow-xs">
                {activeMap.center}
              </div>
            </div>

            {/* Vertical Connector */}
            <div className="mx-auto h-6 w-0.5 bg-slate-300" aria-hidden="true" />

            {/* Primary Branches + Leaf Nodes */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {activeMap.branches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div
                    className={`rounded-lg border px-3 py-2 text-center font-display text-xs font-bold ${branch.colorClass}`}
                  >
                    {branch.label}
                  </div>
                  <div className="mx-auto h-3 w-0.5 bg-slate-200" aria-hidden="true" />
                  <div className="space-y-2">
                    {branch.leaves.map((leaf, lIdx) => {
                      const leafKey = `${branch.id}_${lIdx}`;
                      const isHidden = hideLeavesMode && !revealedLeaves.includes(leafKey);
                      return (
                        <button
                          key={leafKey}
                          type="button"
                          onClick={() => {
                            if (hideLeavesMode && !revealedLeaves.includes(leafKey)) {
                              setRevealedLeaves((prev) => [...prev, leafKey]);
                            }
                          }}
                          className={`w-full rounded-lg border px-3 py-2 text-start text-xs font-medium transition-colors ${
                            isHidden
                              ? 'border-dashed border-indigo-300 bg-indigo-50/40 text-indigo-700 hover:bg-indigo-50'
                              : 'border-slate-200 bg-slate-50 text-slate-800'
                          }`}
                        >
                          {isHidden
                            ? isEs
                              ? '? Toca para revelar tras recordar'
                              : '? Tap after recalling'
                            : `↳ ${leaf}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Golden Rules Quick Guide */}
            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 text-xs text-slate-600 sm:grid-cols-3">
              <div>
                <strong className="text-slate-900">
                  {isEs ? '1. Centro único:' : '1. Single hub:'}
                </strong>{' '}
                {isEs
                  ? 'Empieza siempre en el centro con el tema global.'
                  : 'Always start in the center with one overarching theme.'}
              </div>
              <div>
                <strong className="text-slate-900">
                  {isEs ? '2. Palabras clave (1–2):' : '2. 1–2 word triggers:'}
                </strong>{' '}
                {isEs
                  ? 'Nunca copies frases largas en las ramas; usa disparadores breves.'
                  : 'Never paste long sentences on branches; keep triggers concise.'}
              </div>
              <div>
                <strong className="text-slate-900">
                  {isEs ? '3. Repaso a ciegas:' : '3. Blind reconstruction:'}
                </strong>{' '}
                {isEs
                  ? 'Tapa las hojas y reconstruye cada rama de memoria.'
                  : 'Hide outer leaves and recall each branch from memory.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: KEYWORD PRUNING DRILL */}
      {activeTab === 'prune' && (
        <div className="mt-5 space-y-4 rounded-lg border border-slate-200 bg-slate-50/50 p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 tabular-nums">
            <span>
              {isEs ? 'Ejercicio de poda' : 'Pruning drill'} {pruneIdx + 1}/{PRUNE_DRILLS.length}
            </span>
          </div>
          <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900">
            {isEs ? currentPrune.sentenceEs : currentPrune.sentenceEn}
          </p>
          <p className="text-xs font-semibold text-slate-700">
            {isEs
              ? '¿Qué etiqueta cumple mejor la regla de 1–2 palabras para la rama del mapa mental?'
              : 'Which label best obeys the 1–2 word keyword rule for a mind-map branch?'}
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(isEs ? currentPrune.optionsEs : currentPrune.optionsEn).map((opt, idx) => {
              const isSel = pruneChoice === idx;
              const isRight = idx === currentPrune.correctIdx;
              let cls = 'border-slate-200 bg-white text-slate-800 hover:border-slate-300';
              if (pruneChecked) {
                if (isRight) cls = 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                else if (isSel) cls = 'border-rose-600 bg-rose-50 text-rose-900';
              } else if (isSel) {
                cls = 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={pruneChecked}
                  onClick={() => setPruneChoice(idx)}
                  className={`flex items-center justify-between gap-2 rounded-lg border p-3 text-start text-xs transition-colors ${cls}`}
                >
                  <span>{opt}</span>
                  {pruneChecked && isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                  {pruneChecked && isSel && !isRight && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {pruneChecked && (
            <p className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
              {isEs ? currentPrune.whyEs : currentPrune.whyEn}
            </p>
          )}

          <div className="flex justify-end gap-2">
            {!pruneChecked ? (
              <button
                type="button"
                disabled={pruneChoice === null}
                onClick={() => {
                  setPruneChecked(true);
                  if (pruneChoice === currentPrune.correctIdx && onAwardXp) onAwardXp(15);
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isEs ? 'Comprobar poda' : 'Check label'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPruneIdx((i) => (i + 1) % PRUNE_DRILLS.length);
                  setPruneChoice(null);
                  setPruneChecked(false);
                }}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {isEs ? 'Siguiente frase' : 'Next drill'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: HIERARCHICAL CLASSIFICATION */}
      {activeTab === 'classify' && (
        <div className="mt-5 space-y-4 rounded-lg border border-slate-200 bg-slate-50/50 p-5">
          <p className="text-xs font-semibold text-slate-700">
            {isEs
              ? 'Asigna cada nodo hoja a la Rama Principal correcta del mapa mental de aprendizaje:'
              : 'Assign each outer leaf concept to the right Primary Branch:'}
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {classifyItems.map((item) => {
              const selectedBranch = branchAssignments[item.id];
              const ok = classifyChecked && selectedBranch === item.correctBranch;
              return (
                <div
                  key={item.id}
                  className={`rounded-lg border p-3.5 ${
                    classifyChecked
                      ? ok
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : 'border-rose-300 bg-rose-50/50'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">{item.text}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {classifyBranchLabels.map((bLabel, bIdx) => (
                      <button
                        key={bLabel}
                        type="button"
                        disabled={classifyChecked}
                        onClick={() =>
                          setBranchAssignments((prev) => ({ ...prev, [item.id]: bIdx }))
                        }
                        className={`rounded border px-2 py-1 text-[11px] font-semibold transition-colors ${
                          selectedBranch === bIdx
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {bLabel}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setBranchAssignments({});
                setClassifyChecked(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEs ? 'Reiniciar clasificación' : 'Reset'}</span>
            </button>
            {!classifyChecked ? (
              <button
                type="button"
                disabled={Object.keys(branchAssignments).length < classifyItems.length}
                onClick={() => {
                  setClassifyChecked(true);
                  const hits = classifyItems.filter(
                    (it) => branchAssignments[it.id] === it.correctBranch
                  ).length;
                  if (hits >= 5 && onAwardXp) onAwardXp(20);
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isEs ? 'Comprobar jerarquía' : 'Verify branches'}
              </button>
            ) : (
              <span className="text-xs font-bold text-emerald-700 tabular-nums">
                {classifyItems.filter((it) => branchAssignments[it.id] === it.correctBranch).length}/
                {classifyItems.length} {isEs ? 'ramas correctas' : 'correct'}
              </span>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: MISSING NODE COMPLETION */}
      {activeTab === 'missing' && (
        <div className="mt-5 space-y-4 rounded-lg border border-slate-200 bg-slate-50/50 p-5">
          <p className="text-xs font-semibold text-slate-700">
            {isEs
              ? 'Completa el nodo hoja que falta para cerrar esta rama lógica del mapa mental:'
              : 'Complete the missing leaf node that closes this mind-map branch:'}
          </p>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-4 text-xs font-semibold">
            <span className="rounded bg-indigo-600 px-3 py-1.5 text-white">
              {isEs ? 'Curva del Olvido' : 'Forgetting Curve'}
            </span>
            <span className="text-slate-400">→</span>
            <span className="rounded bg-indigo-50 px-3 py-1.5 text-indigo-800 border border-indigo-200">
              {isEs ? 'Repetición Espaciada' : 'Spaced Repetition'}
            </span>
            <span className="text-slate-400">→</span>
            <span className="rounded border-2 border-dashed border-amber-500 bg-amber-50 px-3 py-1.5 text-amber-900">
              {missingChecked
                ? isEs
                  ? 'Intervalos crecientes (1-3-7-21d)'
                  : 'Expanding intervals (1-3-7-21d)'
                : '???'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(isEs
              ? [
                  'Intervalos crecientes (1-3-7-21d)',
                  'Subrayar todo con tres colores',
                  'Leer en bloque 4 horas seguidas',
                  'Copiar el índice literalmente',
                ]
              : [
                  'Expanding intervals (1-3-7-21d)',
                  'Highlight every sentence in neon',
                  'Cram 4 uninterrupted hours',
                  'Copy the table of contents verbatim',
                ]
            ).map((opt, idx) => (
              <button
                key={opt}
                type="button"
                disabled={missingChecked}
                onClick={() => setMissingChoice(idx)}
                className={`rounded-lg border p-3 text-start text-xs font-semibold transition-colors ${
                  missingChecked
                    ? idx === 0
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                      : missingChoice === idx
                      ? 'border-rose-600 bg-rose-50 text-rose-900'
                      : 'border-slate-200 bg-white text-slate-500'
                    : missingChoice === idx
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {!missingChecked ? (
            <button
              type="button"
              disabled={missingChoice === null}
              onClick={() => {
                setMissingChecked(true);
                if (missingChoice === 0 && onAwardXp) onAwardXp(15);
              }}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {isEs ? 'Comprobar nodo' : 'Check node'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMissingChoice(null);
                setMissingChecked(false);
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {isEs ? 'Repetir ejercicio' : 'Try again'}
            </button>
          )}
        </div>
      )}
    </section>
  );
};
