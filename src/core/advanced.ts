import type {
  SimilarityAlgorithm,
  SoundsLikeAlgorithm,
  HashAlgorithm,
  RandomOptions,
  MaskOptions,
  Pattern,
  TableOptions,
  BoxOptions,
  ProgressOptions,
} from '../types';
import {
  levenshteinDistance,
  jaroDistance,
  cosineDistance,
  soundex,
  metaphone,
} from '../utils/algorithms';
import { md5, sha1, sha256 } from '../utils/hash';
import { getStringWidth } from '../utils/unicode';

// String Similarity & Matching
/** Similarity from 0 to 1. Every algorithm compares code points (an emoji is one character). */
export function similarity(
  str1: string,
  str2: string,
  algorithm: SimilarityAlgorithm = 'levenshtein'
): number {
  switch (algorithm) {
    case 'levenshtein': {
      const maxLength = Math.max(Array.from(str1).length, Array.from(str2).length);
      if (maxLength === 0) return 1;
      return 1 - levenshteinDistance(str1, str2) / maxLength;
    }
    case 'jaro':
      return jaroDistance(str1, str2);
    case 'cosine':
      return cosineDistance(str1, str2);
    default:
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- reached by untyped callers
      throw new Error(`Unknown similarity algorithm: ${algorithm}`);
  }
}

export function fuzzyMatch(str: string, pattern: string, threshold: number = 0.6): boolean {
  return similarity(str, pattern, 'levenshtein') >= threshold;
}

export function soundsLike(
  str1: string,
  str2: string,
  algorithm: SoundsLikeAlgorithm = 'soundex'
): boolean {
  switch (algorithm) {
    case 'soundex':
      return soundex(str1) === soundex(str2);
    case 'metaphone':
      return metaphone(str1) === metaphone(str2);
    default:
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- reached by untyped callers
      throw new Error(`Unknown sounds-like algorithm: ${algorithm}`);
  }
}

// Pattern Detection
export function findPatterns(str: string, minLength: number = 2): Pattern[] {
  // BUG #4 FIX: Validate minLength to prevent invalid values
  if (minLength < 1) {
    throw new Error('minLength must be at least 1');
  }

  // BUG #4 FIX: Prevent DoS with extremely long strings (O(n³) complexity)
  if (str.length > 1000) {
    throw new Error('String too long for pattern finding (max 1000 characters)');
  }

  const patterns: Map<string, Pattern> = new Map();

  for (let length = minLength; length <= str.length / 2; length++) {
    for (let i = 0; i <= str.length - length; i++) {
      const pattern = str.slice(i, i + length);
      const existing = patterns.get(pattern);

      if (existing) {
        existing.indices.push(i);
        existing.frequency++;
      } else {
        patterns.set(pattern, {
          pattern,
          indices: [i],
          length,
          frequency: 1,
        });
      }
    }
  }

  return Array.from(patterns.values())
    .filter((p) => p.frequency > 1)
    .sort((a, b) => b.frequency - a.frequency || b.length - a.length);
}

export function isRepeating(str: string): boolean {
  if (str.length === 0) return false;

  for (let len = 1; len <= str.length / 2; len++) {
    if (str.length % len === 0) {
      const pattern = str.slice(0, len);
      const repeated = pattern.repeat(str.length / len);
      if (repeated === str) return true;
    }
  }

  return false;
}

export function extractEmails(str: string): string[] {
  // Lengths are capped at the RFC 5321 limits (local part 64, domain 253, label 63). The
  // unbounded version backtracked quadratically on inputs such as 'a@' + 'a.'.repeat(25000).
  const emailRegex = /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,63}\b/g;
  return str.match(emailRegex) || [];
}

export function extractUrls(str: string): string[] {
  const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/g;
  return (str.match(urlRegex) || []).map(trimUrlEnd).filter((url) => !url.endsWith('://'));
}

/**
 * Drops what usually ends the sentence rather than the URL, like GitHub's autolinker:
 * trailing `? ! . , : * _ ~` and a closing `)` without a matching `(` in the URL.
 */
function trimUrlEnd(url: string): string {
  let opens = 0;
  let closes = 0;
  for (const char of url) {
    if (char === '(') opens++;
    else if (char === ')') closes++;
  }

  // One backward scan, so long runs of punctuation stay linear
  let end = url.length;
  while (end > 0) {
    const last = url[end - 1]!;
    if ('?!.,:*_~'.includes(last)) {
      end--;
    } else if (last === ')' && closes > opens) {
      end--;
      closes--;
    } else {
      break;
    }
  }
  return url.slice(0, end);
}

export function extractNumbers(str: string): string[] {
  const numberRegex = /-?\d+(?:\.\d+)?/g;
  return str.match(numberRegex) || [];
}

// String Generation
export function random(length: number, options: RandomOptions = {}): string {
  // BUG #3 FIX: Validate length parameter to prevent DoS and handle edge cases
  if (length < 0) {
    throw new Error('Length must be non-negative');
  }
  if (length > 1000000) {
    throw new Error('Length exceeds maximum allowed (1000000)');
  }
  if (length === 0) return '';

  const {
    uppercase = true,
    lowercase = true,
    numbers = true,
    symbols = false,
    excludeSimilar = false,
    customCharset,
    secure = false,
  } = options;

  if (customCharset) {
    // Pick whole code points so astral characters (emoji) are never split into lone surrogates.
    const chars = Array.from(customCharset);
    let result = '';
    for (let i = 0; i < length; i++) {
      result +=
        chars[secure ? getSecureRandomInt(chars.length) : Math.floor(Math.random() * chars.length)];
    }
    return result;
  }

  let charset = '';

  if (uppercase)
    charset += excludeSimilar ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (lowercase)
    charset += excludeSimilar ? 'abcdefghjkmnpqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz';
  if (numbers) charset += excludeSimilar ? '23456789' : '0123456789';
  if (symbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

  if (!charset) {
    throw new Error(
      'At least one character type must be enabled. Use uppercase, lowercase, numbers, or symbols options.'
    );
  }

  let result = '';
  for (let i = 0; i < length; i++) {
    result +=
      charset[
        secure ? getSecureRandomInt(charset.length) : Math.floor(Math.random() * charset.length)
      ];
  }

  return result;
}

// Helper function for cryptographically secure random integers
function getSecureRandomInt(max: number): number {
  const webCrypto = (
    globalThis as { crypto?: { getRandomValues?: (array: Uint32Array) => Uint32Array } }
  ).crypto;
  if (!webCrypto || typeof webCrypto.getRandomValues !== 'function') {
    // Never fall back to Math.random() when the caller asked for secure output.
    throw new Error(
      'random(): `secure: true` needs globalThis.crypto.getRandomValues (Node.js 19+, Node.js 18 with ' +
        '--experimental-global-webcrypto, or any modern browser)'
    );
  }
  // BUG #2 FIX: Eliminate modulo bias using rejection sampling
  const range = Math.floor(0x100000000 / max) * max;
  const array = new Uint32Array(1);
  let value;
  do {
    webCrypto.getRandomValues(array);
    value = array[0]!;
  } while (value >= range);
  return value % max;
}

export function generatePronounceable(length: number): string {
  // BUG #15 FIX: Validate length parameter
  if (length < 0) {
    throw new Error('Length must be non-negative');
  }
  if (length > 1000000) {
    throw new Error('Length exceeds maximum allowed (1000000)');
  }
  if (length === 0) return '';

  const consonants = 'bcdfghjklmnpqrstvwxyz';
  const vowels = 'aeiou';

  let result = '';
  let useConsonant = Math.random() > 0.5;

  for (let i = 0; i < length; i++) {
    if (useConsonant) {
      result += consonants[Math.floor(Math.random() * consonants.length)];
    } else {
      result += vowels[Math.floor(Math.random() * vowels.length)];
    }
    useConsonant = !useConsonant;
  }

  return result;
}

export function generateFromPattern(pattern: string): string {
  // BUG #16 FIX: Validate pattern length to prevent DoS
  if (pattern.length > 100000) {
    throw new Error('Pattern too long (max 100000)');
  }

  return pattern.replace(/[#X]/g, (char) => {
    if (char === '#') {
      return Math.floor(Math.random() * 10).toString();
    } else if (char === 'X') {
      return String.fromCharCode(65 + Math.floor(Math.random() * 26));
    }
    return char;
  });
}

// Masking & Security
export function mask(str: string, options: MaskOptions = {}): string {
  const { maskChar = '*', unmaskedStart = 0, unmaskedEnd = 0 } = options;

  // Negative counts used to reveal most of the string ('abcdef' with unmaskedStart -2 → 'abcd********').
  if (!(unmaskedStart >= 0) || !(unmaskedEnd >= 0)) {
    throw new RangeError('unmaskedStart and unmaskedEnd must be non-negative numbers');
  }

  // Count code points so an emoji is masked or kept whole, never split into lone surrogates.
  const chars = Array.from(str);
  const keepStart = Math.floor(unmaskedStart);
  const keepEnd = Math.floor(unmaskedEnd);

  if (keepStart + keepEnd >= chars.length) {
    return str;
  }

  const start = chars.slice(0, keepStart).join('');
  // BUG #1 FIX: Handle unmaskedEnd = 0 correctly
  const end = keepEnd > 0 ? chars.slice(-keepEnd).join('') : '';
  const middle = maskChar.repeat(chars.length - keepStart - keepEnd);

  return start + middle + end;
}

export function maskEmail(email: string): string {
  const atIndex = email.indexOf('@');
  // BUG #17 FIX: Better validation for email format
  if (atIndex === -1 || atIndex === 0 || atIndex === email.length - 1) {
    // Not a valid email format, use basic masking
    return mask(email);
  }

  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex);

  // Keep the first and last character only when at least one character is masked
  // in between; shorter local parts would otherwise be returned in full.
  const length = Array.from(local).length;
  const maskedLocal = mask(local, {
    unmaskedStart: length > 1 ? 1 : 0,
    unmaskedEnd: length > 2 ? 1 : 0,
  });
  return maskedLocal + domain;
}

export function maskCreditCard(cc: string): string {
  const digits = cc.replace(/\D/g, '');
  return mask(digits, { unmaskedEnd: 4 });
}

/**
 * Hex digest of the UTF-8 bytes of `str` using a real MD5, SHA-1 or SHA-256
 * implementation (same output as Node's `crypto.createHash(algorithm)`).
 *
 * MD5 and SHA-1 are broken for collision resistance, and none of these algorithms is
 * suitable for storing passwords (use bcrypt, scrypt or Argon2). Use them for
 * checksums, cache keys, ETags and interoperability.
 */
export function hash(str: string, algorithm: HashAlgorithm): string {
  switch (algorithm) {
    case 'md5':
      return md5(str);
    case 'sha1':
      return sha1(str);
    case 'sha256':
      return sha256(str);
    default:
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- reached by untyped callers
      throw new Error(`Unknown hash algorithm: ${algorithm}`);
  }
}

// Visual Formatting
export function toTable(data: string[][], options: TableOptions = {}): string {
  const { headers = false, border = true, padding = 1, align = 'left' } = options;

  if (!data.length) return '';

  // BUG #12 FIX: Avoid spread operator stack overflow for large arrays
  const maxCols = data.reduce((max, row) => Math.max(max, row.length), 0);
  const colWidths = new Array<number>(maxCols).fill(0);

  // Calculate column widths - convert all cells to strings. Widths are terminal columns,
  // so CJK text and combining marks line up.
  data.forEach((row) => {
    row.forEach((cell, col) => {
      const cellStr = String(cell);
      colWidths[col] = Math.max(colWidths[col] || 0, getStringWidth(cellStr));
    });
  });

  const lines: string[] = [];

  if (border) {
    const borderLine = '+' + colWidths.map((w) => '-'.repeat(w + padding * 2)).join('+') + '+';
    lines.push(borderLine);
  }

  data.forEach((row, rowIndex) => {
    // Short rows are filled with empty cells so every line has the same columns.
    const cells = colWidths.map((width: number, col) => {
      const cellStr = col < row.length ? String(row[col]) : '';
      const spaces = width - getStringWidth(cellStr);
      let aligned: string;

      if (align === 'center') {
        const left = Math.floor(spaces / 2);
        const right = spaces - left;
        aligned = ' '.repeat(left) + cellStr + ' '.repeat(right);
      } else if (align === 'right') {
        aligned = ' '.repeat(spaces) + cellStr;
      } else {
        aligned = cellStr + ' '.repeat(spaces);
      }

      return ' '.repeat(padding) + aligned + ' '.repeat(padding);
    });

    const line = border ? '|' + cells.join('|') + '|' : cells.join(' ');
    lines.push(line);

    if (headers && rowIndex === 0 && border) {
      const borderLine = '+' + colWidths.map((w) => '-'.repeat(w + padding * 2)).join('+') + '+';
      lines.push(borderLine);
    }
  });

  if (border) {
    const borderLine = '+' + colWidths.map((w) => '-'.repeat(w + padding * 2)).join('+') + '+';
    lines.push(borderLine);
  }

  return lines.join('\n');
}

export function boxify(str: string, options: BoxOptions = {}): string {
  const { style = 'single', padding = 1, margin = 0, title } = options;

  const styles = {
    single: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│', ml: '├', mr: '┤' },
    double: { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║', ml: '╠', mr: '╣' },
    rounded: { tl: '╭', tr: '╮', bl: '╰', br: '╯', h: '─', v: '│', ml: '├', mr: '┤' },
    thick: { tl: '┏', tr: '┓', bl: '┗', br: '┛', h: '━', v: '┃', ml: '┣', mr: '┫' },
  };

  const chars = styles[style];
  const lines = str.split('\n');
  // Terminal column widths (CJK = 2), computed without spreading a possibly huge array.
  const maxWidth = lines.reduce((max, line) => Math.max(max, getStringWidth(line)), 0);
  const innerWidth = maxWidth + padding * 2;

  const result: string[] = [];

  // Add top margin
  for (let i = 0; i < margin; i++) {
    result.push('');
  }

  // Top border
  const topBorder = chars.tl + chars.h.repeat(innerWidth) + chars.tr;
  result.push(' '.repeat(margin) + topBorder);

  // Title
  if (title) {
    // BUG #43 FIX: Handle title longer than innerWidth
    const titleWidth = getStringWidth(title);
    const titlePadding = Math.max(0, Math.floor((innerWidth - titleWidth) / 2));
    const rightPadding = Math.max(0, innerWidth - titlePadding - titleWidth);
    const titleLine =
      chars.v + ' '.repeat(titlePadding) + title + ' '.repeat(rightPadding) + chars.v;
    result.push(' '.repeat(margin) + titleLine);

    const titleSeparator = chars.ml + chars.h.repeat(innerWidth) + chars.mr;
    result.push(' '.repeat(margin) + titleSeparator);
  }

  // Content lines
  lines.forEach((line) => {
    const paddedLine =
      ' '.repeat(padding) +
      line +
      ' '.repeat(maxWidth - getStringWidth(line)) +
      ' '.repeat(padding);
    result.push(' '.repeat(margin) + chars.v + paddedLine + chars.v);
  });

  // Bottom border
  const bottomBorder = chars.bl + chars.h.repeat(innerWidth) + chars.br;
  result.push(' '.repeat(margin) + bottomBorder);

  // Add bottom margin
  for (let i = 0; i < margin; i++) {
    result.push('');
  }

  return result.join('\n');
}

export function progressBar(value: number, options: ProgressOptions = {}): string {
  const { width = 20, complete = '█', incomplete = '░', showPercent = true } = options;

  // BUG #41 FIX: Validate width parameter
  if (width <= 0) {
    throw new Error('Width must be a positive number');
  }
  if (width > 10000) {
    throw new Error('Width exceeds maximum allowed (10000)');
  }

  // NaN (e.g. 0 / 0) is shown as 0% instead of 'NaN%'.
  const percentage = Number.isNaN(value) ? 0 : Math.max(0, Math.min(100, value));
  const completed = Math.round((percentage / 100) * width);
  const remaining = width - completed;

  const bar = complete.repeat(completed) + incomplete.repeat(remaining);

  if (showPercent) {
    return `${bar} ${percentage.toFixed(1)}%`;
  }

  return bar;
}
