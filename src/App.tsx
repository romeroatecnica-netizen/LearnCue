import React, { useEffect, useMemo, useState } from 'react';
import { Flame, Globe, Heart, Infinity as InfinityIcon, Trophy, Volume2, VolumeX } from 'lucide-react';
import { AiPromptStudio } from './components/AiPromptStudio';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { EditorialGuide } from './components/EditorialGuide';
import { ExerciseArena } from './components/ExerciseArena';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { IngestionPanel } from './components/IngestionPanel';
import { LegalPages } from './components/LegalPages';
import { MindMapLab } from './components/MindMapLab';
import { MnemonicsLab } from './components/MnemonicsLab';
import { AffiliateShowcaseSection } from './components/MonetizationBlocks';
import { ProfileModal } from './components/ProfileModal';
import { SkillPath } from './components/SkillPath';
import {
  isSupportedLang,
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
  SupportedLang,
  VALID_SITE_PAGES,
} from './config/seo';
import { buildStudyCourse } from './engine/studyEngine';
import { TRANSLATIONS } from './i18n/translations';
import {
  AppStoragePayload,
  CourseNode,
  DocumentStats,
  SitePage,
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
  return 'test';
}

function detectInitialPage(): SitePage {
  if (typeof window !== 'undefined') {
    const p = new URLSearchParams(window.location.search).get('page');
    if (p && (VALID_SITE_PAGES as readonly string[]).includes(p)) {
      return p as SitePage;
    }
  }
  return 'home';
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
  const [activePage, setActivePage] = useState<SitePage>(() => detectInitialPage());
  const [cookieBannerForceOpen, setCookieBannerForceOpen] = useState(false);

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
    syncDocumentSeo(
      lang,
      goal,
      {
        title: t.seo.title,
        description: t.seo.description,
        howToName: t.seo.howToName,
        howToSteps: t.seo.howToSteps,
        faqs: t.editorial.faqs,
        features: t.seo.features,
      },
      activePage
    );
  }, [lang, goal, t, activePage]);

  const updateUrlParams = (
    nextLang: SupportedLang,
    nextGoal: StudyGoal,
    includeGoal = false,
    nextPage: SitePage = activePage
  ) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (nextLang === 'en') {
      params.delete('lang');
    } else {
      params.set('lang', nextLang);
    }

    if (nextPage !== 'home') {
      params.set('page', nextPage);
      params.delete('goal');
    } else {
      params.delete('page');
      if (includeGoal || params.has('goal')) {
        params.set('goal', nextGoal);
      }
    }

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  };

  const mutateActiveProfile = (updater: (p: UserProfile) => UserProfile) => {
    setStorage((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? updater(p) : p
      ),
    }));
  };

  const handleSelectLang = (nextLang: SupportedLang) => {
    setLang(nextLang);
    updateUrlParams(nextLang, goal, false, activePage);
  };

  const handleNavigatePage = (nextPage: SitePage, hash?: string) => {
    setActivePage(nextPage);
    if (nextPage !== 'home') {
      setActiveSession(null);
    }
    updateUrlParams(lang, goal, false, nextPage);
    window.setTimeout(() => {
      if (nextPage === 'home' && hash) {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 40);
  };

  const handleSelectGoal = (nextGoal: StudyGoal) => {
    setGoal(nextGoal);
    setActivePage('home');
    updateUrlParams(lang, nextGoal, true, 'home');

    // Adapt any currently active course immediately to the newly chosen training mode
    if (activeCourse && activeCourse.goal !== nextGoal) {
      const sourceText =
        activeCourse.rawText ||
        activeCourse.sections.map((s) => `## ${s.title}\n${s.content}`).join('\n\n');

      if (sourceText.trim().length > 10) {
        const rebuilt = buildStudyCourse({
          title: activeCourse.title,
          rawText: sourceText,
          goal: nextGoal,
          language: lang,
          stats: activeCourse.stats,
        });
        mutateActiveProfile((p) => ({
          ...p,
          courses: p.courses.map((c) =>
            c.id === activeCourse.id
              ? {
                  ...rebuilt,
                  id: activeCourse.id,
                  createdAt: activeCourse.createdAt,
                  completedNodeIds: [],
                  nodeBestScores: {},
                }
              : c
          ),
        }));
      }
    }
    setActiveSession(null);
  };

  const handleGenerateCourse = (params: {
    title: string;
    rawText: string;
    goal: StudyGoal;
    stats?: Partial<DocumentStats>;
    autoStart?: boolean;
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
    setActivePage('home');

    if (params.autoStart && newCourse.nodes.length > 0) {
      setActiveSession({ node: newCourse.nodes[0], isQuickReview: false });
      window.setTimeout(() => {
        document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      setActiveSession(null);
      window.setTimeout(() => {
        document.getElementById('skill-path')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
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

  const handleAwardLabXp = (xpGain: number) => {
    mutateActiveProfile((p) => ({ ...p, xp: p.xp + xpGain }));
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

  const handleStartFullSimulation = () => {
    if (!activeCourse || activeCourse.nodes.length === 0) return;

    const buckets = activeCourse.nodes.map((node) => [...node.exercises]);
    const interleaved: typeof activeCourse.nodes[number]['exercises'] = [];
    const maxItems = 14;
    let cursor = 0;

    while (interleaved.length < maxItems && buckets.some((b) => cursor < b.length)) {
      for (const bucket of buckets) {
        if (cursor < bucket.length && interleaved.length < maxItems) {
          const item = bucket[cursor];
          if (item.kind !== 'concept-card') {
            interleaved.push(item);
          }
        }
      }
      cursor++;
    }

    const finalExercises =
      interleaved.length > 0
        ? interleaved
        : activeCourse.nodes.flatMap((n) => n.exercises).slice(0, maxItems);

    if (finalExercises.length === 0) return;

    setActiveSession({
      isQuickReview: true,
      node: {
        id: 'full_simulation',
        unitIndex: 0,
        title: `${activeCourse.title} — ${t.gamification.fullSimulationBtn}`,
        subtitle: `${finalExercises.length} ${t.modes[activeCourse.goal].short}`,
        stageLabel: t.gamification.fullSimulationBtn,
        exercises: finalExercises,
      },
    });
    window.setTimeout(() => {
      document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Header
        t={t}
        lang={lang}
        profileName={activeProfile.name}
        onOpenProfiles={() => setProfileModalOpen(true)}
        onNavigatePage={handleNavigatePage}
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

        {/* Dedicated Legal / Trust Page View OR Main Study Studio */}
        {activePage !== 'home' ? (
          <LegalPages
            page={activePage}
            lang={lang}
            onBackHome={() => handleNavigatePage('home', 'studio')}
            onNavigatePage={(p) => handleNavigatePage(p)}
            onOpenCookieSettings={() => setCookieBannerForceOpen(true)}
          />
        ) : (
          <>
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
                    onSelectCourse={(courseId) => {
                      const picked = activeProfile.courses.find((c) => c.id === courseId);
                      if (picked) setGoal(picked.goal);
                      mutateActiveProfile((p) => ({ ...p, activeCourseId: courseId }));
                    }}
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
                    onStartFullSimulation={handleStartFullSimulation}
                  />
                </div>
              </>
            )}

            {/* Interactive Mnemonics Lab (Loci, Acronyms, Major System & Quiz) */}
            <MnemonicsLab
              lang={lang}
              activeCourse={activeCourse}
              onAwardXp={handleAwardLabXp}
            />

            {/* Interactive Mind Maps Lab (Dynamic Visual Tree + Pruning & Hierarchy Drills) */}
            <MindMapLab
              lang={lang}
              activeCourse={activeCourse}
              onAwardXp={handleAwardLabXp}
            />

            {/* Zero-API Prompt Studio & External AI Links */}
            <AiPromptStudio lang={lang} goal={goal} activeCourse={activeCourse} />

            {/* Rich Editorial Study Guide & Full Initial-DOM FAQ (Anti Low-Value Content) */}
            <EditorialGuide t={t} lang={lang} onSelectGoal={handleSelectGoal} />

            {/* Discreet Amazon.es Desk & Study Recommendations */}
            <AffiliateShowcaseSection t={t} lang={lang} />
          </>
        )}
      </main>

      <Footer
        t={t}
        lang={lang}
        onSelectLang={handleSelectLang}
        onSelectGoal={handleSelectGoal}
        onNavigatePage={handleNavigatePage}
        onOpenCookieSettings={() => setCookieBannerForceOpen(true)}
      />

      <CookieConsentBanner
        lang={lang}
        forceOpen={cookieBannerForceOpen}
        onCloseForceOpen={() => setCookieBannerForceOpen(false)}
        onNavigatePage={(p) => handleNavigatePage(p)}
      />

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
