import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { DocumentStats } from '../types/study';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractedDocument {
  title: string;
  cleanedText: string;
  stats: DocumentStats;
  detectedHeadings: string[];
}

interface TextItemLike {
  str: string;
  transform: number[];
  hasEOL?: boolean;
}

export function cleanRawText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/-\n(?=[a-záéíóúñüàèìòùâêîôûäëïöü])/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function detectHeadingsFromText(text: string): string[] {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const headings: string[] = [];
  for (const line of lines) {
    if (line.length < 4 || line.length > 90) continue;
    if (/[.!?]$/.test(line) && !/^(chapter|unit|part|section|art[íi]culo|cap[íi]tulo|tema|m[óo]dulo|chapitre|kapitel)\b/i.test(line)) {
      continue;
    }
    const isMarkdownHeading = /^#{1,4}\s+/.test(line);
    const isNumberedHeading = /^(\d+(\.\d+)*|[IVX]+)[.)\-:]\s+[A-ZÁÉÍÓÚÑ\p{L}]/u.test(line);
    const isUpperHeading = line.length <= 60 && line === line.toUpperCase() && /\p{L}/u.test(line);
    const isKeywordHeading = /^(chapter|unit|part|section|module|lesson|cap[íi]tulo|tema|unidad|lecci[óo]n|art[íi]culo|secci[óo]n|chapitre|partie|kapitel|abschnitt|parte|cap[íi]tulo)\s+\w+/i.test(line);

    if (isMarkdownHeading || isNumberedHeading || isUpperHeading || isKeywordHeading) {
      const cleaned = line.replace(/^#{1,4}\s+/, '').trim();
      if (!headings.includes(cleaned)) {
        headings.push(cleaned);
      }
    }
  }
  return headings.slice(0, 24);
}

export function countWords(text: string): number {
  const matches = text.match(/[\p{L}\p{N}]+/gu);
  return matches ? matches.length : 0;
}

export async function extractDocumentFromFile(file: File): Promise<ExtractedDocument> {
  const lower = file.name.toLowerCase();
  const baseTitle = file.name.replace(/\.(pdf|txt|md|markdown)$/i, '').replace(/[_-]+/g, ' ').trim();

  if (lower.endsWith('.txt') || lower.endsWith('.md') || lower.endsWith('.markdown')) {
    const raw = await file.text();
    const cleanedText = cleanRawText(raw);
    const words = countWords(cleanedText);
    const detectedHeadings = detectHeadingsFromText(cleanedText);
    const pages = Math.max(1, Math.ceil(words / 320));
    return {
      title: baseTitle || 'Study Notes',
      cleanedText,
      detectedHeadings,
      stats: {
        pages,
        words,
        concepts: Math.min(28, Math.max(4, Math.round(words / 85))),
        estimatedMinutes: Math.max(3, Math.ceil(words / 110)),
        headingsDetected: detectedHeadings.length,
        sourceType: 'text',
        fileName: file.name,
      },
    };
  }

  if (!lower.endsWith('.pdf')) {
    throw new Error('Unsupported file format. Please upload a .pdf, .txt, or .md file.');
  }

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const textContent = await page.getTextContent();
    const items = textContent.items as TextItemLike[];

    let lastY: number | null = null;
    let currentLine = '';
    const lines: string[] = [];

    for (const item of items) {
      if (!item.str) continue;
      const y = item.transform ? Math.round(item.transform[5]) : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = item.str;
      } else {
        currentLine += (currentLine && !currentLine.endsWith(' ') && !item.str.startsWith(' ') ? ' ' : '') + item.str;
      }
      lastY = y;
      if (item.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = '';
      }
    }
    if (currentLine.trim()) lines.push(currentLine.trim());

    // Strip standalone page number footers like "12" or "Page 12"
    const filteredLines = lines.filter((line) => !/^(page\s*)?\d{1,4}$/i.test(line));
    pageTexts.push(filteredLines.join('\n'));
  }

  const cleanedText = cleanRawText(pageTexts.join('\n\n'));
  if (!cleanedText || countWords(cleanedText) < 15) {
    throw new Error('No selectable text could be extracted from this PDF. If it is a scanned image PDF, paste the text directly.');
  }

  const words = countWords(cleanedText);
  const detectedHeadings = detectHeadingsFromText(cleanedText);

  return {
    title: baseTitle || 'PDF Study Course',
    cleanedText,
    detectedHeadings,
    stats: {
      pages: pdf.numPages,
      words,
      concepts: Math.min(32, Math.max(5, Math.round(words / 85))),
      estimatedMinutes: Math.max(4, Math.ceil(words / 110)),
      headingsDetected: detectedHeadings.length,
      sourceType: 'pdf',
      fileName: file.name,
    },
  };
}
