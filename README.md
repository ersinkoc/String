# @oxog/string

**🚀 The Ultimate String Manipulation Library**

A comprehensive, high-performance string utility library with zero dependencies. Featuring 80+ functions, three API styles, advanced algorithms, and complete Unicode support.

[![npm version](https://badge.fury.io/js/@oxog/string.svg)](https://badge.fury.io/js/@oxog/string)
[![Downloads](https://img.shields.io/npm/dm/@oxog/string.svg)](https://npmjs.org/package/@oxog/string)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)
[![CI](https://github.com/ersinkoc/String/actions/workflows/ci.yml/badge.svg)](https://github.com/ersinkoc/String/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/@oxog/string.svg)](https://bundlephobia.com/package/@oxog/string)

## ✨ Key Features

- 🚀 **Zero Dependencies** - Pure JavaScript implementation, no external dependencies
- 📦 **Three API Styles** - Functional, chainable, and static class interfaces  
- 🔧 **Plugin Architecture** - Extensible system for custom functionality
- 🌍 **Unicode Aware** - Grapheme-aware reverse/truncate/chars, emoji-safe trim/pad/mask, non-ASCII letters kept in case conversion
- 📝 **Complete TypeScript Support** - Full type definitions and IntelliSense
- 🔄 **Dual Module Format** - CommonJS and ESM support for all environments
- ✅ **Well Tested** - Coverage thresholds enforced on every check (at least 99.5% of lines and 95.5% of branches), and every README example runs as a test
- 🎯 **Tree-Shakeable** - Import only what you need, optimized bundle size
- ⚡ **High Performance** - Optimized algorithms including Boyer-Moore string search
- 🛡️ **Security Features** - Built-in masking, encoding, and sanitization utilities
- 🌐 **Internationalization** - Locale-aware functions and accent normalization
- 📊 **Advanced Analytics** - String similarity, pattern detection, and fuzzy matching

## 📦 Installation

```bash
# npm
npm install @oxog/string

# yarn
yarn add @oxog/string

# pnpm
pnpm add @oxog/string
```

## 🚀 Quick Start

Choose your preferred API style and start using @oxog/string immediately:

### 🔗 Chainable API (Recommended)

Perfect for multiple transformations in sequence:

```typescript
import { chain } from '@oxog/string';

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
```

### ⚡ Functional API

Import individual functions for optimal tree-shaking:

```typescript
import { toCamelCase, isEmail, reverse, similarity } from '@oxog/string';

toCamelCase('hello-world');        // 'helloWorld'
isEmail('test@example.com');       // true
reverse('hello');                  // 'olleh'
similarity('hello', 'helo');       // 0.8
```

### 🏗️ Static Class API

Use the unified Str class for consistent API access:

```typescript
import { Str } from '@oxog/string';

Str.toCamelCase('hello-world');    // 'helloWorld'
Str.maskEmail('test@example.com'); // 't**t@example.com'
Str.random(10);                    // 'aB3xY9mN2p'
Str.boxify('Hello World!');        // ┌──────────────┐
                                   // │ Hello World! │
                                   // └──────────────┘
```

## API Reference

### Case Transformations

```typescript
import { toCamelCase, toPascalCase, toSnakeCase, toKebabCase, toConstantCase, toTitleCase, toSentenceCase } from '@oxog/string';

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
```

### Validation

```typescript
import { isEmail, isUrl, isUuid, isHexColor, isBase64, isJson, isNumeric, isAlpha, isAlphanumeric, isEmpty } from '@oxog/string';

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
```

### String Manipulation

```typescript
import { reverse, shuffle, repeat, truncate, pad, wrap, slugify } from '@oxog/string';

reverse('hello');                      // 'olleh'
shuffle('hello');                      // 'hlelo' (random)
repeat('a', 3);                        // 'aaa'
repeat('a', 3, '-');                   // 'a-a-a'
truncate('hello world', 8);            // 'hello...'
pad('hello', 8);                       // 'hello   '
wrap('hello world test', 10);          // 'hello\nworld test'
slugify('Hello World!');               // 'hello-world'
```

### Encoding/Decoding

```typescript
import { encodeBase64, decodeBase64, encodeHex, decodeHex, encodeHtml, decodeHtml, encodeUri, decodeUri } from '@oxog/string';

encodeBase64('hello');                 // 'aGVsbG8='
decodeBase64('aGVsbG8=');              // 'hello'
encodeHex('hello');                    // '68656c6c6f'
decodeHex('68656c6c6f');               // 'hello'
encodeHtml('<div>Hello</div>');        // '&lt;div&gt;Hello&lt;&#x2F;div&gt;'
decodeHtml('&lt;div&gt;Hello&lt;/div&gt;'); // '<div>Hello</div>'
```

### Advanced Features

```typescript
import { similarity, fuzzyMatch, soundsLike, findPatterns, extractEmails, random, hash, mask, toTable, boxify, progressBar } from '@oxog/string';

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
```

### Plugin System

```typescript
import { core, createPlugin } from '@oxog/string';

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
```

## Options and Configuration

Many functions accept options objects for customization:

```typescript
import { isUrl, truncate, slugify, random } from '@oxog/string';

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
```

## Unicode Support

Grapheme-aware functions (`reverse`, `truncate`, `chars`, `graphemes`, `shuffle`, `wrap`) use
`Intl.Segmenter` and fall back to code points where it is missing. `trim`, `pad`, `mask` and
`random({ customCharset })` work on whole code points, so emoji are never split into lone
surrogates. Lengths passed to `truncate` and `pad` are UTF-16 code units, as in
`String.prototype`; a cut that would land inside a grapheme moves back to the previous boundary.
`similarity`, `fuzzyMatch`, `levenshteinDistance`, `jaroDistance` and `cosineDistance` compare
code points, so an emoji counts as one character (`similarity('😀a', '😀b')` is `0.5`).

```typescript
import { reverse, chars, truncate, slugify } from '@oxog/string';

reverse('🚀🌍');           // '🌍🚀'
chars('👨‍👩‍👧‍👦');            // ['👨‍👩‍👧‍👦'] (single grapheme cluster)
truncate('😀😀😀😀', 4, { suffix: '…' }); // '😀…'
slugify('Café niño');      // 'cafe-nino'
slugify('Straße Øl');      // 'strasse-ol'
```

`slugify` produces ASCII slugs: letters from non-Latin scripts (Cyrillic, Greek, CJK, ...)
are removed rather than transliterated.

## Security Notes

- `random()` uses `Math.random()` unless you pass `secure: true`, which uses
  `crypto.getRandomValues` and throws instead of silently degrading when Web Crypto is missing.
  `generatePronounceable`, `generateFromPattern` and `shuffle` always use `Math.random()`.
- `hash()` computes real MD5 / SHA-1 / SHA-256 digests (since 1.1.0). None of them is a
  password hash, and MD5/SHA-1 are not collision resistant.
- `stripHtml()` extracts text; it is not an HTML sanitizer. Use `encodeHtml()` to escape
  untrusted text for HTML, or a sanitizer such as DOMPurify for markup.

## TypeScript Support

Full TypeScript definitions are included:

```typescript
import { chain } from '@oxog/string';
import type { TruncateOptions, SlugifyOptions, ChainableString } from '@oxog/string';

const options: TruncateOptions = {
  suffix: '...',
  preserveWords: true
};

const chainable: ChainableString = chain('hello');
```

## Browser Support

Works in all modern browsers and Node.js environments:

- Node.js 18+ (`random({ secure: true })` needs global Web Crypto: Node.js 19+, or Node.js 18 when `globalThis.crypto` is available)
- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+

## Performance

Optimized algorithms and implementations:

- Boyer-Moore string searching
- Efficient Unicode handling
- Tree-shakeable imports

## 📚 Examples & Documentation

Explore comprehensive examples and documentation:

### Example Files
- 📋 [Comprehensive Examples](./examples/comprehensive.cjs) - All 80+ functions demonstrated
- 🏗️ [Basic Usage](./examples/basic-usage.cjs) - Getting started guide
- 📝 [TypeScript Usage](./examples/typescript-usage.ts) - Type-safe implementations
- 🔌 [Plugin Development](./examples/plugin-development.cjs) - Custom plugin creation
- ⚡ [Performance Benchmarks](./examples/performance.cjs) - Performance comparisons
- 🌐 [Real-World Usage](./examples/real-world-usage.cjs) - Practical applications

### Additional Documentation
- 📖 [Complete API Reference](./docs/API.md) - Detailed function documentation

## License

MIT © Ersin KOÇ

## Contributing

Contributions are welcome! Please read our [Contributing Guide](./CONTRIBUTING.md) for details.

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for release history.