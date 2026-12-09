import { describe, expect, it } from 'vitest'

// The card image frame (VProjectThumbnail) and the image in it
function fakeImage(src: string, width = 265, height = 176) {
    return {
        querySelector: () => ({ currentSrc: src }),
        getBoundingClientRect: () => ({ top: 10, left: 20, width, height }),
    } as unknown as HTMLElement
}

describe('useProjectTransition', () => {
    it('hands the clicked card to the project it opens, once', () => {
        const transition = useProjectTransition()
        transition.capture('unanime', fakeImage('https://example.test/a.jpg'))

        expect(transition.isFor('unanime')).toBe(true)
        expect(transition.isFor('other')).toBe(false)
        expect(transition.consume('unanime')?.rect).toEqual({ top: 10, left: 20, width: 265, height: 176 })
        expect(transition.consume('unanime')).toBeNull()
    })

    it('drops the pending card when another project is reached', () => {
        const transition = useProjectTransition()
        transition.capture('unanime', fakeImage('https://example.test/a.jpg'))

        expect(transition.consume('other')).toBeNull()
        expect(transition.pending.value).toBeNull()
    })

    it('captures nothing without an uid, an image source or a size', () => {
        const transition = useProjectTransition()

        transition.capture(undefined, fakeImage('https://example.test/a.jpg'))
        expect(transition.pending.value).toBeNull()
        transition.capture('unanime', fakeImage(''))
        expect(transition.pending.value).toBeNull()
        transition.capture('unanime', fakeImage('https://example.test/a.jpg', 0, 0))
        expect(transition.pending.value).toBeNull()
    })
})
