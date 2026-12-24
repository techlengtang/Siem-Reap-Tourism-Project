<script setup lang="ts">
import { RouterLink } from 'vue-router'

import { FOOTER_GROUPS } from '@/constants/navigation'
import logo from '@/assets/branding/logo-primary.webp'

const currentYear = new Date().getFullYear()
</script>

<template>
    <footer class="site-footer">
        <div class="site-footer__inner">
            <section class="site-footer__brand" aria-labelledby="footer-brand-title">
                <h2 id="footer-brand-title" class="site-footer__brand-name">
                    <RouterLink :to="{ name: 'home' }">
                        <img
                            :src="logo"
                            alt="Beyond Angkor"
                            width="384"
                            height="192"
                            loading="lazy"
                            decoding="async"
                        />
                    </RouterLink>
                </h2>
                <p class="site-footer__tagline">Every Place Has a Story.</p>
                <p class="site-footer__description">
                    Discover the heritage, culture, natural beauty and hidden gems of Siem Reap. A
                    journey beyond the familiar, one place at a time.
                </p>
            </section>

            <nav
                v-for="group in FOOTER_GROUPS"
                :key="group.title"
                class="site-footer__group"
                :aria-label="group.title"
            >
                <h2 class="site-footer__heading">{{ group.title }}</h2>
                <ul>
                    <li v-for="link in group.links" :key="link.label">
                        <RouterLink :to="link.to">{{ link.label }}</RouterLink>
                    </li>
                </ul>
            </nav>
        </div>
        <div class="site-footer__bottom">
            <div class="site-footer__bottom-inner">
                <span>© {{ currentYear }} Beyond Angkor. All rights reserved.</span>
            </div>
        </div>
    </footer>
</template>

<style scoped>
.site-footer {
    color: var(--palette-white);
    background: var(--palette-forest);
}

.site-footer__inner {
    display: grid;
    width: 100%;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-8) var(--space-6);
    margin-inline: auto;
    padding: var(--space-5) var(--layout-container-padding);
}

.site-footer__brand {
    grid-column: 1 / -1;
    max-width: 28rem;
}

.site-footer__brand-name,
.site-footer__heading {
    margin: 0;
    color: var(--palette-white);
    font-size: var(--type-navigation-size);
    font-weight: var(--type-heading-weight);
}

.site-footer__brand-name a {
    display: inline-flex;
    max-width: 100%;
    align-items: center;
}

.site-footer__brand-name img {
    display: block;
    width: clamp(8rem, 10vw, 9rem);
    max-width: 100%;
    height: auto;
}

.site-footer__heading {
    font-size: var(--type-card-description-size);
}

.site-footer__tagline {
    margin: var(--space-4) 0 0;
    font-size: var(--type-body-size);
    font-weight: var(--type-subheading-weight);
}

.site-footer__description {
    max-width: 28rem;
    margin: var(--space-3) 0 0;
    color: var(--palette-white);
    font-size: var(--type-card-description-size);
    line-height: var(--type-card-description-leading);
}

.site-footer__group ul {
    display: grid;
    gap: var(--space-1);
    margin: var(--space-3) 0 0;
    padding: 0;
    list-style: none;
}

.site-footer__group a {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    color: var(--palette-white);
    font-size: var(--type-card-description-size);
    font-weight: var(--type-body-weight);
    text-decoration: underline;
    text-decoration-color: transparent;
    text-underline-offset: 0.2em;
}

.site-footer__group a:hover {
    text-decoration-color: currentColor;
}

.site-footer__bottom {
    border-top: 1px solid rgb(255 255 255 / 32%);
}

.site-footer__bottom-inner {
    display: flex;
    width: 100%;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    gap: var(--space-2);
    margin-inline: auto;
    padding-block: var(--space-3);
    padding-inline: var(--layout-container-padding);
    font-size: var(--type-metadata-size);
}

@media (min-width: 48rem) {
    .site-footer__inner {
        grid-template-columns: 2fr 1fr 1fr 1fr;
        gap: var(--space-8);
        padding-block: var(--space-6);
    }

    .site-footer__brand {
        grid-column: auto;
    }
}

@media (min-width: 64rem) {
    .site-footer__inner {
        padding-block: var(--space-8);
    }

    .site-footer__group a {
        min-height: 2rem;
    }
}
</style>
