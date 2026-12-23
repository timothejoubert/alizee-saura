import { afterEach, describe, expect, it } from 'vitest'
import { cookie } from '@prismicio/client'
import { getCachedPayload } from '~/composables/use-prismic-request'

const nuxtApp = (isHydrating = false) => ({ isHydrating, static: { data: { page: 'published' } }, payload: { data: {} } }) as never

function setPreviewCookie(value: string) {
    document.cookie = `${cookie.preview}=${encodeURIComponent(value)}; path=/`
}

describe('getCachedPayload', () => {
    afterEach(() => {
        document.cookie = `${cookie.preview}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
    })

    it('reads the payload for the first fetch', () => {
        expect(getCachedPayload('page', nuxtApp(), { cause: 'initial' })).toBe('published')
    })

    it('fetches again on a refresh: the Prismic module refreshes to show a draft', () => {
        expect(getCachedPayload('page', nuxtApp(), { cause: 'refresh:hook' })).toBeUndefined()
    })

    it('ignores the published payload during a preview', () => {
        setPreviewCookie('https://example.prismic.io/previews/abc?websitePreviewId=x')

        expect(getCachedPayload('page', nuxtApp(), { cause: 'initial' })).toBeUndefined()
    })

    it('still hydrates from the payload during a preview, to match the prerendered HTML', () => {
        setPreviewCookie('https://example.prismic.io/previews/abc?websitePreviewId=x')

        expect(getCachedPayload('page', nuxtApp(true), { cause: 'initial' })).toBe('published')
    })

    it('reads the payload when the toolbar cookie only holds its tracker', () => {
        setPreviewCookie(JSON.stringify({ _tracker: 'abc' }))

        expect(getCachedPayload('page', nuxtApp(), { cause: 'initial' })).toBe('published')
    })
})
