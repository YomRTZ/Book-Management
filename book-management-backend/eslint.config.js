'use strict';

const js = require('@eslint/js');
const n  = require('eslint-plugin-n');

module.exports = [
  // Apply to all JS source files
  {
    files:   ['**/*.js'],
    ignores: ['node_modules/**', 'uploads/**'],

    plugins: { n },

    languageOptions: {
      ecmaVersion:   2022,
      sourceType:    'commonjs',
      globals: {
        // Node.js globals
        process:   'readonly',
        console:   'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        Buffer:    'readonly',
        module:    'readonly',
        require:   'readonly',
        exports:   'writable',
        setTimeout:  'readonly',
        clearTimeout: 'readonly',
      },
    },

    rules: {
      // ESLint recommended baseline
      ...js.configs.recommended.rules,

       // prefer graceful shutdown
      'n/no-process-exit':         'warn',
      // fs.unlink sync is used intentionally
      'n/no-sync':                 'off',
      'n/no-missing-require':      'error',
      'n/no-extraneous-require':   'error',

      // Code quality
      'no-unused-vars': ['error', {
        vars:                        'all',
        args:                        'after-used',
        argsIgnorePattern:           '^_',
        varsIgnorePattern:           '^_',
        destructuredArrayIgnorePattern: '^_',
        caughtErrors:                'all',
        caughtErrorsIgnorePattern:   '^_',
         // { title, ...rest } — title is intentionally discarded
        ignoreRestSiblings:          true,
      }],
      // use logger instead
      'no-console':            'warn',
      'no-var':                'error',
      'prefer-const':          'error',
      'eqeqeq':                ['error', 'always'],
      'no-throw-literal':      'error',
      'no-return-await':       'error',
      'require-await':         'error',
      'no-promise-executor-return': 'error',

      // Style (formatting handled by Prettier)
      'curly':                 ['error', 'all'],
      'no-multiple-empty-lines': ['error', { max: 1 }],
      'no-trailing-spaces':    'error',
      'eol-last':              ['error', 'always'],
    },
  },

  // Relax rules for test files
  {
    files: ['tests/**/*.js'],
    languageOptions: {
      globals: {
        describe:   'readonly',
        it:         'readonly',
        expect:     'readonly',
        beforeAll:  'readonly',
        afterAll:   'readonly',
        beforeEach: 'readonly',
        afterEach:  'readonly',
      },
    },
    rules: {
      'no-unused-vars':  ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      // test helpers are often async without awaits
      'require-await':   'off',
    },
  },
];
