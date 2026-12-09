import { LOADER_ATTRIBUTE, LOADER_STORAGE_KEY } from '~/constants/loader'
import { getRoutePath } from '#shared/prismic-schema'

/**
 * The first-visit loader of the session (thumbnails in a row at the center, growing onto the strip cards).
 * Called once from the layout. It runs when the visitor lands on the home, once per session
 * (sessionStorage), and never with `prefers-reduced-motion`. The `features.loaderEveryVisit` flag
 * (`NUXT_PUBLIC_FEATURES_LOADER_EVERY_VISIT`) drops the once-per-session rule: it plays on every page load.
 *
 * Static site: the server cannot know any of this, so the markup never contains the loader. A tiny inline
 * script in the head sets `data-loader` on `<html>` before the first paint (the CSS keeps the strip,
 * header and footer transparent, not hidden: assistive technologies still read it), then the loader mounts after hydration
 * and calls `reveal` (they fade in) and `end` (loader unmounts). The layout's CSS reveals them after a
 * few seconds anyway if the JavaScript never gets there.
 */
export function useFirstVisitLoader(hasProjects: () => boolean) {
    const isRunning = ref(false)
    /** The strip stands still from the start of the loader to its end: the thumbnails sit on its cards, also while they fade out. */
    const isHolding = ref(false)
    /**
     * The strip ignores the pointer from the start of the loader to the first move after it: a pointer left
     * on the strip would hover a card as the overlay goes (the browser updates hover without any move),
     * dimming the other cards and stopping the strip.
     */
    const isPointerIdle = ref(false)

    if (import.meta.server) {
        const everyVisit = useRuntimeConfig().public.features.loaderEveryVisit === true
        const seenCheck = everyVisit ? '' : `!sessionStorage.getItem(${JSON.stringify(LOADER_STORAGE_KEY)})&&`
        const script = `try{if(location.pathname===${JSON.stringify(getRoutePath('index'))}&&${seenCheck}!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute(${JSON.stringify(LOADER_ATTRIBUTE)},'')}catch(e){}`
        useHead({ script: [{ key: 'first-visit-loader', innerHTML: script, tagPosition: 'head', tagPriority: 'critical' }] })
    }

    function markSeen() {
        try {
            sessionStorage.setItem(LOADER_STORAGE_KEY, '1')
        }
        catch {
            // Storage blocked: the loader may play again on the next visit of the home, nothing worse
        }
    }

    /** The strip may show, under the overlay that fades out. It keeps still (`isHolding`) until `end`. */
    function reveal() {
        document.documentElement.removeAttribute(LOADER_ATTRIBUTE)
    }

    /** The overlay is gone: the strip starts moving. */
    function end() {
        reveal()
        isHolding.value = false
        isRunning.value = false
        window.addEventListener('pointermove', () => {
            isPointerIdle.value = false
        }, { once: true })
    }

    onMounted(() => {
        const wanted = document.documentElement.hasAttribute(LOADER_ATTRIBUTE)
        markSeen()

        if (!wanted) return
        if (!hasProjects() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            reveal()
            return
        }

        isHolding.value = true
        isRunning.value = true
        isPointerIdle.value = true
    })

    return { isRunning, isHolding, isPointerIdle, reveal, end }
}
