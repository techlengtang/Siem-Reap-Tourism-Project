import type {
    EvaluationExportFormat,
    EvaluationExportKind,
    EvaluationExportRequest,
} from '@/types/evaluation.types'

export const EVALUATION_EXPORT_KINDS: readonly EvaluationExportKind[] = [
    'metrics',
    'queries',
    'qrels',
    'config',
    'results',
]

export const EVALUATION_EXPORT_FORMATS: readonly EvaluationExportFormat[] = ['csv', 'json']

export function safeEvaluationFilename(request: EvaluationExportRequest): string {
    const safeId = request.experimentId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100)
    return `synthetic-${safeId}-${request.kind}.${request.format}`
}

function safeCsvText(value: string): string {
    let firstMeaningfulIndex = 0
    while (firstMeaningfulIndex < value.length && value.charCodeAt(firstMeaningfulIndex) <= 32) {
        firstMeaningfulIndex += 1
    }
    const firstMeaningfulCharacter = value[firstMeaningfulIndex]
    const protectedValue = '=+-@'.includes(firstMeaningfulCharacter ?? '') ? `'${value}` : value
    return `"${protectedValue.replaceAll('"', '""')}"`
}

export function toEvaluationCsv(rows: ReadonlyArray<Record<string, unknown>>): string {
    if (rows.length === 0) return ''
    const headers = Object.keys(rows[0] ?? {})
    const lines = [headers.map(safeCsvText).join(',')]
    for (const row of rows) {
        lines.push(
            headers
                .map((header) => {
                    const value = row[header]
                    if (value === null || value === undefined) return 'null'
                    if (typeof value === 'number') return String(value)
                    if (typeof value === 'boolean') return String(value)
                    return safeCsvText(
                        typeof value === 'string'
                            ? value
                            : (JSON.stringify(value) ?? String(value)),
                    )
                })
                .join(','),
        )
    }
    return lines.join('\r\n')
}

export function downloadEvaluationArtifact(
    filename: string,
    contentType: string,
    body: string,
): void {
    const blob = new Blob([body], { type: contentType })
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = filename
        .replace(/[\\/]/g, '_')
        .split('')
        .map((character) => (character.charCodeAt(0) < 32 ? '_' : character))
        .join('')
    link.rel = 'noopener'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0)
}
