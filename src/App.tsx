import React, { useEffect, useMemo, useState } from 'react';
import { Flame, Globe, Heart, Infinity as InfinityIcon, Trophy, Volume2, VolumeX } from 'lucide-react';
import { EditorialGuide } from './components/EditorialGuide';
import { ExerciseArena } from './components/ExerciseArena';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { IngestionPanel } from './components/IngestionPanel';
import { AffiliateBooksSection, MediaNetAdSlot } from './components/MonetizationBlocks';
import { ProfileModal } from './components/ProfileModal';
import { SkillPath } from './components/SkillPath';
import {
  isSupportedLang,
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
  SupportedLang,
} from './config/seo';
import { buildStudyCourse } from './engine/studyEngine';
import { TRANSLATIONS } from './i18n/translations';
import {
  AppStoragePayload,
  CourseNode,
  DocumentStats,
  StudyGoal,
  UserProfile,
} from './types/study';
import { syncDocumentSeo } from './utils/seoManager';
import {
  computeNextSrsRecord,
  createDefaultProfile,
  getQuickReviewItemIds,
  loadAppStorage,
  saveAppStorage,
  updateProfileStreak,
} from './utils/storage';

function detectInitialLang(savedLang?: SupportedLang): SupportedLang {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (isSupportedLang(paramLang)) return paramLang;
  }
  if (savedLang && isSupportedLang(savedLang)) return savedLang;
  if (typeof navigator !== 'undefined' && navigator.language) {
    const base = navigator.language.toLowerCase().split('-')[0];
    if (isSupportedLang(base)) return base;
  }
  return 'en';
}

function detectInitialGoal(): StudyGoal {
  if (typeof window !== 'undefined') {
    const g = new URLSearchParams(window.location.search).get('goal');
    if (g === 'exam' || g === 'test' || g === 'debate' || g === 'verbatim') {
      return g;
    }
  }
  return 'exam';
}

export default function App() {
  const [storage, setStorage] = useState<AppStoragePayload>(() => {
    const loaded = loadAppStorage();
    return {
      ...loaded,
      profiles: loaded.profiles.map((p) => updateProfileStreak(p)),
    };
  });

  const [lang, setLang] = useState<SupportedLang>(() => detectInitialLang(storage.preferredLang));
  const [goal, setGoal] = useState<StudyGoal>(() => detectInitialGoal());
  const [activeSession, setActiveSession] = useState<{
    node: CourseNode;
    isQuickReview: boolean;
  } | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const t = TRANSLATIONS[lang];

  const activeProfile: UserProfile = useMemo(() => {
    return (
      storage.profiles.find((p) => p.id === storage.activeProfileId) || storage.profiles[0]
    );
  }, [storage]);

  const activeCourse = useMemo(() => {
    if (!activeProfile.courses.length) return null;
    return (
      activeProfile.courses.find((c) => c.id === activeProfile.activeCourseId) ||
      activeProfile.courses[0]
    );
  }, [activeProfile]);

  useEffect(() => {
    saveAppStorage({ ...storage, preferredLang: lang });
  }, [storage, lang]);

  useEffect(() => {
    syncDocumentSeo(lang, goal, {
      title: t.seo.title,
      description: t.seo.description,
      howToName: t.seo.howToName,
      howToSteps: t.seo.howToSteps,
      faqs: t.editorial.faqs,
      features: t.seo.features,
    });
  }, [lang, goal, t]);

  const updateUrlParams = (nextLang: SupportedLang, nextGoal: StudyGoal, includeGoal = false) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (nextLang === 'en') {
      params.delete('lang');
    } else {
      params.set('lang', nextLang);
    }
    if (includeGoal || params.has('goal')) {
      params.set('goal', nextGoal);
    }
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  };

  const handleSelectLang = (nextLang: SupportedLang) => {
    setLang(nextLang);
    updateUrlParams(nextLang, goal, false);
  };

  const handleSelectGoal = (nextGoal: StudyGoal) => {
    setGoal(nextGoal);
    updateUrlParams(lang, nextGoal, true);
  };

  const mutateActiveProfile = (updater: (p: UserProfile) => UserProfile) => {
    setStorage((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? updater(p) : p
      ),
    }));
  };

  const handleGenerateCourse = (params: {
    title: string;
    rawText: string;
    goal: StudyGoal;
    stats?: Partial<DocumentStats>;
  }) => {
    const newCourse = buildStudyCourse({
      title: params.title,
      rawText: params.rawText,
      goal: params.goal,
      language: lang,
      stats: params.stats,
    });
    mutateActiveProfile((p) => ({
      ...p,
      courses: [newCourse, ...p.courses],
      activeCourseId: newCourse.id,
    }));
    setActiveSession(null);
    window.setTimeout(() => {
      document.getElementById('skill-path')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleRecordItemResult = (itemId: string, isCorrect: boolean, xpGain: number) => {
    if (!activeCourse) return;
    mutateActiveProfile((p) => {
      const nextSrs = computeNextSrsRecord(
        p.srsRecords[itemId],
        itemId,
        activeCourse.id,
        isCorrect
      );
      return {
        ...p,
        xp: p.xp + xpGain,
        srsRecords: {
          ...p.srsRecords,
          [itemId]: nextSrs,
        },
      };
    });
  };

  const handleCompleteNode = (nodeId: string, accuracyPercent: number) => {
    if (!activeCourse) return;
    mutateActiveProfile((p) => ({
      ...p,
      courses: p.courses.map((c) => {
        if (c.id !== activeCourse.id) return c;
        const completed = c.completedNodeIds.includes(nodeId)
          ? c.completedNodeIds
          : [...c.completedNodeIds, nodeId];
        const prevBest = c.nodeBestScores[nodeId] || 0;
        return {
          ...c,
          completedNodeIds: completed,
          nodeBestScores: {
            ...c.nodeBestScores,
            [nodeId]: Math.max(prevBest, accuracyPercent),
          },
        };
      }),
    }));
  };

  const handleStartQuickReview = () => {
    if (!activeCourse) return;
    const dueIds = getQuickReviewItemIds(activeProfile, activeCourse, 6);
    const allExercises = activeCourse.nodes.flatMap((n) => n.exercises);
    const reviewExercises = dueIds
      .map((id) => allExercises.find((e) => e.id === id))
      .filter((e): e is NonNullable<typeof e> => Boolean(e));

    if (reviewExercises.length === 0) return;

    setActiveSession({
      isQuickReview: true,
      node: {
        id: 'quick_review',
        unitIndex: 0,
        title: `${activeCourse.title} — ${t.gamification.quickReview}`,
        subtitle: `${reviewExercises.length} SRS items`,
        stageLabel: t.gamification.quickReview,
        exercises: reviewExercises,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Header
        t={t}
        profileName={activeProfile.name}
        onOpenProfiles={() => setProfileModalOpen(true)}
      />

      <main id="studio" className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:px-6">
        {/* Workspace Control Strip: 10-Language Selector & Live Gamification HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
          {/* Language Switcher */}
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
            <label htmlFor="lang-select" className="sr-only">
              Language
            </label>
            <select
              id="lang-select"
              value={lang}
              onChange={(e) => {
                const val = e.target.value;
                if (isSupportedLang(val)) handleSelectLang(val);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-600 focus:outline-none"
            >
              {SUPPORTED_LANGUAGES.map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_META[code].nativeName} ({code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Gamification Stats & Practice Controls */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold tabular-nums">
            <div className="flex items-center gap-1.5 text-indigo-700">
              <Trophy className="h-4 w-4" aria-hidden="true" />
              <span>
                {activeProfile.xp.toLocaleString()} {t.gamification.xp}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-emerald-700">
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span>
                {activeProfile.streakDays}
                {t.gamification.days} {t.gamification.streak}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-rose-700">
              <Heart className="h-4 w-4" aria-hidden="true" />
              <span>
                {activeProfile.unlimitedPractice
                  ? '∞'
                  : `${activeProfile.hearts}/${activeProfile.maxHearts}`}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                mutateActiveProfile((p) => ({
                  ...p,
                  unlimitedPractice: !p.unlimitedPractice,
                  hearts: !p.unlimitedPractice ? p.maxHearts : p.hearts,
                }))
              }
              aria-pressed={activeProfile.unlimitedPractice}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeProfile.unlimitedPractice
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.gamification.unlimitedMode}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                mutateActiveProfile((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
              }
              aria-pressed={activeProfile.soundEnabled}
              aria-label={
                activeProfile.soundEnabled ? t.gamification.soundOn : t.gamification.soundOff
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap"
            >
              {activeProfile.soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {activeProfile.soundEnabled ? t.gamification.soundOn : t.gamification.soundOff}
              </span>
            </button>
          </div>
        </div>

        {/* Hero H1 & Value Proposition */}
        {!activeSession && (
          <section className="max-w-3xl space-y-2.5 pt-1">
            <p className="text-xs font-semibold text-indigo-700">{t.hero.privacyTag}</p>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl text-balance">
              {t.hero.h1}
            </h1>
            <p className="text-base leading-relaxed text-slate-600">{t.hero.subtitle}</p>
          </section>
        )}

        {/* Active Training Session OR Ingestion + Skill Path */}
        {activeSession ? (
          <ExerciseArena
            t={t}
            lang={lang}
            goal={activeCourse?.goal || goal}
            node={activeSession.node}
            profile={activeProfile}
            isQuickReview={activeSession.isQuickReview}
            onExit={() => setActiveSession(null)}
            onRecordItemResult={handleRecordItemResult}
            onLoseHeart={() =>
              mutateActiveProfile((p) => ({ ...p, hearts: Math.max(0, p.hearts - 1) }))
            }
            onEnableUnlimited={() =>
              mutateActiveProfile((p) => ({
                ...p,
                unlimitedPractice: true,
                hearts: p.maxHearts,
              }))
            }
            onRefillHearts={() =>
              mutateActiveProfile((p) => ({ ...p, hearts: p.maxHearts }))
            }
            onCompleteNode={handleCompleteNode}
          />
        ) : (
          <>
            <IngestionPanel
              t={t}
              lang={lang}
              goal={goal}
              onSelectGoal={handleSelectGoal}
              onGenerateCourse={handleGenerateCourse}
            />

            <div id="skill-path">
              <SkillPath
                t={t}
                profile={activeProfile}
                course={activeCourse}
                onSelectCourse={(courseId) =>
                  mutateActiveProfile((p) => ({ ...p, activeCourseId: courseId }))
                }
                onDeleteCourse={(courseId) =>
                  mutateActiveProfile((p) => {
                    const remaining = p.courses.filter((c) => c.id !== courseId);
                    return {
                      ...p,
                      courses: remaining,
                      activeCourseId:
                        p.activeCourseId === courseId ? remaining[0]?.id || null : p.activeCourseId,
                    };
                  })
                }
                onStartNode={(node) => setActiveSession({ node, isQuickReview: false })}
                onStartQuickReview={handleStartQuickReview}
              />
            </div>
          </>
        )}

        {/* Media.net Ad Container 1 (Between Workspace and Editorial Guide) */}
        <MediaNetAdSlot t={t} slotId="learncue-mid-leaderboard" minHeightPx={90} />

        {/* Contextual Affiliate Books Section */}
        <AffiliateBooksSection t={t} />

        {/* Extensive SEO Editorial Guide & Interactive FAQ */}
        <EditorialGuide t={t} onSelectGoal={handleSelectGoal} />

        {/* Media.net Ad Container 2 (Bottom Slot before Footer) */}
        <MediaNetAdSlot t={t} slotId="learncue-bottom-rectangle" minHeightPx={250} />
      </main>

      <Footer t={t} lang={lang} onSelectLang={handleSelectLang} onSelectGoal={handleSelectGoal} />

      <ProfileModal
        t={t}
        isOpen={profileModalOpen}
        storage={storage}
        onClose={() => setProfileModalOpen(false)}
        onCreateProfile={(name) => {
          const created = createDefaultProfile(name);
          setStorage((prev) => ({
            ...prev,
            activeProfileId: created.id,
            profiles: [...prev.profiles, created],
          }));
        }}
        onSwitchProfile={(profileId) => {
          setActiveSession(null);
          setStorage((prev) => ({ ...prev, activeProfileId: profileId }));
        }}
        onDeleteProfile={(profileId) => {
          setStorage((prev) => {
            const remaining = prev.profiles.filter((p) => p.id !== profileId);
            if (remaining.length === 0) return prev;
            return {
              ...prev,
              profiles: remaining,
              activeProfileId:
                prev.activeProfileId === profileId ? remaining[0].id : prev.activeProfileId,
            };
          });
        }}
        onImportPayload={(imported) => {
          setActiveSession(null);
          setStorage(imported);
        }}
      />
    </div>
  );
}
