<script setup lang="ts">
import { computed } from 'vue'

import type { DestinationVisitorInformation } from '@/types/destination-details.types'

const props = defineProps<{
    information: DestinationVisitorInformation | null
}>()

const rows = computed(() => {
    const information = props.information
    if (!information) return []

    const admission = information.admissionFee
    const admissionText =
        admission?.type === 'free'
            ? 'Free admission'
            : admission?.type === 'paid'
              ? admission.amount === null || !admission.currency
                  ? (admission.notes ?? 'Paid; amount not available')
                  : `${admission.amount} ${admission.currency}${admission.notes ? ` — ${admission.notes}` : ''}`
              : admission?.type === 'variable'
                ? (admission.notes ?? 'Varies')
                : null

    return [
        ['Opening hours', information.openingHours],
        ['Operating days', information.operatingDays?.join(', ')],
        ['Admission', admissionText],
        ['Tickets', information.ticketInformation],
        ['Best time to visit', information.bestTimeToVisit],
        ['Estimated visit', information.estimatedVisitDuration],
        ['Dress code', information.dressCode],
        ['Visitor rules', information.visitorRules?.join(' ')],
        ['Accessibility', information.accessibilityInformation],
        ['Facilities', information.facilities?.join(', ')],
        ['Getting there', information.transportationOptions?.join(', ')],
        ['Distance from city', information.distanceFromCity],
        ['Official website', information.officialWebsite],
        ['Contact', information.contactInformation],
        ['Notes', information.openingNotes],
    ].filter((row): row is [string, string] => Boolean(row[1]?.trim()))
})
</script>

<template>
    <aside class="visitor-info" aria-labelledby="visitor-info-title">
        <h2 id="visitor-info-title">Plan your visit</h2>
        <dl v-if="rows.length" class="visitor-info__list">
            <div v-for="[label, value] in rows" :key="label">
                <dt>{{ label }}</dt>
                <dd>{{ value }}</dd>
            </div>
        </dl>
        <p v-else class="visitor-info__unavailable">
            Visitor information has not yet been recorded.
        </p>
    </aside>
</template>

<style scoped>
.visitor-info {
    align-self: start;
    padding: var(--space-5);
    background: var(--semantic-surface-story);
}

.visitor-info h2 {
    margin: 0 0 var(--space-4);
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.visitor-info__list {
    display: grid;
    gap: var(--space-4);
    margin: 0;
}

.visitor-info__list div {
    display: grid;
    gap: var(--space-1);
}

.visitor-info__list dt {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    font-weight: var(--type-metadata-weight);
}

.visitor-info__list dd,
.visitor-info__unavailable {
    margin: 0;
    color: var(--semantic-text-primary);
}

.visitor-info__unavailable {
    line-height: var(--type-body-leading);
}

@media (min-width: 64rem) {
    .visitor-info {
        position: sticky;
        top: calc(var(--layout-header-height) + var(--space-4));
    }
}
</style>
