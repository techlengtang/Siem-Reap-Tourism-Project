import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import App from '@/App.vue'
import { routes } from '@/router/routes'

async function renderRoute(path: string) {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push(path)
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [createPinia(), router] } })
    await flushPromises()
    return wrapper
}

describe('application foundation', () => {
    it('renders the Home hero inside the main landmark', async () => {
        const wrapper = await renderRoute('/')
        expect(wrapper.find('main#main-content').exists()).toBe(true)
        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.get('h1').text()).toContain('Discover the wonders')
        expect(wrapper.get('h1').text()).toContain('of Siem Reap.')
        expect(wrapper.text()).toContain('Every Place Has a Story.')
        expect(wrapper.text()).not.toContain('Frontend foundation initialized.')
        expect(wrapper.find('a[href="#main-content"]').text()).toBe('Skip to main content')
        wrapper.unmount()
    }, 10_000)

    it('renders the current Explore introduction and catalogue controls', async () => {
        const wrapper = await renderRoute('/explore')
        expect(wrapper.find('h1').text()).toBe('Explore Siem Reap.')
        expect(wrapper.text()).toContain('Find a destination')
        expect(wrapper.text()).toContain('Advanced filters')
        expect(wrapper.text()).not.toContain('This page is not yet implemented.')
        wrapper.unmount()
    })

    it('renders recovery for an unknown route', async () => {
        const wrapper = await renderRoute('/missing-technical-route')
        expect(wrapper.find('h1').text()).toBe("Looks like you've taken a little detour.")
        expect(wrapper.get('a[href="/"]').attributes('aria-label')).toBe('Beyond Angkor home')
        expect(wrapper.findAll('a').some((link) => link.text().includes('Back to Home'))).toBe(true)
        wrapper.unmount()
    })
})
