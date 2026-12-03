import tsPlugin from '@typescript-eslint/eslint-plugin';
import parser from '@typescript-eslint/parser';
import hooks from 'eslint-plugin-react-hooks';
import refresh from 'eslint-plugin-react-refresh';

export default [{
  files: ['src/**/*.{ts,tsx}'],
  languageOptions: { parser },
  plugins: { '@typescript-eslint': tsPlugin, 'react-hooks': hooks, 'react-refresh': refresh },
  rules: {
    ...tsPlugin.configs.recommended.rules,
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  },
}];
