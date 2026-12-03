interface GraphemeSegmenter {
  segment(input: string): Iterable<{ segment: string }>;
}

let graphemeSegmenter: GraphemeSegmenter | null | undefined;

function getSegmenter(): GraphemeSegmenter | null {
  if (graphemeSegmenter === undefined) {
    const Segmenter =
      typeof Intl !== 'undefined'
        ? (
            Intl as unknown as {
              Segmenter?: new (
                locale?: string,
                options?: { granularity: string }
              ) => GraphemeSegmenter;
            }
          ).Segmenter
        : undefined;
    graphemeSegmenter = Segmenter ? new Segmenter(undefined, { granularity: 'grapheme' }) : null;
  }
  return graphemeSegmenter;
}

/**
 * Splits a string into user-perceived characters (extended grapheme clusters) with
 * `Intl.Segmenter`. Runtimes without `Intl.Segmenter` fall back to code points, which
 * keeps surrogate pairs intact but splits combining marks and ZWJ emoji sequences.
 */
export function getGraphemes(str: string): string[] {
  return Array.from(iterateGraphemes(str));
}

/**
 * Lazily yields the grapheme clusters of `str` (see {@link getGraphemes}). Stopping
 * early also stops the segmentation, so taking a prefix of a long string only
 * segments that prefix.
 */
export function* iterateGraphemes(str: string): Generator<string, void, undefined> {
  const segmenter = getSegmenter();
  if (segmenter) {
    for (const { segment } of segmenter.segment(str)) yield segment;
    return;
  }

  yield* str;
}

export function getCodePoints(str: string): number[] {
  return Array.from(str, (char) => char.codePointAt(0) ?? 0);
}

export function isRtl(str: string): boolean {
  const rtlChars =
    /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  return rtlChars.test(str);
}

export function reverseUnicode(str: string): string {
  return getGraphemes(str).reverse().join('');
}

export function normalizeUnicode(
  str: string,
  form: 'NFC' | 'NFD' | 'NFKC' | 'NFKD' = 'NFC'
): string {
  return str.normalize(form);
}

export function removeAccents(str: string): string {
  if (!str || typeof str !== 'string') return '';
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// An emoji: a pictographic character or a regional-indicator (flag) letter, optionally
// followed by a variation selector, skin-tone modifier or keycap mark, and any number of
// ZWJ-joined continuations. Punctuation such as '—', '…' and '€' is not matched.
const EMOJI_SOURCE =
  '(?:\\p{Extended_Pictographic}|\\p{Regional_Indicator})(?:\\uFE0F|\\p{Emoji_Modifier}|\\u20E3)*' +
  '(?:\\u200D(?:\\p{Extended_Pictographic}|\\p{Regional_Indicator})(?:\\uFE0F|\\p{Emoji_Modifier}|\\u20E3)*)*';

export function isEmoji(char: string): boolean {
  return new RegExp(EMOJI_SOURCE, 'u').test(char);
}

export function stripEmojis(str: string): string {
  return str.replace(new RegExp(EMOJI_SOURCE, 'gu'), '');
}

const EMOJI_PRESENTATION = new RegExp(
  '^(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)',
  'u'
);

// Clusters made only of combining marks (Mn, Me) or format characters (Cf: zero width
// space, joiners, BOM, ...) take no column, as in wcwidth. The soft hyphen takes one.
const ZERO_WIDTH = /^(?:(?!\u00AD)[\p{Mn}\p{Me}\p{Cf}])+$/u;

export function getStringWidth(str: string): number {
  let width = 0;
  const graphemes = getGraphemes(str);

  for (const char of graphemes) {
    const code = char.codePointAt(0) ?? 0;

    if (ZERO_WIDTH.test(char)) continue;

    // Emoji shown in emoji presentation (🚀, 👨‍👩‍👧, 🇹🇷, ❤️) occupy two terminal columns.
    if (EMOJI_PRESENTATION.test(char)) {
      width += 2;
    } else if (
      code >= 0x1100 &&
      (code <= 0x115f ||
        code === 0x2329 ||
        code === 0x232a ||
        (code >= 0x2e80 && code <= 0xa4cf && code !== 0x303f) ||
        (code >= 0xac00 && code <= 0xd7a3) ||
        (code >= 0xf900 && code <= 0xfaff) ||
        (code >= 0xfe10 && code <= 0xfe19) ||
        (code >= 0xfe30 && code <= 0xfe6f) ||
        (code >= 0xff00 && code <= 0xff60) ||
        (code >= 0xffe0 && code <= 0xffe6) ||
        (code >= 0x20000 && code <= 0x2fffd) ||
        (code >= 0x30000 && code <= 0x3fffd))
    ) {
      width += 2;
    } else if (code >= 0x20 && code <= 0x7e) {
      width += 1;
    } else if (code >= 0xa0) {
      width += 1;
    }
  }

  return width;
}
