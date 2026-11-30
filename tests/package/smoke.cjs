// Runs against the installed npm archive (see scripts/check-package.mjs).
const assert = require('node:assert/strict');
const lib = require('@oxog/string');

assert.equal(lib.toSnakeCase('XMLHttpRequest'), 'xml_http_request');
assert.equal(lib.trim('_x.', '_-.'), 'x');
assert.equal(lib.Str.maskEmail('test@example.com'), 't**t@example.com');
assert.equal(lib.hash('hello', 'md5'), '5d41402abc4b2a76b9719d911017c592');
assert.deepEqual(lib.chars('👨‍👩‍👧‍👦'), ['👨‍👩‍👧‍👦']);
assert.equal(lib.default.chain, lib.chain);
assert.equal(require('@oxog/string/package.json').name, '@oxog/string');
console.log('CJS smoke ok');
