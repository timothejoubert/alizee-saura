import { describe, expect, it } from 'vitest'
import { getProjectView } from '#shared/project'

function image(url: string, thumbnail?: string) {
    return {
        url,
        alt: null,
        copyright: null,
        dimensions: { width: 2000, height: 1000 },
        id: url,
        edit: { x: 0, y: 0, zoom: 1, background: 'transparent' },
        ...(thumbnail ? { thumbnail: image(thumbnail) } : {}),
    }
}

const emptyImage = { dimensions: { width: null, height: null }, alt: null, copyright: null, id: null, url: null, edit: { x: 0, y: 0, zoom: 1, background: 'transparent' } }

describe('getProjectView', () => {
    it('falls back to the uid when the title is empty', () => {
        expect(getProjectView({ uid: 'boegli', tags: [], data: { title: '' } }).title).toBe('boegli')
        expect(getProjectView({ uid: 'boegli', tags: [], data: { title: 'Bœgli' } }).title).toBe('Bœgli')
        expect(getProjectView({ uid: null, tags: [] }).title).toBe('')
    })

    it('keeps the tags', () => {
        expect(getProjectView({ uid: 'a', tags: ['AO', 'Brand'] }).tags).toEqual(['AO', 'Brand'])
    })

    it('exposes the cover and its thumbnail when filled', () => {
        const cover = image('https://img/cover.jpg', 'https://img/thumb.jpg')
        const view = getProjectView({ uid: 'a', tags: [], data: { cover: cover as never } })
        expect(view.cover?.url).toBe('https://img/cover.jpg')
        expect(view.thumbnail?.url).toBe('https://img/thumb.jpg')
    })

    it('has no cover and no thumbnail when the cover is empty', () => {
        const view = getProjectView({ uid: 'a', tags: [], data: { cover: { ...emptyImage, thumbnail: emptyImage } as never } })
        expect(view.cover).toBeUndefined()
        expect(view.thumbnail).toBeUndefined()
    })

    describe('shareImage', () => {
        it('prefers the SEO image', () => {
            const view = getProjectView({
                uid: 'a',
                tags: [],
                data: { meta_image: image('https://img/seo.jpg') as never, cover: image('https://img/cover.jpg') as never },
            })
            expect(view.shareImage).toMatchObject({ url: 'https://img/seo.jpg' })
        })

        it('falls back to the full cover, not the thumbnail', () => {
            const view = getProjectView({
                uid: 'a',
                tags: [],
                data: { meta_image: emptyImage as never, cover: image('https://img/cover.jpg', 'https://img/thumb.jpg') as never },
            })
            expect(view.shareImage).toMatchObject({ url: 'https://img/cover.jpg' })
        })

        it('is undefined without any image, so the site default applies', () => {
            expect(getProjectView({ uid: 'a', tags: [] }).shareImage).toBeUndefined()
        })
    })
})
