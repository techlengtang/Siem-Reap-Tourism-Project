import { defineComponent, h, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import AlgorithmSelector from '@/components/search/AlgorithmSelector.vue'
import BooleanQueryHelper from '@/components/search/BooleanQueryHelper.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import type { RetrievalMethod } from '@/types/search.types'
import { insertBooleanToken } from '@/utils/booleanQueryInsert'

describe('AlgorithmSelector', () => {
    it('renders the three canonical methods with native radio semantics', () => {
        const wrapper = mount(AlgorithmSelector, { props: { modelValue: 'bm25' } })
        const radios = wrapper.findAll('input[type="radio"]')

        expect(radios).toHaveLength(3)
        expect(radios.map((radio) => (radio.element as HTMLInputElement).value)).toEqual([
            'boolean',
            'tfidf',
            'bm25',
        ])
        expect((radios[2].element as HTMLInputElement).checked).toBe(true)
        expect(wrapper.find('.algorithm-selector__selected-indicator').exists()).toBe(true)
        expect(wrapper.findAll('.algorithm-selector__selected-indicator')).toHaveLength(1)
        expect(wrapper.text()).toContain(
            'Ranks documents using term frequency, term rarity and document length.',
        )
        expect(wrapper.find('fieldset legend').text()).toBe('Retrieval method')
    })

    it('emits a controlled selection update without changing its own prop', async () => {
        const wrapper = mount(AlgorithmSelector, { props: { modelValue: 'bm25' } })

        await wrapper.find('input[value="boolean"]').setValue(true)

        expect(wrapper.emitted('update:modelValue')).toEqual([['boolean']])
        expect(wrapper.props('modelValue')).toBe('bm25')
        expect(wrapper.findAll('.algorithm-selector__selected-indicator')).toHaveLength(1)
    })
})

describe('BooleanQueryHelper', () => {
    it('provides all five named operator controls without submit buttons', () => {
        const wrapper = mount(BooleanQueryHelper, { props: { query: 'temple' } })
        const buttons = wrapper.findAll('button')

        expect(buttons).toHaveLength(9)
        expect(buttons.slice(0, 5).map((button) => button.attributes('aria-label'))).toEqual([
            'Insert AND operator',
            'Insert OR operator',
            'Insert NOT operator',
            'Insert opening parenthesis',
            'Insert closing parenthesis',
        ])
        expect(buttons.every((button) => button.attributes('type') === 'button')).toBe(true)
        expect(wrapper.text()).toContain('NOT before AND before OR')
    })

    it('emits insertion and example updates without submitting or parsing a query', async () => {
        const wrapper = mount(BooleanQueryHelper, { props: { query: 'temple' } })

        await wrapper.get('button[aria-label="Insert AND operator"]').trigger('click')
        const example = wrapper
            .findAll('.boolean-helper__example')
            .find((button) => button.text().includes('waterfall OR mountain'))
        await example?.trigger('click')

        expect(wrapper.emitted('insert')).toEqual([['AND']])
        expect(wrapper.emitted('update:query')).toEqual([['waterfall OR mountain']])
        expect(wrapper.emitted('focus-query')).toHaveLength(1)
    })
})

describe('search control draft integration', () => {
    it('preserves query text while changing methods and only shows Boolean help in Boolean mode', async () => {
        const harness = defineComponent({
            setup() {
                const method = ref<RetrievalMethod>('bm25')
                const query = ref('temple AND architecture')

                return () =>
                    h('div', [
                        h(AlgorithmSelector, {
                            modelValue: method.value,
                            'onUpdate:modelValue': (next: RetrievalMethod) => {
                                method.value = next
                            },
                        }),
                        h('output', query.value),
                        method.value === 'boolean'
                            ? h(BooleanQueryHelper, { query: query.value })
                            : null,
                    ])
            },
        })
        const wrapper = mount(harness)

        expect(wrapper.findComponent(BooleanQueryHelper).exists()).toBe(false)
        await wrapper.find('input[value="boolean"]').setValue(true)
        expect(wrapper.findComponent(BooleanQueryHelper).exists()).toBe(true)
        await wrapper.find('input[value="tfidf"]').setValue(true)
        expect(wrapper.findComponent(BooleanQueryHelper).exists()).toBe(false)
        expect(wrapper.get('output').text()).toBe('temple AND architecture')
    })

    it('supports cursor placement through the shared BaseInput interface', () => {
        const wrapper = mount(BaseInput, { props: { modelValue: 'temple history' } })
        const input = wrapper.get('input').element as HTMLInputElement
        input.setSelectionRange(7, 14)

        const exposed = wrapper.vm as unknown as {
            getSelection: () => { start: number; end: number }
            focusAndSelect: (start: number, end?: number) => void
        }

        expect(exposed.getSelection()).toEqual({ start: 7, end: 14 })
        exposed.focusAndSelect(3)
        expect(input.selectionStart).toBe(3)
        expect(input.selectionEnd).toBe(3)
    })

    it('keeps selection-based insertion local to query editing', () => {
        expect(insertBooleanToken('temple history', 7, 14, 'AND')).toEqual({
            query: 'temple AND ',
            cursor: 11,
        })
    })
})
