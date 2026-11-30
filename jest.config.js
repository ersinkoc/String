module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  setupFiles: ['<rootDir>/tests/setup.ts'],
  testMatch: [
    '**/__tests__/**/*.ts',
    '**/?(*.)+(spec|test).ts'
  ],
  transform: {
    '^.+\\.ts$': 'ts-jest'
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/types/index.ts'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    // Enforced floor; 1.0.0 measured 99.36 / 95.11 / 100 / 99.41 without src/index.ts.
    global: {
      branches: 95.5,
      functions: 100,
      lines: 99.5,
      statements: 99.5
    }
  },
  moduleFileExtensions: ['ts', 'js', 'json'],
  verbose: true
};