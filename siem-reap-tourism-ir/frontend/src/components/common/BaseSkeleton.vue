<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'

const props = withDefaults(
    defineProps<{
        shape?: 'text' | 'rectangle' | 'image'
        width?: string | number
        height?: string | number
        aspectRatio?: number
    }>(),
    {
        shape: 'text',
        width: '100%',
        height: undefined,
        aspectRatio: undefined,
    },
)

const skeletonStyle = computed<CSSProperties>(() => {
    const style: CSSProperties = { width: props.width }

    if (props.height !== undefined) style.height = props.height
    if (props.shape === 'image') style.aspectRatio = String(props.aspectRatio ?? 4 / 3)

    return style
})
</script>

<template>
    <span
        class="base-skeleton"
        :class="`base-skeleton--${shape}`"
        :style="skeletonStyle"
        aria-hidden="true"
    />
</template>

<style scoped>
.base-skeleton {
    display: block;
    overflow: hidden;
    background: var(--semantic-surface-secondary);
}

.base-skeleton--text {
    min-height: 1em;
    border-radius: var(--radius-button);
}

.base-skeleton--rectangle {
    min-height: var(--space-8);
}

.base-skeleton--image {
    min-height: 0;
}
</style>
