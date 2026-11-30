// Node 18 may not expose Web Crypto as a global; the library requires it for
// `random(..., { secure: true })`, so provide it the way an application would.
import { webcrypto } from 'crypto';

const scope = globalThis as { crypto?: unknown };
if (!scope.crypto) {
  scope.crypto = webcrypto;
}
