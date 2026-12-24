import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
    {
        ignores: [
            'node_modules/**',
            'dist/**',
            'coverage/**',
            'test-results/**',
            'playwright-report/**',
            '**/*.tsbuildinfo',
        ],
    },
    {
        files: ['**/*.js'],
        ...js.configs.recommended,
        languageOptions: {
            globals: globals.node,
        },
    },
    {
        files: ['**/*.{ts,vue}'],
        extends: [
            js.configs.recommended,
            ...tseslint.configs.recommended,
            ...pluginVue.configs['flat/recommended'],
        ],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.browser,
            parserOptions: {
                parser: tseslint.parser,
            },
        },
    },
    {
        files: ['vite.config.ts', 'vitest.config.ts', 'playwright.config.ts'],
        languageOptions: {
            globals: globals.node,
        },
    },
    eslintConfigPrettier,
)
