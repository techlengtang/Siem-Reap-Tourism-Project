import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import SourcesView from '@/views/SourcesView.vue'

const emptyView = { template: '<div />' }

async function mountSources() {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: emptyView },
            { path: '/about/sources', name: 'sources', component: SourcesView },
            { path: '/explore', name: 'explore', component: emptyView },
            { path: '/about', name: 'about', component: emptyView },
            { path: '/credits', name: 'credits', component: emptyView },
        ],
    })
    await router.push('/about/sources')
    await router.isReady()
    const wrapper = mount(SourcesView, { global: { plugins: [router] } })
    await flushPromises()
    return { router, wrapper }
}

describe('SourcesView', () => {
    it('shows the intro and collection goals without presenting them as completed counts', async () => {
        const { wrapper } = await mountSources()

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.get('h1').text()).toBe('Every story starts with a source.')
        expect(wrapper.text()).toContain('Meaningful discoveries begin with thoughtful research')
        expect(wrapper.get('.sources-dataset-grid').text()).toContain('100')
        expect(wrapper.get('.sources-dataset-grid').text()).toContain('~300')
        expect(wrapper.text()).toContain('Collection goal')
        expect(wrapper.text()).toContain('Research goal')
        expect(wrapper.text()).not.toContain('completion percentage')
        wrapper.unmount()
    })

    it('renders source categories, a four-stage research process and retrieval diagram', async () => {
        const { wrapper } = await mountSources()

        for (const label of [
            'Official institutions',
            'International organizations',
            'Research and publications',
            'Destination organizations',
            'Collect',
            'Review',
            'Verify',
            'Organize',
            'Source documents',
            'Text extraction and preprocessing',
            'Inverted index',
            'Information Retrieval',
            'Boolean Retrieval',
            'TF-IDF with Cosine Similarity',
            'BM25',
        ]) {
            expect(wrapper.text()).toContain(label)
        }
        expect(wrapper.get('.sources-stage-list').element.tagName).toBe('OL')
        expect(wrapper.get('.sources-workflow__stages').element.tagName).toBe('OL')
        expect(wrapper.text()).toContain('Our Information Retrieval approach')
        wrapper.unmount()
    })

    it('explains quality, scope and concise limitations without internal status notices', async () => {
        const { wrapper } = await mountSources()
        const copy = wrapper.text()

        for (const principle of ['Credibility', 'Traceability', 'Relevance', 'Responsible use']) {
            expect(copy).toContain(principle)
        }
        expect(copy).toContain('Wikipedia is excluded')
        expect(copy).toContain('Hotels and restaurants are outside the research scope')
        expect(copy).toContain('Tourism information can change over time')
        expect(copy).not.toContain('current local project')
        expect(copy).not.toContain('source inventory')
        expect(copy).not.toContain('planned backend work')
        expect(copy).not.toContain('production retrieval service')
        expect(copy).not.toContain(';')
        wrapper.unmount()
    })

    it('links to Explore, About and Credits', async () => {
        const { router, wrapper } = await mountSources()

        await wrapper.get('.sources-cta__content > a').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.name).toBe('explore')
        expect(wrapper.find('a[href="/about"]').exists()).toBe(true)
        expect(wrapper.find('a[href="/credits"]').exists()).toBe(true)
        wrapper.unmount()
    })
})
