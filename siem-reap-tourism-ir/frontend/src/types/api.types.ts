export interface RequestOptions {
    signal?: AbortSignal
    timeoutMs?: number
    params?: Record<string, string | number | boolean | null | undefined>
}

export interface ApiErrorDto {
    code: string
    message: string
    request_id: string
    retryable: boolean
    details?: Array<{
        field: string
        reason: string
        position?: number | null
    }>
}

export interface ApiErrorEnvelopeDto {
    error: ApiErrorDto
}

// Proposed API_CONTRACT.md section 10; backend agreement is still pending.
export interface SystemCapabilitiesDto {
    discovery: boolean
    search: boolean
    compare: boolean
    documents: boolean
    evaluation: boolean
    map: boolean
    ask_angkor: boolean
}
