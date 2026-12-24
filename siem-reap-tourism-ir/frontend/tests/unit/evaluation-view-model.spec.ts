import { describe, expect, it } from 'vitest'

import { createEvaluationMockProvider } from '@/mocks/evaluationMockProvider'
import { resolvePublicEnv } from '@/config/env'
import { createEvaluationService } from '@/services/evaluationService'
import { mapEvaluationMetrics } from '@/services/evaluationResponseMapper'
import { safeEvaluationFilename, toEvaluationCsv } from '@/utils/evaluationExport'
import { parseEvaluationRoute, selectEvaluationExperiment } from '@/utils/evaluationRouteQuery'

describe('evaluation route state', () => {
    it('parses a shareable experiment selection and safe tab state', () => {
        const parsed = parseEvaluationRoute({
            experimentId: 'SYNTH-EXP-COMPLETE-001',
            tab: 'queries',
            k: '10',
            page: '2',
            keep: 'yes',
        })

        expect(parsed.error).toBeNull()
        expect(parsed.state.experimentId).toBe('SYNTH-EXP-COMPLETE-001')
        expect(parsed.state.tab).toBe('queries')
        expect(parsed.state.cutoff).toBe(10)
        expect(parsed.state.queryPage).toBe(2)
    })

    it('rejects invalid and repeated route values', () => {
        expect(parseEvaluationRoute({ method: 'unsupported' }).error).not.toBeNull()
        expect(parseEvaluationRoute({ experimentId: ['a', 'b'] }).error).not.toBeNull()
    })

    it('resets dependent state while preserving unrelated URL parameters', () => {
        expect(
            selectEvaluationExperiment(
                { tab: 'queries', page: '3', qrelsPage: '2', unrelated: 'keep' },
                'SYNTH-EXP-COMPLETE-001',
            ),
        ).toEqual({
            unrelated: 'keep',
            experimentId: 'SYNTH-EXP-COMPLETE-001',
            tab: 'overview',
        })
    })
})

describe('evaluation exports', () => {
    it('keeps null distinct from zero and protects formula-like CSV cells', () => {
        expect(
            toEvaluationCsv([
                { value: 0, unavailable: null, label: '=SUM(A1:A2)' },
                { value: null, unavailable: 0, label: 'ordinary' },
            ]),
        ).toContain('0,null,"\'=SUM(A1:A2)"')
        expect(toEvaluationCsv([{ value: null }])).not.toBe(toEvaluationCsv([{ value: 0 }]))
        expect(toEvaluationCsv([{ metrics: [{ name: 'precision', value: 0 }] }])).toContain(
            '"[{""name"":""precision"",""value"":0}]"',
        )
    })

    it('uses a safe synthetic export filename', () => {
        expect(
            safeEvaluationFilename({
                experimentId: '../unsafe',
                kind: 'metrics',
                format: 'csv',
            }),
        ).toBe('synthetic-___unsafe-metrics.csv')
    })
})

describe('synthetic evaluation fixtures', () => {
    it('provides explicit experiment states and paginated qrels without inventing documents', async () => {
        const provider = createEvaluationMockProvider()
        const experiments = await provider.listExperiments(1, 20)
        expect(experiments.items.map((item) => item.status)).toEqual([
            'completed',
            'pending',
            'failed',
        ])
        const firstPage = await provider.getQrels('SYNTH-EXP-COMPLETE-001', {
            page: 1,
            limit: 3,
        })
        const secondPage = await provider.getQrels('SYNTH-EXP-COMPLETE-001', {
            page: 2,
            limit: 3,
        })
        const judgments = [...firstPage.items, ...secondPage.items]
        expect(judgments.some((item) => item.grade === null)).toBe(true)
        expect(judgments.some((item) => item.grade === 0)).toBe(true)
        expect(judgments.every((item) => item.documentId.startsWith('SYNTH-'))).toBe(true)
    })

    it('exports every complete record set for the selected experiment', async () => {
        const provider = createEvaluationMockProvider()
        const expectedRows = {
            metrics: 37,
            queries: 3,
            qrels: 5,
            config: 1,
            results: 40,
        } as const

        for (const [kind, expectedCount] of Object.entries(expectedRows) as Array<
            [keyof typeof expectedRows, number]
        >) {
            const artifact = await provider.export(
                { experimentId: 'SYNTH-EXP-COMPLETE-001', kind, format: 'json' },
                undefined,
            )
            const exported = JSON.parse(artifact.body) as {
                experiment_id: string
                records: unknown[]
            }

            expect(exported.experiment_id).toBe('SYNTH-EXP-COMPLETE-001')
            expect(exported.records).toHaveLength(expectedCount)
        }
    })
})

describe('evaluation provider boundary', () => {
    it('uses explicit development mock mode and leaves production unavailable', async () => {
        const development = createEvaluationService(
            resolvePublicEnv({ VITE_DATA_MODE: 'mock' }, false),
        )
        const list = await development.listExperiments(1, 20)
        expect(list.items.every((item) => item.experimentId.startsWith('SYNTH-'))).toBe(true)

        const production = createEvaluationService(
            resolvePublicEnv({ VITE_DATA_MODE: 'api' }, true),
        )
        await expect(production.listExperiments(1, 20)).rejects.toMatchObject({ kind: 'config' })
    })

    it('preserves zero, null, and absent metric combinations distinctly', () => {
        const rows = mapEvaluationMetrics(
            [
                {
                    experiment_id: 'exp-1',
                    method: 'bm25',
                    metric: 'precision',
                    cutoff: 10,
                    value: 0,
                    unit: 'ratio',
                    aggregation: 'macro',
                    evaluated_query_count: 2,
                    excluded_query_count: 0,
                    judgment_coverage: 1,
                    unavailable_reason: null,
                    category: null,
                },
                {
                    experiment_id: 'exp-1',
                    method: 'tfidf',
                    metric: 'precision',
                    cutoff: 10,
                    value: null,
                    unit: 'ratio',
                    aggregation: 'macro',
                    evaluated_query_count: 0,
                    excluded_query_count: 2,
                    judgment_coverage: 0,
                    unavailable_reason: 'No judged queries',
                    category: null,
                },
            ],
            'exp-1',
        )

        expect(rows.map((row) => row.value)).toEqual([0, null])
        expect(rows.some((row) => row.method === 'boolean' && row.metric === 'precision')).toBe(
            false,
        )
    })
})
