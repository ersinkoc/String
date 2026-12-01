import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  // ESM dist/index.js (+ index.d.ts) and CommonJS dist/index.cjs (+ index.d.cts).
  format: ['esm', 'cjs'],
  dts: true,
  splitting: false,
  sourcemap: false,
  clean: true,
  treeshake: true,
  // Keep the syntax level of the 1.x builds (the package also runs in browsers).
  target: 'es2018',
  platform: 'neutral',
  // Class names stay as written (Str, plugin classes).
  keepNames: true,
  outDir: 'dist',
});
