import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { useDragMomentum } from '~/composables/use-drag-momentum'

function pointer(type: string, x: number, init: PointerEventInit = {}) {
    return new PointerEvent(type, { pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, bubbles: true, cancelable: true, ...init })
}

describe('useDragMomentum', () => {
    let element: HTMLElement
    let moved: number
    let scope: ReturnType<typeof effectScope>

    beforeEach(() => {
        scope = effectScope()
        vi.useFakeTimers({ toFake: ['setTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
        element = document.createElement('div')
        element.setPointerCapture = vi.fn()
        document.body.append(element)
        moved = 0
    })

    afterEach(() => {
        scope.stop()
        element.remove()
        vi.useRealTimers()
    })

    function setup(options: Partial<Parameters<typeof useDragMomentum>[1]> = {}) {
        return scope.run(() => useDragMomentum(element, { onMove: (delta) => {
            moved += delta
        }, ...options }))!
    }

    function drag(speedPxPerMove: number, moves = 10) {
        element.dispatchEvent(pointer('pointerdown', 600))
        for (let i = 1; i <= moves; i++) {
            vi.advanceTimersByTime(10)
            element.dispatchEvent(pointer('pointermove', 600 + i * speedPxPerMove))
        }
    }

    it('reports the distance dragged once past the threshold', () => {
        const { isDragging } = setup()
        element.dispatchEvent(pointer('pointerdown', 600))
        element.dispatchEvent(pointer('pointermove', 602))
        expect(isDragging.value).toBe(false)
        expect(moved).toBe(0)
        element.dispatchEvent(pointer('pointermove', 580))
        expect(isDragging.value).toBe(true)
        expect(moved).toBe(-20)
    })

    it('ignores touch and other buttons', () => {
        const { isDragging } = setup()
        element.dispatchEvent(pointer('pointerdown', 600, { pointerType: 'touch' }))
        element.dispatchEvent(pointer('pointermove', 500, { pointerType: 'touch' }))
        element.dispatchEvent(pointer('pointerdown', 600, { button: 2 }))
        element.dispatchEvent(pointer('pointermove', 500))
        expect(isDragging.value).toBe(false)
        expect(moved).toBe(0)
    })

    it('ignores presses while disabled', () => {
        const { isDragging } = setup({ enabled: false })
        drag(-20)
        expect(isDragging.value).toBe(false)
    })

    it('cancels the click that follows a drag, not a plain click', async () => {
        setup()
        const onClick = vi.fn()
        element.addEventListener('click', onClick)
        drag(-20)
        element.dispatchEvent(pointer('pointerup', 400))
        element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
        expect(onClick).not.toHaveBeenCalled()

        vi.advanceTimersByTime(10)
        element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
        expect(onClick).toHaveBeenCalledOnce()
    })

    it('glides after a fast release, then stops', () => {
        setup()
        drag(-20)
        const dragged = moved
        element.dispatchEvent(pointer('pointerup', 400))
        vi.advanceTimersByTime(3000)
        expect(moved).toBeLessThan(dragged - 400)
        const settled = moved
        vi.advanceTimersByTime(1000)
        expect(moved).toBe(settled)
    })

    it('does not glide when the pointer was held still, cancelled, or momentum is off', () => {
        setup()
        drag(-20)
        vi.advanceTimersByTime(300)
        element.dispatchEvent(pointer('pointerup', 400))
        vi.advanceTimersByTime(1000)
        expect(moved).toBe(-200)

        moved = 0
        drag(-20)
        element.dispatchEvent(pointer('pointercancel', 400))
        vi.advanceTimersByTime(1000)
        expect(moved).toBe(-200)
    })

    it('does not glide with momentum off', () => {
        setup({ momentum: false })
        drag(-20)
        element.dispatchEvent(pointer('pointerup', 400))
        vi.advanceTimersByTime(1000)
        expect(moved).toBe(-200)
    })

    it('stops a glide on a new press or on stop()', () => {
        const { stop } = setup()
        drag(-20)
        element.dispatchEvent(pointer('pointerup', 400))
        vi.advanceTimersByTime(200)
        stop()
        const stopped = moved
        vi.advanceTimersByTime(1000)
        expect(moved).toBe(stopped)
    })
})
