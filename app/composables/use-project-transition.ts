export interface ProjectTransition {
    uid: string
    /** Image of the clicked card (`currentSrc`: already loaded, so the ghost shows at once). */
    src: string
    /** Viewport rect of the card image when it was clicked. */
    rect: { top: number, left: number, width: number, height: number }
    at: number
}

/** A click older than this never led to the project page: don't animate a later, unrelated arrival. */
const MAX_AGE = 3000

/**
 * The card clicked on the home, kept until the project page shows its cover (FLIP: the card grows into the
 * cover). The card writes it (`capture`), the route middleware reads it to turn the page fade off, and the
 * project gallery takes it (`consume`). Client side only: nothing is written while server rendering.
 */
export function useProjectTransition() {
    const pending = useState<ProjectTransition | null>('project-transition', () => null)

    function capture(uid: string | null | undefined, image: HTMLImageElement | null) {
        pending.value = null
        if (!uid || !image || !image.currentSrc) return

        const { top, left, width, height } = image.getBoundingClientRect()
        if (!width || !height) return

        pending.value = { uid, src: image.currentSrc, rect: { top, left, width, height }, at: Date.now() }
    }

    /** Whether the pending transition leads to the project `uid` (does not clear it). */
    function isFor(uid: unknown) {
        return !!pending.value && pending.value.uid === uid && Date.now() - pending.value.at < MAX_AGE
    }

    /** Takes the pending transition if it is for `uid`; always clears it. */
    function consume(uid: string) {
        const transition = isFor(uid) ? pending.value : null
        pending.value = null
        return transition
    }

    return { pending, capture, isFor, consume }
}
