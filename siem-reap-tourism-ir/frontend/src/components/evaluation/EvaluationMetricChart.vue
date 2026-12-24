<script setup lang="ts">
import { computed } from 'vue'

import type { EvaluationMetricRow, EvaluationMethod } from '@/types/evaluation.types'

const props = defineProps<{
    rows: EvaluationMetricRow[]
    metric: string
    metricLabel: string
    cutoff: number | null
    unit: string
}>()

const methods: EvaluationMethod[] = ['boolean', 'tfidf', 'bm25']
const labels: Record<EvaluationMethod, string> = {
    boolean: 'Boolean',
    tfidf: 'TF-IDF',
    bm25: 'BM25',
}

const chartRows = computed(() =>
    methods.map((method) => {
        const row = props.rows.find(
            (item) =>
                item.method === method &&
                item.metric === props.metric &&
                item.cutoff === props.cutoff,
        )
        return {
            method,
            label: labels[method],
            row,
            value: row?.value ?? null,
            width:
                props.unit === 'ratio' && row?.value !== null && row?.value !== undefined
                    ? `${row.value * 100}%`
                    : '0%',
        }
    }),
)

function displayValue(value: number | null | undefined): string {
    if (value === undefined) return 'No recorded metric row'
    if (value === null) return 'Unavailable'
    return props.unit === 'ratio' ? value.toFixed(3) : String(value)
}
</script>

<template>
    <section class="evaluation-chart" aria-labelledby="evaluation-chart-title">
        <h3 id="evaluation-chart-title" class="evaluation-chart__title">
            {{ metricLabel }}{{ cutoff === null ? ' · Full set' : `@${cutoff}` }}
        </h3>
        <p class="evaluation-chart__description">
            Method colors identify algorithms. The table below provides the same values and
            availability details.
        </p>
        <div class="evaluation-chart__plot" aria-hidden="true">
            <div v-for="item in chartRows" :key="item.method" class="evaluation-chart__row">
                <span class="evaluation-chart__method">{{ item.label }}</span>
                <div class="evaluation-chart__track">
                    <div
                        v-if="
                            unit === 'ratio' &&
                            item.row?.value !== null &&
                            item.row?.value !== undefined
                        "
                        class="evaluation-chart__bar"
                        :class="`evaluation-chart__bar--${item.method}`"
                        :style="{ width: item.width }"
                    />
                    <span v-else class="evaluation-chart__missing">No value</span>
                </div>
                <span class="evaluation-chart__value">{{ displayValue(item.value) }}</span>
            </div>
            <p v-if="unit !== 'ratio'" class="evaluation-chart__note">
                Performance measurements are shown as values, not on the quality-metric scale.
            </p>
        </div>
        <div class="evaluation-chart__table-wrap">
            <table class="evaluation-chart__table">
                <caption>
                    {{
                        metricLabel
                    }}
                    values by method,
                    {{
                        cutoff === null ? 'full-set' : `cutoff ${cutoff}`
                    }}
                </caption>
                <thead>
                    <tr>
                        <th scope="col">Method</th>
                        <th scope="col">Metric</th>
                        <th scope="col">Cutoff</th>
                        <th scope="col">Value</th>
                        <th scope="col">Unit</th>
                        <th scope="col">Aggregation</th>
                        <th scope="col">Availability</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="item in chartRows" :key="item.method">
                        <th scope="row">{{ item.label }}</th>
                        <td>{{ metric }}</td>
                        <td>{{ cutoff === null ? 'Full set' : cutoff }}</td>
                        <td>{{ displayValue(item.value) }}</td>
                        <td>{{ item.row?.unit ?? unit }}</td>
                        <td>{{ item.row?.aggregation ?? 'Not supplied' }}</td>
                        <td>
                            {{
                                item.row?.unavailableReason ??
                                (item.row ? 'Recorded' : 'No matching row supplied')
                            }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>
</template>

<style scoped>
.evaluation-chart {
    display: grid;
    gap: var(--space-4);
    min-width: 0;
}

.evaluation-chart__title {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}

.evaluation-chart__description,
.evaluation-chart__note {
    margin: 0;
    color: var(--semantic-text-secondary);
}

.evaluation-chart__plot {
    display: grid;
    gap: var(--space-3);
    padding-block: var(--space-2);
}

.evaluation-chart__row {
    display: grid;
    grid-template-columns: minmax(5rem, 8rem) minmax(0, 1fr) minmax(5rem, auto);
    align-items: center;
    gap: var(--space-3);
}

.evaluation-chart__method,
.evaluation-chart__value {
    overflow-wrap: anywhere;
    color: var(--semantic-text-primary);
    font-weight: 600;
}

.evaluation-chart__track {
    position: relative;
    display: flex;
    min-height: 1.5rem;
    align-items: center;
    overflow: hidden;
    background: var(--semantic-surface-secondary);
}

.evaluation-chart__bar {
    height: 1.25rem;
}

.evaluation-chart__bar--boolean {
    background: var(--semantic-algorithm-boolean);
}

.evaluation-chart__bar--tfidf {
    background: var(--semantic-algorithm-tfidf);
}

.evaluation-chart__bar--bm25 {
    background: var(--semantic-algorithm-bm25);
}

.evaluation-chart__missing {
    padding-inline: var(--space-2);
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.evaluation-chart__table-wrap {
    max-width: 100%;
    overflow-x: auto;
}

.evaluation-chart__table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    text-align: left;
}

.evaluation-chart__table caption {
    padding-block: var(--space-2);
    color: var(--semantic-text-secondary);
    text-align: left;
}

.evaluation-chart__table th,
.evaluation-chart__table td {
    padding: var(--space-3);
    border-bottom: 1px solid var(--semantic-border-decorative);
    overflow-wrap: anywhere;
    vertical-align: top;
}

.evaluation-chart__table th {
    color: var(--semantic-text-heading);
    white-space: nowrap;
}

@media (max-width: 40rem) {
    .evaluation-chart__row {
        grid-template-columns: minmax(4.5rem, 6rem) minmax(0, 1fr) minmax(4rem, auto);
        gap: var(--space-2);
    }

    .evaluation-chart__table th,
    .evaluation-chart__table td {
        padding: var(--space-1);
        font-size: var(--type-metadata-size);
    }
}
</style>
