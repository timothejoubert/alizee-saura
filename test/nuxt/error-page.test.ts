import { describe, expect, it } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import ErrorPage from '~/error.vue'

mockNuxtImport('usePrismicFetchDocument', () => async () => ({ data: ref(null) }))

function mountError(statusCode: number) {
    return mountSuspended(ErrorPage, { props: { error: createError({ statusCode, message: 'x' }) } })
}

describe('error page', () => {
    it('shows the 404 with one h1 and a link back to the home', async () => {
        const wrapper = await mountError(404)

        expect(wrapper.findAll('h1')).toHaveLength(1)
        expect(wrapper.get('h1').text()).toBe('Page not found')
        expect(wrapper.text()).toContain('Error 404')
        expect(wrapper.get('main a[href="/"]').text()).toBe('Back to home')
    })

    it('offers a reload instead of the home link on a server error', async () => {
        const wrapper = await mountError(500)

        expect(wrapper.find('main a').exists()).toBe(false)
        expect(wrapper.get('main button').text()).toBe('Reload the page')
    })
})
