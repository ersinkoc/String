import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    // Node 18 may lack a global Web Crypto; see tests/setup.ts.
    setupFiles: ['tests/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.d.ts', 'src/types/index.ts'],
      reporter: ['text', 'lcov', 'html'],
      // Enforced by `npm run test:coverage`; the 1.x jest thresholds.
      thresholds: {
        branches: 95.5,
        functions: 100,
        lines: 99.5,
        statements: 99.5,
      },
    },
  },
});
