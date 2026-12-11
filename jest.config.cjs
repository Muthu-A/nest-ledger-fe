module.exports = {
  projects: [
    {
      displayName: 'unit',
      preset: 'ts-jest/presets/default-esm',
      testEnvironment: 'node',
      extensionsToTreatAsEsm: ['.ts', '.tsx'],
      testMatch: ['**/src/tests/unit/**/*.test.(ts|js)'],
      transform: {
        '^.+\\.tsx?$': ['ts-jest', { useESM: true, tsconfig: '<rootDir>/tsconfig.app.json' }],
      },
      moduleFileExtensions: ['ts', 'js', 'json', 'node'],
    },
    {
      displayName: 'integration',
      preset: 'ts-jest/presets/default-esm',
      testEnvironment: 'node',
      extensionsToTreatAsEsm: ['.ts', '.tsx'],
      testMatch: ['**/src/tests/integration/**/*.test.(ts|js)'],
      setupFilesAfterEnv: ['<rootDir>/src/tests/setupTests.js'],
      transform: {
        '^.+\\.tsx?$': ['ts-jest', { useESM: true, tsconfig: '<rootDir>/tsconfig.app.json' }],
      },
      moduleFileExtensions: ['ts', 'js', 'json', 'node'],
    },
  ],
}
