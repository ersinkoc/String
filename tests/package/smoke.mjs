// Runs against the installed npm archive (see scripts/check-package.mjs).
import assert from 'node:assert/strict';
import lib, {
  chain,
  Str,
  toCamelCase,
  slugify,
  truncate,
  hash,
  decodeBase64,
  encodeBase64,
  core,
  createPlugin,
} from '@oxog/string';

assert.equal(chain('  Hello WORLD  ').trim().toLowerCase().toCamelCase().value(), 'helloWorld');
assert.equal(
  chain('<p>Café & Restaurant</p>').stripHtml().removeAccents().slugify({ separator: '_' }).value(),
  'cafe_restaurant'
);
assert.equal(toCamelCase('XMLHttpRequest'), 'xmlHttpRequest');
assert.equal(slugify('Straße Øl'), 'strasse-ol');
assert.equal(truncate('😀😀😀😀', 4, { suffix: '…' }), '😀…');
assert.equal(
  hash('hello', 'sha256'),
  '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'
);
assert.equal(decodeBase64(encodeBase64('héllo 😀')), 'héllo 😀');
// `secure: true` needs global Web Crypto (Node 19+); on Node 18 it throws, as documented.
if (globalThis.crypto?.getRandomValues) assert.equal(Str.random(12, { secure: true }).length, 12);
else
  assert.throws(
    () => Str.random(12, { secure: true }),
    /needs globalThis\.crypto\.getRandomValues/
  );
assert.equal(lib.chain, chain);
core.use(
  createPlugin('smoke-esm', '1.0.0', (c) => c.extend('shout', (s) => s.toUpperCase() + '!'))
);
assert.equal(core.getExtension('shout')('hi'), 'HI!');
console.log('ESM smoke ok');
