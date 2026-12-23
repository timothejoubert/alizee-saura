import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick } from 'vue'
import { VPrismicVideo } from '#components'

const file = { link_type: 'Media', kind: 'file', id: 'video', url: 'https://repo.cdn.prismic.io/repo/loop.mp4', name: 'loop.mp4', size: '1000' }

let scrollTo: (isIntersecting: boolean) => Promise<void>

describe('VPrismicVideo background', () => {
    beforeEach(() => {
        const callbacks: IntersectionObserverCallback[] = []
        vi.stubGlobal('IntersectionObserver', class {
            constructor(callback: IntersectionObserverCallback) {
                callbacks.push(callback)
            }

            observe() {}
            unobserve() {}
            disconnect() {}
        })
        scrollTo = async (isIntersecting) => {
            callbacks.forEach(callback => callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver))
            await nextTick()
        }
        vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async function (this: HTMLMediaElement) {
            this.dispatchEvent(new Event('play'))
        })
        vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
            this.dispatchEvent(new Event('pause'))
        })
    })

    afterEach(() => {
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
    })

    async function mountBackground() {
        return mountSuspended(VPrismicVideo, { props: { field: file as never, background: true } })
    }

    it('plays only while visible in the viewport', async () => {
        await mountBackground()
        const { play, pause } = HTMLMediaElement.prototype
        expect(play).not.toHaveBeenCalled()

        await scrollTo(true)
        expect(play).toHaveBeenCalledTimes(1)

        await scrollTo(false)
        expect(pause).toHaveBeenCalledTimes(1)

        await scrollTo(true)
        expect(play).toHaveBeenCalledTimes(2)
    })

    it('stays paused on scroll once the visitor paused it, until they play it again', async () => {
        const wrapper = await mountBackground()
        const { play } = HTMLMediaElement.prototype
        await scrollTo(true)
        await wrapper.find('button').trigger('click')
        await scrollTo(false)
        await scrollTo(true)
        expect(play).toHaveBeenCalledTimes(1)

        await wrapper.find('button').trigger('click')
        expect(play).toHaveBeenCalledTimes(2)
    })
})
