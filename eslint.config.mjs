import {defineConfig, globalIgnores} from 'eslint/config';
import {fixupPluginRules} from '@eslint/compat';
import js from '@eslint/js';
import react from 'eslint-plugin-react';
import globals from 'globals';

export default defineConfig(
    globalIgnores([
        'dist/',
        'playground/'
    ]),

    {
        files: ['**/*.{js,jsx,mjs}'],
        extends: [js.configs.recommended],
        rules: {
            'no-unused-vars': ['error', {
                args: 'none',
                caughtErrors: 'none',
                varsIgnorePattern: '^_',
                ignoreRestSiblings: true
            }]
        }
    },

    {
        files: [
            '*.js',
            'test/helpers/setup.js',
            'src/tw-recolor/build.js'
        ],
        languageOptions: {
            sourceType: 'commonjs',
            globals: globals.node
        }
    },
    {
        files: ['**/*.mjs'],
        languageOptions: {
            sourceType: 'module',
            globals: globals.nodeBuiltin
        }
    },

    {
        files: ['test/**/*.{js,jsx}'],
        ignores: ['test/helpers/setup.js'],
        languageOptions: {
            sourceType: 'module',
            globals: globals.node
        },
        rules: {
            // Tests intentionally pass `let defaultState;` to reducers to get their initial state
            'no-unassigned-vars': 'off'
        }
    },

    {
        files: ['src/**/*.{js,jsx}'],
        ignores: ['src/tw-recolor/build.js'],
        languageOptions: {
            sourceType: 'module',
            globals: {
                ...globals.browser,
                process: 'readonly'
            }
        }
    },

    {
        files: ['src/**/*.jsx', 'test/**/*.jsx'],
        plugins: {
            // eslint-plugin-react still calls context methods that ESLint 10 removed
            react: fixupPluginRules(react)
        },
        languageOptions: {
            parserOptions: {
                ecmaFeatures: {
                    jsx: true
                }
            }
        },
        settings: {
            react: {
                version: '16.2'
            }
        },
        rules: {
            // Without these, no-unused-vars and no-undef don't understand JSX
            'react/jsx-uses-react': 'error',
            'react/jsx-uses-vars': 'error',
            'react/jsx-no-undef': 'error',
            'react/jsx-key': 'error',
            'react/jsx-no-duplicate-props': 'error',
            'react/react-in-jsx-scope': 'error',
            'react/no-direct-mutation-state': 'error',
            'react/require-render-return': 'error',
            'react/jsx-no-comment-textnodes': 'error',
            'react/no-danger-with-children': 'error',
            'react/no-string-refs': 'error'
        }
    }
);
