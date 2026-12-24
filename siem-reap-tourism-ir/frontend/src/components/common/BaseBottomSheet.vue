<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'

withDefaults(
    defineProps<{
        open: boolean
        title: string
        description?: string
        dismissible?: boolean
    }>(),
    { description: undefined, dismissible: true },
)

defineEmits<{
    'update:open': [value: boolean]
    closed: []
}>()
</script>

<template>
    <BaseDialog
        :open="open"
        :title="title"
        :description="description"
        :dismissible="dismissible"
        presentation="bottom-sheet"
        @update:open="$emit('update:open', $event)"
        @closed="$emit('closed')"
    >
        <slot />
        <template v-if="$slots.footer" #footer><slot name="footer" /></template>
    </BaseDialog>
</template>
