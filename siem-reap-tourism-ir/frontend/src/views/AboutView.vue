<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { ArrowRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import BaseImage from '@/components/common/BaseImage.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import { ABOUT_PURPOSES, PROJECT_TEAM, RETRIEVAL_METHODS } from '@/constants/aboutContent'
import moreInSiemReapImage from '@/assets/illustrations/about/more-in-siemreap.webp'
import teamJourneyImage from '@/assets/illustrations/about/team-journey.webp'

import type { ProjectTeamMember } from '@/types/about.types'

const teamMembers = ref<ProjectTeamMember[]>(PROJECT_TEAM.map((member) => ({ ...member })))

const originalDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]')
const initialDescription = originalDescription?.content ?? null

if (originalDescription) {
    originalDescription.content =
        "Discover the story, purpose and people behind Beyond Angkor, a student Information Retrieval project exploring Siem Reap's cultural and natural heritage."
}

function restoreDescription() {
    if (!originalDescription) return
    if (initialDescription !== null) originalDescription.content = initialDescription
}

onBeforeUnmount(restoreDescription)

async function loadDevelopmentTeamQuotes() {
    if (!import.meta.env.DEV) return

    const { ABOUT_TEAM_QUOTES } = await import('@/mocks/aboutTeamQuotesMock')
    const quoteById = new Map(ABOUT_TEAM_QUOTES.map((entry) => [entry.id, entry]))

    teamMembers.value = teamMembers.value.map((member) => {
        const suggestedQuote = quoteById.get(member.id)
        if (!suggestedQuote) return member

        return {
            ...member,
            quote: suggestedQuote.quote,
            quoteApproved: suggestedQuote.quoteApproved,
        }
    })
}

void loadDevelopmentTeamQuotes()
</script>

<template>
    <div class="about-page">
        <section class="about-hero" aria-labelledby="about-title">
            <PageContainer class="about-page__container">
                <div class="about__inner about-hero__content">
                    <p class="about__eyebrow">Every place has a story</p>
                    <h1 id="about-title" class="about-hero__title">
                        <span>Beyond the places.</span>
                        <span class="about-hero__title-accent">Behind the stories.</span>
                    </h1>
                    <p class="about-hero__description">
                        A journey through Siem Reap, powered by curiosity, culture and technology.
                    </p>
                </div>
            </PageContainer>
        </section>

        <section class="about-section about-story" aria-labelledby="about-story-title">
            <PageContainer class="about-page__container">
                <div class="about__inner about-story__layout">
                    <div class="about-story__image">
                        <BaseImage
                            :src="moreInSiemReapImage"
                            alt="Illustration of travelers exploring together and taking photographs."
                            :aspect-ratio="4 / 5"
                            :focal-point="{ x: 0.5, y: 0 }"
                            fit="cover"
                            fallback-text="Story illustration unavailable"
                        />
                    </div>
                    <div class="about-story__copy">
                        <p class="about__eyebrow">Our story</p>
                        <h2 id="about-story-title" class="about__heading">
                            There is more to Siem Reap.
                        </h2>
                        <p>
                            Siem Reap is often recognized for Angkor Wat, but its identity extends
                            far beyond its ancient temples. From peaceful landscapes and traditional
                            villages to local markets, museums and cultural experiences, there are
                            many places waiting to be explored.
                        </p>
                        <p>
                            As Data Science students, we wanted to explore how technology could help
                            people discover these places while making tourism information easier to
                            find and understand.
                        </p>
                        <p>
                            Beyond Angkor brings these two ideas together: our appreciation for
                            Cambodia's cultural and natural heritage, and our interest in
                            Information Retrieval.
                        </p>
                    </div>
                </div>
            </PageContainer>
        </section>

        <section class="about-section about-purpose" aria-labelledby="about-purpose-title">
            <PageContainer class="about-page__container">
                <div class="about__inner about__inner--constrained">
                    <header class="about-section__header">
                        <p class="about__eyebrow">What drives us</p>
                        <h2 id="about-purpose-title" class="about__heading">
                            Discover. Retrieve. Understand.
                        </h2>
                        <p>
                            Our goal is to make tourism information easier to discover, retrieve and
                            understand while connecting visitors with the sources behind what they
                            read.
                        </p>
                    </header>
                    <div class="about-purpose__grid">
                        <article
                            v-for="purpose in ABOUT_PURPOSES"
                            :key="purpose.title"
                            class="about-purpose__item"
                        >
                            <component :is="purpose.icon" :size="32" aria-hidden="true" />
                            <h3>{{ purpose.title }}</h3>
                            <p>{{ purpose.description }}</p>
                        </article>
                    </div>
                </div>
            </PageContainer>
        </section>

        <section class="about-section about-technology" aria-labelledby="about-technology-title">
            <PageContainer class="about-page__container">
                <div class="about__inner about__inner--constrained">
                    <header class="about-section__header">
                        <p class="about__eyebrow">Behind the technology</p>
                        <h2 id="about-technology-title" class="about__heading">
                            Making information easier to find.
                        </h2>
                        <p>
                            Beyond Angkor is being developed around three Information Retrieval
                            approaches. Each method offers a different way to identify information
                            relevant to a user's search.
                        </p>
                    </header>
                    <div class="about-technology__grid">
                        <article
                            v-for="method in RETRIEVAL_METHODS"
                            :key="method.number"
                            class="about-technology__item"
                        >
                            <p
                                class="about-technology__number"
                                :class="`about-technology__number--${method.color}`"
                            >
                                {{ method.number }}
                            </p>
                            <h3>{{ method.title }}</h3>
                            <p>{{ method.description }}</p>
                        </article>
                    </div>
                    <p class="about-technology__status">
                        These retrieval approaches are part of the project work; they are not yet
                        operational in the production application.
                    </p>
                </div>
            </PageContainer>
        </section>

        <section class="about-section about-team" aria-labelledby="about-team-title">
            <PageContainer class="about-page__container">
                <div class="about__inner about-team__layout about__inner--constrained">
                    <header class="about-section__header about-team__header">
                        <p class="about__eyebrow">Meet our team</p>
                        <h2 id="about-team-title" class="about__heading">
                            The people behind Beyond Angkor.
                        </h2>
                        <p>
                            Four Data Science students. One shared journey to connect tourism,
                            information and technology.
                        </p>
                    </header>
                    <figure class="about-team__illustration">
                        <img
                            :src="teamJourneyImage"
                            alt="Illustration of four young explorers setting out on a shared adventure. The characters are symbolic and do not depict project members."
                            width="1672"
                            height="941"
                            loading="lazy"
                            decoding="async"
                        />
                    </figure>
                    <ol class="about-team__members" aria-label="Project team members">
                        <li
                            v-for="member in teamMembers"
                            :key="member.id"
                            class="about-team__member"
                        >
                            <h3>{{ member.name }}</h3>
                            <blockquote v-if="member.quote" class="about-team__quote">
                                <p>“{{ member.quote }}”</p>
                            </blockquote>
                        </li>
                    </ol>
                </div>
            </PageContainer>
        </section>

        <section class="about-section about-academic" aria-labelledby="about-academic-title">
            <PageContainer class="about-page__container">
                <div class="about__inner about-academic__layout">
                    <header>
                        <p class="about__eyebrow">Built through learning</p>
                        <h2 id="about-academic-title" class="about__heading">
                            An academic journey.
                        </h2>
                    </header>
                    <div class="about-academic__copy">
                        <p>
                            Beyond Angkor is a university project developed by four Data Science
                            students at the Cambodia Academy of Digital Technology as part of the
                            Information Web Retrieval Analytics course.
                        </p>
                        <dl>
                            <div>
                                <dt>Institution</dt>
                                <dd>Cambodia Academy of Digital Technology (CADT)</dd>
                            </div>
                            <div>
                                <dt>Course</dt>
                                <dd>Information Web Retrieval Analytics</dd>
                            </div>
                            <div>
                                <dt>Project group</dt>
                                <dd>Group 03</dd>
                            </div>
                            <div>
                                <dt>Lecturer</dt>
                                <dd>Mr. Korat Natt</dd>
                            </div>
                        </dl>
                        <p class="about-academic__acknowledgement">
                            Developed under the guidance of Mr. Korat Natt.
                        </p>
                        <p class="about-academic__disclaimer">
                            Beyond Angkor is a student academic project. It is not an official
                            tourism authority or travel booking service.
                        </p>
                    </div>
                </div>
            </PageContainer>
        </section>

        <section class="about-closing" aria-labelledby="about-closing-title">
            <PageContainer class="about-page__container">
                <div class="about__inner about-closing__content">
                    <p class="about__eyebrow">Your next adventure awaits</p>
                    <h2 id="about-closing-title">Every place has a story.</h2>
                    <p>
                        Discover the places, people and stories that make Siem Reap extraordinary.
                    </p>
                    <RouterLink class="about-closing__link" :to="{ name: 'explore' }">
                        Explore Siem Reap
                        <ArrowRight :size="18" aria-hidden="true" />
                    </RouterLink>
                </div>
            </PageContainer>
        </section>
    </div>
</template>

<style scoped>
.about-page {
    color: var(--semantic-text-primary);
}

.about__inner {
    width: 100%;
}

.about__inner--constrained {
    max-width: var(--layout-max-main);
    margin-inline: auto;
}

.about-hero {
    display: grid;
    min-height: 25rem;
    align-items: center;
    background: var(--semantic-surface-story);
    text-align: center;
}

.about-hero__content {
    display: grid;
    justify-items: center;
    gap: var(--space-4);
    padding-block: var(--space-16);
}

.about__eyebrow {
    margin: 0;
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.about-hero__title {
    display: grid;
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: clamp(2.25rem, 5vw, 4rem);
    font-weight: var(--type-heading-weight);
    letter-spacing: var(--type-h1-tracking);
    line-height: 1.12;
}

.about-hero__title-accent {
    color: var(--semantic-link);
}

.about-hero__description {
    max-width: 42rem;
    margin: 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-large-description-size);
    line-height: var(--type-body-leading);
}

.about-section {
    padding-block: var(--layout-section-gap);
}

.about-story {
    background: var(--semantic-surface-primary);
}

.about-story__layout {
    display: grid;
    align-items: center;
    gap: var(--space-8);
}

.about-story__image {
    width: 100%;
    max-width: 30rem;
    background: var(--semantic-surface-primary);
}

.about-story__copy {
    max-width: 38rem;
}

.about-story__copy .about__heading {
    margin-block: var(--space-3) var(--space-5);
}

.about-story__copy > p:not(.about__eyebrow) {
    margin: 0 0 var(--space-4);
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.about-story__copy > p:last-child {
    margin-bottom: 0;
}

.about__heading {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    font-weight: var(--type-heading-weight);
    letter-spacing: var(--type-section-tracking);
    line-height: var(--type-section-leading);
}

.about-section__header {
    display: grid;
    justify-items: start;
    gap: var(--space-3);
    width: 100%;
    margin-bottom: var(--space-8);
}

.about-section__header > p:last-child {
    margin: 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.about-purpose {
    background: var(--semantic-surface-secondary);
}

.about-purpose__grid,
.about-technology__grid {
    display: grid;
    gap: var(--space-8);
}

.about-purpose__item {
    display: grid;
    justify-items: start;
    align-content: start;
    gap: var(--space-3);
    color: var(--semantic-text-heading);
}

.about-purpose__item h3,
.about-technology__item h3 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.about-purpose__item p,
.about-technology__item > p:last-child {
    margin: 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.about-technology {
    background: var(--semantic-surface-primary);
}

.about-technology__item {
    display: grid;
    align-content: start;
    justify-items: start;
    gap: var(--space-3);
}

.about-technology__number {
    margin: 0;
    font-size: 2rem;
    font-weight: var(--type-heading-weight);
    line-height: 1;
}

.about-technology__number--boolean {
    color: var(--semantic-algorithm-boolean);
}

.about-technology__number--tfidf {
    color: var(--semantic-algorithm-tfidf);
}

.about-technology__number--bm25 {
    color: var(--semantic-algorithm-bm25);
}

.about-technology__status {
    margin: var(--space-8) 0 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    line-height: var(--type-body-leading);
}

.about-team {
    background: var(--semantic-surface-story);
    padding-bottom: 0;
    overflow-x: clip;
}

.about-team__layout {
    display: grid;
    grid-template-areas:
        'header'
        'illustration'
        'members';
    gap: var(--space-4) 0;
}

.about-team__header {
    grid-area: header;
    margin-bottom: 0;
}

.about-team__header > p:last-child {
    max-width: 48rem;
    overflow-wrap: anywhere;
}

.about-team__illustration {
    grid-area: illustration;
    min-width: 0;
    width: 100%;
    margin: 0;
}

.about-team__illustration img {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;
}

.about-team__members {
    display: grid;
    grid-area: members;
    gap: var(--space-6);
    margin: 0;
    padding: 0;
    list-style: none;
}

.about-team__member {
    min-width: 0;
    padding-inline-start: var(--space-4);
    border-inline-start: 3px solid var(--palette-leaf);
}

.about-team__member h3 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    font-weight: var(--type-subheading-weight);
    line-height: var(--type-section-leading);
    overflow-wrap: anywhere;
}

.about-team__quote {
    max-width: 25rem;
    margin: var(--space-2) 0 0;
}

.about-team__quote p {
    margin: 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
    font-style: italic;
}

.about-team__quote footer {
    margin-top: var(--space-2);
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    line-height: var(--type-caption-leading);
}

.about-academic {
    background: var(--semantic-surface-secondary);
}

.about-academic__layout {
    display: grid;
    gap: var(--space-6);
}

.about-academic__copy > p {
    margin: 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.about-academic__copy dl {
    display: grid;
    gap: var(--space-3);
    margin: var(--space-6) 0;
}

.about-academic__copy dl > div {
    display: grid;
    grid-template-columns: minmax(7rem, 0.35fr) minmax(0, 1fr);
    gap: var(--space-4);
}

.about-academic__copy dt {
    color: var(--semantic-text-heading);
    font-weight: var(--type-subheading-weight);
}

.about-academic__copy dd {
    margin: 0;
    color: var(--semantic-text-secondary);
}

.about-academic__copy .about-academic__acknowledgement {
    margin-bottom: var(--space-4);
    color: var(--semantic-text-primary);
}

.about-academic__copy .about-academic__disclaimer {
    font-size: var(--type-metadata-size);
}

.about-closing {
    padding-block: var(--layout-section-gap);
    color: var(--palette-white);
    background: var(--semantic-action-primary);
    text-align: center;
}

.about-closing__content {
    display: grid;
    justify-items: center;
    gap: var(--space-4);
}

.about-closing .about__eyebrow,
.about-closing h2 {
    color: var(--palette-white);
}

.about-closing h2 {
    margin: 0;
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.about-closing__content > p:not(.about__eyebrow) {
    max-width: 40rem;
    margin: 0;
    line-height: var(--type-body-leading);
}

.about-closing__link {
    display: inline-flex;
    min-height: var(--button-large-height);
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    margin-top: var(--space-3);
    padding: var(--space-3) var(--space-5);
    border-radius: var(--radius-button);
    color: var(--semantic-text-heading);
    background: var(--palette-sunshine);
    font-size: var(--type-button-size);
    font-weight: var(--type-button-weight);
    text-decoration: none;
    transition: background-color var(--duration-normal) var(--motion-ease-standard);
}

.about-closing__link:hover {
    background: var(--palette-highlight);
}

.about-closing__link:focus-visible {
    outline: var(--focus-outline-width) solid var(--semantic-focus-dark);
    outline-offset: var(--focus-outline-offset);
}

@media (min-width: 48rem) {
    .about-story__layout {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: var(--space-8);
    }

    .about-purpose__grid,
    .about-technology__grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--space-6);
    }

    .about-team__layout {
        grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
        grid-template-rows: auto 1fr;
        grid-template-areas:
            'header illustration'
            'members illustration';
        align-items: start;
        gap: 0;
    }

    .about-team__members {
        position: relative;
        z-index: 1;
        margin-top: var(--space-6);
    }

    .about-team__illustration {
        --about-team-right-bleed: max(
            var(--layout-container-padding),
            calc((100vw - var(--layout-max-main)) / 2 + var(--layout-container-padding))
        );

        position: relative;
        z-index: 0;
        grid-row: 1 / span 2;
        min-width: 0;
        width: calc(120% + var(--about-team-right-bleed));
        margin-inline-start: -20%;
        margin-inline-end: calc(0px - var(--about-team-right-bleed));
    }

    .about-academic__layout {
        grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
        gap: var(--space-8);
    }
}

@media (min-width: 64rem) {
    .about-story__layout {
        gap: var(--space-12);
    }
}

@media (max-width: 29.999rem) {
    .about-hero {
        min-height: 0;
    }

    .about-hero__content {
        padding-block: var(--space-12);
    }

    .about-academic__copy dl > div {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-1);
    }
}

@media (prefers-reduced-motion: reduce) {
    .about-closing__link {
        transition: none;
    }
}
</style>
