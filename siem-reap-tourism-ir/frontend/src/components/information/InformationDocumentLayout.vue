<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import PageContainer from '@/components/common/PageContainer.vue'

import type { InformationDocument } from '@/types/information-document.types'

const props = defineProps<{
    document: InformationDocument
}>()

const articleElement = ref<HTMLElement | null>(null)
const mobileTocElement = ref<HTMLDetailsElement | null>(null)
const activeSectionId = ref<string | null>(null)
const isMobileTocOpen = ref(false)
const originalDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]')
const previousDescription = originalDescription?.content ?? null
let sectionObserver: IntersectionObserver | null = null

function handleMobileTocToggle(event: Event) {
    isMobileTocOpen.value = (event.currentTarget as HTMLDetailsElement).open
}

function closeMobileToc() {
    isMobileTocOpen.value = false
    if (mobileTocElement.value) mobileTocElement.value.open = false
}

onMounted(() => {
    if (originalDescription) {
        originalDescription.content = props.document.metaDescription
    }

    if (typeof IntersectionObserver === 'undefined' || !articleElement.value) return

    const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
    sectionObserver = new IntersectionObserver(
        (entries) => {
            const visibleSections = entries
                .filter((entry) => entry.isIntersecting)
                .sort(
                    (first, second) => first.boundingClientRect.top - second.boundingClientRect.top,
                )

            const nextSection = visibleSections[0]?.target
            if (nextSection instanceof HTMLElement) {
                activeSectionId.value = nextSection.id
            }
        },
        {
            rootMargin: `-${Math.ceil(headerHeight + 16)}px 0px -65% 0px`,
            threshold: 0,
        },
    )

    for (const section of props.document.sections) {
        const element = articleElement.value.querySelector(`#${section.id}`)
        if (element) sectionObserver.observe(element)
    }
})

onBeforeUnmount(() => {
    sectionObserver?.disconnect()

    if (
        originalDescription &&
        previousDescription !== null &&
        originalDescription.content === props.document.metaDescription
    ) {
        originalDescription.content = previousDescription
    }
})
</script>

<template>
    <div class="information-document">
        <section class="information-document__hero" aria-labelledby="information-document-title">
            <PageContainer>
                <BaseBreadcrumb
                    :items="[{ label: 'Home', to: { name: 'home' } }, { label: document.title }]"
                />
                <header class="information-document__intro">
                    <p class="information-document__eyebrow">{{ document.eyebrow }}</p>
                    <h1 id="information-document-title">{{ document.title }}</h1>
                    <p class="information-document__description">{{ document.description }}</p>
                    <p class="information-document__revision">{{ document.revisionLabel }}</p>
                    <p v-if="document.statusNote" class="information-document__status">
                        {{ document.statusNote }}
                    </p>
                </header>
            </PageContainer>
        </section>

        <PageContainer>
            <div class="information-document__layout">
                <aside class="information-document__navigation">
                    <nav class="information-document__desktop-toc" aria-label="On this page">
                        <p class="information-document__toc-title">On this page</p>
                        <ul>
                            <li v-for="section in document.sections" :key="section.id">
                                <RouterLink
                                    :to="{ hash: `#${section.id}` }"
                                    :aria-current="
                                        activeSectionId === section.id ? 'location' : undefined
                                    "
                                >
                                    {{ section.title }}
                                </RouterLink>
                            </li>
                        </ul>
                    </nav>

                    <details
                        ref="mobileTocElement"
                        class="information-document__mobile-toc"
                        :open="isMobileTocOpen"
                        @toggle="handleMobileTocToggle"
                    >
                        <summary>On this page</summary>
                        <nav aria-label="Document sections">
                            <ul>
                                <li v-for="section in document.sections" :key="section.id">
                                    <RouterLink
                                        :to="{ hash: `#${section.id}` }"
                                        :aria-current="
                                            activeSectionId === section.id ? 'location' : undefined
                                        "
                                        @click="closeMobileToc"
                                    >
                                        {{ section.title }}
                                    </RouterLink>
                                </li>
                            </ul>
                        </nav>
                    </details>
                </aside>

                <article ref="articleElement" class="information-document__article">
                    <section
                        v-for="section in document.sections"
                        :id="section.id"
                        :key="section.id"
                        class="information-document__section"
                        :aria-labelledby="`${section.id}-title`"
                    >
                        <h2 :id="`${section.id}-title`">{{ section.title }}</h2>
                        <p v-for="paragraph in section.paragraphs" :key="paragraph">
                            {{ paragraph }}
                        </p>
                        <ul v-if="section.items?.length">
                            <li v-for="item in section.items" :key="item">{{ item }}</li>
                        </ul>
                    </section>

                    <nav class="information-document__related" aria-label="Related information">
                        <RouterLink
                            v-for="link in document.relatedLinks"
                            :key="link.label"
                            :to="link.to"
                        >
                            {{ link.label }}
                        </RouterLink>
                    </nav>
                </article>
            </div>
        </PageContainer>
    </div>
</template>

<style scoped>
.information-document {
    color: var(--semantic-text-primary);
}

.information-document__hero {
    padding-block: var(--space-8);
    background: var(--semantic-surface-story);
}

.information-document__intro {
    display: grid;
    justify-items: start;
    gap: var(--space-3);
    margin-top: var(--space-6);
}

.information-document__eyebrow {
    margin: 0;
    color: var(--semantic-text-heading);
    font-family: var(--font-handwritten);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.information-document__intro h1 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    font-weight: var(--type-heading-weight);
    letter-spacing: var(--type-h1-tracking);
    line-height: var(--type-h1-leading);
}

.information-document__description,
.information-document__revision,
.information-document__status {
    margin: 0;
    line-height: var(--type-body-leading);
}

.information-document__description {
    color: var(--semantic-text-secondary);
    font-size: var(--type-body-size);
}

.information-document__revision {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.information-document__status {
    max-width: var(--layout-max-reading);
    padding-inline-start: var(--space-3);
    border-inline-start: 3px solid var(--palette-leaf);
    color: var(--semantic-text-primary);
    font-size: var(--type-card-description-size);
}

.information-document__layout {
    display: grid;
    gap: var(--space-8);
    padding-block: var(--space-8) var(--layout-section-gap);
}

.information-document__desktop-toc {
    display: none;
}

.information-document__mobile-toc {
    border-block: 1px solid var(--semantic-border-decorative);
}

.information-document__mobile-toc summary {
    min-height: 2.75rem;
    align-content: center;
    color: var(--semantic-text-heading);
    font-weight: var(--type-subheading-weight);
    cursor: pointer;
}

.information-document__mobile-toc nav {
    padding-block: var(--space-2) var(--space-4);
}

.information-document__mobile-toc ul,
.information-document__desktop-toc ul {
    display: grid;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
}

.information-document__mobile-toc a,
.information-document__desktop-toc a {
    display: flex;
    min-height: 2.75rem;
    align-items: center;
    padding: var(--space-2) var(--space-3);
    border-inline-start: 3px solid transparent;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
    text-decoration: none;
}

.information-document__mobile-toc a:hover,
.information-document__desktop-toc a:hover {
    color: var(--semantic-text-heading);
    text-decoration: underline;
    text-underline-offset: 0.2em;
}

.information-document__mobile-toc a[aria-current='location'],
.information-document__desktop-toc a[aria-current='location'] {
    border-inline-start-color: var(--palette-leaf);
    color: var(--semantic-text-heading);
    font-weight: var(--type-subheading-weight);
}

.information-document__article {
    width: 100%;
    max-width: var(--layout-max-reading);
}

.information-document__section {
    scroll-margin-top: calc(var(--layout-header-height) + var(--space-4));
}

.information-document__section + .information-document__section {
    margin-top: var(--space-12);
}

.information-document__section h2 {
    margin: 0 0 var(--space-4);
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
    font-weight: var(--type-heading-weight);
    line-height: var(--type-section-leading);
}

.information-document__section p,
.information-document__section li {
    color: var(--semantic-text-primary);
    font-size: var(--type-body-size);
    line-height: var(--type-body-leading);
}

.information-document__section p {
    margin: 0;
}

.information-document__section p + p {
    margin-top: var(--space-4);
}

.information-document__section ul {
    display: grid;
    gap: var(--space-2);
    margin: var(--space-4) 0 0;
    padding-inline-start: var(--space-6);
}

.information-document__related {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3) var(--space-6);
    margin-top: var(--space-12);
}

.information-document__related a {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    color: var(--semantic-link);
    font-weight: var(--type-subheading-weight);
    text-decoration: underline;
    text-underline-offset: 0.2em;
}

@media (min-width: 64rem) {
    .information-document__hero {
        padding-block: var(--space-10);
    }

    .information-document__layout {
        grid-template-columns: minmax(13.75rem, 16.25rem) minmax(0, 1fr);
        align-items: start;
        gap: var(--space-12);
        padding-block: var(--space-12) var(--layout-section-gap);
    }

    .information-document__navigation {
        position: sticky;
        top: calc(var(--layout-header-height) + var(--space-4));
        max-height: calc(100dvh - var(--layout-header-height) - var(--space-8));
        overflow-y: auto;
    }

    .information-document__desktop-toc {
        display: block;
    }

    .information-document__toc-title {
        margin: 0 0 var(--space-3);
        color: var(--semantic-text-heading);
        font-weight: var(--type-subheading-weight);
    }

    .information-document__mobile-toc {
        display: none;
    }
}

@media (max-width: 39.999rem) {
    .information-document__hero {
        padding-block: var(--space-6);
    }

    .information-document__intro {
        margin-top: var(--space-4);
    }

    .information-document__layout {
        padding-top: var(--space-6);
    }

    .information-document__section + .information-document__section {
        margin-top: var(--space-8);
    }
}

@media (prefers-reduced-motion: reduce) {
    .information-document__mobile-toc,
    .information-document__desktop-toc {
        scroll-behavior: auto;
    }
}
</style>
