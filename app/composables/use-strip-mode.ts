import type { MaybeRefOrGetter } from 'vue'
import { getStripMode, type StripMode } from '~/utils/strip-mode'

const MOVE_DURATION = 600
const MOVE_EASING = 'cubic-bezier(0.215, 0.61, 0.355, 1)'
/** Modes where the strip is displayed: between them it moves instead of jumping. */
const SHOWN_MODES: StripMode[] = ['home', 'about']

/**
 * The strip mode of the layout (see `getStripMode`), switched when the pages swap, not when the route
 * changes: the page fade is `out-in`, so the old page stays in the flow while it fades out, and the strip
 * must stay where it is until then. The swap moves the strip (home ↔ about) in one jump of the layout:
 * it is played back as a vertical move (FLIP) from where the strip stood when the navigation started.
 * Reduced motion: no move, the strip lands at once.
 */
export function useStripMode(element: MaybeRefOrGetter<HTMLElement | null | undefined>) {
    const nuxtApp = useNuxtApp()
    const router = useRouter()
    const mode = ref(getStripMode(router.currentRoute.value.path))

    let firstTop: number | null = null
    let animation: Animation | undefined

    function getTop() {
        return toValue(element)?.getBoundingClientRect().top
    }

    if (import.meta.client) {
        // The navigation starts: the strip still stands where the user sees it. A move still running is
        // frozen where it is (inline transform) until the swap, the next move starts from there.
        const offStart = nuxtApp.hook('page:start', () => {
            firstTop = getTop() ?? null
            if (!animation) return
            animation.commitStyles()
            animation.cancel()
            animation = undefined
        })

        // The old page is gone, the new one is going in: the layout jumps, the strip plays the jump back
        const offSwap = nuxtApp.hook('page:transition:finish', async () => {
            const previous = mode.value
            const first = firstTop
            firstTop = null
            mode.value = getStripMode(router.currentRoute.value.path)
            toValue(element)?.style.removeProperty('transform')

            if (first === null || !SHOWN_MODES.includes(previous) || !SHOWN_MODES.includes(mode.value)) return
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

            await nextTick()
            // After the scroll to the top of the new page: the router applies it in a frame requested
            // before this one (see `scrollBehavior` in nuxt/pages), so the strip is measured where it lands
            requestAnimationFrame(() => {
                const last = getTop()
                const target = toValue(element)
                if (last === undefined || !target || Math.abs(first - last) < 1) return

                animation = target.animate(
                    [{ transform: `translate3d(0, ${first - last}px, 0)` }, { transform: 'none' }],
                    { duration: MOVE_DURATION, easing: MOVE_EASING },
                )
            })
        })

        onScopeDispose(() => {
            offStart()
            offSwap()
            animation?.cancel()
        })
    }

    return mode
}
