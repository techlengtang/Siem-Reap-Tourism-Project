
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import AskAngkorPanel from '@/components/ask/AskAngkorPanel.vue'
import { askService } from '@/services/askService'
import { mapAskResponse } from '@/utils/askResponseMapper'

function mountPanel() {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: { template: '<main />' } },
            { path: '/search', name: 'search', component: { template: '<main />' } },
            {
                path: '/documents/:documentId',
                name: 'document-details',
                component: { template: '<main />' },
            },
        ],
    })
    const wrapper = mount(AskAngkorPanel, {
        props: { active: true },
        global: { plugins: [router] },
    })
    return { wrapper, router }
}

afterEach(() => vi.unstubAllEnvs())

describe('AskAngkorPanel', () => {
    it('shows the question form and both answer modes in API mode', () => {
        vi.stubEnv('VITE_DATA_MODE', 'api')
        const { wrapper } = mountPanel()

        expect(wrapper.find('textarea').exists()).toBe(true)
        expect(wrapper.text()).toContain('Level 1 — Extractive QA')
        expect(wrapper.text()).toContain('Level 2 — Generative QA')
        expect(wrapper.text()).not.toContain('Ask Angkor is not available yet.')
    })

    it('renders only structured answer text and exact permitted citations', async () => {
        vi.stubEnv('VITE_DATA_MODE', 'mock')
        const question = 'What does the demonstration passage test?'
        vi.spyOn(askService, 'ask').mockResolvedValue(
            mapAskResponse(
                {
                    submittedQuestion: question,
                    status: 'answered',
                    paragraphs: [
                        {
                            segments: [
                                { type: 'text', text: 'Synthetic <script>alert(1)</script> text ' },
                                { type: 'citation', citationId: 'cite-1' },
                            ],
                        },
                    ],
                    citations: [
                        {
                            id: 'cite-1',
                            documentId: 'FIXTURE-DOC-01',
                            documentVersionId: 'FIXTURE-DOC-01-V002',
                            versionNumber: 2,
                            passageId: 'FIXTURE-DOC-01-V002-P002',
                            title: 'Synthetic reader demonstration 1',
                            publisher: 'Synthetic fixture publisher',
                            sourceUrl: null,
                            excerpt:
                                'A second synthetic passage ensures pagination and exact passage navigation can be exercised.',
                            displayPermission: 'full_text',
                            ragPermitted: true,
                        },
                    ],
                    relatedDestinations: [],
                },
                question,
            ),
        )
        const { wrapper, router } = mountPanel()
        await wrapper.get('textarea').setValue(question)
        await wrapper.get('form').trigger('submit')
        await flushPromises()

        expect(router.currentRoute.value.fullPath).toBe('/')
        expect(wrapper.text()).toContain('Demonstration answer using synthetic evidence.')
        expect(wrapper.text()).toContain('Synthetic <script>alert(1)</script> text')
        expect(wrapper.text()).toContain('A second synthetic passage ensures pagination')
        expect(wrapper.find('script').exists()).toBe(false)
        expect(
            wrapper.find('a[href="/documents/FIXTURE-DOC-01?version=2#passage-P002"]').exists(),
        ).toBe(true)
    })

    it('cancels an in-flight answer when the visitor switches back to Search', async () => {
        vi.stubEnv('VITE_DATA_MODE', 'mock')
        let activeSignal: AbortSignal | undefined
        vi.spyOn(askService, 'ask').mockImplementation((_request, signal) => {
            activeSignal = signal
            return new Promise(() => undefined)
        })
        const { wrapper } = mountPanel()
        await wrapper.get('textarea').setValue('A supported question')
        await wrapper.get('form').trigger('submit')
        expect(activeSignal?.aborted).toBe(false)

        await wrapper.setProps({ active: false })
        expect(activeSignal?.aborted).toBe(true)
    })

    it('does not let a stopped stale answer replace the next answer', async () => {
        vi.stubEnv('VITE_DATA_MODE', 'mock')
        let resolveFirst: ((value: ReturnType<typeof mapAskResponse>) => void) | undefined
        const firstAnswer = new Promise<ReturnType<typeof mapAskResponse>>((resolve) => {
            resolveFirst = resolve
        })
        const questionA = 'Question A'
        const questionB = 'Question B'
        const validAnswer = (question: string, text: string) =>
            mapAskResponse(
                {
                    submittedQuestion: question,
                    status: 'answered',
                    paragraphs: [
                        {
                            segments: [
                                { type: 'text', text },
                                { type: 'citation', citationId: 'cite-1' },
                            ],
                        },
                    ],
                    citations: [
                        {
                            id: 'cite-1',
                            documentId: 'FIXTURE-DOC-01',
                            documentVersionId: 'FIXTURE-DOC-01-V002',
                            versionNumber: 2,
                            passageId: 'FIXTURE-DOC-01-V002-P002',
                            title: 'Synthetic reader demonstration 1',
                            publisher: 'Synthetic fixture publisher',
                            sourceUrl: null,
                            excerpt: null,
                            displayPermission: 'full_text',
                            ragPermitted: true,
                        },
                    ],
                },
                question,
            )
        vi.spyOn(askService, 'ask')
            .mockReturnValueOnce(firstAnswer)
            .mockResolvedValueOnce(validAnswer(questionB, 'Current answer'))
        const { wrapper } = mountPanel()

        await wrapper.get('textarea').setValue(questionA)
        await wrapper.get('form').trigger('submit')
        await wrapper.get('.ask-status button').trigger('click')
        await wrapper.get('textarea').setValue(questionB)
        await wrapper.get('form').trigger('submit')
        await flushPromises()
        resolveFirst?.(validAnswer(questionA, 'Stale answer'))
        await flushPromises()

        expect(wrapper.text()).toContain('Current answer')
        expect(wrapper.text()).not.toContain('Stale answer')
    })
})
