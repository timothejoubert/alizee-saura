import { describe, expect, it } from 'vitest'
import { getRegionBox, getViewRegion } from '~/utils/prismic/image-region'

const cover = { url: 'https://images.prismic.io/repo/a.jpg?auto=format,compress', dimensions: { width: 3840, height: 2160 } }

describe('getViewRegion', () => {
    it('places the cropped thumbnail in the whole image', () => {
        const thumbnail = { url: '//images.prismic.io/repo/a.jpg?auto=format,compress&rect=300,0,3240,2160&w=795&h=530' }
        expect(getViewRegion(cover, thumbnail)).toEqual({ x: 300 / 3840, y: 0, width: 3240 / 3840, height: 1 })
    })

    it('reads an encoded rect', () => {
        const thumbnail = { url: 'https://images.prismic.io/repo/a.jpg?auto=format%2Ccompress&rect=0%2C64%2C3840%2C1029&w=795&h=530' }
        expect(getViewRegion(cover, thumbnail)).toEqual({ x: 0, y: 64 / 2160, width: 1, height: 1029 / 2160 })
    })

    it('is relative to the crop of the image itself when it has one', () => {
        const cropped = { url: 'https://images.prismic.io/repo/a.jpg?rect=100,100,2000,1000', dimensions: { width: 2000, height: 1000 } }
        const thumbnail = { url: 'https://images.prismic.io/repo/a.jpg?rect=600,100,1500,1000' }
        expect(getViewRegion(cropped, thumbnail)).toEqual({ x: 0.25, y: 0, width: 0.75, height: 1 })
    })

    it('gives nothing for a view without crop or out of the image', () => {
        expect(getViewRegion(cover, { url: 'https://images.prismic.io/repo/a.jpg?w=795' })).toBeUndefined()
        expect(getViewRegion(cover, { url: 'https://images.prismic.io/repo/a.jpg?rect=3000,0,3240,2160' })).toBeUndefined()
        expect(getViewRegion(cover, { url: '' })).toBeUndefined()
    })
})

describe('getRegionBox', () => {
    it('makes the region fill the frame', () => {
        expect(getRegionBox({ x: 0.25, y: 0, width: 0.5, height: 1 })).toEqual({ top: '0%', left: '-50%', width: '200%', height: '100%' })
    })

    it('fills the frame without a region', () => {
        expect(getRegionBox()).toEqual({ top: '0%', left: '0%', width: '100%', height: '100%' })
    })
})
