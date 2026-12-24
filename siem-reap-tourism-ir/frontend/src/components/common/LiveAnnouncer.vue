<script setup lang="ts">
withDefaults(
    defineProps<{
        message?: string
        politeness?: 'polite' | 'assertive'
    }>(),
    {
        message: '',
        politeness: 'polite',
    },
)
</script>

<template>
    <div
        class="live-announcer sr-only"
        :role="politeness === 'assertive' ? 'alert' : 'status'"
        :aria-live="politeness"
        aria-atomic="true"
    >
        {{ message }}
    </div>
</template>
