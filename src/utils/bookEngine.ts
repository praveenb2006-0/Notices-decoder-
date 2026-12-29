import { BookAnalysis } from '../types';
import { splitSentences } from './noticeEngine';

const DEFINITION_RE =
  /^([A-Z][A-Za-z0-9\s\-]{2,42})\s+(?:is|are|refers to|means|can be defined as)\s+(.+)$/;

const IMPORTANT_RE =
  /\b(important|key|primary|main|advantage|disadvantage|feature|principle|objective|algorithm|type|types|difference|consists of|used to|essential|formula|theorem|law|protocol|step|phase)\b/i;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'can', 'will', 'may', 'such', 'into',
  'also', 'more', 'most', 'very', 'than', 'when', 'where', 'which', 'their',
  'there', 'these', 'those', 'between', 'through', 'because', 'while', 'about',
  'other', 'after', 'before', 'each', 'many', 'some', 'used', 'using', 'called',
]);

/**
 * Rule-based study text analyzer that creates likely exam questions,
 * key revision points, and term highlights without external AI APIs.
 */
export function analyzeStudyBook(text: string): BookAnalysis {
  const cleaned = text.trim();
  if (!cleaned) {
    return { questions: [], keyPoints: [], highlights: [], wordCount: 0 };
  }

  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;
  const sentences = splitSentences(cleaned).filter((s) => s.length >= 20);

  const questions: string[] = [];
  const keyPoints: string[] = [];
  const highlights: string[] = [];
  const seenQ = new Set<string>();
  const seenH = new Set<string>();

  for (const s of sentences) {
    const defMatch = s.match(DEFINITION_RE);
    if (defMatch) {
      const term = defMatch[1].trim();
      const q = `Define ${term} and explain its purpose.`;
      if (!seenQ.has(q.toLowerCase())) {
        seenQ.add(q.toLowerCase());
        questions.push(q);
      }
      if (!seenH.has(term.toLowerCase())) {
        seenH.add(term.toLowerCase());
        highlights.push(`${term}: ${defMatch[2].replace(/\.$/, '')}`);
      }
      keyPoints.push(s);
      continue;
    }

    if (IMPORTANT_RE.test(s)) {
      keyPoints.push(s);
      if (/\badvantage|benefit\b/i.test(s)) {
        const q = `What are the main advantages discussed in: "${shorten(s, 72)}"?`;
        if (!seenQ.has(q.toLowerCase())) {
          seenQ.add(q.toLowerCase());
          questions.push(q);
        }
      } else if (/\bdisadvantage|limitation\b/i.test(s)) {
        const q = `State the limitations mentioned in relation to: "${shorten(s, 72)}".`;
        if (!seenQ.has(q.toLowerCase())) {
          seenQ.add(q.toLowerCase());
          questions.push(q);
        }
      } else if (/\bdifference|differentiate|compare|versus|vs\.\b/i.test(s)) {
        const q = `Differentiate the concepts explained in: "${shorten(s, 70)}".`;
        if (!seenQ.has(q.toLowerCase())) {
          seenQ.add(q.toLowerCase());
          questions.push(q);
        }
      } else if (/\btypes|categories|kinds|classification\b/i.test(s)) {
        const q = `List and explain the types mentioned in: "${shorten(s, 72)}".`;
        if (!seenQ.has(q.toLowerCase())) {
          seenQ.add(q.toLowerCase());
          questions.push(q);
        }
      } else if (/\balgorithm|step|process|phase\b/i.test(s)) {
        const q = `Outline the steps or process described in: "${shorten(s, 72)}".`;
        if (!seenQ.has(q.toLowerCase())) {
          seenQ.add(q.toLowerCase());
          questions.push(q);
        }
      }
    }
  }

  // Fallback questions using frequent meaningful keywords
  if (questions.length < 4) {
    const freq = new Map<string, number>();
    for (const word of cleaned.match(/\b[A-Za-z]{5,}\b/g) ?? []) {
      const lower = word.toLowerCase();
      if (!STOP_WORDS.has(lower)) {
        freq.set(lower, (freq.get(lower) ?? 0) + 1);
      }
    }
    const topTerms = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));

    for (const term of topTerms) {
      if (questions.length >= 8) break;
      const q = `Write a short note on ${term} with suitable examples.`;
      if (!seenQ.has(q.toLowerCase())) {
        seenQ.add(q.toLowerCase());
        questions.push(q);
      }
    }
  }

  // Ensure highlights list isn't empty
  if (highlights.length === 0) {
    for (const s of keyPoints.slice(0, 4)) {
      highlights.push(s);
    }
  }

  const finalKeyPoints =
    keyPoints.length > 0 ? Array.from(new Set(keyPoints)).slice(0, 8) : sentences.slice(0, 5);

  return {
    questions: questions.slice(0, 10),
    keyPoints: finalKeyPoints,
    highlights: Array.from(new Set(highlights)).slice(0, 8),
    wordCount,
  };
}

function shorten(text: string, maxLen: number): string {
  const clean = text.replace(/\.$/, '').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trim()}...`;
}
