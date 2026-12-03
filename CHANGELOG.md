# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.2] - 2026-12-03

### Fixed

- `getStringWidth()` (and so `wrap`, `toTable` and `boxify`, which measure with it) counted a no-break space (U+00A0) as 0 columns and zero-width characters (zero width space, BOM, word joiner, a lone combining mark) as 1. They now count 1 and 0 columns, as in `wcwidth`; the soft hyphen stays at 1.
- `isAlpha(str, locale)` and `isAlphanumeric(str, locale)` threw `TypeError: regex.test is not a function` when `locale` was the name of an `Object.prototype` member (`toString`, `constructor`, ...). Such names are now unknown locales and use the default (English) check, like any other unknown locale.

## [1.3.1] - 2026-12-02

### Documentation

- **README examples are now tested.** `tests/readme/readme-examples.test.ts` runs every
  TypeScript block of the README and checks the results its comments claim; a drift guard
  fails when a block changes without the test. Blocks that used functions they did not
  import now import them: `hash` in *Advanced Features*, `chain` in *TypeScript Support*,
  and the *Options and Configuration* and *Unicode Support* blocks gained their import lines.
- The README feature list no longer quotes a test count, which went stale (it said 650);
  it states the enforced coverage thresholds instead.

## [1.3.0] - 2026-12-02

### Fixed

- **`extractUrls` kept the punctuation that ends a sentence.** `'See https://example.com.'`
  gave `'https://example.com.'` and `'(see https://x.com/a)'` gave `'https://x.com/a)'`.
  Like GitHub's autolinker, trailing `? ! . , : * _ ~` and a closing `)` without a matching
  `(` in the URL are now dropped; balanced parentheses such as
  `https://en.wikipedia.org/wiki/Foo_(bar)` are kept.
- **`similarity`, `fuzzyMatch` and `levenshteinDistance` counted UTF-16 code units**, so an
  emoji was two characters (`similarity('😀a', '😀b')` was `0.667`,
  `levenshteinDistance('🚀', '🌍')` was `2`). Every similarity algorithm (`levenshtein`,
  `jaro`, `cosine`) now compares code points: `0.5` and `1`. Results for text without
  astral characters are unchanged.
- **`repeat` failed with `RangeError: Invalid array length` for `NaN` and fractional counts**
  (and reported `Infinity` as exceeding the maximum). Counts that are not integers now throw
  `RangeError: Count must be a non-negative integer, got <count>`.
- **`stripAnsi` removed only colour codes (SGR).** Cursor movement, erase, private-mode
  (`ESC[?25l`), 8-bit CSI and OSC sequences (window titles, `ESC]8` hyperlinks) were left in
  the text. It now removes every ANSI escape sequence (the pattern of the `ansi-regex`
  package).
- **`wrap(str, width, { cut: true })` did not break long words after the first word of a
  line.** A word longer than the width was cut only when it started the text or paragraph;
  after another word it was moved to its own line whole (`wrap('a bbbbbbbbbb', 4, { cut: true })`
  returned `'a\nbbbbbbbbbb'`). It is now cut there too: `'a\nbbbb\nbbbb\nbb'`.
- **`slugify` with a Turkish or Azerbaijani `locale` dropped `I` and `İ`.** The text was
  transliterated before it was lowercased, so the `ı` produced by the locale rules was
  removed as a non-ASCII character (`slugify('ISTANBUL İzmir', { locale: 'tr' })` returned
  `'stanbul-zmir'`). It is now lowercased first: `'istanbul-izmir'`. Results without a
  locale are unchanged.
- **`maskEmail` returned one- and two-character local parts unmasked**
  (`maskEmail('ab@example.com')` returned `'ab@example.com'`). The first and last characters
  are kept only when at least one character between them is masked: `'a@x.com'` →
  `'*@x.com'`, `'ab@x.com'` → `'a*@x.com'`; longer addresses are masked as before.

## [1.2.0] - 2026-12-02

### Changed
- The package is now `"type": "module"`. The ESM build moved from `dist/index.mjs` to
  `dist/index.js` (types `dist/index.d.ts`) and the CommonJS build from `dist/index.js`
  to `dist/index.cjs` (types `dist/index.d.cts`); `main`, `module` and `types` point to
  the new files. `import` and `require` of `@oxog/string` resolve through `exports` as
  before and expose the same exports. Tools that ignore `exports` and load
  `dist/index.js` directly now get the ESM build.
- Class names are kept in the bundles (`keepNames`).

### Internal
- Tests run on vitest 4 instead of jest (every test kept, coverage thresholds
  unchanged; two tests added for the wide-character widths and the fallback without
  `Intl.Segmenter`). Lint is ESLint 10 with typescript-eslint recommended-type-checked
  (it was ESLint's basic rules only); the fixes are type-only apart from a block around
  one `case`. Tooling follows the shared @oxog standard (managed CI, Trusted Publishing
  release workflow, packed-archive checks with publint and Are The Types Wrong).
- The CommonJS examples and the benchmark were renamed to `.cjs`.
- Tooling: adopted oxog-standard.

## [1.1.1] - 2026-12-01

### Fixed

- **`truncate` on long strings was slow.** It split the whole input into grapheme
  clusters before keeping the prefix, so its cost grew with the input length rather than
  the result length: truncating a 130 KB string to 1000 characters took about 2 seconds
  on Node 18/20 (15 ms on Node 24), and a 2 MB string about 200 ms on Node 24. It now
  stops segmenting once the prefix is complete (2 ms / 5 ms on Node 24). The result is
  unchanged: grapheme clusters are still never cut.

## [1.1.0] - 2026-11-30

First release since 1.0.0. It also ships the audit fixes committed between October and
December 2025 that were never published. Those added the `secure` option to `random()` and
new input limits that now throw where 1.0.0 did not: `repeat` count > 1 000 000, `pad`/`random`/
`generatePronounceable` length > 1 000 000, negative `random`/`generatePronounceable`/`truncate` lengths, `pad` with an
empty fill, `wrap` width ≤ 0 or indent ≥ width, `progressBar` width ≤ 0 or > 10 000,
`findPatterns` on strings over 1000 characters or `minLength` < 1, `generateFromPattern` patterns
over 100 000 characters, `isEmpty` on non-strings, and `decodeHex` on odd-length or non-hex input.

### Fixed

- **ESM import was broken**: `import ... from '@oxog/string'` failed with `ERR_MODULE_NOT_FOUND`
  because the ESM build used extensionless relative imports. The package is now bundled into
  `dist/index.mjs` (ESM) and `dist/index.js` (CommonJS) with matching type declarations.
- `trim`/`trimStart`/`trimEnd` with custom characters treated them as a regex character class:
  `trim(s, '_-.')` threw `Range out of order`, `trim(s, 'a-z')` stripped every lowercase letter,
  emoji were split into lone surrogates, and long runs took quadratic time. Characters are now
  matched literally, per code point, in linear time.
- `truncate`, `pad`, `mask` and `random({ customCharset })` could split surrogate pairs (and
  `truncate` ZWJ emoji / combining marks), producing invalid strings. `truncate` cuts on grapheme
  boundaries; `pad`, `mask` and `random` work per code point.
- Case conversion dropped non-ASCII letters (`toSnakeCase('café')` → `'caf'`) and mangled
  upper-case input and acronyms (`toCamelCase('HELLO_WORLD')` → `'hELLOWORLD'`,
  `toSnakeCase('XMLHttpRequest')` → `'xmlhttp_request'`).
- `toTitleCase(str, 'tr')` lower-cased without the locale (`'İSTANBUL'` → `'İ̇stanbul'` with a
  double dot) and collapsed line breaks and repeated spaces.
- `hash(str, 'md5' | 'sha1' | 'sha256')` returned a 32-bit checksum and logged a warning on every
  call. It now returns real MD5 / SHA-1 / SHA-256 hex digests of the UTF-8 bytes, identical to
  Node's `crypto.createHash`, without logging.
- `random(n, { secure: true })` silently fell back to `Math.random()` when `globalThis.crypto` is
  missing (Node 14/16, and Node 18 without global Web Crypto). It now throws instead.
- `mask()` with a negative `unmaskedStart`/`unmaskedEnd` revealed most of the input
  (`'abcdef'` → `'abcd********'`); it now throws a `RangeError`.
- `slugify` did not escape the separator when trimming (`separator: 's'` built `/^\s+/`), mishandled
  multi-character separators, and dropped `ß`, `ø`, `ł`, `æ`, `đ`, `þ`, ... (`'Straße'` → `'strae'`).
- `soundex` did not follow the Soundex rules (`Pfister` → `P123`, `Tymczak` → `T520`,
  `Honeyman` → `H500`; now `P236`, `T522`, `H555`). Accented letters are folded first.
- Quadratic-time regexes: `stripHtml` on unterminated tags (`'<'.repeat(50000)` took ~2.7 s) and
  `extractEmails` on long dotted input (~2.3 s) now run in linear time. `extractEmails` no longer
  accepts `|` in the top-level domain.
- `levenshteinDistance`/`similarity` allocated a full n×m matrix (~800 MB for two 8000-character
  strings); they now use two rows.
- `isEmoji`/`stripEmojis` treated all of U+2000–U+3300 as emoji, so `'—'`, `'…'`, `'€'` and arrows
  were removed; flags and skin-tone sequences are now removed whole.
- `toTable` dropped cells from short rows and mis-aligned CJK text; `boxify` mis-aligned CJK text.
  Both measure terminal column width; emoji count as two columns in `getStringWidth`.
- `progressBar(NaN)` printed `NaN%`; it now shows `0.0%`.
- The colour plugin's `colorize(str, 'constructor')` inserted `Object`'s source text.
- Without `Buffer` (browsers), `decodeBase64` turned a decoded `%41` into `A`, and the pure
  JavaScript fallback produced wrong padding (`'a'` → `'YQAA'`).
- `wrap` merged paragraphs (existing line breaks were discarded) and accepted `NaN` as a width.

### Added

- `random(length, { secure: true })` (from the unreleased audit fixes; see above for the 1.1.0 behaviour).
- `"./package.json"` export, separate ESM (`index.d.mts`) and CommonJS (`index.d.ts`) type
  declarations, and `sideEffects: false`.
- `StringCore.getExtension()` in the plugin interface type, so plugins can call other plugins'
  extensions without casts.

### Changed

- Case conversion splits words on separators, camelCase humps and acronyms, and lower-cases the
  remaining letters: `toCamelCase('XMLHttpRequest')` is now `'xmlHttpRequest'`,
  `toPascalCase('XMLHttpRequest')` is `'XmlHttpRequest'`, `toCamelCase('helloWORLD')` is `'helloWorld'`.
- `hash()` output changed completely (real digests instead of a checksum).
- `wrap()` keeps existing line breaks; `toTitleCase()` keeps the original whitespace.
- `truncate()` and `wrap()` throw for `NaN` lengths/widths.
- Minimum Node.js version is 18 (`engines`); the build targets ES2018.
- Build switched from `tsc` (separate `dist/cjs`, `dist/esm`, `dist/types` trees) to a bundled
  `tsup` build. Deep imports into `dist/cjs/...` or `dist/esm/...` no longer exist.

### Deprecated

- `WrapOptions.break` and `WrapOptions.width` never had any effect; use `cut` and the `width`
  argument instead.

## [1.0.0] - 2025-07-20

### Added

#### Core Features
- **Case Transformations**: toCamelCase, toPascalCase, toSnakeCase, toKebabCase, toConstantCase, toTitleCase, toSentenceCase
- **String Cleaning**: trim variants, removeExtraSpaces, normalizeWhitespace, removeNonPrintable, stripHtml, stripAnsi, removeAccents
- **Validation**: isEmail, isUrl, isUuid, isHexColor, isBase64, isJson, isNumeric, isAlpha, isAlphanumeric, isEmpty
- **Search & Analysis**: contains, count, indexOfAll, words, chars, codePoints, graphemes
- **Manipulation**: reverse, shuffle, repeat, truncate, pad, wrap, slugify
- **Encoding/Decoding**: Base64, hex, HTML, URI encoding/decoding with pure JavaScript implementations

#### Advanced Features
- **String Similarity**: Levenshtein distance, Jaro distance, cosine similarity
- **Fuzzy Matching**: configurable threshold-based matching
- **Sound Matching**: Soundex and Metaphone algorithms
- **Pattern Detection**: findPatterns, isRepeating functions
- **Data Extraction**: extractEmails, extractUrls, extractNumbers
- **String Generation**: random strings, pronounceable strings, pattern-based generation
- **Security**: mask, maskEmail, maskCreditCard, hash functions (MD5, SHA1, SHA256)
- **Visual Formatting**: toTable, boxify, progressBar

#### Plugin System
- Extensible plugin architecture with core.use() and core.extend()
- Built-in plugins for locale operations, color formatting, and math operations
- Type-safe plugin development with IStringPlugin interface

#### API Design
- **Functional API**: Import individual functions
- **Chainable API**: Fluent interface with chain() function
- **Static Class API**: Str.methodName() syntax

#### Technical Features
- **Zero Dependencies**: Pure JavaScript implementation
- **TypeScript Support**: Full type definitions with strict mode
- **Dual Module Support**: CommonJS and ESM builds
- **Unicode Support**: Proper handling of emojis, grapheme clusters, international characters
- **Locale Support**: Intl API integration for locale-aware operations
- **Performance**: Optimized algorithms (Boyer-Moore search, efficient string operations)
- **Tree Shaking**: Modular exports for optimal bundle size

#### Development & Quality
- **100% Test Coverage**: Comprehensive Jest test suite with 130+ tests
- **TypeScript Strict Mode**: Maximum type safety
- **ESLint Configuration**: Code quality enforcement
- **Cross-platform**: Node.js 14+ and modern browser support
- **Documentation**: Comprehensive README with examples
- **Examples**: JavaScript and TypeScript usage examples

### Technical Details
- Built with TypeScript 5.0+
- Tested with Jest 29+
- Supports Node.js 14+ and modern browsers
- Zero runtime dependencies
- Full CommonJS and ESM compatibility
- Tree-shakeable exports
- Comprehensive TypeScript definitions

### Package Structure
```
dist/
├── cjs/          # CommonJS build
├── esm/          # ES Modules build
└── types/        # TypeScript definitions
```

[1.0.0]: https://github.com/ersinkoc/string/releases/tag/v1.0.0