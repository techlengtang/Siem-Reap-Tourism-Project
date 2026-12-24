export interface PreprocessingOptions {
    lowercase: boolean
    removePunctuation: boolean
    removeStopWords: boolean
    illustrateStemming: boolean
}

export interface Bm25Parameters {
    inverseDocumentFrequency: number
    termFrequency: number
    k1: number
    b: number
    documentLength: number
    averageDocumentLength: number
}

export type BooleanSetOperation = 'and' | 'or' | 'and-not'

export const PREPROCESSING_EXAMPLE_SENTENCE =
    'The ancient temples of Angkor are attracting visitors.'

export const PREPROCESSING_STOP_WORDS = ['the', 'of', 'are'] as const

export const ILLUSTRATIVE_STEM_MAPPINGS: Readonly<Record<string, string>> = {
    temples: 'temple',
    attracting: 'attract',
    visitors: 'visitor',
}

export const EDUCATIONAL_DOCUMENTS = [
    { id: 'D1', text: 'temple history architecture' },
    { id: 'D2', text: 'temple culture heritage' },
    { id: 'D3', text: 'nature waterfall mountain' },
    { id: 'D4', text: 'history culture museum' },
] as const

export const EDUCATIONAL_TERMS = [
    ...new Set(EDUCATIONAL_DOCUMENTS.flatMap(({ text }) => text.split(' '))),
].sort((left, right) => left.localeCompare(right))

const stopWords = new Set<string>(PREPROCESSING_STOP_WORDS)

export function countOriginalWords(sentence: string): number {
    return sentence.match(/[\p{L}\p{N}]+/gu)?.length ?? 0
}

export function preprocessExampleSentence(
    sentence: string,
    options: PreprocessingOptions,
): string[] {
    let prepared = sentence
    if (options.lowercase) prepared = prepared.toLocaleLowerCase('en')
    if (options.removePunctuation) prepared = prepared.replace(/[.,!?;:()[\]{}"“”'’]/gu, '')

    let tokens = prepared.trim().split(/\s+/u).filter(Boolean)
    if (options.removeStopWords) {
        tokens = tokens.filter((token) => {
            const normalized = token.replace(/[.,!?;:()[\]{}"“”'’]/gu, '').toLocaleLowerCase('en')
            return !stopWords.has(normalized)
        })
    }
    if (options.illustrateStemming) {
        tokens = tokens.map((token) => {
            const punctuation = token.match(/[.,!?;:]+$/u)?.[0] ?? ''
            const stem =
                ILLUSTRATIVE_STEM_MAPPINGS[token.replace(/[.,!?;:]+$/u, '').toLocaleLowerCase('en')]
            return stem ? `${stem}${punctuation}` : token
        })
    }
    return tokens
}

export function educationalPostings(term: string): string[] {
    const exactTerm = term.toLocaleLowerCase('en')
    return EDUCATIONAL_DOCUMENTS.filter(({ text }) => text.split(' ').includes(exactTerm)).map(
        ({ id }) => id,
    )
}

export function educationalDocumentFrequency(term: string): number {
    return educationalPostings(term).length
}

export function booleanSetOperation(
    firstTerm: string,
    secondTerm: string,
    operation: BooleanSetOperation,
): string[] {
    const first = educationalPostings(firstTerm)
    const second = new Set(educationalPostings(secondTerm))

    if (operation === 'and') return first.filter((documentId) => second.has(documentId))
    if (operation === 'and-not') return first.filter((documentId) => !second.has(documentId))

    return [...new Set([...first, ...second])].sort((left, right) => left.localeCompare(right))
}

export function cosineSimilarityFromAngle(angleDegrees: number): number {
    if (!Number.isFinite(angleDegrees) || angleDegrees < 0 || angleDegrees > 90) {
        throw new RangeError('The illustrative angle must be between 0 and 90 degrees.')
    }
    if (angleDegrees === 0) return 1
    if (angleDegrees === 90) return 0
    return Math.cos((angleDegrees * Math.PI) / 180)
}

export function calculateBm25Contribution(parameters: Bm25Parameters): number {
    const {
        inverseDocumentFrequency,
        termFrequency,
        k1,
        b,
        documentLength,
        averageDocumentLength,
    } = parameters
    if (
        !Number.isFinite(inverseDocumentFrequency) ||
        !Number.isFinite(termFrequency) ||
        termFrequency < 0 ||
        !Number.isFinite(k1) ||
        k1 <= 0 ||
        !Number.isFinite(b) ||
        b < 0 ||
        b > 1 ||
        !Number.isFinite(documentLength) ||
        documentLength <= 0 ||
        !Number.isFinite(averageDocumentLength) ||
        averageDocumentLength <= 0 ||
        termFrequency > documentLength
    ) {
        throw new RangeError('BM25 demonstration parameters are outside their valid range.')
    }

    if (termFrequency === 0) return 0

    const lengthNormalization = 1 - b + b * (documentLength / averageDocumentLength)
    const denominator = termFrequency + k1 * lengthNormalization
    return (inverseDocumentFrequency * (termFrequency * (k1 + 1))) / denominator
}
