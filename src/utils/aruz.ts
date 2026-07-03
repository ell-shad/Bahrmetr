import { qelibs, Qelib } from '../data/qelibs';
import { bahrsGroup1 } from '../data/bahrs_group1';
import { bahrsGroup2 } from '../data/bahrs_group2';

// Combine bahrs
const allBahrs = [...bahrsGroup1, ...bahrsGroup2];

export const VOWELS = new Set([
  'a', 'e', 'ə', 'ı', 'i', 'o', 'ö', 'u', 'ü',
  'A', 'E', 'Ə', 'I', 'İ', 'O', 'Ö', 'U', 'Ü',
  'â', 'ê', 'î', 'ô', 'û', 'Â', 'Ê', 'Î', 'Ô', 'Û'
]);

export const LONG_VOWELS = new Set([
  'â', 'î', 'û', 'Â', 'Î', 'Û'
]);

export function isVowel(char: string): boolean {
  return VOWELS.has(char);
}

/**
 * Splits a Turkish or Azerbaijani word into syllables.
 */
export function getWordSyllables(word: string): string[] {
  const cleanWord = word.replace(/[^a-zA-ZəəııööüüşşçğğıİIâîûÂÎÛ']/g, '');
  if (!cleanWord) return [];

  const syllables: string[] = [];
  const chars = Array.from(cleanWord);

  // Find all vowel indices in the word
  const vowelIndices: number[] = [];
  for (let i = 0; i < chars.length; i++) {
    if (isVowel(chars[i])) {
      vowelIndices.push(i);
    }
  }

  if (vowelIndices.length === 0) {
    return [cleanWord];
  }

  let lastCut = 0;
  for (let i = 0; i < vowelIndices.length; i++) {
    const currentVowelIdx = vowelIndices[i];
    const nextVowelIdx = vowelIndices[i + 1];

    if (nextVowelIdx === undefined) {
      syllables.push(cleanWord.substring(lastCut));
      break;
    }

    const consonantCount = nextVowelIdx - currentVowelIdx - 1;
    let cutIdx = nextVowelIdx;

    if (consonantCount === 0) {
      cutIdx = currentVowelIdx + 1;
    } else if (consonantCount === 1) {
      cutIdx = currentVowelIdx + 1;
    } else if (consonantCount === 2) {
      cutIdx = currentVowelIdx + 2;
    } else if (consonantCount === 3) {
      cutIdx = currentVowelIdx + 3;
    } else {
      cutIdx = currentVowelIdx + consonantCount - 1;
    }

    syllables.push(cleanWord.substring(lastCut, cutIdx));
    lastCut = cutIdx;
  }

  return syllables;
}

/**
 * Classifies a syllable as Open ('1') or Closed ('0').
 */
export function classifySyllable(syllable: string): string {
  const clean = syllable.replace(/[^a-zA-ZəəııööüüşşçğğıİIâîûÂÎÛ']/g, '');
  if (!clean) return "";

  const CONSONANTS = "bcçdfgğhjklmnprsştvyzBCÇDFGĞHJKLMNPRSŞTVYZ'";
  const isConsonant = (char: string) => CONSONANTS.includes(char);

  const lastChar = clean[clean.length - 1];
  const endsInConsonant = isConsonant(lastChar);

  if (endsInConsonant) {
    return "0"; // Closed
  } else {
    // Ends in a vowel
    if (LONG_VOWELS.has(lastChar)) {
      return "0"; // Long vowels are closed in classical aruz
    }
    return "1"; // Open/Short
  }
}

/**
 * Generates the letter-by-letter CV pattern of a line (0 = Consonant, 1 = Vowel)
 */
export function getLineCVPattern(line: string): { pattern: string; syllableCount: number } {
  const cleanLine = line.replace(/[^a-zA-ZəəııööüüşşçğğıİIâîûÂÎÛ']/g, '');
  let pattern = "";
  let syllableCount = 0;

  for (const char of cleanLine) {
    if (isVowel(char)) {
      pattern += "1";
      syllableCount++;
    } else {
      pattern += "0";
    }
  }

  return { pattern, syllableCount };
}

export interface AnalysisResult {
  lineText: string;
  syllableCount: number;
  syllablePattern: string;
  syllables: { text: string; pattern: string }[];
  exactMatch: {
    behr: string;
    qalib: string;
    trqalib: string;
  } | null;
  topQelibMatches: {
    qelib: Qelib;
    score: number;
    alignedTemplate: string;
    alignedUser: string;
  }[];
}

/**
 * Analyzes a line of poetry.
 */
export function analyzePoemLine(line: string): AnalysisResult | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // 1. Exact Line Match (using letter CV pattern against bahrsGroup1 & bahrsGroup2)
  const { pattern: cvPattern, syllableCount: cvVowelCount } = getLineCVPattern(trimmed);
  
  let exactMatch: AnalysisResult['exactMatch'] = null;
  const matchBahr = allBahrs.find(b => b.HECA === cvVowelCount && b.KOD === cvPattern);
  if (matchBahr) {
    exactMatch = {
      behr: matchBahr.BEHR,
      qalib: matchBahr.QALIB,
      trqalib: matchBahr.trqalib
    };
  }

  // 2. Aruz Syllable Breakdown
  const words = trimmed.split(/\s+/);
  const syllablesList: { text: string; pattern: string }[] = [];
  let syllablePattern = "";

  for (const word of words) {
    const wordSyllables = getWordSyllables(word);
    for (const syl of wordSyllables) {
      const patternVal = classifySyllable(syl);
      syllablesList.push({
        text: syl,
        pattern: patternVal
      });
      syllablePattern += patternVal;
    }
  }

  const syllableCount = syllablePattern.length;

  // 3. Match against Qelibs templates using similarity scoring
  const topQelibMatches: AnalysisResult['topQelibMatches'] = [];

  for (const q of qelibs) {
    const templatePattern = q.digqel;
    
    // Compare character by character up to the shorter of the two patterns
    const len = Math.min(templatePattern.length, syllablePattern.length);
    let matches = 0;
    
    for (let i = 0; i < len; i++) {
      if (templatePattern[i] === syllablePattern[i]) {
        matches++;
      }
    }

    // Similarity score: percentage of matching positions, with penalty for length differences
    const maxLength = Math.max(templatePattern.length, syllablePattern.length);
    const score = maxLength > 0 ? (matches / maxLength) * 100 : 0;

    topQelibMatches.push({
      qelib: q,
      score: Math.round(score),
      alignedTemplate: templatePattern,
      alignedUser: syllablePattern
    });
  }

  // Sort by score descending
  topQelibMatches.sort((a, b) => b.score - a.score);

  return {
    lineText: trimmed,
    syllableCount,
    syllablePattern,
    syllables: syllablesList,
    exactMatch,
    topQelibMatches: topQelibMatches.slice(0, 5) // top 5 matches
  };
}
