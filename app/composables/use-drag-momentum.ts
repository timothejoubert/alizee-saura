import type { MaybeRefOrGetter } from 'vue'
import { releaseVelocity, stepMomentum, type PointerSample } from '~/utils/scroll/loop'

export interface DragMomentumOptions {
    /** Called with the horizontal distance (px) to move since the last call, while dragging and gliding. */
    onMove: (delta: number) => void
    /** Distance (px) before a press counts as a drag, and its click is cancelled. */
    threshold?: number
    /** Glide after the release. Pass `false` for `prefers-reduced-motion`. */
    momentum?: MaybeRefOrGetter<boolean>
    /** Ignore presses while `false` (e.g. below the breakpoint that enables the drag). */
    enabled?: MaybeRefOrGetter<boolean>
    /** Ms: time constant of the glide (see `stepMomentum`). */
    friction?: number
    /** Px per second: below this the glide stops. */
    minSpeed?: number
    /** Ms: only the last moves of a drag give the release velocity. */
    velocityWindow?: number
}

/**
 * Horizontal drag with a mouse or pen, then a glide after the release.
 * Touch is ignored: touch devices keep their native scrolling.
 * Headless: it only reports distances, the caller decides what they move.
 */
export function useDragMomentum(target: MaybeRefOrGetter<HTMLElement | null | undefined>, options: DragMomentumOptions) {
    const { onMove, threshold = 5, friction, minSpeed, velocityWindow } = options

    const isDragging = ref(false)

    let pointerId: number | undefined
    let startX = 0
    let lastX = 0
    let samples: PointerSample[] = []
    let velocity = 0 // px per second

    const { pause: stopGlide, resume: startGlide } = useRafFn(({ delta }) => {
        const step = stepMomentum(velocity, delta, { friction, minSpeed })
        velocity = step.velocity
        onMove(step.distance)
        if (!velocity) stopGlide()
    }, { immediate: false })

    /** Cancel a running glide (a new press does it by itself; call it for another input, like the wheel). */
    function stop() {
        velocity = 0
        stopGlide()
    }

    useEventListener(target, 'pointerdown', (event: PointerEvent) => {
        if (!toValue(options.enabled ?? true) || event.pointerType === 'touch' || event.button !== 0) return
        stop()
        pointerId = event.pointerId
        startX = lastX = event.clientX
        samples = [{ x: event.clientX, time: event.timeStamp }]
    })

    useEventListener(target, 'pointermove', (event: PointerEvent) => {
        if (event.pointerId !== pointerId) return
        if (!isDragging.value && Math.abs(event.clientX - startX) < threshold) return
        if (!isDragging.value) {
            isDragging.value = true
            toValue(target)?.setPointerCapture(event.pointerId)
        }
        samples.push({ x: event.clientX, time: event.timeStamp })
        onMove(event.clientX - lastX)
        lastX = event.clientX
    })

    function end(event: PointerEvent) {
        if (event.pointerId !== pointerId) return
        pointerId = undefined
        // A cancelled pointer has no momentum
        if (event.type === 'pointerup' && isDragging.value && toValue(options.momentum ?? true)) {
            velocity = releaseVelocity(samples, event.timeStamp, velocityWindow)
            if (velocity) startGlide()
        }
        samples = []
        // Let the click that follows a drag see `isDragging`, then reset
        setTimeout(() => {
            isDragging.value = false
        })
    }

    useEventListener(target, 'pointerup', end)
    useEventListener(target, 'pointercancel', end)

    // A drag ends with a click on the element under the pointer: don't follow that link
    useEventListener(target, 'click', (event: MouseEvent) => {
        if (!isDragging.value) return
        event.preventDefault()
        event.stopPropagation()
    }, { capture: true })

    return { isDragging, stop }
}
