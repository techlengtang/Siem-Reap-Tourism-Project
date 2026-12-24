<script setup lang="ts">
import { MapPinned } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import PageContainer from '@/components/common/PageContainer.vue'
import { getPublicEnv } from '@/config/runtimeEnv'

const canOpenDevelopmentMap = import.meta.env.DEV && getPublicEnv().dataMode === 'mock'
</script>

<template>
    <section class="map-discovery" aria-labelledby="map-discovery-title">
        <PageContainer>
            <div class="map-discovery__layout">
                <div class="map-discovery__content">
                    <p class="map-discovery__eyebrow">Find your own path</p>
                    <h2 id="map-discovery-title" class="map-discovery__title">
                        A new adventure around every corner.
                    </h2>
                    <p class="map-discovery__description">
                        Explore Siem Reap from a different perspective and discover places to visit
                        through our destination map.
                    </p>
                    <RouterLink
                        v-if="canOpenDevelopmentMap"
                        class="map-discovery__action"
                        :to="{ name: 'explore', query: { view: 'map' } }"
                    >
                        Explore destinations on the map
                    </RouterLink>
                    <p v-else class="map-discovery__availability">
                        The destination map is coming soon.
                    </p>
                </div>

                <div class="map-discovery__preview">
                    <MapPinned :size="40" aria-hidden="true" />
                    <p>A destination map is planned for a future update.</p>
                </div>
            </div>
        </PageContainer>
    </section>
</template>

<style scoped>
.map-discovery {
    padding-block: var(--layout-section-gap);
    background: var(--semantic-surface-secondary);
}

.map-discovery__layout {
    display: grid;
    align-items: center;
    gap: var(--space-8);
}

.map-discovery__content {
    display: grid;
    justify-items: start;
    gap: var(--space-4);
}

.map-discovery__eyebrow,
.map-discovery__title,
.map-discovery__description,
.map-discovery__availability,
.map-discovery__preview p {
    margin: 0;
}

.map-discovery__action {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    color: var(--semantic-action-link);
    font-weight: var(--type-button-weight);
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

.map-discovery__eyebrow {
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
}

.map-discovery__title {
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.map-discovery__description,
.map-discovery__availability {
    color: var(--semantic-text-secondary);
}

.map-discovery__preview {
    display: grid;
    min-height: 12rem;
    align-content: center;
    justify-items: center;
    gap: var(--space-3);
    padding: var(--space-8);
    color: var(--semantic-text-heading);
    text-align: center;
}

@media (min-width: 48rem) {
    .map-discovery__layout {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-12);
    }
}
</style>
