import { describe, expect, it } from 'vitest'

import { insertBooleanToken } from '@/utils/booleanQueryInsert'

describe('insertBooleanToken', () => {
    it('inserts an operator into an empty query and leaves room to continue typing', () => {
        expect(insertBooleanToken('', 0, 0, 'AND')).toEqual({ query: 'AND ', cursor: 4 })
    })

    it('inserts at the beginning without changing the remaining query', () => {
        expect(insertBooleanToken('temple', 0, 0, 'NOT')).toEqual({
            query: 'NOT temple',
            cursor: 4,
        })
    })

    it('inserts in the middle and preserves text on both sides', () => {
        expect(insertBooleanToken('temple history', 6, 6, 'OR')).toEqual({
            query: 'temple OR history',
            cursor: 9,
        })
    })

    it('adds a trailing space after an operator at the end', () => {
        expect(insertBooleanToken('temple', 6, 6, 'AND')).toEqual({
            query: 'temple AND ',
            cursor: 11,
        })
    })

    it('replaces only the selected text', () => {
        expect(insertBooleanToken('temple old history', 7, 10, 'AND')).toEqual({
            query: 'temple AND history',
            cursor: 10,
        })
    })

    it('inserts parentheses with sensible boundaries', () => {
        expect(insertBooleanToken('temple', 6, 6, '(')).toEqual({ query: 'temple (', cursor: 8 })
        expect(insertBooleanToken('(temple', 7, 7, ')')).toEqual({ query: '(temple)', cursor: 8 })
    })

    it('preserves Unicode text and meaningful spaces outside the insertion boundary', () => {
        const insertionPoint = 'ប្រាសាទ  '.length

        expect(insertBooleanToken('ប្រាសាទ  ព្រៃ', insertionPoint, insertionPoint, 'OR')).toEqual({
            query: 'ប្រាសាទ  OR ព្រៃ',
            cursor: insertionPoint + 3,
        })
    })

    it('safely clamps invalid selection boundaries', () => {
        expect(insertBooleanToken('temple', -4, 99, 'NOT')).toEqual({
            query: 'NOT ',
            cursor: 4,
        })
        expect(insertBooleanToken('temple', Number.NaN, Number.NaN, 'OR').query).toBe('temple OR ')
    })

    it('rejects unsupported runtime tokens', () => {
        expect(() => insertBooleanToken('temple', 6, 6, 'NEAR' as never)).toThrow(
            'Unsupported Boolean insertion token.',
        )
    })
})
