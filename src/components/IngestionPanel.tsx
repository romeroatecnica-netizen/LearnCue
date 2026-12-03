import React, { useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, FileText, FileUp, Layers, Play, Sparkles, Upload } from 'lucide-react';
import { SupportedLang } from '../config/seo';
import { getStarterCourseContent, STARTER_COURSES, StarterCourseSpec } from '../data/starterCourses';
import { analyzeRawTextSummary, synthesizeTopicOutlineText } from '../engine/studyEngine';
import { TranslationBundle } from '../i18n/translations';
import { DocumentStats, StudyGoal } from '../types/study';
import { cleanRawText, countWords, detectHeadingsFromText, extractDocumentFromFile } from '../utils/pdfExtractor';

interface IngestionPanelProps {
  t: TranslationBundle;
  lang: SupportedLang;
  goal: StudyGoal;
  onSelectGoal: (goal: StudyGoal) => void;
  onGenerateCourse: (params: {
    title: string;
    rawText: string;
    goal: StudyGoal;
    stats?: Partial<DocumentStats>;
    autoStart?: boolean;
  }) => void;
}

type InputTab = 'paste' | 'pdf' | 'library';

export const IngestionPanel: React.FC<IngestionPanelProps> = ({
  t,
  lang,
  goal,
  onSelectGoal,
  onGenerateCourse,
}) => {
  const [activeTab, setActiveTab] = useState<InputTab>('paste');
  const [titleInput, setTitleInput] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [topicInput, setTopicInput] = useState('');
  const [outlineInput, setOutlineInput] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [previewStats, setPreviewStats] = useState<DocumentStats | null>(null);
  const [previewHeadings, setPreviewHeadings] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const liveAnalysis = useMemo(() => {
    if (!pastedText.trim()) return null;
    return analyzeRawTextSummary(pastedText, lang);
  }, [pastedText, lang]);

  const goalItems: { id: StudyGoal; label: string; desc: string }[] = [
    { id: 'test', label: t.modes.test.title, desc: t.modes.test.desc },
    { id: 'exam', label: t.modes.exam.title, desc: t.modes.exam.desc },
    { id: 'debate', label: t.modes.debate.title, desc: t.modes.debate.desc },
    { id: 'verbatim', label: t.modes.verbatim.title, desc: t.modes.verbatim.desc },
  ];

  const handleFile = async (file: File) => {
    setExtractError(null);
    setIsExtracting(true);
    try {
      const extracted = await extractDocumentFromFile(file);
      setTitleInput(extracted.title);
      setPastedText(extracted.cleanedText);
      setPreviewStats(extracted.stats);
      setPreviewHeadings(extracted.detectedHeadings);
      setActiveTab('paste');
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'Unable to parse file.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handlePasteClean = () => {
    const cleaned = cleanRawText(pastedText);
    setPastedText(cleaned);
    const words = countWords(cleaned);
    const headings = detectHeadingsFromText(cleaned);
    setPreviewHeadings(headings);
    setPreviewStats({
      pages: Math.max(1, Math.ceil(words / 320)),
      words,
      concepts: Math.min(28, Math.max(4, Math.round(words / 85))),
      estimatedMinutes: Math.max(3, Math.ceil(words / 110)),
      headingsDetected: headings.length,
      sourceType: 'text',
    });
  };

  const handleLoadSample = () => {
    const sample = getStarterCourseContent(STARTER_COURSES[0], lang);
    setTitleInput(sample.title);
    setPastedText(sample.content);
    setExtractError(null);
  };

  const submitTextCourse = (autoStart: boolean) => {
    setExtractError(null);
    const cleaned = cleanRawText(pastedText);
    if (countWords(cleaned) < 10) {
      setExtractError(
        lang === 'es'
          ? 'Pega al menos 10 palabras de texto para generar las pruebas de entrenamiento.'
          : 'Please paste at least 10 words of study material to generate training drills.'
      );
      return;
    }
    const inferredTitle =
      titleInput.trim() ||
      cleaned.split('\n')[0].replace(/^#+\s*/, '').slice(0, 52).trim() ||
      (lang === 'es' ? 'Mi Texto de Estudio' : 'My Study Text');

    onGenerateCourse({
      title: inferredTitle,
      rawText: cleaned,
      goal,
      stats: previewStats || undefined,
      autoStart,
    });
  };

  const handleBuildFromText = (e: React.FormEvent) => {
    e.preventDefault();
    submitTextCourse(true);
  };

  const handleBuildFromTopic = (e: React.FormEvent) => {
    e.preventDefault();
    setExtractError(null);
    if (!topicInput.trim()) {
      setExtractError(
        lang === 'es'
          ? 'Escribe un tema o elige uno de los cursos listos de abajo.'
          : 'Please enter a topic title or select one of the ready courses below.'
      );
      return;
    }
    const text = synthesizeTopicOutlineText(topicInput, outlineInput);
    onGenerateCourse({
      title: topicInput.trim(),
      rawText: text,
      goal,
      stats: { sourceType: 'topic' },
      autoStart: true,
    });
  };

  const handleStarterClick = (spec: StarterCourseSpec) => {
    const localized = getStarterCourseContent(spec, lang);
    onGenerateCourse({
      title: localized.title,
      rawText: localized.content,
      goal,
      stats: { sourceType: 'library' },
      autoStart: true,
    });
  };

  const goalStarterId: Record<StudyGoal, string> = {
    exam: 'starter_memory_science',
    debate: 'starter_critical_debate',
    test: 'starter_microeconomics',
    verbatim: 'starter_rhetoric_speech',
  };

  const activeGoalItem = goalItems.find((g) => g.id === goal) || goalItems[0];

  const handleQuickDemoForGoal = () => {
    const spec =
      STARTER_COURSES.find((c) => c.id === goalStarterId[goal]) || STARTER_COURSES[0];
    const localized = getStarterCourseContent(spec, lang);
    onGenerateCourse({
      title: localized.title,
      rawText: localized.content,
      goal,
      stats: { sourceType: 'library' },
      autoStart: true,
    });
  };

  return (
    <section id="modes" className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      {/* Study Goal Selector */}
      <div className="mb-6">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-slate-900">{t.modes.label}</h2>
          <span className="text-xs text-slate-500">{t.ingestion.staticBadge}</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {goalItems.map((item) => {
            const active = goal === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectGoal(item.id)}
                className={`flex flex-col items-start rounded-lg border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/70 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-slate-900 whitespace-nowrap">
                    {item.label}
                  </span>
                  {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Immediate Mode Context & 1-Click Launch Strip */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs">
          <span className="text-slate-700">
            <strong className="text-indigo-700">{activeGoalItem.label}:</strong>{' '}
            {activeGoalItem.desc}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {countWords(pastedText) >= 10 && (
              <button
                type="button"
                onClick={() => submitTextCourse(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
              >
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>
                  {lang === 'es'
                    ? `Entrenar tu texto (${activeGoalItem.label})`
                    : `Train Your Text (${activeGoalItem.label})`}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={handleQuickDemoForGoal}
              className="inline-flex items-center gap-1.5 rounded-md border border-indigo-300 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 whitespace-nowrap"
            >
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>
                {lang === 'es'
                  ? `Probar demo: ${activeGoalItem.label}`
                  : `Try Demo: ${activeGoalItem.label}`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Input Way Tabs (Paste First for Zero-Friction) */}
      <div className="mb-5 flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('paste')}
          className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'paste'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.ingestion.tabPaste}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pdf')}
          className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'pdf'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.ingestion.tabPdf}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('library')}
          className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'library'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.ingestion.tabLibrary}</span>
        </button>
      </div>

      {extractError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {extractError}
        </div>
      )}

      {/* Tab 1: Paste Notes or Review Extracted PDF */}
      {activeTab === 'paste' && (
        <form onSubmit={handleBuildFromText} className="space-y-4">
          {previewStats && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-slate-200 pb-3 text-xs text-slate-600 tabular-nums">
              {previewStats.fileName && (
                <span className="font-semibold text-slate-900">{previewStats.fileName}</span>
              )}
              <span>
                {previewStats.pages} {t.ingestion.statsPages}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {previewStats.words.toLocaleString()} {t.ingestion.statsWords}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {previewStats.concepts} {t.ingestion.statsConcepts}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                ~{previewStats.estimatedMinutes} min {t.ingestion.statsMinutes}
              </span>
              {previewHeadings.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{previewHeadings.length} headings</span>
                </>
              )}
            </div>
          )}

          <div>
            <label htmlFor="course-title-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.ingestion.courseTitleLabel}
            </label>
            <input
              id="course-title-input"
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder={t.ingestion.courseTitlePlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="paste-notes-area" className="text-xs font-semibold text-slate-700">
                {t.ingestion.tabPaste}
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="text-xs font-medium text-slate-600 hover:text-indigo-700"
                >
                  {t.ingestion.loadSampleBtn}
                </button>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={handlePasteClean}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  {t.ingestion.pasteCleanBtn}
                </button>
              </div>
            </div>
            <textarea
              id="paste-notes-area"
              rows={7}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={t.ingestion.pastePlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
            />
          </div>

          {/* Live Static Analysis Preview */}
          {liveAnalysis && liveAnalysis.words >= 8 && (
            <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-xs text-slate-700">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                <span className="font-semibold text-indigo-800">
                  {liveAnalysis.estimatedQuestions} {t.ingestion.estimatedDrills}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {liveAnalysis.topConcepts.length} {t.ingestion.statsConcepts}
                </span>
                {liveAnalysis.definitions > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {liveAnalysis.definitions} {t.ingestion.detectedDefinitions}
                    </span>
                  </>
                )}
                {liveAnalysis.numericFacts > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {liveAnalysis.numericFacts} {t.ingestion.detectedNumeric}
                    </span>
                  </>
                )}
              </div>
              {liveAnalysis.topConcepts.length > 0 && (
                <p className="mt-1 truncate text-slate-600">
                  {liveAnalysis.topConcepts.join(' · ')}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 tabular-nums">
              {countWords(pastedText)} {t.ingestion.statsWords}
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => submitTextCourse(false)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>{t.ingestion.generateBtn}</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{t.ingestion.trainNowBtn}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 2: Upload PDF / Text */}
      {activeTab === 'pdf' && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/50'
              : 'border-slate-300 bg-slate-50/60 hover:border-slate-400'
          }`}
        >
          <Upload className="mb-3 h-8 w-8 text-indigo-600" aria-hidden="true" />
          <p className="font-display text-base font-semibold text-slate-900">
            {isExtracting ? t.ingestion.extracting : t.ingestion.dropzoneTitle}
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-600">{t.ingestion.dropzoneSub}</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.md,.markdown"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
            }}
          />
          <button
            type="button"
            disabled={isExtracting}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {t.ingestion.dropzoneBtn}
          </button>
        </div>
      )}

      {/* Tab 3: Custom Topic + 9 One-Click Starter Courses */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          <form onSubmit={handleBuildFromTopic} className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <label htmlFor="topic-input" className="mb-1 block text-xs font-semibold text-slate-700">
                {t.ingestion.topicInputLabel}
              </label>
              <input
                id="topic-input"
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder={t.ingestion.topicPlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div className="md:col-span-5">
              <label htmlFor="outline-input" className="mb-1 block text-xs font-semibold text-slate-700">
                Syllabus / Subtopics
              </label>
              <input
                id="outline-input"
                type="text"
                value={outlineInput}
                onChange={(e) => setOutlineInput(e.target.value)}
                placeholder={t.ingestion.outlinePlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{t.ingestion.trainNowBtn}</span>
              </button>
            </div>
          </form>

          <div>
            <h3 className="mb-3 font-display text-sm font-semibold text-slate-900">
              {t.ingestion.starterHeading}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {STARTER_COURSES.map((spec) => {
                const loc = getStarterCourseContent(spec, lang);
                return (
                  <div
                    key={spec.id}
                    className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-300 transition-colors"
                  >
                    <div>
                      <div className="mb-1.5 flex items-center gap-2 text-xs text-slate-500">
                        <span>{spec.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-indigo-600">
                          {t.modes[spec.recommendedGoal].short}
                        </span>
                      </div>
                      <h4 className="font-display text-sm font-semibold text-slate-900">
                        {loc.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{loc.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStarterClick(spec)}
                      className="mt-3.5 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                    >
                      {t.ingestion.startOneClick}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
