<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
    AriaComponent,
    GridComponent,
    MarkPointComponent,
    TooltipComponent,
} from 'echarts/components'
import { LineChart } from 'echarts/charts'
import { init, use } from 'echarts/core'
import type { ECharts, EChartsCoreOption } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'

import BaseButton from '@/components/common/BaseButton.vue'
import { calculateBm25Contribution } from '@/utils/methodologyExamples'

use([LineChart, GridComponent, TooltipComponent, MarkPointComponent, AriaComponent, SVGRenderer])

const defaults = {
    inverseDocumentFrequency: 1.5,
    averageDocumentLength: 150,
    termFrequency: 5,
    k1: 1.2,
    b: 0.75,
    documentLength: 150,
}
const parameters = reactive({ ...defaults })
const chartElement = ref<HTMLDivElement | null>(null)
const contribution = computed(() => calculateBm25Contribution(parameters))
const curve = computed(() =>
    Array.from({ length: 101 }, (_, index) => {
        const termFrequency = index / 10
        const lengthNormalization =
            1 -
            parameters.b +
            parameters.b * (parameters.documentLength / parameters.averageDocumentLength)
        const sampledContribution =
            (parameters.inverseDocumentFrequency * (termFrequency * (parameters.k1 + 1))) /
            (termFrequency + parameters.k1 * lengthNormalization)
        return [termFrequency, sampledContribution] as [number, number]
    }),
)
let chart: ECharts | null = null
let resizeObserver: ResizeObserver | null = null

const chartOption = computed<EChartsCoreOption>(() => ({
    animation: false,
    aria: { enabled: true, decal: { show: false } },
    grid: { top: 28, right: 20, bottom: 48, left: 62, containLabel: false },
    tooltip: {
        trigger: 'axis',
        valueFormatter: (value: unknown) => Number(value).toFixed(4),
        axisPointer: { type: 'line' },
    },
    xAxis: {
        type: 'value',
        min: 0,
        max: 10,
        interval: 2,
        name: 'Term frequency',
        nameLocation: 'middle',
        nameGap: 30,
        axisLine: { lineStyle: { color: '#68756C' } },
        axisLabel: { color: '#5C6B60' },
        splitLine: { show: false },
    },
    yAxis: {
        type: 'value',
        min: 0,
        max: 6,
        interval: 1,
        name: 'Contribution',
        nameLocation: 'middle',
        nameGap: 44,
        axisLine: { show: false },
        axisLabel: { color: '#5C6B60', formatter: '{value}' },
        splitLine: { lineStyle: { color: '#D3DDD0', type: 'solid' } },
    },
    series: [
        {
            name: 'BM25 contribution',
            type: 'line',
            data: curve.value,
            showSymbol: false,
            smooth: false,
            lineStyle: { color: '#568649', width: 3 },
            areaStyle: { color: 'rgba(220, 232, 211, 0.5)' },
            markPoint: {
                symbol: 'circle',
                symbolSize: 12,
                data: [{ coord: [parameters.termFrequency, contribution.value] }],
                itemStyle: { color: '#234B35', borderColor: '#FFFFFF', borderWidth: 2 },
                label: { show: false },
            },
        },
    ],
}))

function updateChart() {
    if (!chart || chart.isDisposed()) return
    chart.setOption(chartOption.value, { notMerge: false, lazyUpdate: true })
}

function reset() {
    Object.assign(parameters, defaults)
}

function updateParameter(key: keyof typeof parameters, event: Event) {
    const input = event.target
    if (input instanceof HTMLInputElement) parameters[key] = Number(input.value)
}

onMounted(async () => {
    await nextTick()
    if (!chartElement.value) return
    resizeObserver = new ResizeObserver((entries) => {
        const { width, height } = entries[0]?.contentRect ?? { width: 0, height: 0 }
        if (!chartElement.value || width === 0 || height === 0) return
        if (!chart) {
            chart = init(chartElement.value, undefined, { renderer: 'svg' })
            updateChart()
        } else {
            chart.resize({ width, height })
        }
    })
    resizeObserver.observe(chartElement.value)
})

watch(chartOption, updateChart, { deep: true })

onBeforeUnmount(() => {
    resizeObserver?.disconnect()
    resizeObserver = null
    chart?.dispose()
    chart = null
})
</script>

<template>
    <div class="bm25-demo">
        <div class="bm25-demo__controls">
            <fieldset>
                <legend>Adjust the illustrative single-term example</legend>
                <label for="bm25-term-frequency">
                    Term frequency <output>{{ parameters.termFrequency }}</output>
                </label>
                <input
                    id="bm25-term-frequency"
                    :value="parameters.termFrequency"
                    class="methodology-range"
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    @input="updateParameter('termFrequency', $event)"
                />

                <label for="bm25-k1">
                    k1 — Term frequency saturation
                    <output>{{ parameters.k1.toFixed(1) }}</output>
                </label>
                <input
                    id="bm25-k1"
                    :value="parameters.k1"
                    class="methodology-range"
                    type="range"
                    min="0.2"
                    max="3"
                    step="0.1"
                    @input="updateParameter('k1', $event)"
                />

                <label for="bm25-b">
                    b — Length normalization <output>{{ parameters.b.toFixed(2) }}</output>
                </label>
                <input
                    id="bm25-b"
                    :value="parameters.b"
                    class="methodology-range"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    @input="updateParameter('b', $event)"
                />

                <label for="bm25-document-length">
                    Document length <output>{{ parameters.documentLength }}</output>
                </label>
                <input
                    id="bm25-document-length"
                    :value="parameters.documentLength"
                    class="methodology-range"
                    type="range"
                    min="50"
                    max="300"
                    step="10"
                    @input="updateParameter('documentLength', $event)"
                />
            </fieldset>
            <p>
                Teaching values: average length {{ parameters.averageDocumentLength }}, IDF
                {{ parameters.inverseDocumentFrequency }}. These are not project settings.
            </p>
            <BaseButton variant="secondary" @click="reset">Reset example</BaseButton>
        </div>

        <div class="bm25-demo__visual">
            <p class="bm25-demo__result">
                Single-term contribution: <strong>{{ contribution.toFixed(4) }}</strong>
            </p>
            <div
                ref="chartElement"
                class="bm25-demo__chart"
                role="img"
                :aria-label="`BM25 term-frequency contribution curve from zero to ten. At frequency ${parameters.termFrequency}, the contribution is ${contribution.toFixed(4)}. The current parameters are k1 ${parameters.k1.toFixed(1)}, b ${parameters.b.toFixed(2)}, document length ${parameters.documentLength}, average document length ${parameters.averageDocumentLength}, and IDF ${parameters.inverseDocumentFrequency}.`"
            />
            <dl class="bm25-demo__values">
                <div>
                    <dt>Term frequency</dt>
                    <dd>{{ parameters.termFrequency }}</dd>
                </div>
                <div>
                    <dt>k1</dt>
                    <dd>{{ parameters.k1.toFixed(1) }}</dd>
                </div>
                <div>
                    <dt>b</dt>
                    <dd>{{ parameters.b.toFixed(2) }}</dd>
                </div>
                <div>
                    <dt>Document length</dt>
                    <dd>{{ parameters.documentLength }}</dd>
                </div>
                <div>
                    <dt>Average length</dt>
                    <dd>{{ parameters.averageDocumentLength }}</dd>
                </div>
                <div>
                    <dt>IDF</dt>
                    <dd>{{ parameters.inverseDocumentFrequency }}</dd>
                </div>
            </dl>
            <p>
                The line uses the displayed BM25 contribution formula. The zero-frequency point is
                zero, and the selected point matches the value above.
            </p>
        </div>
    </div>
</template>

<style scoped>
.bm25-demo {
    display: grid;
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    gap: var(--space-8);
    align-items: start;
}

.bm25-demo fieldset {
    display: grid;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    border: 0;
}

.bm25-demo legend {
    margin-bottom: var(--space-3);
    color: var(--semantic-text-heading);
    font-weight: 600;
}

.bm25-demo label {
    display: flex;
    min-height: 2.75rem;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    color: var(--semantic-text-primary);
    font-weight: 600;
}

.bm25-demo label output {
    flex: 0 0 auto;
    color: var(--semantic-text-heading);
    font-family: var(--font-family-technical);
    font-weight: 500;
}

.bm25-demo p {
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.bm25-demo__visual {
    min-width: 0;
    padding: var(--space-5);
    background: var(--semantic-surface-primary);
}

.bm25-demo__result {
    margin: 0 0 var(--space-3) !important;
    color: var(--semantic-text-primary) !important;
}

.bm25-demo__chart {
    width: 100%;
    height: 22rem;
}

.bm25-demo__values {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-3);
    margin: var(--space-3) 0 0;
}

.bm25-demo__values dt {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.bm25-demo__values dd {
    margin: 0;
    color: var(--semantic-text-primary);
    font-family: var(--font-family-technical);
}

@media (max-width: 48rem) {
    .bm25-demo {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-5);
    }

    .bm25-demo__chart {
        height: 18rem;
    }
}

@media (max-width: 40rem) {
    .bm25-demo__values {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}
</style>
