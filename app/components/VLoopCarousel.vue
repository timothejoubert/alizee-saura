<script lang="ts" setup generic="T">
/**
 * Endless carousel of any items (rendered through the `item` slot).
 * - From md: an endless loop (the list is repeated) that scrolls by itself and follows the wheel and
 *   mouse drags, see `useInfiniteLoop`. Auto-scroll pauses on hover, focus, drag or with the pause
 *   button (visible on keyboard focus, RGAA 13.8), and never starts with `prefers-reduced-motion`.
 * - Below md: a native scroll-snap carousel; the centered slide is `active` in the slot props.
 * The server renders the first copy in place (CSS offset of one copy), so hydration moves nothing.
 *
 * Customize with CSS custom properties on the component (or a parent):
 *   --v-loop-carousel-item-width-mobile (325px), --v-loop-carousel-item-width-md (265px),
 *   --v-loop-carousel-gap (12px), --v-loop-carousel-info-space (64px: room above and below an item),
 *   --v-loop-carousel-track-opacity (1: the items only, not the pause button).
 * The clones stay hoverable and clickable (no `inert`) but are hidden from assistive technologies: the
 * slot gets `clone`, to take the content out of the tab order (`tabindex="-1"`).
 * Slot content reads `--v-loop-carousel-item-width` (resolved by breakpoint) and
 * `--v-loop-carousel-item-dim` (1 on every item but the one hovered or focused, else 0).
 */
const props = withDefaults(defineProps<{
    items: T[]
    /** Stable key of an item. */
    itemKey: (item: T) => string | number
    /** Accessible name of the carousel. */
    label: string
    /** Overrides of the pause button labels (default: the `loop_carousel.*` translations). */
    pauseLabel?: string
    playLabel?: string
    /** Stops the auto-scroll, e.g. while the carousel is not displayed. */
    paused?: boolean
    /** Wheel and drag move the carousel. Off, the page keeps the wheel (default: on). */
    interactive?: boolean
    /** Makes the items inert: no tab stop, no hover. The pause button stays usable. */
    inertItems?: boolean
}>(), {
    interactive: true,
})

defineSlots<{
    item: (props: { item: T, index: number, active: boolean, clone: boolean }) => unknown
}>()

const root = useTemplateRef('root')
const track = useTemplateRef('track')

const isDesktop = useMediaQuery('(width >= 768px)')
const { copyCount, userPaused, measure, reset, centerOn, alignToStart } = useInfiniteLoop(root, track, {
    enabled: isDesktop,
    paused: () => props.paused,
    interactive: () => props.interactive,
})
const copies = computed(() => Array.from({ length: copyCount.value }, (_, index) => index))

// A change of the list changes the width of a set
watch(() => props.items.length, () => nextTick(measure))

// Mobile carousel: the slide crossing the middle of the track is the active one
const activeIndex = ref(0)
const slides = useTemplateRef<HTMLElement[]>('slides')

useIntersectionObserver(slides, (entries) => {
    for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const index = Number((entry.target as HTMLElement).dataset.index)
        if (!Number.isNaN(index)) activeIndex.value = index
    }
}, { root: track, rootMargin: '0px -50% 0px -50%' })

defineExpose({
    /** Back to the start of the list. */
    reset,
    /** Puts the leftmost fully visible item flush left (desktop loop). */
    alignToStart,
    /** Centers the item at `index` of the list. */
    centerOnIndex(index: number) {
        centerOn(slides.value?.find(slide => Number(slide.dataset.index) === index))
    },
})
</script>

<template>
    <section
        ref="root"
        :class="$style.root"
        :aria-label="label"
    >
        <button
            type="button"
            :class="$style.pause"
            :aria-pressed="userPaused"
            @click="userPaused = !userPaused"
        >
            {{ userPaused ? (playLabel ?? $t('loop_carousel.play')) : (pauseLabel ?? $t('loop_carousel.pause')) }}
        </button>
        <ul
            ref="track"
            :class="$style.track"
            :inert="inertItems || undefined"
            :style="{ '--v-loop-carousel-copies': copyCount }"
        >
            <template
                v-for="copy in copies"
                :key="copy"
            >
                <li
                    v-for="(item, index) in items"
                    :ref="copy === 1 ? 'slides' : undefined"
                    :key="`${copy}-${itemKey(item)}`"
                    :class="[$style.item, copy !== 1 && $style['item--clone']]"
                    :data-index="index"
                    :aria-hidden="copy !== 1 || undefined"
                >
                    <slot
                        name="item"
                        :item="item"
                        :index="index"
                        :active="copy === 1 && index === activeIndex"
                        :clone="copy !== 1"
                    />
                </li>
            </template>
        </ul>
    </section>
</template>

<style lang="scss" module>
.root {
    --v-loop-carousel-item-width: var(--v-loop-carousel-item-width-mobile, 325px);

    position: relative;

    // The root never takes its width from the track: the copy count is measured against it, so a track
    // growing its own container would make the copies run away
    min-width: 0;
    contain: inline-size;

    @include media('>=md') {
        --v-loop-carousel-item-width: var(--v-loop-carousel-item-width-md, 265px);
    }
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
    padding: var(--v-loop-carousel-info-space, 64px) 0;
    margin: 0;
    list-style: none;
    opacity: var(--v-loop-carousel-track-opacity, 1);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    transition: opacity 0.6s;

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }

    // Center the first and last slides
    &::before,
    &::after {
        flex: 0 0 calc((100% - var(--v-loop-carousel-item-width)) / 2);
        content: '';
    }

    @include media('>=md') {
        overflow: visible;
        scroll-snap-type: none;
        touch-action: pan-y;
        transform: translate3d(calc(-100% / var(--v-loop-carousel-copies) + var(--v-loop-offset, 0px)), 0, 0);

        &::before,
        &::after {
            content: none;
        }
    }
}

.item {
    flex-shrink: 0;
    padding-inline-end: var(--v-loop-carousel-gap, 12px);
    scroll-snap-align: center;

    &:last-child {
        padding-inline-end: 0;
    }

    @include media('>=md') {
        &:last-child {
            padding-inline-end: var(--v-loop-carousel-gap, 12px);
        }
    }

    // Dim every item but the one hovered or focused
    .track:has(:focus-visible) & {
        --v-loop-carousel-item-dim: 1;
    }

    @media (hover: hover) {
        .track:has(.item:hover) & {
            --v-loop-carousel-item-dim: 1;
        }
    }
}

// Higher specificity than the dimming rules above (`.track:has(.item:hover) .item` is 0,4,0: `:has()`
// counts its argument), so the hovered or focused item stays bright. `.item` twice: 0,4,0, and later wins.
.track .item.item:is(:hover, :focus-within) {
    --v-loop-carousel-item-dim: 0;
}

.item--clone {
    display: none;

    @include media('>=md') {
        display: block;
    }
}
</style>
