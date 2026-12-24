<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
    title: string
    status?: string
    items: Array<{
        title: string
        description: string
        status?: string
        icon?: Component
    }>
}>()
</script>

<template>
    <figure class="methodology-flow">
        <figcaption>{{ title }}</figcaption>
        <p v-if="status" class="methodology-flow__status" role="note">{{ status }}</p>
        <ol class="methodology-flow__steps" :style="{ '--flow-count': Math.min(items.length, 6) }">
            <li v-for="(item, index) in items" :key="item.title">
                <span class="methodology-flow__node" aria-hidden="true">
                    {{ String(index + 1).padStart(2, '0') }}
                </span>
                <div class="methodology-flow__content">
                    <component :is="item.icon" v-if="item.icon" :size="24" aria-hidden="true" />
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.description }}</p>
                    <span v-if="item.status" class="methodology-flow__item-status">
                        {{ item.status }}
                    </span>
                </div>
            </li>
        </ol>
    </figure>
</template>

<style scoped>
.methodology-flow {
    min-width: 0;
    margin: 0;
}

.methodology-flow figcaption {
    margin-bottom: var(--space-2);
    color: var(--semantic-text-heading);
    font-weight: 600;
}

.methodology-flow__status {
    margin: 0 0 var(--space-5);
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.methodology-flow__steps {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--flow-count, 6), minmax(0, 1fr));
    min-width: 0;
    margin: 0;
    padding: 0;
    list-style: none;
}

.methodology-flow__steps::before {
    position: absolute;
    top: 50%;
    right: 1.375rem;
    left: 1.375rem;
    height: 2px;
    background: var(--semantic-border-decorative);
    content: '';
}

.methodology-flow__steps li {
    position: relative;
    display: grid;
    min-width: 0;
    grid-template-rows: minmax(11rem, 1fr) 2.75rem minmax(11rem, 1fr);
}

.methodology-flow__node {
    z-index: 1;
    display: grid;
    width: 2.75rem;
    height: 2.75rem;
    grid-row: 2;
    place-items: center;
    justify-self: center;
    border: 2px solid var(--palette-leaf);
    border-radius: 50%;
    color: var(--semantic-text-heading);
    background: var(--semantic-surface-primary);
    font-family: var(--font-family-technical);
    font-size: var(--type-metadata-size);
    font-weight: 600;
}

.methodology-flow__content {
    position: relative;
    display: grid;
    min-width: 0;
    align-content: end;
    justify-items: start;
    gap: var(--space-2);
    padding: 0 var(--space-3) var(--space-4);
    color: var(--semantic-text-secondary);
}

.methodology-flow__content :deep(svg) {
    color: var(--semantic-text-heading);
}

.methodology-flow__content h3 {
    margin: 0;
    color: var(--semantic-text-heading);
    font-size: var(--type-h4-size);
    line-height: var(--type-h4-leading);
    text-align: left;
    overflow-wrap: anywhere;
}

.methodology-flow__content p {
    max-width: 24ch;
    margin: 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
    text-align: left;
}

.methodology-flow__item-status {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
    line-height: var(--type-body-leading);
}

.methodology-flow__steps li:nth-child(odd) .methodology-flow__content {
    grid-row: 1;
}

.methodology-flow__steps li:nth-child(even) .methodology-flow__content {
    grid-row: 3;
    align-content: start;
    padding: var(--space-4) var(--space-3) 0;
}

.methodology-flow__steps li:nth-child(odd) .methodology-flow__content::after,
.methodology-flow__steps li:nth-child(even) .methodology-flow__content::before {
    position: absolute;
    left: 50%;
    width: 2px;
    height: var(--space-4);
    background: var(--palette-leaf);
    content: '';
}

.methodology-flow__steps li:nth-child(odd) .methodology-flow__content::after {
    bottom: -1px;
}

.methodology-flow__steps li:nth-child(even) .methodology-flow__content::before {
    top: -1px;
}

@media (max-width: 72rem) {
    .methodology-flow__steps {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-5);
        padding-left: 1.375rem;
    }

    .methodology-flow__steps::before {
        top: 0;
        bottom: 0;
        left: 1.375rem;
        width: 2px;
        height: auto;
    }

    .methodology-flow__steps li {
        grid-template-columns: 2.75rem minmax(0, 1fr);
        grid-template-rows: auto;
        gap: var(--space-4);
        align-items: start;
    }

    .methodology-flow__node {
        grid-column: 1;
        grid-row: 1;
        justify-self: start;
        background: var(--semantic-surface-primary);
    }

    .methodology-flow__content,
    .methodology-flow__steps li:nth-child(even) .methodology-flow__content {
        grid-column: 2;
        grid-row: 1;
        align-content: start;
        padding: 0 0 var(--space-2);
    }

    .methodology-flow__content :deep(svg) {
        display: none;
    }

    .methodology-flow__steps li:nth-child(odd) .methodology-flow__content::after,
    .methodology-flow__steps li:nth-child(even) .methodology-flow__content::before {
        content: none;
    }
}
</style>
