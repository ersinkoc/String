import { getGraphemes, getCodePoints } from '../utils/unicode';
import { boyerMooreSearch } from '../utils/algorithms';

export function contains(str: string, search: string, caseSensitive: boolean = true): boolean {
  // BUG #52 FIX: Validate inputs are strings
  if (typeof str !== 'string' || typeof search !== 'string') {
    return false;
  }

  if (!caseSensitive) {
    return str.toLowerCase().includes(search.toLowerCase());
  }
  return str.includes(search);
}

export function count(str: string, search: string): number {
  // BUG #57 FIX: Validate str parameter
  if (typeof str !== 'string' || typeof search !== 'string') {
    return 0;
  }

  if (!search) return 0;

  let count = 0;
  let position = 0;

  while ((position = str.indexOf(search, position)) !== -1) {
    count++;
    position += search.length;
  }

  return count;
}

export function indexOfAll(str: string, search: string): number[] {
  if (!search) return [];

  return boyerMooreSearch(str, search);
}

/** The part of Intl.Segmenter (ES2022 lib types are not assumed) that words() uses. */
type WordSegmenterConstructor = new (
  locale: string,
  options: { granularity: 'word' }
) => {
  segment(input: string): Iterable<{ segment: string; isWordLike?: boolean }>;
};

export function words(str: string, locale?: string): string[] {
  // BUG #60 FIX: Validate input is a string
  if (!str || typeof str !== 'string') return [];

  if (locale && typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const segmenter = new (Intl as unknown as { Segmenter: WordSegmenterConstructor }).Segmenter(
        locale,
        { granularity: 'word' }
      );
      return Array.from(segmenter.segment(str))
        .filter((segment) => segment.isWordLike)
        .map((segment) => segment.segment);
    } catch {
      // Fall back to default implementation if locale is invalid
    }
  }

  // Use a more inclusive regex that handles Unicode characters
  return str.match(/[\p{L}\p{N}]+/gu) || [];
}

export function chars(str: string): string[] {
  return getGraphemes(str);
}

export function codePoints(str: string): number[] {
  return getCodePoints(str);
}

export function graphemes(str: string): string[] {
  return getGraphemes(str);
}
