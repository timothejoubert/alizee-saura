import type { ImageRegion } from '~/utils/prismic/image-region'

export interface ProjectTransition {
    uid: string
    /** Image of the clicked card (`currentSrc`: already loaded, so the ghost shows at once). */
    src: string
    /** Viewport rect of the card image when it was clicked. */
    rect: { top: number, left: number, width: number, height: number }
    /**
     * The whole cover, loaded while the home fades out, and where the card crop sits in it: the ghost
     * shows the cover framed like the card, then opens to the whole cover. Without it (no crop, not loaded
     * in time), the ghost is the card image.
     */
    cover?: { src: string, region: ImageRegion }
    at: number
}

/** The cover of the project to open, as the card knows it: its URL, width and the card crop in it. */
export interface ProjectTransitionCover {
    url: string
    width: number
    height: number
    region: ImageRegion
}

/**
 * Steps of the home → project transition, set on `<html>` (`PROJECT_TRANSITION_ATTRIBUTE`) for the CSS:
 * - leaving: the home fades out (header, footer, every card but the clicked one), the route waits;
 * - flipping: the project page is in, its content hidden, while the card grows into the cover;
 * - entering: the content of the project page fades in, staggered (`.stagger-item`, `--stagger`).
 */
export type ProjectTransitionPhase = 'leaving' | 'flipping' | 'entering'

export const PROJECT_TRANSITION_ATTRIBUTE = 'data-project-transition'
/** On the `li` of the clicked card: the one card of the strip that doesn't fade out. */
export const PROJECT_TRANSITION_SOURCE_ATTRIBUTE = 'data-transition-source'

const LEAVE_DURATION = 500
const STAGGER_STEP = 80
const STAGGER_DURATION = 600
/** Highest `--stagger` index used by the project page (see the components). */
const STAGGER_LAST = 5
/** A transition stuck before `entering` (navigation failed, page without cover) gives the content back. */
const FAILSAFE = 4000

/** A click older than this never led to the project page: don't animate a later, unrelated arrival. */
const MAX_AGE = 3000
/** The cover may take this much longer than the fade out of the home to load, else the ghost is the card. */
const COVER_LOAD_EXTRA = 300
/** Width of the cover column, in fractions of the viewport: 100vw, 41vw from md (`IMAGE_SIZES` of VProjectGallery). */
const COVER_COLUMN = { mobile: 1, desktop: 0.41 }

// Client side only, never rendered: the clicked image, measured again once the home has faded out
let sourceImage: HTMLImageElement | null = null
let sourceCover: ProjectTransitionCover | undefined
let failsafe: ReturnType<typeof setTimeout> | undefined

const wait = (duration: number) => new Promise(resolve => setTimeout(resolve, duration))

/** The cover at the size it shows on the project page, loaded and decoded; undefined if it fails. */
async function loadCover(cover: ProjectTransitionCover) {
    const column = window.matchMedia('(width >= 768px)').matches ? COVER_COLUMN.desktop : COVER_COLUMN.mobile
    const width = Math.min(cover.width, Math.ceil(window.innerWidth * column * window.devicePixelRatio))
    // Same params as the cover's own URL (VPrismicImage): without `h` and `fit=crop`, imgix may frame an
    // image differently from its Prismic dimensions (a photo with an EXIF rotation)
    const url = new URL(cover.url, window.location.href)
    url.searchParams.set('w', String(width))
    url.searchParams.set('h', String(Math.round(width * cover.height / cover.width)))
    url.searchParams.set('fit', 'crop')

    const image = new Image()
    image.src = url.href
    try {
        await image.decode()
        return image.src
    }
    catch {
        return undefined
    }
}

/**
 * The card clicked on the home, kept until the project page shows its cover (FLIP: the card grows into the
 * cover), and the steps around it (`ProjectTransitionPhase`). The card writes it (`capture`), the route
 * middleware fades the home out (`leave`) and turns the page fade off, the project gallery takes it
 * (`consume`) and fades the page in once the cover is in place (`enter`). Client side only: nothing is
 * written while server rendering.
 */
export function useProjectTransition() {
    const pending = useState<ProjectTransition | null>('project-transition', () => null)
    const phase = useState<ProjectTransitionPhase | null>('project-transition-phase', () => null)

    function setPhase(next: ProjectTransitionPhase | null) {
        phase.value = next
        clearTimeout(failsafe)
        if (import.meta.server) return

        const root = document.documentElement
        if (next) {
            root.setAttribute(PROJECT_TRANSITION_ATTRIBUTE, next)
            root.style.setProperty('--project-transition-leave', `${LEAVE_DURATION}ms`)
            root.style.setProperty('--project-transition-stagger-step', `${STAGGER_STEP}ms`)
            root.style.setProperty('--project-transition-stagger-duration', `${STAGGER_DURATION}ms`)
        }
        else {
            root.removeAttribute(PROJECT_TRANSITION_ATTRIBUTE)
            document.querySelector(`[${PROJECT_TRANSITION_SOURCE_ATTRIBUTE}]`)?.removeAttribute(PROJECT_TRANSITION_SOURCE_ATTRIBUTE)
        }

        if (next === 'leaving' || next === 'flipping') failsafe = setTimeout(() => setPhase(null), FAILSAFE)
    }

    function capture(uid: string | null | undefined, image: HTMLImageElement | null, cover?: ProjectTransitionCover) {
        pending.value = null
        sourceImage = null
        sourceCover = cover
        if (!uid || !image || !image.currentSrc) return

        const { top, left, width, height } = image.getBoundingClientRect()
        if (!width || !height) return

        pending.value = { uid, src: image.currentSrc, rect: { top, left, width, height }, at: Date.now() }
        sourceImage = image
    }

    /** Whether the pending transition leads to the project `uid` (does not clear it). */
    function isFor(uid: unknown) {
        return !!pending.value && pending.value.uid === uid && Date.now() - pending.value.at < MAX_AGE
    }

    /** Takes the pending transition if it is for `uid`; always clears it. */
    function consume(uid: string) {
        const transition = isFor(uid) ? pending.value : null
        pending.value = null
        sourceImage = null
        sourceCover = undefined
        return transition
    }

    /**
     * Fades the home out but the clicked card, loading the cover meanwhile, then measures the card again:
     * the cover grows from there.
     */
    async function leave() {
        sourceImage?.closest?.('li')?.setAttribute(PROJECT_TRANSITION_SOURCE_ATTRIBUTE, '')
        setPhase('leaving')
        const cover = sourceCover
        const coverSrc = cover ? loadCover(cover) : Promise.resolve(undefined)
        await wait(LEAVE_DURATION)
        const src = await Promise.race([coverSrc, wait(COVER_LOAD_EXTRA).then(() => undefined)])

        const rect = sourceImage?.getBoundingClientRect()
        if (!pending.value) return
        pending.value = {
            ...pending.value,
            ...(rect?.width && rect.height && { rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height } }),
            ...(src && cover && { cover: { src, region: cover.region } }),
        }
    }

    /** The cover is in place: the content of the project page fades in, then the transition is over. */
    async function enter() {
        setPhase('entering')
        await wait(STAGGER_LAST * STAGGER_STEP + STAGGER_DURATION)
        if (phase.value === 'entering') setPhase(null)
    }

    return { pending, phase, capture, isFor, consume, leave, enter, setPhase }
}
