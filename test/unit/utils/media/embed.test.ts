import { describe, expect, it } from 'vitest'
import { getEmbedPlayerSource, parseEmbedUrl } from '~/utils/media/embed'

describe('parseEmbedUrl', () => {
    it.each([
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'https://www.youtube.com/watch?feature=share&v=dQw4w9WgXcQ',
        'https://youtu.be/dQw4w9WgXcQ',
        'https://www.youtube.com/embed/dQw4w9WgXcQ',
        'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    ])('reads the id of the YouTube URL %s', (url) => {
        expect(parseEmbedUrl(url)).toEqual({ platform: 'youtube', id: 'dQw4w9WgXcQ', vertical: undefined })
    })

    it('flags a YouTube Short as vertical', () => {
        expect(parseEmbedUrl('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toEqual({
            platform: 'youtube',
            id: 'dQw4w9WgXcQ',
            vertical: true,
        })
    })

    it.each([
        'https://vimeo.com/123456789',
        'https://player.vimeo.com/video/123456789',
        'https://vimeo.com/channels/staffpicks/123456789',
    ])('reads the id of the Vimeo URL %s', (url) => {
        expect(parseEmbedUrl(url)).toEqual({ platform: 'vimeo', id: '123456789', hash: undefined })
    })

    it('keeps the privacy hash of an unlisted Vimeo video, in the path or in the h parameter', () => {
        expect(parseEmbedUrl('https://vimeo.com/123456789/abcdef0123')?.hash).toBe('abcdef0123')
        expect(parseEmbedUrl('https://player.vimeo.com/video/123456789?h=abcdef0123')?.hash).toBe('abcdef0123')
    })

    it('does not support another provider', () => {
        expect(parseEmbedUrl('https://www.dailymotion.com/video/x8abcde')).toBeUndefined()
        expect(parseEmbedUrl('https://example.com/watch?v=dQw4w9WgXcQ')).toBeUndefined()
    })
})

describe('getEmbedPlayerSource', () => {
    it('plays YouTube from the no-cookie domain', () => {
        const { src } = getEmbedPlayerSource({ platform: 'youtube', id: 'dQw4w9WgXcQ' })

        expect(src).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
        expect(src).not.toContain('www.youtube.com')
    })

    it('asks Vimeo not to track', () => {
        const source = getEmbedPlayerSource({ platform: 'vimeo', id: '123456789' })

        expect(source.src).toBe('https://vimeo.com/123456789')
        expect(source.engine).toEqual({ vimeo: { dnt: true } })
    })

    it('keeps the hash of an unlisted Vimeo video', () => {
        expect(getEmbedPlayerSource({ platform: 'vimeo', id: '123456789', hash: 'abcdef0123' }).src)
            .toBe('https://vimeo.com/123456789/abcdef0123')
    })
})
