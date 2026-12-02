import { describe, it, expect, afterEach, vi } from 'vitest';
/**
 * Regression tests for the v1.1.0 hardening round. Each block reproduces a defect that
 * shipped in 1.0.0 (or in the unreleased source after it) and failed before its fix.
 */
import { createHash } from 'crypto';
import {
  trim,
  trimStart,
  trimEnd,
  stripHtml,
  truncate,
  pad,
  wrap,
  slugify,
  toCamelCase,
  toPascalCase,
  toSnakeCase,
  toKebabCase,
  toConstantCase,
  toTitleCase,
  toSentenceCase,
  mask,
  random,
  hash,
  toTable,
  boxify,
  progressBar,
  extractEmails,
  similarity,
  encodeBase64,
  decodeBase64,
  isEmoji,
  stripEmojis,
  getStringWidth,
  getGraphemes,
  soundex,
  levenshteinDistance,
  indexOfAll,
  StringCoreImpl,
  colorPlugin,
} from '../../src';

const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

function timed<T>(fn: () => T): { result: T; ms: number } {
  const start = Date.now();
  const result = fn();
  return { result, ms: Date.now() - start };
}

describe('trim/trimStart/trimEnd with custom characters', () => {
  it('treats the characters literally instead of as a regex character class', () => {
    // '_-.' used to become the class [_-.] and throw "Range out of order".
    expect(trim('_x.', '_-.')).toBe('x');
    // 'a-z' used to mean every lowercase letter.
    expect(trim('aa-hello-zz', 'a-z')).toBe('hello');
    expect(trim('bhellob', 'a-z')).toBe('bhellob');
    expect(trimStart('^^x^', '^')).toBe('x^');
    expect(trimEnd('x\\]]', ']\\')).toBe('x');
  });

  it('keeps astral characters whole', () => {
    // '😀' and '😁' share their high surrogate; the old class stripped half of '😁'.
    const result = trim('😁x😁', '😀');
    expect(result).toBe('😁x😁');
    expect(trim('😀😀x😀', '😀')).toBe('x');
    expect(trimStart('😀x', '😀')).toBe('x');
    expect(trimEnd('x😀', '😀')).toBe('x');
  });

  it('runs in linear time on long runs of trim characters', () => {
    const input = 'a' + '-'.repeat(100000) + 'a';
    const { result, ms } = timed(() => [trim(input, '-'), trimEnd('-'.repeat(100000) + 'x', '-')]);
    expect(result).toEqual([input, '-'.repeat(100000) + 'x']);
    expect(ms).toBeLessThan(500);
  });
});

describe('stripHtml', () => {
  // The regexes used before the fix; the new scanner must give identical output.
  const legacy = (str: string): string =>
    str
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<script\b[^>]*\/>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/<style\b[^>]*\/>/gi, '')
      .replace(/<[^>]*>/g, '');

  it('matches the previous regex behaviour on random markup', () => {
    const pieces = [
      '<',
      '>',
      '/',
      'a',
      ' ',
      '<script',
      '<SCRIPT',
      '</script>',
      '</Script>',
      '<style',
      '</style>',
      '<scripts',
      'x',
      '/>',
      '&amp;',
    ];
    let seed = 42;
    const next = (): number => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed;
    };
    for (let i = 0; i < 3000; i++) {
      let input = '';
      const length = next() % 14;
      for (let j = 0; j < length; j++) input += pieces[next() % pieces.length];
      expect(stripHtml(input)).toBe(legacy(input).replace(/&amp;/g, '&'));
    }
  });

  it('runs in linear time on unterminated tags', () => {
    const { ms } = timed(() => {
      stripHtml('<'.repeat(100000));
      stripHtml('<script'.repeat(15000));
      stripHtml('<style'.repeat(15000));
    });
    expect(ms).toBeLessThan(500);
  });

  it('removes script and style blocks case-insensitively', () => {
    expect(stripHtml('a<SCRIPT>alert(1)</Script>b<style>x{}</STYLE>c<script src="x"/>d')).toBe(
      'abcd'
    );
  });
});

describe('truncate', () => {
  it('never cuts a grapheme cluster in half', () => {
    const emoji = truncate('😀😀😀😀', 4, { suffix: '…' });
    expect(emoji).toBe('😀…');
    expect(LONE_SURROGATE.test(emoji)).toBe(false);

    const family = '👨‍👩‍👧‍👦';
    expect(truncate(`ab${family}cd`, 6, { suffix: '' })).toBe('ab');
    expect(truncate('ééé', 3, { suffix: '' })).toBe('é');
    expect(truncate('😀😀😀', 3, { suffix: '...' })).toBe('😀');
  });

  it('rejects NaN lengths instead of returning only the suffix', () => {
    expect(() => truncate('hello', NaN)).toThrow('Length must be non-negative');
  });
});

describe('pad', () => {
  it('does not split astral fill characters', () => {
    const result = pad('a', 4, '😀');
    expect(LONE_SURROGATE.test(result)).toBe(false);
    expect(result).toBe('a😀');
    expect(pad('a', 5, '😀', 'start')).toBe('😀😀a');
    expect(LONE_SURROGATE.test(pad('ab', 9, '😀x', 'both'))).toBe(false);
    expect(pad('hello', 9, '-', 'both')).toBe('--hello--');
  });
});

describe('wrap', () => {
  it('keeps existing line breaks', () => {
    expect(wrap('first paragraph here\n\nsecond one', 10)).toBe(
      'first\nparagraph\nhere\n\nsecond one'
    );
    expect(wrap('a b\r\nc d', 80)).toBe('a b\nc d');
  });

  it('rejects NaN and non-numeric widths', () => {
    expect(() => wrap('aa bb', NaN)).toThrow('Width must be a positive number');
    expect(() => wrap('aa bb', undefined as unknown as number)).toThrow(
      'Width must be a positive number'
    );
  });
});

describe('slugify', () => {
  it('uses the separator literally when trimming and collapsing', () => {
    // A separator of 's' produced the regex /^\s+/ and was never trimmed.
    expect(slugify(' a b ', { separator: 's' })).toBe('asb');
    expect(slugify('a  b c', { separator: '--' })).toBe('a--b--c');
    expect(slugify('--a b--', { separator: '--', strict: true })).toBe('a--b');
    expect(slugify('Hello World', { separator: '' })).toBe('helloworld');
  });

  it('transliterates Latin letters that have no decomposition', () => {
    expect(slugify('Straße Øl Łódź')).toBe('strasse-ol-lodz');
    expect(slugify('Æsir þing đak')).toBe('aesir-thing-dak');
  });

  it('returns an empty string for non-string input', () => {
    expect(slugify(null as unknown as string)).toBe('');
  });
});

describe('case conversion', () => {
  it('keeps non-ASCII letters', () => {
    expect(toCamelCase('café au lait')).toBe('caféAuLait');
    expect(toSnakeCase('café')).toBe('café');
    expect(toKebabCase('Größe Maß')).toBe('größe-maß');
    expect(toPascalCase('привет мир')).toBe('ПриветМир');
    expect(toConstantCase('naïve résumé')).toBe('NAÏVE_RÉSUMÉ');
  });

  it('handles upper-case input and acronyms', () => {
    expect(toCamelCase('HELLO_WORLD')).toBe('helloWorld');
    expect(toCamelCase('XMLHttpRequest')).toBe('xmlHttpRequest');
    expect(toPascalCase('xml http request')).toBe('XmlHttpRequest');
    expect(toSnakeCase('XMLHttpRequest')).toBe('xml_http_request');
    expect(toKebabCase('getHTTPResponse')).toBe('get-http-response');
    expect(toConstantCase('parseJSONData')).toBe('PARSE_JSON_DATA');
  });

  it('handles digits', () => {
    expect(toCamelCase('hello123world')).toBe('hello123world');
    expect(toCamelCase('hello-123-world')).toBe('hello123World');
    expect(toSnakeCase('version2Update')).toBe('version2_update');
    expect(toKebabCase('top 10 list')).toBe('top-10-list');
  });

  it('capitalises astral letters as a whole code point', () => {
    expect(toSentenceCase('𐐨𐐨')).toBe('𐐀𐐨');
    expect(toPascalCase('𐐨 𐐨')).toBe('𐐀𐐀');
  });

  it('lower-cases with the locale in toTitleCase (Turkish dotted/dotless i)', () => {
    // Previously: 'İ̇stanbul İlik' (double dot, wrong dotless i).
    expect(toTitleCase('İSTANBUL ILIK', 'tr')).toBe('İstanbul Ilık');
    expect(toTitleCase('istanbul', 'tr')).toBe('İstanbul');
    expect(toTitleCase('hello world', 'not a locale!')).toBe('Hello World');
  });

  it('keeps line breaks and spacing in toTitleCase', () => {
    expect(toTitleCase('the cat\nand the hat')).toBe('The Cat\nand the Hat');
    expect(toTitleCase('  of mice  and men ')).toBe('  Of Mice  and Men ');
  });
});

describe('mask', () => {
  it('masks whole code points', () => {
    const result = mask('😀😀😀', { unmaskedEnd: 1 });
    expect(result).toBe('**😀');
    expect(LONE_SURROGATE.test(result)).toBe(false);
    expect(mask('ab😀', { unmaskedStart: 1 })).toBe('a**');
  });

  it('rejects negative counts instead of revealing the string', () => {
    // Previously mask('abcdef', { unmaskedStart: -2 }) returned 'abcd********'.
    expect(() => mask('abcdef', { unmaskedStart: -2 })).toThrow(RangeError);
    expect(() => mask('abcdef', { unmaskedEnd: NaN })).toThrow(RangeError);
  });
});

describe('random', () => {
  it('picks whole code points from a custom charset', () => {
    for (let i = 0; i < 50; i++) {
      const value = random(5, { customCharset: '😀😁' });
      expect(LONE_SURROGATE.test(value)).toBe(false);
      expect(Array.from(value)).toHaveLength(5);
    }
  });

  it('never falls back to Math.random() when secure output is requested', () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
    const spy = vi.spyOn(Math, 'random');
    Object.defineProperty(globalThis, 'crypto', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    try {
      expect(() => random(16, { secure: true })).toThrow('globalThis.crypto.getRandomValues');
      expect(spy).not.toHaveBeenCalled();
    } finally {
      if (descriptor) Object.defineProperty(globalThis, 'crypto', descriptor);
      else delete (globalThis as { crypto?: unknown }).crypto;
      spy.mockRestore();
    }
  });

  it('uses crypto.getRandomValues for secure output', () => {
    const spy = vi.spyOn(globalThis.crypto, 'getRandomValues');
    try {
      expect(random(8, { secure: true })).toHaveLength(8);
      expect(spy).toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });
});

describe('hash', () => {
  it('matches Node crypto for MD5, SHA-1 and SHA-256', () => {
    const inputs = [
      '',
      'a',
      'password',
      'é😀\u0000',
      'x'.repeat(55),
      'x'.repeat(56),
      'x'.repeat(64),
      'y'.repeat(1000),
    ];
    for (const input of inputs) {
      for (const algorithm of ['md5', 'sha1', 'sha256'] as const) {
        expect(hash(input, algorithm)).toBe(createHash(algorithm).update(input).digest('hex'));
      }
    }
  });

  it('does not log on every call', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      hash('x', 'sha256');
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });
});

describe('soundex', () => {
  it('follows the American Soundex rules', () => {
    expect(soundex('Robert')).toBe('R163');
    expect(soundex('Rupert')).toBe('R163');
    expect(soundex('Ashcraft')).toBe('A261');
    expect(soundex('Tymczak')).toBe('T522');
    expect(soundex('Pfister')).toBe('P236');
    expect(soundex('Honeyman')).toBe('H555');
    expect(soundex('Müller')).toBe(soundex('Muller'));
  });
});

describe('levenshteinDistance', () => {
  it('handles long inputs with two rows instead of a full matrix', () => {
    expect(levenshteinDistance('a'.repeat(1500), 'a'.repeat(1490) + 'b'.repeat(10))).toBe(10);
    expect(levenshteinDistance('ab', 'abcd')).toBe(2);
    expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
    expect(levenshteinDistance('sitting', 'kitten')).toBe(3);
    expect(similarity('hello', 'helo')).toBe(0.8);
  });
});

describe('indexOfAll', () => {
  it('agrees with a naive non-overlapping search', () => {
    const naive = (text: string, pattern: string): number[] => {
      const out: number[] = [];
      for (let i = text.indexOf(pattern); i !== -1; i = text.indexOf(pattern, i + pattern.length))
        out.push(i);
      return out;
    };
    let seed = 7;
    const next = (): number => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed;
    };
    for (let i = 0; i < 2000; i++) {
      const text = Array.from({ length: next() % 30 }, () => 'abc'[next() % 3]).join('');
      const pattern = Array.from({ length: 1 + (next() % 3) }, () => 'abc'[next() % 3]).join('');
      expect(indexOfAll(text, pattern)).toEqual(naive(text, pattern));
    }
  });
});

describe('toTable and boxify', () => {
  it('fills short rows so every line has the same columns', () => {
    expect(toTable([['a', 'b'], ['c']])).toBe('+---+---+\n| a | b |\n| c |   |\n+---+---+');
  });

  it('aligns wide characters by display width', () => {
    const lines = toTable([
      ['名前', 'x'],
      ['ab', 'y'],
    ]).split('\n');
    const widths = lines.map(getStringWidth);
    expect(new Set(widths).size).toBe(1);

    const box = boxify('你好\nabcd').split('\n').map(getStringWidth);
    expect(new Set(box).size).toBe(1);
  });
});

describe('progressBar', () => {
  it('shows 0% for NaN', () => {
    expect(progressBar(NaN)).toBe('░'.repeat(20) + ' 0.0%');
  });
});

describe('colorPlugin', () => {
  it('ignores Object.prototype keys as colour names', () => {
    const core = new StringCoreImpl();
    core.use(colorPlugin);
    const colorize = core.getExtension('colorize')!;
    expect(colorize('x', 'constructor')).toBe('x\x1b[0m');
    expect(colorize('x', 'red')).toBe('\x1b[31mx\x1b[0m');
  });
});

describe('extractEmails', () => {
  it('does not accept "|" in the top-level domain', () => {
    expect(extractEmails('a@b.c|x')).toEqual([]);
    expect(extractEmails('mail a.b@example.co.uk now')).toEqual(['a.b@example.co.uk']);
  });

  it('runs in linear time on long dotted input', () => {
    const { result, ms } = timed(() => extractEmails('a@' + 'a.'.repeat(50000)));
    expect(result).toEqual([]);
    expect(ms).toBeLessThan(500);
  });
});

describe('emoji helpers', () => {
  it('does not treat punctuation, currency or arrows as emoji', () => {
    expect(isEmoji('—')).toBe(false);
    expect(isEmoji('€')).toBe(false);
    expect(isEmoji('…')).toBe(false);
    expect(stripEmojis('Price: 5€ — ok… →')).toBe('Price: 5€ — ok… →');
  });

  it('removes complete emoji sequences', () => {
    expect(stripEmojis('a👍🏽b🇹🇷c❤️d👨‍👩‍👧‍👦e')).toBe('abcde');
  });

  it('counts emoji as two terminal columns', () => {
    expect(getStringWidth('🚀')).toBe(2);
    expect(getStringWidth('👨‍👩‍👧‍👦')).toBe(2);
    expect(getStringWidth('a❤️')).toBe(3);
  });

  it('segments graphemes like Intl.Segmenter', () => {
    const Segmenter = (
      Intl as unknown as {
        Segmenter: new (
          locale?: string,
          options?: { granularity: string }
        ) => {
          segment(input: string): Iterable<{ segment: string }>;
        };
      }
    ).Segmenter;
    const segmenter = new Segmenter(undefined, { granularity: 'grapheme' });
    const text = 'é👨‍👩‍👧‍👦🇹🇷👍🏽a';
    expect(getGraphemes(text)).toEqual(Array.from(segmenter.segment(text), (s) => s.segment));
  });
});

describe('base64 without Buffer (browsers)', () => {
  const globals = globalThis as Record<string, unknown>;
  const saved = { Buffer: globals['Buffer'], atob: globals['atob'], btoa: globals['btoa'] };
  afterEach(() => {
    globals['Buffer'] = saved.Buffer;
    globals['atob'] = saved.atob;
    globals['btoa'] = saved.btoa;
  });

  it('round-trips text containing percent signs through atob/btoa', () => {
    globals['Buffer'] = undefined;
    // Previously '%41' decoded to 'A' and '%41 100%' gained a trailing NUL.
    for (const text of ['%41', '%41 100%', '50% é', 'héllo 😀', '']) {
      expect(decodeBase64(encodeBase64(text))).toBe(text);
    }
    expect(encodeBase64('héllo 😀')).toBe('aMOpbGxvIPCfmIA=');
    expect(decodeBase64('aGVsbG8')).toBe('hello');
  });

  it('pads correctly in the pure JavaScript fallback', () => {
    globals['Buffer'] = undefined;
    globals['atob'] = undefined;
    globals['btoa'] = undefined;
    expect(encodeBase64('a')).toBe('YQ==');
    expect(encodeBase64('ab')).toBe('YWI=');
    expect(encodeBase64('abc')).toBe('YWJj');
    expect(decodeBase64('YQ==')).toBe('a');
    expect(decodeBase64('YWI=')).toBe('ab');
    expect(decodeBase64('YWJj')).toBe('abc');
    expect(decodeBase64('8J-YgA')).toBe('😀');
    for (const text of ['', 'x', 'héllo 😀', 'a'.repeat(100)]) {
      expect(decodeBase64(encodeBase64(text))).toBe(text);
    }
  });
});

describe('chainable API', () => {
  it('exposes every method and matches the functional API', async () => {
    const lib = await import('../../src');
    const { chain } = lib;
    expect(chain('Hello World').toLowerCase().toUpperCase().value()).toBe('HELLO WORLD');
    expect(
      chain('hello world').toPascalCase().toSnakeCase().toKebabCase().toConstantCase().value()
    ).toBe('HELLO_WORLD');
    expect(chain('the end').toTitleCase('en').toSentenceCase().value()).toBe('The end');
    expect(chain('..x..').trimStart('.').trimEnd('.').value()).toBe('x');
    expect(
      chain(' a\t\tb ').removeExtraSpaces().normalizeWhitespace().removeNonPrintable().value()
    ).toBe('a b');
    expect(
      chain('\x1b[31m<b>café</b>\x1b[0m').stripAnsi().stripHtml().removeAccents().value()
    ).toBe('cafe');
    expect(chain('abc').reverse().shuffle().value().split('').sort().join('')).toBe('abc');
    expect(chain('ab').repeat(2, '-').pad(7, '*', 'both').value()).toBe('*ab-ab*');
    expect(chain('hello world').truncate(8).wrap(5).slugify().value()).toBe('hello');
    expect(chain('secret').mask({ unmaskedEnd: 2 }).value()).toBe('****et');
    expect(chain('<é>').encodeBase64().decodeBase64().encodeHex().decodeHex().value()).toBe('<é>');
    expect(chain('<é>').encodeHtml().decodeHtml().encodeUri().decodeUri().value()).toBe('<é>');
    expect(lib.default.chain).toBe(chain);
    expect(lib.removeAccents('é')).toBe('e');
    expect(lib.Str.hash('a', 'sha1')).toBe('86f7e437faa5a7fce15d1ddcb9eaeaea377667b8');
  });
});
