import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { VProjectGallery } from '#components'

const emptyImage = { url: null, alt: null, copyright: null, dimensions: { width: null, height: null }, id: null, edit: { x: 0, y: 0, zoom: 1, background: 'transparent' } }
const emptyEmbed = {}
const image = { ...emptyImage, id: 'poster', url: 'https://images.prismic.io/repo/poster.jpg?auto=compress,format', dimensions: { width: 1000, height: 1000 } }
const vimeo = { embed_url: 'https://vimeo.com/123456789', type: 'video', provider_name: 'Vimeo', html: '<iframe></iframe>', width: 1920, height: 800, title: 'Film' }

describe('VProjectGallery', () => {
    it('renders one row per filled gallery item and skips the empty ones', async () => {
        const wrapper = await mountSuspended(VProjectGallery, {
            props: {
                items: [
                    { image: emptyImage, video: emptyEmbed },
                    { image: emptyImage, video: vimeo },
                ] as never,
            },
        })

        expect(wrapper.findAll('li')).toHaveLength(1)
    })

    it('renders a video behind a play button, with the embed title in its name and no provider iframe', async () => {
        const wrapper = await mountSuspended(VProjectGallery, {
            props: { items: [{ image: emptyImage, video: vimeo }] as never },
        })

        expect(wrapper.find('button').attributes('aria-label') || wrapper.find('button').text()).toContain('Film')
        expect(wrapper.find('iframe').exists()).toBe(false)
    })

    it('shows the image as the thumbnail of the video, in a box at the video ratio', async () => {
        const wrapper = await mountSuspended(VProjectGallery, {
            props: { items: [{ image, video: vimeo }] as never },
        })

        expect(wrapper.findAll('li')).toHaveLength(1)
        expect(wrapper.find('button').exists()).toBe(true)
        expect(wrapper.find('img').attributes('src')).toContain('poster.jpg')
        expect(wrapper.find('li > div').attributes('style')).toContain('1920 / 800')
    })
    it('plays a video with autoplay as a background loop, with a pause toggle instead of the play button', async () => {
        const wrapper = await mountSuspended(VProjectGallery, {
            props: { items: [{ image, video: vimeo, autoplay: true }, { image, video: vimeo, autoplay: false }] as never },
        })

        const [background, facade] = wrapper.findAllComponents({ name: 'VPrismicVideo' })
        expect(background?.props('background')).toBe(true)
        expect(background?.find('button').text()).not.toContain('Film')
        expect(background?.find('img').attributes('src')).toContain('poster.jpg')
        expect(facade?.props('background')).toBe(false)
        expect(facade?.find('button').text()).toContain('Film')
    })
})
