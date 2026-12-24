import { ServiceError } from '@/services/apiError'

export const ASK_QUESTION_MAX_CODE_POINTS = 1000

export function validateAskQuestion(question: string): void {
    if (!question.trim()) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'Enter a question about Siem Reap.',
        })
    }
    if (Array.from(question).length > ASK_QUESTION_MAX_CODE_POINTS) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: `Keep your question to ${ASK_QUESTION_MAX_CODE_POINTS} characters or fewer.`,
        })
    }
    const hasControlCharacter = Array.from(question).some((character) => {
        const codePoint = character.codePointAt(0)
        return (
            codePoint !== undefined &&
            ((codePoint >= 0 && codePoint <= 8) ||
                codePoint === 11 ||
                codePoint === 12 ||
                (codePoint >= 14 && codePoint <= 31) ||
                codePoint === 127)
        )
    })
    if (hasControlCharacter) {
        throw new ServiceError({
            kind: 'invalid-request',
            message: 'Remove unsupported control characters from your question.',
        })
    }
}
