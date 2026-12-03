import { SupportedLang } from '../config/seo';
import {
  ClozeExercise,
  ConceptCardExercise,
  CourseNode,
  DebateArgumentExercise,
  DebateRebuttalExercise,
  DebateSequenceExercise,
  DocumentStats,
  EssayRubricExercise,
  ExerciseItem,
  MatchPairItem,
  MatchPairsExercise,
  McqExercise,
  StudyCourse,
  StudyGoal,
  StudySection,
  TrueFalseExercise,
  VerbatimChunkExercise,
} from '../types/study';
import { cleanRawText, countWords, detectHeadingsFromText } from '../utils/pdfExtractor';

const STOPWORDS_BY_LANG: Record<string, Set<string>> = {
  en: new Set([
    'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were', 'have', 'has', 'had',
    'not', 'but', 'they', 'their', 'which', 'when', 'where', 'will', 'would', 'could', 'should',
    'into', 'about', 'than', 'then', 'them', 'these', 'those', 'such', 'more', 'most', 'other',
    'some', 'each', 'only', 'also', 'very', 'just', 'over', 'after', 'before', 'between', 'through',
    'while', 'because', 'being', 'been', 'does', 'doing', 'both', 'many', 'much', 'even', 'well',
    'can', 'may', 'might', 'must', 'its', 'our', 'your', 'you', 'who', 'whom', 'what', 'how', 'why',
  ]),
  es: new Set([
    'los', 'las', 'una', 'uno', 'unos', 'unas', 'para', 'por', 'con', 'sin', 'sobre', 'entre',
    'como', 'pero', 'mas', 'que', 'del', 'esta', 'este', 'esto', 'estos', 'estas',
    'ese', 'esa', 'eso', 'esos', 'esas', 'son', 'fue', 'fueron', 'ser', 'estar',
    'tiene', 'tienen', 'tener', 'hace', 'hacer', 'puede', 'pueden', 'cuando', 'donde', 'quien',
    'cual', 'cuales', 'porque', 'aunque', 'desde', 'hasta', 'hacia', 'tambien', 'solo', 'muy',
    'todo', 'toda', 'todos', 'todas', 'cada', 'otro', 'otra', 'otros', 'otras', 'sus', 'nuestro',
    'segun', 'mediante', 'durante', 'dentro', 'fuera', 'forma', 'parte', 'manera', 'asi', 'sino',
  ]),
  fr: new Set([
    'les', 'des', 'une', 'pour', 'par', 'avec', 'sans', 'dans', 'sur', 'sous', 'entre', 'comme',
    'mais', 'plus', 'que', 'qui', 'quoi', 'dont', 'est', 'sont', 'etait', 'etaient', 'etre', 'avoir',
    'cette', 'cet', 'ces', 'ceux', 'celles', 'leur', 'leurs', 'nous', 'vous', 'ils', 'elles', 'aussi',
    'tres', 'tout', 'tous', 'toute', 'toutes', 'meme', 'autre', 'autres', 'quand', 'comment', 'parce',
    'peut', 'peuvent', 'fait', 'faire', 'donc', 'alors', 'ainsi', 'depuis', 'avant', 'apres',
  ]),
  de: new Set([
    'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines',
    'und', 'oder', 'aber', 'denn', 'weil', 'dass', 'wenn', 'als', 'wie', 'fur', 'mit', 'ohne',
    'auf', 'aus', 'bei', 'nach', 'seit', 'von', 'vor', 'uber', 'unter', 'zwischen', 'durch',
    'ist', 'sind', 'war', 'waren', 'sein', 'haben', 'hat', 'hatte', 'werden', 'wird', 'wurde',
    'kann', 'konnen', 'muss', 'mussen', 'soll', 'auch', 'nicht', 'noch', 'sehr', 'mehr', 'alle',
    'dieser', 'diese', 'dieses', 'jeder', 'jede', 'jedes', 'welche', 'welcher', 'welches',
  ]),
  pt: new Set([
    'dos', 'das', 'uma', 'uns', 'umas', 'para', 'por', 'com', 'sem', 'sobre', 'entre', 'como',
    'mas', 'mais', 'que', 'quem', 'qual', 'quais', 'esta', 'este', 'isto', 'estes', 'estas',
    'esse', 'essa', 'isso', 'sao', 'foi', 'foram', 'ser', 'estar', 'tem',
    'ter', 'faz', 'fazer', 'pode', 'podem', 'quando', 'onde', 'porque', 'embora', 'desde', 'ate',
    'tambem', 'muito', 'todo', 'toda', 'todos', 'todas', 'cada', 'outro', 'outra', 'seus', 'suas',
  ]),
  ar: new Set([
    'في', 'من', 'على', 'إلى', 'عن', 'مع', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي', 'الذين',
    'أن', 'إن', 'كان', 'كانت', 'يكون', 'تكون', 'ليس', 'ما', 'لا', 'لم', 'لن', 'قد', 'كما', 'بين',
    'حتى', 'عند', 'كل', 'بعض', 'غير', 'أو', 'ثم', 'بل', 'لكن', 'هو', 'هي', 'هم', 'نحن', 'أنت',
  ]),
  hi: new Set([
    'और', 'का', 'के', 'की', 'को', 'में', 'से', 'पर', 'है', 'हैं', 'था', 'थे', 'थी', 'यह', 'वह',
    'इस', 'उस', 'एक', 'कि', 'जो', 'कर', 'करना', 'होता', 'होती', 'होते', 'लिए', 'साथ', 'नहीं',
    'भी', 'तो', 'ही', 'या', 'तथा', 'द्वारा', 'जब', 'तब', 'क्योंकि', 'लेकिन', 'सभी', 'अधिक',
  ]),
  ru: new Set([
    'что', 'как', 'это', 'для', 'при', 'или', 'без', 'под', 'над', 'между', 'через', 'после',
    'быть', 'есть', 'был', 'была', 'были', 'будет', 'может', 'могут', 'очень', 'более', 'все',
    'вся', 'всё', 'они', 'она', 'оно', 'мы', 'вы', 'его', 'её', 'их', 'так', 'уже', 'ещё', 'если',
    'чтобы', 'потому', 'также', 'только', 'который', 'которая', 'которые', 'этого', 'этой', 'этом',
  ]),
  zh: new Set(['的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这']),
  ja: new Set(['の', 'に', 'は', 'を', 'た', 'が', 'で', 'て', 'と', 'し', 'れ', 'さ', 'ある', 'いる', 'も', 'する', 'から', 'な', 'こと', 'として', 'い', 'や', 'れる', 'など', 'なっ', 'ない', 'この', 'ため']),
};

export function normalizeToken(token: string): string {
  return token
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function isStopword(word: string, lang: SupportedLang): boolean {
  const norm = normalizeToken(word);
  if (norm.length <= 2) return true;
  if (/^\d+$/.test(norm)) return true;
  if (STOPWORDS_BY_LANG[lang]?.has(norm)) return true;
  if (STOPWORDS_BY_LANG.en.has(norm)) return true;
  return false;
}

export function extractTokens(text: string): string[] {
  const isCjk = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text);
  if (isCjk) {
    return text.match(/[\u4e00-\u9fff]{2,4}|[\u3040-\u30ff]{2,}|[\p{L}\p{N}]{2,}/gu) || [];
  }
  return text.match(/[\p{L}\p{N}][\p{L}\p{N}\-']*/gu) || [];
}

/**
 * Preserves bullet-point & definition lines (`- `, `• `, `1. `, `Term: ...`)
 * so pasted study outlines and summaries stay cleanly segmented.
 */
export function splitSentences(text: string): string[] {
  const lines = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.replace(/^[\s\-*•◦▪▸]+/, '').trim())
    .filter(Boolean);

  const collected: string[] = [];
  let buffer = '';

  const flushBuffer = () => {
    if (!buffer.trim()) return;
    const parts = buffer
      .trim()
      .split(/(?<=[.!?。！？؛])\s+/u)
      .map((s) => s.trim())
      .filter((s) => s.length >= 16 && countWords(s) >= 4);
    collected.push(...parts);
    buffer = '';
  };

  for (const line of lines) {
    const isStandaloneFact =
      /^(\d+[.)]\s+|#{1,4}\s+)/.test(line) ||
      /^[^:]{2,45}:\s+\S+/.test(line) ||
      /[.!?。！？؛:]$/.test(line);

    if (isStandaloneFact && buffer) {
      flushBuffer();
    }

    if (/^[^:]{2,45}:\s+\S+/.test(line) && countWords(line) >= 4) {
      const cleanLine = line.replace(/^#{1,4}\s+/, '').trim();
      collected.push(cleanLine);
    } else {
      buffer = buffer ? `${buffer} ${line}` : line;
      if (/[.!?。！？؛]$/.test(line)) {
        flushBuffer();
      }
    }
  }
  flushBuffer();

  // Fallback for single-sentence or compact inputs
  if (collected.length === 0 && countWords(text) >= 4) {
    return [text.trim()];
  }
  return collected;
}

export function extractKeyTerms(text: string, lang: SupportedLang, limit = 24): string[] {
  const sentences = splitSentences(text);
  const totalDocs = Math.max(1, sentences.length);
  const tf: Record<string, number> = {};
  const df: Record<string, number> = {};
  const displayForm: Record<string, string> = {};

  for (const sentence of sentences.length > 0 ? sentences : [text]) {
    const tokens = extractTokens(sentence);
    const seenInSentence = new Set<string>();
    for (const rawTok of tokens) {
      if (isStopword(rawTok, lang)) continue;
      const key = normalizeToken(rawTok);
      if (key.length < 3) continue;
      tf[key] = (tf[key] || 0) + 1;
      if (
        !displayForm[key] ||
        (/^[A-ZÁÉÍÓÚÑ]/.test(rawTok) && !/^[A-ZÁÉÍÓÚÑ]/.test(displayForm[key]))
      ) {
        displayForm[key] = rawTok;
      }
      if (!seenInSentence.has(key)) {
        seenInSentence.add(key);
        df[key] = (df[key] || 0) + 1;
      }
    }
  }

  const scored = Object.entries(tf).map(([key, count]) => {
    const idf = Math.log(1 + totalDocs / (1 + (df[key] || 1)));
    const lengthBonus = Math.min(1.45, 0.8 + key.length * 0.05);
    const capitalizedBonus = /^[A-ZÁÉÍÓÚÑ]/.test(displayForm[key] || '') ? 1.15 : 1.0;
    return {
      term: displayForm[key] || key,
      score: count * idf * lengthBonus * capitalizedBonus,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.term);
}

interface ExtractedFact {
  kind: 'definition' | 'numeric' | 'causal' | 'statement';
  subject?: string;
  predicate?: string;
  numericToken?: string;
  sentence: string;
}

function classifySentenceFact(sentence: string): ExtractedFact {
  // 1. Colon definition: "Term: Explanation"
  const colonMatch = sentence.match(/^([A-ZÁÉÍÓÚÑ\p{L}0-9\s\-()]{2,48}):\s+(.{12,})$/u);
  if (colonMatch && countWords(colonMatch[1]) <= 6) {
    return {
      kind: 'definition',
      subject: colonMatch[1].trim(),
      predicate: colonMatch[2].trim(),
      sentence,
    };
  }

  // 2. Verb definition in ES / EN / FR / DE / PT
  const defMatch = sentence.match(
    /^(.{3,52}?)\s+(es|son|se define como|consiste en|significa|representa|refers to|is defined as|is a|is the|are|means|constitutes|est|sont|ist|sind|é|são)\s+(.{12,})$/iu
  );
  if (defMatch && countWords(defMatch[1]) <= 6) {
    return {
      kind: 'definition',
      subject: defMatch[1].replace(/^(el|la|los|las|un|una|the|a|an|le|la|les|der|die|das|o|a)\s+/i, '').trim(),
      predicate: `${defMatch[2]} ${defMatch[3]}`.trim(),
      sentence,
    };
  }

  // 3. Numeric / Date / Percentage fact
  const numMatch = sentence.match(/\b(\d{1,4}(?:[.,]\d+)?%?(?:\s?(?:a|to|-|–)\s?\d{1,4}(?:[.,]\d+)?%?)?)\b/);
  if (numMatch && !/^\d{1,2}[.)]$/.test(numMatch[1])) {
    return {
      kind: 'numeric',
      numericToken: numMatch[1],
      sentence,
    };
  }

  // 4. Causal / Purpose statement
  if (/\b(porque|debido a|provoca|genera|permite|produce|para que|therefore|because|causes|leads to|enables|results in)\b/iu.test(sentence)) {
    return {
      kind: 'causal',
      sentence,
    };
  }

  return { kind: 'statement', sentence };
}

function buildNumericDistractors(token: string, seedStr: string): string[] {
  const isPercent = token.includes('%');
  const numOnly = parseFloat(token.replace('%', '').replace(',', '.'));
  if (Number.isNaN(numOnly)) return [];

  const offsets =
    numOnly >= 1500 && numOnly <= 2100
      ? [-12, -4, 5, 11, -20, 8]
      : numOnly <= 10
      ? [-2, -1, 1, 2, 3]
      : [-30, -15, 15, 25, 40];

  const results: string[] = [];
  const shuffledOffsets = shuffleDeterministic(offsets, seedStr);

  for (const off of shuffledOffsets) {
    let candidateVal: number;
    if (numOnly >= 1500 && numOnly <= 2100) {
      candidateVal = Math.round(numOnly + off);
    } else if (numOnly <= 10) {
      candidateVal = Math.max(1, Math.round((numOnly + off) * 10) / 10);
    } else {
      candidateVal = Math.max(1, Math.round(numOnly * (1 + off / 100)));
      if (candidateVal === numOnly) candidateVal = Math.round(numOnly + (off > 0 ? 5 : -5));
    }
    const formatted = isPercent ? `${candidateVal}%` : String(candidateVal);
    if (formatted !== token && !results.includes(formatted)) {
      results.push(formatted);
    }
    if (results.length >= 3) break;
  }

  return results;
}

export interface LiveTextAnalysis {
  words: number;
  sentences: number;
  definitions: number;
  numericFacts: number;
  topConcepts: string[];
  estimatedQuestions: number;
}

export function analyzeRawTextSummary(rawText: string, lang: SupportedLang): LiveTextAnalysis {
  const cleaned = cleanRawText(rawText);
  const words = countWords(cleaned);
  const sentences = splitSentences(cleaned);
  const facts = sentences.map(classifySentenceFact);
  const definitions = facts.filter((f) => f.kind === 'definition').length;
  const numericFacts = facts.filter((f) => f.kind === 'numeric').length;
  const topConcepts = extractKeyTerms(cleaned, lang, 8);
  const estimatedQuestions = Math.max(
    sentences.length > 0 ? 4 : 0,
    Math.min(28, sentences.length * 2 + Math.ceil(topConcepts.length / 2))
  );

  return {
    words,
    sentences: sentences.length,
    definitions,
    numericFacts,
    topConcepts,
    estimatedQuestions,
  };
}

function segmentIntoSections(
  rawText: string,
  title: string,
  lang: SupportedLang,
  maxSections = 5
): StudySection[] {
  const cleaned = cleanRawText(rawText);
  const paragraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 10);

  const headings = new Set(detectHeadingsFromText(cleaned));
  const rawBlocks: { title: string; body: string[] }[] = [];

  let currentBlock: { title: string; body: string[] } = {
    title: title || 'Unit 1',
    body: [],
  };

  for (const para of paragraphs) {
    const firstLine = para.split('\n')[0].trim();
    const cleanedFirstLine = firstLine.replace(/^#{1,4}\s+/, '').trim();
    if (
      (headings.has(cleanedFirstLine) || /^#{1,4}\s+/.test(firstLine)) &&
      currentBlock.body.length > 0
    ) {
      rawBlocks.push(currentBlock);
      const rest = para.split('\n').slice(1).join('\n').trim();
      currentBlock = {
        title: cleanedFirstLine.slice(0, 68),
        body: rest ? [rest] : [],
      };
    } else if (
      (headings.has(cleanedFirstLine) || /^#{1,4}\s+/.test(firstLine)) &&
      currentBlock.body.length === 0
    ) {
      currentBlock.title = cleanedFirstLine.slice(0, 68);
      const rest = para.split('\n').slice(1).join('\n').trim();
      if (rest) currentBlock.body.push(rest);
    } else {
      currentBlock.body.push(para);
    }
  }
  if (currentBlock.body.length > 0) {
    rawBlocks.push(currentBlock);
  }

  let normalizedBlocks = rawBlocks;
  if (normalizedBlocks.length < 2) {
    const allSentences = splitSentences(cleaned);
    const targetCount = Math.min(maxSections, Math.max(1, Math.ceil(allSentences.length / 4)));
    const chunkSize = Math.max(1, Math.ceil(allSentences.length / targetCount));
    normalizedBlocks = [];
    for (let i = 0; i < allSentences.length; i += chunkSize) {
      const slice = allSentences.slice(i, i + chunkSize);
      const sliceText = slice.join('\n');
      const topTerms = extractKeyTerms(sliceText, lang, 2);
      const blockTitle =
        topTerms.length > 0
          ? `${title}: ${topTerms.join(' · ')}`
          : `${title} — ${normalizedBlocks.length + 1}`;
      normalizedBlocks.push({
        title: blockTitle.slice(0, 64),
        body: [sliceText],
      });
    }
  }

  while (normalizedBlocks.length > maxSections) {
    const last = normalizedBlocks.pop()!;
    normalizedBlocks[normalizedBlocks.length - 1].body.push(
      last.title + '. ' + last.body.join('\n')
    );
  }

  return normalizedBlocks.map((block, idx) => {
    const content = block.body.join('\n\n');
    const sentences = splitSentences(content);
    const keyConcepts = extractKeyTerms(content, lang, 8);
    return {
      id: `sec_${idx + 1}`,
      index: idx + 1,
      title: block.title || `Unit ${idx + 1}`,
      content,
      keyConcepts,
      sentences: sentences.length > 0 ? sentences : [content],
    };
  });
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function createClozeFromSentence(
  id: string,
  sectionId: string,
  sentence: string,
  candidates: string[],
  globalTerms: string[]
): ClozeExercise | null {
  const fact = classifySentenceFact(sentence);
  let chosenTerm = '';
  let matchIndex = -1;
  let matchedExact = '';

  // Prefer the subject of a definition or a numeric fact if present
  if (fact.kind === 'definition' && fact.subject && fact.subject.length >= 3) {
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(fact.subject)}(?![\\p{L}\\p{N}])`, 'iu');
    const m = regex.exec(sentence);
    if (m && m.index !== undefined) {
      chosenTerm = m[0];
      matchIndex = m.index;
      matchedExact = m[0];
    }
  }

  if (!chosenTerm) {
    const orderedCandidates = [...candidates, ...globalTerms];
    for (const cand of orderedCandidates) {
      if (cand.length < 4) continue;
      const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(cand)}(?![\\p{L}\\p{N}])`, 'iu');
      const m = regex.exec(sentence);
      if (m && m.index !== undefined) {
        chosenTerm = m[0];
        matchIndex = m.index;
        matchedExact = m[0];
        break;
      }
    }
  }

  if (!chosenTerm || matchIndex === -1) {
    const tokens = extractTokens(sentence).filter((t) => t.length >= 5);
    if (tokens.length === 0) return null;
    tokens.sort((a, b) => b.length - a.length);
    chosenTerm = tokens[0];
    matchIndex = sentence.indexOf(chosenTerm);
    matchedExact = chosenTerm;
    if (matchIndex === -1) return null;
  }

  const promptBefore = sentence.slice(0, matchIndex);
  const promptAfter = sentence.slice(matchIndex + matchedExact.length);

  const distractors = globalTerms
    .filter((t) => normalizeToken(t) !== normalizeToken(chosenTerm) && t.length >= 3)
    .slice(0, 3);
  const wordBank = shuffleDeterministic([chosenTerm, ...distractors], id);

  return {
    id,
    kind: 'cloze',
    sectionId,
    promptBefore,
    answer: chosenTerm,
    promptAfter,
    wordBank,
    hint: `${chosenTerm.slice(0, 2)}${'·'.repeat(Math.max(2, Math.min(8, chosenTerm.length - 2)))} (${chosenTerm.length})`,
  };
}

function shuffleDeterministic<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function findSentenceWithTerm(sentences: string[], term: string): string {
  const lower = normalizeToken(term);
  const hit = sentences.find((s) => normalizeToken(s).includes(lower));
  return hit || sentences[0] || '';
}

function buildMatchPairsForSection(
  sec: StudySection,
  lang: SupportedLang,
  idSuffix: string
): MatchPairsExercise | null {
  const pairs: MatchPairItem[] = [];
  const usedTerms = new Set<string>();

  for (const sent of sec.sentences) {
    const fact = classifySentenceFact(sent);
    if (fact.kind === 'definition' && fact.subject && fact.predicate) {
      const norm = normalizeToken(fact.subject);
      if (!usedTerms.has(norm) && fact.predicate.length >= 10) {
        usedTerms.add(norm);
        pairs.push({
          id: `pair_${pairs.length}`,
          term: fact.subject,
          clue: fact.predicate.slice(0, 110),
        });
      }
    }
    if (pairs.length >= 4) break;
  }

  if (pairs.length < 3) {
    for (const term of sec.keyConcepts) {
      const norm = normalizeToken(term);
      if (usedTerms.has(norm)) continue;
      const sent = findSentenceWithTerm(sec.sentences, term);
      if (!sent) continue;
      const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(term)}(?![\\p{L}\\p{N}])`, 'iu');
      const maskedClue = regex.test(sent) ? sent.replace(regex, '_____') : sent;
      usedTerms.add(norm);
      pairs.push({
        id: `pair_${pairs.length}`,
        term,
        clue: maskedClue.slice(0, 115),
      });
      if (pairs.length >= 4) break;
    }
  }

  if (pairs.length < 2) return null;

  const prompt =
    lang === 'es'
      ? 'Relaciona cada concepto clave con su definición o pista del texto:'
      : lang === 'fr'
      ? 'Associez chaque concept clé à sa définition ou son indice :'
      : lang === 'de'
      ? 'Ordnen Sie jeden Schlüsselbegriff der passenden Erklärung zu:'
      : lang === 'pt'
      ? 'Relacione cada conceito-chave com sua definição ou pista:'
      : 'Match each key concept with its definition or clue from the text:';

  return {
    id: `match_${sec.id}_${idSuffix}`,
    kind: 'match-pairs',
    sectionId: sec.id,
    prompt,
    pairs,
  };
}

function mutateStatementToFalse(
  sentence: string,
  sectionTerms: string[],
  globalTerms: string[]
): { statement: string; mutated: boolean } {
  // 1. Numeric mutation
  const numMatch = sentence.match(/\b(\d{2,4})\b/);
  if (numMatch) {
    const origNum = parseInt(numMatch[1], 10);
    const altered = origNum > 1900 ? origNum - 14 : Math.max(2, Math.round(origNum * 1.5));
    return { statement: sentence.replace(numMatch[1], String(altered)), mutated: true };
  }

  // 2. Polarity / antonym / quantifier flip (ES + EN)
  const polarityPairs: [RegExp, string][] = [
    [/\baumenta\b/i, 'disminuye'],
    [/\bdisminuye\b/i, 'aumenta'],
    [/\bmayor\b/i, 'menor'],
    [/\bmenor\b/i, 'mayor'],
    [/\bantes\b/i, 'después'],
    [/\bdespués\b/i, 'antes'],
    [/\bsiempre\b/i, 'nunca'],
    [/\bnunca\b/i, 'siempre'],
    [/\btodos\b/i, 'ninguno de'],
    [/\bpermit[ea]\b/i, 'impide'],
    [/\bimpide\b/i, 'permite'],
    [/\bsupera\b/i, 'queda por debajo de'],
    [/\bincreases?\b/i, 'decreases'],
    [/\bdecreases?\b/i, 'increases'],
    [/\bgreater\b/i, 'smaller'],
    [/\bbefore\b/i, 'after'],
    [/\bafter\b/i, 'before'],
    [/\balways\b/i, 'never'],
    [/\bnever\b/i, 'always'],
    [/\bwithout\b/i, 'exclusively with'],
    [/\bno\s+es\b/i, 'es'],
    [/\bes\b/i, 'no es'],
    [/\bis\s+not\b/i, 'is'],
    [/\bis\b/i, 'is not'],
  ];

  for (const [pattern, replacement] of polarityPairs) {
    if (pattern.test(sentence)) {
      return { statement: sentence.replace(pattern, replacement), mutated: true };
    }
  }

  // 3. Entity swap
  const termA = sectionTerms[0];
  const altTerm = globalTerms.find(
    (g) => termA && normalizeToken(g) !== normalizeToken(termA)
  );
  if (termA && altTerm) {
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(termA)}(?![\\p{L}\\p{N}])`, 'iu');
    if (regex.test(sentence)) {
      return { statement: sentence.replace(regex, altTerm), mutated: true };
    }
  }

  return { statement: sentence, mutated: false };
}

function buildSmartMcq(
  id: string,
  sectionId: string,
  sentence: string,
  sectionConcepts: string[],
  globalTerms: string[],
  lang: SupportedLang,
  seedIndex: number
): McqExercise | null {
  const fact = classifySentenceFact(sentence);

  // Case A: Definition question ("Según el texto, ¿qué corresponde a esta definición?")
  if (fact.kind === 'definition' && fact.subject && fact.predicate) {
    const distractors = globalTerms
      .filter((t) => normalizeToken(t) !== normalizeToken(fact.subject!))
      .slice(seedIndex, seedIndex + 3);

    if (distractors.length >= 2) {
      while (distractors.length < 3) {
        distractors.push(sectionConcepts[distractors.length % Math.max(1, sectionConcepts.length)] || 'N/A');
      }
      const uniqueDistractors = distractors.slice(0, 3);
      const options = shuffleDeterministic([fact.subject, ...uniqueDistractors], `def_${id}`);
      const qPrompt =
        lang === 'es'
          ? `Según el texto, ¿qué concepto se describe como "${fact.predicate}"?`
          : lang === 'fr'
          ? `Selon le texte, quel concept est décrit comme « ${fact.predicate} » ?`
          : lang === 'de'
          ? `Welcher Begriff wird im Text als „${fact.predicate}“ beschrieben?`
          : lang === 'pt'
          ? `Segundo o texto, qual conceito é descrito como "${fact.predicate}"?`
          : `According to the text, which concept is described as "${fact.predicate}"?`;

      return {
        id,
        kind: 'mcq',
        sectionId,
        question: qPrompt,
        options,
        correctIndex: options.indexOf(fact.subject),
        explanation: sentence,
      };
    }
  }

  // Case B: Numeric / Date question with smart numeric distractors
  if (fact.kind === 'numeric' && fact.numericToken) {
    const numDistractors = buildNumericDistractors(fact.numericToken, id);
    if (numDistractors.length === 3) {
      const masked = sentence.replace(fact.numericToken, '_____');
      const options = shuffleDeterministic([fact.numericToken, ...numDistractors], `num_${id}`);
      const qPrompt =
        lang === 'es'
          ? `¿Cuál es el dato exacto que completa el texto? "${masked}"`
          : lang === 'fr'
          ? `Quelle donnée exacte complète le texte ? « ${masked} »`
          : lang === 'de'
          ? `Welcher genaue Wert vervollständigt den Text? „${masked}“`
          : lang === 'pt'
          ? `Qual é o dado exato que completa o texto? "${masked}"`
          : `Which exact figure or date completes this statement from the text? "${masked}"`;

      return {
        id,
        kind: 'mcq',
        sectionId,
        question: qPrompt,
        options,
        correctIndex: options.indexOf(fact.numericToken),
        explanation: sentence,
      };
    }
  }

  // Case C: Contextual cloze MCQ with same-text distractors
  const cloze = createClozeFromSentence(`${id}_cl`, sectionId, sentence, sectionConcepts, globalTerms);
  if (!cloze) return null;

  const distractors = globalTerms
    .filter((t) => normalizeToken(t) !== normalizeToken(cloze.answer))
    .slice(seedIndex, seedIndex + 3);

  const fallbackLocalized =
    lang === 'es'
      ? ['Hipótesis', 'Variable', 'Criterio', 'Contexto']
      : ['Hypothesis', 'Variable', 'Criterion', 'Context'];

  for (const fb of fallbackLocalized) {
    if (distractors.length >= 3) break;
    if (normalizeToken(fb) !== normalizeToken(cloze.answer) && !distractors.includes(fb)) {
      distractors.push(fb);
    }
  }

  const options = shuffleDeterministic([cloze.answer, ...distractors.slice(0, 3)], id);
  const qPrefix =
    fact.kind === 'causal'
      ? lang === 'es'
        ? 'Identifica el elemento clave en esta relación causa-efecto:'
        : 'Identify the key factor in this cause-and-effect relationship:'
      : lang === 'es'
      ? 'Selecciona el término exacto según el texto:'
      : lang === 'fr'
      ? 'Sélectionnez le terme exact selon le texte :'
      : lang === 'de'
      ? 'Wählen Sie den passenden Begriff laut Text:'
      : lang === 'pt'
      ? 'Selecione o termo exato de acordo com o texto:'
      : 'Select the exact term from your text:';

  return {
    id,
    kind: 'mcq',
    sectionId,
    question: `${qPrefix} "${cloze.promptBefore} _____ ${cloze.promptAfter}"`,
    options,
    correctIndex: options.indexOf(cloze.answer),
    explanation: sentence,
  };
}

function buildExamNodes(
  sections: StudySection[],
  globalTerms: string[],
  lang: SupportedLang
): CourseNode[] {
  const nodes: CourseNode[] = [];

  sections.forEach((sec, idx) => {
    const stage1Exercises: ExerciseItem[] = [];
    const concepts =
      sec.keyConcepts.length > 0
        ? sec.keyConcepts.slice(0, 3)
        : [sec.title];

    concepts.forEach((term, cIdx) => {
      const ctx = findSentenceWithTerm(sec.sentences, term) || sec.content;
      const related = sec.keyConcepts.filter((k) => k !== term).slice(0, 4);
      const card: ConceptCardExercise = {
        id: `exam_card_${sec.id}_${cIdx}`,
        kind: 'concept-card',
        sectionId: sec.id,
        term,
        explanation: ctx,
        keywords: related.length > 0 ? related : globalTerms.slice(0, 3),
        contextSentence: sec.sentences[(cIdx + 1) % Math.max(1, sec.sentences.length)] || ctx,
      };
      stage1Exercises.push(card);
    });

    const matchEx = buildMatchPairsForSection(sec, lang, 'exam');
    if (matchEx) {
      stage1Exercises.push(matchEx);
    }

    const stage2Exercises: ExerciseItem[] = [];
    sec.sentences.slice(0, 3).forEach((sent, sIdx) => {
      const cloze = createClozeFromSentence(
        `exam_cloze_${sec.id}_${sIdx}`,
        sec.id,
        sent,
        sec.keyConcepts,
        globalTerms
      );
      if (cloze) stage2Exercises.push(cloze);
    });

    const mainTerm = sec.keyConcepts[0] || sec.title;
    const promptPrefix =
      lang === 'es'
        ? `Explica con tus palabras qué es y qué papel cumple "${mainTerm}" en "${sec.title}".`
        : lang === 'fr'
        ? `Expliquez avec vos propres mots le rôle et les implications de "${mainTerm}" dans "${sec.title}".`
        : lang === 'de'
        ? `Erklären Sie in eigenen Worten die Rolle und Bedeutung von "${mainTerm}" im Abschnitt "${sec.title}".`
        : lang === 'pt'
        ? `Explique com suas palavras o papel e as implicações de "${mainTerm}" em "${sec.title}".`
        : `Explain in your own words the mechanism, role, and implications of "${mainTerm}" within "${sec.title}".`;

    const essay: EssayRubricExercise = {
      id: `exam_essay_${sec.id}`,
      kind: 'essay-rubric',
      sectionId: sec.id,
      question: promptPrefix,
      requiredConcepts: sec.keyConcepts.slice(0, 5),
      modelAnswer: sec.sentences.slice(0, 3).join(' '),
    };

    if (stage1Exercises.length > 0) {
      nodes.push({
        id: `node_${idx}_concepts`,
        unitIndex: idx + 1,
        title: sec.title,
        subtitle: concepts.join(' · '),
        stageLabel: lang === 'es' ? 'Fase 1 · Conceptos y Parejas' : 'Phase 1 · Concepts & Match',
        exercises: stage1Exercises,
      });
    }

    nodes.push({
      id: `node_${idx}_recall`,
      unitIndex: idx + 1,
      title: `${sec.title}`,
      subtitle:
        lang === 'es'
          ? `${stage2Exercises.length} huecos + 1 desarrollo con rúbrica`
          : `${stage2Exercises.length} Cloze + 1 Rubric Essay`,
      stageLabel: lang === 'es' ? 'Fase 2 y 3 · Huecos y Desarrollo' : 'Phase 2 & 3 · Cloze & Essay',
      exercises: [...stage2Exercises, essay],
    });
  });

  return nodes;
}

function buildTestNodes(
  sections: StudySection[],
  globalTerms: string[],
  lang: SupportedLang
): CourseNode[] {
  const nodes: CourseNode[] = [];

  sections.forEach((sec, idx) => {
    const exercises: ExerciseItem[] = [];

    // 1. Smart MCQs (definitions, numeric dates/stats, causal & cloze)
    sec.sentences.slice(0, 4).forEach((sent, sIdx) => {
      const mcq = buildSmartMcq(
        `test_mcq_${sec.id}_${sIdx}`,
        sec.id,
        sent,
        sec.keyConcepts,
        globalTerms,
        lang,
        sIdx
      );
      if (mcq) exercises.push(mcq);
    });

    // 2. Active Cloze typing/wordbank drill
    if (sec.sentences.length > 0) {
      const clozeTarget = sec.sentences[Math.min(1, sec.sentences.length - 1)];
      const cloze = createClozeFromSentence(
        `test_cloze_${sec.id}_0`,
        sec.id,
        clozeTarget,
        sec.keyConcepts,
        globalTerms
      );
      if (cloze) exercises.push(cloze);
    }

    // 3. Matching pairs drill
    const matchEx = buildMatchPairsForSection(sec, lang, 'test');
    if (matchEx) exercises.push(matchEx);

    // 4. Smart True / False drills (up to 2 per unit)
    sec.sentences.slice(0, 2).forEach((tfSentence, tIdx) => {
      const shouldMutate = (idx + tIdx) % 2 === 1;
      if (shouldMutate) {
        const res = mutateStatementToFalse(tfSentence, sec.keyConcepts, globalTerms);
        exercises.push({
          id: `test_tf_${sec.id}_${tIdx}`,
          kind: 'true-false',
          sectionId: sec.id,
          statement: res.statement,
          isTrue: !res.mutated,
          justification: tfSentence,
        } satisfies TrueFalseExercise);
      } else {
        exercises.push({
          id: `test_tf_${sec.id}_${tIdx}`,
          kind: 'true-false',
          sectionId: sec.id,
          statement: tfSentence,
          isTrue: true,
          justification: tfSentence,
        } satisfies TrueFalseExercise);
      }
    });

    nodes.push({
      id: `node_test_${idx}`,
      unitIndex: idx + 1,
      title: sec.title,
      subtitle:
        lang === 'es'
          ? `${exercises.length} pruebas (Test · Huecos · Parejas · V/F)`
          : `${exercises.length} drills (Quiz · Cloze · Match · T/F)`,
      stageLabel: lang === 'es' ? `Batería Test ${idx + 1}` : `Quiz Drill ${idx + 1}`,
      exercises,
    });
  });

  return nodes;
}

function buildDebateNodes(
  sections: StudySection[],
  globalTerms: string[],
  lang: SupportedLang
): CourseNode[] {
  const nodes: CourseNode[] = [];

  sections.forEach((sec, idx) => {
    const exercises: ExerciseItem[] = [];
    const s0 = sec.sentences[0] || sec.content;
    const s1 = sec.sentences[1] || s0;
    const s2 = sec.sentences[2] || s1;
    const mainTerm = sec.keyConcepts[0] || sec.title;
    const altTerm =
      globalTerms.find((t) => normalizeToken(t) !== normalizeToken(mainTerm)) ||
      (lang === 'es' ? 'factores externos' : 'external factors');

    const spotterPrompt =
      lang === 'es'
        ? `¿Qué argumento sobre "${mainTerm}" está sólidamente respaldado por el texto?`
        : `Which argument regarding "${mainTerm}" is solidly supported by the evidence in the text?`;

    const soundArg = s0;
    const overgeneralized =
      lang === 'es'
        ? `${mainTerm} determina absolutamente todos los resultados sin excepción alguna, independientemente de ${altTerm}.`
        : `${mainTerm} exclusively and unconditionally determines every outcome without exception, completely unrelated to ${altTerm}.`;
    const strawman =
      lang === 'es'
        ? `Según el documento, ${mainTerm} carece de relevancia práctica y debería descartarse frente a ${altTerm}.`
        : `The source demonstrates that ${mainTerm} has zero measurable impact and is entirely inferior to ${altTerm}.`;

    const spotterOptions = shuffleDeterministic(
      [
        {
          text: soundArg,
          isSound: true,
          reason:
            lang === 'es'
              ? 'Respaldado directamente por la evidencia y relación causal del texto.'
              : 'Directly grounded in explicit evidence and causal framing from the source text.',
        },
        {
          text: overgeneralized,
          isSound: false,
          reason:
            lang === 'es'
              ? 'Falacia de sobregeneralización absoluta ("sin excepción") no respaldada por el texto.'
              : 'Absolute overgeneralization fallacy ("exclusively / without exception") unsupported by the text.',
        },
        {
          text: strawman,
          isSound: false,
          reason:
            lang === 'es'
              ? 'Distorsión (hombre de paja) que invierte o minimiza la tesis original.'
              : 'Strawman distortion that inverts or dismisses the documented role of the concept.',
        },
      ],
      `spot_${sec.id}`
    );

    const spotter: DebateArgumentExercise = {
      id: `debate_spot_${sec.id}`,
      kind: 'debate-spotter',
      sectionId: sec.id,
      prompt: spotterPrompt,
      options: spotterOptions,
    };
    exercises.push(spotter);

    const sequence: DebateSequenceExercise = {
      id: `debate_seq_${sec.id}`,
      kind: 'debate-sequence',
      sectionId: sec.id,
      prompt:
        lang === 'es'
          ? 'Ordena el alegato en secuencia lógica: Tesis → Evidencia → Consecuencia'
          : 'Arrange the argument in logical progression: Thesis → Evidence → Consequence',
      orderedSteps: [
        { role: 'thesis', text: s0 },
        {
          role: 'evidence',
          text:
            s1 !== s0
              ? s1
              : lang === 'es'
              ? `Mecanismo clave: ${sec.keyConcepts.slice(0, 3).join(', ')} operan directamente en ${sec.title}.`
              : `Key mechanism: ${sec.keyConcepts.slice(0, 3).join(', ')} operate directly in ${sec.title}.`,
        },
        {
          role: 'consequence',
          text:
            s2 !== s1 && s2 !== s0
              ? s2
              : lang === 'es'
              ? `Por consiguiente, tener en cuenta ${mainTerm} resulta decisivo al analizar ${sec.title}.`
              : `Therefore, accounting for ${mainTerm} is essential when evaluating outcomes in ${sec.title}.`,
        },
      ],
    };
    exercises.push(sequence);

    const objection =
      lang === 'es'
        ? `Objeción: "${mainTerm} es un detalle secundario que no afecta la conclusión principal." ¿Cómo la rebates con el texto?`
        : `Objection: "${mainTerm} is merely incidental and does not alter the core conclusion." How do you rebut using the text?`;

    const rebuttalOptions = shuffleDeterministic(
      lang === 'es'
        ? [
            s0,
            `Ignorar ${mainTerm} por completo y desviar el debate hacia una anécdota personal.`,
            `Conceder que ${mainTerm} carece de evidencia y cambiar de tema hacia ${altTerm}.`,
          ]
        : [
            s0,
            `Ignore ${mainTerm} entirely and pivot to an unrelated personal anecdote.`,
            `Concede that ${mainTerm} has no evidence and change the topic to ${altTerm}.`,
          ],
      `reb_${sec.id}`
    );

    const rebuttal: DebateRebuttalExercise = {
      id: `debate_reb_${sec.id}`,
      kind: 'debate-rebuttal',
      sectionId: sec.id,
      objection,
      requiredKeywords: sec.keyConcepts.slice(0, 4),
      modelRebuttal: `${s0} ${s1 !== s0 ? s1 : ''}`.trim(),
      options: rebuttalOptions,
      correctIndex: rebuttalOptions.indexOf(s0),
    };
    exercises.push(rebuttal);

    nodes.push({
      id: `node_debate_${idx}`,
      unitIndex: idx + 1,
      title: sec.title,
      subtitle:
        lang === 'es'
          ? 'Detectar falacias · Orden lógico · Réplica rápida'
          : 'Argument Audit · Logic Order · Rebuttal',
      stageLabel: lang === 'es' ? `Etapa Debate ${idx + 1}` : `Debate Stage ${idx + 1}`,
      exercises,
    });
  });

  return nodes;
}

function buildVerbatimNodes(rawText: string, title: string, lang: SupportedLang): CourseNode[] {
  const cleaned = cleanRawText(rawText);
  const rawParagraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 8);

  const chunks: string[] = [];
  for (const para of rawParagraphs) {
    const words = para.split(/\s+/);
    if (words.length <= 52) {
      chunks.push(para);
    } else {
      const sentences = splitSentences(para);
      let buf = '';
      for (const s of sentences) {
        if (countWords(buf + ' ' + s) > 48 && buf) {
          chunks.push(buf.trim());
          buf = s;
        } else {
          buf = (buf + ' ' + s).trim();
        }
      }
      if (buf) chunks.push(buf.trim());
    }
  }

  const finalChunks = chunks.slice(0, 12);
  const nodes: CourseNode[] = [];

  finalChunks.forEach((chunkText, idx) => {
    const words = countWords(chunkText);
    const anchors = extractKeyTerms(chunkText, lang, 5);
    const rawPhrases = chunkText
      .split(/(?<=[,;:.!?—])\s+/u)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    let phrases = rawPhrases;
    if (phrases.length < 3) {
      const tokens = chunkText.split(/\s+/);
      const step = Math.max(2, Math.ceil(tokens.length / 4));
      phrases = [];
      for (let i = 0; i < tokens.length; i += step) {
        phrases.push(tokens.slice(i, i + step).join(' '));
      }
    }

    const exercise: VerbatimChunkExercise = {
      id: `verb_chunk_${idx}`,
      kind: 'verbatim-chunk',
      sectionId: `stanza_${idx + 1}`,
      chunkIndex: idx + 1,
      text: chunkText,
      anchorWords: anchors,
      phrases,
      wordCount: words,
      estimatedSeconds: Math.max(5, Math.round((words / 130) * 60)),
    };

    nodes.push({
      id: `node_verbatim_${idx}`,
      unitIndex: idx + 1,
      title: `${title} — ${lang === 'es' ? 'Bloque' : 'Block'} ${idx + 1}`,
      subtitle:
        lang === 'es'
          ? `${words} palabras · ~${exercise.estimatedSeconds}s a 130 ppm`
          : `${words} words · ~${exercise.estimatedSeconds}s at 130 wpm`,
      stageLabel:
        lang === 'es'
          ? `Estrofa ${idx + 1} · 4 Pasos`
          : `Stanza ${idx + 1} · 4-Step Recall`,
      exercises: [exercise],
    });
  });

  return nodes;
}

export function synthesizeTopicOutlineText(topic: string, outline: string): string {
  const cleanTopic = topic.trim() || 'Active Learning Principles';
  const cleanOutline = outline.trim();
  if (cleanOutline && countWords(cleanOutline) >= 40) {
    return cleanOutline;
  }

  const bulletPoints = cleanOutline
    ? cleanOutline
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    : ['Core Definition & Scope', 'Underlying Mechanism', 'Practical Application', 'Common Misconceptions'];

  const paragraphs = bulletPoints.map((pt, i) => {
    return `## ${i + 1}. ${pt}\n${pt} is a foundational pillar within ${cleanTopic}. Mastering ${pt} requires identifying how its core variables interact and why systematic practice strengthens long-term retention. In applied contexts of ${cleanTopic}, ${pt} directly shapes decision quality, diagnostic accuracy, and conceptual transfer across new problems.`;
  });

  return `# ${cleanTopic}\n\n${paragraphs.join('\n\n')}`;
}

export function buildStudyCourse(params: {
  title: string;
  rawText: string;
  goal: StudyGoal;
  language: SupportedLang;
  stats?: Partial<DocumentStats>;
}): StudyCourse {
  const cleanedText = cleanRawText(params.rawText);
  const words = countWords(cleanedText);
  const globalTerms = extractKeyTerms(cleanedText, params.language, 24);
  const headings = detectHeadingsFromText(cleanedText);
  const sections = segmentIntoSections(cleanedText, params.title, params.language, 5);

  let nodes: CourseNode[] = [];
  if (params.goal === 'exam') {
    nodes = buildExamNodes(sections, globalTerms, params.language);
  } else if (params.goal === 'test') {
    nodes = buildTestNodes(sections, globalTerms, params.language);
  } else if (params.goal === 'debate') {
    nodes = buildDebateNodes(sections, globalTerms, params.language);
  } else {
    nodes = buildVerbatimNodes(cleanedText, params.title, params.language);
  }

  const stats: DocumentStats = {
    pages: params.stats?.pages ?? Math.max(1, Math.ceil(words / 320)),
    words,
    concepts: globalTerms.length,
    estimatedMinutes: Math.max(3, Math.ceil(words / 110)),
    headingsDetected: headings.length || sections.length,
    sourceType: params.stats?.sourceType ?? 'text',
    fileName: params.stats?.fileName,
  };

  return {
    id: `course_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: params.title.trim() || 'Untitled Study Course',
    goal: params.goal,
    language: params.language,
    createdAt: Date.now(),
    rawText: cleanedText,
    stats,
    keyTerms: globalTerms,
    sections,
    nodes,
    completedNodeIds: [],
    nodeBestScores: {},
  };
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * Accent-insensitive and minor-typo-tolerant verification for Cloze drills.
 */
export function checkClozeAnswer(userInput: string, expectedAnswer: string): boolean {
  const normUser = normalizeToken(userInput.trim());
  const normExp = normalizeToken(expectedAnswer.trim());
  if (!normUser || !normExp) return false;
  if (normUser === normExp) return true;
  if (normExp.length >= 6 && levenshteinDistance(normUser, normExp) <= 1) return true;
  return false;
}

export interface EssayEvaluationResult {
  coveragePercent: number;
  coveredConcepts: string[];
  missedConcepts: string[];
  wordCount: number;
}

export function evaluateEssayResponse(
  userText: string,
  requiredConcepts: string[]
): EssayEvaluationResult {
  const userTokens = extractTokens(userText).map(normalizeToken);
  const wordCount = userTokens.length;
  const coveredConcepts: string[] = [];
  const missedConcepts: string[] = [];

  for (const concept of requiredConcepts) {
    const normConcept = normalizeToken(concept);
    const stem = normConcept.slice(0, Math.max(4, Math.floor(normConcept.length * 0.75)));
    const matched = userTokens.some(
      (tok) =>
        tok === normConcept ||
        (stem.length >= 4 && tok.startsWith(stem)) ||
        (normConcept.length >= 5 && levenshteinDistance(tok, normConcept) <= 1)
    );
    if (matched) {
      coveredConcepts.push(concept);
    } else {
      missedConcepts.push(concept);
    }
  }

  const coveragePercent =
    requiredConcepts.length > 0
      ? Math.round((coveredConcepts.length / requiredConcepts.length) * 100)
      : wordCount >= 12
      ? 100
      : 40;

  return {
    coveragePercent,
    coveredConcepts,
    missedConcepts,
    wordCount,
  };
}

export interface WordDiffToken {
  word: string;
  expected?: string;
  status: 'exact' | 'near' | 'missing' | 'extra';
}

export interface VerbatimDiffResult {
  tokens: WordDiffToken[];
  accuracyPercent: number;
  exactCount: number;
  nearCount: number;
  missingCount: number;
}

export function computeWordDiff(targetText: string, userInput: string): VerbatimDiffResult {
  const targetWords = targetText.trim().split(/\s+/).filter(Boolean);
  const userWords = userInput.trim().split(/\s+/).filter(Boolean);

  if (userWords.length === 0) {
    return {
      tokens: targetWords.map((w) => ({ word: w, status: 'missing' })),
      accuracyPercent: 0,
      exactCount: 0,
      nearCount: 0,
      missingCount: targetWords.length,
    };
  }

  const m = targetWords.length;
  const n = userWords.length;
  const normT = targetWords.map(normalizeToken);
  const normU = userWords.map(normalizeToken);

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (normT[i - 1] === normU[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const aligned: WordDiffToken[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && normT[i - 1] === normU[j - 1]) {
      aligned.push({ word: targetWords[i - 1], status: 'exact' });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i - 1][j] === dp[i][j - 1]) {
      const dist = levenshteinDistance(normT[i - 1], normU[j - 1]);
      const maxLen = Math.max(normT[i - 1].length, normU[j - 1].length, 1);
      if (dist <= 2 || 1 - dist / maxLen >= 0.68) {
        aligned.push({ word: userWords[j - 1], expected: targetWords[i - 1], status: 'near' });
      } else {
        aligned.push({ word: targetWords[i - 1], status: 'missing' });
      }
      i--;
      j--;
    } else if (i > 0 && (j === 0 || dp[i - 1][j] >= dp[i][j - 1])) {
      aligned.push({ word: targetWords[i - 1], status: 'missing' });
      i--;
    } else {
      aligned.push({ word: userWords[j - 1], status: 'extra' });
      j--;
    }
  }

  aligned.reverse();
  const exactCount = aligned.filter((t) => t.status === 'exact').length;
  const nearCount = aligned.filter((t) => t.status === 'near').length;
  const missingCount = aligned.filter((t) => t.status === 'missing').length;
  const weightedHits = exactCount + nearCount * 0.6;
  const accuracyPercent = Math.min(100, Math.round((weightedHits / Math.max(1, targetWords.length)) * 100));

  return {
    tokens: aligned,
    accuracyPercent,
    exactCount,
    nearCount,
    missingCount,
  };
}
