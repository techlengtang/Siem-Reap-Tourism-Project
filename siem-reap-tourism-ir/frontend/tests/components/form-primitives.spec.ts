import { h } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BaseButton from '@/components/common/BaseButton.vue'
import BaseCheckbox from '@/components/common/BaseCheckbox.vue'
import BaseIconButton from '@/components/common/BaseIconButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseRadio from '@/components/common/BaseRadio.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import FormField from '@/components/common/FormField.vue'
import { routes } from '@/router/routes'
import type { SelectOption } from '@/types/form.types'

describe('BaseButton', () => {
    it.each(['primary', 'secondary', 'outline', 'ghost', 'text'] as const)(
        'renders the %s variant',
        (variant) => {
            const wrapper = mount(BaseButton, { props: { variant } })

            expect(wrapper.classes()).toContain(`base-button--${variant}`)
        },
    )

    it.each(['small', 'default', 'large'] as const)('renders the %s size', (size) => {
        const wrapper = mount(BaseButton, { props: { size } })

        expect(wrapper.classes()).toContain(`base-button--${size}`)
    })

    it('uses a safe native default type and renders the default slot', () => {
        const wrapper = mount(BaseButton, {
            slots: { default: 'Save changes' },
        })

        expect(wrapper.attributes('type')).toBe('button')
        expect(wrapper.text()).toContain('Save changes')
    })

    it('forwards submit type and emits one click event', async () => {
        const wrapper = mount(BaseButton, { props: { type: 'submit' } })

        await wrapper.trigger('click')

        expect(wrapper.attributes('type')).toBe('submit')
        expect(wrapper.emitted('click')).toHaveLength(1)
    })

    it('does not activate while disabled or loading', async () => {
        const disabled = mount(BaseButton, { props: { disabled: true } })
        const loading = mount(BaseButton, { props: { loading: true } })

        await disabled.trigger('click')
        await loading.trigger('click')

        expect(disabled.emitted('click')).toBeUndefined()
        expect(loading.emitted('click')).toBeUndefined()
        expect(loading.attributes('aria-busy')).toBe('true')
        expect(loading.attributes('aria-disabled')).toBe('true')
    })

    it('renders leading and trailing icon slots', () => {
        const wrapper = mount(BaseButton, {
            slots: {
                default: 'Add item',
                leading: '<span>leading</span>',
                trailing: '<span>trailing</span>',
            },
        })

        expect(wrapper.text()).toContain('leading')
        expect(wrapper.text()).toContain('Add item')
        expect(wrapper.text()).toContain('trailing')
    })
})

describe('BaseIconButton', () => {
    it('requires and exposes an accessible name while hiding decorative slot content', () => {
        const wrapper = mount(BaseIconButton, {
            props: { label: 'Open search' },
            slots: { default: '<svg></svg>' },
        })

        expect(wrapper.attributes('aria-label')).toBe('Open search')
        expect(wrapper.get('[aria-hidden="true"]').attributes('aria-hidden')).toBe('true')
    })

    it('emits activation and blocks disabled and loading activation', async () => {
        const active = mount(BaseIconButton, { props: { label: 'Open search' } })
        const disabled = mount(BaseIconButton, { props: { label: 'Unavailable', disabled: true } })
        const loading = mount(BaseIconButton, { props: { label: 'Loading', loading: true } })

        await active.trigger('click')
        await disabled.trigger('click')
        await loading.trigger('click')

        expect(active.emitted('click')).toHaveLength(1)
        expect(disabled.emitted('click')).toBeUndefined()
        expect(loading.emitted('click')).toBeUndefined()
    })
})

describe('BaseInput', () => {
    it('renders and updates a text model without normalizing entered text', async () => {
        const updates: string[] = []
        const wrapper = mount(BaseInput, {
            props: {
                modelValue: ' initial ',
                'onUpdate:modelValue': (value: string) => updates.push(value),
            },
        })

        expect((wrapper.get('input').element as HTMLInputElement).value).toBe(' initial ')
        await wrapper.get('input').setValue(' entered  ')
        expect(updates).toEqual([' entered  '])
    })

    it('forwards IDs, names, descriptions, disabled and readonly states to the input', () => {
        const wrapper = mount(BaseInput, {
            props: { id: 'query', type: 'search', disabled: true, readonly: true },
            attrs: { name: 'query-name', 'aria-describedby': 'query-help' },
        })

        const input = wrapper.get('input')
        expect(input.attributes('id')).toBe('query')
        expect(input.attributes('name')).toBe('query-name')
        expect(input.attributes('aria-describedby')).toBe('query-help')
        expect(input.attributes('type')).toBe('search')
        expect(input.attributes('disabled')).toBeDefined()
        expect(input.attributes('readonly')).toBeDefined()
    })

    it('sets invalid semantics on the native control', () => {
        const wrapper = mount(BaseInput, { props: { invalid: true } })
        expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
    })

    it('uses a branded clear button for non-empty search values', async () => {
        const updates: string[] = []
        const wrapper = mount(BaseInput, {
            attachTo: document.body,
            props: {
                type: 'search',
                modelValue: 'typed query',
                'onUpdate:modelValue': (value: string) => updates.push(value),
            },
        })
        const clearButton = wrapper.get('button[aria-label="Clear search input"]')
        const input = wrapper.get('input').element

        expect(wrapper.find('input[type="search"]').exists()).toBe(true)
        await clearButton.trigger('click')

        expect(updates).toEqual([''])
        await wrapper.setProps({ modelValue: '' })
        expect((input as HTMLInputElement).value).toBe('')
        expect(wrapper.find('button[aria-label="Clear search input"]').exists()).toBe(false)
        expect(document.activeElement).toBe(input)
        wrapper.unmount()
    })

    it('does not show the clear action for empty, disabled or readonly search inputs', () => {
        const empty = mount(BaseInput, { props: { type: 'search' } })
        const disabled = mount(BaseInput, {
            props: { type: 'search', modelValue: 'query', disabled: true },
        })
        const readonly = mount(BaseInput, {
            props: { type: 'search', modelValue: 'query', readonly: true },
        })

        expect(empty.find('button[aria-label="Clear search input"]').exists()).toBe(false)
        expect(disabled.find('button[aria-label="Clear search input"]').exists()).toBe(false)
        expect(readonly.find('button[aria-label="Clear search input"]').exists()).toBe(false)
    })
})

describe('BaseSelect', () => {
    const options: SelectOption[] = [
        { value: 'one', label: 'One' },
        { value: 'two', label: 'Two', disabled: true },
    ]

    it('renders stable option values, labels and disabled options', () => {
        const wrapper = mount(BaseSelect, { props: { options, placeholder: 'Choose one' } })

        expect(wrapper.findAll('option').map((option) => option.text())).toEqual([
            'Choose one',
            'One',
            'Two',
        ])
        expect(wrapper.findAll('option')[2].attributes('disabled')).toBeDefined()
    })

    it('keeps native select semantics with a branded trigger and decorative chevron', () => {
        const wrapper = mount(BaseSelect, { props: { options } })

        expect(wrapper.element.tagName).toBe('SELECT')
        expect(wrapper.get('button.base-select__button').attributes('type')).toBe('button')
        expect(wrapper.find('selectedcontent').exists()).toBe(true)
        expect(wrapper.get('.base-select__chevron').attributes('aria-hidden')).toBe('true')
    })

    it('renders the selected model value and emits a user selection', async () => {
        const updates: Array<string | number | null> = []
        const wrapper = mount(BaseSelect, {
            props: {
                options,
                modelValue: 'one',
                'onUpdate:modelValue': (value: string | number | null) => updates.push(value),
            },
        })

        expect((wrapper.element as HTMLSelectElement).value).toBe('one')
        await wrapper.setValue('two')
        expect(updates).toEqual(['two'])
    })

    it('forwards disabled and invalid state to the select element', () => {
        const wrapper = mount(BaseSelect, { props: { options, disabled: true, invalid: true } })

        expect(wrapper.attributes('disabled')).toBeDefined()
        expect(wrapper.attributes('aria-invalid')).toBe('true')
    })
})

describe('FormField', () => {
    it('associates the visible label with the slotted control', () => {
        const wrapper = mount(FormField, {
            props: { id: 'email', label: 'Email address' },
            slots: { default: ({ controlProps }) => h('input', controlProps) },
        })

        expect(wrapper.get('label').attributes('for')).toBe('email')
        expect(wrapper.get('input').attributes('id')).toBe('email')
    })

    it('associates helper and error messages and supplies invalid and required control props', () => {
        const wrapper = mount(FormField, {
            props: {
                id: 'email',
                label: 'Email address',
                required: true,
                helperText: 'Used for account notices.',
                errorMessage: 'Enter a valid address.',
            },
            slots: { default: ({ controlProps }) => h('input', controlProps) },
        })
        const input = wrapper.get('input')

        expect(input.attributes('required')).toBeDefined()
        expect(input.attributes('aria-invalid')).toBe('true')
        expect(input.attributes('aria-describedby')).toBe('email-help email-error')
        expect(wrapper.get('#email-help').text()).toContain('Used for account notices.')
        expect(wrapper.get('#email-error').text()).toContain('Enter a valid address.')
        expect(wrapper.findAll('[role="alert"]')).toHaveLength(0)
    })

    it('passes the field error state through the supported BaseInput binding', () => {
        const wrapper = mount(FormField, {
            props: { id: 'query', label: 'Query', errorMessage: 'Required value.' },
            slots: {
                default: ({ controlProps }) => h(BaseInput, controlProps),
            },
        })

        expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
        expect(wrapper.get('input').attributes('aria-describedby')).toBe('query-error')
    })

    it('updates the slotted control invalid state when the field error changes', async () => {
        const wrapper = mount(FormField, {
            props: { id: 'query', label: 'Query' },
            slots: {
                default: ({ controlProps }) => h(BaseInput, controlProps),
            },
        })

        expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
        await wrapper.setProps({ errorMessage: 'Required value.' })
        expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
    })

    it('uses stable description IDs across rerenders', async () => {
        const wrapper = mount(FormField, {
            props: { id: 'name', label: 'Name', helperText: 'A short helper.' },
            slots: { default: ({ controlProps }) => h('input', controlProps) },
        })

        await wrapper.setProps({ helperText: 'Updated helper.' })

        expect(wrapper.get('input').attributes('aria-describedby')).toBe('name-help')
        expect(wrapper.get('#name-help').text()).toBe('Updated helper.')
    })
})

describe('BaseCheckbox', () => {
    it('uses a boolean model and updates it from native checked interaction', async () => {
        const updates: boolean[] = []
        const wrapper = mount(BaseCheckbox, {
            props: {
                label: 'Save preference',
                modelValue: false,
                'onUpdate:modelValue': (value: boolean) => updates.push(value),
            },
        })

        await wrapper.get('input').setValue(true)
        expect(updates).toEqual([true])
    })

    it('associates its label and forwards name and disabled state', () => {
        const wrapper = mount(BaseCheckbox, {
            props: { id: 'terms', label: 'Accept terms', disabled: true },
            attrs: { name: 'terms' },
        })

        expect(wrapper.get('label').element.contains(wrapper.get('input').element)).toBe(true)
        expect(wrapper.get('input').attributes('id')).toBe('terms')
        expect(wrapper.get('input').attributes('name')).toBe('terms')
        expect(wrapper.get('input').attributes('disabled')).toBeDefined()
        expect(wrapper.get('label').text()).toContain('Accept terms')
    })
})

describe('BaseRadio', () => {
    it('uses a shared group name and emits the selected typed value', async () => {
        const updates: Array<string | number | null> = []
        const wrapper = mount(BaseRadio, {
            props: {
                name: 'retrieval-method',
                value: 'bm25',
                label: 'BM25',
                modelValue: 'boolean',
                'onUpdate:modelValue': (value: string | number | null) => updates.push(value),
            },
        })

        await wrapper.get('input').setValue()
        expect(wrapper.get('input').attributes('name')).toBe('retrieval-method')
        expect(updates).toEqual(['bm25'])
    })

    it('associates the radio label and preserves native disabled behavior', () => {
        const wrapper = mount(BaseRadio, {
            props: {
                id: 'option-a',
                name: 'options',
                value: 'a',
                label: 'Option A',
                disabled: true,
            },
        })

        expect(wrapper.get('input').attributes('id')).toBe('option-a')
        expect(wrapper.get('label').element.contains(wrapper.get('input').element)).toBe(true)
        expect(wrapper.get('input').attributes('name')).toBe('options')
        expect(wrapper.get('input').attributes('disabled')).toBeDefined()
        expect(wrapper.get('label').text()).toContain('Option A')
    })
})

describe('development component preview', () => {
    it('is registered only in the development route table', () => {
        expect(routes.some((route) => route.name === 'dev-component-preview')).toBe(true)
    })
})
