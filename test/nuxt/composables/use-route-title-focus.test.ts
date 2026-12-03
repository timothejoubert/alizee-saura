import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent } from 'vue'

const Harness = defineComponent({
    setup() {
        useRouteTitleFocus()
        return () => h('main', { id: 'main-content' }, h('h1', 'Title'))
    },
})

afterEach(() => {
    document.body.innerHTML = ''
})

describe('useRouteTitleFocus', () => {
    it('focuses the page title after a navigation to another page', async () => {
        await mountSuspended(Harness, { attachTo: document.body })
        const router = useRouter()
        router.addRoute({ path: '/test-page', component: { render: () => null } })
        await router.push('/test-page')
        await useNuxtApp().callHook('page:finish')
        await flushPromises()

        expect(document.activeElement?.tagName).toBe('H1')
    })

    it('leaves focus alone when only the hash changes', async () => {
        await mountSuspended(Harness, { attachTo: document.body })
        const router = useRouter()
        router.addRoute({ path: '/test-page', component: { render: () => null } })
        await router.push('/test-page')
        await useNuxtApp().callHook('page:finish')
        ;(document.activeElement as HTMLElement | null)?.blur()
        await router.push('/test-page#top')
        await useNuxtApp().callHook('page:finish')
        await flushPromises()

        expect(document.activeElement?.tagName).not.toBe('H1')
    })
})
