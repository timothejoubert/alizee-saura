import { describe, expect, it } from 'vitest'
import { getPrismicEmbed } from '~/utils/prismic/embed'
import { getVideoBoxRatio, parsePrismicVideoMedia } from '~/utils/prismic/media'

const embedField = (embed_url: string, extra: object = {}) => ({
    embed_url,
    type: 'video',
    provider_name: 'x',
    html: '<iframe></iframe>',
    ...extra,
})

describe('getPrismicEmbed', () => {
    it('reads a YouTube embed as a source, without its html', () => {
        const embed = getPrismicEmbed(embedField('https://www.youtube.com/watch?v=dQw4w9WgXcQ', { title: 'Film', width: 200, height: 150 }))

        expect(embed).toMatchObject({ source: { platform: 'youtube', id: 'dQw4w9WgXcQ' }, html: undefined, title: 'Film', width: 200, height: 150 })
    })

    it('reads a Vimeo embed with the oEmbed dimensions', () => {
        const embed = getPrismicEmbed(embedField('https://vimeo.com/123456789', { width: 1920, height: 800 }))

        expect(embed).toMatchObject({ source: { platform: 'vimeo', id: '123456789' }, width: 1920, height: 800 })
    })

    it('keeps the provider html for another provider', () => {
        const embed = getPrismicEmbed(embedField('https://www.dailymotion.com/video/x8abcde'))

        expect(embed?.source).toBeUndefined()
        expect(embed?.html).toBe('<iframe></iframe>')
    })

    it('is undefined for an empty field or one that is not an embed', () => {
        expect(getPrismicEmbed(undefined)).toBeUndefined()
        expect(getPrismicEmbed({})).toBeUndefined()
        expect(getPrismicEmbed('https://vimeo.com/123456789')).toBeUndefined()
    })
})

describe('getVideoBoxRatio', () => {
    const ratioOf = (field: object) => getVideoBoxRatio(parsePrismicVideoMedia(field), {})

    it('uses the oEmbed width and height of a Vimeo video', () => {
        expect(ratioOf(embedField('https://vimeo.com/123456789', { width: 1920, height: 800 }))).toBe('1920 / 800')
    })

    it('ignores the oEmbed dimensions of YouTube, which are its thumbnail\'s', () => {
        expect(ratioOf(embedField('https://www.youtube.com/watch?v=dQw4w9WgXcQ', { width: 200, height: 150 }))).toBeUndefined()
    })

    it('is vertical for a YouTube Short', () => {
        expect(ratioOf(embedField('https://www.youtube.com/shorts/dQw4w9WgXcQ'))).toBe('9 / 16')
    })
})
