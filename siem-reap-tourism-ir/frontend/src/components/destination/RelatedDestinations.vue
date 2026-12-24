<script setup lang="ts">
import DestinationCard from '@/components/destination/DestinationCard.vue'
import type { DestinationCardModel } from '@/types/destination.types'
import type { DestinationDetails } from '@/types/destination-details.types'

defineProps<{
    destinations: DestinationDetails[]
}>()

function toDestinationCard(destination: DestinationDetails): DestinationCardModel {
    const { location } = destination
    const locationLabel = location.district
        ? `${location.district} District${location.province ? `, ${location.province} Province` : ''}`
        : location.province
          ? `${location.province} Province`
          : null

    return {
        slug: destination.slug,
        nameEn: destination.nameEn,
        nameKm: destination.nameKm,
        categoryLabel: destination.categoryLabel,
        locationLabel,
        summary: destination.summary,
        coverImage: destination.images[0] ?? null,
    }
}
</script>

<template>
    <section v-if="destinations.length" class="related-destinations">
        <h2>Related destinations</h2>
        <div class="related-destinations__grid">
            <DestinationCard
                v-for="destination in destinations.slice(0, 3)"
                :key="destination.id"
                :destination="toDestinationCard(destination)"
            />
        </div>
    </section>
</template>

<style scoped>
.related-destinations h2 {
    margin: 0 0 var(--space-6);
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.related-destinations__grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-6);
}

@media (min-width: 48rem) {
    .related-destinations__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-8);
    }
}

@media (min-width: 64rem) {
    .related-destinations__grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}
</style>
