<script setup lang="ts">
import { ArrowRight, Compass } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import PageContainer from '@/components/common/PageContainer.vue'
</script>

<template>
    <section class="not-found" aria-labelledby="not-found-title">
        <PageContainer>
            <div class="not-found__content">
                <Compass class="not-found__icon" :size="44" stroke-width="1.5" aria-hidden="true" />
                <p class="not-found__eyebrow">A little off the beaten path</p>
                <h1 id="not-found-title">Looks like you've taken a little detour.</h1>
                <p class="not-found__description">
                    The page you're looking for may have moved or no longer exists. There are still
                    plenty of places to discover.
                </p>
                <nav class="not-found__actions" aria-label="Page recovery">
                    <RouterLink
                        class="not-found__action not-found__action--primary"
                        :to="{ name: 'home' }"
                    >
                        Back to Home
                    </RouterLink>
                    <RouterLink
                        class="not-found__action not-found__action--secondary"
                        :to="{ name: 'explore' }"
                    >
                        Explore Siem Reap
                        <ArrowRight :size="18" aria-hidden="true" />
                    </RouterLink>
                </nav>
            </div>
        </PageContainer>
    </section>
</template>

<style scoped>
.not-found {
    display: grid;
    min-height: 60vh;
    align-items: center;
    padding-block: var(--layout-section-gap);
    background: var(--semantic-surface-story);
    text-align: center;
}

.not-found__content {
    display: grid;
    justify-items: center;
    gap: var(--space-4);
    width: min(100%, var(--layout-max-reading));
    margin-inline: auto;
}

.not-found__icon {
    color: var(--semantic-action-primary);
}

.not-found__eyebrow {
    margin: 0;
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.not-found h1 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    line-height: var(--type-h1-leading);
}

.not-found__description {
    margin: 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.not-found__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-3);
    margin-top: var(--space-3);
}

.not-found__action {
    display: inline-flex;
    min-height: var(--button-height);
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--button-inline-padding);
    border: 1px solid var(--semantic-action-primary);
    border-radius: var(--radius-button);
    font-size: var(--type-button-size);
    font-weight: var(--type-button-weight);
    text-decoration: none;
}

.not-found__action--primary {
    color: var(--palette-white);
    background: var(--semantic-action-primary);
}

.not-found__action--primary:hover {
    background: var(--semantic-action-primary-hover);
}

.not-found__action--secondary {
    color: var(--semantic-action-primary);
    background: transparent;
}

.not-found__action--secondary:hover {
    background: var(--palette-outline-hover);
}

.not-found__action:focus-visible {
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

@media (max-width: 29.999rem) {
    .not-found__actions {
        width: 100%;
        flex-direction: column;
    }

    .not-found__action {
        width: 100%;
    }
}
</style>
