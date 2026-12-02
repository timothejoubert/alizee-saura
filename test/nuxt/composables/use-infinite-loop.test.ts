import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, shallowRef } from 'vue'
import { LOOP_OFFSET_PROPERTY, useInfiniteLoop } from '~/composables/use-infinite-loop'

const SET_WIDTH = 600
const VIEWPORT = 1500

function stubWidth(element: HTMLElement, property: 'scrollWidth' | 'clientWidth', value: number) {
    Object.defineProperty(element, property, { configurable: true, get: () => value })
}

describe('useInfiniteLoop', () => {
    let root: HTMLElement
    let track: HTMLElement
    let scope: ReturnType<typeof effectScope>

    const offset = () => Number.parseFloat(track.style.getPropertyValue(LOOP_OFFSET_PROPERTY) || '0')

    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
        scope = effectScope()
        root = document.createElement('div')
        track = document.createElement('ul')
        root.append(track)
        document.body.append(root)
        // 3 copies of a 600px set are rendered at first; the viewport is 1500px wide
        stubWidth(track, 'scrollWidth', SET_WIDTH * 3)
        stubWidth(root, 'clientWidth', VIEWPORT)
    })

    afterEach(() => {
        scope.stop()
        root.remove()
        vi.useRealTimers()
    })

    function setup(options: Parameters<typeof useInfiniteLoop>[2] = {}) {
        return scope.run(() => useInfiniteLoop(shallowRef(root), shallowRef(track), options))!
    }

    it('renders enough copies to cover the viewport, within a bound', () => {
        const { copyCount } = setup()
        expect(copyCount.value).toBe(5) // ceil(1500 / 600) + 2
    })

    it('does not run away when the measured width grows with the copies', async () => {
        // Regression: the container grew with the track, so the copy count never settled
        const { copyCount, measure } = setup()
        for (let i = 0; i < 50; i++) {
            stubWidth(root, 'clientWidth', copyCount.value * SET_WIDTH)
            stubWidth(track, 'scrollWidth', copyCount.value * SET_WIDTH)
            measure()
            await nextTick()
        }
        expect(copyCount.value).toBeLessThanOrEqual(20)
    })

    it('scrolls by itself, and wraps within one copy', () => {
        setup({ speed: 30 })
        vi.advanceTimersByTime(1000)
        // One frame (~16ms) of tolerance: the first frame has no delta
        expect(Math.abs(offset() + 30)).toBeLessThan(2)
        vi.advanceTimersByTime(30_000)
        expect(offset()).toBeGreaterThan(-SET_WIDTH)
        expect(offset()).toBeLessThanOrEqual(0)
    })

    it('pauses with pause(), hover and focus, and resumes', async () => {
        const { userPaused, isAutoScrolling } = setup()
        expect(isAutoScrolling.value).toBe(true)

        userPaused.value = true
        expect(isAutoScrolling.value).toBe(false)
        userPaused.value = false

        root.dispatchEvent(new MouseEvent('mouseenter'))
        await nextTick()
        expect(isAutoScrolling.value).toBe(false)
        root.dispatchEvent(new MouseEvent('mouseleave'))
        await nextTick()
        expect(isAutoScrolling.value).toBe(true)
    })

    it('does not run while disabled', () => {
        const { isAutoScrolling } = setup({ enabled: false })
        vi.advanceTimersByTime(1000)
        expect(isAutoScrolling.value).toBe(false)
        expect(offset()).toBe(0)
    })

    it('follows the wheel on the dominant axis and prevents the page scroll', () => {
        const { userPaused } = setup()
        userPaused.value = true
        const horizontal = new WheelEvent('wheel', { deltaX: 40, deltaY: 5, cancelable: true, bubbles: true })
        root.dispatchEvent(horizontal)
        expect(horizontal.defaultPrevented).toBe(true)
        expect(offset()).toBe(-40)
        root.dispatchEvent(new WheelEvent('wheel', { deltaX: 0, deltaY: -100, cancelable: true, bubbles: true }))
        expect(offset()).toBe(-40 + 100 - SET_WIDTH)
    })

    it('leaves the wheel alone while disabled', () => {
        setup({ enabled: false })
        const event = new WheelEvent('wheel', { deltaY: 100, cancelable: true, bubbles: true })
        root.dispatchEvent(event)
        expect(event.defaultPrevented).toBe(false)
    })

    it('brings a focused item out of view back to the center', () => {
        const { userPaused } = setup()
        userPaused.value = true
        const item = document.createElement('a')
        item.href = '#'
        track.append(item)
        root.getBoundingClientRect = () => ({ left: 0, right: 1000, width: 1000 }) as DOMRect
        item.getBoundingClientRect = () => ({ left: 1200, right: 1400, width: 200 }) as DOMRect
        item.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
        // The item center (1300) moves to the view center (500): -800, wrapped within one copy
        expect(offset()).toBe(-200)
    })
})
