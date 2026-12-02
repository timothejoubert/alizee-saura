import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { VPrismicPreviewResolver } from '#components'

const resolvePreview = vi.hoisted(() => vi.fn())

mockNuxtImport('usePrismicPreview', () => resolvePreview)

function clearPreviewCookie() {
    document.cookie = 'io.prismic.preview=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'
}

describe('VPrismicPreviewResolver', () => {
    afterEach(() => {
        clearPreviewCookie()
        resolvePreview.mockReset()
        window.history.replaceState(null, '', '/')
    })

    it('sets the preview cookie from the token when Prismic sends no session', async () => {
        window.history.replaceState(null, '', '/preview?token=https%3A%2F%2Fexample.prismic.io%2Fpreviews%2Fabc&documentId=doc')

        await mountSuspended(VPrismicPreviewResolver)

        expect(document.cookie).toContain('io.prismic.preview=')
        expect(decodeURIComponent(document.cookie)).toContain('https://example.prismic.io/previews/abc')
        expect(resolvePreview).toHaveBeenCalledOnce()
    })

    it('leaves the cookies to the module when Prismic sends a session', async () => {
        window.history.replaceState(null, '', '/preview?token=abc&documentId=doc&session=s1')

        await mountSuspended(VPrismicPreviewResolver)

        expect(document.cookie).not.toContain('io.prismic.preview=')
        expect(resolvePreview).toHaveBeenCalledOnce()
    })
})
