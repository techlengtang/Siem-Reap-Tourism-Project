import { describe, expect, it } from 'vitest'

import { ServiceError } from '@/services/apiError'
import { validateAskQuestion, ASK_QUESTION_MAX_CODE_POINTS } from '@/utils/askValidation'

describe('Ask Angkor question validation', () => {
    it.each(['', '   ', '\n\t'])('rejects an empty question: %j', (question) => {
        expect(() => validateAskQuestion(question)).toThrow(ServiceError)
    })

    it('measures the provisional limit in Unicode code points and preserves the original text', () => {
        const question = '👋'.repeat(ASK_QUESTION_MAX_CODE_POINTS)
        expect(() => validateAskQuestion(question)).not.toThrow()
        expect(() => validateAskQuestion(`${question}a`)).toThrow(/1000 characters/)
        expect(question).toBe('👋'.repeat(ASK_QUESTION_MAX_CODE_POINTS))
    })

    it('rejects unsupported control characters without normalizing punctuation', () => {
        expect(() => validateAskQuestion('What\u0000 now?')).toThrow(/control characters/)
        expect(() => validateAskQuestion('What’s beyond Angkor?')).not.toThrow()
    })
})
