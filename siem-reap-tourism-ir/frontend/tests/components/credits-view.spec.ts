import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import CreditsView from '@/views/CreditsView.vue'

const emptyView = { template: '<div />' }

async function mountCredits() {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: emptyView },
            { path: '/credits', name: 'credits', component: CreditsView },
            { path: '/about', name: 'about', component: emptyView },
            { path: '/about/sources', name: 'sources', component: emptyView },
        ],
    })
    await router.push('/credits')
    await router.isReady()
    const wrapper = mount(CreditsView, { global: { plugins: [router] } })
    await flushPromises()
    return { router, wrapper }
}

describe('CreditsView', () => {
    it('renders one H1 and all requested content sections', async () => {
        const { wrapper } = await mountCredits()

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.find('h1').text()).toBe('Behind every creation.')
        expect(wrapper.get('[aria-label="Breadcrumb"]').text()).toContain('Home')
        expect(wrapper.get('[aria-label="Breadcrumb"]').text()).toContain('Credits')
        for (const title of [
            'Academic acknowledgement',
            'Images, with care.',
            'Made for this journey.',
            'Words in their own voice.',
            'Tools behind the experience.',
            'Knowledge grows when it is shared.',
        ]) {
            expect(wrapper.text()).toContain(title)
        }
        expect(wrapper.text()).toContain('Cambodia Academy of Digital Technology (CADT)')
        expect(wrapper.text()).toContain('Information Web Retrieval Analytics')
        expect(wrapper.text()).toContain('Group 03')
        expect(wrapper.text()).toContain('Mr. Korat Natt')
        wrapper.unmount()
    })

    it('credits only local creative artwork and states unresolved provenance', async () => {
        const { wrapper } = await mountCredits()
        const images = wrapper.findAll('.credits-artwork img')

        expect(images).toHaveLength(2)
        expect(images.every((image) => !(image.attributes('src') ?? '').startsWith('http'))).toBe(
            true,
        )
        expect(
            images.every((image) => image.attributes('width') && image.attributes('height')),
        ).toBe(true)
        expect(
            images.some((image) =>
                (image.attributes('alt') ?? '').includes('does not depict project members'),
            ),
        ).toBe(true)
        expect(wrapper.text()).toContain('AI-generated conceptual illustration')
        expect(wrapper.text()).not.toContain('Siem Reap homepage watercolor')
        expect(wrapper.text()).toContain('Creator and original source are not recorded')
        expect(wrapper.text()).toContain(
            'License and publication permission have not been documented',
        )
        expect(wrapper.text()).toContain('Photography credits will be added')
        expect(wrapper.text()).toContain('Temporary third-party photographs')
        wrapper.unmount()
    })

    it('shows the actual local font samples and license notices', async () => {
        const { wrapper } = await mountCredits()

        for (const licensePath of [
            '/licenses/fonts/plusjakartasans-OFL.txt',
            '/licenses/fonts/caveat-OFL.txt',
            '/licenses/fonts/jetbrainsmono-OFL.txt',
            '/licenses/fonts/notosanskhmer-OFL.txt',
        ]) {
            expect(wrapper.find(`a[href="${licensePath}"]`).exists()).toBe(true)
        }
        expect(wrapper.text()).toContain('Plus Jakarta Sans')
        expect(wrapper.text()).toContain('Caveat')
        expect(wrapper.text()).toContain('JetBrains Mono')
        expect(wrapper.text()).toContain('Noto Sans Khmer')
        expect(wrapper.find('[lang="km"]').text()).toContain('ស្វែងយល់ពីសៀមរាប')
        wrapper.unmount()
    })

    it('lists current frontend technologies and links back to About', async () => {
        const { router, wrapper } = await mountCredits()

        for (const technology of [
            'Vue.js',
            'Vue Router',
            'Pinia',
            'Axios',
            'Leaflet',
            'Apache ECharts',
            'ZRender',
            'tslib',
            'Lucide for Vue',
            'TypeScript',
            'Vite',
            'Tailwind CSS',
        ]) {
            expect(wrapper.text()).toContain(technology)
        }
        expect(wrapper.text()).not.toContain('FastAPI')
        expect(wrapper.text()).not.toContain('PostgreSQL')
        for (const licensePath of [
            '/licenses/third-party/vue-MIT.txt',
            '/licenses/third-party/vue-router-MIT.txt',
            '/licenses/third-party/pinia-MIT.txt',
            '/licenses/third-party/axios-MIT.txt',
            '/licenses/third-party/leaflet-BSD-2-Clause.txt',
            '/licenses/third-party/lucide-ISC.txt',
            '/licenses/third-party/echarts-Apache-2.0.txt',
            '/licenses/third-party/zrender-BSD-3-Clause.txt',
            '/licenses/third-party/tslib-0BSD.txt',
        ]) {
            expect(wrapper.find(`a[href="${licensePath}"]`).exists()).toBe(true)
        }
        await wrapper.get('.credits-related a').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.name).toBe('about')
        expect(wrapper.find('.credits-related a[href="/about/sources"]').exists()).toBe(true)
        wrapper.unmount()
    })
})
