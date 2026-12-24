export type DataMode = 'api' | 'mock'

export interface PublicEnv {
    apiBaseUrl: string
    dataMode: DataMode
    isProduction: boolean
}

export class ConfigError extends Error {
    constructor(message: string) {
        super(message)
        this.name = 'ConfigError'
    }
}

function resolveApiBaseUrl(value: unknown, isProduction: boolean): string {
    if (value === undefined || value === '') {
        return '/api/v1'
    }

    if (typeof value !== 'string') {
        throw new ConfigError('VITE_API_BASE_URL must be a URL string.')
    }

    if (value === '/api/v1' || value === '/api/v1/') {
        return '/api/v1'
    }

    let url: URL

    try {
        url = new URL(value)
    } catch {
        throw new ConfigError('VITE_API_BASE_URL must use the documented /api/v1 path.')
    }

    const isLocalHost = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    const validProtocol =
        url.protocol === 'https:' || (!isProduction && isLocalHost && url.protocol === 'http:')

    if (
        !validProtocol ||
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        !['/api/v1', '/api/v1/'].includes(url.pathname)
    ) {
        throw new ConfigError('VITE_API_BASE_URL must be a safe URL ending in /api/v1.')
    }

    return `${url.origin}/api/v1`
}

export function resolvePublicEnv(raw: Record<string, unknown>, isProduction: boolean): PublicEnv {
    const mode =
        raw.VITE_DATA_MODE === undefined || raw.VITE_DATA_MODE === '' ? 'api' : raw.VITE_DATA_MODE

    if (mode !== 'api' && mode !== 'mock') {
        throw new ConfigError('VITE_DATA_MODE must be api or mock.')
    }

    if (isProduction && mode === 'mock') {
        throw new ConfigError('Production builds cannot use mock data mode.')
    }

    return {
        apiBaseUrl: resolveApiBaseUrl(raw.VITE_API_BASE_URL, isProduction),
        dataMode: mode,
        isProduction,
    }
}
