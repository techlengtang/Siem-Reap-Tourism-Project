<script setup lang="ts">
import { computed } from 'vue'

import SearchSnippet from '@/components/search/SearchSnippet.vue'
import SourceReference from '@/components/search/SourceReference.vue'
import type { SearchEvidence } from '@/types/search.types'
import { RouterLink } from 'vue-router'
import { passageFragment, validatedEvidenceLocation } from '@/utils/documentReaderRoute'

const props = defineProps<{ evidence: SearchEvidence[] }>()

const permittedExcerptCount = computed(
    () =>
        props.evidence.filter(
            (item) =>
                item.excerpt !== null &&
                (item.displayPermission === 'full_text' || item.displayPermission === 'excerpts'),
        ).length,
)

function locationLabel(evidence: SearchEvidence): string | null {
    const { pageStart, pageEnd, lineStart, lineEnd, heading } = evidence.location
    const parts: string[] = []

    if (heading) parts.push(heading)
    if (pageStart !== null) {
        parts.push(
            pageEnd !== null && pageEnd !== pageStart
                ? `Pages ${pageStart}–${pageEnd}`
                : `Page ${pageStart}`,
        )
    }
    if (lineStart !== null) {
        parts.push(
            lineEnd !== null && lineEnd !== lineStart
                ? `Lines ${lineStart}–${lineEnd}`
                : `Line ${lineStart}`,
        )
    }

    return parts.length > 0 ? parts.join(' · ') : null
}
</script>

<template>
    <section class="evidence-preview" aria-label="Supporting evidence">
        <p v-if="evidence.length === 0" class="evidence-preview__notice">
            Supporting evidence is not available.
        </p>
        <details v-else>
            <summary>
                Supporting evidence: {{ evidence.length }} returned
                {{ evidence.length === 1 ? 'item' : 'items' }},
                {{ permittedExcerptCount }}
                permitted
                {{ permittedExcerptCount === 1 ? 'excerpt' : 'excerpts' }}
            </summary>
            <ol class="evidence-preview__list">
                <li
                    v-for="item in evidence"
                    :key="`${item.documentVersionId}-${item.passageId ?? 'document'}`"
                >
                    <p class="evidence-preview__title">
                        {{ item.documentTitle
                        }}<span v-if="item.publisher"> · {{ item.publisher }}</span>
                    </p>
                    <p class="evidence-preview__version">
                        Document {{ item.documentId }} · Version
                        {{ item.documentVersionId }} (version {{ item.versionNumber }})
                        <span v-if="item.passageId"> · Passage {{ item.passageId }}</span>
                    </p>
                    <p v-if="locationLabel(item)" class="evidence-preview__location">
                        {{ locationLabel(item) }}
                    </p>
                    <template
                        v-if="
                            item.displayPermission === 'full_text' ||
                            item.displayPermission === 'excerpts'
                        "
                    >
                        <SearchSnippet
                            v-if="item.excerpt !== null"
                            :text="item.excerpt"
                            :highlights="item.highlightSpans"
                        />
                        <p v-else class="evidence-preview__notice">No excerpt was supplied.</p>
                    </template>
                    <p
                        v-else-if="item.displayPermission === 'link_only'"
                        class="evidence-preview__notice"
                    >
                        This item permits source linking only. No excerpt is available.
                    </p>
                    <p v-else class="evidence-preview__notice">
                        This source does not permit excerpt display.
                    </p>
                    <p v-if="item.verifiedAt" class="evidence-preview__verified">
                        Source verification date:
                        <time :datetime="item.verifiedAt">{{ item.verifiedAt }}</time>
                    </p>
                    <RouterLink
                        v-if="validatedEvidenceLocation(item)"
                        class="evidence-preview__reader-link"
                        :to="validatedEvidenceLocation(item) ?? { name: 'documents' }"
                    >
                        Open exact reader version
                        <template
                            v-if="
                                item.passageId &&
                                passageFragment(item.documentVersionId, item.passageId)
                            "
                        >
                            and passage
                        </template>
                    </RouterLink>
                    <SourceReference
                        :title="item.documentTitle"
                        :url="item.sourceUrl"
                        :display-permission="item.displayPermission"
                    />
                </li>
            </ol>
        </details>
    </section>
</template>

<style scoped>
.evidence-preview {
    display: grid;
    min-width: 0;
    gap: var(--space-2);
    padding-inline-start: var(--space-3);
    border-inline-start: 2px solid var(--semantic-border-decorative);
}

.evidence-preview__title,
.evidence-preview__version,
.evidence-preview__location,
.evidence-preview__verified,
.evidence-preview__notice {
    margin: 0;
}
.evidence-preview__reader-link {
    width: fit-content;
    min-height: 44px;
    align-content: center;
    color: var(--semantic-link);
    font-size: var(--type-metadata-size);
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

.evidence-preview summary {
    width: fit-content;
    min-height: 44px;
    align-content: center;
    color: var(--semantic-link);
    cursor: pointer;
    font-size: var(--type-metadata-size);
    font-weight: var(--type-subheading-weight);
    line-height: var(--type-body-leading);
    overflow-wrap: anywhere;
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

.evidence-preview details[open] .evidence-preview__list {
    padding-block: var(--space-2);
}

.evidence-preview__list {
    display: grid;
    min-width: 0;
    gap: var(--space-4);
    margin: 0;
    padding: 0;
    list-style: none;
}

.evidence-preview__list li {
    display: grid;
    min-width: 0;
    gap: var(--space-1);
}

.evidence-preview__title {
    color: var(--semantic-text-primary);
    font-weight: var(--type-subheading-weight);
    overflow-wrap: anywhere;
}

.evidence-preview__version,
.evidence-preview__location,
.evidence-preview__verified,
.evidence-preview__notice {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    overflow-wrap: anywhere;
}
</style>
