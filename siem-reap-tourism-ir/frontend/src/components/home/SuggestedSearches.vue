<script setup lang="ts">
import { RouterLink } from 'vue-router'

const suggestions = [
    'Ancient temples',
    'Waterfalls',
    'Floating villages',
    'Khmer architecture',
    'Nature and wildlife',
]
</script>

<template>
    <nav class="suggested-searches" aria-label="Suggested searches">
        <span class="suggested-searches__label">Try searching:</span>
        <ul class="suggested-searches__list">
            <li v-for="suggestion in suggestions" :key="suggestion">
                <RouterLink
                    :to="{
                        name: 'search',
                        query: { q: suggestion, method: 'bm25' },
                    }"
                >
                    {{ suggestion }}
                </RouterLink>
            </li>
        </ul>
    </nav>
</template>

<style scoped>
.suggested-searches {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--space-1) var(--space-2);
    color: var(--semantic-text-heading);
}

.suggested-searches__label {
    font-size: 0.8125rem;
    font-weight: var(--type-navigation-weight);
}

.suggested-searches__list {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0 var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
}

.suggested-searches__list a {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    padding-inline: var(--space-1);
    color: var(--semantic-text-heading);
    font-size: 0.8125rem;
    font-weight: var(--type-navigation-weight);
    text-decoration: underline;
    text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
    text-underline-offset: 0.2em;
    transition:
        color var(--duration-normal) var(--motion-ease-standard),
        text-decoration-color var(--duration-normal) var(--motion-ease-standard);
}

.suggested-searches__list a:hover {
    color: var(--semantic-action-primary-hover);
    text-decoration-color: currentColor;
}

.suggested-searches__list li:not(:last-child)::after {
    color: var(--semantic-text-secondary);
    content: '·';
    pointer-events: none;
}

@media (max-width: 47.999rem) {
    .suggested-searches__label,
    .suggested-searches__list a {
        font-size: 0.75rem;
    }
}

@media (prefers-reduced-motion: reduce) {
    .suggested-searches__list a {
        transition-duration: 0ms;
    }
}
</style>
