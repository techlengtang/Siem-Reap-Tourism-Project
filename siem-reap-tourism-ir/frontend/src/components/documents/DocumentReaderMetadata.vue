<script setup lang="ts">
import SourceReference from '@/components/search/SourceReference.vue'
import type { DocumentReaderRecord } from '@/types/document-reader.types'

defineProps<{ document: DocumentReaderRecord }>()
</script>

<template>
    <dl class="document-reader-metadata">
        <div>
            <dt>Document ID</dt>
            <dd>
                <code>{{ document.documentId }}</code>
            </dd>
        </div>
        <div>
            <dt>Version</dt>
            <dd>
                {{ document.versionNumber }} · <code>{{ document.documentVersionId }}</code>
            </dd>
        </div>
        <div v-if="document.publisher">
            <dt>Publisher</dt>
            <dd>{{ document.publisher }}</dd>
        </div>
        <div v-if="document.author">
            <dt>Author</dt>
            <dd>{{ document.author }}</dd>
        </div>
        <div v-if="document.language">
            <dt>Language</dt>
            <dd>{{ document.language }}</dd>
        </div>
        <div v-if="document.publicationDate">
            <dt>Published</dt>
            <dd>{{ document.publicationDate }}</dd>
        </div>
        <div v-if="document.retrievedAt">
            <dt>Retrieved</dt>
            <dd>{{ document.retrievedAt }}</dd>
        </div>
        <div v-if="document.verifiedAt">
            <dt>Verified</dt>
            <dd>{{ document.verifiedAt }}</dd>
        </div>
        <div>
            <dt>Access</dt>
            <dd>{{ document.accessStatus }}</dd>
        </div>
        <div>
            <dt>Display permission</dt>
            <dd>{{ document.displayPermission }}</dd>
        </div>
        <div>
            <dt>Indexing</dt>
            <dd>{{ document.indexingStatus }}</dd>
        </div>
        <SourceReference
            :title="document.title"
            :url="document.sourceUrl"
            :display-permission="document.displayPermission"
        />
    </dl>
</template>

<style scoped>
.document-reader-metadata {
    display: grid;
    min-width: 0;
    gap: var(--space-3);
    margin: 0;
    padding: var(--space-5);
    background: var(--semantic-surface-story);
}
.document-reader-metadata div {
    min-width: 0;
}
.document-reader-metadata dt {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}
.document-reader-metadata dd {
    margin: 0;
    color: var(--semantic-text-primary);
    overflow-wrap: anywhere;
}
.document-reader-metadata code {
    overflow-wrap: anywhere;
    font-family: var(--font-family-technical);
}
</style>
