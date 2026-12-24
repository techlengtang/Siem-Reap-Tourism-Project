import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import AppFooter from '@/components/layout/AppFooter.vue'
import { FOOTER_GROUPS } from '@/constants/navigation'
import logo from '@/assets/branding/logo-primary.webp'

const emptyView = { template: '<div />' }
const routeNames = [
    ...new Set(FOOTER_GROUPS.flatMap((group) => group.links.flatMap((link) => link.routeNames))),
]

function mountFooter() {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: routeNames.map((name) => ({
            path: name === 'home' ? '/' : `/${name}`,
            name,
            component: emptyView,
        })),
    })
    return mount(AppFooter, { global: { plugins: [router] } })
}

describe('AppFooter', () => {
    it('links the local logo to Home with an accessible name and preserves the tagline', () => {
        const wrapper = mountFooter()
        const logoLink = wrapper.get('.site-footer__brand-name a')

        expect(logoLink.attributes('href')).toBe('/')
        expect(logoLink.get('img').attributes('alt')).toBe('Beyond Angkor')
        expect(logoLink.get('img').attributes('src')).toBe(logo)
        expect(wrapper.text()).toContain('Every Place Has a Story.')
        wrapper.unmount()
    })

    it('uses the tourism description and removes the development-stage copy', () => {
        const wrapper = mountFooter()

        expect(wrapper.text()).toContain(
            'Discover the heritage, culture, natural beauty and hidden gems of Siem Reap. A journey beyond the familiar, one place at a time.',
        )
        expect(wrapper.text()).not.toContain(
            'A student project exploring tourism discovery and information retrieval in Siem Reap.',
        )
        expect(wrapper.text()).not.toContain(
            'An academic project. Information and features are under development.',
        )
        wrapper.unmount()
    })

    it('preserves all navigation groups while removing the duplicate bottom link', () => {
        const wrapper = mountFooter()

        expect(wrapper.findAll('nav')).toHaveLength(3)
        for (const group of FOOTER_GROUPS) {
            const nav = wrapper.get(`nav[aria-label="${group.title}"]`)
            expect(nav.findAll('li')).toHaveLength(group.links.length)
            for (const link of group.links) {
                expect(nav.text()).toContain(link.label)
            }
        }
        expect(wrapper.text()).not.toContain('Sources and image credits')
        expect(wrapper.get('nav[aria-label="The Project"] a[href="/sources"]').text()).toBe(
            'Sources',
        )
        expect(wrapper.get('nav[aria-label="Resources"] a[href="/credits"]').text()).toBe('Credits')
        wrapper.unmount()
    })

    it('shows a current-year copyright statement with no right-side links', () => {
        const wrapper = mountFooter()
        const bottomBar = wrapper.get('.site-footer__bottom-inner')

        expect(bottomBar.text()).toBe(
            `© ${new Date().getFullYear()} Beyond Angkor. All rights reserved.`,
        )
        expect(bottomBar.findAll('a')).toHaveLength(0)
        wrapper.unmount()
    })
})
