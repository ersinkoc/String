/**
 * README examples, verbatim. Every ```typescript block of README.md is reproduced
 * below between `README` markers (its import lines are hoisted to the top of this
 * file, importing from the source instead of the package) and run; the assertions
 * after each copy check what the README's comments claim. The drift guard at the
 * bottom fails when a README block changes without this file.
 *
 * tests/readme/ is in .prettierignore so the copies stay byte-for-byte.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as api from '../../src/index';
import {
  chain,
  Str,
  toCamelCase,
  toPascalCase,
  toSnakeCase,
  toKebabCase,
  toConstantCase,
  toTitleCase,
  toSentenceCase,
  isEmail,
  isUrl,
  isUuid,
  isHexColor,
  isBase64,
  isJson,
  isNumeric,
  isAlpha,
  isAlphanumeric,
  isEmpty,
  reverse,
  shuffle,
  repeat,
  truncate,
  pad,
  wrap,
  slugify,
  encodeBase64,
  decodeBase64,
  encodeHex,
  decodeHex,
  encodeHtml,
  decodeHtml,
  similarity,
  fuzzyMatch,
  soundsLike,
  findPatterns,
  extractEmails,
  random,
  hash,
  mask,
  toTable,
  boxify,
  progressBar,
  core,
  createPlugin,
  chars,
} from '../../src/index';
import type { TruncateOptions, SlugifyOptions, ChainableString } from '../../src/index';

// vitest runs from the package root
const readmePath = resolve(process.cwd(), 'README.md');
const thisFile = resolve(process.cwd(), 'tests/readme/readme-examples.test.ts');

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('README examples', () => {
  it('Quick Start: Chainable API', () => {
    // README:begin
const result = chain('  Hello WORLD  ')
  .trim()
  .toLowerCase()
  .toCamelCase()
  .value(); // 'helloWorld'

// Complex text processing
const slug = chain('<p>Café & Restaurant</p>')
  .stripHtml()
  .removeAccents()
  .slugify({ separator: '_' })
  .value(); // 'cafe_restaurant'
    // README:end
    expect(result).toBe('helloWorld');
    expect(slug).toBe('cafe_restaurant');
  });

  it('Quick Start: Functional API', () => {
    // README:begin
toCamelCase('hello-world');        // 'helloWorld'
isEmail('test@example.com');       // true
reverse('hello');                  // 'olleh'
similarity('hello', 'helo');       // 0.8
    // README:end
    expect(toCamelCase('hello-world')).toBe('helloWorld');
    expect(isEmail('test@example.com')).toBe(true);
    expect(reverse('hello')).toBe('olleh');
    expect(similarity('hello', 'helo')).toBe(0.8);
  });

  it('Quick Start: Static Class API', () => {
    // README:begin
Str.toCamelCase('hello-world');    // 'helloWorld'
Str.maskEmail('test@example.com'); // 't**t@example.com'
Str.random(10);                    // 'aB3xY9mN2p'
Str.boxify('Hello World!');        // ┌──────────────┐
                                   // │ Hello World! │
                                   // └──────────────┘
    // README:end
    expect(Str.toCamelCase('hello-world')).toBe('helloWorld');
    expect(Str.maskEmail('test@example.com')).toBe('t**t@example.com');
    expect(Str.random(10)).toMatch(/^[A-Za-z0-9]{10}$/);
    expect(Str.boxify('Hello World!')).toBe(
      ['┌──────────────┐', '│ Hello World! │', '└──────────────┘'].join('\n')
    );
  });

  it('Case Transformations', () => {
    // README:begin
toCamelCase('hello-world');      // 'helloWorld'
toPascalCase('hello-world');     // 'HelloWorld'
toSnakeCase('helloWorld');       // 'hello_world'
toKebabCase('helloWorld');       // 'hello-world'
toConstantCase('helloWorld');    // 'HELLO_WORLD'
toTitleCase('hello world');      // 'Hello World'
toSentenceCase('HELLO WORLD');   // 'Hello world'

// Words are split on separators, camelCase humps and acronyms; non-ASCII letters are kept
toCamelCase('XMLHttpRequest');   // 'xmlHttpRequest'
toSnakeCase('XMLHttpRequest');   // 'xml_http_request'
toKebabCase('Größe Maß');        // 'größe-maß'
toTitleCase('İSTANBUL', 'tr');   // 'İstanbul'
    // README:end
    expect(toCamelCase('hello-world')).toBe('helloWorld');
    expect(toPascalCase('hello-world')).toBe('HelloWorld');
    expect(toSnakeCase('helloWorld')).toBe('hello_world');
    expect(toKebabCase('helloWorld')).toBe('hello-world');
    expect(toConstantCase('helloWorld')).toBe('HELLO_WORLD');
    expect(toTitleCase('hello world')).toBe('Hello World');
    expect(toSentenceCase('HELLO WORLD')).toBe('Hello world');
    expect(toCamelCase('XMLHttpRequest')).toBe('xmlHttpRequest');
    expect(toSnakeCase('XMLHttpRequest')).toBe('xml_http_request');
    expect(toKebabCase('Größe Maß')).toBe('größe-maß');
    expect(toTitleCase('İSTANBUL', 'tr')).toBe('İstanbul');
  });

  it('Validation', () => {
    // README:begin
isEmail('test@example.com');           // true
isUrl('https://example.com');          // true
isUuid('550e8400-e29b-41d4-a716-446655440000'); // true
isHexColor('#ff0000');                 // true
isBase64('SGVsbG8gV29ybGQ=');          // true
isJson('{"key": "value"}');            // true
isNumeric('123.45');                   // true
isAlpha('hello');                      // true
isAlphanumeric('hello123');            // true
isEmpty('');                           // true
    // README:end
    expect(isEmail('test@example.com')).toBe(true);
    expect(isUrl('https://example.com')).toBe(true);
    expect(isUuid('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(isHexColor('#ff0000')).toBe(true);
    expect(isBase64('SGVsbG8gV29ybGQ=')).toBe(true);
    expect(isJson('{"key": "value"}')).toBe(true);
    expect(isNumeric('123.45')).toBe(true);
    expect(isAlpha('hello')).toBe(true);
    expect(isAlphanumeric('hello123')).toBe(true);
    expect(isEmpty('')).toBe(true);
  });

  it('String Manipulation', () => {
    // README:begin
reverse('hello');                      // 'olleh'
shuffle('hello');                      // 'hlelo' (random)
repeat('a', 3);                        // 'aaa'
repeat('a', 3, '-');                   // 'a-a-a'
truncate('hello world', 8);            // 'hello...'
pad('hello', 8);                       // 'hello   '
wrap('hello world test', 10);          // 'hello\nworld test'
slugify('Hello World!');               // 'hello-world'
    // README:end
    expect(reverse('hello')).toBe('olleh');
    expect([...shuffle('hello')].sort().join('')).toBe('ehllo'); // a permutation
    expect(repeat('a', 3)).toBe('aaa');
    expect(repeat('a', 3, '-')).toBe('a-a-a');
    expect(truncate('hello world', 8)).toBe('hello...');
    expect(pad('hello', 8)).toBe('hello   ');
    expect(wrap('hello world test', 10)).toBe('hello\nworld test');
    expect(slugify('Hello World!')).toBe('hello-world');
  });

  it('Encoding/Decoding', () => {
    // README:begin
encodeBase64('hello');                 // 'aGVsbG8='
decodeBase64('aGVsbG8=');              // 'hello'
encodeHex('hello');                    // '68656c6c6f'
decodeHex('68656c6c6f');               // 'hello'
encodeHtml('<div>Hello</div>');        // '&lt;div&gt;Hello&lt;&#x2F;div&gt;'
decodeHtml('&lt;div&gt;Hello&lt;/div&gt;'); // '<div>Hello</div>'
    // README:end
    expect(encodeBase64('hello')).toBe('aGVsbG8=');
    expect(decodeBase64('aGVsbG8=')).toBe('hello');
    expect(encodeHex('hello')).toBe('68656c6c6f');
    expect(decodeHex('68656c6c6f')).toBe('hello');
    expect(encodeHtml('<div>Hello</div>')).toBe('&lt;div&gt;Hello&lt;&#x2F;div&gt;');
    expect(decodeHtml('&lt;div&gt;Hello&lt;/div&gt;')).toBe('<div>Hello</div>');
  });

  it('Advanced Features', () => {
    const mathRandom = vi.spyOn(Math, 'random');
    const getRandomValues = vi.spyOn(globalThis.crypto, 'getRandomValues');
    // README:begin
similarity('hello', 'helo');           // 0.8 (similarity score)
fuzzyMatch('hello', 'helo', 0.7);      // true
soundsLike('hello', 'helo');           // true (using soundex)
findPatterns('abcabcabc');             // [{ pattern: 'abc', frequency: 3, ... }]
extractEmails('Contact test@example.com'); // ['test@example.com']
random(10);                            // 'aB3xY9mN2p' (Math.random)
random(32, { secure: true });          // crypto.getRandomValues; throws if unavailable
hash('hello', 'sha256');               // '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'
mask('secret', { unmaskedEnd: 2 });    // '****et'

// Visual formatting
toTable([['Name', 'Age'], ['John', '30']]); // ASCII table
boxify('Hello World');                 // Boxed text
progressBar(75);                       // '███████████████░░░░░ 75.0%'
    // README:end
    expect(mathRandom).toHaveBeenCalledTimes(10); // random(10)
    expect(getRandomValues).toHaveBeenCalled(); // random(32, { secure: true })

    expect(similarity('hello', 'helo')).toBe(0.8);
    expect(fuzzyMatch('hello', 'helo', 0.7)).toBe(true);
    expect(soundsLike('hello', 'helo')).toBe(true);
    expect(findPatterns('abcabcabc')[0]).toMatchObject({ pattern: 'abc', frequency: 3 });
    expect(extractEmails('Contact test@example.com')).toEqual(['test@example.com']);
    expect(random(10)).toMatch(/^[A-Za-z0-9]{10}$/);
    expect(random(32, { secure: true })).toMatch(/^[A-Za-z0-9]{32}$/);
    expect(hash('hello', 'sha256')).toBe(
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'
    );
    expect(mask('secret', { unmaskedEnd: 2 })).toBe('****et');
    expect(toTable([['Name', 'Age'], ['John', '30']])).toBe(
      ['+------+-----+', '| Name | Age |', '| John | 30  |', '+------+-----+'].join('\n')
    );
    expect(boxify('Hello World')).toBe(
      ['┌─────────────┐', '│ Hello World │', '└─────────────┘'].join('\n')
    );
    expect(progressBar(75)).toBe('███████████████░░░░░ 75.0%');

    vi.stubGlobal('crypto', undefined);
    expect(() => random(32, { secure: true })).toThrow(); // throws if unavailable
  });

  it('Plugin System', () => {
    const logs: unknown[][] = [];
    vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
      logs.push(args);
    });
    // README:begin
// Create a custom plugin
const myPlugin = createPlugin('my-plugin', '1.0.0', (core) => {
  core.extend('customMethod', (str: string) => {
    return str.toUpperCase() + '!';
  });
});

// Use the plugin
core.use(myPlugin);

// Access extended functionality
const customMethod = core.getExtension('customMethod');
if (customMethod) {
  console.log(customMethod('hello')); // 'HELLO!'
}
    // README:end
    expect(logs).toEqual([['HELLO!']]);
  });

  it('Options and Configuration', () => {
    const mathRandom = vi.spyOn(Math, 'random');
    // README:begin
// URL validation options
isUrl('example.com', {
  requireProtocol: false,
  allowUnderscore: true
});

// Truncation options
truncate('hello world', 8, {
  suffix: '…',
  preserveWords: true
});

// Slugify options
slugify('Hello World!', {
  separator: '_',
  lowercase: true,
  strict: false
});

// Random string options
random(10, {
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: false,
  excludeSimilar: true
});
    // README:end
    expect(mathRandom).toHaveBeenCalledTimes(10);
    expect(isUrl('example.com', { requireProtocol: false, allowUnderscore: true })).toBe(true);
    expect(truncate('hello world', 8, { suffix: '…', preserveWords: true })).toBe('hello…');
    expect(slugify('Hello World!', { separator: '_', lowercase: true, strict: false })).toBe(
      'hello_world'
    );
    expect(
      random(100, {
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: false,
        excludeSimilar: true,
      })
    ).toMatch(/^[A-HJ-NP-Za-km-z2-9]{100}$/); // no I, O, l, 0, 1
  });

  it('Unicode Support', () => {
    // README:begin
reverse('🚀🌍');           // '🌍🚀'
chars('👨‍👩‍👧‍👦');            // ['👨‍👩‍👧‍👦'] (single grapheme cluster)
truncate('😀😀😀😀', 4, { suffix: '…' }); // '😀…'
slugify('Café niño');      // 'cafe-nino'
slugify('Straße Øl');      // 'strasse-ol'
    // README:end
    expect(reverse('🚀🌍')).toBe('🌍🚀');
    expect(chars('👨‍👩‍👧‍👦')).toEqual(['👨‍👩‍👧‍👦']);
    expect(truncate('😀😀😀😀', 4, { suffix: '…' })).toBe('😀…');
    expect(slugify('Café niño')).toBe('cafe-nino');
    expect(slugify('Straße Øl')).toBe('strasse-ol');
    // the prose above the block
    expect(similarity('😀a', '😀b')).toBe(0.5);
  });

  it('TypeScript Support', () => {
    // README:begin
const options: TruncateOptions = {
  suffix: '...',
  preserveWords: true
};

const chainable: ChainableString = chain('hello');
    // README:end
    const slugOptions: SlugifyOptions = { separator: '_' };
    expect(truncate('hello world', 8, options)).toBe('hello...');
    expect(chainable.toUpperCase().value()).toBe('HELLO');
    expect(slugify('Hello World', slugOptions)).toBe('hello_world');
  });
});

describe('README imports', () => {
  it('every value the README imports from @oxog/string is exported', () => {
    const readme = readFileSync(readmePath, 'utf8');
    const names = [...readme.matchAll(/^import \{([^}]*)\} from '@oxog\/string';$/gm)].flatMap(
      (m) => (m[1] as string).split(',').map((name) => name.trim())
    );
    expect(names.length).toBeGreaterThan(50);
    for (const name of names) {
      expect(name in api, name).toBe(true);
    }
    // `import type { TruncateOptions, SlugifyOptions, ChainableString }` is checked by the
    // type-only import at the top of this file (npm run typecheck).
    expect(readme).toContain(
      "import type { TruncateOptions, SlugifyOptions, ChainableString } from '@oxog/string';"
    );
  });
});

describe('README drift guard', () => {
  it('every README example is reproduced verbatim in this file', () => {
    const readme = readFileSync(readmePath, 'utf8');
    const source = readFileSync(thisFile, 'utf8');
    const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();
    const reproduced = [...source.matchAll(/\/\/ README:begin\n([\s\S]*?)\/\/ README:end/g)].map(
      (m) => normalize(m[1] as string)
    );
    const blocks = [...readme.matchAll(/```typescript\n([\s\S]*?)```/g)].map((m) => m[1] as string);
    // No README block is a fragment: all of them are run above.
    for (const block of blocks) {
      const code = normalize(
        block
          .split('\n')
          .filter((line) => !line.startsWith('import '))
          .join('\n')
      );
      expect(reproduced, code.slice(0, 60)).toContain(code);
    }
    expect(blocks).toHaveLength(12);
    expect(reproduced).toHaveLength(blocks.length);
  });
});
