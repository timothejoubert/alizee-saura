<script lang="ts" setup>
import { getProjectView } from '~~/shared/project'
import { getSpreadOffsets } from '~/utils/motion/spread'
import type { SequenceProject } from '~/utils/project-sequence'

/**
 * First-visit loader: the thumbnails of every project appear grouped at the center, then spread into a
 * row where the strip is, and the strip fades in under them (`reveal`) as the overlay fades out (`done`).
 * Purely decorative and `aria-hidden`: the page underneath stays in the accessibility tree the whole time
 * (the strip is only transparent), and a key press or a click skips the animation. See `useFirstVisitLoader`.
 * Web Animations API, one animation per thumbnail.
 */
const props = defineProps<{
    projects: SequenceProject[]
    /** The strip: the thumbnails group and spread at its vertical center (the viewport center without it). */
    target?: HTMLElement | null
}>()

const emit = defineEmits<{
    reveal: []
    done: []
}>()

const THUMB_WIDTH = 84
const THUMB_HEIGHT = 56
const GAP = 12
const MARGIN = 24
const GROUP_STEP = 4 // px between two grouped thumbnails
const FADE_IN = 0.2 // share of the timeline, per thumbnail
const GROUP_END = 0.45
const DURATION = 1800
const STAGGER = 60 // ms between two thumbnails, capped so that a long list doesn't drag on
const MAX_STAGGER = 360
const FAILSAFE = 7000

const root = useTemplateRef('root')
const items = useTemplateRef<HTMLElement[]>('items')

const thumbnails = computed(() => props.projects.map(project => getProjectView(project).thumbnail))

let animations: Animation[] = []
let isEnding = false

function end() {
    if (isEnding || !root.value) return
    isEnding = true
    emit('reveal')

    root.value.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).finished
        .then(() => emit('done'), () => emit('done'))
}

// Skip: jump the thumbnails to their final place and leave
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

    if (props.target) {
        const { top, height } = props.target.getBoundingClientRect()
        root.value.style.setProperty('--v-loader-y', `${top + height / 2}px`)
    }

    // Start with the thumbnails loaded, or the first frames would show empty boxes
    const images = elements.flatMap(element => Array.from(element.querySelectorAll('img')))
    await Promise.race([
        Promise.allSettled(images.map(image => image.decode())),
        new Promise(resolve => setTimeout(resolve, 1500)),
    ])
    if (isEnding) return

    const offsets = getSpreadOffsets(count, THUMB_WIDTH, GAP, window.innerWidth - MARGIN * 2)
    const stagger = Math.min(STAGGER, MAX_STAGGER / count)

    animations = elements.map((element, index) => {
        const grouped = (index - (count - 1) / 2) * GROUP_STEP
        const stacked = `translate(${grouped}px, 0) scale(1)`

        return element.animate([
            { opacity: 0, transform: `translate(${grouped}px, 12px) scale(0.9)` },
            { opacity: 1, transform: stacked, offset: FADE_IN, easing: 'linear' },
            { opacity: 1, transform: stacked, offset: GROUP_END, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' },
            { opacity: 1, transform: `translate(${offsets[index]}px, 0) scale(1)` },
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
                    :sizes="`${THUMB_WIDTH}px`"
                    :width="THUMB_WIDTH * 2"
                    :height="THUMB_HEIGHT * 2"
                    loading="eager"
                    alt=""
                />
            </li>
        </ul>
    </div>
</template>

<style lang="scss" module>
// The thumbnails are the 3:2 crops of the strip, at 84 x 56 (Figma)
$thumb-width: 84px;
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
    top: var(--v-loader-y, 50%);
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
