import axios from 'axios'
import { describe, expect, it } from 'vitest'

import { ConfigError } from '@/config/env'
import { normalizeApiError, ServiceError } from '@/services/apiError'

function httpError(status: number, data: unknown, headers = {}) {
    return new axios.AxiosError('Backend error', 'ERR_BAD_RESPONSE', undefined, undefined, {
        data,
        status,
        statusText: 'Error',
        headers,
        config: { headers: new axios.AxiosHeaders() },
    })
}

describe('service error normalization', () => {
    it('distinguishes a network failure without inventing HTTP metadata', () => {
        const error = normalizeApiError(new axios.AxiosError('offline', 'ERR_NETWORK'))
        expect(error.kind).toBe('network')
        expect(error.httpStatus).toBeUndefined()
        expect(error.requestId).toBeUndefined()
        expect(error.retryable).toBe(true)
        expect(error.message).toContain('Please try again.')
    })

    it.each(['ECONNABORTED', 'ETIMEDOUT'])('recognizes timeout code %s', (code) => {
        expect(normalizeApiError(new axios.AxiosError('timeout', code))).toMatchObject({
            kind: 'timeout',
            retryable: true,
        })
    })

    it('keeps cancellation separate from network errors', () => {
        expect(normalizeApiError(new axios.CanceledError()).kind).toBe('cancelled')
    })

    it('preserves documented code, status, request ID, and restricted retryability', () => {
        const error = normalizeApiError(
            httpError(503, {
                error: {
                    code: 'TEMPORARY_UNAVAILABLE',
                    message: '<script>untrusted</script>',
                    request_id: 'request-1',
                    retryable: true,
                },
            }),
        )
        expect(error).toMatchObject({
            kind: 'http',
            code: 'TEMPORARY_UNAVAILABLE',
            httpStatus: 503,
            requestId: 'request-1',
            retryable: true,
        })
        expect(error.message).not.toContain('<script>')
    })

    it('preserves safe structured validation details without leaking untrusted values', () => {
        const error = normalizeApiError(
            httpError(422, {
                error: {
                    code: 'INVALID_BOOLEAN_QUERY',
                    message: 'Add a term after AND.',
                    request_id: 'request-boolean',
                    retryable: false,
                    details: [
                        { field: 'q', reason: 'missing_operand', position: 10 },
                        { field: 'q', reason: '<script>bad</script>', position: -1 },
                        { field: 'private', reason: 'bad', position: 'secret' },
                    ],
                },
            }),
        )
        expect(error.details).toEqual([{ field: 'q', reason: 'missing_operand', position: 10 }])
    })

    it('does not retry a documented validation failure', () => {
        const error = normalizeApiError(
            httpError(422, {
                error: {
                    code: 'INVALID_PARAMETER',
                    message: 'Bad input',
                    request_id: 'request-2',
                    retryable: true,
                },
            }),
        )
        expect(error.retryable).toBe(false)
        expect(error.message).toContain('invalid')
    })

    it('handles unexpected HTML and a header request ID without exposing HTML', () => {
        const error = normalizeApiError(
            httpError(500, '<html>private</html>', { 'x-request-id': 'header-1' }),
        )
        expect(error.kind).toBe('http')
        expect(error.httpStatus).toBe(500)
        expect(error.code).toBeUndefined()
        expect(error.requestId).toBe('header-1')
        expect(error.message).not.toContain('<html>')
    })

    it('distinguishes invalid configuration and unexpected errors', () => {
        const configurationError = normalizeApiError(new ConfigError('private configuration'))
        expect(configurationError.kind).toBe('config')
        expect(configurationError.message).not.toContain('private configuration')
        expect(normalizeApiError(new Error('private stack')).kind).toBe('unexpected')
        expect(normalizeApiError(new Error('private stack')).message).not.toContain('private')
    })

    it('does not imply visitor login when a public request returns unauthorized', () => {
        const error = normalizeApiError(httpError(401, null))

        expect(error.message).not.toMatch(/sign in|log in|account/i)
        expect(error.message).toBe('This request could not be authorized.')
    })

    it('does not wrap an existing normalized error again', () => {
        const error = new ServiceError({ kind: 'invalid-response', message: 'Invalid response.' })
        expect(normalizeApiError(error)).toBe(error)
    })
})
