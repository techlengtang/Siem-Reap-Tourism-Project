import { describe, expect, it } from 'vitest'

import { ConfigError, resolvePublicEnv } from '@/config/env'

describe('public environment', () => {
    it('defaults to API mode and the documented relative base', () => {
        expect(resolvePublicEnv({}, false)).toEqual({
            apiBaseUrl: '/api/v1',
            dataMode: 'api',
            isProduction: false,
        })
    })

    it('accepts explicit API mode and a trailing base slash', () => {
        expect(
            resolvePublicEnv({ VITE_DATA_MODE: 'api', VITE_API_BASE_URL: '/api/v1/' }, true),
        ).toEqual({ apiBaseUrl: '/api/v1', dataMode: 'api', isProduction: true })
    })

    it('allows the controlled mock only in development', () => {
        expect(resolvePublicEnv({ VITE_DATA_MODE: 'mock' }, false).dataMode).toBe('mock')
        expect(() => resolvePublicEnv({ VITE_DATA_MODE: 'mock' }, true)).toThrow(ConfigError)
    })

    it.each(['other', 'MOCK', null, 1])('rejects invalid mode %s', (mode) => {
        expect(() => resolvePublicEnv({ VITE_DATA_MODE: mode }, false)).toThrow(ConfigError)
    })

    it('accepts an HTTPS backend URL and localhost HTTP in development', () => {
        expect(
            resolvePublicEnv({ VITE_API_BASE_URL: 'https://api.example.test/api/v1/' }, true)
                .apiBaseUrl,
        ).toBe('https://api.example.test/api/v1')
        expect(
            resolvePublicEnv({ VITE_API_BASE_URL: 'http://127.0.0.1:8000/api/v1' }, false)
                .apiBaseUrl,
        ).toBe('http://127.0.0.1:8000/api/v1')
    })

    it.each([
        'javascript:alert(1)',
        'ftp://api.example.test/api/v1',
        'https://user:secret@api.example.test/api/v1',
        'https://api.example.test/api/v1?q=private',
        'https://api.example.test/api/v1#fragment',
        '/api/v1/api/v1',
        'https://api.example.test/other',
    ])('rejects unsafe or incorrect base %s', (base) => {
        expect(() => resolvePublicEnv({ VITE_API_BASE_URL: base }, false)).toThrow(ConfigError)
    })

    it('rejects non-local HTTP in all modes and local HTTP in production', () => {
        expect(() =>
            resolvePublicEnv({ VITE_API_BASE_URL: 'http://api.example.test/api/v1' }, false),
        ).toThrow(ConfigError)
        expect(() =>
            resolvePublicEnv({ VITE_API_BASE_URL: 'http://localhost:8000/api/v1' }, true),
        ).toThrow(ConfigError)
    })
})
