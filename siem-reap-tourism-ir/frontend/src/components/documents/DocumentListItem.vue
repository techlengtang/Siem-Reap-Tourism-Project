<script setup lang="ts">
import { FileText } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import SourceReference from '@/components/search/SourceReference.vue'
import type { DocumentLibrarySummary } from '@/types/search.types'
import { readerLocationForDocument } from '@/utils/documentReaderRoute'

defineProps<{ document: DocumentLibrarySummary }>()

function label(value: string): string {
    return value.replaceAll('_', ' ')
}

function permissionLabel(value: boolean | null): string {
    if (value === null) return 'Not specified'
    return value ? 'Permitted' : 'Not permitted'
}
</script>

<template>
    <li class="document-list-item">
        <div class="document-list-item__icon" aria-hidden="true"><FileText :size="24" /></div>
        <div class="document-list-item__content">
            <h2 class="document-list-item__title">{{ document.title }}</h2>
            <p class="document-list-item__identity">
                <span
                    >Document ID: <code>{{ document.id }}</code></span
                >
                <span
                    >Version ID: <code>{{ document.versionId }}</code></span
                >
            </p>
            <p v-if="document.publisher || document.author" class="document-list-item__byline">
                <span v-if="document.publisher">{{ document.publisher.name }}</span>
                <span v-if="document.author">{{ document.author }}</span>
            </p>
            <p v-if="document.documentType || document.format" class="document-list-item__metadata">
                <span v-if="document.documentType">{{ document.documentType }}</span>
                <span v-if="document.format">{{ document.format }}</span>
                <span v-if="document.language">{{ document.language }}</span>
            </p>
            <p
                v-if="document.description && document.displayPermission === 'full_text'"
                class="document-list-item__description"
            >
                {{ document.description }}
            </p>
            <dl class="document-list-item__statuses">
                <div>
                    <dt>Verification</dt>
                    <dd>{{ label(document.verificationStatus) }}</dd>
                </div>
                <div>
                    <dt>Access</dt>
                    <dd>{{ label(document.accessStatus) }}</dd>
                </div>
                <div>
                    <dt>Display permission</dt>
                    <dd>{{ label(document.displayPermission) }}</dd>
                </div>
                <div>
                    <dt>Indexing</dt>
                    <dd>{{ label(document.indexingStatus) }}</dd>
                </div>
                <div>
                    <dt>Indexing permission</dt>
                    <dd>{{ permissionLabel(document.indexingPermitted) }}</dd>
                </div>
                <div>
                    <dt>Question answering permission</dt>
                    <dd>{{ permissionLabel(document.ragPermitted) }}</dd>
                </div>
            </dl>
            <p v-if="document.publicationDate" class="document-list-item__date">
                Published
                <time :datetime="document.publicationDate">{{ document.publicationDate }}</time>
            </p>
            <p v-if="document.verifiedAt" class="document-list-item__date">
                Verified <time :datetime="document.verifiedAt">{{ document.verifiedAt }}</time>
            </p>
            <RouterLink
                v-if="
                    document.displayPermission !== 'restricted' &&
                    document.accessStatus !== 'restricted'
                "
                class="document-list-item__reader-link"
                :to="readerLocationForDocument(document.id)"
            >
                Open latest publicly available version
            </RouterLink>
            <p
                v-if="document.wordCount !== null || document.passageCount !== null"
                class="document-list-item__date"
            >
                <span v-if="document.wordCount !== null">{{ document.wordCount }} words</span>
                <span v-if="document.passageCount !== null"
                    >{{ document.passageCount }} passages</span
                >
            </p>
            <p v-if="document.destinationIds.length" class="document-list-item__associations">
                Associated destination IDs: {{ document.destinationIds.join(', ') }}
            </p>
            <SourceReference
                v-if="document.displayPermission === 'restricted' || document.sourceUrl"
                :title="document.title"
                :url="document.displayPermission === 'restricted' ? null : document.sourceUrl"
                :display-permission="document.displayPermission"
            />
        </div>
    </li>
</template>

<style scoped>
.document-list-item {
    display: grid;
    min-width: 0;
    grid-template-columns: 3rem minmax(0, 1fr);
    gap: var(--space-4);
    padding-block: var(--space-6);
}
.document-list-item__icon {
    display: grid;
    width: 3rem;
    height: 3rem;
    place-items: center;
    color: var(--semantic-text-heading);
    background: var(--semantic-surface-secondary);
}
.document-list-item__content {
    display: grid;
    min-width: 0;
    gap: var(--space-2);
}
.document-list-item__title {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
    overflow-wrap: anywhere;
}
.document-list-item__identity,
.document-list-item__byline,
.document-list-item__metadata,
.document-list-item__description,
.document-list-item__date,
.document-list-item__associations {
    margin: 0;
    color: var(--semantic-text-secondary);
}
.document-list-item__reader-link {
    width: fit-content;
    min-height: 44px;
    align-content: center;
    color: var(--semantic-link);
    text-decoration: underline;
    text-underline-offset: 0.15em;
}
.document-list-item__identity,
.document-list-item__metadata {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
}
.document-list-item__identity {
    font-size: var(--type-metadata-size);
    overflow-wrap: anywhere;
}
.document-list-item__identity code {
    font-family: var(--font-family-technical);
}
.document-list-item__description {
    line-height: var(--type-body-leading);
}
.document-list-item__statuses {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-5);
    margin: 0;
}
.document-list-item__statuses div {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
}
.document-list-item__statuses dt,
.document-list-item__statuses dd,
.document-list-item__date,
.document-list-item__associations {
    font-size: var(--type-metadata-size);
}
.document-list-item__statuses dt {
    color: var(--semantic-text-secondary);
}
.document-list-item__statuses dd {
    margin: 0;
    color: var(--semantic-text-primary);
    text-transform: capitalize;
}
@media (max-width: 39.999rem) {
    .document-list-item {
        grid-template-columns: 2.5rem minmax(0, 1fr);
        gap: var(--space-3);
    }
    .document-list-item__icon {
        width: 2.5rem;
        height: 2.5rem;
    }
}
</style>
