<script setup lang="ts">
import { nextTick, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'

import AppFooter from '@/components/layout/AppFooter.vue'
import AppHeader from '@/components/layout/AppHeader.vue'

const route = useRoute()

watch(
    () => route.path,
    async () => {
        await nextTick()
        document.getElementById('main-content')?.focus()
    },
)
</script>

<template>
    <div class="site-shell">
        <a href="#main-content" class="skip-link"> Skip to main content </a>

        <AppHeader />

        <main id="main-content" class="site-main" tabindex="-1">
            <RouterView />
        </main>

        <AppFooter />
    </div>
</template>

<style scoped>
.site-shell {
    display: flex;
    min-height: 100vh;
    min-height: 100dvh;
    flex-direction: column;
}

.site-main {
    flex: 1 0 auto;
}

.site-main :deep([id]) {
    scroll-margin-top: calc(var(--layout-header-height) + var(--space-3));
}

.skip-link {
    position: fixed;
    z-index: 50;
    top: var(--space-3);
    left: var(--layout-container-padding);
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}

.skip-link:focus-visible {
    width: auto;
    height: auto;
    overflow: visible;
    padding: var(--space-3) var(--space-4);
    clip-path: none;
    border-radius: var(--radius-button);
    color: var(--palette-white);
    background: var(--semantic-action-primary);
    white-space: normal;
}
</style>
