<script lang="ts" setup>
import { getProjectView } from '~~/shared/project'
import { getLandingCards } from '~/utils/motion/landing'
import { getSpreadOffsets } from '~/utils/motion/spread'
import type { SequenceProject } from '~/utils/project-sequence'

/**
 * First-visit loader (Figma: node 10080:613): the thumbnails of every project in one straight row at the
 * center of the screen, then each one grows and moves onto its card of the strip (the end state, Figma node
 * 10037:1046), measured from the strip itself, which stands still meanwhile. A project shown on several cards
 * (wide screens: the strip repeats its list) gets one thumbnail per card, stacked in the row, so that every
 * card in view is covered. The strip shows, opaque, under the thumbnails as the overlay fades out
 * (`reveal`, `done`).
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

/** One thumbnail per card to land on: one per project at first, more once the cards in view are known. */
interface Landing {
    key: string
    index: number
    card?: DOMRect
}

const thumbnails = computed(() => props.projects.map(project => getProjectView(project).thumbnail))
const landings = shallowRef<Landing[]>(props.projects.map((project, index) => ({ key: project.id, index })))

function getElements() {
    return Array.from(root.value?.querySelectorAll<HTMLElement>('[data-landing]') ?? [])
}

// Start with the thumbnails loaded, or the first frames would show empty boxes
function decoded(elements: HTMLElement[], timeout: number) {
    const images = elements.flatMap(element => Array.from(element.querySelectorAll('img')))
    return Promise.race([
        Promise.allSettled(images.map(image => image.decode())),
        new Promise(resolve => setTimeout(resolve, timeout)),
    ])
}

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
    const count = props.projects.length
    const failsafe = setTimeout(end, FAILSAFE)
    onBeforeUnmount(() => clearTimeout(failsafe))

    if (!count || !root.value) return end()

    await decoded(getElements(), 1500)
    if (isEnding) return

    // The cards each thumbnail lands on, where the strip stands still (see `getLandingCards`)
    emit('prepare')
    // The overlay's own box, not the window: a classic scrollbar takes its width off the fixed overlay and
    // the strip, and the thumbnails would land off their cards by half of it
    const view = root.value.getBoundingClientRect()
    const cards = Array.from(props.target?.querySelectorAll<HTMLElement>('li[data-index] img') ?? [], (image) => {
        const rect = image.getBoundingClientRect()
        return { index: Number(image.closest<HTMLElement>('li')?.dataset.index), left: rect.left, width: rect.width, rect }
    })
    const targets = getLandingCards(cards, view.right)

    // The first copy keeps the element already rendered (same key), the others are added to the list
    landings.value = props.projects.flatMap((project, index) => {
        const list = targets.get(index)
        if (!list) return [{ key: project.id, index }]
        return list.map((card, copy) => ({ key: copy ? `${project.id}-${copy}` : project.id, index, card: card.rect }))
    })
    await nextTick()
    const elements = getElements()
    await decoded(elements, 300)
    if (isEnding) return

    const center = { x: view.left + view.width / 2, y: view.top + view.height / 2 }
    const rowOffsets = getSpreadOffsets(count, THUMB_WIDTH, GAP, view.width - MARGIN * 2)
    const stagger = Math.min(STAGGER, MAX_STAGGER / count)
    const seen = new Set<number>()

    animations = elements.map((element, position) => {
        const { index, card } = landings.value[position]!
        const inRow = `translate(${rowOffsets[index]}px, 0) scale(1)`
        const onCard = card
            ? `translate(${card.left + card.width / 2 - center.x}px, ${card.top + card.height / 2 - center.y}px) scale(${card.width / THUMB_WIDTH})`
            : inRow
        // Another copy of a project stays invisible until the first one stands opaque in the row: stacked on
        // it, two half-transparent thumbnails would look more opaque than the others while fading in
        const isCopy = seen.has(index)
        seen.add(index)

        return element.animate([
            { opacity: 0, transform: `translate(${rowOffsets[index]}px, 12px) scale(0.9)`, easing: isCopy ? 'step-end' : 'linear' },
            { opacity: 1, transform: inRow, offset: FADE_IN },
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
                v-for="landing in landings"
                :key="landing.key"
                :class="$style.item"
                data-landing
            >
                <VPrismicImage
                    v-if="thumbnails[landing.index]"
                    :field="thumbnails[landing.index]!"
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
