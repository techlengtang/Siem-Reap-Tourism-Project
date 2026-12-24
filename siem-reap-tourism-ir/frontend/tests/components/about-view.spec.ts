import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import AboutView from '@/views/AboutView.vue'
import { PROJECT_TEAM } from '@/constants/aboutContent'
import { ABOUT_TEAM_QUOTES } from '@/mocks/aboutTeamQuotesMock'

const emptyView = { template: '<div />' }

async function mountAboutView() {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/about', name: 'about', component: AboutView },
            { path: '/explore', name: 'explore', component: emptyView },
        ],
    })
    await router.push('/about')
    await router.isReady()
    const wrapper = mount(AboutView, { global: { plugins: [router] } })
    await flushPromises()

    return { router, wrapper }
}

describe('AboutView', () => {
    it('presents the seven editorial sections under one primary heading', async () => {
        const { wrapper } = await mountAboutView()

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.findAll('h1 span').map((line) => line.text())).toEqual([
            'Beyond the places.',
            'Behind the stories.',
        ])
        expect(wrapper.findAll('section')).toHaveLength(7)
        expect(wrapper.text()).toContain('There is more to Siem Reap.')
        expect(wrapper.text()).toContain('Making information easier to find.')
        expect(wrapper.text()).toContain('An academic journey.')

        wrapper.unmount()
    })

    it('shows the four members with one symbolic group illustration and no role labels', async () => {
        const { wrapper } = await mountAboutView()

        expect(PROJECT_TEAM.map((member) => member.name)).toEqual([
            'Khy Pichsereyvathanak',
            'Tang Techleng',
            'Chum Phalla',
            'Soeun Sokchetra',
        ])
        expect(PROJECT_TEAM.every((member) => member.role === null)).toBe(true)
        expect(wrapper.findAll('.about-team__member')).toHaveLength(4)
        expect(wrapper.findAll('.about-team__illustration img')).toHaveLength(1)
        expect(wrapper.get('.about-team__illustration img').attributes('alt')).toContain(
            'symbolic and do not depict project members',
        )
        expect(wrapper.find('.about-team__portrait').exists()).toBe(false)
        expect(wrapper.findAll('.about-team__role')).toHaveLength(0)
        expect(PROJECT_TEAM.every((member) => member.quote === null)).toBe(true)
        expect(PROJECT_TEAM.every((member) => !member.quoteApproved)).toBe(true)
        expect(ABOUT_TEAM_QUOTES.map((quote) => quote.quote)).toContain(
            'Every discovery begins with curiosity.',
        )
        expect(ABOUT_TEAM_QUOTES.every((quote) => !quote.quoteApproved)).toBe(true)

        wrapper.unmount()
    })

    it('does not render unapproved suggested quotes in production mode', async () => {
        vi.stubEnv('DEV', false)

        const { wrapper } = await mountAboutView()

        expect(wrapper.findAll('.about-team__quote')).toHaveLength(0)
        expect(wrapper.text()).not.toContain('Every discovery begins with curiosity.')

        wrapper.unmount()
        vi.unstubAllEnvs()
    })

    it('keeps the Explore call to action linked to the existing named route', async () => {
        const { router, wrapper } = await mountAboutView()
        const link = wrapper.get('.about-closing__link')

        expect(link.attributes('href')).toBe('/explore')
        await link.trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.name).toBe('explore')

        wrapper.unmount()
    })

    it('sets the About description while mounted and restores the previous description', async () => {
        const description = document.createElement('meta')
        description.name = 'description'
        description.content = 'Existing application description'
        document.head.append(description)

        const { wrapper } = await mountAboutView()
        expect(description.content).toContain('Discover the story, purpose and people')

        wrapper.unmount()
        expect(description.content).toBe('Existing application description')
        description.remove()
    })

    it('uses the local story illustration with an accessible fallback', async () => {
        const { wrapper } = await mountAboutView()

        expect(wrapper.find('.about-story__image img').exists()).toBe(true)
        expect(wrapper.get('.about-story__image img').attributes('alt')).toContain(
            'travelers exploring together',
        )
        expect(wrapper.get('.about-story__image img').attributes('src')).toContain(
            'more-in-siemreap',
        )
        expect(wrapper.text()).not.toContain('approved local image is available')

        wrapper.unmount()
    })
})
