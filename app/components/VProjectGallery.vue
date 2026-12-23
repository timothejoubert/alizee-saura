<script lang="ts" setup>
import { parsePrismicMedia } from '~/utils/prismic/media'
import type { ProjectPageDocumentData } from '~~/prismicio-types'
import type { ProjectView } from '~~/shared/project'
import { getRegionBox } from '~/utils/prismic/image-region'

/**
 * The media column of a project page: the cover, then the gallery, stacked at the column width and
 * scrolling with the page.
 * Coming from a card of the home (`uid` of this project), the cover is revealed by a FLIP: a ghost of the
 * card image (fixed) grows from the card rect to the cover rect, the cover shows under it and the ghost fades
 * out. The card image is the whole cover cropped in CSS (`VProjectThumbnail`): the ghost shows it, already
 * loaded, framed like the card, and opens it to the whole cover as it grows, so the framing changes along
 * with the move and lands on the cover as it is. The sharp cover fades in over it as soon as it is loaded,
 * same framing. The page starts fading in a little before the ghost lands (`useProjectTransition`: the rest
 * of the gallery is a `.stagger-item`, last). Never
 * with `prefers-reduced-motion` (the middleware drops the transition then), nor on a first load.
 */
const props = defineProps<{
    cover?: ProjectView['cover']
    items: ProjectPageDocumentData['gallery']
    /** Uid of the project shown: the card transition only runs for this one. */
    uid?: string
}>()

// The ghost moves, lands, then fades out over the cover. Easing: a gentle start and a long, soft landing.
const MOVE_DURATION = 900
const MOVE_EASING = 'cubic-bezier(0.65, 0, 0.15, 1)'
const CROSSFADE_DURATION = 300
/** The page content starts fading in this long before the ghost lands. */
const CONTENT_LEAD = 300

// Taken in setup: only a client side navigation has one, so the server and the hydration render none
const transition = useProjectTransition()
const flip = import.meta.client && props.uid && props.cover ? transition.consume(props.uid) : null
const isFlipping = ref(!!flip)
/** The cover stays hidden until the ghost stands on it, then shows under it while the ghost fades out. */
const isCoverHidden = ref(!!flip)

// The content of the page stays hidden while the card grows (`.stagger-item`), then fades in. A transition
// left without a flip (no cover) gives the content back at once.
if (flip) transition.setPhase('flipping')
else if (import.meta.client && transition.phase.value) transition.setPhase(null)
const coverItem = useTemplateRef('coverItem')
const ghost = useTemplateRef('ghost')
const ghostImage = useTemplateRef('ghostImage')

/** The ghost image box, in % of the ghost: the card crop at first, the whole cover at the end. */
const ghostImageStyle = getRegionBox(flip?.region)
/** The cover as the page loads it, sharper than the card image: shown over it once loaded. */
const sharpSrc = ref<string>()
const isSharpLoaded = ref(false)

// Wait for the cover to show before the ghost fades out, not longer than this
const COVER_LOAD_TIMEOUT = 1000

let contentTimer: ReturnType<typeof setTimeout> | undefined
let hasEntered = false
onBeforeUnmount(() => clearTimeout(contentTimer))

function enter() {
    if (hasEntered) return
    hasEntered = true
    transition.enter()
}

onMounted(async () => {
    if (!flip) return

    const end = () => {
        isCoverHidden.value = false
        isFlipping.value = false
        enter()
    }
    if (!coverItem.value || !ghost.value || !ghostImage.value) return end()

    const ghostElement = ghost.value
    const coverElement = coverItem.value
    const coverImage = coverElement.querySelector('img')
    coverImage?.decode().then(() => {
        sharpSrc.value = coverImage.currentSrc
    }, () => {})

    // After the router scrolled to the top: the cover rect is final
    await nextTick()
    await new Promise(resolve => requestAnimationFrame(resolve))
    const to = coverElement.getBoundingClientRect()
    const { top, left, width, height } = flip.rect

    contentTimer = setTimeout(enter, MOVE_DURATION - CONTENT_LEAD)
    const timing = { duration: MOVE_DURATION, easing: MOVE_EASING, fill: 'forwards' } as const
    try {
        // The frame grows to the cover rect while the image in it opens from the card crop to the whole cover
        ghostImage.value.animate([ghostImageStyle, getRegionBox()], timing)
        await ghostElement.animate([
            { top: `${top}px`, left: `${left}px`, width: `${width}px`, height: `${height}px` },
            { top: `${to.top}px`, left: `${to.left}px`, width: `${to.width}px`, height: `${to.height}px` },
        ], timing).finished

        // The cover, loaded and fully opaque under the ghost, then the ghost fades out: no dip in between
        await Promise.race([coverImage?.decode().catch(() => {}), new Promise(resolve => setTimeout(resolve, COVER_LOAD_TIMEOUT))])
        isCoverHidden.value = false
        await ghostElement.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CROSSFADE_DURATION, fill: 'forwards' }).finished
    }
    catch {
        // Cancelled (the page left): nothing more to animate
    }
    end()
})

// One media per item: its video when it has one, with its image as the thumbnail, else its image. An item
// with neither renders no row: an empty row would still take its gap. An image that is the cover asset is
// skipped: the cover already opens the column, and editors tend to add it to the gallery too.
const medias = computed(() => props.items
    .map(({ video, image, autoplay }) => video?.embed_url ? { field: video, poster: image, background: autoplay } : { field: image })
    .filter(({ field }) => parsePrismicMedia(field))
    .filter(({ field }) => !props.cover?.id || !('id' in field) || field.id !== props.cover.id))

// The column is 40.9vw from 768px (see --v-project-column-width) and the viewport minus margins below
const IMAGE_SIZES = { xs: '100vw', md: '41vw' }
</script>

<template>
    <ul :class="$style.root">
        <li
            v-if="cover"
            ref="coverItem"
            :class="isCoverHidden && $style['cover--flipping']"
        >
            <VPrismicImage
                :field="cover"
                :class="$style.media"
                :sizes="IMAGE_SIZES"
                loading="eager"
                fetchpriority="high"
                :blur-up="false"
            />
        </li>
        <li
            v-for="({ field, poster, background }, index) in medias"
            :key="index"
            class="stagger-item"
            :style="{ '--stagger': 5 }"
        >
            <!-- Space is reserved from the field's ratio (the image dimensions, the video box), never from its load -->
            <VPrismicMedia
                :field="field"
                :class="$style.media"
                :sizes="IMAGE_SIZES"
                loading="lazy"
                :video-props="{ poster, background }"
            />
        </li>
        <li
            v-if="flip && isFlipping"
            aria-hidden="true"
            :class="$style['ghost-item']"
        >
            <!-- On the card from the first frame: the animation only starts once the cover is measured -->
            <div
                ref="ghost"
                :class="$style.ghost"
                :style="{ top: `${flip.rect.top}px`, left: `${flip.rect.left}px`, width: `${flip.rect.width}px`, height: `${flip.rect.height}px` }"
            >
                <span
                    ref="ghostImage"
                    :class="$style['ghost-image']"
                    :style="ghostImageStyle"
                >
                    <img
                        :src="flip.src"
                        alt=""
                    >
                    <img
                        v-if="sharpSrc"
                        :src="sharpSrc"
                        alt=""
                        :class="isSharpLoaded && $style['ghost-sharp--loaded']"
                        @load="isSharpLoaded = true"
                    >
                </span>
            </div>
        </li>
    </ul>
</template>

<style lang="scss" module>
$margin: 24px;
$gap: 12px;

.root {
    display: flex;
    width: calc(100% - #{$margin * 2});
    flex-direction: column;
    padding: 0;

    // Room for the fixed Prev / Next bar on mobile
    padding-bottom: calc(44px + env(safe-area-inset-bottom, 0px) + #{$margin});
    margin: 0 auto;
    gap: $gap;
    list-style: none;

    @include media('>=md') {
        width: var(--v-project-column-width);
        padding-bottom: 0;
    }
}

.cover--flipping {
    opacity: 0;
}

// Out of the flow: only its rect is animated, from the card to the cover
.ghost-item {
    display: contents;
}

.ghost {
    position: fixed;
    z-index: 2;
    top: 0;
    left: 0;
    overflow: hidden;
    pointer-events: none;
}

// Its box is set in % of the ghost (`getRegionBox`): the card crop, then the whole cover. `cover` keeps the
// ratio of the images while the ghost and their box don't grow at the same pace.
.ghost-image {
    position: absolute;

    img {
        position: absolute;
        width: 100%;
        max-width: none;
        height: 100%;
        inset: 0;
        object-fit: cover;
    }

    img + img {
        opacity: 0;
        transition: opacity 0.3s;
    }
}

.ghost-sharp--loaded {
    // Above `.ghost-image img + img`
    .ghost-image & {
        opacity: 1;
    }
}

.media {
    width: 100%;
    height: auto;
}
</style>
