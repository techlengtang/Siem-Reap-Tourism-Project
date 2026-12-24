<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
    <section class="mx-auto max-w-main px-layout-pad py-section-gap">
        <h1 class="text-page font-bold text-text-heading">
            {{ route.meta.title }}
        </h1>

        <p class="mt-4 text-text-secondary">This page is not yet implemented.</p>
    </section>
</template>
