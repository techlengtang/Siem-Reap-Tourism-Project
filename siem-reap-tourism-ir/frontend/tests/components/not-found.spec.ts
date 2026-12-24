import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import NotFoundView from '@/views/NotFoundView.vue'

const emptyView = { template: '<div />' }

describe('NotFoundView', () => {
    it('provides the requested recovery content and named Home and Explore links', async () => {
        const router = createRouter({
            history: createMemoryHistory(),
            routes: [
                { path: '/', name: 'home', component: emptyView },
                { path: '/explore', name: 'explore', component: emptyView },
                {
                    path: '/:pathMatch(.*)*',
                    name: 'not-found',
                    component: NotFoundView,
                },
            ],
        })
        await router.push('/not-a-real-page')
        await router.isReady()

        const wrapper = mount(NotFoundView, { global: { plugins: [router] } })
        const links = wrapper.findAll('a')

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.text()).toContain('A little off the beaten path')
        expect(wrapper.get('h1').text()).toBe("Looks like you've taken a little detour.")
        expect(wrapper.text()).toContain(
            "The page you're looking for may have moved or no longer exists.",
        )
        expect(links.map((link) => link.attributes('href'))).toEqual(['/', '/explore'])

        await wrapper.get('a[href="/explore"]').trigger('click')
        await flushPromises()
        expect(router.currentRoute.value.name).toBe('explore')

        wrapper.unmount()
    })
})
