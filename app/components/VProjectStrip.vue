<script lang="ts" setup>
import type { SequenceProject } from '~/utils/project-sequence'

/**
 * Strip of project covers: a `VLoopCarousel` of `VProjectCard`. The loop, drag, momentum, pause button
 * and mobile carousel come from the carousel; this only plugs the cards into it, and tells the layout
 * (`useChromeDimmed`) when a card is hovered or keyboard focused so the header and footer dim too.
 */
defineProps<{
    projects: SequenceProject[]
}>()

const isChromeDimmed = useChromeDimmed()
const isCardHovered = ref(false)
const isCardFocused = ref(false)

watchEffect(() => {
    isChromeDimmed.value = isCardHovered.value || isCardFocused.value
})

onBeforeUnmount(() => {
    isChromeDimmed.value = false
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
    <VLoopCarousel
        :items="projects"
        :item-key="project => project.id"
        :label="$t('project_strip.label')"
        :pause-label="$t('project_strip.pause')"
        :play-label="$t('project_strip.play')"
    >
        <template #item="{ item, active }">
            <VProjectCard
                :class="$style.card"
                :project="item"
                :active="active"
                @pointerenter="onPointerEnter"
                @pointerleave="isCardHovered = false"
                @focusin="onFocusIn"
                @focusout="isCardFocused = false"
            />
        </template>
    </VLoopCarousel>
</template>

<style lang="scss" module>
// The card reads its own variables: map them to the ones the carousel gives its items
.card {
    --v-project-card-width: var(--v-loop-carousel-item-width);
    --v-project-card-dim: var(--v-loop-carousel-item-dim, 0);
}
</style>
