import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'dist/**', 'coverage/**', 'next-env.d.ts']),
  {
    files: [
      'components/AppProvider/AppProvider.tsx',
      'styles/variables.scss',
      'styles/mixins.scss',
    ],
    rules: {
      // Persisted library data is loaded from localStorage after mount to avoid SSR hydration mismatches.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]);
