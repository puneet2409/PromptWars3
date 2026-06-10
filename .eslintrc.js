module.exports = {
  root: true,
  extends: ['expo', 'prettier'],
  plugins: ['@typescript-eslint'],
  parser: '@typescript-eslint/parser',
  rules: {
    'no-console': 'warn',
    'no-eval': 'error',
    'no-implied-eval': 'error',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'react/jsx-no-target-blank': 'error',
  },
  ignorePatterns: ['node_modules/', 'coverage/', '.expo/', 'dist/'],
};
