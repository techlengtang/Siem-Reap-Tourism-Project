<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

import SearchBar from '@/components/home/SearchBar.vue'
import SuggestedSearches from '@/components/home/SuggestedSearches.vue'
import heroDesktopUrl from '@/assets/illustrations/hero/hero-siem-reap-desktop.jpg'

const query = ref('')
</script>

<template>
    <section class="hero-section" aria-labelledby="home-hero-title">
        <picture class="hero-section__artwork" aria-hidden="true">
            <img
                :src="heroDesktopUrl"
                alt=""
                width="1774"
                height="887"
                loading="eager"
                fetchpriority="high"
                decoding="async"
            />
        </picture>

        <div class="hero-section__content">
            <div class="hero-section__introduction">
                <p class="hero-section__tagline">Every Place Has a Story.</p>
                <h1 id="home-hero-title" class="hero-section__title">
                    <span class="hero-section__title-line">Discover the wonders</span>
                    <span class="hero-section__title-line hero-section__title-handwritten">
                        of Siem Reap.
                    </span>
                </h1>
            </div>

            <p class="hero-section__description">
                From ancient temples to peaceful landscapes, discover the places, people, and
                stories that make Siem Reap extraordinary.
            </p>

            <div class="hero-section__discovery">
                <SearchBar v-model="query" />
                <SuggestedSearches />

                <RouterLink class="hero-section__explore" :to="{ name: 'explore' }">
                    <span>Start exploring</span>
                    <ArrowRight :size="16" aria-hidden="true" />
                </RouterLink>
            </div>
        </div>
    </section>
</template>

<style scoped>
.hero-section {
    position: relative;
    display: grid;
    min-height: max(100vh, var(--layout-hero-min-height));
    min-height: max(100dvh, var(--layout-hero-min-height));
    place-items: center;
    overflow: hidden;
    padding: calc(var(--layout-header-height) + var(--layout-hero-top-padding))
        var(--layout-container-padding) calc(var(--space-32) + var(--space-16) + var(--space-8));
    isolation: isolate;
    --hero-text-primary: var(--palette-ivory);
    --hero-text-accent: var(--palette-sunshine);
    --hero-text-secondary: #e8e9df;
    --hero-overlay-rgb: 20 37 27;
    background: var(--palette-forest);
}

.hero-section__artwork {
    position: absolute;
    z-index: -1;
    inset: 0;
    display: block;
    overflow: hidden;
}

.hero-section__artwork img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
}

.hero-section::before {
    position: absolute;
    z-index: 0;
    inset: 0 0 auto;
    height: clamp(12rem, 42vh, 24rem);
    backdrop-filter: blur(8px);
    content: '';
    mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
    pointer-events: none;
    -webkit-backdrop-filter: blur(8px);
    -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
}

.hero-section::after {
    position: absolute;
    z-index: 0;
    inset: 0;
    background: linear-gradient(
        180deg,
        rgb(var(--hero-overlay-rgb) / 38%) 0%,
        rgb(var(--hero-overlay-rgb) / 42%) 50%,
        rgb(var(--hero-overlay-rgb) / 55%) 100%
    );
    backdrop-filter: blur(2px);
    content: '';
    pointer-events: none;
    -webkit-backdrop-filter: blur(2px);
}

.hero-section__content {
    position: relative;
    z-index: 1;
    display: flex;
    width: min(100%, var(--layout-max-hero-heading));
    flex-direction: column;
    align-items: center;
    gap: var(--space-6);
    text-align: center;
}

.hero-section__introduction {
    display: grid;
    justify-items: center;
    gap: var(--space-3);
}

.hero-section__tagline {
    margin: 0;
    color: var(--hero-text-primary);
    font-size: var(--hero-tagline-size);
    font-weight: var(--type-navigation-weight);
    letter-spacing: 0.12em;
    text-transform: uppercase;
}

.hero-section__title {
    max-width: 100%;
    margin: 0;
    color: var(--hero-text-primary);
    font-size: var(--hero-title-size);
    font-weight: var(--type-heading-weight);
    letter-spacing: var(--type-hero-tracking);
    line-height: 1.1;
    overflow-wrap: anywhere;
}

.hero-section__title-line {
    display: block;
}

.hero-section__title-handwritten {
    display: inline-block;
    font-family: var(--font-family-handwritten);
    font-size: var(--hero-handwritten-size);
    font-weight: 600;
    letter-spacing: normal;
    line-height: 1.08;
    text-decoration-line: underline;
    color: var(--hero-text-accent);
    text-decoration-color: var(--hero-text-accent);
    text-decoration-thickness: 0.1em;
    text-underline-offset: 0.04em;
    text-decoration-skip-ink: none;
}

.hero-section__description {
    max-width: var(--layout-max-hero-description);
    margin: 0;
    color: var(--hero-text-secondary);
    font-size: var(--hero-description-size);
    line-height: 1.65;
}

.hero-section__discovery {
    display: grid;
    width: min(100%, var(--layout-max-hero-search));
    justify-items: center;
}

.hero-section__discovery :deep(.suggested-searches) {
    margin-top: var(--space-3);
}

.hero-section__discovery :deep(.suggested-searches__label) {
    color: var(--hero-text-secondary);
}

.hero-section__discovery :deep(.suggested-searches__list a) {
    color: var(--hero-text-primary);
}

.hero-section__discovery :deep(.suggested-searches__list a:hover) {
    color: var(--hero-text-accent);
}

.hero-section__discovery :deep(.suggested-searches__list li:not(:last-child)::after) {
    color: color-mix(in srgb, var(--hero-text-secondary) 70%, transparent);
}

.hero-section__explore {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    padding-inline: var(--space-3);
    color: var(--hero-text-accent);
    font-size: 0.875rem;
    font-weight: var(--type-button-weight);
    text-decoration: underline;
    text-decoration-color: transparent;
    text-underline-offset: 0.25em;
    margin-top: var(--space-4);
    transition: text-decoration-color var(--duration-normal) var(--motion-ease-standard);
}

.hero-section__explore:hover {
    text-decoration-color: currentColor;
}

.hero-section__explore svg {
    transition: transform var(--duration-normal) var(--motion-ease-standard);
}

.hero-section__explore:hover svg {
    transform: translateX(var(--space-1));
}

.hero-section__explore:focus-visible,
.hero-section__discovery :deep(.suggested-searches__list a:focus-visible) {
    outline-color: var(--hero-text-accent);
}

.hero-section {
    --hero-tagline-size: 0.6875rem;
    --hero-title-size: 2.25rem;
    --hero-handwritten-size: 3rem;
    --hero-description-size: 0.9375rem;
}

@media (min-width: 48rem) {
    .hero-section {
        --hero-tagline-size: 0.75rem;
        --hero-title-size: 3.25rem;
        --hero-handwritten-size: 4rem;
        --hero-description-size: 1rem;
    }
}

@media (min-width: 64rem) {
    .hero-section {
        --hero-title-size: 4rem;
        --hero-handwritten-size: 5rem;
        --hero-description-size: 1.0625rem;
    }
}

@media (prefers-reduced-motion: reduce) {
    .hero-section__explore,
    .hero-section__explore svg {
        transition-duration: 0ms;
    }
}
</style>
