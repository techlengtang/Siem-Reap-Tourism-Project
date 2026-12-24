<script setup lang="ts">
import { computed, useId } from 'vue'

export interface TabItem {
    id: string
    label: string
    disabled?: boolean
}

const props = defineProps<{
    items: TabItem[]
    modelValue: string
    label: string
}>()

const emit = defineEmits<{
    'update:modelValue': [value: string]
}>()

const componentId = useId()
const activeTab = computed(() => props.items.find((item) => item.id === props.modelValue))
function panelId(id: string) {
    return `${componentId}-panel-${id}`
}

function tabId(id: string) {
    return `${componentId}-tab-${id}`
}

function selectTab(id: string) {
    const item = props.items.find((candidate) => candidate.id === id)

    if (item && !item.disabled) {
        emit('update:modelValue', item.id)
    }
}

function handleKeydown(event: KeyboardEvent) {
    const enabled = props.items.filter((item) => !item.disabled)
    if (enabled.length === 0) return
    const currentIndex = enabled.findIndex((item) => item.id === props.modelValue)
    let nextIndex: number

    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % enabled.length
    else if (event.key === 'ArrowLeft')
        nextIndex = (currentIndex - 1 + enabled.length) % enabled.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = enabled.length - 1
    else return

    event.preventDefault()
    const next = enabled[nextIndex]

    if (next) {
        selectTab(next.id)
        document.getElementById(tabId(next.id))?.focus()
    }
}
</script>

<template>
    <div class="base-tabs">
        <div class="base-tabs__list" role="tablist" :aria-label="label" @keydown="handleKeydown">
            <button
                v-for="item in items"
                :id="tabId(item.id)"
                :key="item.id"
                class="base-tabs__tab"
                :class="{ 'is-active': item.id === modelValue }"
                type="button"
                role="tab"
                :aria-selected="item.id === modelValue"
                :aria-controls="panelId(item.id)"
                :disabled="item.disabled"
                :tabindex="item.id === modelValue ? 0 : -1"
                @click="selectTab(item.id)"
            >
                {{ item.label }}
            </button>
        </div>
        <div
            v-for="item in items"
            :id="panelId(item.id)"
            :key="item.id"
            class="base-tabs__panel"
            role="tabpanel"
            :aria-labelledby="tabId(item.id)"
            :hidden="item.id !== modelValue"
            tabindex="0"
        >
            <slot :name="`panel-${item.id}`" :selected-tab="activeTab" />
        </div>
    </div>
</template>

<style scoped>
.base-tabs__list {
    display: flex;
    gap: var(--space-2);
    overflow-x: auto;
    border-bottom: 1px solid var(--semantic-border-decorative);
    scrollbar-width: thin;
}

.base-tabs__tab {
    min-height: 44px;
    flex: 0 0 auto;
    padding: var(--space-2) var(--space-4);
    border: 0;
    border-bottom: 2px solid transparent;
    color: var(--semantic-text-secondary);
    background: transparent;
    font-size: var(--type-navigation-size);
    font-weight: var(--type-navigation-weight);
    cursor: pointer;
}

.base-tabs__tab:hover:not(:disabled) {
    color: var(--semantic-text-heading);
}

.base-tabs__tab.is-active {
    border-bottom-color: var(--semantic-action-primary);
    color: var(--semantic-text-heading);
}

.base-tabs__tab:disabled {
    color: var(--semantic-text-disabled);
    cursor: not-allowed;
}

.base-tabs__tab:focus-visible,
.base-tabs__panel:focus-visible {
    outline: var(--focus-outline-width) solid var(--focus-indicator-color);
    outline-offset: -3px;
}

.base-tabs__panel {
    padding-block: var(--space-4);
}
</style>
