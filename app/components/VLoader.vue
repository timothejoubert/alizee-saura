<script lang="ts" setup>
import { getProjectView } from '~~/shared/project'
import { getSpreadOffsets } from '~/utils/motion/spread'
import type { SequenceProject } from '~/utils/project-sequence'

/**
 * First-visit loader (Figma: node 10080:613): the thumbnails of every project in one straight row at the
 * center of the screen, then each one grows and moves onto its card of the strip (the end state, Figma node
 * 10037:1046), measured from the strip itself, which stands still meanwhile. The strip fades in under the
 * thumbnails as the overlay fades out (`reveal`, `done`).
 * Purely decorative and `aria-hidden`: the page underneath stays in the accessibility tree the whole time
 * (the strip is only transparent), and a key press or a click skips the animation. See `useFirstVisitLoader`.
 * Web Animations API, one animation per thumbnail.
 */
const props = defineProps<{
    projects: SequenceProject[]
    /** The strip: each thumbnail ends on a card of its project. */
    target?: HTMLElement | null
}>()

const emit = defineEmits<{
    /** Right before the cards are measured: the strip may settle where it will stand still. */
    prepare: []
    reveal: []
    done: []
}>()

// Figma: 84.298 x 56 thumbnails, 6 px apart
const THUMB_WIDTH = 84.298
const GAP = 6
const MARGIN = 24
const FADE_IN = 0.2 // share of the timeline, per thumbnail
const ROW_END = 0.45 // the row holds until here, then the thumbnails move onto the cards
const DURATION = 1800 // assumed: Figma has no motion for this frame
const STAGGER = 60 // ms between two thumbnails, capped so that a long list doesn't drag on
const MAX_STAGGER = 360
const EASING = 'cubic-bezier(0.77, 0, 0.175, 1)'
const FAILSAFE = 7000

const root = useTemplateRef('root')
const items = useTemplateRef<HTMLElement[]>('items')

const thumbnails = computed(() => props.projects.map(project => getProjectView(project).thumbnail))

const IMAGE_SIZES = { xs: '90vw', md: '265px' } // the cards' sizes: the thumbnail grows onto the card image

let animations: Animation[] = []
let isEnding = false

function end() {
    if (isEnding || !root.value) return
    isEnding = true
    emit('reveal')

    root.value.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).finished
        .then(() => emit('done'), () => emit('done'))
}

// Skip: jump the thumbnails onto the cards and leave
function skip() {
    animations.forEach(animation => animation.finish())
    end()
}

useEventListener(window, ['keydown', 'pointerdown'], skip)

onMounted(async () => {
    const elements = items.value ?? []
    const count = elements.length
    const failsafe = setTimeout(end, FAILSAFE)
    onBeforeUnmount(() => clearTimeout(failsafe))

    if (!count || !root.value) return end()

    // Start with the thumbnails loaded, or the first frames would show empty boxes
    const images = elements.flatMap(element => Array.from(element.querySelectorAll('img')))
    await Promise.race([
        Promise.allSettled(images.map(image => image.decode())),
        new Promise(resolve => setTimeout(resolve, 1500)),
    ])
    if (isEnding) return

    // Every thumbnail lands on the card of its project standing closest to the center: the strip repeats
    // its list (clones included, those that are displayed), and the copy in view is not always the first
    emit('prepare')
    const center = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const cards = new Map<number, DOMRect>()
    props.target?.querySelectorAll<HTMLElement>('li[data-index] img').forEach((image) => {
        const rect = image.getBoundingClientRect()
        const index = Number(image.closest<HTMLElement>('li')?.dataset.index)
        const best = cards.get(index)
        const isCloser = !best || Math.abs(rect.left + rect.width / 2 - center.x) < Math.abs(best.left + best.width / 2 - center.x)
        if (rect.width && isCloser) cards.set(index, rect)
    })

    const rowOffsets = getSpreadOffsets(count, THUMB_WIDTH, GAP, window.innerWidth - MARGIN * 2)
    const stagger = Math.min(STAGGER, MAX_STAGGER / count)

    animations = elements.map((element, index) => {
        const inRow = `translate(${rowOffsets[index]}px, 0) scale(1)`
        const card = cards.get(index)
        const onCard = card
            ? `translate(${card.left + card.width / 2 - center.x}px, ${card.top + card.height / 2 - center.y}px) scale(${card.width / THUMB_WIDTH})`
            : inRow

        return element.animate([
            { opacity: 0, transform: `translate(${rowOffsets[index]}px, 12px) scale(0.9)` },
            { opacity: 1, transform: inRow, offset: FADE_IN, easing: 'linear' },
            { opacity: 1, transform: inRow, offset: ROW_END, easing: EASING },
            { opacity: 1, transform: onCard },
        ], { duration: DURATION, delay: index * stagger, fill: 'both' })
    })

    await Promise.all(animations.map(animation => animation.finished)).catch(() => {})
    end()
})
</script>

<template>
    <div
        ref="root"
        :class="$style.root"
        aria-hidden="true"
    >
        <ul :class="$style.list">
            <li
                v-for="(thumbnail, index) in thumbnails"
                :key="projects[index]!.id"
                ref="items"
                :class="$style.item"
            >
                <VPrismicImage
                    v-if="thumbnail"
                    :field="thumbnail"
                    :class="$style.image"
                    :sizes="IMAGE_SIZES"
                    loading="eager"
                    alt=""
                />
            </li>
        </ul>
    </div>
</template>

<style lang="scss" module>
// Thumbnails: 84.298 x 56 (Figma), the 3:2 crop of the strip cards. Centered on both axes.
$thumb-width: 84.298px;
$thumb-height: 56px;

.root {
    position: fixed;
    z-index: 100;
    background-color: var(--theme-color-background);
    inset: 0;
}

.list {
    padding: 0;
    margin: 0;
    list-style: none;
}

.item {
    position: absolute;
    top: 50%;
    left: 50%;
    width: $thumb-width;
    height: $thumb-height;
    margin: calc(#{$thumb-height} / -2) 0 0 calc(#{$thumb-width} / -2);
    background-color: var(--theme-color-overlay);
    opacity: 0;
}

.image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
}
</style>
