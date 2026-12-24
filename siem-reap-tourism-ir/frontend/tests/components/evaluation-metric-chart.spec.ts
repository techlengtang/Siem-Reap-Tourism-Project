import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import EvaluationMetricChart from '@/components/evaluation/EvaluationMetricChart.vue'
import type { EvaluationMetricRow } from '@/types/evaluation.types'

const rows: EvaluationMetricRow[] = [
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        method: 'boolean',
        metric: 'precision',
        cutoff: 10,
        value: 0,
        unit: 'ratio',
        aggregation: 'synthetic',
        evaluatedQueryCount: 1,
        excludedQueryCount: 0,
        judgmentCoverage: null,
        unavailableReason: null,
        category: null,
    },
    {
        experimentId: 'SYNTH-EXP-COMPLETE-001',
        method: 'tfidf',
        metric: 'precision',
        cutoff: 10,
        value: null,
        unit: 'ratio',
        aggregation: 'synthetic',
        evaluatedQueryCount: 0,
        excludedQueryCount: 1,
        judgmentCoverage: null,
        unavailableReason: 'No judged rows',
        category: null,
    },
]

describe('EvaluationMetricChart', () => {
    it('provides a table equivalent and preserves zero, unavailable, and missing rows', () => {
        const wrapper = mount(EvaluationMetricChart, {
            props: {
                rows,
                metric: 'precision',
                metricLabel: 'Precision@K',
                cutoff: 10,
                unit: 'ratio',
            },
        })

        expect(wrapper.find('table caption').text()).toContain('cutoff 10')
        expect(wrapper.text()).toContain('0.000')
        expect(wrapper.text()).toContain('Unavailable')
        expect(wrapper.text()).toContain('No matching row supplied')
        expect(wrapper.find('table').exists()).toBe(true)
    })
})
