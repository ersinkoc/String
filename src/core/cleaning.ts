import { removeAccents as unicodeRemoveAccents } from '../utils/unicode';

/**
 * Code points to strip. Each character of `chars` is taken literally (no regex
 * ranges or escapes) and astral characters such as emoji are kept whole.
 */
function charSet(chars: string): Set<string> {
  return new Set(Array.from(chars));
}

function trimStartIndex(cps: string[], set: Set<string>): number {
  let start = 0;
  while (start < cps.length && set.has(cps[start]!)) start++;
  return start;
}

function trimEndIndex(cps: string[], set: Set<string>, start: number): number {
  let end = cps.length;
  while (end > start && set.has(cps[end - 1]!)) end--;
  return end;
}

export function trim(str: string, chars?: string): string {
  if (!str || typeof str !== 'string') return '';

  if (!chars) {
    return str.trim();
  }

  const set = charSet(chars);
  const cps = Array.from(str);
  const start = trimStartIndex(cps, set);
  return cps.slice(start, trimEndIndex(cps, set, start)).join('');
}

export function trimStart(str: string, chars?: string): string {
  if (!str || typeof str !== 'string') return '';

  if (!chars) {
    return str.trimStart();
  }

  const cps = Array.from(str);
  return cps.slice(trimStartIndex(cps, charSet(chars))).join('');
}

export function trimEnd(str: string, chars?: string): string {
  if (!str || typeof str !== 'string') return '';

  if (!chars) {
    return str.trimEnd();
  }

  const cps = Array.from(str);
  return cps.slice(0, trimEndIndex(cps, charSet(chars), 0)).join('');
}

export function removeExtraSpaces(str: string): string {
  if (!str || typeof str !== 'string') return '';
  return str.replace(/\s+/g, ' ').trim();
}

export function normalizeWhitespace(str: string): string {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/[\t\n\r\f\v]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function removeNonPrintable(str: string): string {
  if (!str || typeof str !== 'string') return '';
  // eslint-disable-next-line no-control-regex -- matching control characters is the point
  return str.replace(/[\x00-\x1F\x7F-\x9F]/g, '');
}

/**
 * Strips HTML tags from a string.
 *
 * WARNING: This is NOT sufficient for XSS prevention!
 * Do NOT use this for security-sensitive HTML sanitization.
 * Use a proper HTML sanitizer library like DOMPurify for security purposes.
 *
 * This function is intended for:
 * - Extracting plain text from HTML
 * - Removing formatting for display
 * - Non-security text processing
 *
 * @param str - The string to strip HTML from
 * @returns The string with HTML tags removed
 */
export function stripHtml(str: string): string {
  if (!str || typeof str !== 'string') return '';
  // BUG #10 FIX: Handle script and style tags better (but still not security-grade).
  // The removals below scan the input once; the regex equivalents they replace
  // (`<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>`, `<[^>]*>`) took quadratic
  // time on unterminated tags such as '<'.repeat(50000).
  let result = removeElements(str, 'script');
  result = removeElements(result, 'style');
  result = removeTags(result);
  return result.replace(/&[#\w]+;/g, (entity) => {
    const htmlEntities: Record<string, string> = {
      '&amp;': '&',
      '&lt;': '<',
      '&gt;': '>',
      '&quot;': '"',
      '&apos;': "'",
      '&nbsp;': ' ',
      '&copy;': '©',
      '&reg;': '®',
      '&trade;': '™',
    };
    return Object.prototype.hasOwnProperty.call(htmlEntities, entity)
      ? htmlEntities[entity]!
      : entity;
  });
}

/**
 * Removes `<tag ...>...</tag>` blocks (up to the first closing tag) and then
 * self-closing `<tag .../>` elements, case-insensitively, in linear time.
 */
function removeElements(str: string, tag: string): string {
  const open = new RegExp(`<${tag}\\b`, 'gi');
  const close = new RegExp(`</${tag}>`, 'gi');
  let out = '';
  let pos = 0;
  let match: RegExpExecArray | null;

  open.lastIndex = 0;
  while ((match = open.exec(str)) !== null) {
    close.lastIndex = match.index + match[0].length;
    const closing = close.exec(str);
    // No closing tag after this opening tag means none after any later one either.
    if (!closing) break;
    out += str.slice(pos, match.index);
    pos = closing.index + closing[0].length;
    open.lastIndex = pos;
  }
  str = out + str.slice(pos);

  // Self-closing form: `<tag` followed by anything up to the first '>' that is preceded by '/'.
  out = '';
  pos = 0;
  open.lastIndex = 0;
  while ((match = open.exec(str)) !== null) {
    const gt = str.indexOf('>', match.index + match[0].length);
    if (gt === -1) break;
    if (str[gt - 1] === '/' && gt - 1 >= match.index + match[0].length) {
      out += str.slice(pos, match.index);
      pos = gt + 1;
    }
    open.lastIndex = Math.max(gt + 1, match.index + 1);
  }
  return out + str.slice(pos);
}

/** Equivalent to `str.replace(/<[^>]*>/g, '')` without the quadratic backtracking. */
function removeTags(str: string): string {
  let out = '';
  let pos = 0;
  for (;;) {
    const lt = str.indexOf('<', pos);
    if (lt === -1) break;
    const gt = str.indexOf('>', lt + 1);
    if (gt === -1) break;
    out += str.slice(pos, lt);
    pos = gt + 1;
  }
  return out + str.slice(pos);
}

// Every ANSI escape sequence: CSI (colours, cursor movement, erase, private modes; ESC [
// or the 8-bit 0x9B) and OSC strings such as titles and hyperlinks, terminated by BEL,
// ESC \ or 0x9C. Pattern from the ansi-regex package (MIT, v6.1).
const ANSI_STRING_TERMINATOR = '(?:\\u0007|\\u001B\\u005C|\\u009C)';
const ANSI_REGEX = new RegExp(
  [
    `[\\u001B\\u009B][[\\]()#;?]*(?:(?:(?:(?:;[-a-zA-Z\\d\\/#&.:=?%@~_]+)*|[a-zA-Z\\d]+(?:;[-a-zA-Z\\d\\/#&.:=?%@~_]*)*)?${ANSI_STRING_TERMINATOR})`,
    '(?:(?:\\d{1,4}(?:;\\d{0,4})*)?[\\dA-PR-TZcf-nq-uy=><~]))',
  ].join('|'),
  'g'
);

export function stripAnsi(str: string): string {
  if (!str || typeof str !== 'string') return '';
  return str.replace(ANSI_REGEX, '');
}

export function removeAccents(str: string): string {
  if (!str || typeof str !== 'string') return '';
  return unicodeRemoveAccents(str);
}
