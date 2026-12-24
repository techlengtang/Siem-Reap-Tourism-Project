import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

const chartMocks = vi.hoisted(() => ({
    setOption: vi.fn(),
    resize: vi.fn(),
    dispose: vi.fn(),
    init: vi.fn(),
}))

vi.mock('echarts/core', () => ({
    init: (...args: unknown[]) => chartMocks.init(...args),
    use: vi.fn(),
}))

let testResizeObserverCallback: ResizeObserverCallback | undefined

import MethodologyView from '@/views/about/MethodologyView.vue'

const emptyView = { template: '<div />' }

afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    testResizeObserverCallback = undefined
})

beforeEach(() => {
    chartMocks.init.mockReturnValue({
        setOption: chartMocks.setOption,
        resize: chartMocks.resize,
        dispose: chartMocks.dispose,
        isDisposed: () => false,
    })
    stubResizeObserver()
})

function stubResizeObserver() {
    class TestResizeObserver {
        private readonly callback: ResizeObserverCallback

        constructor(callback: ResizeObserverCallback) {
            this.callback = callback
            testResizeObserverCallback = callback
        }

        observe(target: Element) {
            this.callback(
                [{ contentRect: { width: 640, height: 352 }, target } as ResizeObserverEntry],
                this as unknown as ResizeObserver,
            )
        }

        disconnect() {}
        unobserve() {}
    }

    vi.stubGlobal('ResizeObserver', TestResizeObserver)
}

function createTestRouter() {
    return createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: emptyView },
            { path: '/about', name: 'about', component: emptyView },
            { path: '/about/methodology', name: 'methodology', component: MethodologyView },
            { path: '/about/sources', name: 'sources', component: emptyView },
            { path: '/search', name: 'search', component: emptyView },
            { path: '/compare', name: 'compare', component: emptyView },
            { path: '/documents', name: 'documents', component: emptyView },
            { path: '/about/evaluation', name: 'evaluation', component: emptyView },
        ],
    })
}

describe('MethodologyView', () => {
    it('explains the distinction between current frontend and planned backend work', async () => {
        chartMocks.init.mockReturnValue({
            setOption: chartMocks.setOption,
            resize: chartMocks.resize,
            dispose: chartMocks.dispose,
            isDisposed: () => false,
        })
        stubResizeObserver()
        const fetchSpy = vi.fn()
        vi.stubGlobal('fetch', fetchSpy)
        const router = createTestRouter()
        await router.push('/about/methodology')
        await router.isReady()

        const wrapper = mount(MethodologyView, { global: { plugins: [router] } })

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.get('h1').text()).toBe('The science behind search.')
        expect(wrapper.text()).toContain(
            'The production corpus, index, retrieval backend and optional Ask Angkor are not connected or operational.',
        )
        expect(wrapper.text()).toContain('Destination Core Dataset')
        expect(wrapper.text()).toContain('100')
        expect(wrapper.text()).toContain('~300')
        expect(wrapper.text()).toContain('Planned offline document workflow')
        expect(wrapper.text()).toContain('Planned online query workflow')
        expect(wrapper.text()).toContain('Boolean Retrieval')
        expect(wrapper.text()).toContain('TF-IDF with Cosine Similarity')
        expect(wrapper.text()).toContain('BM25')
        expect(wrapper.text()).toContain('AP denominator, NDCG gain and discount')
        expect(wrapper.findAll('svg[role="img"][aria-label]')).toHaveLength(1)
        expect(wrapper.findAll('[role="math"][aria-label]')).toHaveLength(6)
        expect(wrapper.text()).not.toContain('SYNTH-EXP-')
        expect(wrapper.text()).not.toContain('SYNTH-DOC-')
        expect(wrapper.get('a[href="/documents"]').text()).toBe('Browse supporting documents')
        expect(
            wrapper.findAll('nav[aria-label="Explore Beyond Angkor features"] button'),
        ).toHaveLength(4)

        await wrapper
            .get('nav[aria-label="Explore Beyond Angkor features"] button')
            .trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.name).toBe('search')
        const featureButtons = wrapper.findAll(
            'nav[aria-label="Explore Beyond Angkor features"] button',
        )
        for (const [index, name] of ['search', 'compare', 'documents', 'evaluation'].entries()) {
            await featureButtons[index]?.trigger('click')
            await flushPromises()
            expect(router.currentRoute.value.name).toBe(name)
        }
        expect(fetchSpy).not.toHaveBeenCalled()
        wrapper.unmount()
        expect(chartMocks.dispose).toHaveBeenCalledOnce()
    })

    it('updates its preprocessing demonstration from the selected steps', async () => {
        const router = createTestRouter()
        await router.push('/about/methodology')
        const wrapper = mount(MethodologyView, { global: { plugins: [router] } })
        const removeStopWords = wrapper.findAll('input[type="checkbox"]')[2]

        if (!removeStopWords) throw new Error('The stop-word demonstration control is required')

        await removeStopWords.setValue(true)

        expect(wrapper.get('.preprocessing-demo__counts').text()).toContain(
            'Resulting token count: 5',
        )
        expect(wrapper.findAll('.preprocessing-demo__tokens code')).toHaveLength(5)
        await wrapper.get('.preprocessing-demo button').trigger('click')
        expect(wrapper.findAll('.preprocessing-demo__tokens code')).toHaveLength(8)
        wrapper.unmount()
    })

    it('keeps all workflow stages in chronological order and selects index options', async () => {
        const router = createTestRouter()
        await router.push('/about/methodology')
        const wrapper = mount(MethodologyView, { global: { plugins: [router] } })
        const flows = wrapper.findAll('.methodology-flow')
        const offline = flows.find((flow) =>
            flow.text().toLowerCase().includes('offline document workflow'),
        )
        const online = flows.find((flow) =>
            flow.text().toLowerCase().includes('online query workflow'),
        )

        expect(offline?.findAll('li').map((item) => item.find('h3').text())).toEqual([
            'Collect sources',
            'Extract documents',
            'Preserve versions',
            'Prepare text',
            'Build postings',
            'Version the index',
        ])
        expect(online?.findAll('li').map((item) => item.find('h3').text())).toEqual([
            'Visitor query',
            'Query preparation',
            'Choose a method',
            'Find or rank',
            'Present evidence',
        ])
        expect(wrapper.findAll('.index-demo select')).toHaveLength(4)
        await wrapper.get('#methodology-term').setValue('nature')
        expect(wrapper.get('.index-demo__facts').text()).toContain('Document frequency1')
        wrapper.unmount()
    })

    it('renders formula-based ECharts values and disposes the chart', async () => {
        const router = createTestRouter()
        await router.push('/about/methodology')
        const wrapper = mount(MethodologyView, { global: { plugins: [router] } })
        await flushPromises()

        const chartOptions = chartMocks.setOption.mock.calls.at(-1)?.[0] as {
            animation: boolean
            series: Array<{
                data: Array<[number, number]>
                markPoint: { data: Array<{ coord: [number, number] }> }
            }>
        }
        const series = chartOptions.series[0]

        expect(chartOptions.animation).toBe(false)
        expect(series?.data[0]).toEqual([0, 0])
        expect(series?.data).toHaveLength(101)
        expect(series?.markPoint.data[0]?.coord).toEqual([5, 2.661290322580645])
        expect(wrapper.get('.bm25-demo__result strong').text()).toBe(
            series?.markPoint.data[0]?.coord[1].toFixed(4),
        )

        await wrapper.get('#bm25-term-frequency').setValue('7')
        await flushPromises()
        const updatedChartOptions = chartMocks.setOption.mock.calls.at(
            -1,
        )?.[0] as typeof chartOptions
        const selectedPoint = updatedChartOptions.series[0]?.markPoint.data[0]?.coord
        expect(selectedPoint?.[0]).toBe(7)
        expect(wrapper.get('.bm25-demo__result strong').text()).toBe(selectedPoint?.[1].toFixed(4))
        const chartElement = wrapper.get('.bm25-demo__chart').element
        testResizeObserverCallback?.(
            [
                {
                    contentRect: { width: 500, height: 300 },
                    target: chartElement,
                } as ResizeObserverEntry,
            ],
            {} as ResizeObserver,
        )
        expect(chartMocks.resize).toHaveBeenCalledWith({ width: 500, height: 300 })
        wrapper.unmount()
        expect(chartMocks.dispose).toHaveBeenCalledOnce()
    })

    it('updates exact postings and the cosine teaching example through labeled controls', async () => {
        chartMocks.init.mockReturnValue({
            setOption: chartMocks.setOption,
            resize: chartMocks.resize,
            dispose: chartMocks.dispose,
            isDisposed: () => false,
        })
        stubResizeObserver()
        const router = createTestRouter()
        await router.push('/about/methodology')
        const wrapper = mount(MethodologyView, { global: { plugins: [router] } })

        await wrapper.get('#methodology-term').setValue('nature')
        expect(wrapper.get('.index-demo__facts').text()).toContain('D3')
        expect(wrapper.get('.index-demo__facts').text()).toContain('Document frequency1')

        await wrapper.get('#cosine-angle').setValue('90')
        expect(wrapper.get('.cosine-demo__result').text()).toContain('0.0000')

        await wrapper.get('#bm25-term-frequency').setValue('10')
        expect(wrapper.get('.bm25-demo__values').text()).toContain('Term frequency10')
        await wrapper.get('.bm25-demo button').trigger('click')
        expect(wrapper.get('.bm25-demo__values').text()).toContain('Term frequency5')
        wrapper.unmount()
    })
})
