<script lang="ts" setup>
import { prismicRouteByName } from '~~/shared/prismic-schema'
import type { SequenceProject } from '~/utils/project-sequence'
import type { StripMode } from '~/utils/strip-mode'

/**
 * Strip of project covers: a `VLoopCarousel` of `VProjectCard`, mounted once in the default layout and
 * moved by route (`mode`, see `getStripMode`). The loop, drag, momentum, pause button and mobile carousel
 * come from the carousel; this plugs the cards into it and owns what depends on the route:
 * - home: centered, free to drive; tells the layout (`useChromeDimmed`) when a card is hovered or focused.
 * - about: muted, the whole strip is one link back to the home (the cards are inert, so one tab stop),
 *   and the wheel is left to the page. Same cards as on the home: the layout only moves it down (`useStripMode`).
 * - project / hidden: not displayed, and not scrolling.
 * Back on the home from a project it centers on the project just left (`useLastProject`), or goes to its
 * start; from the About page it keeps its position.
 */
const props = defineProps<{
    projects: SequenceProject[]
    mode: StripMode
    /** Holds the auto-scroll: the first-visit loader lands its thumbnails on the cards where they stand. */
    hold?: boolean
}>()

const carousel = useTemplateRef('carousel')
// Home → project: the strip stands still while the home fades out, the clicked card grows from where it is
const transitionPhase = useProjectTransition().phase
const isLeaving = computed(() => transitionPhase.value === 'leaving')
const lastProject = useLastProject()

const isChromeDimmed = useChromeDimmed()
const isCardHovered = ref(false)
const isCardFocused = ref(false)

watchEffect(() => {
    isChromeDimmed.value = isCardHovered.value || isCardFocused.value
})

onBeforeUnmount(() => {
    isChromeDimmed.value = false
})

watch(() => props.mode, async (mode, previous) => {
    if (mode !== 'home') {
        isCardHovered.value = false
        isCardFocused.value = false
        // A project left for the About page or elsewhere is no longer the one to come back to
        if (mode !== 'project') lastProject.value = null
        return
    }

    // Shown on both pages: the strip only moves, it keeps its position
    if (previous === 'about') return

    // Wait for the strip to be displayed: a hidden carousel has no size to center on
    await nextTick()
    const index = props.projects.findIndex(project => project.uid === lastProject.value)
    lastProject.value = null

    if (index === -1) carousel.value?.reset()
    else carousel.value?.centerOnIndex(index)
})

defineExpose({
    /** Puts the leftmost fully visible card flush left: the first-visit loader lands its thumbnails on it. */
    alignToStart: () => carousel.value?.alignToStart(),
})

// A touch or pen tap isn't a hover: same rule as the card CSS, which dims on `(hover: hover)` only
function onPointerEnter(event: PointerEvent) {
    isCardHovered.value = event.pointerType === 'mouse'
}

function onFocusIn(event: FocusEvent) {
    isCardFocused.value = event.target instanceof Element && event.target.matches(':focus-visible')
}
</script>

<template>
    <div :class="[$style.root, $style[`root--${mode}`]]">
        <VLoopCarousel
            ref="carousel"
            :items="projects"
            :item-key="project => project.id"
            :label="$t('project_strip.label')"
            :pause-label="$t('project_strip.pause')"
            :play-label="$t('project_strip.play')"
            :paused="hold || isLeaving || (mode !== 'home' && mode !== 'about')"
            :interactive="mode === 'home'"
            :inert-items="mode === 'about'"
        >
            <template #item="{ item, active, clone, index }">
                <!-- Priority only when shown: hidden on a project page, an eager card is still fetched, against the cover -->
                <VProjectCard
                    :class="$style.card"
                    :project="item"
                    :active="active"
                    :clone="clone"
                    :priority="index === 0 && !clone && (mode === 'home' || mode === 'about')"
                    @pointerenter="onPointerEnter"
                    @pointerleave="isCardHovered = false"
                    @focusin="onFocusIn"
                    @focusout="isCardFocused = false"
                />
            </template>
        </VLoopCarousel>
        <!-- Above the muted cards, below the pause button: one tab stop instead of one per card -->
        <VPrismicLink
            v-if="mode === 'about'"
            :to="prismicRouteByName.index"
            :class="$style.link"
            :aria-label="$t('project_strip.back')"
        />
    </div>
</template>

<style lang="scss" module>
// Muted: same 30% reduction as the dimming of the header and footer, until the Figma value is read
$muted-opacity: 0.7;

.root {
    position: relative;
    min-width: 0;
}

// Home → project (useProjectTransition): every card but the clicked one fades out
.root :global(li:not([data-transition-source])) {
    :global(html[data-project-transition]) & {
        opacity: 0;
    }

    :global(html[data-project-transition='leaving']) & {
        transition: opacity var(--project-transition-leave);
    }
}

.root--about {
    --v-loop-carousel-track-opacity: #{$muted-opacity};
}

.root--project,
.root--hidden {
    display: none;
}

// The card reads its own variables: map them to the ones the carousel gives its items
.card {
    --v-project-card-width: var(--v-loop-carousel-item-width);
    --v-project-card-dim: var(--v-loop-carousel-item-dim, 0);
}

.link {
    position: absolute;
    inset: 0;

    &:focus-visible {
        outline-offset: -4px;
    }
}
</style>
