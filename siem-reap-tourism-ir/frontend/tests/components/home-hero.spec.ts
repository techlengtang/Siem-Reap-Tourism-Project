import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import AppHeader from '@/components/layout/AppHeader.vue'
import HeroSection from '@/components/home/HeroSection.vue'
import SearchBar from '@/components/home/SearchBar.vue'
import SuggestedSearches from '@/components/home/SuggestedSearches.vue'

const emptyView = { template: '<div />' }

function createTestRouter() {
    return createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: emptyView },
            { path: '/search', name: 'search', component: emptyView },
            { path: '/explore', name: 'explore', component: emptyView },
            { path: '/compare', name: 'compare', component: emptyView },
            { path: '/about', name: 'about', component: emptyView },
            { path: '/privacy', name: 'privacy', component: emptyView },
            { path: '/terms', name: 'terms', component: emptyView },
            { path: '/credits', name: 'credits', component: emptyView },
            { path: '/about/:section', name: 'methodology', component: emptyView },
            { path: '/destinations/:slug', name: 'destination-details', component: emptyView },
            { path: '/documents', name: 'documents', component: emptyView },
        ],
    })
}

async function navigateHome(router: ReturnType<typeof createTestRouter>) {
    await router.push('/')
    await router.isReady()
}

describe('homepage hero', () => {
    it('uses the approved headline and photographic hero composition at every viewport', async () => {
        const router = createTestRouter()
        await navigateHome(router)
        const wrapper = mount(HeroSection, { global: { plugins: [router] } })

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.get('h1').text()).toContain('Discover the wonders')
        expect(wrapper.get('h1').text()).toContain('of Siem Reap.')
        expect(wrapper.text()).toContain(
            'From ancient temples to peaceful landscapes, discover the places, people, and stories that make Siem Reap extraordinary.',
        )
        expect(wrapper.find('h1 .hero-section__title-handwritten').exists()).toBe(true)
        expect(wrapper.text()).toContain('Try searching:')
        expect(wrapper.get('.hero-search').find('.base-button').exists()).toBe(true)
        expect(wrapper.get('picture').attributes('aria-hidden')).toBe('true')
        expect(wrapper.find('picture source').exists()).toBe(false)
        expect(wrapper.get('picture img').attributes('src')).toContain('hero-siem-reap-desktop.jpg')
        expect(wrapper.get('picture img').attributes('alt')).toBe('')

        wrapper.unmount()
    })

    it('navigates the exploration action to the existing named route', async () => {
        const router = createTestRouter()
        await navigateHome(router)
        const wrapper = mount(HeroSection, { global: { plugins: [router] } })

        await wrapper.get('.hero-section__explore').trigger('click')
        await flushPromises()

        expect(router.currentRoute.value.name).toBe('explore')
        wrapper.unmount()
    })
})

describe('SearchBar', () => {
    it('types the placeholder once and cleans up its timer', async () => {
        const router = createTestRouter()
        await navigateHome(router)
        vi.useFakeTimers()

        const wrapper = mount(SearchBar, { global: { plugins: [router] } })
        const input = wrapper.get('input[type="search"]')

        expect(input.attributes('placeholder')).toBe('')
        await vi.advanceTimersByTimeAsync(55)
        await nextTick()
        expect(input.attributes('placeholder')).toBe('W')

        await vi.advanceTimersByTimeAsync('What do you want to discover?'.length * 55)
        await nextTick()
        expect(input.attributes('placeholder')).toBe('What do you want to discover?')

        wrapper.unmount()

        const activeWrapper = mount(SearchBar, { global: { plugins: [router] } })
        expect(vi.getTimerCount()).toBe(1)
        activeWrapper.unmount()
        expect(vi.getTimerCount()).toBe(0)

        vi.useRealTimers()
    })

    it('submits trimmed Unicode query text unchanged with the candidate BM25 method', async () => {
        const router = createTestRouter()
        await navigateHome(router)
        const wrapper = mount(SearchBar, { global: { plugins: [router] } })
        const input = wrapper.get('input[type="search"]')
        const query = '  Siem Réap: temples & lakes?  '

        expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
        await input.setValue(query)
        await wrapper.get('form').trigger('submit')
        await flushPromises()

        expect(router.currentRoute.value.name).toBe('search')
        expect(router.currentRoute.value.query).toEqual({
            q: 'Siem Réap: temples & lakes?',
            method: 'bm25',
        })
        expect((input.element as HTMLInputElement).value).toBe(query)
        wrapper.unmount()
    })

    it('clears the query and restores focus through the existing clear control', async () => {
        const router = createTestRouter()
        await navigateHome(router)
        const wrapper = mount(SearchBar, {
            global: { plugins: [router] },
            attachTo: document.body,
        })
        const input = wrapper.get('input[type="search"]')

        await input.setValue('Temples')
        await wrapper.get('button[aria-label="Clear search input"]').trigger('click')

        expect((input.element as HTMLInputElement).value).toBe('')
        expect(input.attributes('placeholder')).toBe('What do you want to discover?')
        expect(document.activeElement).toBe(input.element)
        wrapper.unmount()
    })

    it('does not navigate for an empty or whitespace-only query', async () => {
        const router = createTestRouter()
        await navigateHome(router)
        const wrapper = mount(SearchBar, { global: { plugins: [router] } })
        const input = wrapper.get('input[type="search"]')

        await input.setValue('  \n  ')
        await wrapper.get('form').trigger('submit')
        await flushPromises()

        expect(router.currentRoute.value.name).toBe('home')
        expect(router.currentRoute.value.query).toEqual({})
        wrapper.unmount()
    })
})

describe('SuggestedSearches', () => {
    it('provides the approved suggestions as named search-route links', async () => {
        const router = createTestRouter()
        await navigateHome(router)
        const wrapper = mount(SuggestedSearches, { global: { plugins: [router] } })
        const links = wrapper.findAll('a')

        expect(links.map((link) => link.text())).toEqual([
            'Ancient temples',
            'Waterfalls',
            'Floating villages',
            'Khmer architecture',
            'Nature and wildlife',
        ])
        await links[1].trigger('click')
        await flushPromises()

        expect(router.currentRoute.value.name).toBe('search')
        expect(router.currentRoute.value.query).toEqual({ q: 'Waterfalls', method: 'bm25' })
        wrapper.unmount()
    })
})

describe('AppHeader route and scroll state', () => {
    it('keeps the home overlay transparent at the top, glass after scroll, and glass on inner routes', async () => {
        const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY')
        const originalRequestFrame = Object.getOwnPropertyDescriptor(
            window,
            'requestAnimationFrame',
        )
        const originalCancelFrame = Object.getOwnPropertyDescriptor(window, 'cancelAnimationFrame')
        let scrollPosition = 0
        let nextFrameId = 1
        const callbacks = new Map<number, FrameRequestCallback>()
        const requestFrame = vi.fn((callback: FrameRequestCallback) => {
            const id = nextFrameId++
            callbacks.set(id, callback)
            return id
        })

        Object.defineProperty(window, 'scrollY', {
            configurable: true,
            get: () => scrollPosition,
        })
        Object.defineProperty(window, 'requestAnimationFrame', {
            configurable: true,
            value: requestFrame,
        })
        Object.defineProperty(window, 'cancelAnimationFrame', {
            configurable: true,
            value: (id: number) => callbacks.delete(id),
        })

        const router = createTestRouter()
        await navigateHome(router)
        const wrapper = mount(AppHeader, { global: { plugins: [router] }, attachTo: document.body })
        const header = wrapper.get('header')

        expect(header.classes()).toContain('site-header--home')
        expect(header.classes()).toContain('is-home-at-top')

        const flushFrame = async () => {
            const [id, callback] = callbacks.entries().next().value ?? []
            if (typeof id !== 'number' || typeof callback !== 'function') return
            callbacks.delete(id)
            callback(0)
            await nextTick()
        }

        scrollPosition = 32
        window.dispatchEvent(new Event('scroll'))
        await flushFrame()
        expect(header.classes()).toContain('is-home-at-top')

        scrollPosition = 33
        window.dispatchEvent(new Event('scroll'))
        await flushFrame()
        expect(header.classes()).not.toContain('is-home-at-top')

        await router.push('/explore')
        await nextTick()
        expect(header.classes()).not.toContain('site-header--home')
        expect(header.classes()).not.toContain('is-home-at-top')

        scrollPosition = 100
        const callsBeforeInternalScroll = requestFrame.mock.calls.length
        window.dispatchEvent(new Event('scroll'))
        expect(requestFrame).toHaveBeenCalledTimes(callsBeforeInternalScroll)

        await router.push('/')
        await nextTick()
        await flushFrame()
        expect(header.classes()).not.toContain('is-home-at-top')

        scrollPosition = 0
        await router.push('/about')
        await nextTick()
        await flushFrame()
        expect(header.classes()).toContain('is-about-at-top')

        scrollPosition = 33
        window.dispatchEvent(new Event('scroll'))
        await flushFrame()
        expect(header.classes()).not.toContain('is-about-at-top')

        scrollPosition = 0
        await router.push('/privacy')
        await nextTick()
        await flushFrame()
        expect(header.classes()).toContain('is-information-at-top')

        await router.push('/terms')
        await nextTick()
        expect(header.classes()).toContain('is-information-at-top')

        await router.push('/credits')
        await nextTick()
        expect(header.classes()).toContain('is-information-at-top')

        await router.push('/about/methodology')
        await nextTick()
        expect(header.classes()).toContain('is-information-at-top')

        scrollPosition = 0
        await router.push('/search')
        await nextTick()
        await flushFrame()
        expect(header.classes()).toContain('is-search-at-top')

        scrollPosition = 33
        window.dispatchEvent(new Event('scroll'))
        await flushFrame()
        expect(header.classes()).not.toContain('is-search-at-top')
        expect(header.classes()).not.toContain('is-information-at-top')

        const callsBeforeUnmount = requestFrame.mock.calls.length
        wrapper.unmount()
        window.dispatchEvent(new Event('scroll'))
        expect(requestFrame).toHaveBeenCalledTimes(callsBeforeUnmount)

        if (originalScrollY) Object.defineProperty(window, 'scrollY', originalScrollY)
        else Reflect.deleteProperty(window, 'scrollY')
        if (originalRequestFrame)
            Object.defineProperty(window, 'requestAnimationFrame', originalRequestFrame)
        else Reflect.deleteProperty(window, 'requestAnimationFrame')
        if (originalCancelFrame)
            Object.defineProperty(window, 'cancelAnimationFrame', originalCancelFrame)
        else Reflect.deleteProperty(window, 'cancelAnimationFrame')
    })

    it('keeps an open mobile menu opaque and restores focus on Escape', async () => {
        const router = createTestRouter()
        await navigateHome(router)
        const wrapper = mount(AppHeader, {
            global: { plugins: [router] },
            attachTo: document.body,
        })
        const menuButton = wrapper.get('.mobile-menu-toggle')

        await menuButton.trigger('click')
        expect(menuButton.attributes('aria-expanded')).toBe('true')
        expect(wrapper.get('header').classes()).toContain('is-menu-open')

        const menuElement = menuButton.element as HTMLButtonElement
        menuElement.focus()
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        await nextTick()

        expect(menuButton.attributes('aria-expanded')).toBe('false')
        expect(document.activeElement).toBe(menuElement)
        wrapper.unmount()
    })
})
