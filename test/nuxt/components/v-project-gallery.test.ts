import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { VProjectGallery } from '#components'

const emptyImage = { url: null, alt: null, copyright: null, dimensions: { width: null, height: null }, id: null, edit: { x: 0, y: 0, zoom: 1, background: 'transparent' } }
const emptyEmbed = {}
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
})
