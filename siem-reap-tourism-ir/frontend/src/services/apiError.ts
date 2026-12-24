import axios from 'axios'

import { ConfigError } from '@/config/env'

import type { ApiErrorDto } from '@/types/api.types'

export type ServiceErrorKind =
    | 'config'
    | 'cancelled'
    | 'timeout'
    | 'network'
    | 'http'
    | 'invalid-request'
    | 'invalid-response'
    | 'unexpected'

export interface ApiFieldErrorDetail {
    field: string
    reason: string
    position?: number | null
}

export interface ServiceErrorDetails {
    kind: ServiceErrorKind
    message: string
    code?: string
    httpStatus?: number
    requestId?: string
    retryable?: boolean
    details?: ApiFieldErrorDetail[]
}

export class ServiceError extends Error {
    readonly kind: ServiceErrorKind
    readonly code?: string
    readonly httpStatus?: number
    readonly requestId?: string
    readonly retryable: boolean
    readonly details?: ApiFieldErrorDetail[]

    constructor(details: ServiceErrorDetails) {
        super(details.message)
        this.name = 'ServiceError'
        this.kind = details.kind
        this.code = details.code
        this.httpStatus = details.httpStatus
        this.requestId = details.requestId
        this.retryable = details.retryable ?? false
        this.details = details.details
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readApiErrorDto(value: unknown): ApiErrorDto | null {
    if (!isRecord(value) || !isRecord(value.error)) {
        return null
    }

    const error = value.error

    if (
        typeof error.code !== 'string' ||
        typeof error.message !== 'string' ||
        typeof error.request_id !== 'string' ||
        typeof error.retryable !== 'boolean'
    ) {
        return null
    }

    const details = Array.isArray(error.details)
        ? error.details.flatMap((item) => {
              if (!isRecord(item)) return []

              const position = item.position
              if (
                  typeof item.field !== 'string' ||
                  typeof item.reason !== 'string' ||
                  (position !== undefined &&
                      position !== null &&
                      (typeof position !== 'number' || !Number.isInteger(position) || position < 0))
              ) {
                  return []
              }

              return [
                  {
                      field: item.field,
                      reason: item.reason,
                      ...(position === undefined ? {} : { position }),
                  },
              ]
          })
        : undefined

    return {
        code: error.code,
        message: error.message,
        request_id: error.request_id,
        retryable: error.retryable,
        details,
    }
}

function publicHttpMessage(status: number): string {
    if (status === 400 || status === 422) return 'The request is invalid. Check your input.'
    if (status === 401) return 'This request could not be authorized.'
    if (status === 403) return 'Access to this information is restricted.'
    if (status === 404) return 'The requested information was not found.'
    if (status === 409) return 'The requested version is unavailable.'
    if (status === 429) return 'Too many requests. Please try again later.'
    return 'The service could not complete the request.'
}

export function normalizeApiError(error: unknown): ServiceError {
    if (error instanceof ServiceError) {
        return error
    }

    if (error instanceof ConfigError) {
        return new ServiceError({
            kind: 'config',
            message: 'This service is not available in the current configuration.',
        })
    }

    if (!axios.isAxiosError(error)) {
        return new ServiceError({ kind: 'unexpected', message: 'An unexpected error occurred.' })
    }

    if (error.code === 'ERR_CANCELED') {
        return new ServiceError({ kind: 'cancelled', message: 'Request cancelled.' })
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        return new ServiceError({
            kind: 'timeout',
            message: 'The request timed out. Please try again.',
            retryable: true,
        })
    }

    if (!error.response) {
        return new ServiceError({
            kind: 'network',
            message: "We couldn't load this information. Please try again.",
            retryable: true,
        })
    }

    const status = error.response.status
    const documented = readApiErrorDto(error.response.data)
    const headerId = error.response.headers?.['x-request-id']
    const requestId =
        documented?.request_id || (typeof headerId === 'string' ? headerId : undefined)

    return new ServiceError({
        kind: 'http',
        message: publicHttpMessage(status),
        code: documented?.code,
        httpStatus: status,
        requestId,
        retryable: documented?.retryable === true && [429, 500, 503, 504].includes(status),
        details: documented?.details,
    })
}
