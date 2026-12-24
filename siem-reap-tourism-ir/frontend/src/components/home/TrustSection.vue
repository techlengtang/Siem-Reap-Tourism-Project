<script setup lang="ts">
import { BookOpen, GraduationCap, Search } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import PageContainer from '@/components/common/PageContainer.vue'

const trustItems = [
    {
        title: 'Source transparency',
        description: 'The project aims to make the origins of destination information clear.',
        icon: BookOpen,
    },
    {
        title: 'Meaningful search',
        description: 'The project explores information retrieval for discovering relevant places.',
        icon: Search,
    },
    {
        title: 'Built for learning',
        description: 'A student research project connecting information retrieval and tourism.',
        icon: GraduationCap,
    },
]
</script>

<template>
    <section class="trust-section" aria-labelledby="trust-section-title">
        <PageContainer>
            <header class="trust-section__header">
                <p class="trust-section__eyebrow">Discover with confidence</p>
                <h2 id="trust-section-title" class="trust-section__title">
                    Every discovery comes with a story.
                </h2>
                <p class="trust-section__description">
                    A more thoughtful way to explore Siem Reap.
                </p>
            </header>

            <div class="trust-section__items">
                <article v-for="item in trustItems" :key="item.title" class="trust-section__item">
                    <component :is="item.icon" :size="32" aria-hidden="true" />
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.description }}</p>
                </article>
            </div>

            <RouterLink class="trust-section__link" :to="{ name: 'about' }">
                Learn about our project
            </RouterLink>
        </PageContainer>
    </section>
</template>

<style scoped>
.trust-section {
    padding-block: var(--layout-section-gap);
    background: var(--semantic-surface-story);
    text-align: center;
}

.trust-section__header {
    display: grid;
    justify-items: center;
    gap: var(--space-3);
    margin-bottom: var(--space-8);
}

.trust-section__eyebrow,
.trust-section__title,
.trust-section__description,
.trust-section__item h3,
.trust-section__item p {
    margin: 0;
}

.trust-section__eyebrow {
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
}

.trust-section__title {
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.trust-section__description,
.trust-section__item p {
    color: var(--semantic-text-secondary);
}

.trust-section__items {
    display: grid;
    gap: var(--space-8);
}

.trust-section__item {
    display: grid;
    justify-items: center;
    gap: var(--space-3);
    color: var(--semantic-text-heading);
}

.trust-section__item h3 {
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.trust-section__link {
    display: inline-flex;
    min-height: var(--button-height);
    align-items: center;
    margin-top: var(--space-8);
    color: var(--semantic-link);
    font-size: var(--type-button-size);
    font-weight: var(--type-button-weight);
    text-underline-offset: 0.2em;
}

.trust-section__link:focus-visible {
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

@media (min-width: 48rem) {
    .trust-section__items {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--space-6);
    }
}
</style>
