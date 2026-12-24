<script setup lang="ts">
import {
    ArrowRight,
    BookOpen,
    Building,
    ClipboardCheck,
    Clock,
    Database,
    FileCheck,
    FileSearch,
    Files,
    FolderOpen,
    Globe,
    Landmark,
    LibraryBig,
    Link,
    MapPinned,
    Search,
    ShieldCheck,
} from '@lucide/vue'
import { RouterLink } from 'vue-router'

import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import PageContainer from '@/components/common/PageContainer.vue'

const datasetGoals = [
    {
        number: '100',
        title: 'Tourist destinations',
        description:
            'From ancient temples to living traditions, natural landscapes and local communities.',
        label: 'Collection goal',
        icon: MapPinned,
        tone: 'sage',
    },
    {
        number: '~300',
        title: 'Supporting documents',
        description:
            'Stories, historical context and information that bring each destination to life.',
        label: 'Research goal',
        icon: LibraryBig,
        tone: 'ivory',
    },
]

const sourceCategories = [
    {
        title: 'Official institutions',
        description: 'Public information about tourism, culture, heritage and visitor guidance.',
        icon: Landmark,
    },
    {
        title: 'International organizations',
        description: 'Global perspectives on cultural heritage, conservation and preservation.',
        icon: Globe,
    },
    {
        title: 'Research and publications',
        description:
            'Historical context and academic insights that help us understand each destination.',
        icon: BookOpen,
    },
    {
        title: 'Destination organizations',
        description: 'Local knowledge and information about destinations and visitor experiences.',
        icon: Building,
    },
]

const researchStages = [
    {
        number: '01',
        title: 'Collect',
        description: 'Gather relevant information and identify its original source.',
        icon: FileSearch,
    },
    {
        number: '02',
        title: 'Review',
        description: 'Consider relevance, authorship, context and information quality.',
        icon: ClipboardCheck,
    },
    {
        number: '03',
        title: 'Verify',
        description: 'Cross-check important details and consider differences between sources.',
        icon: ShieldCheck,
    },
    {
        number: '04',
        title: 'Organize',
        description: 'Connect destination information with meaningful source references.',
        icon: FolderOpen,
    },
]

const retrievalStages = [
    { title: 'Source documents', icon: Files },
    { title: 'Text extraction and preprocessing', icon: FileSearch },
    { title: 'Inverted index', icon: Database },
    { title: 'Information Retrieval', icon: Search },
]

const retrievalMethods = ['Boolean Retrieval', 'TF-IDF with Cosine Similarity', 'BM25']

const qualityPrinciples = [
    {
        title: 'Credibility',
        description: 'Prioritizing meaningful information from identifiable and relevant sources.',
        icon: ShieldCheck,
    },
    {
        title: 'Traceability',
        description: 'Keeping information connected to its original publisher and context.',
        icon: Link,
    },
    {
        title: 'Relevance',
        description: 'Considering accuracy, context and how information changes over time.',
        icon: Clock,
    },
    {
        title: 'Responsible use',
        description: 'Respecting original creators, applicable licenses and usage permissions.',
        icon: FileCheck,
    },
]
</script>

<template>
    <div class="sources-page">
        <section class="sources-hero" aria-labelledby="sources-title">
            <PageContainer>
                <BaseBreadcrumb
                    :items="[{ label: 'Home', to: { name: 'home' } }, { label: 'Sources' }]"
                />
                <div class="sources-hero__copy">
                    <p class="sources-eyebrow">Discover with confidence</p>
                    <h1 id="sources-title">Every story starts with a source.</h1>
                    <p>
                        Meaningful discoveries begin with thoughtful research and a deeper
                        understanding of the places we explore.
                    </p>
                </div>
            </PageContainer>
        </section>

        <section class="sources-section sources-datasets" aria-labelledby="building-title">
            <PageContainer>
                <header class="sources-section__header sources-section__header--centered">
                    <p class="sources-eyebrow">Building our knowledge</p>
                    <h2 id="building-title">Two datasets. One connected experience.</h2>
                    <p>
                        Destination records introduce the places. Supporting documents add the
                        context and stories that help people understand them.
                    </p>
                </header>
                <div class="sources-dataset-grid">
                    <article
                        v-for="goal in datasetGoals"
                        :key="goal.title"
                        class="sources-dataset"
                        :class="`sources-dataset--${goal.tone}`"
                    >
                        <component :is="goal.icon" :size="36" aria-hidden="true" />
                        <p class="sources-dataset__number">{{ goal.number }}</p>
                        <h3>{{ goal.title }}</h3>
                        <p class="sources-dataset__description">{{ goal.description }}</p>
                        <p class="sources-dataset__label">{{ goal.label }}</p>
                    </article>
                </div>
            </PageContainer>
        </section>

        <section class="sources-section sources-categories" aria-labelledby="categories-title">
            <PageContainer>
                <header class="sources-section__header">
                    <p class="sources-eyebrow">Knowledge from different perspectives</p>
                    <h2 id="categories-title">Where information comes from.</h2>
                    <p>
                        Our research approach brings together different perspectives to better
                        understand the places, people and heritage of Siem Reap.
                    </p>
                </header>
                <div class="sources-feature-grid sources-feature-grid--categories">
                    <article
                        v-for="category in sourceCategories"
                        :key="category.title"
                        class="sources-feature"
                    >
                        <component :is="category.icon" :size="32" aria-hidden="true" />
                        <h3>{{ category.title }}</h3>
                        <p>{{ category.description }}</p>
                    </article>
                </div>
            </PageContainer>
        </section>

        <section class="sources-section sources-process" aria-labelledby="process-title">
            <PageContainer>
                <header class="sources-section__header">
                    <p class="sources-eyebrow">Behind every discovery</p>
                    <h2 id="process-title">A thoughtful research process.</h2>
                    <p>
                        A consistent approach to gathering, reviewing and organizing meaningful
                        tourism information.
                    </p>
                </header>
                <ol class="sources-stage-list">
                    <li v-for="stage in researchStages" :key="stage.number">
                        <span class="sources-stage__number">{{ stage.number }}</span>
                        <component :is="stage.icon" :size="32" aria-hidden="true" />
                        <h3>{{ stage.title }}</h3>
                        <p>{{ stage.description }}</p>
                    </li>
                </ol>
            </PageContainer>
        </section>

        <section class="sources-section sources-retrieval" aria-labelledby="retrieval-title">
            <PageContainer>
                <header class="sources-section__header">
                    <p class="sources-eyebrow">From knowledge to discovery</p>
                    <h2 id="retrieval-title">Making information easier to find.</h2>
                    <p>
                        Information Retrieval connects source documents with the information people
                        are looking for.
                    </p>
                </header>
                <figure class="sources-workflow">
                    <figcaption>Our Information Retrieval approach</figcaption>
                    <ol class="sources-workflow__stages">
                        <li v-for="(stage, index) in retrievalStages" :key="stage.title">
                            <component :is="stage.icon" :size="32" aria-hidden="true" />
                            <span>{{ stage.title }}</span>
                            <ArrowRight
                                v-if="index < retrievalStages.length - 1"
                                class="sources-workflow__arrow"
                                :size="24"
                                aria-hidden="true"
                            />
                        </li>
                    </ol>
                    <div class="sources-methods">
                        <h3>Retrieval methods</h3>
                        <ul>
                            <li v-for="method in retrievalMethods" :key="method">{{ method }}</li>
                        </ul>
                    </div>
                </figure>
            </PageContainer>
        </section>

        <section class="sources-section sources-principles" aria-labelledby="principles-title">
            <PageContainer>
                <header class="sources-section__header">
                    <p class="sources-eyebrow">Our guiding principles</p>
                    <h2 id="principles-title">Information you can understand.</h2>
                </header>
                <div class="sources-feature-grid sources-feature-grid--principles">
                    <article
                        v-for="principle in qualityPrinciples"
                        :key="principle.title"
                        class="sources-feature"
                    >
                        <component :is="principle.icon" :size="32" aria-hidden="true" />
                        <h3>{{ principle.title }}</h3>
                        <p>{{ principle.description }}</p>
                    </article>
                </div>
                <RouterLink class="sources-inline-link" :to="{ name: 'credits' }">
                    Credits and acknowledgements
                </RouterLink>
            </PageContainer>
        </section>

        <section class="sources-section sources-limitations" aria-labelledby="limits-title">
            <PageContainer>
                <div class="sources-reading-width">
                    <p class="sources-eyebrow">Exploring with understanding</p>
                    <h2 id="limits-title">A little more to keep in mind.</h2>
                    <p>
                        Our research focuses on tourism destinations across Siem Reap province, with
                        English as the primary content language. Hotels and restaurants are outside
                        the research scope, and Wikipedia is excluded as a tourism research source.
                    </p>
                    <p>
                        Tourism information can change over time. For current opening hours,
                        admission fees and visitor requirements, consult the original publisher or
                        relevant official guidance.
                    </p>
                    <p>
                        Original content remains subject to applicable copyright, licenses and usage
                        permissions. <RouterLink :to="{ name: 'credits' }">View Credits</RouterLink>
                        for creative-resource attribution.
                    </p>
                </div>
            </PageContainer>
        </section>

        <section class="sources-cta" aria-labelledby="sources-cta-title">
            <PageContainer>
                <div class="sources-cta__content">
                    <p class="sources-eyebrow">A new perspective awaits</p>
                    <h2 id="sources-cta-title">Discover the story behind every place.</h2>
                    <p>Explore Siem Reap through its heritage, culture and natural beauty.</p>
                    <RouterLink :to="{ name: 'explore' }">
                        Explore Siem Reap <ArrowRight :size="18" aria-hidden="true" />
                    </RouterLink>
                    <nav aria-label="Related project information">
                        <RouterLink :to="{ name: 'about' }">About our project</RouterLink>
                        <RouterLink :to="{ name: 'credits' }">Credits</RouterLink>
                    </nav>
                </div>
            </PageContainer>
        </section>
    </div>
</template>

<style scoped>
.sources-page {
    color: var(--semantic-text-primary);
}

.sources-hero {
    padding-block: var(--space-8);
    background: var(--semantic-surface-story);
}

.sources-hero__copy {
    margin-top: var(--space-6);
}

.sources-eyebrow {
    margin: 0;
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
    line-height: 1.2;
}

.sources-hero h1 {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    line-height: var(--type-h1-leading);
}

.sources-hero__copy > p:last-child {
    max-width: 52rem;
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-secondary);
    font-size: 1.125rem;
    line-height: var(--type-body-leading);
}

.sources-section {
    padding-block: var(--layout-section-gap);
}

.sources-datasets,
.sources-process,
.sources-principles {
    background: var(--semantic-surface-primary);
}

.sources-categories,
.sources-limitations {
    background: var(--semantic-surface-story);
}

.sources-retrieval {
    background: var(--semantic-surface-secondary);
}

.sources-section__header {
    max-width: 50rem;
    margin-bottom: var(--space-8);
}

.sources-section__header--centered {
    margin-inline: auto;
    text-align: center;
}

.sources-section__header h2,
.sources-reading-width h2,
.sources-cta h2 {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-section-leading);
}

.sources-section__header > p:last-child,
.sources-reading-width > p,
.sources-cta__content > p:not(.sources-eyebrow) {
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.sources-dataset-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-6);
}

.sources-dataset {
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: flex-start;
    padding: var(--space-8);
}

.sources-dataset--sage {
    background: var(--semantic-surface-secondary);
}

.sources-dataset--ivory {
    background: var(--semantic-surface-story);
}

.sources-dataset > svg,
.sources-feature > svg,
.sources-stage-list li > svg,
.sources-workflow__stages svg {
    flex: 0 0 auto;
    color: var(--semantic-text-heading);
}

.sources-dataset__number {
    margin: var(--space-4) 0 0;
    color: var(--semantic-text-heading);
    font-size: clamp(2.5rem, 5vw, 4rem);
    font-weight: 700;
    line-height: 1;
}

.sources-dataset h3 {
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}

.sources-dataset__description {
    max-width: 34rem;
    margin: var(--space-2) 0 0;
    line-height: var(--type-body-leading);
}

.sources-dataset__label {
    margin: var(--space-5) 0 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-meta-size);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
}

.sources-feature-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--space-8);
}

.sources-feature {
    min-width: 0;
}

.sources-feature h3,
.sources-stage-list h3 {
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
}

.sources-feature p,
.sources-stage-list p {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.sources-stage-list {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--space-6);
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: source-stage;
}

.sources-stage-list li {
    position: relative;
    min-width: 0;
    padding-top: var(--space-4);
    border-top: 1px solid var(--semantic-border-decorative);
}

.sources-stage-list li:not(:last-child)::after {
    position: absolute;
    top: 1.45rem;
    right: calc(var(--space-6) * -1);
    width: var(--space-6);
    border-top: 1px solid var(--semantic-border-decorative);
    content: '';
}

.sources-stage__number {
    display: block;
    margin-bottom: var(--space-4);
    color: var(--semantic-link);
    font-family: var(--font-family-technical);
    font-size: 1.25rem;
    font-weight: 600;
}

.sources-workflow {
    margin: 0;
    padding: var(--space-6);
    background: var(--semantic-surface-primary);
}

.sources-workflow figcaption {
    margin-bottom: var(--space-5);
    color: var(--semantic-text-heading);
    font-weight: 600;
}

.sources-workflow__stages {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--space-4);
    margin: 0;
    padding: 0;
    list-style: none;
}

.sources-workflow__stages li {
    position: relative;
    display: grid;
    min-width: 0;
    justify-items: center;
    gap: var(--space-3);
    text-align: center;
}

.sources-workflow__stages span {
    max-width: 14rem;
    color: var(--semantic-text-primary);
    font-weight: 600;
    line-height: 1.45;
}

.sources-workflow__arrow {
    position: absolute;
    top: 0.25rem;
    right: calc(var(--space-4) * -1);
    color: var(--semantic-text-secondary);
}

.sources-methods {
    margin-top: var(--space-6);
    padding-top: var(--space-5);
    border-top: 1px solid var(--semantic-border-decorative);
}

.sources-methods h3 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: 1rem;
}

.sources-methods ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3) var(--space-6);
    margin: var(--space-3) 0 0;
    padding: 0;
    list-style: none;
}

.sources-inline-link,
.sources-reading-width a {
    color: var(--semantic-link);
    text-decoration: underline;
    text-underline-offset: 0.2em;
}

.sources-inline-link {
    display: inline-flex;
    min-height: var(--button-height);
    align-items: center;
    margin-top: var(--space-5);
}

.sources-reading-width {
    max-width: var(--layout-max-reading);
}

.sources-reading-width > p {
    margin-top: var(--space-4);
}

.sources-cta {
    padding-block: var(--layout-section-gap);
    color: var(--palette-white);
    background: var(--palette-forest);
}

.sources-cta__content {
    max-width: 54rem;
}

.sources-cta .sources-eyebrow,
.sources-cta h2 {
    color: var(--palette-white);
}

.sources-cta__content > p:not(.sources-eyebrow) {
    color: var(--palette-white);
}

.sources-cta__content > a {
    display: inline-flex;
    min-height: var(--button-large-height);
    align-items: center;
    gap: var(--space-2);
    margin-top: var(--space-5);
    padding-inline: var(--space-5);
    color: var(--semantic-text-primary);
    background: var(--palette-sunshine);
    font-weight: var(--type-button-weight);
    text-decoration: none;
}

.sources-cta__content nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-5);
    margin-top: var(--space-4);
}

.sources-cta__content nav a {
    color: var(--palette-white);
    text-underline-offset: 0.2em;
}

.sources-cta a:focus-visible,
.sources-inline-link:focus-visible,
.sources-reading-width a:focus-visible {
    outline: var(--focus-outline-width) solid var(--semantic-focus-dark);
    outline-offset: var(--focus-outline-offset);
}

@media (max-width: 63.999rem) {
    .sources-feature-grid,
    .sources-stage-list {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 47.999rem) {
    .sources-hero,
    .sources-section,
    .sources-cta {
        padding-block: var(--space-12);
    }

    .sources-hero__copy {
        margin-top: var(--space-4);
    }

    .sources-dataset-grid,
    .sources-feature-grid,
    .sources-stage-list {
        grid-template-columns: minmax(0, 1fr);
    }

    .sources-dataset {
        padding: var(--space-6);
    }

    .sources-stage-list li {
        padding: 0 0 var(--space-5) var(--space-5);
        border-top: 0;
        border-left: 1px solid var(--semantic-border-decorative);
    }

    .sources-stage-list li:not(:last-child)::after {
        top: auto;
        right: auto;
        bottom: 0;
        left: -1px;
        width: 0;
        height: var(--space-5);
        border-top: 0;
        border-left: 1px solid var(--semantic-border-decorative);
    }

    .sources-workflow {
        padding: var(--space-4);
    }

    .sources-workflow__stages {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-4);
    }

    .sources-workflow__stages li {
        grid-template-columns: 2.5rem minmax(0, 1fr);
        justify-items: start;
        text-align: left;
    }

    .sources-workflow__stages span {
        max-width: none;
    }

    .sources-workflow__arrow {
        top: auto;
        right: auto;
        bottom: calc(var(--space-4) * -1);
        left: 0.3rem;
        transform: rotate(90deg);
    }

    .sources-methods ul {
        flex-direction: column;
        gap: var(--space-2);
    }

    .sources-cta__content > a {
        min-height: var(--button-large-height);
    }
}
</style>
