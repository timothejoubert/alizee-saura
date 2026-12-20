import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { VPrismicImage } from '#components'

const field = {
    id: 'image',
    url: 'https://images.prismic.io/alizee-saura/cover.jpg?auto=format,compress',
    alt: 'Cover',
    copyright: null,
    dimensions: { width: 1200, height: 800 },
    edit: { x: 0, y: 0, zoom: 1, background: '' },
}

describe('VPrismicImage blur-up', () => {
    // happy-dom never loads images and reports them complete at once
    beforeEach(() => {
        vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false)
    })

    it('blurs a tiny copy of the image until it loads', async () => {
        const wrapper = await mountSuspended(VPrismicImage, { props: { field } })
        const img = wrapper.find('img')

        expect(img.attributes('data-blur-up')).toBe('')
        expect(img.attributes('style')).toMatch(/background-image: url\(".*w=24.*h=16/)

        await img.trigger('load')

        expect(img.attributes('data-blur-up')).toBeUndefined()
        expect(img.attributes('style') ?? '').not.toContain('background-image')
    })

    it('ends the blur when the image fails to load', async () => {
        const wrapper = await mountSuspended(VPrismicImage, { props: { field } })
        const img = wrapper.find('img')

        await img.trigger('error')

        expect(img.attributes('data-blur-up')).toBeUndefined()
    })

    it('ends the blur at mount when the image already loaded', async () => {
        vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
        const wrapper = await mountSuspended(VPrismicImage, { props: { field } })

        expect(wrapper.find('img').attributes('data-blur-up')).toBeUndefined()
    })

    it('shows the image sharp at once without blur-up', async () => {
        const wrapper = await mountSuspended(VPrismicImage, { props: { field, blurUp: false } })

        expect(wrapper.find('img').attributes('data-blur-up')).toBeUndefined()
    })
})
