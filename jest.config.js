/**
 * Two kinds of tests:
 * - unit (*.test.ts): plain logic, run in Node with ts-jest. Fast.
 * - components (*.test.tsx): React Native components rendered with
 *   @testing-library/react-native under Expo's jest preset.
 */
const path = require('path');

const alias = { '^@/(.*)$': '<rootDir>/src/$1' };

// npm may nest expo-modules-core under expo/; jest-expo needs it at the top
// level, so resolve it the way expo does.
const expoModulesCore = path.dirname(
  require.resolve('expo-modules-core/package.json', { paths: [path.dirname(require.resolve('expo/package.json'))] }),
);

module.exports = {
  projects: [
    {
      displayName: 'unit',
      preset: 'ts-jest',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/**/*.test.ts'],
      testPathIgnorePatterns: ['/node_modules/'],
      moduleNameMapper: alias,
    },
    {
      displayName: 'components',
      preset: 'jest-expo',
      testMatch: ['<rootDir>/**/*.test.tsx'],
      testPathIgnorePatterns: ['/node_modules/'],
      moduleNameMapper: {
        ...alias,
        '^expo-modules-core$': expoModulesCore,
        '^expo-modules-core/(.*)$': `${expoModulesCore}/$1`,
      },
      setupFiles: ['<rootDir>/jest.setup.components.js'],
    },
  ],
  // The first render in a component test file compiles React Native, which on
  // a cold cache (CI) can pass Jest's 5 s default and fail a passing test.
  // Jest 29 only reads testTimeout here at the top level; inside a project
  // entry it is ignored ("Unknown option").
  testTimeout: 20000,
};
