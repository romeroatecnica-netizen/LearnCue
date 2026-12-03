import { SupportedLang } from '../config/seo';

export type StudyGoal = 'exam' | 'test' | 'debate' | 'verbatim';

export type SrsLevel = 'new' | 'learning' | 'firm' | 'mastered';

export interface DocumentStats {
  pages: number;
  words: number;
  concepts: number;
  estimatedMinutes: number;
  headingsDetected: number;
  sourceType: 'pdf' | 'text' | 'library' | 'topic';
  fileName?: string;
}

export interface StudySection {
  id: string;
  index: number;
  title: string;
  content: string;
  keyConcepts: string[];
  sentences: string[];
}

export interface ConceptCardExercise {
  id: string;
  kind: 'concept-card';
  sectionId: string;
  term: string;
  explanation: string;
  keywords: string[];
  contextSentence: string;
}

export interface ClozeExercise {
  id: string;
  kind: 'cloze';
  sectionId: string;
  promptBefore: string;
  answer: string;
  promptAfter: string;
  wordBank: string[];
  hint: string;
}

export interface EssayRubricExercise {
  id: string;
  kind: 'essay-rubric';
  sectionId: string;
  question: string;
  requiredConcepts: string[];
  modelAnswer: string;
}

export interface McqExercise {
  id: string;
  kind: 'mcq';
  sectionId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TrueFalseExercise {
  id: string;
  kind: 'true-false';
  sectionId: string;
  statement: string;
  isTrue: boolean;
  justification: string;
}

export interface DebateArgumentExercise {
  id: string;
  kind: 'debate-spotter';
  sectionId: string;
  prompt: string;
  options: {
    text: string;
    isSound: boolean;
    reason: string;
  }[];
}

export interface DebateSequenceExercise {
  id: string;
  kind: 'debate-sequence';
  sectionId: string;
  prompt: string;
  orderedSteps: {
    role: 'thesis' | 'evidence' | 'consequence';
    text: string;
  }[];
}

export interface DebateRebuttalExercise {
  id: string;
  kind: 'debate-rebuttal';
  sectionId: string;
  objection: string;
  requiredKeywords: string[];
  modelRebuttal: string;
  options: string[];
  correctIndex: number;
}

export interface MatchPairItem {
  id: string;
  term: string;
  clue: string;
}

export interface MatchPairsExercise {
  id: string;
  kind: 'match-pairs';
  sectionId: string;
  prompt: string;
  pairs: MatchPairItem[];
}

export interface VerbatimChunkExercise {
  id: string;
  kind: 'verbatim-chunk';
  sectionId: string;
  chunkIndex: number;
  text: string;
  anchorWords: string[];
  phrases: string[];
  wordCount: number;
  estimatedSeconds: number;
}

export type ExerciseItem =
  | ConceptCardExercise
  | ClozeExercise
  | EssayRubricExercise
  | McqExercise
  | TrueFalseExercise
  | MatchPairsExercise
  | DebateArgumentExercise
  | DebateSequenceExercise
  | DebateRebuttalExercise
  | VerbatimChunkExercise;

export interface CourseNode {
  id: string;
  unitIndex: number;
  title: string;
  subtitle: string;
  stageLabel: string;
  exercises: ExerciseItem[];
}

export type SitePage = 'home' | 'about' | 'privacy' | 'cookies' | 'legal' | 'contact';

export interface StudyCourse {
  id: string;
  title: string;
  goal: StudyGoal;
  language: SupportedLang;
  createdAt: number;
  rawText?: string;
  stats: DocumentStats;
  keyTerms: string[];
  sections: StudySection[];
  nodes: CourseNode[];
  completedNodeIds: string[];
  nodeBestScores: Record<string, number>;
}

export interface SrsRecord {
  itemId: string;
  courseId: string;
  level: SrsLevel;
  streak: number;
  lastReviewedAt: number;
  nextReviewAt: number;
  mistakes: number;
}

export interface UserProfile {
  id: string;
  name: string;
  createdAt: number;
  xp: number;
  streakDays: number;
  lastStudyDate: string; // YYYY-MM-DD
  hearts: number;
  maxHearts: number;
  unlimitedPractice: boolean;
  soundEnabled: boolean;
  courses: StudyCourse[];
  activeCourseId: string | null;
  srsRecords: Record<string, SrsRecord>;
}

export interface AppStoragePayload {
  version: number;
  activeProfileId: string;
  profiles: UserProfile[];
  preferredLang?: SupportedLang;
}
