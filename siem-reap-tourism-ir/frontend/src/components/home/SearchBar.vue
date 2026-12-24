<script setup lang="ts">
import { ArrowRight, Search } from '@lucide/vue'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'

const query = defineModel<string>({ default: '' })
const router = useRouter()
const isSubmitting = ref(false)
const placeholder = ref('')
const placeholderText = 'What do you want to discover?'
let placeholderTimer: number | undefined

function showFullPlaceholder() {
    placeholder.value = placeholderText

    if (placeholderTimer !== undefined) {
        window.clearInterval(placeholderTimer)
        placeholderTimer = undefined
    }
}

watch(query, (value) => {
    if (value) {
        showFullPlaceholder()
    }
})

onMounted(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        showFullPlaceholder()
        return
    }

    let characterIndex = 0
    placeholderTimer = window.setInterval(() => {
        characterIndex += 1
        placeholder.value = placeholderText.slice(0, characterIndex)

        if (characterIndex >= placeholderText.length) {
            showFullPlaceholder()
        }
    }, 55)
})

onBeforeUnmount(() => {
    if (placeholderTimer !== undefined) {
        window.clearInterval(placeholderTimer)
    }
})

async function submitSearch() {
    const submittedQuery = query.value.trim()

    if (!submittedQuery || isSubmitting.value) return

    isSubmitting.value = true

    try {
        await router.push({
            name: 'search',
            query: {
                q: submittedQuery,
                method: 'bm25',
            },
        })
    } finally {
        isSubmitting.value = false
    }
}
</script>

<template>
    <form class="hero-search" role="search" @submit.prevent="submitSearch">
        <div class="hero-search__field">
            <label class="sr-only" for="homepage-destination-search">
                Search Siem Reap destinations
            </label>
            <Search class="hero-search__icon" :size="20" aria-hidden="true" />
            <BaseInput
                id="homepage-destination-search"
                v-model="query"
                type="search"
                :placeholder="placeholder"
            />
        </div>
        <BaseButton class="hero-search__submit" size="large" type="submit" :loading="isSubmitting">
            Search
            <template #trailing>
                <ArrowRight :size="18" aria-hidden="true" />
            </template>
        </BaseButton>
    </form>
</template>

<style scoped>
.hero-search {
    display: grid;
    width: min(100%, var(--layout-max-hero-search));
    min-height: var(--layout-hero-search-height);
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: stretch;
    gap: var(--space-1);
    padding: var(--space-1);
    border: var(--input-border-width) solid var(--semantic-text-secondary);
    border-radius: var(--radius-input);
    background: var(--semantic-surface-primary);
}

.hero-search:hover,
.hero-search:focus-within {
    border-color: var(--semantic-border-functional);
}

.hero-search__field {
    position: relative;
    min-width: 0;
    min-height: calc(var(--layout-hero-search-height) - var(--space-2));
    --input-height: calc(var(--layout-hero-search-height) - var(--space-2));
}

.hero-search__icon {
    position: absolute;
    z-index: 1;
    top: 50%;
    left: var(--space-3);
    color: var(--semantic-text-secondary);
    pointer-events: none;
    transform: translateY(-50%);
}

.hero-search__field :deep(.base-input-control),
.hero-search__field :deep(.base-input-control:hover),
.hero-search__field :deep(.base-input-control:focus-within),
.hero-search__field :deep(.base-input-control.is-invalid),
.hero-search__field :deep(.base-input-control.is-invalid:hover),
.hero-search__field :deep(.base-input-control.is-invalid:focus-within) {
    height: 100%;
    min-height: calc(var(--layout-hero-search-height) - var(--space-2));
    padding-inline: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
}

.hero-search__field :deep(.base-input) {
    min-height: 0;
    padding-inline-start: 2.75rem;
    padding-block: 0;
}

.hero-search :deep(.base-button--large) {
    height: 100%;
    min-height: calc(var(--layout-hero-search-height) - var(--space-2));
    padding-inline: var(--space-4);
}

.hero-search :deep(.base-button__icon) {
    width: 1.125rem;
    height: 1.125rem;
    flex-basis: 1.125rem;
}
</style>
