// Jest unit-test runner (see docs/testing.md). ts-jest compiles the TypeScript
// specs in-place, ESM to match the workspaces' "type": "module". Covers the
// pure functions, services, and Zod schemas across shared/, server/, and client/.
/** @type {import('jest').Config} */
export default {
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'node',
  extensionsToTreatAsEsm: ['.ts'],
  roots: ['<rootDir>/shared', '<rootDir>/server', '<rootDir>/client'],
  testMatch: ['**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  setupFiles: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    // @kicks/shared is consumed from dist in the app; in tests point it at source
    // so specs run without a prior build.
    '^@kicks/shared$': '<rootDir>/shared/src/index.ts',
    // Client "@" alias -> client/src (mirrors vite.config.ts / tsconfig).
    '^@/(.*)$': '<rootDir>/client/src/$1',
    // Strip the ".js" from relative ESM imports so ts-jest resolves the ".ts" source.
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        useESM: true,
        // Emit ESM (default would be CommonJS) and allow default imports of CJS
        // libs like jsonwebtoken/bcrypt; the app tsconfigs aren't used here.
        // isolatedModules keeps this transpile-only, skipping the workspaces'
        // strict unused-var diagnostics for specs.
        tsconfig: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          esModuleInterop: true,
          verbatimModuleSyntax: false,
          isolatedModules: true,
        },
      },
    ],
  },
};
