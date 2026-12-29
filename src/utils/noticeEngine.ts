import { DecodedNotice, ExtractedDate, NoticeCategory } from '../types';
import { toLocalDateKey } from './dateUtils';

const CATEGORY_PATTERNS: Array<[NoticeCategory, RegExp]> = [
  [
    'Examinations',
    /\b(exam|exams|examination|hall ticket|admit card|timetable|time table|internal|semester|viva|practical|revaluation|marks card|answer script)\b/i,
  ],
  [
    'Fees',
    /\b(fee|fees|payment|challan|fine|late fine|scholarship|refund|dues|tuition|receipt|remit|paid)\b/i,
  ],
  [
    'Events',
    /\b(event|fest|seminar|workshop|competition|sports|cultural|webinar|symposium|hackathon|inauguration|celebration|conference)\b/i,
  ],
  [
    'Admissions',
    /\b(admission|admissions|enrol|enroll|counselling|counseling|seat|eligibility|eligible|allotment|registration open|merit list)\b/i,
  ],
  [
    'Academics',
    /\b(class|classes|lecture|syllabus|assignment|project|attendance|holiday|vacation|commencement|reopen|submission|journal|record)\b/i,
  ],
];

const ACTION_REGEX =
  /\b(must|should|submit|pay|bring|carry|apply|register|collect|attend|report|ensure|complete|deposit|contact|fill|download|upload|present|reach|verify)\b/i;

const DOC_REGEX =
  /\b(documents?|certificates?|id card|identity card|hall ticket|admit card|challan|receipt|marksheet|marks card|photograph|photos?|passbook|aadhaar|aadhar|bonafide|application form|copy|copies|xerox)\b/i;

const AMOUNT_REGEX =
  /(?:Rs\.?|INR|₹)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/gi;

const MONTHS: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

/** Split notice text into clean, readable sentences while preserving decimal numbers like Rs. 1200 */
export function splitSentences(text: string): string[] {
  const normalized = text
    .replace(/\r\n/g, '\n')
    .replace(/\b(Rs|Mr|Mrs|Ms|Dr|Prof|No|St|Sr|Jr)\./gi, '$1__DOT__')
    .replace(/\n+/g, '. ');

  const rawParts = normalized
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/__DOT__/g, '.').replace(/\s+/g, ' ').trim())
    .map((s) => s.replace(/\.+$/, '.'))
    .filter((s) => s.length > 3);

  return rawParts;
}

function buildValidLocalDate(year: number, monthIndex: number, day: number): Date | null {
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null;
  const dt = new Date(year, monthIndex, day, 12, 0, 0, 0);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== monthIndex ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return dt;
}

function resolveMissingYear(monthIndex: number, day: number): number {
  const now = new Date();
  const currentYear = now.getFullYear();
  const candidate = buildValidLocalDate(currentYear, monthIndex, day);
  if (!candidate) return currentYear;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  // If more than 60 days in the past, assume next year
  if (candidate.getTime() < todayStart.getTime() - 60 * 86400000) {
    return currentYear + 1;
  }
  return currentYear;
}

/**
 * Algorithm 2: Extract dates from a sentence using three patterns:
 * 1) Day followed by month name (e.g., "10 December 2026" or "5th Jan")
 * 2) Month name followed by day (e.g., "December 10, 2026")
 * 3) Numeric day-month-year (e.g., "10/12/2026" or "10-12-2026")
 */
export function extractDatesFromSentence(sentence: string): Array<{ date: string; raw: string }> {
  const results: Array<{ date: string; raw: string }> = [];
  const seenKeys = new Set<string>();

  const pushIfValid = (year: number, monthIndex: number, day: number, raw: string) => {
    const dt = buildValidLocalDate(year, monthIndex, day);
    if (!dt) return;
    const key = toLocalDateKey(dt);
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      results.push({ date: key, raw: raw.trim() });
    }
  };

  // Pattern 1: Day followed by Month name [optional year]
  const dayMonthRe =
    /\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)(?:[.,]?\s*(\d{4}))?\b/gi;
  for (const match of sentence.matchAll(dayMonthRe)) {
    const day = Number(match[1]);
    const monthIndex = MONTHS[match[2].toLowerCase()];
    const year = match[3] ? Number(match[3]) : resolveMissingYear(monthIndex, day);
    pushIfValid(year, monthIndex, day, match[0]);
  }

  // Pattern 2: Month name followed by Day [optional year]
  const monthDayRe =
    /\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?\b/gi;
  for (const match of sentence.matchAll(monthDayRe)) {
    const monthIndex = MONTHS[match[1].toLowerCase()];
    const day = Number(match[2]);
    const year = match[3] ? Number(match[3]) : resolveMissingYear(monthIndex, day);
    pushIfValid(year, monthIndex, day, match[0]);
  }

  // Pattern 3: Numeric DD/MM/YYYY or DD-MM-YYYY (day-month-year order per Section 4.1)
  const numericRe = /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/g;
  for (const match of sentence.matchAll(numericRe)) {
    const day = Number(match[1]);
    const month = Number(match[2]);
    let year = Number(match[3]);
    if (year < 100) year += 2000;
    pushIfValid(year, month - 1, day, match[0]);
  }

  return results;
}

export function extractAmounts(text: string): string[] {
  const seen = new Set<string>();
  const amounts: string[] = [];
  for (const match of text.matchAll(AMOUNT_REGEX)) {
    const cleaned = match[1].replace(/\.00$/, '');
    const formatted = `Rs. ${cleaned}`;
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      amounts.push(formatted);
    }
  }
  return amounts;
}

export function detectCategory(text: string): NoticeCategory {
  let bestCategory: NoticeCategory = 'General';
  let bestScore = 0;

  for (const [category, pattern] of CATEGORY_PATTERNS) {
    const globalPattern = new RegExp(pattern.source, 'gi');
    const matches = text.match(globalPattern);
    const score = matches ? matches.length : 0;
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  return bestCategory;
}

/**
 * Algorithm 1: Decode a notice text into structured category, summary, key points,
 * extracted dates (local YYYY-MM-DD), amounts, actions, and required documents.
 */
export function decodeNoticeText(
  rawText: string,
  sourceType: DecodedNotice['sourceType'] = 'typed'
): DecodedNotice {
  const trimmed = rawText.trim();
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const firstLine = (lines[0] || 'Untitled Notice').replace(/\s+/g, ' ');
  const title = firstLine.length > 90 ? `${firstLine.slice(0, 87)}...` : firstLine;

  const sentences = splitSentences(trimmed);
  const category = detectCategory(trimmed);
  const amounts = extractAmounts(trimmed);

  // Dates sorted chronologically
  const dates: ExtractedDate[] = [];
  const seenDateSentence = new Set<string>();
  for (const s of sentences) {
    const found = extractDatesFromSentence(s);
    for (const f of found) {
      const sig = `${f.date}|${s.slice(0, 40)}`;
      if (!seenDateSentence.has(sig)) {
        seenDateSentence.add(sig);
        dates.push({
          date: f.date,
          raw: f.raw,
          text: s,
        });
      }
    }
  }
  dates.sort((a, b) => a.date.localeCompare(b.date));

  // Action sentences
  const actions = Array.from(
    new Set(sentences.filter((s) => ACTION_REGEX.test(s)))
  );

  // Required document sentences
  const docs = Array.from(
    new Set(sentences.filter((s) => DOC_REGEX.test(s)))
  );

  // Key points: prioritize sentences with dates, amounts, actions, or documents
  const scored = sentences
    .filter((s) => s.length >= 12 && s !== firstLine && `${s}.` !== firstLine)
    .map((s) => {
      let score = 0;
      if (extractDatesFromSentence(s).length > 0) score += 3;
      if (/(?:Rs\.?|INR|₹)\s*[0-9]/i.test(s)) score += 3;
      if (ACTION_REGEX.test(s)) score += 2;
      if (DOC_REGEX.test(s)) score += 2;
      return { s, score };
    });

  const importantSentences = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.s);

  const keyPoints =
    importantSentences.length > 0
      ? Array.from(new Set(importantSentences)).slice(0, 6)
      : sentences.slice(0, 4);

  const summary =
    sentences.slice(0, 2).join(' ').trim() ||
    trimmed.slice(0, 220).trim();

  return {
    id: `notice-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    category,
    summary,
    noticeText: trimmed,
    keyPoints,
    dates,
    amounts,
    actions,
    docs,
    isImportant: false,
    createdAt: new Date().toISOString(),
    sourceType,
  };
}
