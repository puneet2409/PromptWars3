/** @type {import('jest').Config} */
const path = require('path');

const moduleNameMapper = {
  '^@/(.*)$': path.join('<rootDir>', '$1'),
};

module.exports = {
  projects: [
    {
      displayName: 'logic',
      preset: 'ts-jest',
      testEnvironment: 'node',
      rootDir: __dirname,
      testMatch: ['<rootDir>/__tests__/utils/**/*.test.ts', '<rootDir>/__tests__/meta/**/*.test.ts'],
      moduleNameMapper,
      transform: {
        '^.+\\.ts$': [
          'ts-jest',
          { tsconfig: { jsx: 'react-native', esModuleInterop: true, baseUrl: '.', paths: { '@/*': ['./*'] } } },
        ],
      },
    },
    {
      displayName: 'components',
      preset: 'jest-expo',
      rootDir: __dirname,
      testMatch: [
        '<rootDir>/__tests__/components/**/*.test.tsx',
        '<rootDir>/__tests__/integration/**/*.test.tsx',
      ],
      moduleNameMapper,
      setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
      transformIgnorePatterns: [
        'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)/)',
      ],
    },
  ],
  collectCoverageFrom: [
    'utils/**/*.ts',
    'context/**/*.ts',
    'constants/**/*.ts',
    'components/**/*.tsx',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
  coverageThreshold: {
    global: { branches: 75, functions: 85, lines: 85, statements: 85 },
  },
  coverageReporters: ['text', 'lcov', 'text-summary'],
};
