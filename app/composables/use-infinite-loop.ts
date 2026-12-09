import type { MaybeRefOrGetter, Ref } from 'vue'
import { copiesNeeded, getAlignDelta, wrapOffset } from '~/utils/scroll/loop'

export interface InfiniteLoopOptions {
    /** Auto-scroll speed, in px per second. */
    speed?: number
    /** The loop only runs while `true` (e.g. from a breakpoint); below, the track is left to native scrolling. */
    enabled?: MaybeRefOrGetter<boolean>
    /** While `true` the auto-scroll stops (e.g. the carousel is not displayed). */
    paused?: MaybeRefOrGetter<boolean>
    /** Wheel, drag and the recentering of a focused item. Off, the page owns the wheel (default: on). */
    interactive?: MaybeRefOrGetter<boolean>
}

/** CSS custom property carrying the offset (px) of the track, read by its `transform`. */
export const LOOP_OFFSET_PROPERTY = '--v-loop-offset'

/**
 * Engine of an endless horizontal loop: the track renders the same set `copyCount` times and moves by
 * a CSS offset, wrapped within one copy. Native scrolling can't loop, hence the requestAnimationFrame.
 * - Moves by itself (auto-scroll), and follows the wheel and mouse drags (with momentum).
 * - Auto-scroll pauses on hover, focus, drag, `pause()`, and never runs with `prefers-reduced-motion`.
 * - A focused item out of view is brought back to the center (keyboard).
 * Headless: the component renders the copies and applies the offset (see `LOOP_OFFSET_PROPERTY`).
 */
export function useInfiniteLoop(
    root: Readonly<Ref<HTMLElement | null | undefined>>,
    track: Readonly<Ref<HTMLElement | null | undefined>>,
    options: InfiniteLoopOptions = {},
) {
    const { speed = 30 } = options
    const isEnabled = () => toValue(options.enabled ?? true)
    const isInteractive = () => isEnabled() && toValue(options.interactive ?? true)

    const copyCount = ref(copiesNeeded(0, 0))
    const userPaused = ref(false)

    const prefersReducedMotion = usePreferredReducedMotion()
    const isHovered = useElementHover(root)
    const { focused: hasFocus } = useFocusWithin(root)

    let offset = 0
    let setWidth = 0

    function render() {
        const element = toValue(track)
        if (!element || !setWidth) return
        offset = wrapOffset(offset, setWidth)
        element.style.setProperty(LOOP_OFFSET_PROPERTY, `${offset}px`)
    }

    function move(delta: number) {
        offset += delta
        render()
    }

    function measure() {
        const trackElement = toValue(track)
        const rootElement = toValue(root)
        if (!isEnabled() || !trackElement || !rootElement) return
        setWidth = trackElement.scrollWidth / copyCount.value
        if (!setWidth) return
        copyCount.value = copiesNeeded(rootElement.clientWidth, setWidth)
        render()
    }

    useResizeObserver(track, measure)
    watch(isEnabled, () => nextTick(measure))
    tryOnMounted(measure)

    const { isDragging, stop: stopGlide } = useDragMomentum(track, {
        onMove: move,
        enabled: isInteractive,
        momentum: () => prefersReducedMotion.value !== 'reduce',
    })

    const isAutoScrolling = computed(() => isEnabled()
      && prefersReducedMotion.value !== 'reduce'
      && !userPaused.value
      && !toValue(options.paused ?? false)
      && !isHovered.value
      && !hasFocus.value
      && !isDragging.value)

    useRafFn(({ delta }) => {
        if (isAutoScrolling.value) move(-(speed * delta) / 1000)
    })

    useEventListener(root, 'wheel', (event: WheelEvent) => {
        if (!isInteractive()) return
        event.preventDefault()
        stopGlide()
        move(-(Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY))
    }, { passive: false })

    useEventListener(track, 'focusin', (event: FocusEvent) => {
        const rootElement = toValue(root)
        if (!isInteractive() || !rootElement || !(event.target instanceof HTMLElement)) return
        const item = event.target.getBoundingClientRect()
        const view = rootElement.getBoundingClientRect()
        if (item.left >= view.left && item.right <= view.right) return
        move(view.left + view.width / 2 - (item.left + item.width / 2))
    })

    /** Brings the strip back to its start (first item at the left edge). */
    function reset() {
        const trackElement = toValue(track)
        stopGlide()
        if (isEnabled()) {
            offset = 0
            render()
        }
        else {
            trackElement?.scrollTo({ left: 0, behavior: 'instant' })
        }
    }

    /** Puts the leftmost fully visible item flush left, so no cropped item shows before it. Desktop loop only. */
    function alignToStart() {
        const trackElement = toValue(track)
        const rootElement = toValue(root)
        if (!isEnabled() || !trackElement || !rootElement) return
        const lefts = Array.from(trackElement.children, child => child.getBoundingClientRect())
            .filter(rect => rect.width)
            .map(rect => rect.left)
        stopGlide()
        move(getAlignDelta(lefts, rootElement.getBoundingClientRect().left))
    }

    /** Centers an item of the first copy in the carousel, without animation. */
    function centerOn(item: HTMLElement | null | undefined) {
        const trackElement = toValue(track)
        const rootElement = toValue(root)
        if (!item || !trackElement || !rootElement) return
        stopGlide()
        // Measures need the track displayed: a hidden track has no width yet
        measure()
        const itemRect = item.getBoundingClientRect()
        const view = rootElement.getBoundingClientRect()
        const delta = view.left + view.width / 2 - (itemRect.left + itemRect.width / 2)
        if (isEnabled()) {
            move(delta)
        }
        else {
            trackElement.scrollBy({ left: -delta, behavior: 'instant' })
        }
    }

    return { copyCount, userPaused, isAutoScrolling, isDragging, measure, reset, centerOn, alignToStart }
}
