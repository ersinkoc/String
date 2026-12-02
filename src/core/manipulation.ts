import type { TruncateOptions, WrapOptions, SlugifyOptions, PadType } from '../types';
import { reverseUnicode, getGraphemes, iterateGraphemes, getStringWidth } from '../utils/unicode';
import { removeAccents } from '../utils/unicode';

// Latin letters that Unicode does not decompose into base letter + accent, so
// removeAccents() leaves them alone and the ASCII-only slug would drop them.
const LATIN_TRANSLITERATIONS: Record<string, string> = {
  'ß': 'ss', 'ẞ': 'SS', 'æ': 'ae', 'Æ': 'AE', 'œ': 'oe', 'Œ': 'OE', 'ø': 'o', 'Ø': 'O',
  'ł': 'l', 'Ł': 'L', 'đ': 'd', 'Đ': 'D', 'ð': 'd', 'Ð': 'D', 'þ': 'th', 'Þ': 'TH',
  'ı': 'i', 'ħ': 'h', 'Ħ': 'H', 'ŋ': 'n', 'Ŋ': 'N', 'ĸ': 'k', 'ſ': 's'
};

function transliterateLatin(str: string): string {
  return str.replace(/[ßẞæÆœŒøØłŁđĐðÐþÞıħĦŋŊĸſ]/g, char => LATIN_TRANSLITERATIONS[char]!);
}

export function reverse(str: string): string {
  // BUG #58 FIX: Validate input is a string
  if (!str || typeof str !== 'string') return '';
  return reverseUnicode(str);
}

export function shuffle(str: string): string {
  // BUG #59 FIX: Validate input is a string
  if (!str || typeof str !== 'string') return '';
  const chars = getGraphemes(str);

  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }

  return chars.join('');
}

export function repeat(str: string, count: number, separator: string = ''): string {
  if (count < 0) {
    throw new Error('Count must be non-negative');
  }

  // NaN, fractions and Infinity used to fail with "Invalid array length"
  if (!Number.isInteger(count)) {
    throw new RangeError(`Count must be a non-negative integer, got ${count}`);
  }

  // BUG #61 FIX: Prevent DoS with extremely large count
  if (count > 1000000) {
    throw new Error('Count exceeds maximum allowed (1000000)');
  }

  if (count === 0) return '';
  if (count === 1) return str;

  // BUG #14 FIX: More efficient implementation using Array.fill
  return Array(count).fill(str).join(separator);
}

export function truncate(str: string, length: number, options: TruncateOptions = {}): string {
  const { suffix = '...', preserveWords = false } = options;

  // BUG #54 FIX: Validate length is non-negative (NaN is rejected too)
  if (!(length >= 0)) {
    throw new Error('Length must be non-negative');
  }

  if (str.length <= length) return str;

  // If suffix is longer than the allowed length, truncate the suffix too
  if (suffix.length >= length) {
    return sliceGraphemes(str, length);
  }

  if (preserveWords) {
    const words = str.split(/\s+/);
    let result = '';

    for (const word of words) {
      const potential = result ? `${result} ${word}` : word;
      if (potential.length + suffix.length > length) {
        break;
      }
      result = potential;
    }

    return result ? result + suffix : suffix.slice(0, length);
  }

  return sliceGraphemes(str, Math.max(0, length - suffix.length)) + suffix;
}

/**
 * Longest prefix of `str` that is at most `maxLength` UTF-16 code units long and does not
 * end inside a grapheme cluster (so surrogate pairs, combining marks and ZWJ emoji
 * sequences are never cut in half).
 */
function sliceGraphemes(str: string, maxLength: number): string {
  let end = 0;
  for (const grapheme of iterateGraphemes(str)) {
    if (end + grapheme.length > maxLength) break;
    end += grapheme.length;
  }
  return str.slice(0, end);
}

/** Repeats whole code points of `fillString` up to `length` code units. */
function buildFill(fillString: string, length: number): string {
  const units = Array.from(fillString);
  let fill = '';
  for (let i = 0; ; i++) {
    const unit = units[i % units.length]!;
    if (!(fill.length + unit.length <= length)) break;
    fill += unit;
  }
  return fill;
}

export function pad(str: string, length: number, fillString: string = ' ', type: PadType = 'end'): string {
  // BUG #42 FIX: Validate fillString is not empty
  if (fillString.length === 0) {
    throw new Error('fillString cannot be empty');
  }

  // BUG #48 FIX: Prevent DoS with extremely large length
  if (length > 1000000) {
    throw new Error('Length exceeds maximum allowed (1000000)');
  }

  if (str.length >= length) return str;

  // Lengths are UTF-16 code units, like String.prototype.padEnd, but the fill never ends
  // in half a surrogate pair: an astral fill character that does not fit is left out.
  const padLength = length - str.length;

  switch (type) {
    case 'start':
      return buildFill(fillString, padLength) + str;
    case 'both': {
      const leftPadLength = Math.floor(padLength / 2);
      return buildFill(fillString, leftPadLength) + str + buildFill(fillString, padLength - leftPadLength);
    }
    case 'end':
    default:
      return str + buildFill(fillString, padLength);
  }
}

export function wrap(str: string, width: number, options: WrapOptions = {}): string {
  const { indent = '', cut = false } = options;

  // Validate width parameter
  if (typeof width !== 'number' || !(width > 0)) {
    throw new Error('Width must be a positive number');
  }

  // BUG #44 FIX: Validate indent length
  if (indent.length >= width) {
    throw new Error('Indent must be shorter than width');
  }

  // Existing line breaks (paragraphs) are kept; each line is wrapped on its own.
  return str
    .split(/\r?\n/)
    .map(line => (line.trim() ? wrapLine(line, width, indent, cut) : ''))
    .join('\n');
}

function wrapLine(str: string, width: number, indent: string, cut: boolean): string {
  const words = str.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const potential = currentLine ? `${currentLine} ${word}` : word;
    const potentialWidth = getStringWidth(potential);
    
    if (potentialWidth <= width) {
      currentLine = potential;
    } else {
      if (currentLine) {
        lines.push(indent + currentLine);
        currentLine = '';
      }
      if (getStringWidth(word) <= width) {
        currentLine = word;
      } else {
        // Word is longer than width
        if (cut) {
          const chars = getGraphemes(word);
          let chunk = '';
          
          for (const char of chars) {
            const chunkWidth = getStringWidth(chunk + char);
            if (chunkWidth > width && chunk) {
              lines.push(indent + chunk);
              chunk = char;
            } else {
              chunk += char;
            }
          }
          
          if (chunk) {
            currentLine = chunk;
          }
        } else {
          currentLine = word;
        }
      }
    }
  }
  
  if (currentLine) {
    lines.push(indent + currentLine);
  }
  
  return lines.join('\n');
}

export function slugify(str: string, options: SlugifyOptions = {}): string {
  const {
    separator = '-',
    lowercase = true,
    strict = false,
    locale
  } = options;

  if (!str || typeof str !== 'string') return '';

  let result = str;

  // Lowercase before transliterating, so letters produced by locale rules are
  // transliterated too (Turkish 'I' -> 'ı' -> 'i' instead of being dropped)
  if (lowercase) {
    result = locale ? result.toLocaleLowerCase(locale) : result.toLowerCase();
  }

  result = removeAccents(transliterateLatin(result));

  if (strict) {
    result = result.replace(/[^a-zA-Z0-9]+/g, separator);
  } else {
    result = result.replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, separator);
  }

  if (separator) {
    // The separator is matched literally, whatever characters it contains.
    const escapedSep = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    result = result
      .replace(new RegExp(`(?:${escapedSep}){2,}`, 'g'), separator)
      .replace(new RegExp(`^(?:${escapedSep})+|(?:${escapedSep})+$`, 'g'), '');
  }

  return result;
}