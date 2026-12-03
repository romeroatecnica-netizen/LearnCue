import React from 'react';
import { Award, Check, ListChecks, Lock, Play, RotateCcw, Trash2, Zap } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { CourseNode, StudyCourse, UserProfile } from '../types/study';
import { getSrsSummary } from '../utils/storage';

interface SkillPathProps {
  t: TranslationBundle;
  profile: UserProfile;
  course: StudyCourse | null;
  onSelectCourse: (courseId: string) => void;
  onDeleteCourse: (courseId: string) => void;
  onStartNode: (node: CourseNode) => void;
  onStartQuickReview: () => void;
  onStartFullSimulation: () => void;
}

export const SkillPath: React.FC<SkillPathProps> = ({
  t,
  profile,
  course,
  onSelectCourse,
  onDeleteCourse,
  onStartNode,
  onStartQuickReview,
  onStartFullSimulation,
}) => {
  if (!course) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">{t.gamification.noCourseYet}</p>
      </section>
    );
  }

  const srs = getSrsSummary(profile, course.id);
  const completedCount = course.completedNodeIds.length;
  const totalCount = course.nodes.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Active Course Overview + Saved Courses */}
      <div className="space-y-4 lg:col-span-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-indigo-600">{t.modes[course.goal].title}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{progressPct}%</span>
          </div>
          <h2 className="mt-1 font-display text-lg font-bold text-slate-900">{course.title}</h2>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
            <span>
              {course.stats.pages} {t.ingestion.statsPages}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {course.stats.words.toLocaleString()} {t.ingestion.statsWords}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {course.stats.concepts} {t.ingestion.statsConcepts}
            </span>
            <span aria-hidden="true">·</span>
            <span>~{course.stats.estimatedMinutes} min</span>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Local SRS Mastery Breakdown (Zero-Pill clean text) */}
          <div className="mt-4 border-t border-slate-200 pt-3.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
              <span>
                {t.gamification.srsLearning}: <strong className="text-amber-700">{srs.learning}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.gamification.srsFirm}: <strong className="text-indigo-700">{srs.firm}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.gamification.srsMastered}: <strong className="text-emerald-700">{srs.mastered}</strong>
              </span>
            </div>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={onStartFullSimulation}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
              >
                <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.gamification.fullSimulationBtn}</span>
              </button>
              <button
                type="button"
                onClick={onStartQuickReview}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors whitespace-nowrap"
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {t.gamification.quickReview} ({srs.due} {t.gamification.dueItems})
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Saved Courses List */}
        {profile.courses.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="mb-3 font-display text-sm font-semibold text-slate-900">
              {t.gamification.myCourses} ({profile.courses.length})
            </h3>
            <ul className="divide-y divide-slate-100">
              {profile.courses.map((c) => {
                const isActive = c.id === course.id;
                const pct =
                  c.nodes.length > 0
                    ? Math.round((c.completedNodeIds.length / c.nodes.length) * 100)
                    : 0;
                return (
                  <li key={c.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => onSelectCourse(c.id)}
                      className={`min-w-0 flex-1 text-start ${
                        isActive ? 'font-semibold text-indigo-700' : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      <div className="truncate text-sm">{c.title}</div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        {t.modes[c.goal].short} · {pct}%
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCourse(c.id)}
                      aria-label={`Delete ${c.title}`}
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Right Column: Interactive Winding SVG Learning Path */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {t.modes[course.goal].title}
            </h3>
            <p className="text-xs text-slate-500">
              {course.keyTerms.slice(0, 6).join(' · ')}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-medium text-slate-600">
            {completedCount}/{totalCount} {t.gamification.completedLabel}
          </span>
        </div>

        <div className="relative mx-auto max-w-xl py-2">
          {/* Winding SVG Connector Backdrop */}
          {course.nodes.length > 1 && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
              viewBox={`0 0 400 ${course.nodes.length * 116}`}
            >
              {course.nodes.slice(0, -1).map((node, idx) => {
                const x1 = idx % 2 === 0 ? 110 : 290;
                const y1 = idx * 116 + 52;
                const x2 = (idx + 1) % 2 === 0 ? 110 : 290;
                const y2 = (idx + 1) * 116 + 52;
                const midY = (y1 + y2) / 2;
                const isDone = course.completedNodeIds.includes(node.id);
                return (
                  <path
                    key={node.id}
                    d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                    fill="none"
                    stroke={isDone ? '#059669' : '#E2E8F0'}
                    strokeWidth="3"
                    strokeDasharray={isDone ? undefined : '6 6'}
                  />
                );
              })}
            </svg>
          )}

          <div className="relative space-y-5">
            {course.nodes.map((node, idx) => {
              const isCompleted = course.completedNodeIds.includes(node.id);
              const prevCompleted =
                idx === 0 || course.completedNodeIds.includes(course.nodes[idx - 1].id);
              const isUnlocked = isCompleted || prevCompleted || profile.unlimitedPractice;
              const bestScore = course.nodeBestScores[node.id];
              const offsetClass = idx % 2 === 0 ? 'sm:me-auto sm:ms-4' : 'sm:ms-auto sm:me-4';

              return (
                <div
                  key={node.id}
                  className={`relative flex items-center justify-between gap-4 rounded-xl border p-4 sm:w-[86%] transition-colors ${offsetClass} ${
                    isCompleted
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : isUnlocked
                      ? 'border-indigo-200 bg-white hover:border-indigo-400'
                      : 'border-slate-200 bg-slate-50 opacity-75'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border font-mono-tabular text-sm font-bold ${
                        isCompleted
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : isUnlocked
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-300 bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-5 w-5" aria-hidden="true" />
                      ) : isUnlocked ? (
                        <span>{idx + 1}</span>
                      ) : (
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-indigo-600">{node.stageLabel}</span>
                        {typeof bestScore === 'number' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 tabular-nums">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              {bestScore}%
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="truncate font-display text-sm font-semibold text-slate-900">
                        {node.title}
                      </h4>
                      <p className="truncate text-xs text-slate-600">{node.subtitle}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => onStartNode(node)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isCompleted
                        ? 'border border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50'
                        : isUnlocked
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                        : 'cursor-not-allowed bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.gamification.reviewNode}</span>
                      </>
                    ) : isUnlocked ? (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.gamification.startNode}</span>
                      </>
                    ) : (
                      <span>{t.gamification.lockedNode}</span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
