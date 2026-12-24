<script setup lang="ts">
import { Menu, X } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { PRIMARY_NAVIGATION } from '@/constants/navigation'

import logo from '@/assets/branding/logo-primary.webp'

const route = useRoute()
const isMenuOpen = ref(false)
const isScrolled = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)
const isHome = computed(() => route.name === 'home')
const isExplore = computed(() => route.name === 'explore')
const isAbout = computed(() => route.name === 'about')
const isSearch = computed(() => route.name === 'search')
const isCompare = computed(() => route.name === 'compare')
const isDocumentLibrary = computed(() => route.name === 'documents')
const isDocumentReader = computed(() => route.name === 'document-details')
const isEvaluation = computed(() => route.name === 'evaluation')
const isInformationPage = computed(
    () =>
        route.name === 'privacy' ||
        route.name === 'terms' ||
        route.name === 'credits' ||
        route.name === 'sources' ||
        route.name === 'methodology',
)
const hasScrollTreatment = computed(
    () =>
        isHome.value ||
        isExplore.value ||
        isAbout.value ||
        isSearch.value ||
        isCompare.value ||
        isDocumentLibrary.value ||
        isDocumentReader.value ||
        isEvaluation.value ||
        isInformationPage.value,
)
const mobileBreakpoint = 1024
const headerScrollThreshold = 32
let scrollFrame: number | undefined

function closeMenu(restoreFocus = false) {
    isMenuOpen.value = false

    if (restoreFocus) {
        menuButton.value?.focus()
    }
}

function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && isMenuOpen.value) {
        closeMenu(true)
    }
}

function handleResize() {
    if (window.innerWidth >= mobileBreakpoint) {
        closeMenu()
    }
}

function updateScrollState() {
    scrollFrame = undefined
    const nextIsScrolled = window.scrollY > headerScrollThreshold

    if (isScrolled.value !== nextIsScrolled) {
        isScrolled.value = nextIsScrolled
    }
}

function handleScroll() {
    if (!hasScrollTreatment.value) return
    if (scrollFrame !== undefined) return
    scrollFrame = window.requestAnimationFrame(updateScrollState)
}

watch(
    () => route.fullPath,
    () => {
        closeMenu()

        if (hasScrollTreatment.value) {
            handleScroll()
        }
    },
)

onMounted(() => {
    updateScrollState()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize)
    document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('resize', handleResize)
    document.removeEventListener('keydown', handleKeydown)

    if (scrollFrame !== undefined) {
        window.cancelAnimationFrame(scrollFrame)
    }
})
</script>

<template>
    <header
        class="site-header"
        :class="{
            'site-header--home': isHome,
            'is-home-at-top': isHome && !isScrolled,
            'is-explore-at-top': isExplore && !isScrolled,
            'is-about-at-top': isAbout && !isScrolled,
            'is-search-at-top': isSearch && !isScrolled,
            'is-compare-at-top': isCompare && !isScrolled,
            'is-document-library-at-top': isDocumentLibrary && !isScrolled,
            'is-document-reader-at-top': isDocumentReader && !isScrolled,
            'is-evaluation-at-top': isEvaluation && !isScrolled,
            'is-information-at-top': isInformationPage && !isScrolled,
            'is-menu-open': isMenuOpen,
        }"
    >
        <div class="site-header__inner">
            <RouterLink class="site-brand" :to="{ name: 'home' }" aria-label="Beyond Angkor home">
                <img class="site-brand__logo" :src="logo" alt="" width="64" height="32" />
            </RouterLink>

            <nav class="desktop-navigation" aria-label="Primary navigation">
                <RouterLink
                    v-for="item in PRIMARY_NAVIGATION"
                    :key="item.label"
                    class="desktop-navigation__link"
                    :class="{ 'is-active': item.routeNames.includes(String(route.name)) }"
                    :to="item.to"
                    :aria-current="route.name === item.routeNames[0] ? 'page' : undefined"
                >
                    {{ item.label }}
                </RouterLink>
            </nav>

            <button
                ref="menuButton"
                class="mobile-menu-toggle"
                type="button"
                :aria-expanded="isMenuOpen"
                aria-controls="mobile-navigation"
                :aria-label="isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'"
                @click="isMenuOpen = !isMenuOpen"
            >
                <X v-if="isMenuOpen" aria-hidden="true" :size="24" />
                <Menu v-else aria-hidden="true" :size="24" />
            </button>
        </div>

        <nav
            id="mobile-navigation"
            class="mobile-navigation"
            :class="{ 'is-open': isMenuOpen }"
            :inert="!isMenuOpen"
            :aria-hidden="!isMenuOpen"
            aria-label="Mobile navigation"
        >
            <RouterLink
                v-for="item in PRIMARY_NAVIGATION"
                :key="item.label"
                class="mobile-navigation__link"
                :class="{ 'is-active': item.routeNames.includes(String(route.name)) }"
                :to="item.to"
                :aria-current="route.name === item.routeNames[0] ? 'page' : undefined"
                @click="closeMenu()"
            >
                {{ item.label }}
            </RouterLink>
        </nav>
    </header>
</template>

<style scoped>
.site-header {
    position: sticky;
    z-index: 20;
    top: 0;
    color: var(--semantic-text-heading);
    background: var(--glass-background);
    backdrop-filter: blur(var(--glass-blur-min));
    transition:
        background-color var(--duration-normal) var(--motion-ease-standard),
        backdrop-filter var(--duration-normal) var(--motion-ease-standard);
    -webkit-backdrop-filter: blur(var(--glass-blur-min));
}

.site-header--home {
    margin-bottom: calc(-1 * var(--layout-header-height));
}

.site-header.is-home-at-top:not(.is-menu-open) {
    --home-header-foreground: var(--palette-ivory);
    --home-header-accent: var(--palette-sunshine);
    background: transparent;
    color: var(--home-header-foreground);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
}

.site-header.is-home-at-top:not(.is-menu-open) .desktop-navigation__link,
.site-header.is-home-at-top:not(.is-menu-open) .mobile-menu-toggle {
    color: var(--home-header-foreground);
}

.site-header.is-home-at-top:not(.is-menu-open) .desktop-navigation__link:hover,
.site-header.is-home-at-top:not(.is-menu-open) .desktop-navigation__link.is-active {
    color: var(--home-header-accent);
}

.site-header.is-home-at-top:not(.is-menu-open) .desktop-navigation__link::after {
    background: var(--home-header-accent);
}

.site-header.is-home-at-top:not(.is-menu-open) .mobile-menu-toggle:hover {
    color: var(--home-header-accent);
    background: transparent;
}

.site-header.is-home-at-top:not(.is-menu-open) :is(a, button):focus-visible {
    outline-color: var(--semantic-focus-dark);
}

.site-header.is-explore-at-top:not(.is-menu-open) {
    background: var(--semantic-surface-story);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
}

.site-header.is-about-at-top:not(.is-menu-open),
.site-header.is-search-at-top:not(.is-menu-open),
.site-header.is-compare-at-top:not(.is-menu-open),
.site-header.is-document-library-at-top:not(.is-menu-open),
.site-header.is-document-reader-at-top:not(.is-menu-open),
.site-header.is-evaluation-at-top:not(.is-menu-open),
.site-header.is-information-at-top:not(.is-menu-open) {
    background: var(--semantic-surface-story);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
}

.site-header.is-menu-open {
    background: var(--semantic-surface-primary);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
}

.site-header__inner {
    display: flex;
    width: 100%;
    height: var(--layout-header-height);
    align-items: center;
    justify-content: space-between;
    margin-inline: auto;
    padding-inline: var(--layout-container-padding);
}

.site-brand {
    display: inline-flex;
    min-width: max-content;
    align-items: center;
    gap: var(--space-2);
    color: var(--semantic-text-heading);
    text-decoration: none;
}

.site-brand__logo {
    display: block;
    width: auto;
    height: var(--layout-header-logo-height);
    object-fit: contain;
}

.desktop-navigation {
    display: none;
    height: 100%;
    align-items: center;
    gap: 1.75rem;
}

.desktop-navigation__link {
    position: relative;
    display: inline-flex;
    height: 100%;
    align-items: center;
    color: var(--semantic-text-heading);
    font-size: var(--type-navigation-size);
    font-weight: var(--type-navigation-weight);
    line-height: var(--type-navigation-leading);
    text-decoration: none;
    transition: color var(--duration-normal) var(--motion-ease-standard);
}

.desktop-navigation__link::after {
    position: absolute;
    top: calc(50% + 1rem);
    right: 0;
    left: 0;
    height: 2px;
    background: var(--semantic-action-primary);
    content: '';
    opacity: 0;
}

.desktop-navigation__link:hover,
.desktop-navigation__link.is-active {
    color: var(--semantic-text-heading);
}

.desktop-navigation__link.is-active::after {
    opacity: 1;
}

.mobile-menu-toggle {
    display: inline-grid;
    width: 2.75rem;
    height: 2.75rem;
    place-items: center;
    border: 0;
    border-radius: var(--radius-button);
    color: var(--semantic-text-heading);
    background: transparent;
}

.mobile-menu-toggle:hover {
    background: var(--semantic-surface-secondary);
}

.mobile-navigation {
    display: none;
    padding: 0 var(--layout-container-padding) var(--space-4);
    background: var(--semantic-surface-primary);
}

.mobile-navigation.is-open {
    display: grid;
}

.mobile-navigation__link {
    display: flex;
    min-height: 2.75rem;
    align-items: center;
    padding-inline: var(--space-3);
    border-left: 3px solid transparent;
    color: var(--semantic-text-primary);
    font-size: var(--type-navigation-size);
    text-decoration: none;
}

.mobile-navigation__link:hover,
.mobile-navigation__link.is-active {
    border-left-color: var(--semantic-action-primary);
    color: var(--semantic-text-heading);
    background: var(--semantic-surface-secondary);
}

@media (min-width: 64rem) {
    .desktop-navigation {
        display: flex;
    }

    .mobile-menu-toggle,
    .mobile-navigation {
        display: none;
    }
}
</style>
