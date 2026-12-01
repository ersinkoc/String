import { oxogConfig } from './eslint.base.mjs';

// Browser globals: src/core/encoding.ts uses btoa/atob/TextEncoder when present.
export default [...oxogConfig({ browser: true })];
