/**
 * Splits a string into words for case conversion.
 *
 * - Any run of characters that are not letters, digits or combining marks is a separator,
 *   so non-ASCII letters (é, ß, ı, Cyrillic, CJK, ...) are kept instead of being dropped.
 * - A lowercase letter or digit followed by an uppercase letter starts a new word
 *   (`helloWorld` → `hello`, `World`; `version2Update` → `version2`, `Update`).
 * - An acronym followed by a capitalised word is split before the last capital
 *   (`XMLHttpRequest` → `XML`, `Http`, `Request`).
 */
function splitWords(str: string): string[] {
  return str
    .replace(/([\p{Ll}\p{N}]\p{M}*)(\p{Lu})/gu, '$1 $2')
    .replace(/(\p{Lu}\p{M}*)(\p{Lu}\p{M}*\p{Ll})/gu, '$1 $2')
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter(Boolean);
}

function upperFirst(word: string): string {
  const first = word.codePointAt(0);
  if (first === undefined) return word;
  const head = String.fromCodePoint(first);
  return head.toUpperCase() + word.slice(head.length);
}

function capitalize(word: string): string {
  return upperFirst(word.toLowerCase());
}

export function toCamelCase(str: string): string {
  if (!str || typeof str !== 'string') return '';

  return splitWords(str)
    .map((word, index) => (index === 0 ? word.toLowerCase() : capitalize(word)))
    .join('');
}

export function toPascalCase(str: string): string {
  if (!str || typeof str !== 'string') return '';

  return splitWords(str).map(capitalize).join('');
}

export function toSnakeCase(str: string): string {
  if (!str || typeof str !== 'string') return '';

  return splitWords(str).join('_').toLowerCase();
}

export function toKebabCase(str: string): string {
  if (!str || typeof str !== 'string') return '';

  return splitWords(str).join('-').toLowerCase();
}

export function toConstantCase(str: string): string {
  if (!str || typeof str !== 'string') return '';

  return splitWords(str).join('_').toUpperCase();
}

const MINOR_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'if',
  'in',
  'nor',
  'of',
  'on',
  'or',
  'so',
  'the',
  'to',
  'up',
  'yet',
]);

export function toTitleCase(str: string, locale?: string): string {
  // BUG #49 FIX: Return empty string for consistency with other case functions
  if (!str || typeof str !== 'string') return '';

  // Split on whitespace but keep the separators so line breaks and tabs survive.
  const parts = localeLower(str, locale).split(/(\s+)/);
  const wordIndexes: number[] = [];
  parts.forEach((part, index) => {
    if (part && !/^\s+$/.test(part)) wordIndexes.push(index);
  });
  const first = wordIndexes[0];
  const last = wordIndexes[wordIndexes.length - 1];

  return parts
    .map((part, index) => {
      if (!part || /^\s+$/.test(part)) return part;
      if (index === first || index === last || !MINOR_WORDS.has(part)) {
        return capitalizeWord(part, locale);
      }
      return part;
    })
    .join('');
}

export function toSentenceCase(str: string): string {
  // BUG #19 FIX: Add type validation consistent with other functions
  if (!str || typeof str !== 'string') return '';

  return upperFirst(str.toLowerCase());
}

function localeLower(str: string, locale?: string): string {
  if (locale) {
    try {
      return str.toLocaleLowerCase(locale);
    } catch {
      // Invalid locale tag: fall back to the default mapping
    }
  }
  return str.toLowerCase();
}

function capitalizeWord(word: string, locale?: string): string {
  const first = word.codePointAt(0);
  /* istanbul ignore next -- callers never pass an empty word */
  if (first === undefined) return word;
  const head = String.fromCodePoint(first);
  const rest = word.slice(head.length);

  if (locale) {
    try {
      return head.toLocaleUpperCase(locale) + rest;
    } catch {
      // Fall back to default if locale is invalid
    }
  }

  return head.toUpperCase() + rest;
}
