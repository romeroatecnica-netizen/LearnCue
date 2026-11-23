import { SupportedLang } from '../config/seo';
import { AppStoragePayload, SrsLevel, SrsRecord, StudyCourse, UserProfile } from '../types/study';

const STORAGE_KEY = 'learncue_app_state_v1';

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultProfile(name = 'Learner'): UserProfile {
  return {
    id: `prof_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    createdAt: Date.now(),
    xp: 0,
    streakDays: 1,
    lastStudyDate: getTodayIsoDate(),
    hearts: 5,
    maxHearts: 5,
    unlimitedPractice: false,
    soundEnabled: true,
    courses: [],
    activeCourseId: null,
    srsRecords: {},
  };
}

export function loadAppStorage(): AppStoragePayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppStoragePayload;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback to clean state
  }
  const initialProfile = createDefaultProfile('Default Profile');
  return {
    version: 1,
    activeProfileId: initialProfile.id,
    profiles: [initialProfile],
  };
}

export function saveAppStorage(payload: AppStoragePayload): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota issues gracefully
  }
}

export function updateProfileStreak(profile: UserProfile): UserProfile {
  const today = getTodayIsoDate();
  if (profile.lastStudyDate === today) return profile;

  const prev = new Date(profile.lastStudyDate + 'T00:00:00Z');
  const curr = new Date(today + 'T00:00:00Z');
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

  return {
    ...profile,
    streakDays: diffDays === 1 ? profile.streakDays + 1 : 1,
    lastStudyDate: today,
    hearts: profile.maxHearts, // Daily heart refill
  };
}

export function computeNextSrsRecord(
  existing: SrsRecord | undefined,
  itemId: string,
  courseId: string,
  isCorrect: boolean
): SrsRecord {
  const now = Date.now();
  const prevStreak = existing ? existing.streak : 0;
  const prevMistakes = existing ? existing.mistakes : 0;

  if (!isCorrect) {
    return {
      itemId,
      courseId,
      level: 'learning',
      streak: 0,
      lastReviewedAt: now,
      nextReviewAt: now + 3 * 60 * 1000, // 3 min immediate priority
      mistakes: prevMistakes + 1,
    };
  }

  const nextStreak = prevStreak + 1;
  let level: SrsLevel = 'learning';
  let intervalMs = 15 * 60 * 1000;

  if (nextStreak === 1) {
    level = 'learning';
    intervalMs = 30 * 60 * 1000;
  } else if (nextStreak === 2) {
    level = 'firm';
    intervalMs = 12 * 60 * 60 * 1000;
  } else {
    level = 'mastered';
    intervalMs = Math.min(14, Math.pow(2, nextStreak - 1)) * 24 * 60 * 60 * 1000;
  }

  return {
    itemId,
    courseId,
    level,
    streak: nextStreak,
    lastReviewedAt: now,
    nextReviewAt: now + intervalMs,
    mistakes: prevMistakes,
  };
}

export function getSrsSummary(profile: UserProfile, courseId?: string) {
  const records = Object.values(profile.srsRecords).filter((r) =>
    courseId ? r.courseId === courseId : true
  );
  const now = Date.now();
  const dueCount = records.filter((r) => r.nextReviewAt <= now || r.mistakes > r.streak).length;
  const counts = {
    learning: records.filter((r) => r.level === 'learning').length,
    firm: records.filter((r) => r.level === 'firm').length,
    mastered: records.filter((r) => r.level === 'mastered').length,
    due: dueCount,
  };
  return counts;
}

export function getQuickReviewItemIds(profile: UserProfile, course: StudyCourse, limit = 6): string[] {
  const now = Date.now();
  const allIds = course.nodes.flatMap((n) => n.exercises.map((e) => e.id));
  const scored = allIds.map((id) => {
    const rec = profile.srsRecords[id];
    if (!rec) return { id, priority: 50 };
    const overdue = rec.nextReviewAt <= now ? 100 : 0;
    const mistakeWeight = rec.mistakes * 30;
    const levelWeight = rec.level === 'learning' ? 40 : rec.level === 'firm' ? 15 : 0;
    return { id, priority: overdue + mistakeWeight + levelWeight - rec.streak * 5 };
  });
  scored.sort((a, b) => b.priority - a.priority);
  return scored.slice(0, limit).map((s) => s.id);
}

export function exportStorageToJson(payload: AppStoragePayload): string {
  return JSON.stringify(payload, null, 2);
}

export function parseImportedStorageJson(jsonText: string): AppStoragePayload {
  const parsed = JSON.parse(jsonText) as AppStoragePayload;
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !Array.isArray(parsed.profiles) ||
    parsed.profiles.length === 0 ||
    !parsed.activeProfileId
  ) {
    throw new Error('Invalid LearnCue JSON backup structure.');
  }
  for (const p of parsed.profiles) {
    if (!p.id || !p.name || !Array.isArray(p.courses)) {
      throw new Error('Invalid profile entry inside JSON backup.');
    }
  }
  return parsed;
}

export function savePreferredLang(lang: SupportedLang): void {
  const current = loadAppStorage();
  current.preferredLang = lang;
  saveAppStorage(current);
}
