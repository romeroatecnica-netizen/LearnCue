import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Heart,
  Infinity as InfinityIcon,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { SupportedLang } from '../config/seo';
import {
  checkClozeAnswer,
  computeWordDiff,
  EssayEvaluationResult,
  evaluateEssayResponse,
  VerbatimDiffResult,
} from '../engine/studyEngine';
import { TranslationBundle } from '../i18n/translations';
import {
  CourseNode,
  ExerciseItem,
  StudyGoal,
  UserProfile,
  VerbatimChunkExercise,
} from '../types/study';
import { studyAudio } from '../utils/audio';

interface ExerciseArenaProps {
  t: TranslationBundle;
  lang: SupportedLang;
  goal: StudyGoal;
  node: CourseNode;
  profile: UserProfile;
  isQuickReview?: boolean;
  onExit: () => void;
  onRecordItemResult: (itemId: string, isCorrect: boolean, xpGain: number) => void;
  onLoseHeart: () => void;
  onEnableUnlimited: () => void;
  onRefillHearts: () => void;
  onCompleteNode: (nodeId: string, accuracyPercent: number) => void;
}

export const ExerciseArena: React.FC<ExerciseArenaProps> = ({
  t,
  lang,
  goal,
  node,
  profile,
  isQuickReview = false,
  onExit,
  onRecordItemResult,
  onLoseHeart,
  onEnableUnlimited,
  onRefillHearts,
  onCompleteNode,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [finished, setFinished] = useState(false);

  // Per-step interaction state
  const [checked, setChecked] = useState(false);
  const [isStepCorrect, setIsStepCorrect] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [textInput, setTextInput] = useState('');
  const [revealedConcept, setRevealedConcept] = useState(false);
  const [showClozeHint, setShowClozeHint] = useState(false);
  const [essayEval, setEssayEval] = useState<EssayEvaluationResult | null>(null);
  const [debateOrderIds, setDebateOrderIds] = useState<number[]>([]);
  const [matchSelectedTermId, setMatchSelectedTermId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [matchErrorClueId, setMatchErrorClueId] = useState<string | null>(null);

  // Lightning mode (for test mode)
  const [lightningActive, setLightningActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);

  // Verbatim 4-stage state
  const [verbStage, setVerbStage] = useState<1 | 2 | 3 | 4>(1);
  const [maskRatio, setMaskRatio] = useState<25 | 50 | 75>(25);
  const [peekedIndices, setPeekedIndices] = useState<number[]>([]);
  const [verbPhraseOrder, setVerbPhraseOrder] = useState<number[]>([]);
  const [verbDiff, setVerbDiff] = useState<VerbatimDiffResult | null>(null);

  const exercises = node.exercises;
  const current: ExerciseItem | undefined = exercises[stepIdx];

  useEffect(() => {
    if (!lightningActive || finished) return;
    if (secondsLeft <= 0) {
      setLightningActive(false);
      setFinished(true);
      studyAudio.playStageComplete(profile.soundEnabled);
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lightningActive, secondsLeft, finished, profile.soundEnabled]);

  const resetStepState = () => {
    setChecked(false);
    setIsStepCorrect(false);
    setSelectedIdx(null);
    setTextInput('');
    setRevealedConcept(false);
    setShowClozeHint(false);
    setEssayEval(null);
    setDebateOrderIds([]);
    setMatchSelectedTermId(null);
    setMatchedPairIds([]);
    setMatchMistakes(0);
    setMatchErrorClueId(null);
    setVerbStage(1);
    setMaskRatio(25);
    setPeekedIndices([]);
    setVerbPhraseOrder([]);
    setVerbDiff(null);
  };

  const registerOutcome = (itemId: string, correct: boolean, baseXp = 15) => {
    setChecked(true);
    setIsStepCorrect(correct);
    setTotalAnswered((p) => p + 1);

    if (correct) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setCorrectCount((p) => p + 1);
      const earned = baseXp + Math.min(15, nextCombo * 2);
      setSessionXp((p) => p + earned);
      studyAudio.playSuccess(profile.soundEnabled, nextCombo);
      onRecordItemResult(itemId, true, earned);
    } else {
      setCombo(0);
      studyAudio.playError(profile.soundEnabled);
      onRecordItemResult(itemId, false, 3);
      if (!profile.unlimitedPractice) {
        onLoseHeart();
      }
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 < exercises.length) {
      setStepIdx((p) => p + 1);
      resetStepState();
    } else {
      const finalAcc =
        totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 100;
      setFinished(true);
      studyAudio.playStageComplete(profile.soundEnabled);
      if (!isQuickReview) {
        onCompleteNode(node.id, finalAcc);
      }
    }
  };

  // Shuffled options for debate-sequence
  const shuffledDebateSteps = useMemo(() => {
    if (!current || current.kind !== 'debate-sequence') return [];
    const indexed = current.orderedSteps.map((s, idx) => ({ ...s, origIdx: idx }));
    return [...indexed].reverse();
  }, [current]);

  // Shuffled phrases for verbatim stage 3
  const shuffledVerbPhrases = useMemo(() => {
    if (!current || current.kind !== 'verbatim-chunk') return [];
    const indexed = current.phrases.map((text, idx) => ({ text, origIdx: idx }));
    // deterministic rotate + swap so not already in order
    return indexed.slice().sort((a, b) => ((a.origIdx * 7 + 3) % 11) - ((b.origIdx * 7 + 3) % 11));
  }, [current]);

  // Shuffled clues for match-pairs
  const shuffledMatchClues = useMemo(() => {
    if (!current || current.kind !== 'match-pairs') return [];
    return [...current.pairs].sort((a, b) => a.clue.localeCompare(b.clue));
  }, [current]);

  // Out of hearts screen
  if (!profile.unlimitedPractice && profile.hearts <= 0 && !finished) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center">
        <Heart className="mx-auto mb-3 h-10 w-10 text-rose-600" aria-hidden="true" />
        <h3 className="font-display text-xl font-bold text-slate-900">{t.arena.outOfHeartsTitle}</h3>
        <p className="mt-2 text-sm text-slate-600">{t.arena.outOfHeartsDesc}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onEnableUnlimited}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <InfinityIcon className="h-4 w-4" aria-hidden="true" />
            <span>{t.arena.enableUnlimited}</span>
          </button>
          <button
            type="button"
            onClick={onRefillHearts}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {t.arena.refillHearts}
          </button>
        </div>
      </div>
    );
  }

  if (finished || !current) {
    const acc = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 100;
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center">
        <Award className="mx-auto mb-3 h-12 w-12 text-emerald-600" aria-hidden="true" />
        <h3 className="font-display text-2xl font-bold text-slate-900">{t.arena.unitSummaryTitle}</h3>
        <p className="mt-1 text-sm text-slate-600">{node.title}</p>
        <div className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 tabular-nums">
          <div>
            <div className="text-xs text-slate-500">{t.arena.accuracyLabel}</div>
            <div className="mt-0.5 font-mono-tabular text-2xl font-bold text-emerald-700">{acc}%</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">{t.arena.xpEarnedLabel}</div>
            <div className="mt-0.5 font-mono-tabular text-2xl font-bold text-indigo-700">+{sessionXp}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          {t.arena.continuePath}
        </button>
      </div>
    );
  }

  const progressPct = Math.round(((stepIdx + (checked ? 1 : 0)) / exercises.length) * 100);

  const speakPassage = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  };

  const renderVerbatimBody = (ex: VerbatimChunkExercise) => {
    const words = ex.text.split(/\s+/).filter(Boolean);
    const shouldMask = (idx: number) => {
      if (peekedIndices.includes(idx)) return false;
      const bucket = (idx * 37 + ex.chunkIndex * 13) % 100;
      return bucket < maskRatio;
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 text-xs text-slate-600 tabular-nums">
          <div className="flex items-center gap-3">
            <span>
              {t.arena.speakTime}: <strong>~{ex.estimatedSeconds}s</strong> (130 wpm)
            </span>
            <span aria-hidden="true">·</span>
            <span>{ex.wordCount} {t.ingestion.statsWords}</span>
          </div>
          <button
            type="button"
            onClick={() => speakPassage(ex.text)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-600 hover:text-indigo-700"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.arena.listenBtn}</span>
          </button>
        </div>

        {/* 4-stage stepper */}
        <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 sm:grid-cols-4">
          {[
            { s: 1 as const, label: t.arena.verbatimStage1 },
            { s: 2 as const, label: t.arena.verbatimStage2 },
            { s: 3 as const, label: t.arena.verbatimStage3 },
            { s: 4 as const, label: t.arena.verbatimStage4 },
          ].map((tab) => (
            <button
              key={tab.s}
              type="button"
              onClick={() => setVerbStage(tab.s)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                verbStage === tab.s
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Stage 1: Anchor Reading */}
        {verbStage === 1 && (
          <div className="space-y-4">
            <p className="rounded-lg border border-slate-200 bg-slate-50/70 p-5 text-base leading-loose text-slate-900">
              {words.map((w, i) => {
                const clean = w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
                const isAnchor = ex.anchorWords.some((a) => a.toLowerCase() === clean);
                return (
                  <React.Fragment key={i}>
                    <span
                      className={
                        isAnchor
                          ? 'rounded bg-indigo-100 px-1 py-0.5 font-semibold text-indigo-900'
                          : ''
                      }
                    >
                      {w}
                    </span>{' '}
                  </React.Fragment>
                );
              })}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setVerbStage(2)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {t.arena.verbatimStage2} →
              </button>
            </div>
          </div>
        )}

        {/* Stage 2: Progressive Masking (25 / 50 / 75%) */}
        {verbStage === 2 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-700">{t.arena.maskLevel}:</span>
              <div className="flex items-center gap-1.5">
                {([25, 50, 75] as const).map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setMaskRatio(pct);
                      setPeekedIndices([]);
                    }}
                    className={`rounded-md border px-3 py-1 text-xs font-semibold tabular-nums ${
                      maskRatio === pct
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>
            <p className="rounded-lg border border-slate-200 bg-slate-50/70 p-5 text-base leading-loose text-slate-900">
              {words.map((w, i) => {
                const masked = shouldMask(i);
                if (!masked) {
                  return <span key={i}>{w} </span>;
                }
                const firstChar = w.slice(0, 1);
                const blanks = '_'.repeat(Math.max(2, Math.min(7, w.length - 1)));
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPeekedIndices((prev) => [...prev, i])}
                    className="me-1 inline-block rounded border border-indigo-200 bg-white px-1.5 py-0.5 font-mono-tabular text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                    title="Click to reveal word"
                  >
                    {firstChar}
                    {blanks}
                  </button>
                );
              })}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setVerbStage(3)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {t.arena.verbatimStage3} →
              </button>
            </div>
          </div>
        )}

        {/* Stage 3: Clause Reconstruction */}
        {verbStage === 3 && (
          <div className="space-y-4">
            <div className="min-h-[80px] rounded-lg border border-slate-200 bg-slate-50 p-4">
              {verbPhraseOrder.length === 0 ? (
                <p className="text-xs text-slate-500">Tap the scrambled clauses below in exact sequence.</p>
              ) : (
                <p className="text-sm leading-relaxed text-slate-900">
                  {verbPhraseOrder.map((origIdx) => ex.phrases[origIdx]).join(' ')}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {shuffledVerbPhrases.map((p) => {
                const used = verbPhraseOrder.includes(p.origIdx);
                return (
                  <button
                    key={p.origIdx}
                    type="button"
                    disabled={used}
                    onClick={() => setVerbPhraseOrder((prev) => [...prev, p.origIdx])}
                    className={`rounded-lg border px-3 py-2 text-start text-xs font-medium transition-colors ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-400'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-indigo-600 hover:bg-indigo-50'
                    }`}
                  >
                    {p.text}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setVerbPhraseOrder([])}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.arena.resetOrder}</span>
              </button>
              {verbPhraseOrder.length === ex.phrases.length && (
                <span className="text-xs font-semibold text-emerald-700">
                  {verbPhraseOrder.every((v, i) => v === i)
                    ? 'Exact sequence restored!'
                    : 'Sequence complete — review differences or proceed to Stage 4.'}
                </span>
              )}
              <button
                type="button"
                onClick={() => setVerbStage(4)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {t.arena.verbatimStage4} →
              </button>
            </div>
          </div>
        )}

        {/* Stage 4: Blind Recitation + Real-Time Word Diff */}
        {verbStage === 4 && (
          <div className="space-y-4">
            <textarea
              rows={5}
              value={textInput}
              onChange={(e) => {
                const val = e.target.value;
                setTextInput(val);
                if (val.trim().length > 0) {
                  setVerbDiff(computeWordDiff(ex.text, val));
                } else {
                  setVerbDiff(null);
                }
              }}
              placeholder={t.arena.blindPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-600 focus:outline-none"
            />

            {verbDiff && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                  <span className="font-semibold text-slate-900">
                    {t.arena.accuracyLabel}: <strong>{verbDiff.accuracyPercent}%</strong>
                  </span>
                  <div className="flex items-center gap-3 text-slate-600">
                    <span className="text-emerald-700">✓ {t.arena.diffExact}: {verbDiff.exactCount}</span>
                    <span className="text-amber-700">~ {t.arena.diffNear}: {verbDiff.nearCount}</span>
                    <span className="text-rose-700">✕ {t.arena.diffMissing}: {verbDiff.missingCount}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 text-sm leading-relaxed">
                  {verbDiff.tokens.map((tok, i) => {
                    if (tok.status === 'exact') {
                      return (
                        <span key={i} className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-900">
                          {tok.word}
                        </span>
                      );
                    }
                    if (tok.status === 'near') {
                      return (
                        <span
                          key={i}
                          title={`Expected: ${tok.expected}`}
                          className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900 underline decoration-amber-500 decoration-dotted"
                        >
                          {tok.word} ({tok.expected})
                        </span>
                      );
                    }
                    if (tok.status === 'missing') {
                      return (
                        <span key={i} className="rounded bg-rose-100 px-1.5 py-0.5 text-rose-900">
                          [{tok.word}]
                        </span>
                      );
                    }
                    return (
                      <span key={i} className="text-slate-400 line-through">
                        {tok.word}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {!checked && (
              <button
                type="button"
                disabled={!textInput.trim()}
                onClick={() => {
                  const diff = computeWordDiff(ex.text, textInput);
                  setVerbDiff(diff);
                  registerOutcome(ex.id, diff.accuracyPercent >= 70, 25);
                }}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {t.arena.checkAnswer}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
      {/* Top Arena Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.arena.backToPath}</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-600 tabular-nums">
          {goal === 'test' && !lightningActive && !checked && stepIdx === 0 && (
            <button
              type="button"
              onClick={() => {
                setSecondsLeft(60);
                setLightningActive(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.arena.lightningStart}</span>
            </button>
          )}
          {lightningActive && (
            <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-rose-700">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {secondsLeft}s
            </span>
          )}
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {combo}x {t.arena.comboLabel}
            </span>
          )}
          <span>
            {t.arena.questionProgress} {stepIdx + 1}/{exercises.length}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Exercise Body by Kind */}
      {current.kind === 'concept-card' && (
        <div className="space-y-5">
          <div>
            <div className="text-xs font-semibold text-indigo-600">{node.stageLabel}</div>
            <h3 className="mt-1 font-display text-2xl font-bold text-slate-900">{current.term}</h3>
            <p className="mt-1.5 text-xs text-slate-500">
              {current.keywords.join(' · ')}
            </p>
          </div>

          {!revealedConcept ? (
            <button
              type="button"
              onClick={() => setRevealedConcept(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>{t.arena.conceptReveal}</span>
            </button>
          ) : (
            <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm leading-relaxed text-slate-800">{current.explanation}</p>
              {current.contextSentence !== current.explanation && (
                <p className="border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-600">
                  {current.contextSentence}
                </p>
              )}
              {!checked && (
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => registerOutcome(current.id, true, 12)}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    {t.arena.gotIt}
                  </button>
                  <button
                    type="button"
                    onClick={() => registerOutcome(current.id, false, 4)}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    {t.arena.reviewAgain}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {current.kind === 'cloze' && (
        <div className="space-y-5">
          <p className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-base leading-relaxed text-slate-900">
            {current.promptBefore}
            <span className="mx-1 inline-block min-w-[110px] border-b-2 border-indigo-600 px-2 text-center font-semibold text-indigo-700">
              {textInput || '_____'}
            </span>
            {current.promptAfter}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              disabled={checked}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !checked && textInput.trim()) {
                  e.preventDefault();
                  const isMatch = checkClozeAnswer(textInput, current.answer);
                  registerOutcome(current.id, isMatch, 15);
                }
              }}
              placeholder={t.arena.clozePlaceholder}
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
            {!checked && (
              <button
                type="button"
                onClick={() => setShowClozeHint((prev) => !prev)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
              >
                {t.arena.showHintBtn}
              </button>
            )}
          </div>

          {showClozeHint && !checked && (
            <p className="font-mono-tabular text-xs font-medium text-indigo-700">
              {current.hint}
            </p>
          )}

          <div>
            <div className="mb-2 text-xs font-semibold text-slate-600">{t.arena.wordBankLabel}</div>
            <div className="flex flex-wrap gap-2">
              {current.wordBank.map((w) => (
                <button
                  key={w}
                  type="button"
                  disabled={checked}
                  onClick={() => setTextInput(w)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    checkClozeAnswer(textInput, w)
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {checked && !isStepCorrect && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <strong>{t.arena.correctAnswerWas}: </strong>
              <span className="font-semibold">{current.answer}</span>
            </div>
          )}

          {!checked && (
            <button
              type="button"
              disabled={!textInput.trim()}
              onClick={() => {
                const isMatch = checkClozeAnswer(textInput, current.answer);
                registerOutcome(current.id, isMatch, 15);
              }}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {t.arena.checkAnswer}
            </button>
          )}
        </div>
      )}

      {current.kind === 'match-pairs' && (
        <div className="space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">{current.prompt}</h3>
            <p className="mt-1 text-xs text-slate-500">{t.arena.matchPairsHint}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Left column: Terms */}
            <div className="space-y-2.5">
              {current.pairs.map((pair) => {
                const isMatched = matchedPairIds.includes(pair.id);
                const isSelected = matchSelectedTermId === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched || checked}
                    onClick={() => setMatchSelectedTermId(pair.id)}
                    className={`w-full rounded-lg border px-3.5 py-3 text-start text-sm font-semibold transition-colors ${
                      isMatched
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : isSelected
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    {pair.term}
                  </button>
                );
              })}
            </div>

            {/* Right column: Clues */}
            <div className="space-y-2.5">
              {shuffledMatchClues.map((pair) => {
                const isMatched = matchedPairIds.includes(pair.id);
                const isWrong = matchErrorClueId === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched || checked || !matchSelectedTermId}
                    onClick={() => {
                      if (!matchSelectedTermId) return;
                      if (matchSelectedTermId === pair.id) {
                        const nextMatched = [...matchedPairIds, pair.id];
                        setMatchedPairIds(nextMatched);
                        setMatchSelectedTermId(null);
                        setMatchErrorClueId(null);
                        studyAudio.playSuccess(profile.soundEnabled, nextMatched.length);
                        if (nextMatched.length === current.pairs.length) {
                          registerOutcome(current.id, matchMistakes <= 1, 20);
                        }
                      } else {
                        setMatchMistakes((m) => m + 1);
                        setMatchErrorClueId(pair.id);
                        studyAudio.playError(profile.soundEnabled);
                        window.setTimeout(() => setMatchErrorClueId(null), 650);
                      }
                    }}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-start text-xs leading-relaxed transition-colors ${
                      isMatched
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : isWrong
                        ? 'border-rose-500 bg-rose-50 text-rose-900'
                        : matchSelectedTermId
                        ? 'border-slate-300 bg-white text-slate-700 hover:border-indigo-600'
                        : 'border-slate-200 bg-slate-50 text-slate-500'
                    }`}
                  >
                    {pair.clue}
                  </button>
                );
              })}
            </div>
          </div>

          {matchedPairIds.length === current.pairs.length && (
            <p className="text-xs font-semibold text-emerald-700">{t.arena.matchPairsDone}</p>
          )}
        </div>
      )}

      {current.kind === 'essay-rubric' && (
        <div className="space-y-5">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">{current.question}</h3>
            <p className="mt-1 text-xs text-slate-500">
              {t.arena.keyTermsLabel}: {current.requiredConcepts.join(' · ')}
            </p>
          </div>
          <textarea
            rows={5}
            disabled={checked}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={t.arena.essayPlaceholder}
            className="w-full rounded-lg border border-slate-300 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-600 focus:outline-none"
          />

          {!checked && (
            <button
              type="button"
              disabled={textInput.trim().length < 8}
              onClick={() => {
                const evalRes = evaluateEssayResponse(textInput, current.requiredConcepts);
                setEssayEval(evalRes);
                registerOutcome(current.id, evalRes.coveragePercent >= 50, 25);
              }}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {t.arena.evaluateEssay}
            </button>
          )}

          {essayEval && (
            <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center justify-between font-semibold">
                <span>{t.arena.coverageLabel}</span>
                <span className="font-mono-tabular text-indigo-700">{essayEval.coveragePercent}%</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 text-xs font-semibold text-emerald-700">
                    ✓ {t.arena.coveredConcepts}
                  </div>
                  <p className="text-xs text-slate-700">
                    {essayEval.coveredConcepts.length > 0
                      ? essayEval.coveredConcepts.join(', ')
                      : '—'}
                  </p>
                </div>
                <div>
                  <div className="mb-1 text-xs font-semibold text-amber-700">
                    ▲ {t.arena.missedConcepts}
                  </div>
                  <p className="text-xs text-slate-700">
                    {essayEval.missedConcepts.length > 0
                      ? essayEval.missedConcepts.join(', ')
                      : '100%'}
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-3">
                <div className="mb-1 text-xs font-semibold text-slate-700">
                  {t.arena.modelAnswerLabel}
                </div>
                <p className="text-xs leading-relaxed text-slate-600">{current.modelAnswer}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {current.kind === 'mcq' && (
        <div className="space-y-5">
          <h3 className="font-display text-base font-semibold leading-relaxed text-slate-900">
            {current.question}
          </h3>
          <div className="space-y-2.5">
            {current.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isRight = idx === current.correctIndex;
              let cls = 'border-slate-200 bg-white text-slate-800 hover:border-slate-300';
              if (checked) {
                if (isRight) cls = 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                else if (isSelected) cls = 'border-rose-600 bg-rose-50 text-rose-900';
              } else if (isSelected) {
                cls = 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={checked}
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-start text-sm transition-colors ${cls}`}
                >
                  <span>{opt}</span>
                  {checked && isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                  {checked && isSelected && !isRight && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
                </button>
              );
            })}
          </div>
          {!checked && (
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => registerOutcome(current.id, selectedIdx === current.correctIndex, 15)}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {t.arena.checkAnswer}
            </button>
          )}
          {checked && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
              <strong className="text-slate-900">{t.arena.justificationLabel}: </strong>
              {current.explanation}
            </div>
          )}
        </div>
      )}

      {current.kind === 'true-false' && (
        <div className="space-y-5">
          <p className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-base font-medium leading-relaxed text-slate-900">
            {current.statement}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: t.arena.trueBtn, val: true, idx: 1 },
              { label: t.arena.falseBtn, val: false, idx: 0 },
            ].map((btn) => {
              const isSelected = selectedIdx === btn.idx;
              const isRight = btn.val === current.isTrue;
              let cls = 'border-slate-200 bg-white text-slate-800 hover:border-slate-300';
              if (checked) {
                if (isRight) cls = 'border-emerald-600 bg-emerald-50 text-emerald-900';
                else if (isSelected) cls = 'border-rose-600 bg-rose-50 text-rose-900';
              } else if (isSelected) {
                cls = 'border-indigo-600 bg-indigo-50 text-indigo-900';
              }
              return (
                <button
                  key={btn.idx}
                  type="button"
                  disabled={checked}
                  onClick={() => setSelectedIdx(btn.idx)}
                  className={`rounded-lg border py-3 text-sm font-semibold transition-colors ${cls}`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
          {!checked && (
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => {
                const chosen = selectedIdx === 1;
                registerOutcome(current.id, chosen === current.isTrue, 15);
              }}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {t.arena.checkAnswer}
            </button>
          )}
          {checked && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
              <strong className="text-slate-900">{t.arena.justificationLabel}: </strong>
              {current.justification}
            </div>
          )}
        </div>
      )}

      {current.kind === 'debate-spotter' && (
        <div className="space-y-5">
          <h3 className="font-display text-base font-bold text-slate-900">{current.prompt}</h3>
          <div className="space-y-2.5">
            {current.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              let cls = 'border-slate-200 bg-white text-slate-800 hover:border-slate-300';
              if (checked) {
                if (opt.isSound) cls = 'border-emerald-600 bg-emerald-50 text-emerald-900';
                else if (isSelected) cls = 'border-rose-600 bg-rose-50 text-rose-900';
              } else if (isSelected) {
                cls = 'border-indigo-600 bg-indigo-50 text-indigo-900';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={checked}
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full rounded-lg border p-4 text-start text-sm transition-colors ${cls}`}
                >
                  <div>{opt.text}</div>
                  {checked && (
                    <div className="mt-2 text-xs font-medium opacity-90">{opt.reason}</div>
                  )}
                </button>
              );
            })}
          </div>
          {!checked && (
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => {
                const chosen = current.options[selectedIdx!];
                registerOutcome(current.id, Boolean(chosen?.isSound), 18);
              }}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {t.arena.checkAnswer}
            </button>
          )}
        </div>
      )}

      {current.kind === 'debate-sequence' && (
        <div className="space-y-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">{current.prompt}</h3>
            <p className="mt-1 text-xs text-slate-500">{t.arena.debateOrderHint}</p>
          </div>

          <div className="space-y-2">
            {debateOrderIds.map((origIdx, pos) => (
              <div
                key={origIdx}
                className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 text-xs text-slate-900"
              >
                <span className="font-mono-tabular font-bold text-indigo-700">{pos + 1}. </span>
                {current.orderedSteps[origIdx].text}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {shuffledDebateSteps.map((step) => {
              const used = debateOrderIds.includes(step.origIdx);
              return (
                <button
                  key={step.origIdx}
                  type="button"
                  disabled={used || checked}
                  onClick={() => setDebateOrderIds((prev) => [...prev, step.origIdx])}
                  className={`w-full rounded-lg border p-3.5 text-start text-xs leading-relaxed transition-colors ${
                    used
                      ? 'border-slate-200 bg-slate-100 text-slate-400'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-indigo-600'
                  }`}
                >
                  {step.text}
                </button>
              );
            })}
          </div>

          {!checked && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setDebateOrderIds([])}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.arena.resetOrder}</span>
              </button>
              <button
                type="button"
                disabled={debateOrderIds.length !== current.orderedSteps.length}
                onClick={() => {
                  const isExact = debateOrderIds.every((val, i) => val === i);
                  registerOutcome(current.id, isExact, 20);
                }}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {t.arena.checkAnswer}
              </button>
            </div>
          )}
        </div>
      )}

      {current.kind === 'debate-rebuttal' && (
        <div className="space-y-5">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-950">
            <AlertTriangle className="mb-1 inline-block h-4 w-4 me-1.5 text-amber-700" aria-hidden="true" />
            {current.objection}
          </div>
          <div className="space-y-2.5">
            {current.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isRight = idx === current.correctIndex;
              let cls = 'border-slate-200 bg-white text-slate-800 hover:border-slate-300';
              if (checked) {
                if (isRight) cls = 'border-emerald-600 bg-emerald-50 text-emerald-900';
                else if (isSelected) cls = 'border-rose-600 bg-rose-50 text-rose-900';
              } else if (isSelected) {
                cls = 'border-indigo-600 bg-indigo-50 text-indigo-900';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={checked}
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full rounded-lg border p-3.5 text-start text-sm transition-colors ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {!checked && (
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => registerOutcome(current.id, selectedIdx === current.correctIndex, 20)}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {t.arena.checkAnswer}
            </button>
          )}
        </div>
      )}

      {current.kind === 'verbatim-chunk' && renderVerbatimBody(current)}

      {/* Feedback & Continue Footer */}
      {checked && (
        <div
          className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4 ${
            isStepCorrect
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            {isStepCorrect ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            ) : (
              <XCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />
            )}
            <span>{isStepCorrect ? t.arena.correctFeedback : t.arena.incorrectFeedback}</span>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
          >
            {stepIdx + 1 < exercises.length ? t.arena.nextItem : t.arena.finishUnit}
          </button>
        </div>
      )}
    </div>
  );
};
