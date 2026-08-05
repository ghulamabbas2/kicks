import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  // Ignore build artifacts
  {
    ignores: ['**/dist/**', '**/build/**', '**/node_modules/**', '**/coverage/**'],
  },

  // Base JS + TS recommended rules for all source files
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // Server (Node) sources
  {
    files: ['server/**/*.{ts,js}'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },

  // Shared sources (platform-agnostic)
  {
    files: ['shared/**/*.{ts,js}'],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
  },

  // Client (React + browser) sources
  {
    files: ['client/**/*.{ts,tsx}'],
    languageOptions: {
      globals: { ...globals.browser },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },

  // Turn off rules that conflict with Prettier — keep last
  prettier,
);
