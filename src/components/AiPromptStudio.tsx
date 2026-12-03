import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Sparkles } from 'lucide-react';
import { SupportedLang } from '../config/seo';
import { StudyCourse, StudyGoal } from '../types/study';

export type PromptPreset =
  | 'exam'
  | 'test'
  | 'debate'
  | 'verbatim'
  | 'mnemonics'
  | 'mindmap';

type PromptDifficulty = 'standard' | 'rigorous' | 'examiner';

interface AiPromptStudioProps {
  lang: SupportedLang;
  goal: StudyGoal;
  activeCourse: StudyCourse | null;
}

const AI_PROVIDERS = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    buildUrl: (prompt: string) =>
      prompt.length <= 2800
        ? `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`
        : 'https://chatgpt.com/',
  },
  {
    id: 'claude',
    name: 'Claude',
    buildUrl: (prompt: string) =>
      prompt.length <= 2800
        ? `https://claude.ai/new?q=${encodeURIComponent(prompt)}`
        : 'https://claude.ai/new',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    buildUrl: () => 'https://gemini.google.com/app',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    buildUrl: (prompt: string) =>
      prompt.length <= 1800
        ? `https://www.perplexity.ai/search?q=${encodeURIComponent(prompt)}`
        : 'https://www.perplexity.ai/',
  },
];

export const AiPromptStudio: React.FC<AiPromptStudioProps> = ({
  lang,
  goal,
  activeCourse,
}) => {
  const isEs = lang === 'es';
  const [preset, setPreset] = useState<PromptPreset>(goal);
  const [difficulty, setDifficulty] = useState<PromptDifficulty>('rigorous');
  const [customSubject, setCustomSubject] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const presets: { id: PromptPreset; label: string; summary: string }[] = isEs
    ? [
        { id: 'exam', label: 'Preparar Examen (Rúbrica)', summary: 'Preguntas de desarrollo, casos prácticos y corrección estricta.' },
        { id: 'test', label: 'Entrenar Tipo Test', summary: 'Preguntas de 4 opciones con distractores realistas y justificación.' },
        { id: 'debate', label: 'Debate y Refutación', summary: 'Simulador socrático con objeciones difíciles y detector de falacias.' },
        { id: 'verbatim', label: 'Memorización Literal', summary: 'División en estrofas, pistas progresivas y evaluación palabra a palabra.' },
        { id: 'mnemonics', label: 'Trucos Mnemotécnicos', summary: 'Palacio de la Memoria (Loci), acrónimos e imágenes mentales absurdas.' },
        { id: 'mindmap', label: 'Mapa Mental Jerárquico', summary: 'Estructura de nodo central, ramas primarias y palabras clave.' },
      ]
    : [
        { id: 'exam', label: 'Exam Mastery & Rubric', summary: 'Open-ended essay prompts, case drills, and strict rubric grading.' },
        { id: 'test', label: 'Multiple-Choice Quiz', summary: '4-option questions with plausible distractors and explanations.' },
        { id: 'debate', label: 'Debate & Rebuttal', summary: 'Socratic sparring partner raising sharp objections and fallacy checks.' },
        { id: 'verbatim', label: 'Verbatim Memorization', summary: 'Chunking into stanzas, progressive blank cues, and word-exact checks.' },
        { id: 'mnemonics', label: 'Mnemonic Memory Hacks', summary: 'Memory Palace (Loci), acronyms, and vivid mental imagery hooks.' },
        { id: 'mindmap', label: 'Hierarchical Mind Map', summary: 'Central hub, primary branches, and 1-2 word keyword triggers.' },
      ];

  const sourceTitle =
    customSubject.trim() ||
    activeCourse?.title ||
    (isEs ? 'Mi temario o texto de estudio' : 'My study syllabus or notes');

  const sourceExcerpt = useMemo(() => {
    const raw =
      activeCourse?.rawText ||
      activeCourse?.sections.map((s) => s.content).join('\n\n') ||
      '';
    if (!raw.trim()) return '';
    return raw.trim().slice(0, 2600);
  }, [activeCourse]);

  const generatedPrompt = useMemo(() => {
    const levelDescEs: Record<PromptDifficulty, string> = {
      standard: 'Nivel claro y didáctico, paso a paso, asegurando comprensión básica antes de subir dificultad.',
      rigorous: 'Nivel universitario / oposición: exige precisión terminológica, ejemplos aplicados y cero ambigüedad.',
      examiner: 'Nivel tribunal examinador estricto: penaliza rodeos, exige palabras clave exactas y plantea trampas conceptuales.',
    };
    const levelDescEn: Record<PromptDifficulty, string> = {
      standard: 'Clear and step-by-step coaching level, confirming fundamentals before advancing.',
      rigorous: 'University / competitive-exam rigor: demand precise terminology and applied reasoning.',
      examiner: 'Strict oral/written examiner mode: penalize vague wording and test subtle edge cases.',
    };

    const roleMapEs: Record<PromptPreset, string> = {
      exam: `Actúa como un preparador experto de exámenes y oposiciones. Tu objetivo es entrenarme sobre "${sourceTitle}" mediante recuerdo activo.\n1) Hazme una pregunta de desarrollo cada vez (no me des todas a la vez).\n2) Espera mi respuesta.\n3) Evalúame sobre 10 indicando qué conceptos clave cubrí, cuáles omití y cómo mejorar mi redacción para obtener la máxima nota.`,
      test: `Actúa como un generador exigente de exámenes tipo test sobre "${sourceTitle}".\n1) Lánzame bloques de 3 preguntas tipo test con 4 opciones (A, B, C, D) donde los distractores parezcan verosímiles.\n2) No reveles la solución hasta que yo responda.\n3) Al corregir, explica por qué cada opción incorrecta es falsa y refuerza la regla clave.`,
      debate: `Actúa como un contrincante socrático de debate académico sobre "${sourceTitle}".\n1) Pídeme defender una tesis del texto.\n2) Lánzame objeciones agudas y contraargumentos realistas.\n3) Tras mi réplica, detecta posibles falacias, evalúa mi carga de prueba y sugiéreme una refutación nivel campeonato.`,
      verbatim: `Actúa como mi entrenador de memorización literal (discursos, artículos de ley o poemas) para "${sourceTitle}".\n1) Divide el texto en bloques breves de 30-45 palabras.\n2) En cada bloque, muéstrame primero las palabras ancla, luego sustituye el 50 % por iniciales (ej. c_____) y finalmente pídemelo a ciegas.\n3) Corrige exactamente qué palabras faltaron o cambiaron.`,
      mnemonics: `Actúa como un campeón de memoria y especialista en mnemotecnia. Ayúdame a memorizar "${sourceTitle}".\n1) Convierte los conceptos principales en un Palacio de la Memoria (Método Loci) de 5 a 7 habitaciones visuales concretas.\n2) Crea un acrónimo o acróstico memorable para recordar el orden.\n3) Si hay fechas o cifras, transfórmalas en imágenes visuales mediante el Sistema Mayor y hazme una mini-prueba para comprobar que lo recuerdo.`,
      mindmap: `Actúa como un arquitecto visual experto en mapas mentales (metodología Tony Buzan) para "${sourceTitle}".\n1) Extrae la Idea Central (máx. 3 palabras).\n2) Organiza 4-6 Ramas Primarias y sus Subramas usando EXCLUSIVAMENTE palabras clave de 1 a 3 palabras (prohibidas las frases largas).\n3) Señala conexiones cruzadas entre ramas y propón 3 preguntas de recuerdo activo tapando nodos hoja.`,
    };

    const roleMapEn: Record<PromptPreset, string> = {
      exam: `Act as an expert exam coach. Train me on "${sourceTitle}" using active recall.\n1) Ask me one open-ended exam question at a time.\n2) Wait for my answer.\n3) Grade me out of 10, listing covered key concepts, missed rubric points, and a sharper model phrasing.`,
      test: `Act as a rigorous multiple-choice exam trainer for "${sourceTitle}".\n1) Ask 3 high-discrimination 4-option MCQs (A-D) with plausible distractors.\n2) Wait for my answers before revealing keys.\n3) Explain why each wrong option fails and reinforce the core rule.`,
      debate: `Act as a Socratic debate sparring partner on "${sourceTitle}".\n1) Ask me to state a core claim.\n2) Challenge me with sharp counterexamples and steelmanned objections.\n3) Audit my rebuttal for fallacies, burden of proof, and stronger framing.`,
      verbatim: `Act as my verbatim speech and legal-text memorization coach for "${sourceTitle}".\n1) Split the passage into 30-45 word chunks.\n2) Guide me from anchor words to 50% first-letter masking, then blind recall.\n3) Show exact missing or substituted words after each attempt.`,
      mnemonics: `Act as a memory-championship coach. Help me encode "${sourceTitle}" permanently.\n1) Build a vivid 5-to-7-station Memory Palace (Method of Loci).\n2) Create a catchy acronym or acrostic for the ordered sequence.\n3) Convert any dates or numbers into concrete visual pegs and run a quick recall test on me.`,
      mindmap: `Act as a visual learning specialist in Tony Buzan Mind Mapping for "${sourceTitle}".\n1) Define 1 Central Hub (max 3 words).\n2) Map 4-6 Primary Branches and child nodes using STRICTLY 1-3 word triggers (no full sentences).\n3) Highlight cross-links and quiz me by hiding leaf nodes.`,
    };

    const header = isEs ? roleMapEs[preset] : roleMapEn[preset];
    const levelLine = isEs
      ? `\nExigencia: ${levelDescEs[difficulty]}`
      : `\nDifficulty: ${levelDescEn[difficulty]}`;
    const materialBlock = sourceExcerpt
      ? isEs
        ? `\n\n--- MATERIAL DE ESTUDIO ---\n${sourceExcerpt}`
        : `\n\n--- STUDY MATERIAL ---\n${sourceExcerpt}`
      : isEs
      ? `\n\nNota: Si necesitas que pegue mis apuntes antes de empezar, pídemelos brevemente y comienza en cuanto te los envíe.`
      : `\n\nNote: Ask me to paste my excerpt if you need more context before starting the first drill.`;

    return `${header}${levelLine}${materialBlock}`;
  }, [isEs, preset, difficulty, sourceTitle, sourceExcerpt]);

  const handleCopy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section
      id="ai-prompts"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEs
                ? 'Generador de Prompts · 0 € de API · Usa tu propia IA'
                : 'Prompt Studio · Zero API Cost · Open in Your Own AI'}
            </span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
            {isEs
              ? 'Genera tu prompt personalizado y ábrelo en tu IA favorita'
              : 'Generate a Tailored Study Prompt & Launch in Your Own AI'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {isEs
              ? 'Este apartado funciona únicamente generando prompts listos para usar en tu cuenta de ChatGPT, Claude, Gemini o Perplexity sin coste ni claves de API en LearnCue.'
              : 'Generates ready-to-use training prompts locally. Copy and open directly in your personal ChatGPT, Claude, Gemini, or Perplexity account.'}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div>
            <span className="mb-2 block text-xs font-semibold text-slate-700">
              {isEs ? '1. Tipo de aprendizaje del prompt' : '1. Learning goal for the prompt'}
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {presets.map((p) => {
                const active = preset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPreset(p.id)}
                    className={`rounded-lg border px-3.5 py-2.5 text-start transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900">{p.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-600">{p.summary}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="prompt-topic-input"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              {isEs ? '2. Tema o título (opcional si ya cargaste curso)' : '2. Topic / title override'}
            </label>
            <input
              id="prompt-topic-input"
              type="text"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              placeholder={
                activeCourse?.title ||
                (isEs ? 'Ej. Tema 4 Derecho Administrativo...' : 'e.g. Macroeconomics Chapter 2...')
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              {isEs ? '3. Nivel de exigencia' : '3. Coaching strictness'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'standard', labelEs: 'Guiado', labelEn: 'Guided' },
                  { id: 'rigorous', labelEs: 'Oposición / Uni', labelEn: 'University' },
                  { id: 'examiner', labelEs: 'Tribunal', labelEn: 'Strict Exam' },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setDifficulty(lvl.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    difficulty === lvl.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {isEs ? lvl.labelEs : lvl.labelEn}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Generated Prompt Preview + Direct AI Launch Links */}
        <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="generated-prompt-box" className="text-xs font-semibold text-slate-700">
                {isEs ? 'Prompt generado automáticamente' : 'Generated Prompt'}
              </label>
              <button
                type="button"
                onClick={() => void handleCopy('main')}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-800 hover:border-indigo-600 hover:text-indigo-700"
              >
                {copiedId === 'main' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">{isEs ? 'Copiado' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEs ? 'Copiar prompt' : 'Copy prompt'}</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              id="generated-prompt-box"
              readOnly
              rows={12}
              value={generatedPrompt}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3.5 font-mono-tabular text-xs leading-relaxed text-slate-800 focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900">
                {isEs
                  ? 'Abrir en tu propia IA (copia el prompt al hacer clic):'
                  : 'Open in your own AI (copies prompt automatically on click):'}
              </span>
              {copiedId && copiedId !== 'main' && (
                <span className="text-xs font-semibold text-emerald-700">
                  {isEs ? 'Prompt copiado al portapapeles · Pega con Ctrl+V' : 'Prompt copied · Paste with Ctrl+V'}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {AI_PROVIDERS.map((ai) => (
                <a
                  key={ai.id}
                  href={ai.buildUrl(generatedPrompt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void handleCopy(ai.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-800 transition-colors whitespace-nowrap"
                >
                  <span>{ai.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
