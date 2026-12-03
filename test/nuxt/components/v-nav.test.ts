import { describe, expect, it } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { VNav } from '#components'

mockNuxtImport('usePrismicFetchDocument', () => async () => ({ data: ref(null) }))

async function mountNavAt(path: string) {
    return mountSuspended(VNav, { route: path })
}

describe('VNav', () => {
    it('shows the site name as a link to the home with an accessible name', async () => {
        const wrapper = await mountNavAt('/about')
        const logo = wrapper.find('a[href="/"]')

        expect(logo.text()).toBe('Alizée Saura')
        expect(logo.attributes('aria-label')).toBe('Alizée Saura, home')
        expect(logo.attributes('aria-current')).toBeUndefined()
    })

    it('marks About as the current page on the About page', async () => {
        const wrapper = await mountNavAt('/about')

        expect(wrapper.find('a[href="/about"]').attributes('aria-current')).toBe('page')
    })

    it('does not mark About as current elsewhere', async () => {
        const wrapper = await mountNavAt('/')

        expect(wrapper.find('a[href="/about"]').attributes('aria-current')).toBeUndefined()
    })
})
