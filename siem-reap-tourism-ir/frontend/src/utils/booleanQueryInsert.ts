export type BooleanInsertionToken = 'AND' | 'OR' | 'NOT' | '(' | ')'

export interface BooleanQueryInsertion {
    query: string
    cursor: number
}

const insertionTokens: BooleanInsertionToken[] = ['AND', 'OR', 'NOT', '(', ')']

export function insertBooleanToken(
    query: string,
    selectionStart: number,
    selectionEnd: number,
    token: BooleanInsertionToken,
): BooleanQueryInsertion {
    if (!insertionTokens.includes(token)) {
        throw new TypeError('Unsupported Boolean insertion token.')
    }

    const start = normalizeOffset(selectionStart, query.length)
    const end = Math.max(start, normalizeOffset(selectionEnd, query.length))
    const before = query.slice(0, start)
    const after = query.slice(end)
    const isOperator = token !== '(' && token !== ')'
    const needsLeadingSpace = Boolean(
        before && !/\s$/.test(before) && (isOperator || token === '('),
    )
    const needsTrailingSpace = isOperator
        ? !/^\s/.test(after)
        : Boolean(after && !/^\s/.test(after))
    const insertedText = `${needsLeadingSpace ? ' ' : ''}${token}${needsTrailingSpace ? ' ' : ''}`
    const nextQuery = `${before}${insertedText}${after}`

    return {
        query: nextQuery,
        cursor: before.length + insertedText.length,
    }
}

function normalizeOffset(offset: number, length: number): number {
    if (!Number.isFinite(offset)) {
        return length
    }

    return Math.min(length, Math.max(0, Math.trunc(offset)))
}
