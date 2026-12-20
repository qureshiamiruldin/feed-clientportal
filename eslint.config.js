import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

/**
 * Clean-architecture import boundaries (FRONTEND_START §7.2):
 * - domain: plain TypeScript, imports only other domain code
 * - data: domain + core/api, never presentation or React
 * - presentation: domain + useDeps(), never data
 * - a feature never imports another feature's data or presentation
 */
const FEATURES = ['auth', 'overview', 'feed-health', 'products', 'feeds', 'rules'];
const others = (f, layers) =>
  FEATURES.filter((o) => o !== f).flatMap((o) => layers.map((l) => `@/features/${o}/${l}/**`));

const DOMAIN = [
  { group: ['react', 'react-*', 'react/*', '@tanstack/*', 'zustand', 'zod', 'sonner', 'lucide-react', '@radix-ui/*'], message: 'domain must not import React or libraries.' },
  { group: ['**/data', '**/data/**', '**/presentation', '**/presentation/**', '@/core/**', '@/mocks/**'], message: 'domain may only import other domain code.' },
];
const DATA = [
  { group: ['react', 'react-*', 'react/*', '**/presentation', '**/presentation/**', '@/core/ui/**', '@/core/router/**', '@/core/di/**'], message: 'data must not import presentation or React.' },
];
const PRESENTATION = [
  { group: ['**/data', '**/data/**'], message: 'presentation gets repositories through useDeps(), never from data/.' },
];

const boundaryRules = FEATURES.flatMap((f) => [
  { files: [`src/features/${f}/domain/**/*.ts`], rules: { 'no-restricted-imports': ['error', { patterns: DOMAIN }] } },
  {
    files: [`src/features/${f}/data/**/*.ts`],
    rules: { 'no-restricted-imports': ['error', { patterns: [...DATA, { group: others(f, ['data']), message: "Never import another feature's data." }] }] },
  },
  {
    files: [`src/features/${f}/presentation/**/*.{ts,tsx}`],
    rules: { 'no-restricted-imports': ['error', { patterns: [...PRESENTATION, { group: others(f, ['data', 'presentation']), message: "Share through core/ or another feature's domain." }] }] },
  },
]);

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'coverage'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2020, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  { files: ['src/core/**/*.tsx', 'src/test/**', '**/*.test.{ts,tsx}', '**/hooks/**', 'src/features/**/components/**'], rules: { 'react-refresh/only-export-components': 'off' } },
  ...boundaryRules,
  prettier,
);
