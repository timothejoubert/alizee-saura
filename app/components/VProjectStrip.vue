<script lang="ts" setup>
import type { SequenceProject } from '~/utils/project-sequence'

/**
 * Strip of project covers.
 * - From md: an endless loop (the list is repeated) that scrolls by itself and follows the wheel and
 *   drags. Auto-scroll pauses on hover, focus, drag or with the pause button (visible on keyboard focus,
 *   RGAA 13.8), and never starts with `prefers-reduced-motion`. Native scrolling can't loop, hence the
 *   transform driven by requestAnimationFrame.
 * - Below md: a native scroll-snap carousel; the centered slide shows its title and tags.
 * The server renders the first copy in place (CSS offset of one copy), so hydration moves nothing.
 */
const props = defineProps<{
    projects: SequenceProject[]
}>()

const AUTO_SPEED = 30 // px per second
const DRAG_THRESHOLD = 5 // px moved before a press counts as a drag (and its click is cancelled)
const MOMENTUM_FRICTION = 325 // ms: time constant of the release glide (velocity ÷ e every 325 ms)
const MOMENTUM_MIN_SPEED = 20 // px per second: below this the glide stops
const VELOCITY_WINDOW = 100 // ms: only the last moves of a drag give the release velocity

const root = useTemplateRef('root')
const track = useTemplateRef('track')

const copyCount = ref(3)
const copies = computed(() => Array.from({ length: copyCount.value }, (_, index) => index))

// Loop state (desktop only)
const isDesktop = useMediaQuery('(width >= 768px)')
const prefersReducedMotion = usePreferredReducedMotion()
const userPaused = ref(false)
const isHovered = useElementHover(root)
const { focused: hasFocus } = useFocusWithin(root)
const isDragging = ref(false)

const isAutoScrolling = computed(() => isDesktop.value
  && prefersReducedMotion.value !== 'reduce'
  && !userPaused.value
  && !isHovered.value
  && !hasFocus.value
  && !isDragging.value)

let offset = 0
let setWidth = 0
let velocity = 0 // px per second, glide after a drag release

function render() {
    if (!track.value || !setWidth) return
    // Keep the offset within one copy: (-setWidth, 0]
    offset = ((offset % setWidth) - setWidth) % setWidth
    track.value.style.setProperty('--v-project-strip-offset', `${offset}px`)
}

function measure() {
    if (!isDesktop.value || !track.value || !root.value) return
    setWidth = track.value.scrollWidth / copyCount.value
    if (!setWidth) return
    // Enough copies to cover the viewport on both sides of the visible one
    copyCount.value = Math.max(3, Math.ceil(root.value.clientWidth / setWidth) + 2)
    render()
}

useResizeObserver(track, measure)
watch([() => props.projects.length, isDesktop], () => nextTick(measure))

useRafFn(({ delta }) => {
    if (velocity) {
        offset += (velocity * delta) / 1000
        velocity *= Math.exp(-delta / MOMENTUM_FRICTION)
        if (Math.abs(velocity) < MOMENTUM_MIN_SPEED) velocity = 0
        render()
        return
    }
    if (!isAutoScrolling.value) return
    offset -= (AUTO_SPEED * delta) / 1000
    render()
})

useEventListener(root, 'wheel', (event: WheelEvent) => {
    if (!isDesktop.value) return
    event.preventDefault()
    velocity = 0
    offset -= Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
    render()
}, { passive: false })

// Drag with a mouse or pen (touch devices get the native carousel)
let pointerStartX = 0
let offsetAtPointerDown = 0
let pointerId: number | undefined
let moves: { x: number, time: number }[] = []

useEventListener(track, 'pointerdown', (event: PointerEvent) => {
    if (!isDesktop.value || event.pointerType === 'touch' || event.button !== 0) return
    pointerId = event.pointerId
    pointerStartX = event.clientX
    offsetAtPointerDown = offset
    velocity = 0
    moves = [{ x: event.clientX, time: event.timeStamp }]
})

useEventListener(track, 'pointermove', (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return
    const distance = event.clientX - pointerStartX
    if (!isDragging.value && Math.abs(distance) < DRAG_THRESHOLD) return
    if (!isDragging.value) {
        isDragging.value = true
        track.value?.setPointerCapture(event.pointerId)
    }
    offset = offsetAtPointerDown + distance
    moves.push({ x: event.clientX, time: event.timeStamp })
    render()
})

function endPointer(event: PointerEvent) {
    if (event.pointerId !== pointerId) return
    pointerId = undefined
    if (event.type === 'pointerup' && isDragging.value && prefersReducedMotion.value !== 'reduce') {
        const first = moves.find(move => event.timeStamp - move.time <= VELOCITY_WINDOW)
        const last = moves.at(-1)
        const elapsed = first && last ? last.time - first.time : 0
        // A pointer held still before the release has no momentum
        if (first && last && elapsed > 0 && event.timeStamp - last.time <= VELOCITY_WINDOW) {
            velocity = ((last.x - first.x) / elapsed) * 1000
        }
    }
    moves = []
    // Let the click that follows a drag see `isDragging`, then reset
    setTimeout(() => {
        isDragging.value = false
    })
}

useEventListener(track, 'pointerup', endPointer)
useEventListener(track, 'pointercancel', endPointer)

// A drag ends with a click on the card under the pointer: don't follow that link
useEventListener(track, 'click', (event: MouseEvent) => {
    if (!isDragging.value) return
    event.preventDefault()
    event.stopPropagation()
}, { capture: true })

// Keyboard: bring a focused card fully into view
useEventListener(track, 'focusin', (event: FocusEvent) => {
    if (!isDesktop.value || !root.value || !(event.target instanceof HTMLElement)) return
    const card = event.target.getBoundingClientRect()
    const view = root.value.getBoundingClientRect()
    if (card.left >= view.left && card.right <= view.right) return
    offset += view.left + view.width / 2 - (card.left + card.width / 2)
    render()
})

// Mobile carousel: the slide crossing the middle of the track is the active one
const activeIndex = ref(0)
const items = useTemplateRef<HTMLElement[]>('items')

useIntersectionObserver(items, (entries) => {
    for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const index = Number((entry.target as HTMLElement).dataset.index)
        if (!Number.isNaN(index)) activeIndex.value = index
    }
}, { root: track, rootMargin: '0px -50% 0px -50%' })
</script>

<template>
    <section
        ref="root"
        :class="$style.root"
        :aria-label="$t('project_strip.label')"
    >
        <button
            type="button"
            :class="$style.pause"
            :aria-pressed="userPaused"
            @click="userPaused = !userPaused"
        >
            {{ $t(userPaused ? 'project_strip.play' : 'project_strip.pause') }}
        </button>
        <ul
            ref="track"
            :class="$style.track"
            :style="{ '--v-project-strip-copies': copyCount }"
        >
            <template
                v-for="copy in copies"
                :key="copy"
            >
                <li
                    v-for="(project, index) in projects"
                    :ref="copy === 1 ? 'items' : undefined"
                    :key="`${copy}-${project.id}`"
                    :class="[$style.item, copy !== 1 && $style['item--clone']]"
                    :data-index="index"
                    :aria-hidden="copy !== 1 || undefined"
                    :inert="copy !== 1 || undefined"
                >
                    <VProjectCard
                        :project="project"
                        :active="copy === 1 && index === activeIndex"
                    />
                </li>
            </template>
        </ul>
    </section>
</template>

<style lang="scss" module>
$card-width-mobile: 325px;
$card-width: 265px;
$gap: 12px;
$info-space: 64px; // room for the title above and the tags below a card

.root {
    position: relative;
}

.pause {
    position: absolute;
    z-index: 1;
    top: 0;
    right: 24px;
    display: none;
    padding: 8px 12px;
    border: 1px solid currentcolor;
    background-color: var(--theme-color-background);
    color: inherit;
    font: inherit;

    &:not(:focus-visible) {
        @include visually-hidden;
    }

    @include media('>=md') {
        display: block;
    }
}

.track {
    display: flex;
    padding: $info-space 0;
    margin: 0;
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;

    // Center the first and last slides
    &::before,
    &::after {
        flex: 0 0 calc((100% - #{$card-width-mobile}) / 2);
        content: '';
    }

    @include media('>=md') {
        overflow: visible;
        scroll-snap-type: none;
        touch-action: pan-y;
        transform: translate3d(calc(-100% / var(--v-project-strip-copies) + var(--v-project-strip-offset, 0px)), 0, 0);

        &::before,
        &::after {
            content: none;
        }
    }
}

.item {
    --v-project-card-width: #{$card-width-mobile};

    flex-shrink: 0;
    padding-inline-end: $gap;
    scroll-snap-align: center;

    &:last-child {
        padding-inline-end: 0;
    }

    @include media('>=md') {
        --v-project-card-width: #{$card-width};

        &:last-child {
            padding-inline-end: $gap;
        }
    }

    // Dim every card but the one hovered or focused
    .track:has(:focus-visible) & {
        --v-project-card-dim: 1;
    }

    @media (hover: hover) {
        .track:has(.item:hover) & {
            --v-project-card-dim: 1;
        }
    }
}

// Higher specificity than the dimming rules above, so the hovered or focused card stays bright
.track .item:is(:hover, :focus-within) {
    --v-project-card-dim: 0;
}

.item--clone {
    display: none;

    @include media('>=md') {
        display: block;
    }
}
</style>
