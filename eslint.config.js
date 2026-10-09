// Flat-config migration (ESLint 10 dropped .eslintrc support) — replaces the
// legacy .eslintrc.cjs. Scope: the root pivot app (src/ + vite.config.ts).
// web/ is a self-contained package with its own eslint.config.js — ignored here.
import js from '@eslint/js';
import globals from 'globals';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

const tsRecommendedRules = Object.assign(
  {},
  ...tsPlugin.configs['flat/recommended']
    .filter((config) => config.rules)
    .map((config) => config.rules),
);

export default [
  {
    ignores: ['dist/**', 'web/**', 'Archive/**'],
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        ...globals.browser,
        ...globals.es2020,
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...tsRecommendedRules,
      ...reactHooks.configs.recommended.rules,
      // no-undef cannot see TypeScript's type space (flags DOM type names as
      // undefined). Undefined names are tsc's job — enforced by the `tsc` step
      // in `npm run build`, which is gated in CI. Same override
      // typescript-eslint's own recommended preset applies.
      'no-undef': 'off',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
];
