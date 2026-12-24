<script setup lang="ts">
import { computed, ref } from 'vue'

import BaseButton from '@/components/common/BaseButton.vue'
import { cosineSimilarityFromAngle } from '@/utils/methodologyExamples'

const angle = ref(35)
const similarity = computed(() => cosineSimilarityFromAngle(angle.value))
const radians = computed(() => (angle.value * Math.PI) / 180)
const origin = { x: 190, y: 190 }
const vectorLength = 125
const queryEnd = computed(() => ({ x: origin.x + vectorLength, y: origin.y }))
const documentEnd = computed(() => ({
    x: origin.x + Math.cos(radians.value) * vectorLength,
    y: origin.y - Math.sin(radians.value) * vectorLength,
}))
const angleArc = computed(() => {
    const radius = 42
    const endX = origin.x + Math.cos(radians.value) * radius
    const endY = origin.y - Math.sin(radians.value) * radius
    return `M ${origin.x + radius} ${origin.y} A ${radius} ${radius} 0 0 0 ${endX} ${endY}`
})
const angleLabel = computed(() => ({
    x: origin.x + Math.cos(radians.value / 2) * 58,
    y: origin.y - Math.sin(radians.value / 2) * 58,
}))

function reset() {
    angle.value = 35
}
</script>

<template>
    <div class="cosine-demo">
        <div class="cosine-demo__control">
            <label for="cosine-angle">Angle between the nonzero vectors</label>
            <input
                id="cosine-angle"
                v-model.number="angle"
                class="methodology-range"
                type="range"
                min="0"
                max="90"
                step="1"
            />
            <output for="cosine-angle">{{ angle }}°</output>
            <p>
                A smaller angle means the vector directions are more similar. This two-dimensional
                geometry example illustrates the cosine calculation.
            </p>
            <p class="cosine-demo__result">
                Cosine similarity: <strong>{{ similarity.toFixed(4) }}</strong>
            </p>
            <p class="cosine-demo__formula">
                <code>cosine(q, d) = dot(q, d) / (norm(q) × norm(d))</code>
            </p>
            <BaseButton variant="secondary" @click="reset">Reset angle</BaseButton>
        </div>

        <div class="cosine-demo__visual">
            <svg
                viewBox="0 0 380 250"
                role="img"
                preserveAspectRatio="xMidYMid meet"
                :aria-label="`Coordinate plot with query and document vectors separated by ${angle} degrees. Cosine similarity is ${similarity.toFixed(4)}.`"
            >
                <defs>
                    <marker
                        id="cosine-query-arrow"
                        markerWidth="8"
                        markerHeight="8"
                        refX="7"
                        refY="4"
                        orient="auto"
                        markerUnits="userSpaceOnUse"
                    >
                        <path d="M0,0 L8,4 L0,8 Z" fill="#4279A8" />
                    </marker>
                    <marker
                        id="cosine-document-arrow"
                        markerWidth="8"
                        markerHeight="8"
                        refX="7"
                        refY="4"
                        orient="auto"
                        markerUnits="userSpaceOnUse"
                    >
                        <path d="M0,0 L8,4 L0,8 Z" fill="#568649" />
                    </marker>
                </defs>
                <g class="cosine-demo__grid" aria-hidden="true">
                    <line
                        v-for="x in [40, 90, 140, 190, 240, 290, 340]"
                        :key="`x-${x}`"
                        :x1="x"
                        y1="35"
                        :x2="x"
                        y2="220"
                    />
                    <line
                        v-for="y in [40, 90, 140, 190, 220]"
                        :key="`y-${y}`"
                        x1="40"
                        :y1="y"
                        x2="340"
                        :y2="y"
                    />
                </g>
                <line x1="40" :y1="origin.y" x2="340" :y2="origin.y" class="cosine-demo__axis" />
                <line :x1="origin.x" y1="35" :x2="origin.x" y2="220" class="cosine-demo__axis" />
                <circle :cx="origin.x" :cy="origin.y" r="4" class="cosine-demo__origin" />
                <path v-if="angle > 0" :d="angleArc" class="cosine-demo__angle" />
                <text
                    :x="angle === 0 ? origin.x + 15 : angleLabel.x"
                    :y="angle === 0 ? origin.y + 22 : angleLabel.y"
                    class="cosine-demo__angle-label"
                >
                    {{ angle }}°
                </text>
                <line
                    :x1="origin.x"
                    :y1="origin.y"
                    :x2="queryEnd.x"
                    :y2="queryEnd.y"
                    class="cosine-demo__query-vector"
                    marker-end="url(#cosine-query-arrow)"
                />
                <line
                    :x1="origin.x"
                    :y1="origin.y"
                    :x2="documentEnd.x"
                    :y2="documentEnd.y"
                    class="cosine-demo__document-vector"
                    marker-end="url(#cosine-document-arrow)"
                />
                <text v-if="angle === 0" :x="origin.x + 15" :y="origin.y + 38">
                    Vectors overlap
                </text>
            </svg>
            <ul class="cosine-demo__legend" aria-label="Vector legend">
                <li><span class="cosine-demo__swatch cosine-demo__swatch--query" />Query vector</li>
                <li>
                    <span class="cosine-demo__swatch cosine-demo__swatch--document" />Document
                    vector
                </li>
            </ul>
            <p class="cosine-demo__equivalent">
                The dot product compares component-wise alignment. Dividing by vector magnitudes
                normalizes the comparison. Cosine similarity is not a probability of relevance.
            </p>
        </div>
    </div>
</template>

<style scoped>
.cosine-demo {
    display: grid;
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    gap: var(--space-8);
    align-items: start;
}

.cosine-demo__control label {
    display: block;
    margin-bottom: var(--space-3);
    color: var(--semantic-text-primary);
    font-weight: 600;
}

.cosine-demo__control output {
    display: block;
    margin-top: var(--space-2);
    color: var(--semantic-text-heading);
    font-family: var(--font-family-technical);
}

.cosine-demo p {
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.cosine-demo__result {
    color: var(--semantic-text-primary) !important;
    font-size: var(--type-h4-size);
}

.cosine-demo__formula code {
    overflow-wrap: anywhere;
}

.cosine-demo__visual {
    min-width: 0;
    padding: var(--space-5);
    background: var(--semantic-surface-primary);
}

.cosine-demo svg {
    display: block;
    width: min(100%, 42rem);
    height: auto;
    margin-inline: auto;
}

.cosine-demo svg text {
    fill: var(--semantic-text-secondary);
    font-family: var(--font-family-primary);
    font-size: 10px;
}

.cosine-demo__grid line {
    stroke: var(--semantic-border-decorative);
    stroke-width: 0.75;
}

.cosine-demo__axis {
    stroke: var(--semantic-text-secondary);
    stroke-width: 1.5;
}

.cosine-demo__origin {
    fill: var(--semantic-text-heading);
}

.cosine-demo__query-vector,
.cosine-demo__document-vector {
    stroke-width: 3;
    stroke-linecap: round;
}

.cosine-demo__query-vector {
    stroke: #4279a8;
}

.cosine-demo__document-vector {
    stroke: #568649;
}

.cosine-demo__angle {
    fill: none;
    stroke: var(--semantic-text-secondary);
    stroke-width: 1.5;
}

.cosine-demo__angle-label {
    font-weight: 600;
}

.cosine-demo__legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin: var(--space-3) 0 0;
    padding: 0;
    color: var(--semantic-text-secondary);
    list-style: none;
}

.cosine-demo__legend li {
    display: flex;
    align-items: center;
    gap: var(--space-2);
}

.cosine-demo__swatch {
    width: 1rem;
    height: 0.2rem;
    background: currentColor;
}

.cosine-demo__swatch--query {
    color: #4279a8;
}

.cosine-demo__swatch--document {
    color: #568649;
}

@media (max-width: 48rem) {
    .cosine-demo {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-5);
    }
}
</style>
