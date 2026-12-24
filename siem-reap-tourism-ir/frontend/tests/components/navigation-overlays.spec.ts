import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import BaseBottomSheet from '@/components/common/BaseBottomSheet.vue'
import BaseBreadcrumb from '@/components/common/BaseBreadcrumb.vue'
import BaseDialog from '@/components/common/BaseDialog.vue'
import BasePagination from '@/components/common/BasePagination.vue'
import BaseTabs from '@/components/common/BaseTabs.vue'
import BaseToast from '@/components/common/BaseToast.vue'
import BaseTooltip from '@/components/common/BaseTooltip.vue'
import ToastViewport from '@/components/common/ToastViewport.vue'
import { useToast } from '@/composables/toastService'

afterEach(() => {
    vi.useRealTimers()
    document.body.style.overflow = ''
})

describe('BaseTabs', () => {
    const items = [
        { id: 'one', label: 'One' },
        { id: 'disabled', label: 'Unavailable', disabled: true },
        { id: 'two', label: 'Two' },
    ]

    it('associates the active panel and uses a single roving tab stop', () => {
        const wrapper = mount(BaseTabs, { props: { items, modelValue: 'one', label: 'Sections' } })

        expect(wrapper.get('[role="tablist"]').attributes('aria-label')).toBe('Sections')
        expect(wrapper.findAll('[role="tab"]').map((tab) => tab.attributes('tabindex'))).toEqual([
            '0',
            '-1',
            '-1',
        ])
        const selectedTab = wrapper.get('[aria-selected="true"]')
        expect(
            wrapper
                .findAll('[role="tabpanel"]')
                .some(
                    (panel) => panel.attributes('id') === selectedTab.attributes('aria-controls'),
                ),
        ).toBe(true)
        expect(wrapper.get('[role="tabpanel"]:not([hidden])').attributes('aria-labelledby')).toBe(
            selectedTab.attributes('id'),
        )
    })

    it('selects enabled tabs by click and skips disabled tabs with arrow keys', async () => {
        const wrapper = mount(BaseTabs, { props: { items, modelValue: 'one', label: 'Sections' } })

        await wrapper.get('[role="tab"]').trigger('keydown', { key: 'ArrowRight' })
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['two'])
        await wrapper.findAll('[role="tab"]')[2].trigger('click')
        expect(wrapper.emitted('update:modelValue')).toHaveLength(2)
    })

    it('supports Home and End navigation', async () => {
        const wrapper = mount(BaseTabs, { props: { items, modelValue: 'one', label: 'Sections' } })

        await wrapper.get('[role="tab"]').trigger('keydown', { key: 'End' })
        await wrapper.get('[role="tab"]').trigger('keydown', { key: 'Home' })
        expect(wrapper.emitted('update:modelValue')?.map(([value]) => value)).toEqual([
            'two',
            'one',
        ])
    })
})

describe('BaseBreadcrumb', () => {
    it('renders supplied route links and marks the current page without making it a link', async () => {
        const router = createRouter({
            history: createMemoryHistory(),
            routes: [
                { path: '/', component: { template: '<div />' } },
                { path: '/docs', name: 'documents', component: { template: '<div />' } },
            ],
        })
        const wrapper = mount(BaseBreadcrumb, {
            props: {
                items: [
                    { label: 'Home', to: '/' },
                    { label: 'Documents', to: { name: 'documents' } },
                    { label: 'Current page' },
                ],
            },
            global: { plugins: [router] },
        })

        expect(wrapper.get('nav').attributes('aria-label')).toBe('Breadcrumb')
        expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual(['/', '/docs'])
        expect(wrapper.get('[aria-current="page"]').text()).toBe('Current page')
        expect(wrapper.findAll('[aria-hidden="true"]')).toHaveLength(2)
    })
})

describe('BasePagination', () => {
    it('handles empty pages without rendering controls', () => {
        expect(
            mount(BasePagination, { props: { currentPage: 1, totalPages: 0 } })
                .find('nav')
                .exists(),
        ).toBe(false)
    })

    it('disables previous and next controls at the range boundaries', () => {
        const first = mount(BasePagination, { props: { currentPage: 1, totalPages: 4 } })
        const last = mount(BasePagination, { props: { currentPage: 4, totalPages: 4 } })

        expect(first.get('[aria-label="Go to previous page"]').attributes('disabled')).toBeDefined()
        expect(last.get('[aria-label="Go to next page"]').attributes('disabled')).toBeDefined()
    })

    it('emits only valid adjacent and numbered page changes', async () => {
        const wrapper = mount(BasePagination, { props: { currentPage: 2, totalPages: 4 } })

        await wrapper.get('[aria-label="Go to previous page"]').trigger('click')
        await wrapper.get('[aria-label="Go to page 4"]').trigger('click')
        expect(wrapper.emitted('page-change')?.map(([page]) => page)).toEqual([1, 4])
        expect(wrapper.get('[aria-current="page"]').text()).toBe('2')
    })

    it('caps page controls for large ranges and avoids changes while disabled', async () => {
        const wrapper = mount(BasePagination, {
            props: { currentPage: 50, totalPages: 1000, disabled: true },
        })

        expect(wrapper.findAll('.base-pagination__page')).toHaveLength(5)
        await wrapper.get('[aria-label="Go to page 50"]').trigger('click')
        expect(wrapper.emitted('page-change')).toBeUndefined()
    })
})

describe('BaseDialog', () => {
    it('connects title and description and opens with modal attributes', async () => {
        const wrapper = mount(BaseDialog, {
            props: { open: false, title: 'Dialog title', description: 'Dialog details' },
            attachTo: document.body,
        })

        await wrapper.setProps({ open: true })
        await wrapper.vm.$nextTick()
        const dialog = document.querySelector('dialog')!

        expect(dialog.hasAttribute('open')).toBe(true)
        expect(dialog.getAttribute('aria-labelledby')).toBe(document.querySelector('dialog h2')?.id)
        expect(dialog.getAttribute('aria-describedby')).toBe(document.querySelector('dialog p')?.id)
        wrapper.unmount()
    })

    it('requests controlled close on Escape and restores focus after close', async () => {
        const trigger = document.createElement('button')
        document.body.append(trigger)
        trigger.focus()
        const wrapper = mount(BaseDialog, {
            props: { open: false, title: 'Dismissible dialog' },
            attachTo: document.body,
        })

        await wrapper.setProps({ open: true })
        await wrapper.vm.$nextTick()
        await mountDialogCancel()
        expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
        await wrapper.setProps({ open: false })
        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
        trigger.remove()
    })

    it('releases the shared scroll lock on unmount', async () => {
        const wrapper = mount(BaseDialog, {
            props: { open: true, title: 'Unmount test' },
            attachTo: document.body,
        })

        await wrapper.vm.$nextTick()
        expect(document.body.style.overflow).toBe('hidden')
        wrapper.unmount()
        expect(document.body.style.overflow).toBe('')
    })
})

describe('BaseBottomSheet', () => {
    it('reuses dialog semantics and forwards controlled close behavior', async () => {
        const wrapper = mount(BaseBottomSheet, {
            props: { open: false, title: 'Draft selection' },
            attachTo: document.body,
        })

        await wrapper.setProps({ open: true })
        await wrapper.vm.$nextTick()
        expect(
            document.querySelector('dialog')?.classList.contains('base-dialog--bottom-sheet'),
        ).toBe(true)
        await mountDialogCancel()
        expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
        wrapper.unmount()
    })

    it('does not apply a temporary draft when dismissed', async () => {
        const wrapper = mount(
            {
                components: { BaseBottomSheet },
                data: () => ({ open: true, applied: 'All types', draft: 'Documents' }),
                template:
                    '<BaseBottomSheet :open="open" title="Draft" @update:open="open = $event" @closed="draft = applied"><span>{{ draft }}</span><template #footer><button @click="open = false">Cancel</button></template></BaseBottomSheet>',
            },
            { attachTo: document.body },
        )

        await (document.querySelector('dialog button') as HTMLButtonElement).click()
        await wrapper.vm.$nextTick()
        expect(document.body.textContent).toContain('All types')
        wrapper.unmount()
    })
})

describe('BaseTooltip', () => {
    it('associates supplementary text and responds to focus, hover, and Escape', async () => {
        const wrapper = mount(BaseTooltip, {
            props: { content: 'Helpful detail' },
            slots: { trigger: ({ triggerAttrs }) => h('button', triggerAttrs, 'Help') },
        })
        const trigger = wrapper.get('button')
        const tooltip = wrapper.get('[role="tooltip"]')

        expect(trigger.attributes('aria-describedby')).toBe(tooltip.attributes('id'))
        await trigger.trigger('focusin')
        expect(tooltip.attributes('aria-hidden')).toBe('false')
        await trigger.trigger('keydown.esc')
        expect(tooltip.attributes('aria-hidden')).toBe('true')
        await wrapper.trigger('pointerenter')
        expect(tooltip.attributes('aria-hidden')).toBe('true')
        await wrapper.trigger('pointerleave')
        await trigger.trigger('focusout')
        await wrapper.trigger('pointerenter')
        expect(tooltip.attributes('aria-hidden')).toBe('false')
    })
})

async function mountDialogCancel() {
    const dialog = document.querySelector('dialog')!
    dialog.dispatchEvent(new Event('cancel', { bubbles: true, cancelable: true }))
}

describe('BaseToast and toast queue', () => {
    it('announces status semantically and dismisses manually', async () => {
        const wrapper = mount(BaseToast, { props: { status: 'warning', message: 'Review this' } })

        expect(wrapper.attributes('role')).toBe('status')
        expect(wrapper.attributes('aria-live')).toBe('polite')
        expect(wrapper.get('.sr-only').text()).toBe('Warning:')
        await wrapper.get('button').trigger('click')
        expect(wrapper.emitted('dismiss')).toHaveLength(1)
    })

    it('auto-dismisses success after four seconds and leaves critical errors persistent', async () => {
        vi.useFakeTimers()
        const success = mount(BaseToast, { props: { status: 'success', message: 'Saved' } })
        const error = mount(BaseToast, { props: { status: 'error', message: 'Failed critically' } })

        await vi.advanceTimersByTimeAsync(4000)
        expect(success.emitted('dismiss')).toHaveLength(1)
        expect(error.emitted('dismiss')).toBeUndefined()
        expect(error.attributes('role')).toBe('alert')
        success.unmount()
        error.unmount()
    })

    it('pauses success timeout while hovered and resumes remaining duration', async () => {
        vi.useFakeTimers()
        const wrapper = mount(BaseToast, { props: { status: 'success', message: 'Saved' } })

        await vi.advanceTimersByTimeAsync(1500)
        await wrapper.trigger('mouseenter')
        await vi.advanceTimersByTimeAsync(5000)
        expect(wrapper.emitted('dismiss')).toBeUndefined()
        await wrapper.trigger('mouseleave')
        await vi.advanceTimersByTimeAsync(2500)
        expect(wrapper.emitted('dismiss')).toHaveLength(1)
        wrapper.unmount()
    })

    it('shows at most three notifications and keeps later items queued FIFO', async () => {
        const { messages, showToast, dismissToast } = useToast()
        messages.value.slice().forEach((toast) => dismissToast(toast.id))
        const ids = [1, 2, 3, 4].map((index) =>
            showToast({ status: 'information', message: `Message ${index}` }),
        )
        const wrapper = mount(ToastViewport)

        expect(wrapper.findAll('.base-toast')).toHaveLength(3)
        expect(wrapper.text()).not.toContain('Message 4')
        dismissToast(ids[0])
        await wrapper.vm.$nextTick()
        expect(wrapper.text()).toContain('Message 4')
        ids.slice(1).forEach(dismissToast)
        wrapper.unmount()
    })
})
