<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

export interface BreadcrumbItem {
    label: string
    to?: RouteLocationRaw
}

defineProps<{
    items: BreadcrumbItem[]
    label?: string
}>()
</script>

<template>
    <nav class="base-breadcrumb" :aria-label="label ?? 'Breadcrumb'">
        <ol class="base-breadcrumb__list">
            <li v-for="(item, index) in items" :key="`${item.label}-${index}`">
                <RouterLink
                    v-if="item.to && index < items.length - 1"
                    class="base-breadcrumb__link"
                    :to="item.to"
                >
                    {{ item.label }}
                </RouterLink>
                <span
                    v-else
                    class="base-breadcrumb__current"
                    :aria-current="index === items.length - 1 ? 'page' : undefined"
                >
                    {{ item.label }}
                </span>
                <ChevronRight
                    v-if="index < items.length - 1"
                    class="base-breadcrumb__separator"
                    :size="16"
                    aria-hidden="true"
                />
            </li>
        </ol>
    </nav>
</template>

<style scoped>
.base-breadcrumb__list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
}

.base-breadcrumb__list li {
    display: inline-flex;
    min-width: 0;
    align-items: center;
    gap: var(--space-2);
    overflow-wrap: anywhere;
}

.base-breadcrumb__link {
    color: var(--semantic-link);
    text-decoration: underline;
    text-underline-offset: 0.15em;
}

.base-breadcrumb__current {
    color: var(--semantic-text-primary);
}

.base-breadcrumb__separator {
    flex: 0 0 auto;
    color: var(--semantic-text-secondary);
}
</style>
