<script setup lang="ts">
import { GraduationCap } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import { CREDIT_ARTWORK, CREDIT_FONTS, CREDIT_TECHNOLOGIES } from '@/constants/creditsContent'

const technologyGroups = [
    'Application',
    'Mapping',
    'Visualization',
    'Build and development',
] as const
const breadcrumbItems = [{ label: 'Home', to: { name: 'home' } }, { label: 'Credits' }]
</script>

<template>
    <div class="credits-page">
        <section class="credits-hero" aria-labelledby="credits-title">
            <PageContainer>
                <BaseBreadcrumb :items="breadcrumbItems" />
                <div class="credits-hero__copy">
                    <p class="credits-eyebrow">With appreciation</p>
                    <h1 id="credits-title">Behind every creation.</h1>
                    <p>
                        A little recognition for the knowledge, creativity and resources that help
                        bring Beyond Angkor to life.
                    </p>
                </div>
            </PageContainer>
        </section>

        <PageContainer>
            <div class="credits-content">
                <section class="credits-section credits-academic" aria-labelledby="academic-title">
                    <div class="credits-section__heading">
                        <GraduationCap :size="28" aria-hidden="true" />
                        <h2 id="academic-title">Academic acknowledgement</h2>
                    </div>
                    <p>
                        Beyond Angkor was developed as part of the Information Web Retrieval
                        Analytics course at the Cambodia Academy of Digital Technology (CADT), by
                        Group 03, with academic guidance from Mr. Korat Natt. We acknowledge the
                        learning and guidance that supported this project. This acknowledgement does
                        not imply institutional sponsorship or endorsement.
                    </p>
                </section>

                <section class="credits-section" aria-labelledby="photography-title">
                    <div class="credits-section__intro">
                        <p class="credits-eyebrow">Photography</p>
                        <h2 id="photography-title">Images, with care.</h2>
                    </div>
                    <p>
                        Photography credits will be added as visual assets are reviewed and approved
                        for publication. Temporary third-party photographs are used only in
                        development mockups and are not approved for production publication.
                    </p>
                </section>

                <section class="credits-section" aria-labelledby="artwork-title">
                    <div class="credits-section__intro">
                        <p class="credits-eyebrow">Illustrations and creative assets</p>
                        <h2 id="artwork-title">Made for this journey.</h2>
                    </div>
                    <ul class="credits-artwork" aria-label="Creative assets used by Beyond Angkor">
                        <li v-for="artwork in CREDIT_ARTWORK" :key="artwork.id">
                            <figure>
                                <img
                                    :src="artwork.src"
                                    :alt="artwork.alt"
                                    :width="artwork.width"
                                    :height="artwork.height"
                                    loading="lazy"
                                    decoding="async"
                                />
                                <figcaption>
                                    <h3>{{ artwork.title }}</h3>
                                    <p>{{ artwork.description }}</p>
                                    <p>{{ artwork.attribution }}</p>
                                    <p>{{ artwork.rightsNote }}</p>
                                </figcaption>
                            </figure>
                        </li>
                    </ul>
                </section>

                <section class="credits-section" aria-labelledby="typography-title">
                    <div class="credits-section__intro">
                        <p class="credits-eyebrow">Typography</p>
                        <h2 id="typography-title">Words in their own voice.</h2>
                    </div>
                    <ul class="credits-fonts" aria-label="Fonts used by Beyond Angkor">
                        <li v-for="font in CREDIT_FONTS" :key="font.id">
                            <p class="credits-fonts__name">{{ font.name }}</p>
                            <p
                                class="credits-font-sample"
                                :class="font.className"
                                :lang="font.id === 'noto-sans-khmer' ? 'km' : 'en'"
                            >
                                {{ font.sample }}
                            </p>
                            <p>{{ font.usage }}</p>
                            <p>{{ font.creator }} · {{ font.licenseName }}</p>
                            <a
                                :href="font.licenseHref"
                                :download="font.licenseHref.split('/').at(-1)"
                            >
                                Read the {{ font.name }} license
                            </a>
                        </li>
                    </ul>
                </section>

                <section class="credits-section" aria-labelledby="technology-title">
                    <div class="credits-section__intro">
                        <p class="credits-eyebrow">Open-source technology</p>
                        <h2 id="technology-title">Tools behind the experience.</h2>
                        <p>
                            These libraries and tools are used in the current frontend. Their
                            inclusion does not imply a partnership or endorsement.
                        </p>
                    </div>
                    <div class="credits-technology">
                        <section v-for="group in technologyGroups" :key="group">
                            <h3>{{ group }}</h3>
                            <ul>
                                <li
                                    v-for="technology in CREDIT_TECHNOLOGIES.filter(
                                        (entry) => entry.group === group,
                                    )"
                                    :key="technology.id"
                                >
                                    <div>
                                        <a
                                            :href="technology.projectUrl"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {{ technology.name }}
                                            <span class="visually-hidden"
                                                >(opens in a new tab)</span
                                            >
                                        </a>
                                        <span>
                                            · v{{ technology.version }} ·
                                            {{ technology.licenseName }}</span
                                        >
                                    </div>
                                    <p>{{ technology.usage }}</p>
                                    <a
                                        v-if="technology.licenseNoticeHref"
                                        :href="technology.licenseNoticeHref"
                                        :download="technology.licenseNoticeHref.split('/').at(-1)"
                                    >
                                        Read the {{ technology.name }} license notice
                                    </a>
                                </li>
                            </ul>
                        </section>
                    </div>
                </section>

                <section class="credits-related" aria-labelledby="related-title">
                    <p class="credits-eyebrow">Related project information</p>
                    <h2 id="related-title">Knowledge grows when it is shared.</h2>
                    <p>Learn more about the people and purpose behind Beyond Angkor.</p>
                    <RouterLink :to="{ name: 'about' }">About our project</RouterLink>
                    <RouterLink :to="{ name: 'sources' }">Explore our sources</RouterLink>
                </section>
            </div>
        </PageContainer>
    </div>
</template>

<style scoped>
.credits-page {
    color: var(--semantic-text-primary);
}

.credits-hero {
    padding-block: var(--space-8);
    background: var(--semantic-surface-story);
}

.credits-related a,
.credits-fonts a,
.credits-technology a {
    color: var(--semantic-link);
    text-decoration: underline;
    text-underline-offset: 0.2em;
}

.credits-hero__copy {
    margin-top: var(--space-6);
}

.credits-eyebrow {
    margin: 0;
    color: var(--semantic-text-heading);
    font-family: var(--font-handwritten);
    font-size: 1.5rem;
    line-height: 1.2;
}

.credits-hero h1 {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    font-weight: var(--type-heading-weight);
    line-height: var(--type-heading-leading);
}

.credits-hero__copy > p:last-child {
    max-width: 52rem;
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-body-size);
    line-height: var(--type-body-leading);
}

.credits-content {
    padding-block: var(--space-12) var(--layout-section-gap);
}

.credits-section + .credits-section,
.credits-related {
    margin-top: var(--space-16);
}

.credits-section h2,
.credits-related h2 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    font-weight: var(--type-heading-weight);
    line-height: var(--type-section-leading);
}

.credits-section p,
.credits-related p {
    color: var(--semantic-text-primary);
    font-size: var(--type-body-size);
    line-height: var(--type-body-leading);
}

.credits-academic {
    max-width: var(--layout-max-reading);
}

.credits-section__heading {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    color: var(--semantic-text-heading);
}

.credits-section__heading h2 {
    font-size: var(--type-h3-size);
}

.credits-academic > p,
.credits-section__intro > p:last-child,
.credits-related > p:not(.credits-eyebrow) {
    margin: var(--space-4) 0 0;
}

.credits-artwork,
.credits-fonts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-8);
    margin: var(--space-6) 0 0;
    padding: 0;
    list-style: none;
}

.credits-artwork figure {
    margin: 0;
}

.credits-artwork img {
    display: block;
    width: 100%;
    height: 16rem;
    object-fit: contain;
    object-position: left center;
}

.credits-artwork figcaption {
    max-width: 38rem;
    padding-top: var(--space-3);
}

.credits-artwork h3,
.credits-technology h3 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    font-weight: var(--type-subheading-weight);
}

.credits-artwork figcaption p,
.credits-fonts li > p:not(.credits-fonts__name),
.credits-technology li p {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
}

.credits-fonts li {
    padding-block: var(--space-4);
    border-top: 1px solid var(--semantic-border-decorative);
}

.credits-fonts__name {
    margin: 0;
    color: var(--semantic-text-heading);
    font-weight: var(--type-subheading-weight);
}

.credits-font-sample {
    min-height: 3rem;
    margin: var(--space-3) 0;
    color: var(--semantic-text-primary);
    font-size: 1.5rem;
    overflow-wrap: anywhere;
}

.credits-font-sample--jakarta {
    font-family: var(--font-primary);
}

.credits-font-sample--caveat {
    font-family: var(--font-handwritten);
}

.credits-font-sample--jetbrains {
    font-family: var(--font-technical);
}

.credits-font-sample--khmer {
    font-family: var(--font-khmer);
}

.credits-technology {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-8);
    margin-top: var(--space-6);
}

.credits-technology ul {
    display: grid;
    gap: var(--space-4);
    margin: var(--space-4) 0 0;
    padding: 0;
    list-style: none;
}

.credits-technology li > div {
    overflow-wrap: anywhere;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.credits-related {
    padding-block: var(--space-8);
    border-top: 1px solid var(--semantic-border-decorative);
}

.credits-related > a {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    margin-top: var(--space-3);
    font-weight: var(--type-subheading-weight);
}

@media (max-width: 47.999rem) {
    .credits-hero {
        padding-block: var(--space-6);
    }

    .credits-hero__copy {
        margin-top: var(--space-4);
    }

    .credits-content {
        padding-block: var(--space-8) var(--space-12);
    }

    .credits-section + .credits-section,
    .credits-related {
        margin-top: var(--space-12);
    }

    .credits-artwork,
    .credits-fonts,
    .credits-technology {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-6);
    }

    .credits-artwork img {
        height: 13rem;
    }
}
</style>
