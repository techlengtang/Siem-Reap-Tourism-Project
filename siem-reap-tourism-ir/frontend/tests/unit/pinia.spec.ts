import { createPinia, defineStore, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

const useIsolatedFoundationStore = defineStore('foundation-test', {
    state: () => ({ count: 0 }),
    actions: {
        increment() {
            this.count += 1
        },
    },
})

describe('Pinia registration pattern', () => {
    beforeEach(() => setActivePinia(createPinia()))

    it('creates and updates a typed store', () => {
        const store = useIsolatedFoundationStore()
        store.increment()
        expect(store.count).toBe(1)
    })

    it('does not carry state from the prior case', () => {
        expect(useIsolatedFoundationStore().count).toBe(0)
    })
})
