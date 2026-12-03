import { describe, expect, it } from 'vitest'
import { getPrismicMetaSource } from '#shared/prismic-meta'

const image = (url: string) => ({ url, alt: null, copyright: null, dimensions: { width: 100, height: 50 }, id: url, edit: { x: 0, y: 0, zoom: 1, background: 'transparent' } }) as never
const emptyImage = { url: null, alt: null, copyright: null, dimensions: { width: null, height: null }, id: null, edit: { x: 0, y: 0, zoom: 1, background: 'transparent' } } as never

describe('getPrismicMetaSource', () => {
    describe('a page without rules of its own', () => {
        it('reads the SEO fields', () => {
            const source = getPrismicMetaSource({
                type: 'about_page',
                data: { meta_title: 'About', meta_description: 'Bio', meta_image: image('seo.jpg') },
            })

            expect(source).toMatchObject({ title: 'About', description: 'Bio', ogType: 'website' })
            expect(source.image).toMatchObject({ url: 'seo.jpg' })
        })

        it('falls back to the bio text for the description', () => {
            const bio = [{ type: 'paragraph', text: 'Art director based in Lyon.', spans: [] }]

            expect(getPrismicMetaSource({ type: 'about_page', data: { bio } }).description).toBe('Art director based in Lyon.')
            expect(getPrismicMetaSource({ type: 'about_page', data: { meta_description: 'SEO', bio } }).description).toBe('SEO')
        })

        it('has no title, description or image when nothing is set', () => {
            expect(getPrismicMetaSource({ type: 'home_page', data: {} })).toEqual({
                title: undefined,
                description: undefined,
                image: undefined,
                ogType: 'website',
            })
        })
    })

    describe('a project', () => {
        const project = (data: object, uid = 'boegli') => ({ type: 'project_page', uid, tags: [], data })

        it('is an article', () => {
            expect(getPrismicMetaSource(project({})).ogType).toBe('article')
        })

        it('prefers meta_title, then the title, then the uid', () => {
            expect(getPrismicMetaSource(project({ meta_title: 'SEO', title: 'Title' })).title).toBe('SEO')
            expect(getPrismicMetaSource(project({ title: 'Title' })).title).toBe('Title')
            expect(getPrismicMetaSource(project({ title: '' })).title).toBe('boegli')
        })

        it('shares the SEO image, else the cover', () => {
            expect(getPrismicMetaSource(project({ meta_image: image('seo.jpg'), cover: image('cover.jpg') })).image).toMatchObject({ url: 'seo.jpg' })
            expect(getPrismicMetaSource(project({ meta_image: emptyImage, cover: image('cover.jpg') })).image).toMatchObject({ url: 'cover.jpg' })
            expect(getPrismicMetaSource(project({})).image).toBeUndefined()
        })
    })
})
