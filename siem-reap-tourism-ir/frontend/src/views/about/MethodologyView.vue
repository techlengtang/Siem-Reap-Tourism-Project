<script setup lang="ts">
import {
    BookOpen,
    Database,
    FileSearch,
    Files,
    MapPinned,
    Search,
    Server,
    ShieldCheck,
    Workflow,
} from '@lucide/vue'
import { RouterLink, useRouter } from 'vue-router'

import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import Bm25Demo from '@/components/methodology/Bm25Demo.vue'
import CosineDemo from '@/components/methodology/CosineDemo.vue'
import InvertedIndexDemo from '@/components/methodology/InvertedIndexDemo.vue'
import MethodologyFlow from '@/components/methodology/MethodologyFlow.vue'
import PreprocessingDemo from '@/components/methodology/PreprocessingDemo.vue'

const router = useRouter()

const approachStages = [
    { title: 'Collect', description: 'Reliable tourism information.', icon: ShieldCheck },
    { title: 'Organize', description: 'Searchable source documents.', icon: Files },
    { title: 'Retrieve', description: 'Relevant, traceable evidence.', icon: Search },
]

const architectureStages = [
    {
        title: 'Vue frontend',
        description: 'Public discovery, retrieval interfaces and educational demonstrations.',
        status: 'Implemented',
        icon: Search,
    },
    {
        title: 'Typed service layer',
        description: 'Provider boundaries validate data and distinguish mock from API mode.',
        status: 'Implemented',
        icon: Files,
    },
    {
        title: 'FastAPI service',
        description: 'The proposed server boundary for approved retrieval and data endpoints.',
        status: 'Proposed, not operational',
        icon: Server,
    },
    {
        title: 'PostgreSQL and custom IR',
        description: 'Planned structured data, document corpus and retrieval infrastructure.',
        status: 'Planned, not implemented',
        icon: Database,
    },
]

const offlineStages = [
    {
        title: 'Collect sources',
        description: 'Identify relevant material and record original publishers and permissions.',
        icon: Files,
    },
    {
        title: 'Extract documents',
        description: 'Extract only content permitted for the intended processing and display.',
        icon: FileSearch,
    },
    {
        title: 'Preserve versions',
        description:
            'Keep original text, provenance, document versions and passage positions linked.',
        icon: BookOpen,
    },
    {
        title: 'Prepare text',
        description: 'Apply a recorded tokenizer and preprocessing configuration consistently.',
        icon: Search,
    },
    {
        title: 'Build postings',
        description: 'Organize vocabulary terms and the documents in which they occur.',
        icon: Database,
    },
    {
        title: 'Version the index',
        description: 'Record corpus, preprocessing and index versions for reproducible runs.',
        icon: Database,
    },
]

const onlineStages = [
    {
        title: 'Visitor query',
        description: 'A visitor enters a tourism information need.',
        icon: Search,
    },
    {
        title: 'Query preparation',
        description: 'Use preprocessing compatible with the indexed documents.',
        icon: FileSearch,
    },
    {
        title: 'Choose a method',
        description: 'Boolean, TF-IDF with cosine similarity, or BM25.',
        icon: BookOpen,
    },
    {
        title: 'Find or rank',
        description:
            'Boolean applies set matching. Ranked methods order results by their own scores.',
        icon: Database,
    },
    {
        title: 'Present evidence',
        description: 'Organize results and connect permitted evidence to exact source versions.',
        icon: Files,
    },
]

const preprocessingStages = [
    { title: 'Tokenization', description: 'Split text into terms.', icon: Files },
    {
        title: 'Normalization',
        description: 'Standardize case and punctuation when configured.',
        icon: Workflow,
    },
    {
        title: 'Stop words',
        description: 'Optionally omit configured common terms.',
        icon: Search,
    },
    {
        title: 'Word reduction',
        description: 'Apply stemming or lemmatization, if selected.',
        icon: BookOpen,
    },
]

const preprocessingMethods = [
    {
        title: 'Stemming',
        description: 'Reduces word forms using rules. The output may not be a dictionary word.',
    },
    {
        title: 'Lemmatization',
        description: 'Maps word forms to dictionary lemmas using linguistic analysis.',
    },
]
</script>

<template>
    <div class="methodology-page">
        <section class="methodology-hero" aria-labelledby="methodology-title">
            <PageContainer>
                <BaseBreadcrumb
                    :items="[
                        { label: 'Home', to: { name: 'home' } },
                        { label: 'About', to: { name: 'about' } },
                        { label: 'Methodology' },
                    ]"
                />
                <p class="methodology-eyebrow">Behind every discovery</p>
                <h1 id="methodology-title">The science behind search.</h1>
                <p class="methodology-hero__copy">
                    From collecting information to retrieving meaningful results, discover how
                    information retrieval connects you with the stories of Siem Reap.
                </p>
            </PageContainer>
        </section>

        <section class="methodology-section methodology-intro" aria-labelledby="approach-title">
            <PageContainer>
                <div class="methodology-reading">
                    <p class="methodology-eyebrow">Our information retrieval approach</p>
                    <h2 id="approach-title">From tourism information to useful evidence.</h2>
                    <p>
                        We organize tourism information and supporting documents to help visitors
                        discover relevant, traceable information about Siem Reap.
                    </p>
                    <p class="methodology-status" role="note">
                        Public interfaces and teaching examples are implemented in the frontend. The
                        production corpus, index, retrieval backend and optional Ask Angkor are not
                        connected or operational.
                    </p>
                    <ol class="methodology-approach" aria-label="From information to evidence">
                        <li v-for="stage in approachStages" :key="stage.title">
                            <component :is="stage.icon" :size="24" aria-hidden="true" />
                            <span
                                ><strong>{{ stage.title }}</strong
                                >{{ stage.description }}</span
                            >
                        </li>
                    </ol>
                </div>
            </PageContainer>
        </section>

        <section
            class="methodology-section methodology-architecture"
            aria-labelledby="architecture-title"
        >
            <PageContainer>
                <header class="methodology-section__header">
                    <p class="methodology-eyebrow">System architecture</p>
                    <h2 id="architecture-title">What is in place, and what is planned.</h2>
                    <p>
                        The frontend is organized around typed services and provider boundaries.
                        Backend, database and retrieval components below are proposed architecture,
                        not live services.
                    </p>
                </header>
                <MethodologyFlow
                    title="Current frontend and proposed service architecture"
                    :items="architectureStages"
                />
                <p class="methodology-flow-note">
                    Development mock providers are selected explicitly. Production providers do not
                    substitute sample records when an API is unavailable.
                </p>
            </PageContainer>
        </section>

        <section class="methodology-section methodology-data" aria-labelledby="data-title">
            <PageContainer>
                <header class="methodology-section__header">
                    <p class="methodology-eyebrow">Data collection and organization</p>
                    <h2 id="data-title">Two connected kinds of information.</h2>
                </header>
                <div class="methodology-data__grid">
                    <article class="methodology-data__panel methodology-data__panel--destinations">
                        <MapPinned :size="32" aria-hidden="true" />
                        <p class="methodology-data__eyebrow">Destination Core Dataset</p>
                        <p class="methodology-data__number">100</p>
                        <h3>Tourist destinations</h3>
                        <p class="methodology-data__target">Research target</p>
                        <p>Structured details about places, locations, history and visits.</p>
                        <ul>
                            <li>Destination profiles</li>
                            <li>Geographic information</li>
                            <li>Visitor information</li>
                        </ul>
                    </article>
                    <article class="methodology-data__panel methodology-data__panel--documents">
                        <BookOpen :size="32" aria-hidden="true" />
                        <p class="methodology-data__eyebrow">Supporting Document Corpus</p>
                        <p class="methodology-data__number">~300</p>
                        <h3>Source documents</h3>
                        <p class="methodology-data__target">Research target</p>
                        <p>
                            Publications and materials that provide context and retrieval evidence.
                        </p>
                        <ul>
                            <li>Official publications</li>
                            <li>Research materials</li>
                            <li>Versioned source evidence</li>
                        </ul>
                    </article>
                </div>
                <ul class="methodology-principles">
                    <li>
                        <ShieldCheck :size="22" aria-hidden="true" /><span
                            ><strong>Credibility</strong>Review relevant and reliable sources.</span
                        >
                    </li>
                    <li>
                        <Files :size="22" aria-hidden="true" /><span
                            ><strong>Deduplication</strong>Avoid indexing duplicate documents.</span
                        >
                    </li>
                    <li>
                        <BookOpen :size="22" aria-hidden="true" /><span
                            ><strong>Permissions</strong>Respect processing and display
                            permissions.</span
                        >
                    </li>
                    <li>
                        <MapPinned :size="22" aria-hidden="true" /><span
                            ><strong>Traceability</strong>Preserve source and version
                            relationships.</span
                        >
                    </li>
                </ul>
                <p class="methodology-scope">
                    Scope: Siem Reap province and English-language retrieval. Hotels and restaurants
                    are excluded. Wikipedia is excluded as a tourism research source.
                </p>
                <RouterLink class="methodology-text-link" :to="{ name: 'sources' }">
                    Explore the Sources approach
                </RouterLink>
            </PageContainer>
        </section>

        <section class="methodology-section methodology-offline" aria-labelledby="offline-title">
            <PageContainer>
                <header class="methodology-section__header">
                    <p class="methodology-eyebrow">Offline indexing</p>
                    <h2 id="offline-title">Prepare documents before a search.</h2>
                    <p>
                        A planned sequence for preparing permitted documents and a reproducible
                        index.
                    </p>
                </header>
                <MethodologyFlow title="Planned offline document workflow" :items="offlineStages" />
                <div class="methodology-reading methodology-methods-copy">
                    <h3>Preprocessing choices matter.</h3>
                    <p>
                        Documents and search queries need compatible preprocessing to produce
                        meaningful matches. Original text stays separate from processed tokens.
                    </p>
                </div>
                <ol class="methodology-preprocessing-flow" aria-label="Preprocessing concepts">
                    <li v-for="stage in preprocessingStages" :key="stage.title">
                        <component :is="stage.icon" :size="24" aria-hidden="true" />
                        <h3>{{ stage.title }}</h3>
                        <p>{{ stage.description }}</p>
                    </li>
                </ol>
                <p class="methodology-flow-note">
                    Stop-word handling and word reduction are optional examples. The final project
                    preprocessing configuration is not established.
                </p>
            </PageContainer>
        </section>

        <section
            class="methodology-section methodology-preprocessing"
            aria-labelledby="preprocessing-title"
        >
            <PageContainer>
                <header class="methodology-section__header">
                    <p class="methodology-eyebrow">Try a small example</p>
                    <h2 id="preprocessing-title">See how preprocessing changes tokens.</h2>
                    <p>
                        Toggle steps to explore a fixed teaching example, not a finalized
                        configuration.
                    </p>
                </header>
                <PreprocessingDemo />
                <div class="methodology-preprocessing__terms">
                    <article v-for="method in preprocessingMethods" :key="method.title">
                        <h3>{{ method.title }}</h3>
                        <p>{{ method.description }}</p>
                    </article>
                </div>
            </PageContainer>
        </section>

        <section class="methodology-section methodology-index" aria-labelledby="index-title">
            <PageContainer>
                <header class="methodology-section__header">
                    <p class="methodology-eyebrow">Vocabulary and postings</p>
                    <h2 id="index-title">Look inside a tiny inverted index.</h2>
                    <p>
                        An inverted index maps a term to the documents containing it. Select a
                        vocabulary term to inspect its postings and derived document frequency.
                    </p>
                </header>
                <InvertedIndexDemo />
            </PageContainer>
        </section>

        <section class="methodology-section methodology-online" aria-labelledby="online-title">
            <PageContainer>
                <header class="methodology-section__header">
                    <p class="methodology-eyebrow">Online retrieval</p>
                    <h2 id="online-title">Turn a query into results and evidence.</h2>
                    <p>The planned request path connects a visitor query with indexed evidence.</p>
                </header>
                <MethodologyFlow title="Planned online query workflow" :items="onlineStages" />
                <p class="methodology-flow-note">
                    Boolean matching returns a set with no inherent relevance ranking. TF-IDF and
                    BM25 produce method-specific scores. Scores from different methods are not
                    directly comparable.
                </p>
            </PageContainer>
        </section>

        <section class="methodology-section methodology-retrieval" aria-labelledby="methods-title">
            <PageContainer>
                <header class="methodology-section__header">
                    <p class="methodology-eyebrow">Three retrieval methods</p>
                    <h2 id="methods-title">Different ways to match information.</h2>
                </header>
                <div class="methodology-algorithms">
                    <article class="methodology-algorithm methodology-algorithm--boolean">
                        <p class="methodology-algorithm__label">Set matching</p>
                        <h3>Boolean Retrieval</h3>
                        <p>
                            AND selects the intersection of postings. OR selects their union. NOT
                            selects the complement relative to a defined document universe. The
                            documented precedence is NOT, then AND, then OR. Parentheses can change
                            grouping. The current project parser does not claim phrase, wildcard or
                            proximity search.
                        </p>
                    </article>
                    <article class="methodology-algorithm methodology-algorithm--tfidf">
                        <p class="methodology-algorithm__label">Vector-space weighting</p>
                        <h3>TF-IDF with Cosine Similarity</h3>
                        <p>
                            Term frequency reflects a term’s occurrence in a document. Inverse
                            document frequency reflects how common the term is across a corpus.
                            Their product is a term weight. Cosine similarity compares the direction
                            of query and document vectors using a dot product normalized by vector
                            magnitudes.
                        </p>
                        <p
                            class="methodology-formula"
                            role="math"
                            aria-label="TF-IDF of term t in document d equals term frequency times inverse document frequency"
                        >
                            <code>TF-IDF(t, d) = TF(t, d) × IDF(t)</code>
                        </p>
                        <p
                            class="methodology-formula"
                            role="math"
                            aria-label="Cosine similarity of query q and document d equals their dot product divided by the product of their magnitudes"
                        >
                            <code>cosine(q, d) = dot(q, d) / (norm(q) × norm(d))</code>
                        </p>
                        <p>
                            Exact TF/IDF variants, smoothing, logarithm base, vector normalization
                            and zero-vector behavior require implementation decisions.
                        </p>
                    </article>
                    <article class="methodology-algorithm methodology-algorithm--bm25">
                        <p class="methodology-algorithm__label">Probabilistic ranking function</p>
                        <h3>BM25</h3>
                        <p>
                            BM25 uses term frequency with saturation, inverse document frequency,
                            and document-length normalization. <code>k1</code> controls
                            term-frequency saturation. <code>b</code> controls length normalization.
                        </p>
                        <p
                            class="methodology-formula"
                            role="math"
                            aria-label="BM25 score sums over query terms: inverse document frequency times term frequency multiplied by k1 plus one, divided by term frequency plus k1 times one minus b plus b times document length divided by average document length"
                        >
                            <code>
                                score(q, d) = Σ IDF(t) × [f(t,d) × (k1 + 1)] / [f(t,d) + k1 × (1 − b
                                + b × |d| / avgdl)]
                            </code>
                        </p>
                        <dl class="methodology-variables">
                            <div>
                                <dt>f(t,d)</dt>
                                <dd>Frequency of term t in document d.</dd>
                            </div>
                            <div>
                                <dt>|d|</dt>
                                <dd>Document length.</dd>
                            </div>
                            <div>
                                <dt>avgdl</dt>
                                <dd>Average document length in the corpus.</dd>
                            </div>
                            <div>
                                <dt>IDF(t)</dt>
                                <dd>An inverse document frequency variant.</dd>
                            </div>
                            <div>
                                <dt>k1 and b</dt>
                                <dd>Parameters whose project values are not finalized.</dd>
                            </div>
                        </dl>
                    </article>
                </div>
            </PageContainer>
        </section>

        <section class="methodology-section methodology-cosine" aria-labelledby="cosine-title">
            <PageContainer>
                <header class="methodology-section__header">
                    <p class="methodology-eyebrow">Geometric teaching example</p>
                    <h2 id="cosine-title">Explore cosine similarity.</h2>
                    <p>
                        Adjust the angle between two nonzero vectors in this two-dimensional
                        teaching example.
                    </p>
                </header>
                <CosineDemo />
            </PageContainer>
        </section>

        <section class="methodology-section methodology-bm25" aria-labelledby="bm25-title">
            <PageContainer>
                <header class="methodology-section__header">
                    <p class="methodology-eyebrow">Single-term teaching example</p>
                    <h2 id="bm25-title">Explore BM25 term-frequency saturation.</h2>
                    <p>
                        Adjust a few parameters and see the example contribution and curve update
                        from the stated BM25 formulation. The controls do not change project
                        retrieval settings.
                    </p>
                </header>
                <Bm25Demo />
            </PageContainer>
        </section>

        <section class="methodology-section methodology-evidence" aria-labelledby="evidence-title">
            <PageContainer>
                <div class="methodology-reading">
                    <p class="methodology-eyebrow">Evidence traceability</p>
                    <h2 id="evidence-title">Keep every result connected to its source.</h2>
                    <ol class="methodology-trace">
                        <li>Search result</li>
                        <li>Supporting document</li>
                        <li>Exact document version</li>
                        <li>Relevant passage</li>
                        <li>Authorized source reference</li>
                    </ol>
                    <p>
                        A version identity matters because source content can change. Search
                        evidence should point to the version and passage used for that result.
                        Original text, permitted excerpts and technical processing details have
                        different display permissions. Not every indexed document can be shown in
                        full.
                    </p>
                    <RouterLink class="methodology-text-link" :to="{ name: 'documents' }">
                        Browse supporting documents
                    </RouterLink>
                </div>
            </PageContainer>
        </section>

        <section
            class="methodology-section methodology-evaluation"
            aria-labelledby="evaluation-title"
        >
            <PageContainer>
                <div class="methodology-reading">
                    <p class="methodology-eyebrow">Benchmark evaluation</p>
                    <h2 id="evaluation-title">Compare methods with judged queries.</h2>
                    <ol class="methodology-evaluation__steps">
                        <li>Benchmark queries</li>
                        <li>Retrieval runs</li>
                        <li>Pooled relevance judgments</li>
                        <li>Metric calculation</li>
                        <li>Recorded experiment results</li>
                    </ol>
                    <p>
                        Precision measures relevant results among the first K, using K as its
                        denominator. Recall measures retrieved relevant documents against the known
                        relevant pool, so incomplete judgments limit it. F1 is the harmonic mean of
                        precision and recall. Average Precision and MAP summarize ranked relevant
                        results across queries. NDCG accounts for graded relevance and rank
                        position. Retrieval latency measures time within a defined retrieval
                        boundary.
                    </p>
                    <p
                        class="methodology-formula"
                        role="math"
                        aria-label="Precision at K equals relevant documents retrieved within K divided by K"
                    >
                        <code>Precision@K = relevant retrieved within K / K</code>
                    </p>
                    <p
                        class="methodology-formula"
                        role="math"
                        aria-label="Recall at K equals relevant documents retrieved within K divided by known relevant documents"
                    >
                        <code
                            >Recall@K = relevant retrieved within K / known relevant documents</code
                        >
                    </p>
                    <p
                        class="methodology-formula"
                        role="math"
                        aria-label="F1 equals two times precision times recall divided by precision plus recall"
                    >
                        <code>F1 = 2 × Precision × Recall / (Precision + Recall)</code>
                    </p>
                    <p>
                        AP denominator, NDCG gain and discount, zero-relevant-query handling and
                        macro F1 conventions remain to be agreed before real benchmark results are
                        interpreted. Boolean results are set matches, not inherently relevance
                        ranked. Compare is for live method comparison. Evaluation is for recorded,
                        judged experiments. Synthetic demonstration values are not findings.
                    </p>
                    <RouterLink class="methodology-text-link" :to="{ name: 'evaluation' }">
                        Explore benchmark evaluation
                    </RouterLink>
                </div>
            </PageContainer>
        </section>

        <section
            class="methodology-section methodology-limitations"
            aria-labelledby="limitations-title"
        >
            <PageContainer>
                <div class="methodology-reading">
                    <p class="methodology-eyebrow">Scope and limitations</p>
                    <h2 id="limitations-title">Search helps discovery, not certainty.</h2>
                    <ul>
                        <li>
                            Research scope is Siem Reap province, with English as the retrieval
                            language.
                        </li>
                        <li>
                            Source availability and usage permissions constrain what can be
                            collected and shown.
                        </li>
                        <li>Incomplete relevance judgments limit benchmark recall.</li>
                        <li>
                            Retrieval scores describe a method’s scoring behavior, not factual
                            certainty.
                        </li>
                    </ul>
                </div>
            </PageContainer>
        </section>

        <section class="methodology-cta" aria-labelledby="methodology-cta-title">
            <PageContainer>
                <div class="methodology-cta__content">
                    <p class="methodology-eyebrow">Keep exploring</p>
                    <h2 id="methodology-cta-title">Discover the difference for yourself.</h2>
                    <p>
                        Visit the project’s public interfaces and explore how each part fits
                        together.
                    </p>
                    <nav aria-label="Explore Beyond Angkor features">
                        <BaseButton variant="primary" @click="router.push({ name: 'search' })">
                            Search
                        </BaseButton>
                        <BaseButton variant="secondary" @click="router.push({ name: 'compare' })">
                            Compare
                        </BaseButton>
                        <BaseButton variant="secondary" @click="router.push({ name: 'documents' })">
                            Documents
                        </BaseButton>
                        <BaseButton
                            variant="secondary"
                            @click="router.push({ name: 'evaluation' })"
                        >
                            Evaluation
                        </BaseButton>
                    </nav>
                </div>
            </PageContainer>
        </section>
    </div>
</template>

<style scoped>
.methodology-page {
    min-width: 0;
}

.methodology-hero {
    padding-block: var(--space-6);
    background: var(--semantic-surface-story);
}

.methodology-eyebrow {
    margin: var(--space-3) 0 var(--space-1);
    color: var(--semantic-text-heading);
    font-family: var(--font-family-handwritten);
    font-size: var(--type-h4-size);
}

.methodology-hero h1 {
    max-width: var(--layout-max-reading);
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h1-size);
    line-height: var(--type-h1-leading);
}

.methodology-hero__copy {
    max-width: var(--layout-max-reading);
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.methodology-section {
    padding-block: var(--space-16);
}

.methodology-intro,
.methodology-index,
.methodology-retrieval,
.methodology-evidence {
    background: var(--semantic-surface-primary);
}

.methodology-architecture,
.methodology-preprocessing,
.methodology-cosine,
.methodology-limitations {
    background: var(--semantic-surface-story);
}

.methodology-data,
.methodology-offline,
.methodology-online,
.methodology-bm25,
.methodology-evaluation {
    background: var(--semantic-surface-pale-sage);
}

.methodology-reading {
    max-width: var(--layout-max-reading);
    margin-inline: 0;
}

.methodology-reading h2,
.methodology-section__header h2,
.methodology-cta h2 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h2-size);
    line-height: var(--type-h2-leading);
}

.methodology-reading > p:not(.methodology-eyebrow),
.methodology-section__header > p:not(.methodology-eyebrow) {
    margin: var(--space-3) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.methodology-status {
    margin-top: var(--space-5) !important;
    padding: var(--space-4);
    border-left: 3px solid var(--semantic-action-primary);
    background: var(--semantic-surface-primary);
}

.methodology-approach {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-4);
    margin: var(--space-5) 0 0;
    padding: 0;
    list-style: none;
}

.methodology-approach li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: var(--space-3);
    align-items: start;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.methodology-approach svg {
    color: var(--semantic-text-heading);
}

.methodology-approach strong {
    display: block;
    color: var(--semantic-text-heading);
}

.methodology-section__header {
    max-width: var(--layout-max-reading);
    margin-bottom: var(--space-8);
}

.methodology-flow-note {
    max-width: var(--layout-max-reading);
    margin: var(--space-5) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.methodology-data__grid,
.methodology-algorithms,
.methodology-preprocessing__terms {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-5);
}

.methodology-data__grid article,
.methodology-preprocessing__terms article {
    min-width: 0;
    padding: var(--space-5);
    background: var(--semantic-surface-primary);
}

.methodology-data__panel {
    display: grid;
    align-content: start;
    gap: var(--space-2);
    border-top: 3px solid var(--palette-leaf);
}

.methodology-data__panel--destinations {
    background: var(--semantic-surface-pale-sage) !important;
}

.methodology-data__panel--documents {
    background: var(--semantic-surface-story) !important;
}

.methodology-data__panel > :deep(svg) {
    margin-bottom: var(--space-2);
    color: var(--semantic-text-heading);
}

.methodology-data__eyebrow {
    margin: 0;
    color: var(--semantic-link);
    font-family: var(--font-family-technical);
    font-size: var(--type-metadata-size);
}

.methodology-data__number {
    margin: 0 !important;
    color: var(--semantic-text-heading) !important;
    font-size: clamp(2.5rem, 5vw, 4rem);
    font-weight: 700;
    line-height: 1.1;
}

.methodology-data__target {
    width: fit-content;
    margin: 0 !important;
    padding: var(--space-1) var(--space-2);
    color: var(--semantic-text-heading) !important;
    background: var(--semantic-surface-primary);
    font-size: var(--type-metadata-size);
    font-weight: 600;
}

.methodology-data__panel ul {
    display: grid;
    gap: var(--space-1);
    margin: var(--space-2) 0 0;
    padding-left: 1.25rem;
    color: var(--semantic-text-primary);
    line-height: var(--type-body-leading);
}

.methodology-data__grid h3,
.methodology-preprocessing__terms h3 {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}

.methodology-data__grid p:not(.methodology-data__eyebrow),
.methodology-preprocessing__terms p {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.methodology-principles,
.methodology-limitations ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3) var(--space-6);
    margin: var(--space-5) 0 0;
    padding: 0;
    color: var(--semantic-text-primary);
    line-height: var(--type-body-leading);
}

.methodology-principles {
    list-style: none;
}

.methodology-principles li {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
}

.methodology-principles svg {
    flex: 0 0 auto;
    color: var(--semantic-text-heading);
}

.methodology-principles span {
    display: grid;
    gap: var(--space-1);
}

.methodology-principles strong {
    color: var(--semantic-text-heading);
}

.methodology-scope {
    margin: var(--space-5) 0 0;
    color: var(--semantic-text-secondary);
}

.methodology-scope a,
.methodology-text-link {
    color: var(--semantic-link);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 0.2em;
}

.methodology-section > .page-container > .methodology-text-link {
    display: inline-block;
    margin-top: var(--space-3);
}

.methodology-methods-copy {
    margin-top: var(--space-8);
}

.methodology-preprocessing-flow {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--space-5);
    margin: var(--space-6) 0 0;
    padding: 0;
    list-style: none;
}

.methodology-preprocessing-flow li {
    min-width: 0;
    padding-top: var(--space-4);
    border-top: 2px solid var(--semantic-border-functional);
}

.methodology-preprocessing-flow svg {
    color: var(--semantic-text-heading);
}

.methodology-preprocessing-flow h3 {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
}

.methodology-preprocessing-flow p {
    max-width: 26ch;
    margin: var(--space-1) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.methodology-page :deep(.methodology-range) {
    width: 100%;
    min-height: 2.75rem;
    accent-color: var(--semantic-action-primary);
    cursor: pointer;
}

.methodology-page :deep(.methodology-range:focus-visible) {
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

.methodology-methods-copy h3 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}

.methodology-preprocessing__terms {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: var(--space-8);
}

.methodology-preprocessing__terms h3 {
    font-size: var(--type-h4-size);
}

.methodology-algorithms {
    grid-template-columns: repeat(3, minmax(0, 1fr));
}

.methodology-algorithm {
    min-width: 0;
    padding: var(--space-5);
    border-top: 3px solid var(--semantic-border-decorative);
    background: var(--semantic-surface-primary);
}

.methodology-algorithm--boolean {
    border-color: var(--semantic-algorithm-boolean);
}

.methodology-algorithm--tfidf {
    border-color: var(--semantic-algorithm-tfidf);
}

.methodology-algorithm--bm25 {
    border-color: var(--semantic-algorithm-bm25);
}

.methodology-algorithm__label {
    margin: 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    font-weight: 600;
}

.methodology-algorithm h3 {
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h3-size);
}

.methodology-algorithm > p:not(.methodology-algorithm__label) {
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.methodology-formula {
    max-width: 100%;
    padding: var(--space-3);
    background: var(--semantic-surface-pale-sage);
    overflow-wrap: anywhere;
}

.methodology-formula code {
    white-space: normal;
}

.methodology-variables {
    display: grid;
    gap: var(--space-2);
    margin: var(--space-4) 0 0;
}

.methodology-variables dt {
    color: var(--semantic-text-heading);
    font-family: var(--font-family-technical);
    font-weight: 600;
}

.methodology-variables dd {
    margin: 0;
    color: var(--semantic-text-secondary);
}

.methodology-trace {
    display: grid;
    gap: var(--space-2);
    margin: var(--space-5) 0;
    padding-left: 1.5rem;
    color: var(--semantic-text-primary);
    line-height: var(--type-body-leading);
}

.methodology-evaluation__steps {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
    margin-top: var(--space-5);
    padding: 0;
    list-style: none;
}

.methodology-evaluation__steps li {
    padding: var(--space-3);
    background: var(--semantic-surface-primary);
    color: var(--semantic-text-primary);
    line-height: var(--type-body-leading);
}

.methodology-evaluation__steps li:last-child {
    grid-column: 1 / -1;
}

.methodology-cta {
    padding-block: var(--space-16);
    color: var(--palette-ivory);
    background: var(--palette-forest);
}

.methodology-cta__content {
    max-width: var(--layout-max-reading);
}

.methodology-cta .methodology-eyebrow,
.methodology-cta h2 {
    color: var(--palette-ivory);
}

.methodology-cta__content > p:not(.methodology-eyebrow) {
    margin: var(--space-3) 0 0;
    color: var(--palette-ivory);
    line-height: var(--type-body-leading);
}

.methodology-cta nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    margin-top: var(--space-5);
}

.methodology-cta nav a {
    text-decoration: none;
}

.methodology-page :is(a, button, input, select):focus-visible {
    outline: var(--focus-outline-width) solid var(--semantic-focus-light);
    outline-offset: var(--focus-outline-offset);
}

@media (max-width: 64rem) {
    .methodology-section {
        padding-block: var(--space-12);
    }

    .methodology-algorithms {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .methodology-algorithm--bm25 {
        grid-column: 1 / -1;
    }
}

@media (max-width: 48rem) {
    .methodology-data__grid,
    .methodology-preprocessing__terms,
    .methodology-algorithms,
    .methodology-principles,
    .methodology-limitations ul {
        grid-template-columns: minmax(0, 1fr);
    }

    .methodology-approach {
        grid-template-columns: minmax(0, 1fr);
    }

    .methodology-preprocessing-flow {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .methodology-algorithm--bm25,
    .methodology-evaluation__steps li:last-child {
        grid-column: auto;
    }
}

@media (max-width: 40rem) {
    .methodology-preprocessing-flow {
        grid-template-columns: minmax(0, 1fr);
    }
}

@media (max-width: 40rem) {
    .methodology-hero {
        padding-block: var(--space-5);
    }

    .methodology-section,
    .methodology-cta {
        padding-block: var(--space-8);
    }

    .methodology-evaluation__steps {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>
